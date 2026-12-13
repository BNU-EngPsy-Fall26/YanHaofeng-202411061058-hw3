/*
 * 工程心理学学习智能体 · 本地知识卡检索与出处元数据
 * 说明：仅在预先提供的W1—W10知识卡中进行关键词检索；不连接外部数据库、不读取本地PDF。
 * 课件页码均为随项目提供PDF的PDF页码，便于学生回到原件核对。
 */
(function () {
  'use strict';

  const SOURCE_META = {
    W1: {
      ppt: '北师大_工程心理学_W1-04.pdf｜PDF第1–80页；Fitts与Jones驾驶舱控制器差错案例见第12–13页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第1章。',
      papers: [
        { name: 'Fitts, P. M., & Jones, R. E. (1947). Analysis of factors contributing to 460 “pilot-error” experiences in operating aircraft controls.', note: 'Army Air Forces, Memorandum Report TSEAA-694-12；课程资料所附研究报告。' }
      ]
    },
    W2: {
      ppt: '北师大_工程心理学_W1-04.pdf｜PDF第81–101页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第2章。',
      papers: []
    },
    W3: {
      ppt: '北师大_工程心理学_W1-04.pdf｜PDF第102–142页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第3章。',
      papers: [
        { name: 'Tanner, W. P., Jr., & Swets, J. A. (1954). A decision-making theory of visual detection.', doi: '10.1037/h0058700' }
      ]
    },
    W4: {
      ppt: '北师大_工程心理学_W1-04.pdf｜PDF第143–179页；Mackworth时钟任务及警戒衰退见第166–170页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第3章。',
      papers: [
        { name: 'Mackworth (1948)，持续监控/警戒任务（课程课件引用；完整书目信息以课件原文为准）。' },
        { name: 'Wolfe, J. M., Horowitz, T. S., & Kenner, N. M. (2005). Rare items often missed in visual searches.', doi: '10.1038/435439a' }
      ]
    },
    W5: {
      ppt: '北师大_工程心理学_W05-08.pdf｜W05内容见PDF第1–80页；驾驶视觉扫描见第5–12页，SEEV模型与算例见第33–45页，变化盲/非注意盲见第56–70页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第4章。',
      papers: [
        { name: 'Horrey, W. J., Wickens, C. D., & Consalus, K. P. (2006). Modeling drivers’ visual attention allocation while interacting with in-vehicle technologies.', doi: '10.1037/1076-898X.12.2.67' },
        { name: 'Zheng, X. S., McConkie, G. W., & Tai, Y.-C. (2003). The effect of secondary tasks on drivers’ scanning behavior.', note: 'Proceedings of the Human Factors and Ergonomics Society 47th Annual Meeting, 1900–1903。' },
        { name: 'Rensink, R. A., O’Regan, J. K., & Clark, J. J. (1997). To see or not to see: The need for attention to perceive changes in scenes.', doi: '10.1111/j.1467-9280.1997.tb00427.x' },
        { name: 'Simons, D. J., & Chabris, C. F. (1999). Gorillas in our midst: Sustained inattentional blindness for dynamic events.', doi: '10.1068/p281059' }
      ]
    },
    W6: {
      ppt: '北师大_工程心理学_W05-08.pdf｜W06内容见PDF第81–136页；特征整合理论与视觉搜索见第94–97页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第4章。',
      papers: [
        { name: 'Treisman, A. M., & Gelade, G. (1980). A feature-integration theory of attention.', doi: '10.1016/0010-0285(80)90005-5' },
        { name: 'Posner, M. I. (1980). Orienting of attention.', doi: '10.1080/00335558008248231' },
        { name: 'Wolfe, J. M., Horowitz, T. S., & Kenner, N. M. (2005). Rare items often missed in visual searches.', doi: '10.1038/435439a' }
      ]
    },
    W7: {
      ppt: '北师大_工程心理学_W05-08.pdf｜W07内容见PDF第137–174页；Cleveland–McGill图形知觉研究见第145–157页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第5章。',
      papers: [
        { name: 'Cleveland, W. S., & McGill, R. (1984). Graphical perception: Theory, experimentation, and application to the development of graphical methods.', doi: '10.1080/01621459.1984.10478080' }
      ]
    },
    W8: {
      ppt: '北师大_工程心理学_W05-08.pdf｜W08内容见PDF第175–222页；态势感知定义与测量见第201–205页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第6章及课件所列态势感知相关章节。',
      papers: [
        { name: 'Endsley (1988, 1995a, 1995b)；Jones & Endsley (1996)；课件中用于态势感知定义、测量与错误分类。', note: '本知识卡未提供完整书目信息，因此不生成DOI链接。' }
      ]
    },
    W9: {
      ppt: '北师大_工程心理学_W09.pdf｜PDF第1–31页；Miller与Cowan容量比较重点见第11–15页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第8章。',
      papers: [
        { name: 'Miller, G. A. (1956). The magical number seven, plus or minus two: Some limits on our capacity for processing information.' },
        { name: 'Cowan, N. (2001). The magical number 4 in short-term memory: A reconsideration of mental storage capacity.', doi: '10.1017/S0140525X01003922' }
      ]
    },
    W10: {
      ppt: '北师大_工程心理学_W10.pdf｜PDF第1–30页；多资源理论四维见第11–13页，NASA-TLX见第15–16页，任务中断见第19–20页，报警疲劳见第21页。',
      textbook: 'Wickens等，《Engineering Psychology and Human Performance》第5版，第11–12章。',
      papers: [
        { name: 'Wickens, C. D. (2002). Multiple resources and performance prediction.', doi: '10.1080/14639220210123806' },
        { name: 'Hart, S. G., & Staveland, L. E. (1988). Development of NASA-TLX (Task Load Index): Results of empirical and theoretical research.', doi: '10.1016/S0166-4115(08)62386-9' }
      ]
    }
  };

  const KEYWORDS = {
    W1: ['工程心理学', 'human factors', '人因工程', '人因', '人机系统', '人机匹配', '控制器', '驾驶舱', 'B-17', '飞行员差错', '操作差错', '形状编码', '误操作', 'Fitts', 'Fitts Jones', '可达性'],
    W2: ['研究方法', '实验设计', '自变量', '因变量', '控制变量', '内部效度', '外部效度', '随机分配', '顺序平衡', '混淆变量', '现场研究', '实验法', '可用性测试'],
    W3: ['信号检测论', 'SDT', 'd′', 'd prime', 'beta', 'β', '反应标准', '决策标准', '命中率', '虚报率', '漏报率', '正确拒绝', '正确拒斥', '击中', '虚报', 'ROC', 'AUC', '敏感性', '混淆矩阵', '信号噪声'],
    W4: ['警戒衰退', 'vigilance decrement', 'vigilance', 'alarm fatigue', '警报疲劳', '报警', 'ICU', '狼来了', '虚假报警', '假警报', 'Mackworth', '时钟任务', '持续监控', '低目标出现率', '反依靠理论', '唤醒理论', '持续注意资源', '信息论', '自信息', '熵'],
    W5: ['SEEV', '注意分配', '选择性注意', '视觉注意', '驾驶分心', '驾驶员扫描', '眼动', 'AOI', '注视', '注视时间', '变化盲', '变化盲视', 'change blindness', '非注意盲', 'inattentional blindness', '大猩猩', 'Horrey', 'Zheng', 'Rensink', 'Simons', '显著性', '注意捕获'],
    W6: ['视觉搜索', '特征整合', 'feature integration', 'FIT', 'SSTS', 'Treisman', 'Posner', '空间线索', '有效线索', '无效线索', '并行加工', '串行加工', '搜索效率', '目标出现率', '特征结合'],
    W7: ['图形知觉', '图表', '显示设计', 'Cleveland', 'McGill', '位置编码', '面积编码', '角度判断', '共同尺度', '点图', 'PPR', 'PMP', 'EID', '图形编码', '数据可视化'],
    W8: ['空间认知', '导航', '北向上', '航向上', 'track-up', 'north-up', 'YAH', '你在这地图', '态势感知', 'situation awareness', 'SAGAT', 'SPAM', '心理旋转', '锁孔效应', '视觉动量', '参照系'],
    W9: ['工作记忆', '短时记忆', '组块', 'chunking', 'Miller', 'Cowan', '7±2', '7+/-2', '4±1', '4+/-1', 'Baddeley', '语音回路', '视空间画板', '情景缓冲器', '记忆容量'],
    W10: ['多资源理论', '多资源', 'multiple resource', 'MRT', '双任务', '工作负荷', 'workload', 'mental workload', 'NASA-TLX', 'NASA TLX', '焦点视觉', '环境视觉', '加工阶段', '感知模态', '加工编码', '资源重叠', '任务切换', '任务中断', '认知资源', '时间压力', '挫败感']
  };

  const TITLES = {
    W1: '工程心理学导论、人因差错与控制器设计',
    W2: '研究方法与实验设计',
    W3: '信号检测论（SDT）',
    W4: '警报、警戒与信息论',
    W5: '注意分配、驾驶分心与盲视现象',
    W6: '视觉搜索、特征整合与注意定向',
    W7: '图形知觉与显示设计',
    W8: '空间认知、地图与态势感知',
    W9: '工作记忆与组块化',
    W10: '多资源理论与工作负荷测量'
  };

  function normalize(value) {
    return String(value || '').normalize('NFKC').toLowerCase().replace(/[\s\u3000，。！？、；：,.!?;:()（）\[\]【】{}“”‘’"'`·—–_\/\\]+/g, '');
  }

  function parseCards() {
    const parts = window.AGENT_PROMPT_PARTS;
    if (!parts || !parts.knowledge) return [];
    const source = parts.knowledge;
    const re = /^##\s+(W\d+)[｜|]\s*([^\n]+)$/gm;
    const matches = Array.from(source.matchAll(re));
    return matches.map((m, i) => {
      const start = m.index;
      const end = i + 1 < matches.length ? matches[i + 1].index : source.indexOf('\n## 已取得的14篇文献索引', start) > -1 ? source.indexOf('\n## 已取得的14篇文献索引', start) : source.length;
      const id = m[1];
      return {
        id,
        title: TITLES[id] || m[2].trim(),
        content: source.slice(start, end).trim(),
        keywords: KEYWORDS[id] || [],
        sources: SOURCE_META[id] || { ppt: '对应周次课程课件；请以原始PDF核对具体页码。', textbook: '', papers: [] }
      };
    });
  }

  const cards = parseCards();

  function scoreCard(query, card) {
    const q = normalize(query);
    if (!q) return 0;
    let score = 0;
    for (const raw of card.keywords) {
      const term = normalize(raw);
      let matched = false;
      // 短英文缩写使用词边界匹配，避免FIT误命中benefit等普通单词。
      if (/^[A-Za-z0-9]{2,4}$/.test(raw)) {
        const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        matched = new RegExp(`(?:^|[^A-Za-z0-9])${escaped}(?:$|[^A-Za-z0-9])`, 'i').test(String(query || ''));
      } else {
        matched = Boolean(term && q.includes(term));
      }
      if (matched) {
        // 较长、较具体的主题词权重更高；同一词只计一次。
        score += term.length >= 5 ? 3 : term.length >= 3 ? 2 : 1;
      }
    }
    // 明确周次编号是用户有意指定课程周次的线索。
    const weekNo = card.id.replace('W', '');
    if (new RegExp(`(?:^|[^a-z0-9])w0?${weekNo}(?:$|[^a-z0-9])`, 'i').test(String(query || ''))) score += 4;
    return score;
  }

  function retrieve(query, options = {}) {
    const limit = Math.max(1, Math.min(5, Number(options.limit) || 3));
    if (Array.isArray(options.includeWeeks) && options.includeWeeks.length) {
      const wanted = new Set(options.includeWeeks.map((x) => String(x).toUpperCase()));
      return cards.filter((c) => wanted.has(c.id));
    }
    return cards
      .map((card) => ({ card, score: scoreCard(query, card) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || Number(a.card.id.slice(1)) - Number(b.card.id.slice(1)))
      .slice(0, limit)
      .map((item) => ({ ...item.card, score: item.score }));
  }

  function isSDTQuery(query, selectedCards) {
    const q = normalize(query);
    const terms = ['信号检测论', 'sdt', 'd′', 'd prime', '命中率', '虚报率', '漏报率', 'roc', '反应标准', '决策标准', 'beta', 'β'];
    const dPrimeNotation = /(?:^|[^a-z0-9])d\s*[′'](?=$|[^a-z0-9])/i.test(String(query || ''));
    return dPrimeNotation || (selectedCards || []).some((c) => c.id === 'W3') || terms.some((t) => q.includes(normalize(t)));
  }

  function sourceText(card) {
    const s = card.sources;
    const lines = [`${card.id}｜${card.title}`, `课程课件：${s.ppt}`];
    if (s.textbook) lines.push(`教材：${s.textbook}`);
    if (s.papers && s.papers.length) lines.push('原始文献：' + s.papers.map((p) => p.name + (p.note ? `（${p.note}）` : '')).join('；'));
    return lines.join('\n');
  }

  function buildSystemForQuery(query, options = {}) {
    const parts = window.AGENT_PROMPT_PARTS;
    if (!parts) return { system: window.buildSystem(), cards: [], fallback: true, skillLoaded: true };

    let selected = retrieve(query, { limit: options.limit || 3, includeWeeks: options.includeWeeks });
    const fallback = selected.length === 0;
    if (fallback) selected = cards; // 未命中时用完整知识库兜底，避免因检索漏召回而丢失课程知识。

    const skillLoaded = isSDTQuery(query, selected);
    const retrievalRule = [
      '# 本轮知识调用说明',
      fallback
        ? '本轮问题未匹配到明确主题，已采用完整W1—W10课程知识库作为兜底。不要声称这是精准命中。'
        : `本轮通过本地关键词检索选中：${selected.map((c) => `${c.id}（${c.title}）`).join('、')}。`,
      '只依据本轮实际提供的知识卡和技能回答课程事实；不要声称读取了本地PDF、访问了外部数据库或实时检索了网页。',
      '出处页码只能引用下面来源元数据中明确列出的PDF页码；不要自行推测具体页码。原始文献的被试、程序、数据等细节只在知识卡实际提供时陈述。',
      '如果所选知识卡不足以回答，明确说明资料覆盖不足；若问题跨主题，可指出还需要哪些课程周次的材料。'
    ].join('\n');

    const knowledgeText = selected.map((c) => c.content).join('\n\n');
    const provenanceText = '# 本轮来源定位（经核对的元数据）\n' + selected.map(sourceText).join('\n\n');
    const sections = [parts.profile, retrievalRule, '# 本轮课程知识卡', knowledgeText, provenanceText];
    if (skillLoaded && parts.skill) sections.push('# 深挖技能｜信号检测论分析与计算', parts.skill);

    return {
      system: sections.filter(Boolean).join('\n\n'),
      cards: fallback ? [] : selected.map((c) => ({ id: c.id, title: c.title, score: c.score, sources: c.sources })),
      fallback,
      skillLoaded,
      includedWeeks: selected.map((c) => c.id)
    };
  }

  window.KnowledgeRetrieval = {
    cards,
    retrieve,
    scoreCard,
    buildSystemForQuery,
    getCard(id) { return cards.find((c) => c.id === id) || null; }
  };
  window.buildSystemForQuery = buildSystemForQuery;
})();
