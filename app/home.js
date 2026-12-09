(() => {
  'use strict';
  const views = window.AppViews = window.AppViews || {};
  const ideas = [
    {id:'reading', title:'找回阅读的晚上', domain:'个人成长', vision:'下班后，留一点安静的时间给自己。', action:'睡前读十分钟，留下一个想法。', target:4, icon:'book'},
    {id:'travel', title:'街角的新风景', domain:'旅行探索', vision:'在熟悉的城市里保持好奇。', action:'走进一个没去过的地方，记下第一印象。', target:3, icon:'mountain'},
    {id:'relation', title:'把周末留给彼此', domain:'亲密关系', vision:'让重要的人感到被认真倾听。', action:'约一次不看手机的饭后散步。', target:2, icon:'heart'}
  ];
  const icons = {
    book:'<path d="M3 5q5-1 9 2 4-3 9-2v14q-5-1-9 2-4-3-9-2zM12 7v14"/>',
    leaf:'<path d="M4 19C2 11 8 4 20 3c0 11-5 18-15 16zm1-1 10-10"/>',
    mountain:'<path d="m2 20 8-14 5 9 3-5 5 10zM7.5 10.5l2.5 2 2-2"/>',
    heart:'<path d="M12 20 4.2 12c-5-5.6 3-12 7.8-5.6C17 .1 24.7 6.4 19.8 12z"/>',
    pen:'<path d="m3 21 5-1 12-12-4-4L4 16zM13.8 6.2l4 4M4 16l4 4"/>',
    map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
    sparkle:'<path d="m12 2 2.4 7.7L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.3z"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4z"/>',
    star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
    flag:'<path d="M5 21V4m0 1c4-3 8 3 14 0v10c-6 3-10-3-14 0"/>',
    layers:'<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    plus:'<path d="M12 4v16M4 12h16"/>', check:'<path d="m4 13 5 5L20 6"/>',
    work:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 11q9 5 18 0"/>',
    move:'<path d="M2 12h5l3-7 4 14 3-7h5"/>', coin:'<circle cx="12" cy="12" r="9"/><path d="m8 7 4 5 4-5m-8 6h8m-8 3h8M12 12v6"/>',
    group:'<circle cx="9" cy="8" r="3"/><path d="M3 20q0-7 6-7t6 7M16 6q5 2 0 5m1 3q4 0 4 6"/>'
  };
  const glyph = name => '<svg class="ah-icon" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.flag)+'</svg>';
  const statuses = {active:'进行中', paused:'已暂停', done:'已完结'};
  const domainIcons = {'个人成长':'book','旅行探索':'mountain','亲密关系':'heart','事业创造':'work','财务生活':'coin','亲友社交':'group','健康活力':'move','自由选择':'leaf'};
  const quick = [['finish','读完一本书','book'],['travel','去了新地方','mountain'],['connect','认真聊聊天','heart'],['custom','其他行动','pen']];
  const render = (root, html) => {root.innerHTML='<div class="ah">'+html+'</div>'};
  function button(root, selector, action) {
    root.querySelectorAll(selector).forEach(el=>el.addEventListener('click',()=>action(el)));
  }
  function listByTime(records) {
    return records.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  }
  function activeChapters(state) { return state.chapters.filter(ch=>ch.status==='active'); }
  function suggestedType(ch) {
    if(ch.domain==='旅行探索')return 'travel';
    if(['亲密关系','亲友社交'].includes(ch.domain))return 'connect';
    if(ch.domain==='事业创造')return 'create';
    if(ch.domain==='健康活力')return 'move';
    if(/读完|看完.*书/.test(ch.action))return 'finish';
    if(/阅读|读书|读.{0,3}分钟|书页/.test(ch.title+ch.action))return 'read';
    return 'custom';
  }
  function heading(label,subtitle) {
    return '<div class="ah-head"><h1>'+label+'</h1>'+(subtitle?'<p>'+subtitle+'</p>':'')+'</div>';
  }
  function countbar(count,target) {
    const percent=Math.max(0,Math.min(100,Math.round((count/Math.max(1,target))*100)));
    return '<div class="ah-track" role="progressbar" aria-label="章节进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><i style="width:'+percent+'%"></i></div>';
  }
  function smallDay(iso){const m=String(iso).match(/^\d{4}-(\d{2})-(\d{2})$/);return m?Number(m[1])+'月'+Number(m[2])+'日':''}
  function todayHeading(iso){
    const d=new Date(iso+'T12:00:00+08:00');
    if(!Number.isFinite(d.getTime()))return '';
    return new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric',weekday:'long'}).format(d);
  }
  function typeLabel(ctx,type){return ctx.types.find(a=>a.id===type)?.label||'自由行动'}
  function rows(ctx,entries){
    const e=ctx.esc;
    return entries.map(row=>'<button type="button" class="ah-entry" data-ah-entry="'+e(row.id)+'"><span class="ah-bullet"></span><span><b>'+e(row.title||typeLabel(ctx,row.type))+'</b><small>'+e(smallDay(row.date))+' · '+e(typeLabel(ctx,row.type))+'</small></span></button>').join('');
  }
  function links(root,ctx){
    button(root,'[data-ah-go]',b=>ctx.go(b.dataset.ahGo));
    button(root,'[data-ah-entry]',b=>ctx.go('entry',{id:b.dataset.ahEntry}));
    button(root,'[data-ah-chapter]',b=>ctx.go('chapter',{id:b.dataset.ahChapter}));
  }
  views.home=(root,ctx)=>{
    const s=ctx.read(),e=ctx.esc;
    const fresh=!s.profile.initialized&&!s.chapters.length&&!s.entries.length;
    const active=activeChapters(s), current=active[0], today=ctx.today();
    const count=current?ctx.progress(current.id):0;const target=current?current.target:0;
    const recent=listByTime(s.entries).slice(0,2);
    const recentHtml=recent.length?'<div class="ah-recent">'+rows(ctx,recent)+'</div>':'<p class="ah-empty">第一笔行动会出现在这里。</p>';
    const selected=current?e(current.title):(fresh?'从今天开始冒险':'今天，自由探索');
    const epoch=current?'当前章节 · '+e(current.domain):'我的旅程';
    const art='<div class="ah-home-cover" role="group" aria-label="我的冒险地图"><div class="ah-covertext"><div class="ah-cover-k">'+glyph('compass')+'<span>'+epoch+'</span></div><h2>'+selected+'</h2>'+(current?'<span class="ah-coverstatus">'+count+' / '+target+' 次行动</span>':'')+'</div></div>';
    const under=fresh?'<div class="ah-welcome"><button class="ah-linkbutton" data-ah-go="onboarding">'+glyph('flag')+'建立我的第一章</button><button class="ah-linkbutton" data-ah-sample>'+glyph('book')+'体验示例存档</button></div>'
      :current?'<div class="ah-next"><div><small>下一步想做</small><b>'+e(current.action||'记录一件与章节有关的小事')+'</b></div><button class="ah-linkbutton" data-ah-chapter="'+e(current.id)+'">看章节</button></div>'
      :'<div class="ah-next"><div><small>自由探索中</small><b>也可以从一个阶段目标开始。</b></div><button class="ah-linkbutton" data-ah-go="chapterEdit">新建章节</button></div>';
    render(root,'<div class="ah-home-head"><span class="ah-date">'+e(todayHeading(today))+'</span><h1>今日手记</h1></div>'+art+under+
      '<button class="ah-primary ah-wide" data-ah-log>'+glyph('pen')+'记一笔现实行动</button>'+
      '<div class="ah-heading-row"><h2>快速记录</h2></div><div class="ah-quick">'+quick.map((q,i)=>'<button class="ah-q'+i+'" data-ah-quick="'+q[0]+'"><span>'+glyph(q[2])+'</span><b>'+q[1]+'</b></button>').join('')+'</div>'+
      '<div class="ah-heading-row"><h2>最近足迹</h2><button class="ah-linkbutton" data-ah-go="history">编年史</button></div>'+recentHtml+
      '<div class="ah-shortcuts"><button data-ah-go="chapters">'+glyph('map')+'我的章节<small>'+active.length+' 个进行中</small></button><button data-ah-go="growth">'+glyph('star')+'成长印记<small>'+s.entries.length+' 笔行动</small></button></div>');
    links(root,ctx);
    button(root,'[data-ah-sample]',()=>ctx.startSample());
    button(root,'[data-ah-log]',()=>ctx.go('record',current?{chapterId:current.id,type:suggestedType(current)}:{}));
    button(root,'[data-ah-quick]',b=>ctx.go('record',{type:b.dataset.ahQuick}));
  };
  function chapterCard(ctx,ch){
    const e=ctx.esc, n=ctx.progress(ch.id);
    return '<button class="ah-chcard" data-ah-chapter="'+e(ch.id)+'"><span class="ah-cardtop"><i class="ah-thumb">'+glyph(domainIcons[ch.domain]||'compass')+'</i><small>'+e(ch.domain)+'</small><span class="ah-state">'+statuses[ch.status]+'</span></span><strong>'+e(ch.title)+'</strong><span class="ah-card-vision">'+e(ch.vision)+'</span>'+countbar(n,ch.target)+'<span class="ah-cardcount">'+n+' / '+ch.target+' 次行动</span></button>';
  }
  views.chapters=(root,ctx,args={})=>{
    const s=ctx.read(),filter=Object.hasOwn(statuses,args.status)?args.status:'active';
    const items=s.chapters.filter(c=>c.status===filter);
    render(root,heading('我的章节','同一段人生，可以同时有几件在意的事。')+
      '<div class="ah-chartabs">'+Object.entries(statuses).map(([id,label])=>'<button data-ah-filter="'+id+'" aria-pressed="'+(id===filter)+'">'+label+' <b>'+s.chapters.filter(c=>c.status===id).length+'</b></button>').join('')+'</div>'+
      '<div class="ah-chlist">'+(items.length?items.map(ch=>chapterCard(ctx,ch)).join(''):'<p class="ah-empty">'+({active:'还没有进行中的章节。可以为最近在意的事写一个。',paused:'暂停的章节会保留在这里，随时可以接着走。',done:'你主动完结的章节会收在这里。'})[filter]+'</p>')+'</div>'+
      '<button class="ah-primary ah-wide" data-ah-go="chapterEdit">'+glyph('plus')+'新建章节</button>');
    links(root,ctx);button(root,'[data-ah-filter]',b=>views.chapters(root,ctx,{status:b.dataset.ahFilter}));
  };
  views.chapter=(root,ctx,args={})=>{
    const s=ctx.read(),ch=s.chapters.find(c=>c.id===args.id);
    if(!ch){render(root,heading('章节未找到','可以从章节列表重新选择。')+'<button class="ah-primary" data-ah-go="chapters">查看我的章节</button>');links(root,ctx);return}
    const e=ctx.esc,n=ctx.progress(ch.id);
    const latest=listByTime(s.entries.filter(r=>r.chapterId===ch.id)).slice(0,4);
    render(root,'<div class="ah-detail-hero"><div class="ah-cardtop"><i class="ah-thumb">'+glyph(domainIcons[ch.domain]||'flag')+'</i><small>'+e(ch.domain)+'</small><span class="ah-state">'+statuses[ch.status]+'</span></div><h1>'+e(ch.title)+'</h1><p>'+e(ch.vision)+'</p></div>'+
      '<section class="ah-detail-panel"><div class="ah-heading-row"><h2>章节进度</h2><b>'+n+' / '+ch.target+' 次</b></div>'+countbar(n,ch.target)+'<small class="ah-caption">'+(n>=ch.target?'已达到设定次数，可以继续记录或亲手完结这一章。':'每次关联到这个章节的行动都会计入。')+'</small><div class="ah-future"><span>'+glyph('flag')+'下一步</span><p>'+e(ch.action)+'</p></div></section>'+
      (ch.status==='active'?'<button class="ah-primary ah-wide" data-ah-log>'+glyph('pen')+'记一笔本章行动</button>':'<button class="ah-primary ah-wide" data-ah-resume>'+glyph('flag')+(ch.status==='paused'?'继续这一章':'重新开启章节')+'</button>')+
      '<div class="ah-heading-row"><h2>本章足迹</h2><button class="ah-linkbutton" data-ah-fullhistory>编年史</button></div>'+
      (latest.length?'<div class="ah-recent">'+rows(ctx,latest)+'</div>':'<p class="ah-empty">和这个章节有关的行动会按时间收在这里。</p>')+
      '<div class="ah-manage"><button data-ah-edit>'+glyph('pen')+'编辑章节</button>'+(ch.status==='active'?'<button data-ah-pause>'+glyph('clock')+'暂停</button>':'')+(ch.status!=='done'?'<button data-ah-complete>'+glyph('check')+'完结</button>':'')+'</div>');
    links(root,ctx);
    button(root,'[data-ah-log]',()=>ctx.go('record',{chapterId:ch.id,type:suggestedType(ch)}));
    button(root,'[data-ah-edit]',()=>ctx.go('chapterEdit',{id:ch.id}));
    button(root,'[data-ah-fullhistory]',()=>ctx.go('history',{chapterId:ch.id}));
    function set(status,message){if(ctx.change(st=>{const item=st.chapters.find(c=>c.id===ch.id);if(item)item.status=status})===false){ctx.toast('当前浏览器无法保存章节');return}ctx.go('chapter',{id:ch.id});ctx.toast(message)}
    button(root,'[data-ah-resume]',()=>set('active','章节已开启'));
    button(root,'[data-ah-pause]',()=>set('paused','章节已暂停，足迹已保留'));
    button(root,'[data-ah-complete]',()=>ctx.confirm('完结这一章？','这一章将收入已完结列表，记录可随时回看，也可以重新开启。','完结章节',()=>set('done','章节已收入已完结列表')));
  };
  function templates(root,ctx,handler){
    button(root,'[data-ah-template]',b=>handler(ideas.find(i=>i.id===b.dataset.ahTemplate)));
  }
  function ideaButtons(){return '<div class="ah-ideas">'+ideas.map(i=>'<button type="button" data-ah-template="'+i.id+'"><span class="ah-thumb">'+glyph(i.icon)+'</span><span><b>'+i.title+'</b><small>'+i.domain+' · '+i.target+' 次行动</small></span></button>').join('')+'</div>'}
  views.onboarding=(root,ctx)=>{
    const s=ctx.read(), e=ctx.esc;
    render(root,heading('从哪一章起步？','选一个接近你的例子，下一步可以修改每个字。')+
      '<label class="ah-field">怎么称呼你 <small>选填</small><input maxlength="24" id="ah-on-name" placeholder="旅人" value="'+e(s.profile.name||'')+'"></label>'+
      '<div class="ah-heading-row"><h2>选择一个起点</h2></div>'+ideaButtons()+
      '<div class="ah-start-other"><button class="ah-outline ah-wide" data-ah-own>'+glyph('pen')+'自己写一个目标</button><button class="ah-linkbutton" data-ah-free>先自由探索</button></div>');
    const name=()=>root.querySelector('#ah-on-name').value.trim().slice(0,24);
    templates(root,ctx,i=>ctx.go('chapterEdit',{template:i.id,onboarding:true,name:name()}));
    button(root,'[data-ah-own]',()=>ctx.go('chapterEdit',{onboarding:true,name:name()}));
    button(root,'[data-ah-free]',()=>{if(ctx.change(st=>{st.profile.initialized=true;if(name())st.profile.name=name()})===false){ctx.toast('当前浏览器无法保存档案');return}ctx.go('home');ctx.toast('旅程已开启')});
  };
  views.chapterEdit=(root,ctx,args={})=>{
    const s=ctx.read(), e=ctx.esc;
    const original=s.chapters.find(c=>c.id===args.id);
    if(args.id&&!original){views.chapter(root,ctx,args);return}
    const template=ideas.find(i=>i.id===args.template);
    const initial=original||template||{title:'',domain:ctx.domains[0],vision:'',action:'',target:3};
    const standard=ctx.domains.includes(initial.domain);
    render(root,heading(original?'编辑章节':(args.onboarding?'写下我的第一章':'新建章节'),'由你决定这一阶段想怎样度过。')+
      '<form class="ah-form"><label class="ah-field">人生方向<select name="domain">'+ctx.domains.map(d=>'<option'+(initial.domain===d?' selected':'')+'>'+e(d)+'</option>').join('')+'<option value="__own"'+(!standard?' selected':'')+'>自拟方向</option></select></label>'+
      '<label class="ah-field" data-ah-own-domain '+(standard?'hidden':'')+'>自拟方向名称<input name="ownDomain" maxlength="25" placeholder="例如：独处、照护" value="'+e(standard?'':initial.domain)+'"></label>'+
      '<label class="ah-field">我的愿景<textarea name="vision" rows="2" maxlength="150" required placeholder="对我来说，怎样算过得好？">'+e(initial.vision)+'</textarea></label>'+
      '<label class="ah-field">章节名称<input name="title" maxlength="42" required placeholder="例如：找回阅读的晚上" value="'+e(initial.title)+'"></label>'+
      '<label class="ah-field">下一步想做什么<textarea name="action" rows="2" maxlength="150" required placeholder="可以从一件具体的小事开始">'+e(initial.action)+'</textarea></label>'+
      '<label class="ah-field">这一章想记录几次行动？<input name="target" type="number" inputmode="numeric" min="1" max="9999" step="1" required value="'+Number(initial.target)+'"></label>'+
      '<p class="ah-form-note" data-ah-form-error role="status"></p><button type="submit" class="ah-primary ah-wide">'+glyph('check')+(original?'保存修改':'开启这一章')+'</button></form>');
    const form=root.querySelector('form'), f=form.elements;
    const ownBlock=root.querySelector('[data-ah-own-domain]'), error=root.querySelector('[data-ah-form-error]');
    const sync=()=>{ownBlock.hidden=f.domain.value!=='__own';f.ownDomain.required=!ownBlock.hidden};
    f.domain.addEventListener('change',sync);sync();
    form.addEventListener('submit',ev=>{
      ev.preventDefault();
      const domain=(ownBlock.hidden?f.domain.value:f.ownDomain.value).trim();
      const title=f.title.value.trim(),vision=f.vision.value.trim(),action=f.action.value.trim(),target=Number(f.target.value);
      if(!domain||!title||!vision||!action||!Number.isInteger(target)||target<1||target>9999){error.textContent='请填好方向、愿景、章节名、行动和有效次数。';return}
      const id=original?original.id:ctx.id();
      const saved=ctx.change(st=>{
        st.profile.initialized=true;
        if(args.onboarding&&args.name)st.profile.name=String(args.name).slice(0,24);
        const values={domain,title,vision,action,target};
        const current=st.chapters.find(ch=>ch.id===id);
        if(current)Object.assign(current,values);
        else st.chapters.unshift({id,...values,status:'active'});
      });
      if(saved===false){error.textContent='当前浏览器无法保存，已保留本页填写的内容。';return}
      ctx.go('chapter',{id});ctx.toast(original?'修改已保存':'新章节已开启');
    });
  };
})();
