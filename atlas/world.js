(() => {
  const root = document.querySelector('.wc-world');
  if (!root) return;
  const skillDetails = {
    design: ['已有身份', 'UI 设计师', '在个人档案里登记现有职业，选择公开展示的名称。', '选择一项完成过的界面设计，补录作品和日期。', '把擅长的设计能力带入产品设计或 AI 辅助开发。'],
    product: ['成长技能', '产品设计', '把生活里的问题写成可以试用的产品方案。', '选定一个真实问题，写下解决方案并完成第一轮原型。', '研究用户的使用过程，或推敲成本和定价。'],
    code: ['成长技能', 'AI 辅助开发', '整理需求、拆分实现步骤、检查能否正常运行。', '在模拟器运行一个属于自己的小功能，记录遇到的问题与修改。', '尝试独立开发可交付功能，练习一次应用发行。'],
    research: ['共享技能', '用户研究', '这项能力也能用在原有设计项目与后续产品运营中。', '观察一位试用者完成首次记录，写下一个原本忽略的问题。', '修订产品流程；同一次访谈可以关联多个技能或章节。'],
    pricing: ['成长技能', '商业定价', '想清楚谁愿意为哪一项服务付费。', '访谈潜在用户，写下一版价格假设和一项待验证的问题。', '回看反馈，调整方案，作为首作发布的准备之一。'],
    build: ['成长技能', '独立开发', '亲手完成一条可以操作、保存和恢复的功能流程。', '把原型变成可运行版本，留下测试过的设备和版本记录。', '将这版产品交给小范围用户体验。'],
    release: ['成长技能', '应用发行', '从可运行的版本，走到一个别人能打开的公开作品。', '记录提交审核、处理反馈与实际发布日期。', '将发布事件关联到作品档案和本次章节。'],
    launch: ['作品里程碑', '独立产品上线', '第一次上线把几条技能分支联结成一件可回看的作品。', '在编年史保存名称、发布日期、链接和感想，完成「创造第一个作品」章节。', '认领「独立开发者」身份，解锁首作纪念成就、创作领域和个人工作室。'],
    indie: ['身份里程碑', '独立开发者', '亲手做的产品第一次可以被别人下载。把这一天加入编年史，就有了认领新身份的依据。', '发布第一款独立 App，留下上架日期、作品链接和自己的感想。', '继续创作第二件作品，也可以试着运营已有产品。原来的设计师身份仍可展示。'],
    creator: ['可选分支', '自由创作者', '决定下一段时间想按什么节奏接项目、做作品。', '为时间自主或创作收入写下自己的阶段标准，再留下实际进展。', '继续积累新作品，也可以暂缓这条路线。'],
    operator: ['可选分支', '产品经营者', '把已上线的产品带到能持续迭代的阶段。', '记录一次来自真实用户的反馈，再记录因它而发布的改动。', '学习留存、服务设计或商业化，选择下一项自己想实践的技能。']
  };
  const domainNodes = [
    ['知识书房', '人生领域 · 已探索', '第一条阅读手记点亮书房。后来读完的每一本书都能留下题名、日期和当时的想法。', '12 月 8 日 · 读完一本书，补上最后一段读书笔记。'],
    ['相伴小镇', '人生领域 · 已探索', '散步、长谈、共同生活的小事可以落在同一处。回看时能看见一段关系走过的路。', '11 月 12 日 · 和朋友久别重逢，沿河走到黄昏。'],
    ['创作工坊', '人生领域 · 已探索', '完成一件作品，工坊里就多一份创作记录。第一次公开发布可以让新区域开放。', '11 月 28 日 · 把独立制作的 App 发给第一批体验者。'],
    ['未知领域', '人生领域 · 待发现', '试着为一次夜间散步录下街道的声音，看看这次小尝试会打开哪一条新路线。', '12 月 2 日 · 夜间散步，第一次停下来听桥下的水声。']
  ];
  const soundNode = ['声音采集站', '人生领域 · 新发现', '第一次为环境声音留下记录，原本未知的区域有了名字。你可以继续收集日常声景。', '12 月 2 日 · 散步时录下桥边水声，成为第一件声音藏品。'];
  const placeNodes = [
    ['湖边书店', '真实地点 · 城市漫游示意', '把在书店读完一本书的记录放回当时的街区。同一笔手记也能出现在知识领域。', '12 月 8 日 · 在湖边书店读完最后一章。'],
    ['运河街区', '真实地点 · 城市漫游示意', '保留散步途经的街区、同行的人和想记住的一句话。', '11 月 12 日 · 和朋友沿河散步。'],
    ['小剧场', '真实地点 · 城市漫游示意', '演出与兴趣体验也可以成为城市足迹，同一地点支持多次到访。', '11 月 23 日 · 第一次在这座剧场看演出。'],
    ['社区公园', '真实地点 · 城市漫游示意', '日常活动能点亮家附近的地点。地点信息、照片与手记由自己选择保存。', '12 月 2 日 · 傍晚在公园里听水声。']
  ];
  const roomItems = {
    book: ['书架藏品 · 完成阅读','那本一起读过的书','书脊上可以写下书名。多年后点开，仍能读到合上书时留下的那句话。','2026.12.08','读完了一本书','读到最后一页，记下最想讲给朋友听的那一段。'],
    frame: ['纪念相框 · 重要日子','一起搬进去的那天','把共同生活里值得记住的时刻放进相框。可选一张照片，也可以只留下日期和文字。','2026.09.19','第一次在新家做晚饭','两个人把箱子暂时堆在一边，空出餐桌，一起吃了第一顿饭。'],
    lamp: ['工作台灯 · 首作发布','亮到很晚的工作台','创作工作室在第一件作品发布时开放。这盏台灯保留了作品的发布日期和最初的感想。','2026.11.28','正式发布第一款独立 App','按下发布之后，收到第一条来自体验者的消息。']
  };
  const mapArt = root.querySelector('#wc-map-art');
  const mapDetail = root.querySelector('#wc-map-detail');
  const discover = root.querySelector('#wc-discover');
  const skillDetail = root.querySelector('#wc-skill-detail');
  const roomDetail = root.querySelector('#wc-room-detail');
  const pins = [...root.querySelectorAll('[data-wc-pin]')];
  let mapMode = 'domains';
  let discovered = false;

  function markSelection(selector, current) {
    root.querySelectorAll(selector).forEach(button => {
      button.setAttribute('aria-pressed', String(button === current));
    });
  }

  // All descriptions are authored examples, never user-entered content.
  function showSkill(button) {
    const [kind, title, intro, origin, next] = skillDetails[button.dataset.wcNode];
    markSelection('[data-wc-node]', button);
    skillDetail.innerHTML = '<span class="wc-kicker">' + kind + ' · 示例</span><h4>' + title + '</h4><p>' + intro + '</p><dl><dt>经历或作品</dt><dd>' + origin + '</dd><dt>下一步可以选</dt><dd>' + next + '</dd></dl>';
  }

  function selectPlace(index) {
    const isDomains = mapMode === 'domains';
    const nodes = isDomains ? [...domainNodes.slice(0, 3), discovered ? soundNode : domainNodes[3]] : placeNodes;
    const [title, kind, explanation, event] = nodes[index];
    pins.forEach((pin, i) => {
      pin.textContent = nodes[i][0];
      pin.classList.toggle('wc-unknown', isDomains && i === 3 && !discovered);
    });
    markSelection('[data-wc-pin]', pins[index]);
    mapDetail.innerHTML = '<span class="wc-kicker">' + kind + '</span><h4>' + title + '</h4><p>' + explanation + '</p><dl><dt>来自哪一笔</dt><dd>' + event + '</dd></dl>';
    discover.hidden = !(isDomains && index === 3);
    discover.textContent = discovered ? '重看发现之前' : '体验解锁声音采集站';
  }

  function showItem(button) {
    const [kind, name, summary, date, record, memory] = roomItems[button.dataset.wcItem];
    markSelection('[data-wc-item]', button);
    roomDetail.innerHTML = '<span class="wc-kicker">' + kind + '</span><h4>' + name + '</h4><p>' + summary + '</p><div class="wc-memory"><small>编年史示例 · ' + date + '</small><strong>' + record + '</strong><p>' + memory + '</p></div>';
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.wcNode) showSkill(button);
    if (button.dataset.wcMap) {
      mapMode = button.dataset.wcMap;
      markSelection('[data-wc-map]', button);
      mapArt.querySelector('.wc-place-shapes').setAttribute('display', mapMode === 'places' ? 'inline' : 'none');
      mapArt.querySelector('.wc-domain-shapes').setAttribute('display', mapMode === 'domains' ? 'inline' : 'none');
      selectPlace(0);
    }
    if (button.dataset.wcPin !== undefined) selectPlace(Number(button.dataset.wcPin));
    if (button === discover) {
      discovered = !discovered;
      selectPlace(3);
    }
    if (button.dataset.wcItem) showItem(button);
  });
})();
