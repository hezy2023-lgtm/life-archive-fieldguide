(() => {
  'use strict';
  const views = window.AppViews = window.AppViews || {};
  const dayMs = 86400000;
  const glyphs = {
    chart:'<path d="M3.5 20h17M6 16v-4m5.8 4v-8m5.8 8V5"/>',
    compass:'<circle cx="12" cy="12" r="8.6"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
    leaf:'<path d="M4 19c8 2 15-4 16-15C9 5 3 10 4 19Zm0 0 10-9"/>',
    star:'<path d="m12 3 2.7 5.8 6.3.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.7l6.3-.9Z"/>',
    book:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v13"/>',
    pin:'<path d="M12 21s7-7.5 7-12a7 7 0 1 0-14 0c0 4.5 7 12 7 12z"/><circle cx="12" cy="9" r="2"/>',
    heart:'<path d="m12 20-8-8C-.5 6.5 7.5 1.3 12 7c4.5-5.7 12.6-.5 8 5z"/>',
    feather:'<path d="M4 20 15 9m-9 8C5 11 9 4 19 3c1 8-3 15-11 15z"/>',
    trail:'<path d="m2 19 8-14 5 8 2-4 5 10zm5-8 3 2 2-3"/>',
    group:'<circle cx="8" cy="8" r="3"/><path d="M2 20c0-4 2.5-6 6-6s6 2 6 6M15 5a3 3 0 0 1 0 6m1 3c3 .4 5 2.3 5 6"/>',
    privacy:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h3"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    arrow:'<path d="m9 5 7 7-7 7"/>',
    edit:'<path d="m4 17 11-11 3 3L7 20l-4 1zM14 7l3 3"/>',
    down:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    up:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>',
    phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 5h4m-3 14h2"/>'
  };
  const svg = name => '<svg class="gx-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(glyphs[name] || glyphs.compass)+'</svg>';
  const starPattern = '<svg class="gx-sky" viewBox="0 0 165 110" fill="none" aria-hidden="true"><path d="m8 91 36-31 22 6 31-33 28 8 24-28" stroke="#a89fd9" stroke-width=".9" stroke-dasharray="3 3"/><g fill="#e3d7ff"><circle cx="8" cy="91" r="2"/><circle cx="44" cy="60" r="2.8"/><circle cx="66" cy="66" r="1.9"/><circle cx="97" cy="33" r="3.3"/><circle cx="125" cy="41" r="2.2"/></g><path d="m149 6 1.5 5.4 5.5 1.4-5.5 1.6-1.5 5.6-1.6-5.6-5.5-1.6 5.5-1.4Z" fill="#efc29b"/><g fill="#d2c9ee" opacity=".65"><circle cx="75" cy="19" r="1.2"/><circle cx="14" cy="39" r="1.1"/><circle cx="88" cy="84" r=".9"/><circle cx="128" cy="69" r="1.6"/><circle cx="55" cy="34" r=".8"/></g></svg>';
  const formatDate = value => value.slice(5).replace('-','/');
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function dayNumber(date) { return Math.floor(Date.parse(date+'T00:00:00Z')/dayMs); }
  function dayLabel(index) { return new Date(index*dayMs).toISOString().slice(0,10); }
  function daysFor(entries, type, asOf) {
    return [...new Set(entries.filter(e=>(!type||e.type===type)&&e.date<=asOf).map(e=>dayNumber(e.date)).filter(Number.isFinite))].sort((a,b)=>a-b);
  }
  function longestRun(days) {
    let max=0, run=0, last=-Infinity;
    for(const date of days){run=date===last+1?run+1:1;max=Math.max(max,run);last=date;}
    return max;
  }
  function liveRun(days,today) {
    if(!days.length || dayNumber(today)-days[days.length-1]>1) return 0;
    let count=1;
    for(let i=days.length-1;i>0&&days[i]===days[i-1]+1;i--)count++;
    return count;
  }
  function nav(root,ctx) {
    root.querySelectorAll('[data-gx-go]').forEach(button=>button.onclick=()=>ctx.go(button.dataset.gxGo,button.dataset.gxId?{id:button.dataset.gxId}:{}));
  }
  function link(view,label,icon,description) {
    return '<button type="button" class="gx-link" data-gx-go="'+view+'"><span class="gx-linkicon">'+svg(icon)+'</span><span><b>'+label+'</b><small>'+description+'</small></span>'+svg('arrow')+'</button>';
  }
  function stampTriggers(entries) {
    const sorted=[...entries].sort((a,b)=>a.date.localeCompare(b.date));
    const days=new Set();
    const seventh=sorted.find(e=>{days.add(e.date);return days.size===7;});
    return [
      {name:'启程',icon:'compass',requirement:'记下第一件事',record:sorted[0]},
      {name:'合上书页',icon:'book',requirement:'首次读完一本书',record:sorted.find(e=>e.type==='finish')},
      {name:'新坐标',icon:'pin',requirement:'首次探索新地点',record:sorted.find(e=>e.type==='travel')},
      {name:'相伴时刻',icon:'heart',requirement:'首次记录相处',record:sorted.find(e=>e.type==='connect')},
      {name:'七日足迹',icon:'trail',requirement:'在七个日期有记录',record:seventh}
    ];
  }
  views.growth=(root,ctx)=>{
    const {entries,chapters}=ctx.read(), today=ctx.today();
    const days=daysFor(entries,null,today), recent=new Set(days.slice(-7)), todayIndex=dayNumber(today);
    const stamps=stampTriggers(entries), unlocked=stamps.filter(s=>s.record).length;
    const types=new Map(ctx.types.map(t=>[t.id,t]));
    const byChapter=new Map(chapters.map(c=>[c.id,c]));
    const totals=new Map();
    for(const e of entries){const key=byChapter.get(e.chapterId)?.domain||types.get(e.type)?.domain||'自由探索';totals.set(key,(totals.get(key)||0)+1);}
    const ranks=[...totals].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'zh'));
    const top=ranks.length?ranks[0][1]:1;
    const week=Array.from({length:7},(_,i)=>{
      const d=todayIndex-6+i;return '<div class="gx-day '+(recent.has(d)?'is-on':'')+'"><i></i><span>'+(d===todayIndex?'今天':formatDate(dayLabel(d)))+'</span></div>';
    }).join('');
    root.innerHTML='<div class="gx-wrap"><header class="gx-heading"><h1>成长手册</h1><p>走过的日子，都有迹可循。</p></header>'+
      '<section class="gx-hero">'+starPattern+'<h2>'+svg('compass')+' 我的足迹</h2><div class="gx-stats"><div><strong>'+entries.length+'</strong><span>件行动</span></div><div><strong>'+days.length+'</strong><span>个记录日</span></div><div><strong>'+unlocked+'</strong><span>枚印记</span></div></div></section>'+
      '<section class="gx-card"><div class="gx-head"><h2>最近七天</h2><small>按记录日期</small></div><div class="gx-week" role="img" aria-label="'+Array.from({length:7},(_,i)=>{const d=todayIndex-6+i;return formatDate(dayLabel(d))+(recent.has(d)?'有记录':'无记录')}).join('，')+'">'+week+'</div></section>'+
      '<section class="gx-card"><div class="gx-head"><h2>成长印记</h2><small>'+unlocked+' / '+stamps.length+' 已点亮</small></div><div class="gx-stamps">'+stamps.map((s,i)=>{
        const content='<i class="gx-stampface gx-face-'+i+'">'+svg(s.icon)+'</i><strong>'+s.name+'</strong><small>'+(s.record?formatDate(s.record.date)+' 点亮':s.requirement)+'</small>';
        return s.record?'<button type="button" class="gx-stamp is-on" aria-label="'+s.name+'，查看触发记录" data-gx-go="entry" data-gx-id="'+escape(s.record.id)+'">'+content+'</button>':'<div class="gx-stamp">'+content+'</div>';
      }).join('')+'</div></section>'+
      '<section class="gx-card"><div class="gx-head"><h2>投入过的方向</h2><small>按行动次数</small></div>'+(ranks.length?'<div class="gx-bars">'+ranks.map(([name,n],i)=>'<div><span>'+escape(name)+'</span><strong>'+n+' 次</strong><i><b class="gx-bar-'+(i%4)+'" style="width:'+Math.round(n*100/top)+'%"></b></i></div>').join('')+'</div>':'<p class="gx-hint">写下第一条行动后，这里会出现你投入过的人生方向。</p><button type="button" class="app-btn secondary" data-gx-go="record">去记一件事</button>')+'</section>'+
      '<section class="gx-card gx-linkpanel">'+link('social','同行与对比','group','同日同行、习惯连续天数')+link('chapters','我的章节','book','查看阶段目标与进度')+'</section></div>';
    window.LifeWorld(root,ctx);
    nav(root,ctx);
  };
  const demoOthers={read:36,finish:12,travel:17,connect:25,create:9,move:31,custom:6};
  // Each number is the longest run of one fictitious participant during a fixed 120-day window.
  const cohort=Array.from({length:76},(_,i)=>1+Math.floor(i*98/75)).concat(Array(8).fill(100),Array.from({length:16},(_,i)=>101+i));
  function comparison(mark) {
    const less=cohort.filter(v=>v<mark).length,equal=cohort.filter(v=>v===mark).length;
    const sizes=[less,equal,100-less-equal];
    return '<div class="gx-dist" role="img" aria-label="低于 '+mark+' 天 '+less+' 人，持平 '+equal+' 人，高于 '+mark+' 天 '+sizes[2]+' 人">'+sizes.map((n,i)=>n?'<i class="gx-seg'+i+'" style="flex:'+n+'"></i>':'').join('')+'</div><div class="gx-legend">'+sizes.map((n,i)=>'<span><i class="gx-seg'+i+'"></i>'+['较短','并列','更长'][i]+' '+n+'</span>').join('')+'</div>';
  }
  function switcher(key,on,label,desc) {
    return '<label class="gx-switchline"><span><b>'+label+'</b><small>'+desc+'</small></span><input type="checkbox" data-gx-switch="'+key+'" '+(on?'checked':'')+'><i aria-hidden="true"></i></label>';
  }
  function bindSwitches(root,ctx,after) {
    root.querySelectorAll('[data-gx-switch]').forEach(box=>box.onchange=()=>{
      const key=box.dataset.gxSwitch,value=box.checked;
      if(ctx.change(s=>{s.prefs[key]=value})===false){box.checked=!value;ctx.toast('当前浏览器无法保存设置');return}
      after();
    });
  }
  views.social=(root,ctx,args={})=>{
    const state=ctx.read(),types=ctx.types;
    const selected=types.find(t=>t.id===args.type)||types.find(t=>t.id==='finish')||types[0];
    const tab=args.tab==='habit'?'habit':'today';
    const today=ctx.today(),mine=state.entries.filter(e=>e.type===selected.id&&e.date===today).length;
    const days=daysFor(state.entries,selected.id,today),activeCount=liveRun(days,today),longest=longestRun(days);
    const start=days[0],eligible=days.length>0&&dayNumber(today)-start>=119;
    const obs=days.length?longestRun(days.filter(d=>d<start+120)):0;
    const eligibleMark=eligible&&obs>=100;
    let material='';
    if(tab==='today'){
      material='<section class="gx-card"><div class="gx-head"><h2>今天的手记</h2><small>'+escape(today)+'</small></div><p class="gx-ownline">你今天记录了 <b>'+mine+'</b> 次「'+escape(selected.label)+'」。</p></section>'+
        '<section class="gx-card">'+switcher('social',state.prefs.social,'查看同行示例','仅在本机展示虚构样本')+
        (state.prefs.social?'<div class="gx-sample"><small>虚构同行样本</small><p class="gx-number">'+(demoOthers[selected.id]||6)+' <span>人</span></p><p>在这个示例里，同一天还有这些人记录了「'+escape(selected.label)+'」。每人只计一次。</p><small>页面没有接入真实玩家数据。读过书和读完一本书分别统计。</small></div>':'')+'</section>';
    } else{
      const windowNote=days.length?'个人观察期从 '+dayLabel(start)+' 起。':'写下第一条同类记录后开始计算。';
      material='<section class="gx-card"><div class="gx-head"><h2>我的习惯记录</h2><small>同一天计一次</small></div><div class="gx-personalnums"><div><b>'+activeCount+'</b><span>当前连续 / 天</span></div><div><b>'+longest+'</b><span>历史最长 / 天</span></div><div><b>'+days.length+'</b><span>累计 / 天</span></div></div><div class="gx-meter"><i style="width:'+Math.min(longest,100)+'%"></i></div><p class="gx-hint">'+(longest>=100?'已留下至少一段 100 天的连续记录。':'百日里程碑：最长连续 '+longest+' / 100 天。')+' 连续到昨天的记录，今天仍可接续。</p></section>'+
        '<section class="gx-card">'+switcher('comparison',state.prefs.comparison,'查看同组对比示例','100 名虚构玩家，固定观察 120 天')+
        (state.prefs.comparison?'<div class="gx-sample"><small>'+(eligibleMark?'个人记录 × 虚构样本':'虚构百日案例')+'</small><h3>'+(eligibleMark?'你的首个观察期最长连续 '+obs+' 天':'如果一位玩家连续记录 100 天')+'</h3><p>'+(eligibleMark?'在第一个 120 天内，这段连续记录比模拟样本中 '+cohort.filter(v=>v<obs).length+'% 的记录长。':'在这 100 个同类习惯的示例记录中，76 人未满百天，8 人恰好百天，16 人超过百天。')+'</p>'+comparison(eligibleMark?obs:100)+'<details><summary>查看统计口径</summary><p>两边均看首次同类记录起连续 120 天内的最长连续天数。比较组包括中断的人；“超过”只计算严格少于自己的记录。'+windowNote+(eligibleMark?'':' 观察满 120 天且这一段最长连续达到 100 天，才会展示个人与示例组的对照。')+'</p></details></div>':'')+'</section>';
    }
    root.innerHTML='<div class="gx-wrap"><header class="gx-heading"><h1>同行与对比</h1><p>看看自己的节奏，也可以看看同行示例。</p></header><div role="group" aria-label="对比视角" class="gx-segments"><button type="button" data-gx-tab="today" aria-pressed="'+(tab==='today')+'">同日同行</button><button type="button" data-gx-tab="habit" aria-pressed="'+(tab==='habit')+'">百日坚持</button></div><label class="gx-selectlabel">选择行动<select data-gx-type>'+types.map(t=>'<option value="'+escape(t.id)+'" '+(t.id===selected.id?'selected':'')+'>'+escape(t.label)+'</option>').join('')+'</select></label>'+material+'<button type="button" class="app-btn secondary gx-back" data-gx-go="growth">回到成长手册</button></div>';
    root.querySelectorAll('[data-gx-tab]').forEach(b=>b.onclick=()=>views.social(root,ctx,{type:selected.id,tab:b.dataset.gxTab}));
    root.querySelector('[data-gx-type]').onchange=e=>views.social(root,ctx,{type:e.target.value,tab});
    bindSwitches(root,ctx,()=>views.social(root,ctx,{type:selected.id,tab}));nav(root,ctx);
  };
  function option(value,label,selected) {return '<option value="'+value+'" '+(value===selected?'selected':'')+'>'+label+'</option>';}
  views.profile=(root,ctx)=>{
    const s=ctx.read(),p=s.prefs,bday=(p.birthday||'').split('-'),name=s.profile?.name||'';
    const months=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0'));
    function birthdayDays(m){return m?new Date(Date.UTC(2000,Number(m),0)).getUTCDate():31;}
    function dayOptions(m,day){return option('','日',day)+Array.from({length:birthdayDays(m)},(_,i)=>{const v=String(i+1).padStart(2,'0');return option(v,(i+1)+' 日',day)}).join('');}
    root.innerHTML='<div class="gx-wrap"><header class="gx-heading"><h1>我的存档</h1><p>在这里调整手记、回顾和提醒的偏好。</p></header>'+
      '<section class="gx-profilebox"><span>'+svg('compass')+'</span><div><strong>'+escape(name||'旅行者')+'</strong><small>'+(s.sample?'示例存档':'私人存档')+' · 当前浏览器</small></div></section>'+
      '<form class="gx-card gx-form" data-gx-personal><h2>个人设置</h2><label>称呼<input name="displayName" maxlength="24" value="'+escape(name)+'" placeholder="希望怎样称呼你" autocomplete="off"></label><fieldset><legend>生日回顾 <small>选填</small></legend><div class="gx-datefields"><select name="birthMonth" aria-label="生日月份">'+option('','月',bday[0])+months.map((m,i)=>option(m,(i+1)+' 月',bday[0])).join('')+'</select><select name="birthDay" aria-label="生日日期">'+dayOptions(bday[0],bday[1])+'</select></div><small>填写月日即可在编年史中回顾过去一岁。</small></fieldset><label>提醒时段<select name="when">'+option('','静默',p.reminder||'')+option('12:40','午休 · 12:40',p.reminder)+option('20:40','晚上 · 20:40',p.reminder)+'</select><small>按北京时间，当天到点后打开今日页可见提醒；只在 App 内显示。</small></label><output class="gx-preview" data-gx-reminder></output><button type="submit" class="app-btn">保存个人设置</button></form>'+
      '<section class="gx-card"><div class="gx-head"><h2>隐私与比较</h2>'+svg('privacy')+'</div>'+switcher('social',p.social,'同行示例','展示同日行动的虚构参与人数')+switcher('comparison',p.comparison,'同组对比示例','展示百日坚持的模拟分布')+'</section>'+
      '<section class="gx-card"><div class="gx-head"><h2>存档与安装</h2>'+svg('phone')+'</div><p class="gx-hint">记录保存在当前浏览器。更换设备前，可先导出备份。</p><div class="gx-tools"><button type="button" data-gx-cmd="exportBackup">'+svg('down')+'导出备份</button><button type="button" data-gx-cmd="importBackup">'+svg('up')+'导入备份</button><button type="button" data-gx-cmd="install">'+svg('phone')+'添加到主屏幕</button></div></section>'+
      (s.sample?'<section class="gx-card"><div class="gx-head"><h2>返回个人存档</h2></div><p class="gx-hint">示例和你的手记分别保存。</p><button type="button" class="app-btn secondary" data-gx-cmd="startFresh">返回我的存档</button></section>':'<section class="gx-card"><div class="gx-head"><h2>示例旅程</h2></div><p class="gx-hint">在另一本手记中体验阿岚的章节和行动。</p><button type="button" class="app-btn secondary" data-gx-cmd="startSample">打开示例存档</button></section>')+'</div>';
    const form=root.querySelector('[data-gx-personal]'), month=form.elements.birthMonth,day=form.elements.birthDay,when=form.elements.when;
    function renderReminder(){const out=root.querySelector('[data-gx-reminder]');out.innerHTML=svg('clock')+'<span>'+(!when.value?'当前为静默时段。':escape(when.value)+' 提示预览 · 今天有一件想留在手记里的小事吗？')+'</span>';}
    month.onchange=()=>{const previous=day.value;day.innerHTML=dayOptions(month.value,month.value?previous:'');};when.onchange=renderReminder;renderReminder();
    form.onsubmit=e=>{
      e.preventDefault();
      if(Boolean(month.value)!==Boolean(day.value)){ctx.toast('请同时选择生日的月和日，或同时留空');return;}
      const newName=form.elements.displayName.value.trim(),birthday=month.value?month.value+'-'+day.value:'',reminder=when.value;
      if(ctx.change(next=>{next.profile.name=newName;next.prefs.birthday=birthday;next.prefs.reminder=reminder})===false){ctx.toast('当前浏览器无法保存设置');return;}
      views.profile(root,ctx);ctx.toast('已保存个人设置');
    };
    bindSwitches(root,ctx,()=>ctx.toast('已更新显示偏好'));
    root.querySelectorAll('[data-gx-cmd]').forEach(button=>button.onclick=()=>{const cmd=button.dataset.gxCmd;if(typeof ctx[cmd]==='function')ctx[cmd]();});
  };
})();
