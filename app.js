(function () {
  'use strict';
  const log = document.getElementById('log');
  const q = document.getElementById('q');
  const send = document.getElementById('send');
  const status = document.getElementById('chatStatus');
  const newChatButton = document.getElementById('newChat');
  let messages = [];
  let session = newSession();

  function addTextMessage(role, text, metaText) {
    const bubble = document.createElement('article');
    bubble.className = `message ${role}`;
    const body = document.createElement('div');
    body.className = 'message-body';
    body.innerHTML = renderReply(text);
    bubble.appendChild(body);
    if (metaText) {
      const meta = document.createElement('div');
      meta.className = 'message-meta';
      meta.textContent = metaText;
      bubble.appendChild(meta);
    }
    log.appendChild(bubble);
    bubble.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return bubble;
  }

  function appendSources(parent, retrieval) {
    if (!retrieval) return;
    const panel = document.createElement('section');
    panel.className = 'source-panel';
    const heading = document.createElement('div');
    heading.className = 'source-heading';
    heading.textContent = '本次回答的知识依据';
    panel.appendChild(heading);

    if (retrieval.fallback || !retrieval.cards || !retrieval.cards.length) {
      const note = document.createElement('p');
      note.className = 'source-note';
      note.textContent = '本轮未匹配到明确的知识卡主题，系统已使用完整W1—W10知识库兜底。具体页码请以原始课件核对。';
      panel.appendChild(note);
      parent.appendChild(panel);
      return;
    }

    const cardList = document.createElement('div');
    cardList.className = 'source-card-list';
    retrieval.cards.forEach((card) => {
      const item = document.createElement('div');
      item.className = 'source-card';
      const title = document.createElement('div');
      title.className = 'source-card-title';
      title.textContent = `${card.id} · ${card.title}`;
      item.appendChild(title);

      const ppt = document.createElement('p');
      ppt.innerHTML = '<b>课程课件：</b>';
      const pptText = document.createTextNode(card.sources.ppt || '对应周次课件');
      ppt.appendChild(pptText);
      item.appendChild(ppt);

      if (card.sources.textbook) {
        const book = document.createElement('p');
        book.innerHTML = '<b>教材：</b>';
        book.appendChild(document.createTextNode(card.sources.textbook));
        item.appendChild(book);
      }

      if (card.sources.papers && card.sources.papers.length) {
        const paperLabel = document.createElement('p');
        paperLabel.innerHTML = '<b>原始文献：</b>';
        item.appendChild(paperLabel);
        const ul = document.createElement('ul');
        card.sources.papers.forEach((paper) => {
          const li = document.createElement('li');
          if (paper.doi) {
            const a = document.createElement('a');
            a.href = `https://doi.org/${paper.doi}`;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = paper.name;
            li.appendChild(a);
          } else {
            li.appendChild(document.createTextNode(paper.name));
          }
          if (paper.note) {
            const note = document.createElement('span');
            note.className = 'source-note-inline';
            note.textContent = ` ${paper.note}`;
            li.appendChild(note);
          }
          ul.appendChild(li);
        });
        item.appendChild(ul);
      }
      cardList.appendChild(item);
    });
    panel.appendChild(cardList);
    if (retrieval.skillLoaded) {
      const skill = document.createElement('div');
      skill.className = 'skill-badge';
      skill.textContent = '已调用：SDT深挖技能';
      panel.appendChild(skill);
    }
    parent.appendChild(panel);
    parent.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  async function ask(text, options = {}) {
    text = String(text || '').trim();
    if (!text || send.disabled) return;
    const welcome = document.getElementById('welcome');
    if (welcome) welcome.hidden = true;
    messages.push({ role: 'user', content: text });
    addTextMessage('user', text);
    const waiting = addTextMessage('assistant waiting', '正在检索相关课程知识并生成回答…');
    send.disabled = true;
    q.disabled = true;
    newChatButton.disabled = true;
    status.textContent = '正在处理';
    const started = performance.now();

    try {
      const r = await askAgent(messages, { session, includeWeeks: options.includeWeeks || null, retrieval: true });
      messages.push({ role: 'assistant', content: r.reply });
      waiting.remove();
      const seconds = ((performance.now() - started) / 1000).toFixed(1);
      const callsLeft = r.quota && Number.isFinite(Number(r.quota.calls_left)) ? ` · 今日剩余 ${r.quota.calls_left} 次` : '';
      const answer = addTextMessage('assistant', r.reply, `回答用时 ${seconds} 秒${callsLeft}`);
      appendSources(answer, r.retrieval);
      status.textContent = '回答完成';
    } catch (e) {
      messages.pop();
      waiting.classList.remove('assistant', 'waiting');
      waiting.classList.add('error');
      waiting.querySelector('.message-body').textContent = `请求失败：${e.message}`;
      status.textContent = '请求失败，可检查网络后重试';
    } finally {
      send.disabled = false;
      q.disabled = false;
      newChatButton.disabled = false;
      q.focus();
    }
  }

  document.getElementById('chatForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const text = q.value;
    q.value = '';
    ask(text);
  });
  q.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      document.getElementById('chatForm').requestSubmit();
    }
  });
  document.querySelectorAll('[data-prompt]').forEach((button) => {
    button.addEventListener('click', () => ask(button.dataset.prompt || button.textContent));
  });
  newChatButton.addEventListener('click', () => {
    messages = [];
    session = newSession();
    log.querySelectorAll('.message').forEach((node) => node.remove());
    const welcome = document.getElementById('welcome');
    if (welcome) welcome.hidden = false;
    status.textContent = '已新建对话';
  });

  document.getElementById('reviewPlan').addEventListener('click', () => {
    const progress = ProgressManager.get();
    const weeks = ProgressManager.getReviewWeeks();
    const summary = Object.entries(progress).map(([id, value]) => `${id}：${ProgressManager.statusLabels[value]}`).join('\n');
    const prompt = `请根据我在浏览器本地记录的工程心理学学习进度，为我制定一份简洁、可执行的复习计划。\n\n当前进度：\n${summary}\n\n要求：优先安排尚未掌握或标记为待复习的周次；已掌握的周次只安排必要的巩固；每个周次列出核心知识点、一个自测问题和建议复习顺序。不要把我的自我标记当作客观掌握测验结果。`;
    ask(prompt, { includeWeeks: weeks.length ? weeks : Object.keys(progress) });
  });
  document.getElementById('resetProgress').addEventListener('click', () => {
    if (!window.confirm('确定要重置本浏览器保存的W1—W10学习进度吗？')) return;
    ProgressManager.reset();
    status.textContent = '学习进度已重置（仅影响本浏览器）';
  });

  ProgressManager.render();
  if (CONFIG.PROJECT === 'ABC234' || !CONFIG.PROJECT) {
    addTextMessage('error', '请先在config.js中填写课程作业页面提供的项目码。');
  }
})();
