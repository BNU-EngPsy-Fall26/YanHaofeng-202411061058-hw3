// 作业三 · 调用课程大模型代理（正式聊天页与评估台共用）
// 正式聊天页加载knowledge_cards.js时按问题检索；评估台可显式传retrieval:false，沿用完整V2知识提示词。

function newSession() {
  return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// messages：[{role:'user'|'assistant', content:'...'}, ...]，最后一条通常是用户提问。
async function askAgent(messages, { session, version, retrieval = true, includeWeeks = null } = {}) {
  const C = window.CONFIG;
  const keep = messages.slice(-(C.KEEP_TURNS * 2 + 1));
  const userTurns = messages.filter((m) => m && m.role === 'user');
  const lastUser = userTurns[userTurns.length - 1];
  let retrievalQuery = lastUser ? lastUser.content : '';
  // 对“那它的局限呢？”这类短追问，沿用上一条用户问题的主题；若本轮已有明确命中，则不混入旧主题。
  if (retrieval && lastUser && userTurns.length > 1 && window.KnowledgeRetrieval) {
    const followUp = /^(那|它|这个|这|为什么|怎么|具体|继续|再|还有|所以|上面|前面|刚才)/.test(String(lastUser.content || '').trim());
    const directMatches = window.KnowledgeRetrieval.retrieve(lastUser.content);
    if (followUp && directMatches.length === 0) {
      retrievalQuery = userTurns[userTurns.length - 2].content + '\n' + lastUser.content;
    }
  }
  let system = window.buildSystem();
  let retrievalInfo = null;

  if (retrieval && typeof window.buildSystemForQuery === 'function') {
    const pack = window.buildSystemForQuery(retrievalQuery, { includeWeeks });
    system = pack.system;
    retrievalInfo = {
      cards: pack.cards || [],
      fallback: Boolean(pack.fallback),
      skillLoaded: Boolean(pack.skillLoaded),
      includedWeeks: pack.includedWeeks || []
    };
  }

  let res;
  try {
    res = await fetch(C.LAB + '/api/hw3/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        project: C.PROJECT,
        system,
        messages: keep,
        session: session || '',
        version: version || C.VERSION,
        temperature: C.TEMPERATURE,
        max_tokens: C.MAX_TOKENS,
      }),
    });
  } catch (e) {
    throw new Error('连不上服务器：请检查网络（' + e.message + '）');
  }
  let r;
  try { r = await res.json(); } catch (e) { throw new Error('服务器返回格式错误（HTTP ' + res.status + '）'); }
  if (!r.ok) throw new Error(r.msg || ('请求失败（HTTP ' + res.status + '）'));
  return { ...r, retrieval: retrievalInfo };
}

// 给一条回答打标签（测试页用）：label如correct / partial / wrong / refused / ok_refusal。
async function labelLog(logId, label, note = '') {
  const C = window.CONFIG;
  const res = await fetch(C.LAB + '/api/hw3/label', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project: C.PROJECT, log_id: logId, label, note }),
  });
  return res.json();
}

// Markdown渲染：Marked负责解析；随后通过DOM白名单净化，避免模型输出中的危险HTML执行。
function renderReply(text) {
  const source = String(text || '');
  const escapeHtml = (value) => value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (!window.marked || typeof window.marked.parse !== 'function' || typeof DOMParser === 'undefined') {
    return escapeHtml(source).replace(/\n/g, '<br>');
  }

  let html;
  try {
    html = window.marked.parse(source, { gfm: true, breaks: true, headerIds: false, mangle: false });
  } catch (error) {
    return escapeHtml(source).replace(/\n/g, '<br>');
  }

  const parsed = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = parsed.body.firstElementChild;
  const allowed = new Set(['P','BR','HR','H1','H2','H3','H4','H5','H6','STRONG','B','EM','I','DEL','S','UL','OL','LI','BLOCKQUOTE','PRE','CODE','TABLE','THEAD','TBODY','TR','TH','TD','A']);
  const blocked = new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','FORM','INPUT','BUTTON','TEXTAREA','SELECT','VIDEO','AUDIO']);

  function clean(node) {
    const fragment = document.createDocumentFragment();
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        fragment.appendChild(document.createTextNode(child.nodeValue || ''));
        continue;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) continue;
      const tag = child.tagName;
      if (blocked.has(tag)) continue;
      if (!allowed.has(tag)) {
        fragment.appendChild(clean(child));
        continue;
      }
      const safe = document.createElement(tag.toLowerCase());
      if (tag === 'A') {
        const href = child.getAttribute('href') || '';
        try {
          const url = new URL(href, window.location.href);
          if (['http:', 'https:', 'mailto:'].includes(url.protocol)) {
            safe.setAttribute('href', url.href);
            if (url.protocol !== 'mailto:') {
              safe.setAttribute('target', '_blank');
              safe.setAttribute('rel', 'noopener noreferrer');
            }
          }
        } catch (_) { /* 忽略无效链接 */ }
      }
      if (tag === 'OL' && child.hasAttribute('start')) {
        const n = Number(child.getAttribute('start'));
        if (Number.isInteger(n) && n > 0 && n < 100000) safe.setAttribute('start', String(n));
      }
      safe.appendChild(clean(child));
      fragment.appendChild(safe);
    }
    return fragment;
  }
  const output = document.createElement('div');
  output.appendChild(clean(root));
  return output.innerHTML;
}

window.askAgent = askAgent;
window.labelLog = labelLog;
window.renderReply = renderReply;
window.newSession = newSession;
