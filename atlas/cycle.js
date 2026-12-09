(() => {
  'use strict';

  function mountCycle() {
    const action = document.getElementById('cy-action');
    const season = document.getElementById('cy-season');
    if (!action || !season || action.dataset.cyMounted) return;
    action.dataset.cyMounted = 'true';
    const inAction = (sel) => action.querySelector(sel);
    const inSeason = (sel) => season.querySelector(sel);

    const eventFields = {
      title: '#cy-event-name', domain: '#cy-event-domain', quote: '#cy-event-note',
      total: '#cy-total', goal: '#cy-progress-note'
    };
    const finished = Object.fromEntries(Object.entries(eventFields).map(([key, sel]) => [key, inAction(sel).textContent]));
    const outcomeCards = [...inAction('#cy-outcomes').children];
    finished.rows = outcomeCards.map(card => [card.querySelector('strong').textContent, card.querySelector('p').textContent]);
    const shortRead = {
      title: '读了一会儿书', domain: '个人成长 · 阅读 · 20 分钟', total: '11',
      quote: '“读到一个喜欢的段落，夹了张书签，明天接着看。”',
      goal: '这本书还在读。年度计划仍为 11 本，今天的投入已记进时间账本。',
      rows: [
        ['积累一次阅读练习', '加入阅读技能的实践轨迹，具体经验数值待设计。'],
        ['连续阅读第 100 天', '发生了阅读行为，今天符合阅读习惯的条件。'],
        ['解锁「百日如一」', '这是连续阅读里程碑，读了几页同样算一个阅读日。'],
        ['查看今天也阅读过的人', '按阅读行为统计同行人数，实际使用时显示真实人数或样本不足。'],
        ['个人成长时间 +20 分钟', '只计入这段实际投入的时间。'],
        ['年度阅读计划 11 / 20 本', '本次没有读完一本，年度读完本数保持 11。'],
        ['留下读到一半的书签', '把想起的句子写下来，下次可以继续。'],
        ['知识领域新增阅读足迹', '短时间的投入同样可以成为这段路线的回忆。'],
        ['读到一半的书签', '此处展示阅读中的线索；读完后可生成整本书的收藏。']
      ]
    };

    function selectButtons(buttons, selection, key) {
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset[key] === selection));
    }
    const eventButtons = [...action.querySelectorAll('[data-cy-event]')];
    for (const button of eventButtons) button.addEventListener('click', () => {
      const key = button.dataset.cyEvent;
      const data = key === 'finish' ? finished : shortRead;
      selectButtons(eventButtons, key, 'cyEvent');
      for (const [field, sel] of Object.entries(eventFields)) inAction(sel).textContent = data[field];
      inAction('.cy-shelf').children[11].classList.toggle('cy-latest', key === 'finish');
      data.rows.forEach(([title, explanation], index) => {
        outcomeCards[index].querySelector('strong').textContent = title;
        outcomeCards[index].querySelector('p').textContent = explanation;
      });
      inAction('#cy-action-status').textContent = '已切换到“' + data.title + '”，连续阅读第 100 天，年度阅读进度 ' + data.total + '/20。';
    });

    const periods = {
      day: {
        range: '2026 年 12 月 8 日', type: '每日手记', title: '读到第一百天',
        intro: '对照今天的行动、阅读时间和自评状态，留下最想记住的一句话。',
        metrics: [['阅读时间','120','分钟'],['阅读连续','100','天'],['年度读完','12','本']],
        storyHead: '这一天的三个片段',
        moments: [['现实行动','合上了最后一页','书名、日期和感想保存在同一条阅读记录里。'],['成长反馈','收藏百日印记','回看此前的 99 个阅读日和今天的阅读经历。'],['晚间回顾','为下一次阅读留个位置','可以写一句今天的心情，或者先休息。']],
        next: '明天，你想怎么走？', nextCopy: '从今天的精力出发，留下一件可行的小事。'
      },
      week: {
        range: '12 月 7 日 — 12 月 13 日', type: '一周回顾', title: '这周的晚间时光',
        intro: '并排查看习惯天数、时间去向和主观感受，看看一周里什么安排最合适。',
        metrics: [['阅读天数','7','天'],['长阅读','2','次'],['留下感想','3','条']],
        storyHead: '一周里发现的三件事',
        moments: [['习惯','七个阅读日','跨日分别统计，同一天的记录可以合看。'],['时间','周中留出两段长阅读','比较实际投入和这周给阅读留出的预算。'],['感受','周末读得更自在','留下主观感受，作为下周安排的参考。']],
        next: '下周的节奏怎么安排？', nextCopy: '将这周最舒服的安排带到下一周，也可以给自己留出空档。'
      },
      month: {
        range: '12 月 1 日 — 12 月 31 日', type: '月度小结', title: '给自己留出阅读时间',
        intro: '回看本月阶段目标、练习过的技能，以及改变阅读节奏的一个具体时刻。',
        metrics: [['读完书籍','2','本'],['写下书摘','6','条'],['新技能印记','1','枚']],
        storyHead: '月度回顾的三页',
        moments: [['目标进度','本月读完两本书','点进书名可以回到每一次读完记录。'],['技能成长','试着写下自己的看法','从书摘到短评，追溯练习留下的笔记。'],['重要事件','把第一篇短评发给朋友','收藏那句话，也可以把这次分享写进关系章节。']],
        next: '下个月，想接着做什么？', nextCopy: '按本月的真实进度决定下一步，也可以更改衡量目标的方法。'
      },
      year: {
        range: '2026 年 1 月 — 12 月', type: '年度人生年鉴', title: '这一年，我留下了什么',
        intro: '从整年的书、旅行、作品和相聚中挑选几页，装订成可以带走的一本个人年鉴。',
        metrics: [['人生章节','4','章'],['读完书籍','14','本'],['精选往事','8','件']],
        storyHead: '翻开年鉴的三个章节',
        moments: [['春 · 探索','和朋友第一次出发','旅行照片和途中的手记并排收录。'],['秋 · 创作','从第一张草图开始','按发生日期整理作品，以及帮助过自己的人。'],['冬 · 成长','留给阅读的那些夜晚','把百日阅读和年度收藏挑入分享卡片。']],
        next: '明年想把时间留给谁、留给什么？', nextCopy: '重读愿景、满意度和重要经历，把最看重的一条路线带入下一年。'
      },
      birthday: {
        range: '上一个生日 — 这一次生日', type: '生日章节', title: '给下一岁的自己',
        intro: '生日按自己的年龄章节来回看。挑选这一岁最舍不得忘记的经历，再给下一岁写一封短信。',
        metrics: [['精选事件','5','件'],['重要同行','3','人'],['给未来的信','1','封']],
        storyHead: '属于这一岁的三页',
        moments: [['这一岁的起点','想多去一些陌生地方','重新读一读上次生日写给自己的愿望。'],['这一岁的留念','我想记住的那个人','把一件日常小事和合照选进生日回忆。'],['下一岁的约定','等下次生日再来读','给未来的自己留一句话，带入下一章。']],
        next: '下一岁，你想怎样度过？', nextCopy: '可以继续上一个愿望，调整步调，或为新的重心开章。'
      }
    };

    const reportFields = {
      range:'#cy-period-range',type:'#cy-report-type',title:'#cy-report-title',
      intro:'#cy-report-intro',storyHead:'#cy-story-head',next:'#cy-next-title',nextCopy:'#cy-next-copy'
    };
    const metricBox = inSeason('#cy-metrics');
    const storyBox = inSeason('#cy-moments');
    const copyTriples = (box) => [...box.children].map(item => [...item.children].map(part => part.textContent));
    periods.quarter = Object.fromEntries(Object.entries(reportFields).map(([key, sel]) => [key, inSeason(sel).textContent]));
    periods.quarter.metrics = copyTriples(metricBox);
    periods.quarter.moments = copyTriples(storyBox);

    function displayTriples(container, items, wrap, parts) {
      const fragment = document.createDocumentFragment();
      for (const row of items) {
        const item = document.createElement(wrap);
        row.forEach((value, i) => {
          const part = document.createElement(parts[i]);
          part.textContent = value;
          item.append(part);
        });
        fragment.append(item);
      }
      container.replaceChildren(fragment);
    }
    const periodButtons = [...season.querySelectorAll('[data-cy-period]')];
    const nextButtons = [...season.querySelectorAll('[data-cy-next]')];
    const feedback = inSeason('#cy-next-feedback');
    const nextDefault = feedback.textContent;
    const nextOptions = {
      continue:'继续当前阅读章节。过去的行动、累计时间和当前里程碑一起承接到下个阶段。',
      adjust:'保留阅读经历，把下一阶段的目标改为「每周留出两个阅读夜」。之前读完的书仍然能在编年史里找到。',
      new:'为本章写一句结束语，把里程碑收入旧章，再开启一个自行命名的新章节。个人领地里的物件继续保留。'
    };
    for (const button of periodButtons) button.addEventListener('click', () => {
      const key = button.dataset.cyPeriod, report = periods[key];
      selectButtons(periodButtons, key, 'cyPeriod');
      for (const [field, selector] of Object.entries(reportFields)) inSeason(selector).textContent = report[field];
      metricBox.classList.toggle('cy-three', report.metrics.length === 3);
      displayTriples(metricBox, report.metrics, 'div', ['span','strong','small']);
      displayTriples(storyBox, report.moments, 'li', ['span','b','p']);
      selectButtons(nextButtons, '', 'cyNext');
      feedback.textContent = nextDefault;
      inSeason('#cy-season-status').textContent = '已切换到' + button.textContent + '报告样例，' + report.title + '。';
    });
    for (const button of nextButtons) button.addEventListener('click', () => {
      const key = button.dataset.cyNext;
      selectButtons(nextButtons, key, 'cyNext');
      feedback.textContent = nextOptions[key];
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountCycle, {once:true});
  else mountCycle();
})();
