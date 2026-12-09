(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  if (!$('in-dimension-list')) return;

  // These are fictional examples used in the public design guide.
  const dimensions = [
    ['事业', '职业发展、专业成就、创造价值', '把自己的专业能力用在真正认同的作品上', '这个季度完成一份独立作品集', '整理一份项目复盘，挑出值得展示的过程稿'],
    ['财富', '经济安全、资产积累、自主收入', '面对生活变化时，有从容选择的空间', '在三个月内整理一份适合自己的生活预算', '记下本周的一次固定支出'],
    ['爱情', '亲密关系、陪伴、共同生活', '两个人都能放心说出想法', '这个月留出四个可以好好聊天的晚上', '和伴侣约一个适合双方的时间'],
    ['人际', '家庭、朋友、社会联结', '让重要的人感到彼此的关心', '本月与两位想念的朋友重新联系', '给一位朋友发条真心想说的话'],
    ['健康', '身体状态、睡眠、心理舒适度', '给身体和情绪留出舒服的节奏', '这周留出三个放松的晚上', '今晚根据自己的感受选一次散步或休息'],
    ['成长', '知识、技能、自我认知', '在忙碌的日子里继续阅读并形成自己的观点', '今年读完 20 本想读的书', '读完这一章，留下一个想继续追问的问题'],
    ['探索', '旅行、兴趣、艺术、人生体验', '在熟悉的城市里也经常遇见新鲜事', '这个季节去三个想探索的地方', '选一个附近的展览，为周末留出半天'],
    ['自由', '时间自主权、居住选择、生活方式', '有足够的经济能力和时间自由，选择喜欢的城市、工作和生活方式', '建立每月 8,000 元的独立收入来源，覆盖住房成本', '从研究竞品、制作原型、访谈潜在用户中选一步，逐步完成第一款 App']
  ];
  const priorities = new Set(['财富', '成长', '自由']);
  let current = 7;
  const dimList = $('in-dimension-list');
  dimensions.forEach(([name, meaning], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'in-dimension';
    button.innerHTML = '<strong>' + name + '</strong><span>' + meaning + '</span>';
    button.addEventListener('click', () => {
      current = i;
      showDimension();
    });
    dimList.append(button);
  });
  function showDimension(message) {
    const [name, , vision, goal, action] = dimensions[current];
    Array.from(dimList.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
    $('in-vision').textContent = vision;
    $('in-goal').textContent = goal;
    $('in-action').textContent = action;
    $('in-focus-list').textContent = priorities.size ? [...priorities].join(' · ') : '当前自由探索';
    const active = priorities.has(name);
    $('in-prioritize').textContent = (active ? '移出重点 · ' : '加入重点 · ') + name;
    $('in-prioritize').setAttribute('aria-pressed', String(active));
    $('in-focus-notice').textContent = message || '此示例可选零至三项，生活节奏有变化时可以随时更换。';
  }
  $('in-prioritize').addEventListener('click', () => {
    const name = dimensions[current][0];
    if (priorities.has(name)) priorities.delete(name);
    else if (priorities.size < 3) priorities.add(name);
    else {
      showDimension('已有三项重点。点选其中一个维度并移出，即可空出位置。');
      return;
    }
    showDimension('本次示例已更新，目前有 ' + priorities.size + ' 项阶段重点。');
  });
  showDimension();

  const metrics = {
    importance: {values:[90,65,85,60,95,55,70,88], label:'重视程度', title:'我真正重视什么？', copy:'由本人给出优先次序。一项对我很重要的事情，也可能暂时排在下一个阶段。', example:'自由 · 重视程度 88 / 100', question:'当工作与个人时间冲突时，我想优先守住什么？'},
    progress: {values:[85,60,80,55,65,75,45,30], label:'目标进展', title:'距离这一阶段的目标还有多远？', copy:'用本人确认的完成条件衡量进度。例如年度阅读 20 本，完成 12 本可计作该目标 60%。', example:'自由 · 阶段进展 30%', question:'若方向仍然重要，接下来最小且可实行的一步是什么？'},
    satisfaction: {values:[60,45,90,75,70,85,65,40], label:'生活满意度', title:'我喜欢在这个维度上的生活吗？', copy:'由本人在愿意的时间自评。目标推进很快，也可能希望把节奏放慢一些。', example:'自由 · 满意度 40 / 100', question:'哪些选择让我更自在，哪些安排正在挤压我的时间？'}
  };
  const radar = $('in-radar');
  const polar = (i, r) => [165 + Math.sin(i * Math.PI / 4) * r, 141 - Math.cos(i * Math.PI / 4) * r];
  function radarPoints(values) {
    return values.map((r, i) => polar(i, r).map(n => n.toFixed(1)).join(',')).join(' ');
  }
  function renderMetric(key) {
    const metric = metrics[key];
    $('in-compare').dataset.inMode = key;
    document.querySelectorAll('[data-in-metric]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.inMetric === key)));
    $('in-metric-title').textContent = metric.title;
    $('in-metric-copy').textContent = metric.copy;
    $('in-metric-example').textContent = metric.example;
    $('in-metric-question').textContent = metric.question;
    let graphics = '<title id="in-radar-title">八维' + metric.label + '雷达图，完整数值见下方双面板。</title>';
    for (const radius of [25,50,75,100]) {
      graphics += '<polygon points="' + radarPoints(dimensions.map(() => radius)) + '" fill="none" stroke="#dcd9e3"/>';
    }
    dimensions.forEach(([name], i) => {
      const [x,y] = polar(i, 100), [tx,ty] = polar(i, 125);
      graphics += '<line x1="165" y1="141" x2="' + x + '" y2="' + y + '" stroke="#e2dfe7"/><text x="' + tx + '" y="' + (ty + 5) + '" text-anchor="middle" font-size="14" fill="#484356">' + name + '</text>';
    });
    graphics += '<polygon points="' + radarPoints(metric.values) + '" fill="var(--in-chart)" fill-opacity=".16" stroke="var(--in-chart)" stroke-width="2.2"/>';
    metric.values.forEach((value, i) => {
      const [x,y] = polar(i,value);
      graphics += '<circle cx="' + x + '" cy="' + y + '" r="3" fill="var(--in-chart)"/>';
    });
    radar.innerHTML = graphics;
  }
  $('in-metric-table').innerHTML = dimensions.map(([name], i) => {
    const progress = metrics.progress.values[i], satisfaction = metrics.satisfaction.values[i];
    return '<tr><th scope="row">' + name + '</th><td>' + metrics.importance.values[i] + '/100</td><td><span class="in-bar" aria-hidden="true"><i style="width:' + progress + '%"></i></span>' + progress + '%</td><td><span class="in-bar in-sat" aria-hidden="true"><i style="width:' + satisfaction + '%"></i></span>' + satisfaction + '/100</td></tr>';
  }).join('');
  document.querySelectorAll('[data-in-metric]').forEach(button => button.addEventListener('click', () => renderMetric(button.dataset.inMetric)));
  renderMetric('importance');

  const week = [
    ['睡眠', 52, 56, '#888aa1'], ['工作', 45, 40, '#595874'], ['通勤', 7, 7, '#bcaa90'],
    ['个人成长', 12, 14, '#71887c'], ['陪伴与社交', 22, 21, '#b18f9a'], ['其他', 30, 30, '#b6bac4']
  ];
  function renderWeek(mode) {
    const isActual = mode === 'actual', index = isActual ? 1 : 2;
    document.querySelectorAll('[data-in-time]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.inTime === mode)));
    $('in-time-strip').innerHTML = week.map(item => '<span style="flex:' + item[index] + ';background:' + item[3] + '"></span>').join('');
    $('in-time-legend').innerHTML = week.map(item => '<div><dt><i aria-hidden="true" class="in-time-swatch" style="background:' + item[3] + '"></i>' + item[0] + '</dt><dd>' + item[index] + ' h</dd></div>').join('');
    $('in-time-caption').textContent = isActual ? '合计 168 小时。比上周多了 3.5 小时个人成长时间，非计划娱乐少了 2.4 小时。娱乐是“其他”中的明细。' : '示例预算合计 168 小时。下一周为个人成长预留 14 小时，也为陪伴和休息留出位置。';
  }
  document.querySelectorAll('[data-in-time]').forEach(button => button.addEventListener('click', () => renderWeek(button.dataset.inTime)));
  renderWeek('actual');
  const formatNumber = new Intl.NumberFormat('zh-CN', {maximumFractionDigits:1});
  function projectTime() {
    const mins = Number($('in-minutes').value), years = Number($('in-period').value), hours = mins / 60 * 365 * years;
    $('in-minutes-value').textContent = mins + ' 分钟';
    $('in-years-value').textContent = years + ' 年';
    $('in-hours').textContent = formatNumber.format(hours);
    $('in-workdays').textContent = formatNumber.format(Math.round(hours / 8));
    $('in-projection-text').textContent = '每天 ' + mins + ' 分钟 × 365 天 × ' + years + ' 年 ÷ 60。';
  }
  $('in-minutes').addEventListener('input', projectTime);
  $('in-period').addEventListener('input', projectTime);
  projectTime();

  const states = [['体力感受',75], ['精神精力',48], ['情绪舒适度',60], ['专注感受',42]];
  const controls = $('in-state-list');
  function showState() {
    const [physical, energy, mood, focus] = states.map((state, i) => {
      const value = Number($('in-state-' + i).value);
      $('in-value-' + i).textContent = value + '/100';
      return value;
    });
    let title, copy;
    if (physical < 40 || energy <= 50) {
      title = '恢复支线 · 给自己留出 30 分钟';
      copy = '可以去散步、听音乐、陪宠物，或安静坐一会儿。今天的计划也可以挪到更合适的时候。';
    } else if (mood < 45) {
      title = '生活支线 · 做一件喜欢的小事';
      copy = '可以简单写下此刻的感受，或联系一位信任的人。愿意时再决定下一步。';
    } else if (focus < 50) {
      title = '轻量行动 · 只做第一步';
      copy = '把当前目标拆成短短一段。读两页书、记一个想法都可以成为今天的行动。';
    } else {
      title = '推进主线 · 选择一件想做的事';
      copy = '打开当前章节，挑一个与今天状态相称的行动，也可以临时换一条支线。';
    }
    $('in-state-title').textContent = title;
    $('in-state-copy').textContent = copy;
  }
  states.forEach(([name,value], i) => {
    const field = document.createElement('div');
    field.innerHTML = '<label class="in-state-label" for="in-state-' + i + '">' + name + '<output id="in-value-' + i + '" for="in-state-' + i + '"></output></label><input id="in-state-' + i + '" class="in-range" type="range" min="0" max="100" value="' + value + '" step="1">';
    field.querySelector('input').addEventListener('input', showState);
    controls.append(field);
  });
  showState();
}());
