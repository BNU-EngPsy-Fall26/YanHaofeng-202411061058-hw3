// 作业三 · 配置（公开信息，可以提交到 GitHub）
// ⚠ 这里只能放「项目码」。下载密钥、任何 API key 都不能写进前端代码。
window.CONFIG = {
  LAB: 'https://attention-lab-production.up.railway.app',  // 课程大模型代理所在的服务器
  PROJECT: 'WLY6SR',      // ← 改成你在 /hw3 页面得到的 6 位项目码
  VERSION: 'dev',          // V2-Plus功能调试标签；不要与正式v1/v2评估日志混用
  TEMPERATURE: 0.3,       // 0–1.5：越低越稳定，答知识题建议 0.2–0.5
  MAX_TOKENS: 1000,       // 单次回答上限；配合agent.js的简洁回答规则，避免单次输出过长
  KEEP_TURNS: 6,          // 多轮对话只把最近 6 轮发给模型（记忆窗口）
};
