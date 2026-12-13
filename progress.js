/* 浏览器本地学习进度：仅保存在当前浏览器localStorage，不上传课程服务器。 */
(function () {
  'use strict';
  const STORAGE_KEY = 'bnu-engpsy-learning-progress-v1';
  const STATUS = {
    not_started: '未开始',
    learning: '学习中',
    mastered: '已掌握',
    review: '待复习'
  };

  function getCards() {
    return window.KnowledgeRetrieval ? window.KnowledgeRetrieval.cards : [];
  }

  function defaults() {
    const result = {};
    getCards().forEach((card) => { result[card.id] = 'not_started'; });
    return result;
  }

  function load() {
    const base = defaults();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      Object.keys(base).forEach((id) => {
        if (saved && Object.prototype.hasOwnProperty.call(STATUS, saved[id])) base[id] = saved[id];
      });
    } catch (e) {
      // 隐私模式或浏览器禁用存储时，退回本次页面内的默认进度。
    }
    return base;
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function set(weekId, status) {
    if (!Object.prototype.hasOwnProperty.call(state, weekId)) return false;
    if (!Object.prototype.hasOwnProperty.call(STATUS, status)) return false;
    state[weekId] = status;
    save();
    return true;
  }

  function get() { return { ...state }; }

  function summary() {
    const values = Object.values(state);
    const mastered = values.filter((v) => v === 'mastered').length;
    const learning = values.filter((v) => v === 'learning').length;
    const review = values.filter((v) => v === 'review').length;
    const total = values.length;
    return { total, mastered, learning, review, percent: total ? Math.round(mastered / total * 100) : 0 };
  }

  function getReviewWeeks() {
    // 已掌握的周次默认不纳入复习计划；其余周次由AI结合状态安排。
    return Object.keys(state).filter((id) => state[id] !== 'mastered');
  }

  function reset() {
    state = defaults();
    save();
    render();
  }

  function render() {
    const list = document.getElementById('weekList');
    const summaryNode = document.getElementById('progressSummary');
    if (!list || !summaryNode) return;
    const cards = getCards();
    list.innerHTML = '';
    cards.forEach((card) => {
      const row = document.createElement('div');
      row.className = 'week-row';
      const label = document.createElement('label');
      label.className = 'week-label';
      const week = document.createElement('span');
      week.className = 'week-id';
      week.textContent = card.id;
      const title = document.createElement('span');
      title.className = 'week-title';
      title.textContent = card.title;
      label.append(week, title);

      const select = document.createElement('select');
      select.className = 'week-status';
      select.setAttribute('aria-label', `${card.id}学习状态`);
      Object.entries(STATUS).forEach(([value, text]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        select.appendChild(option);
      });
      select.value = state[card.id] || 'not_started';
      select.addEventListener('change', () => {
        set(card.id, select.value);
        renderSummary();
      });
      row.append(label, select);
      list.appendChild(row);
    });
    renderSummary();
  }

  function renderSummary() {
    const node = document.getElementById('progressSummary');
    if (!node) return;
    const s = summary();
    node.innerHTML = `
      <div class="progress-numbers"><strong>${s.mastered}/${s.total}</strong><span>周已标记为掌握</span></div>
      <div class="progress-track" role="progressbar" aria-valuenow="${s.percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${s.percent}%"></span></div>
      <div class="progress-caption">学习中 ${s.learning} · 待复习 ${s.review}</div>`;
  }

  window.ProgressManager = { get, set, summary, getReviewWeeks, reset, render, statusLabels: STATUS };
})();
