(() => {
  const q = id => document.getElementById(id);
  const steps = [
    ['选择目标','“我想把阅读重新放回生活里。”这一章的目标由自己定，例如这个月留出四个阅读夜。'],
    ['采取行动','一天晚上读到最后一页，记录书名与感想。普通的一次阅读也可以留下，即使还没读完。'],
    ['看见反馈','阅读习惯延续，读完的书推进本数目标。点亮的书房或新收藏，记得是哪次行动带来的。'],
    ['留下经历','把这次阅读放进个人时间线。几个月后看到那本书，仍能点回当晚留下的话。'],
    ['发现规律','回看时间账本与主观感受，发现周末下午更容易读进去；这个观察来自自己的记录。'],
    ['调整方向','把阅读夜换到周末，或结章后开启别的路线。下个阶段继续带着已有的书与回忆。']
  ];
  const tabs = [
    ['今日','留哪件事给今天？','先看自己的状态，再决定今天想投入的事。',['角色状态','今日行动','专注计时','随机支线']],
    ['旅程','我在向哪里走？','从当下的主线进入阶段目标，也可以看看最近开放了哪片区域。',['人生愿景','主线与支线','阶段副本','探索地图']],
    ['角色','我已经学会了什么？','从一个新称号翻回真实作品，在自己的领地摆上这段经历带来的纪念物。',['职业与身份','技能树','称号与外观','成就与领地']],
    ['洞察','时间花在了哪里？','把这周的生活感受与目标进度放在一起，决定接下来想怎样过。',['人生双面板','时间账本','习惯与情绪','行为规律']],
    ['编年史','有什么值得再看一次？','按日期翻阅照片、手记与重要事件，回到某个阶段，也可以打开自己的年鉴。',['人物与事件','收藏图鉴','赛季结算','年度与生日']]
  ];
  const bind = (attr, render) => {
    const nodes = Array.from(document.querySelectorAll('['+attr+']'));
    function select(index) {
      nodes.forEach((node,i)=>node.setAttribute('aria-pressed',String(i===index)));
      render(index);
    }
    nodes.forEach((node,i)=>node.addEventListener('click',()=>select(i)));
    select(0);
  };
  bind('data-va-orbit',i=>{
    q('va-orbit-title').textContent=steps[i][0];
    q('va-orbit-copy').textContent=steps[i][1];
    document.querySelectorAll('[data-orbit-node]').forEach((el,j)=>el.classList.toggle('va-lit',i===j));
  });
  bind('data-va-app',i=>{
    const [name,title,description,items] = tabs[i];
    q('va-app-kicker').textContent=name+' · 导航构想';
    q('va-app-title').textContent=title;q('va-app-detail').textContent=description;
    q('va-app-items').replaceChildren(...items.map(x=>{const item=document.createElement('span');item.textContent=x;return item}));
  });
  const records = Array.from(document.querySelectorAll('.va-system'));
  function filter() {
    const words=q('va-find').value.trim().toLowerCase().split(/\s+/).filter(Boolean), status=q('va-progress').value;
    let count=0;
    for(const item of records){
      item.hidden=(status!=='全部'&&item.dataset.status!==status)||!words.every(w=>item.textContent.toLowerCase().includes(w));
      if(!item.hidden)count++;
    }
    q('va-count').textContent=count+' 项';q('va-empty').hidden=count>0;
  }
  q('va-find').addEventListener('input',filter);q('va-progress').addEventListener('change',filter);
  window.lifeOpenRequirement=id=>{
    const item=q(id);
    if(item && item.matches('.va-system')){
      if(item.hidden){q('va-find').value='';q('va-progress').value='全部';filter()}
      item.open=true;
    }
  };
})();
