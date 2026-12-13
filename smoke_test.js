// V2-Plus本地冒烟测试：Node.js内置模块即可运行，不会调用真实课程服务器。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = __dirname;
const storage = {};
const sent = [];
const context = {
  window: {
    CONFIG: {
      LAB: 'https://example.invalid', PROJECT: 'WLY6SR', VERSION: 'dev',
      TEMPERATURE: 0.3, MAX_TOKENS: 1000, KEEP_TURNS: 6
    }
  },
  localStorage: {
    getItem(key) { return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null; },
    setItem(key, value) { storage[key] = value; }
  },
  fetch: async (_url, options) => {
    sent.push(JSON.parse(options.body));
    return { json: async () => ({ ok: true, reply: 'smoke test reply', log_id: 'local-test', latency_ms: 12, quota: { calls_left: 99 } }) };
  }
};
vm.createContext(context);
for (const file of ['agent.js', 'knowledge_cards.js', 'progress.js', 'chat.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}

const KR = context.window.KnowledgeRetrieval;
assert.equal(KR.cards.length, 10, '应解析W1—W10共10张知识卡');
for (const card of KR.cards) {
  assert.ok(card.content.length > 100, `${card.id}知识卡内容不能为空`);
  assert.ok(card.sources && card.sources.ppt, `${card.id}应有课件出处`);
}

const cases = [
  ['d′和反应标准c有什么区别？', ['W3']],
  ['请解释SEEV模型的四个因素', ['W5']],
  ['Mackworth警戒衰退', ['W4']],
  ['为什么ICU报警容易被忽视？', ['W4']],
  ['Cleveland McGill图形知觉', ['W7']],
  ['SAGAT和SPAM态势感知', ['W8']],
  ['Miller的7±2和Cowan的4±1', ['W9']],
  ['Wickens多资源理论四个维度', ['W10']],
  ['实验设计中的自变量和因变量', ['W2']],
  ['B-17驾驶舱控制器差错', ['W1']]
];
for (const [query, expected] of cases) {
  const found = Array.from(KR.retrieve(query), (card) => card.id);
  assert.equal(JSON.stringify(found), JSON.stringify(expected), `检索结果不符合预期：${query} => ${found}`);
}
assert.equal(KR.buildSystemForQuery('你好，今天天气怎么样？').fallback, true, '未命中时应完整知识库兜底');
assert.equal(KR.buildSystemForQuery('The benefit of clear labels').fallback, true, '普通英文单词不应误命中FIT缩写');
assert.equal(KR.buildSystemForQuery('d′是什么？').skillLoaded, true, 'SDT问题应加载深挖技能');
assert.equal(KR.buildSystemForQuery('SEEV是什么？').skillLoaded, false, '非SDT问题不应加载SDT技能');
assert.ok(context.window.buildSystemForQuery('d′是什么？').system.length < 40000, '检索提示词不得超过课程40,000字符限制');

(async () => {
  const reply = await context.window.askAgent([{ role: 'user', content: 'd′和c有什么区别？' }], { session: 'local-smoke' });
  assert.equal(reply.retrieval.cards[0].id, 'W3');
  assert.ok(sent[0].system.includes('## W3'));
  const followUp = await context.window.askAgent([
    { role: 'user', content: '请解释SEEV模型的四个因素。' },
    { role: 'assistant', content: 'SEEV包括……' },
    { role: 'user', content: '那它的局限是什么？' }
  ], { session: 'follow-up-smoke' });
  assert.equal(followUp.retrieval.cards[0].id, 'W5', '短追问应继承上一轮主题');
  await context.window.askAgent([{ role: 'user', content: 'd′和c有什么区别？' }], { session: 'eval-smoke', retrieval: false });
  assert.ok(sent[2].system.includes('## W1') && sent[2].system.includes('## W10'), '评估模式应使用完整V2知识提示词');

  context.window.ProgressManager.set('W3', 'review');
  assert.equal(context.window.ProgressManager.get().W3, 'review');
  assert.ok(storage['bnu-engpsy-learning-progress-v1'], '学习状态应写入localStorage');

  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const evalHtml = fs.readFileSync(path.join(root, 'eval.html'), 'utf8');
  const releaseConfig = fs.readFileSync(path.join(root, 'config.js'), 'utf8');
  assert.ok(/VERSION:\s*'v2'/.test(releaseConfig), '最终发布配置应使用v2版本标签');
  assert.ok(index.includes('src="knowledge_cards.js"') && index.includes('src="progress.js"'));
  assert.ok(evalHtml.includes('retrieval: false'), '评估台必须显式关闭V2-Plus检索');
  assert.ok(!/sk-[A-Za-z0-9]{10,}/.test(fs.readFileSync(path.join(root, 'config.js'), 'utf8')), 'config.js不得包含API Key');

  // 用轻量DOM替身检查正式页面脚本初始化，不发起真实网络请求。
  class FakeElement {
    constructor() { this.children = []; this.listeners = {}; this.dataset = {}; this.classList = { add() {}, remove() {}, contains() { return false; } }; }
    addEventListener(type, fn) { this.listeners[type] = fn; }
    appendChild(node) { this.children.push(node); return node; }
    append(...nodes) { this.children.push(...nodes); }
    setAttribute() {}
    querySelectorAll() { return []; }
    remove() {}
    scrollIntoView() {}
  }
  const elements = new Map();
  context.document = {
    getElementById(id) { if (!elements.has(id)) elements.set(id, new FakeElement()); return elements.get(id); },
    createElement() { return new FakeElement(); },
    querySelectorAll() { return []; }
  };
  context.window.confirm = () => true;
  context.CONFIG = context.window.CONFIG;
  context.ProgressManager = context.window.ProgressManager;
  context.newSession = context.window.newSession;
  context.askAgent = context.window.askAgent;
  context.renderReply = context.window.renderReply;
  vm.runInContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), context, { filename: 'app.js' });
  assert.ok(elements.has('weekList') && elements.has('progressSummary'), '课程地图和进度组件应完成初始化');
  console.log('V2-Plus smoke tests: PASS');
  console.log(`- W1—W10 cards parsed: ${KR.cards.length}`);
  console.log(`- Retrieval cases passed: ${cases.length}/${cases.length}`);
  console.log('- SDT skill conditional loading: PASS');
  console.log('- Full-knowledge fallback: PASS');
  console.log('- Chat request assembly / follow-up context / eval isolation: PASS');
  console.log('- localStorage progress persistence: PASS');
  console.log('- source page metadata present: PASS');
})();
