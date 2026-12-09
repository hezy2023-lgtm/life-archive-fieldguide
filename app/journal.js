(() => {
  'use strict';
  const views = window.AppViews = window.AppViews || {};
  const states = new WeakMap();
  const drafts = new WeakMap();
  const fmt = new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
  const shortFmt = new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',timeZone:'UTC'});
  const weekday = new Intl.DateTimeFormat('zh-CN',{weekday:'short',timeZone:'UTC'});
  const placeholders = {
    read:['读了一会儿书','书名或今天读到的地方'],
    finish:['读完一本书','哪一本书翻到了最后一页？'],
    travel:['探索一个新地点','去了哪里？'],
    connect:['和重要的人聊了聊','想怎么记住这次相处？'],
    create:['推进了一件作品','今天完成了哪一步？'],
    move:['动了动身体','走路、跑步，还是跳了一支舞？'],
    custom:['记下一件事','给这件事起个名字']
  };
  function stamp(day){return new Date(day+'T12:00:00Z');}
  function key(y,m,d){return [String(y).padStart(4,'0'),String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-');}
  function daysIn(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate();}
  function dayValid(value){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
    const [y,m,d]=value.split('-').map(Number);
    return y>=1000 && m>=1 && m<=12 && d>=1 && d<=daysIn(y,m);
  }
  function birthdayValid(b){
    if(!/^\d{2}-\d{2}$/.test(b||''))return false;
    return dayValid('2000-'+b);
  }
  function anchor(y,b){const [m,d]=b.split('-').map(Number);return key(y,m,Math.min(d,daysIn(y,m)));}
  function rangeId(day,mode,b){
    if(mode==='month')return day.slice(0,7);
    if(mode==='year')return day.slice(0,4);
    const y=Number(day.slice(0,4));
    return String(day<anchor(y,b)?y-1:y);
  }
  function rangeLabel(id,mode,b){
    if(mode==='month'){const [y,m]=id.split('-');return y+' 年 '+Number(m)+' 月';}
    if(mode==='year')return id+' 年';
    return shortAnniversary(id,b)+' 至 '+shortAnniversary(Number(id)+1,b)+'前';
  }
  function shortAnniversary(y,b){const [year,month,day]=anchor(Number(y),b).split('-');return year+'.'+Number(month)+'.'+Number(day);}
  function journalState(root){
    if(!states.has(root))states.set(root,{mode:'month',id:'',query:'',filter:'all',chapterId:''});
    return states.get(root);
  }
  function typeOf(ctx,id){return ctx.types.find(t=>t.id===id)||{id:'custom',label:'自由记录',domain:'',icon:'feather'};}
  function chapterOf(s,id){return (s.chapters||[]).find(c=>c.id===id);}
  function miss(root,ctx){
    root.innerHTML='<section class="j-page"><header class="j-heading"><h1>这条手记暂时找不到了</h1></header><button type="button" class="app-btn" data-j-return>返回编年史</button></section>';
    root.querySelector('[data-j-return]').onclick=()=>ctx.go('history');
  }
  function warn(root,message){
    const node=root.querySelector('[data-j-error]');
    node.textContent=message;node.hidden=false;
  }
  function makeDraft(ctx,args,existing,state){
    const assigned=chapterOf(state,args.chapterId);
    const type=ctx.types.some(t=>t.id===args.type)?args.type:(assigned&&ctx.types.find(t=>t.domain===assigned.domain)?.id)||'read';
    return existing?{type:existing.type,title:existing.title,date:existing.date,note:existing.note||'',chapterId:existing.chapterId||''}
      :{type,title:'',note:'',date:ctx.today(),chapterId:assigned?.status==='active'?assigned.id:''};
  }
  views.record=(root,ctx,args={})=>{
    const s=ctx.read();const existing=s.entries.find(e=>e.id===args.id);
    if(args.id&&!existing){miss(root,ctx);return;}
    const draftKey=[s.sample?'sample':'personal',String(s.profile?.name||''),String(s.profile?.initialized||false),args.id||'new',args.chapterId||'',args.type||''].join('|');
    // Unsaved form edits survive a tab switch within this app session.
    let list=drafts.get(root);if(!list){list=new Map();drafts.set(root,list);}
    const draft=list.get(draftKey)||makeDraft(ctx,args,existing,s);
    const recId=existing?.id||ctx.id();
    const chapterChoices=s.chapters.filter(ch=>ch.status==='active'||ch.id===existing?.chapterId);
    const E=ctx.esc;
    root.innerHTML='<section class="j-page j-composer"><header class="j-heading"><span class="j-kicker">行动手记</span><h1>'+(existing?'修改这条记录':'记一件事')+'</h1><p>给发生过的这件事，留下一页。</p></header>'+
      '<form class="j-form" data-j-form><fieldset class="j-typebox"><legend>发生了什么？</legend><div class="j-types">'+ctx.types.map(t=>
        '<label><input type="radio" name="j-type" value="'+E(t.id)+'" '+(t.id===draft.type?'checked':'')+'><span>'+ctx.icon(t.icon)+'<b>'+E(t.label)+'</b></span></label>').join('')+
      '</div></fieldset><div class="j-field"><label for="j-title">行动标题</label><input id="j-title" name="j-title" maxlength="90" value="'+E(draft.title)+'" placeholder="'+E((placeholders[draft.type]||placeholders.custom)[1])+'"><small data-j-titlehint></small></div>'+
      '<div class="j-fieldpair"><div class="j-field"><label for="j-date">发生日期</label><input id="j-date" type="date" name="j-date" required min="1000-01-01" max="'+E(ctx.today())+'" value="'+E(draft.date)+'"></div>'+
      '<div class="j-field"><label for="j-chapter">归入章节</label><select id="j-chapter" name="j-chapter"><option value="">自由记录</option>'+chapterChoices.map(ch=>'<option value="'+E(ch.id)+'" '+(ch.id===draft.chapterId?'selected':'')+'>'+E(ch.title)+(ch.status==='paused'?'（已暂停）':ch.status==='done'?'（已结章）':'')+'</option>').join('')+'</select></div></div>'+
      '<div class="j-field"><label for="j-note">留一句手记 <span>选填</span></label><textarea id="j-note" name="j-note" rows="3" maxlength="1600" placeholder="在什么地方？哪一瞬间值得记住？">'+E(draft.note)+'</textarea></div>'+
      '<p class="j-error" role="alert" data-j-error hidden></p><div class="j-footbuttons"><button type="submit" class="app-btn">'+(existing?'保存修改':'存入编年史')+'</button><button type="button" class="j-quiet" data-j-back>'+(existing?'返回详情':'稍后再记')+'</button></div></form></section>';
    const form=root.querySelector('form'), title=form.querySelector('#j-title'), note=form.querySelector('#j-note'), date=form.querySelector('#j-date'), chap=form.querySelector('#j-chapter');
    function updateType(){const t=form.querySelector('[name="j-type"]:checked')?.value||'custom';const [defaultTitle,hint]=placeholders[t]||placeholders.custom;title.placeholder=hint;root.querySelector('[data-j-titlehint]').textContent=t==='custom'?'请为自由记录写一个标题。':'留空时使用“'+defaultTitle+'”。';title.required=t==='custom';}
    function take(){return {type:form.querySelector('[name="j-type"]:checked')?.value||'custom',title:title.value,note:note.value,date:date.value,chapterId:chap.value};}
    form.oninput=()=>{updateType();list.set(draftKey,take());};form.onchange=()=>{updateType();list.set(draftKey,take());};updateType();
    root.querySelector('[data-j-back]').onclick=()=>ctx.go(existing?'entry':'home',existing?{id:existing.id}:{});
    let saving=false;
    form.onsubmit=event=>{
      event.preventDefault();if(saving)return;
      const data=take();const entered=data.title.trim();
      if(!dayValid(data.date)||data.date>ctx.today()){warn(root,'请选择今天或更早的真实日期。');date.focus();return;}
      if(!entered&&data.type==='custom'){warn(root,'请先给这件事写一个简短标题。');title.focus();return;}
      const updatedChapter=chapterOf(ctx.read(),data.chapterId);
      if(data.chapterId&&(!updatedChapter||(updatedChapter.status!=='active'&&existing?.chapterId!==data.chapterId))){warn(root,'这个章节现在无法接收新记录。可以选择自由记录。');return;}
      if(existing&&!ctx.read().entries.some(e=>e.id===recId)){warn(root,'这条手记已经被移除。请返回编年史查看。');return;}
      saving=true;
      const record={id:recId,type:data.type,date:data.date,title:entered||(placeholders[data.type]||placeholders.custom)[0],note:data.note.trim(),chapterId:data.chapterId||null};
      const saved=ctx.change(state=>{
        const idx=state.entries.findIndex(e=>e.id===recId);
        if(idx>=0)state.entries[idx]={...state.entries[idx],...record};
        else state.entries.unshift(record);
      });
      if(saved===false){saving=false;warn(root,'这次未能保存。手记内容仍在，可以再试一次。');return;}
      list.delete(draftKey);ctx.go('entry',{id:recId,saved:existing?'edit':'new'});
    };
  };

  views.entry=(root,ctx,args={})=>{
    const s=ctx.read(),e=s.entries.find(x=>x.id===args.id);if(!e){miss(root,ctx);return;}
    const E=ctx.esc,ch=chapterOf(s,e.chapterId),t=typeOf(ctx,e.type);
    const receipt=args.saved==='new'||args.saved==='edit';
    root.innerHTML='<section class="j-page j-detail">'+(receipt?'<div class="j-receipt" role="status">'+ctx.icon('check')+'<strong>'+(args.saved==='edit'?'修改已保存':'已收入编年史')+'</strong></div>':'')+
      '<header class="j-detailhead"><div class="j-mark">'+ctx.icon(t.icon)+'</div><div><span class="j-kicker">'+E(t.label)+'</span><h1>'+E(e.title)+'</h1></div></header>'+
      '<dl class="j-facts"><div><dt>发生日期</dt><dd>'+E(fmt.format(stamp(e.date)))+'</dd></div><div><dt>所属章节</dt><dd>'+E(ch?.title||'自由记录')+'</dd></div></dl>'+
      '<section class="j-noteleaf"><span class="j-kicker">当天的手记</span>'+(e.note?'<p>'+E(e.note)+'</p>':'<p class="j-muted">这页只记下了行动。想起细节时，随时可以补写。</p>')+'</section>'+
      (receipt?'<div class="j-receiptlinks">'+(ch?'<button data-j-go="chapter"><span>'+ctx.icon('flag')+'章节进度</span><b>'+ctx.progress(ch.id)+' / '+ch.target+' 次</b></button>':'')+'<button data-j-go="growth"><span>'+ctx.icon('tree')+'成长印记</span><b>查看积累</b></button>'+(s.prefs.social?'<button data-j-go="social"><span>'+ctx.icon('people')+'同行反馈</span><b>查看示例</b></button>':'')+'</div>':'')+
      '<div class="j-detailactions"><button type="button" class="app-btn" data-j-go="history">回到编年史</button><button type="button" class="j-outline" data-j-edit>编辑记录</button></div>'+
      '<button type="button" class="j-delete" data-j-remove>删除这条记录</button></section>';
    root.querySelectorAll('[data-j-go]').forEach(b=>b.onclick=()=>{
      const v=b.dataset.jGo;
      if(v==='history'){const st=journalState(root);Object.assign(st,{mode:'month',id:e.date.slice(0,7),query:'',filter:'all',chapterId:''});}
      ctx.go(v,v==='chapter'?{id:ch.id}:v==='social'?{type:e.type}:{});
    });
    root.querySelector('[data-j-edit]').onclick=()=>ctx.go('record',{id:e.id});
    root.querySelector('[data-j-remove]').onclick=()=>ctx.confirm('删除这条手记？','这条记录会从编年史移除，关联的章节进度与成长统计也会随之更新。','删除记录',()=>{
      const ok=ctx.change(state=>{state.entries=state.entries.filter(item=>item.id!==e.id);});
      if(ok===false)return;
      ctx.toast('已删除这条手记');ctx.go('history');
    });
  };

  function periodChart(ctx,mode,id,subset,today){
    if(mode==='month'){
      const [y,m]=id.split('-').map(Number),n=daysIn(y,m),start=(stamp(key(y,m,1)).getUTCDay()+6)%7;
      const counts=new Map();subset.forEach(e=>counts.set(e.date,(counts.get(e.date)||0)+1));
      let cells='<i class="j-calblank"></i>'.repeat(start);
      for(let d=1;d<=n;d++){
        const dt=key(y,m,d),c=counts.get(dt)||0;
        cells+='<span title="'+d+'日 · '+c+'条记录" class="'+(c?'j-calmarked ':'')+(c>1?'j-calmore ':'')+(dt===today?'j-caltoday ':'')+(dt>today?'j-calfuture':'')+'">'+d+'</span>';
      }
      return '<div class="j-calendar" role="img" aria-label="本月的行动日历，共有 '+counts.size+' 个记录日"><div class="j-calgrid j-calweek">'+[...'一二三四五六日'].map(x=>'<i>'+x+'</i>').join('')+'</div><div class="j-calgrid">'+cells+'</div></div><p class="j-chartlegend">淡紫为记录日，深紫为当天记录多次。</p>';
    }
    if(mode==='year'){
      const amounts=Array(12).fill(0);subset.forEach(e=>amounts[Number(e.date.slice(5,7))-1]++);
      const max=Math.max(1,...amounts);
      return '<div class="j-monthbars" role="img" aria-label="'+amounts.map((c,i)=>(i+1)+'月'+c+'条').join('，')+'">'+amounts.map((c,i)=>'<div title="'+(i+1)+'月 · '+c+'条记录"><i><b style="height:'+Math.round(100*c/max)+'%"></b></i><span>'+(i+1)+'</span></div>').join('')+'</div><p class="j-chartlegend">横轴为月份，柱高代表这一月的行动数。</p>';
    }
    const earliest=subset.length?subset[subset.length-1]:null,latest=subset[0];
    return earliest?'<div class="j-agebook"><span>这一岁的第一笔</span><b>'+ctx.esc(earliest.title)+'</b><small>'+ctx.esc(fmt.format(stamp(earliest.date)))+'</small>'+(latest.id!==earliest.id?'<hr><span>最近的一笔</span><b>'+ctx.esc(latest.title)+'</b><small>'+ctx.esc(fmt.format(stamp(latest.date)))+'</small>':'')+'</div>':'';
  }

  function birthdayControls(ctx,b){
    const [m='01',d='01']=(b||'').split('-');
    return '<details class="j-birthprefs" '+(b?'':'open')+'><summary>'+(b?'生日设置 · '+Number(m)+' 月 '+Number(d)+' 日':'设置生日，翻看这一岁')+'</summary><form data-j-birthform><p>只需月和日。回顾从每年的生日当天开始，到下一次生日前一天结束。</p><div class="j-birthfields"><label>月<select name="m">'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'" '+(Number(m)===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label><label>日<select name="d">'+Array.from({length:31},(_,i)=>'<option value="'+(i+1)+'" '+(Number(d)===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label></div><p class="j-error" data-j-birtherr hidden></p><div class="j-birthbuttons"><button class="j-outline" type="submit">保存生日</button>'+(b?'<button type="button" data-j-birthoff class="j-quiet">关闭生日回顾</button>':'')+'</div></form></details>';
  }
  function timeline(ctx,subset,state,st){
    const E=ctx.esc;const word=st.query.trim().toLocaleLowerCase();
    const filtered=subset.filter(e=>(st.filter==='all'||e.type===st.filter)&&(!word||[e.title,e.note,chapterOf(state,e.chapterId)?.title||'',typeOf(ctx,e.type).label].join(' ').toLocaleLowerCase().includes(word)));
    if(!filtered.length)return '<div class="j-empty"><b>'+(subset.length?'没有找到匹配的手记':'这一段时间还没有手记')+'</b><p>'+(subset.length?'换个词或行动类型再看看。':'从一件值得记住的小事开始，也可以补记过去的经历。')+'</p>'+(subset.length?'<button class="j-outline" data-j-resetfilter>清空筛选</button>':'<button class="j-outline" data-j-add>记一件事</button>')+'</div>';
    const grouped=new Map();for(const e of filtered){if(!grouped.has(e.date))grouped.set(e.date,[]);grouped.get(e.date).push(e);}
    return [...grouped].map(([date,list])=>'<section class="j-daygroup"><h3><i></i>'+E(shortFmt.format(stamp(date)))+'<small>'+E(weekday.format(stamp(date)))+'</small></h3>'+list.map(e=>{
      const type=typeOf(ctx,e.type);const ch=chapterOf(state,e.chapterId);
      return '<button class="j-row" data-j-id="'+E(e.id)+'" type="button"><span class="j-rowicon">'+ctx.icon(type.icon)+'</span><span class="j-rowtext"><b>'+E(e.title)+'</b>'+(e.note?'<span>'+E(e.note)+'</span>':'')+'<small>'+E(ch?.title||type.label)+'</small></span><span aria-hidden="true" class="j-show">›</span></button>';
    }).join('')+'</section>').join('');
  }
  views.history=(root,ctx,args={})=>{
    const st=journalState(root);
    if(['month','year','birthday'].includes(args.mode)&&args.mode!==st.mode){st.mode=args.mode;st.id='';}
    const s=ctx.read(),today=ctx.today(),E=ctx.esc,b=birthdayValid(s.prefs.birthday)?s.prefs.birthday:'';
    const canShow=st.mode!=='birthday'||!!b;
    const all=s.entries.filter(e=>dayValid(e.date)).slice().sort((a,c)=>c.date.localeCompare(a.date));
    if(args.chapterId){
      const match=chapterOf(s,args.chapterId);
      st.chapterId=match?.id||'';st.query='';st.filter='all';
      const mostRecent=all.find(e=>e.chapterId===st.chapterId);
      st.id=canShow&&mostRecent?rangeId(mostRecent.date,st.mode,b):'';
    }
    if(st.chapterId&&!chapterOf(s,st.chapterId))st.chapterId='';
    const focusChapter=chapterOf(s,st.chapterId);
    const scope=focusChapter?all.filter(e=>e.chapterId===focusChapter.id):all;
    const ids=canShow?[...new Set([rangeId(today,st.mode,b),...scope.map(e=>rangeId(e.date,st.mode,b))])].sort().reverse():[];
    if(!ids.includes(st.id))st.id=ids[0]||'';
    const subset=canShow?scope.filter(e=>rangeId(e.date,st.mode,b)===st.id):[];
    const chapters=new Set(subset.map(e=>e.chapterId).filter(Boolean)),dates=new Set(subset.map(e=>e.date));
    root.innerHTML='<section class="j-page"><header class="j-heading"><span class="j-kicker">个人档案</span><h1>人生编年史</h1><p>将这些日子放在一起，看见自己走过的路。</p></header><div class="j-modes" role="group" aria-label="回顾视角">'+[['month','月度'],['year','年度'],['birthday','生日']].map(([k,txt])=>'<button type="button" data-j-mode="'+k+'" aria-pressed="'+(st.mode===k)+'">'+txt+'</button>').join('')+'</div>'+
      (focusChapter?'<div class="j-focusscope"><span>仅看章节 · <b>'+E(focusChapter.title)+'</b></span><button type="button" data-j-allchap>查看全部</button></div>':'')+(st.mode==='birthday'?birthdayControls(ctx,b):'')+(canShow?'<section class="j-review"><div class="j-reviewtop"><div><span class="j-kicker">我的回顾</span><h2>'+(st.mode==='month'?'这一月的足迹':st.mode==='year'?'这一年的足迹':'这一岁的足迹')+'</h2></div><label class="j-period"><span class="j-sr">选择回顾时期</span><select data-j-period>'+ids.map(id=>'<option value="'+id+'" '+(id===st.id?'selected':'')+'>'+E(rangeLabel(id,st.mode,b))+'</option>').join('')+'</select></label></div>'+
      '<div class="j-counts"><span><b>'+subset.length+'</b>次行动</span><span><b>'+dates.size+'</b>个记录日</span><span><b>'+chapters.size+'</b>个章节</span></div>'+periodChart(ctx,st.mode,st.id,subset,today)+'</section>'+
      '<div class="j-listheading"><h2>这一期的手记</h2><button class="j-quiet" data-j-add>记一笔</button></div><div class="j-filters"><label class="j-query">'+ctx.icon('search')+'<input type="search" aria-label="搜索本期手记" placeholder="搜索标题、手记或章节" value="'+E(st.query)+'"></label><label class="j-typefilter"><span class="j-sr">筛选行动类型</span><select data-j-filter><option value="all">全部类型</option>'+ctx.types.map(t=>'<option value="'+E(t.id)+'" '+(st.filter===t.id?'selected':'')+'>'+E(t.label)+'</option>').join('')+'</select></label></div><div class="j-timeline" data-j-timeline></div>':'')+'</section>';
    root.querySelectorAll('[data-j-mode]').forEach(btn=>btn.onclick=()=>{st.mode=btn.dataset.jMode;st.id='';views.history(root,ctx);});
    const clearChapter=root.querySelector('[data-j-allchap]');if(clearChapter)clearChapter.onclick=()=>{st.chapterId='';st.id='';views.history(root,ctx);};
    const birthform=root.querySelector('[data-j-birthform]');
    if(birthform){
      const inputM=birthform.elements.m,inputD=birthform.elements.d,err=birthform.querySelector('[data-j-birtherr]');
      function limitDays(){const max=daysIn(2000,Number(inputM.value));[...inputD.options].forEach(o=>o.disabled=Number(o.value)>max);if(Number(inputD.value)>max)inputD.value=String(max);}
      limitDays();inputM.onchange=limitDays;
      birthform.onsubmit=e=>{e.preventDefault();const bd=[inputM.value,inputD.value].map(v=>v.padStart(2,'0')).join('-');if(!birthdayValid(bd)){err.textContent='请选择有效的月和日。';err.hidden=false;return;}if(ctx.change(state=>{state.prefs.birthday=bd;})===false)return;st.id='';views.history(root,ctx);};
      const off=birthform.querySelector('[data-j-birthoff]');if(off)off.onclick=()=>{if(ctx.change(state=>{state.prefs.birthday='';})===false)return;st.id='';views.history(root,ctx);};
    }
    if(!canShow)return;
    root.querySelector('[data-j-period]').onchange=e=>{st.id=e.target.value;views.history(root,ctx);};
    const output=root.querySelector('[data-j-timeline]');
    function showList(){output.innerHTML=timeline(ctx,subset,s,st);}
    root.querySelector('.j-query input').oninput=e=>{st.query=e.target.value;showList();};root.querySelector('[data-j-filter]').onchange=e=>{st.filter=e.target.value;showList();};
    output.onclick=e=>{const row=e.target.closest('[data-j-id]');if(row)ctx.go('entry',{id:row.dataset.jId});if(e.target.closest('[data-j-resetfilter]')){st.query='';st.filter='all';views.history(root,ctx);}if(e.target.closest('[data-j-add]'))ctx.go('record',focusChapter?{chapterId:focusChapter.id}:{});};
    root.querySelector('.j-listheading [data-j-add]').onclick=()=>ctx.go('record',focusChapter?{chapterId:focusChapter.id}:{});showList();
  };
})();
