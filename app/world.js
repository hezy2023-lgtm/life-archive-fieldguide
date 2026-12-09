(() => {
  'use strict';
  const stations = [
    {id:'book', name:'山下书房', types:['read','finish'], record:'read', action:'阅读', next:'点亮阁楼的窗', reward:'阁楼亮起灯光'},
    {id:'town', name:'相伴小镇', types:['connect'], record:'connect', action:'相处', next:'点亮街角的灯', reward:'街角的灯已亮起'},
    {id:'ridge', name:'远行山径', types:['travel'], record:'travel', action:'探索', next:'在山顶插旗', reward:'旗帜已立在山顶'}
  ];
  const backdrop='<svg class="lw-scene" viewBox="0 0 360 137" preserveAspectRatio="none" aria-hidden="true"><g fill="#e8d9ee" opacity=".76"><circle cx="21" cy="18" r="1"/><circle cx="57" cy="10" r="1.1"/><circle cx="121" cy="17" r=".9"/><circle cx="174" cy="9" r="1.2"/><circle cx="214" cy="24" r=".8"/><circle cx="335" cy="13" r="1"/><path d="m87 21 .6 2 2 .6-2 .6-.6 2-.6-2-2-.6 2-.6z"/></g><circle cx="272" cy="28" r="12" fill="#e8c1aa" opacity=".8"/><path d="m0 80 48-30 23 19 50-42 39 36 26-17 30 16 26-26 42 29 37-22 39 22v74H0z" fill="#7c78a4"/><path d="m0 91 32-14 23 5 33-18 28 12 41-24 38 28 14-6 29 10 34-15 32 14 23-9 33 12v51H0z" fill="#555982"/><path d="M0 107q45-22 98-9c35 10 51-1 76-6s56 13 78 9q67-14 108 1v35H0z" fill="#42476a"/><path d="M7 113c38-13 41-10 80-9 25 0 35-7 57-9s26 1 44 5 45 11 75-1 53-8 85-5" fill="none" stroke="#e5c2a6" stroke-opacity=".7" stroke-width="1.4" stroke-dasharray="2 4"/></svg>';
  const drawings={
    book:'<path class="lw-wall" d="M16 31h36v21H16z"/><path class="lw-roof" d="m11 32 18-16 23 2 8 14z"/><path class="lw-detail" d="m15 30 15-12m-9 12 12-11m-5 11 10-10m-3 10 9-9m-2 9 7-8m-2 8 5-5"/><path class="lw-wall" d="m15 32 14-13 14 13v21H15z"/><path class="lw-door" d="M20 52V39h7v13"/><rect class="lw-light" x="31" y="37" width="7" height="7" rx=".5"/><path class="lw-detail" d="M34.5 37v7m-3.2-3.5h6.5"/><circle class="lw-extra" cx="29" cy="29" r="2.5"/><path class="lw-detail" d="M11 53h47"/>',
    town:'<path class="lw-wall" d="M7 36h20v16H7zm19-10h21v26H26zm19 8h18v18H45z"/><path class="lw-roof" d="m4 36 13-12 13 12zm18-10 14-14 14 14zm20 8 12-10 12 10z"/><path class="lw-detail" d="m10 32 8-7m10-1 8-8m10 15 7-6"/><path class="lw-door" d="M14 52v-9h4v9m16 0V39h5v13m12 0V41h5v11"/><path class="lw-light" d="M9 39h4v4H9zm20-9h4v5h-4zm10 0h4v5h-4zm17 6h4v4h-4z"/><path class="lw-detail" d="M2 53h66M59 50V42l5-2v-5"/><circle class="lw-extra" cx="64" cy="34" r="2.8"/>',
    ridge:'<path class="lw-wall" d="m5 51 18-24 8 9 13-23 22 38z"/><path class="lw-roof" d="m33 31 11-18 9 16-6-4-4 5-4-5z"/><path class="lw-detail" d="m10 47 12-16m17 11 10-11m1 15 5-7"/><path class="lw-trail" d="M20 51q0-3 8-5t2-5q-3-2 6-4l5-3"/><circle class="lw-light" cx="22" cy="47" r="2.4"/><path class="lw-pole" d="M44 15V3"/><path class="lw-flag" d="M44 3q4-2 10 1l-2 4q-4-2-8-1z"/><path class="lw-detail" d="M3 53h65"/>'
  };
  function icon(station){
    return '<svg class="lw-placeart" viewBox="0 0 70 58" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+drawings[station.id]+'</svg>';
  }
  function earliestFirst(entries) {
    return entries.slice().sort((a,b)=>a.date.localeCompare(b.date));
  }
  function position(station, matches) {
    const count=matches.length,goal=count===0?1:3;
    return {station,matches,count,goal,stage:count===0?0:(count<3?1:2)};
  }
  window.LifeWorld=(root,ctx)=>{
    const parent=root.querySelector('.gx-wrap')||root;
    parent.querySelector('.lw-world')?.remove();
    const s=ctx.read(),points=stations.map(station=>position(station,earliestFirst(s.entries.filter(e=>station.types.includes(e.type)))));
    const open=points.filter(p=>p.count>0);
    const section=document.createElement('section');
    section.className='lw-world';section.setAttribute('aria-label','我的冒险地图');
    const hero=parent.querySelector('.gx-hero');
    if(hero)hero.after(section);else parent.append(section);
    const E=ctx.esc;
    section.innerHTML='<header class="lw-head"><div><h2>我的冒险地图</h2><p>一次现实行动，点亮一处地方。</p></div><span>'+open.length+' / 3 已点亮</span></header>'+
      '<div class="lw-map" role="group" aria-label="选择地图地点">'+backdrop+'<div class="lw-stations">'+points.map((p,i)=>{
        const st=p.station,aria=st.name+'，'+(p.count?'已点亮，查看你的行动':'未点亮，去记录'+st.action);
        return '<button type="button" data-lw-index="'+i+'" data-stage="'+p.stage+'" aria-label="'+aria+'">'+icon(st)+'<b>'+st.name+'</b><small>'+(p.count?p.count+' 笔行动':'记'+st.action+'点亮')+'</small></button>';
      }).join('')+'</div></div><div class="lw-detail" data-lw-info aria-live="polite"></div>';
    const detail=section.querySelector('[data-lw-info]');
    const buttons=Array.from(section.querySelectorAll('[data-lw-index]'));
    function choose(i) {
      const p=points[i],st=p.station,first=p.matches[0],third=p.matches[2];
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      let caption;
      if(!p.count)caption='留下首笔'+st.action+'记录，就能点亮这里。';
      else if(p.count<3)caption='再有 '+(3-p.count)+' 笔'+st.action+'记录，就能'+st.next+'。';
      else caption='第 3 笔'+st.action+'记录让这里出现了新变化。';
      const shown=Math.min(p.count,p.goal);
      detail.innerHTML='<div class="lw-infohead"><h3>'+st.name+'</h3><span>'+(p.count<3?shown+' / '+p.goal+' 笔':st.reward)+'</span></div>'+
        '<div class="lw-progress" role="progressbar" aria-label="地点阶段" aria-valuenow="'+shown+'" aria-valuemin="0" aria-valuemax="'+p.goal+'">'+Array.from({length:p.goal},(_,j)=>'<i'+(j<shown?' class="on"':'')+'></i>').join('')+'</div><p>'+caption+'</p>'+
        (first?'<div class="lw-records">'+[first,third].map((entry,k)=>entry?'<button type="button" data-lw-entry="'+E(entry.id)+'"><small>'+['首次点亮','第三笔行动'][k]+' · '+E(entry.date.replaceAll('-','.'))+'</small><b>'+E(entry.title)+'</b></button>':'').join('')+'</div>':'<button type="button" class="lw-start">去记一次'+st.action+'</button>');
      detail.querySelectorAll('[data-lw-entry]').forEach(b=>b.onclick=()=>ctx.go('entry',{id:b.dataset.lwEntry}));
      const record=detail.querySelector('.lw-start');if(record)record.onclick=()=>ctx.go('record',{type:st.record});
    }
    buttons.forEach((button,i)=>button.onclick=()=>{
      const p=points[i];
      if(!p.count){ctx.go('record',{type:p.station.record});return}
      choose(i);
    });
    choose(open.length?points.indexOf(open[0]):0);
    return section;
  };
})();
