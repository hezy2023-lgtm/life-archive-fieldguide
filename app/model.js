(() => {
  'use strict';
  window.AppViews = {};
  const domains = ['个人成长','旅行探索','亲密关系','事业创造','财务生活','亲友社交','健康活力','自由选择'];
  const types = [
    ['read','读了一会儿书','个人成长','book'],['finish','读完一本书','个人成长','finish'],
    ['travel','探索新地点','旅行探索','mountain'],['connect','认真相处','亲密关系','heart'],
    ['create','完成一项创作','事业创造','pen'],['move','活动身体','健康活力','leaf'],['custom','自定义行动','自由选择','star']
  ].map(([id,label,domain,icon])=>({id,label,domain,icon}));
  const typeIds = new Set(types.map(t=>t.id));
  const prefix = 'life-atlas/mobile/v1/';
  const clone = value => JSON.parse(JSON.stringify(value));
  const id = () => typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Date.now().toString(36)+'-'+Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
  const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const blank = sample => ({sample,profile:{name:'',initialized:false},prefs:{social:false,comparison:false,birthday:'',reminder:''},chapters:[],entries:[]});
  function dateOK(x){if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;const d=new Date(x+'T12:00:00Z');return !Number.isNaN(+d)&&d.toISOString().slice(0,10)===x}
  function valid(s){
    if(!s||typeof s!=='object'||!s.profile||!s.prefs||!Array.isArray(s.chapters)||!Array.isArray(s.entries))return false;
    const str=(v,max,required=false)=>typeof v==='string'&&v.length<=max&&(!required||v.trim().length>0);
    const uniqueKey=k=>typeof k==='string'&&/^[\w-]{1,120}$/.test(k);
    const pr=s.profile,p=s.prefs;
    if(!str(pr.name,120)||typeof pr.initialized!=='boolean'||typeof p.social!=='boolean'||typeof p.comparison!=='boolean'||!str(p.birthday,5)||(p.birthday!==''&&!dateOK('2000-'+p.birthday))||!str(p.reminder,5)||(p.reminder!==''&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.reminder)))return false;
    if(s.chapters.length>10000||s.entries.length>50000)return false;
    const cids=new Set(),eids=new Set(),currentDay=today();
    for(const c of s.chapters){
      if(!c||!uniqueKey(c.id)||cids.has(c.id)||!str(c.title,180,true)||!str(c.domain,100,true)||!str(c.vision,1200)||!str(c.action,800)||!Number.isInteger(c.target)||c.target<1||c.target>1000000||!['active','paused','done'].includes(c.status))return false;
      cids.add(c.id);
    }
    for(const e of s.entries){
      if(!e||!uniqueKey(e.id)||eids.has(e.id)||!typeIds.has(e.type)||!str(e.title,200,true)||!str(e.note,6000)||!dateOK(e.date)||e.date<'1000-01-01'||e.date>currentDay||(e.chapterId!=null&&!cids.has(e.chapterId)))return false;
      eids.add(e.id);
    }
    return true;
  }
  function normalized(s,sample){
    return {sample,profile:{name:s.profile.name,initialized:s.profile.initialized},prefs:{social:s.prefs.social,comparison:s.prefs.comparison,birthday:s.prefs.birthday,reminder:s.prefs.reminder},
      chapters:s.chapters.map(({id,title,domain,vision,action,target,status})=>({id,title,domain,vision,action,target,status})),
      entries:s.entries.map(({id,type,title,note,date,chapterId})=>({id,type,title,note,date,chapterId:chapterId??null}))};
  }
  let mode='personal', cached=null, lastTime=0;
  try {if(localStorage.getItem(prefix+'active')==='sample')mode='sample';}catch{}
  const slot=()=>prefix+mode+'/';
  const reserve=prefix+'write-reserve';
  const marker='v2:';
  const legacyKey=/^\d{15}:/;
  function maintainReserve(){
    try {if(localStorage.getItem(reserve)===null)localStorage.setItem(reserve,' '.repeat(8192));}catch{}
  }
  function storeTxn(key,tx){
    const value=JSON.stringify(tx);
    try{localStorage.setItem(key,value);}
    catch(error){
      if(localStorage.getItem(reserve)===null)throw error;
      localStorage.removeItem(reserve);
      localStorage.setItem(key,value);
    }
  }
  // A writer commits a fresh key atomically. Cleanup only removes superseded fields;
  // it never stores a new value under an existing register version.
  function nextRev(){
    lastTime=Math.max(Date.now(),lastTime+1);
    return String(lastTime).padStart(15,'0')+':'+id();
  }
  function txKey(rev){return slot()+marker+rev+':'+id();}
  function legacyRows(rows,d){
    if(!d)return rows;
    const by=new Map(rows.map(x=>[x.id,x]));
    for(const k of d.remove)by.delete(k);
    for(const x of d.upsert)by.set(x.id,x);
    if(!d.order)return [...by.values()];
    const keys=new Set(d.order);
    return d.order.filter(k=>by.has(k)).map(k=>by.get(k)).concat([...by.values()].filter(r=>!keys.has(r.id)));
  }
  function legacyState(keys){
    let data=blank(mode==='sample');
    for(const k of keys){
      const raw=localStorage.getItem(k);if(raw===null)continue;
      const patch=JSON.parse(raw);
      if(patch.full){data=normalized(patch.full,mode==='sample');continue;}
      Object.assign(data.profile,patch.profile||{});Object.assign(data.prefs,patch.prefs||{});
      data.chapters=legacyRows(data.chapters,patch.chapters);data.entries=legacyRows(data.entries,patch.entries);
    }
    return data;
  }
  function fullFields(state){
    const fields={};
    for(const [key,value] of Object.entries(state.profile))fields['p/'+key]=value;
    for(const [key,value] of Object.entries(state.prefs))fields['s/'+key]=value;
    for(const [group,rows] of [['c',state.chapters],['e',state.entries]]){
      rows.forEach((row,index)=>{fields[group+'/'+row.id]=row;fields[group+'r/'+row.id]=index;});
    }
    return fields;
  }
  function loadDisk(){
    const base=slot(), keys=Object.keys(localStorage).filter(k=>k.startsWith(base));
    const old=keys.filter(k=>legacyKey.test(k.slice(base.length))).sort();
    const txs=[];
    for(const key of keys){
      if(!key.startsWith(base+marker))continue;
      const text=localStorage.getItem(key);
      if(text===null)continue;
      const tx=JSON.parse(text);
      txs.push({key,tx});
      lastTime=Math.max(lastTime,Number(tx.rev.split(':')[0])||0);
    }
    const fields=new Map();
    let reset='';
    for(const item of txs)if(item.tx.reset&&item.tx.rev>reset)reset=item.tx.rev;
    for(const {key,tx} of txs){
      if(tx.rev<reset)continue;
      for(const [f,v] of Object.entries(tx.fields)){
        const current=fields.get(f);
        if(!current||current.rev<tx.rev||(current.rev===tx.rev&&current.key<key))fields.set(f,{key,rev:tx.rev,v});
      }
    }
    return {old,txs,fields,reset};
  }
  function rebuild(disk){
    if(!disk.txs.length&&disk.old.length)return legacyState(disk.old);
    const state=blank(mode==='sample');
    for(const [field,entry] of disk.fields){
      if(entry.v===null)continue;
      const [kind,k]=field.split('/');
      if(kind==='p'&&Object.hasOwn(state.profile,k))state.profile[k]=entry.v;
      if(kind==='s'&&Object.hasOwn(state.prefs,k))state.prefs[k]=entry.v;
      if(kind==='c')state.chapters.push(entry.v);
      if(kind==='e')state.entries.push(entry.v);
    }
    for(const [group,rows] of [['c',state.chapters],['e',state.entries]]){
      rows.sort((a,b)=>{
        const ra=disk.fields.get(group+'r/'+a.id),rb=disk.fields.get(group+'r/'+b.id);
        return (ra?.v??0)-(rb?.v??0)||(rb?.rev||'').localeCompare(ra?.rev||'')||a.id.localeCompare(b.id);
      });
    }
    // A concurrent full import can remove a chapter while another tab is recording into it.
    // Keep the action itself and detach the obsolete chapter reference from the materialized view.
    const chapters=new Set(state.chapters.map(row=>row.id));
    state.entries=state.entries.map(e=>e.chapterId&&!chapters.has(e.chapterId)?{...e,chapterId:null}:e);
    return state;
  }
  function clean(disk){
    if(!disk.txs.length)return;
    for(const {key,tx} of disk.txs){
      const keep={};
      for(const field of Object.keys(tx.fields))if(disk.fields.get(field)?.key===key)keep[field]=tx.fields[field];
      const keepReset=tx.reset&&tx.rev===disk.reset;
      if(!Object.keys(keep).length&&!keepReset){localStorage.removeItem(key);continue;}
      if(Object.keys(keep).length===Object.keys(tx.fields).length)continue;
      // Shrinking a large imported transaction in place also works when quota is nearly full.
      // Different tabs can only remove superseded fields from this version, never add a new one.
      const current=localStorage.getItem(key);
      if(current===null)continue;
      const available=JSON.parse(current).fields;
      const trimmed={};
      for(const f of Object.keys(keep))if(Object.hasOwn(available,f))trimmed[f]=keep[f];
      if(!Object.keys(trimmed).length&&!keepReset){localStorage.removeItem(key);continue;}
      localStorage.setItem(key,JSON.stringify({rev:tx.rev,reset:!!keepReset,fields:trimmed}));
    }
    if(disk.reset)for(const k of disk.old)localStorage.removeItem(k);
  }
  function read(){
    if(!cached){try{cached=rebuild(loadDisk());}catch{cached=blank(mode==='sample');}}
    return clone(cached);
  }
  // Keep unaffected positions on the familiar prepend/append and middle-insert paths.
  // Explicit reorders or exhausted floating-point gaps fall back to dense numeric ranks.
  function ranks(rows,oldRows,rankOf){
    const result=new Map(),old=new Set(oldRows.map(r=>r.id)),survivors=new Set(rows.map(r=>r.id));
    const retained=oldRows.filter(r=>survivors.has(r.id)).map(r=>r.id);
    const anchors=rows.filter(r=>old.has(r.id));
    const dense=()=>new Map(rows.map((r,i)=>[r.id,i]));
    if(anchors.some((r,i)=>r.id!==retained[i]))return dense();
    const idx=rows.map((r,i)=>old.has(r.id)?i:-1).filter(i=>i>=0);
    if(!idx.length)return dense();
    for(let i=0;i<idx.length;i++){
      const right=idx[i],rightRank=rankOf(rows[right].id)??right;
      const left=i?idx[i-1]:-1,leftRank=i?result.get(rows[left].id):rightRank-(right-left);
      if(leftRank>=rightRank)return dense();
      let last=leftRank;
      for(let j=left+1;j<right;j++){
        const v=leftRank+(rightRank-leftRank)*(j-left)/(right-left);
        if(v<=last||v>=rightRank)return dense();
        result.set(rows[j].id,v);last=v;
      }
      result.set(rows[right].id,rightRank);
    }
    const end=idx[idx.length-1],rank=result.get(rows[end].id);
    for(let i=end+1;i<rows.length;i++)result.set(rows[i].id,rank+(i-end));
    return result;
  }
  function changedFields(before,after,disk){
    const fields={};
    for(const [group,a,b] of [['p',before.profile,after.profile],['s',before.prefs,after.prefs]]){
      for(const k of Object.keys(b))if(a[k]!==b[k])fields[group+'/'+k]=b[k];
    }
    for(const [group,oldRows,rows] of [['c',before.chapters,after.chapters],['e',before.entries,after.entries]]){
      const old=new Map(oldRows.map(r=>[r.id,r])),keep=new Set(rows.map(r=>r.id));
      const rankOf=k=>disk.fields.get(group+'r/'+k)?.v;
      const positions=ranks(rows,oldRows,rankOf);
      for(const item of rows){
        if(JSON.stringify(old.get(item.id))!==JSON.stringify(item))fields[group+'/'+item.id]=item;
        if(positions.get(item.id)!==rankOf(item.id))fields[group+'r/'+item.id]=positions.get(item.id);
      }
      for(const {id:k} of oldRows)if(!keep.has(k)){fields[group+'/'+k]=null;fields[group+'r/'+k]=null;}
    }
    return fields;
  }
  function commit(fields,reset){
    if(!Object.keys(fields).length&&!reset)return true;
    const rev=nextRev();const tx={rev,reset:!!reset,fields};
    try{storeTxn(txKey(rev),tx);}catch{return false;}
    cached=null;
    try{clean(loadDisk());maintainReserve();}catch{}
    return true;
  }
  function change(fn){
    try{
      const disk=loadDisk(),original=rebuild(disk),next=clone(original);
      fn(next);if(next.entries.length||next.chapters.length)next.profile.initialized=true;
      if(!valid(next))return false;
      const migrating=!disk.txs.length&&!!disk.old.length;
      return commit(migrating?fullFields(next):changedFields(original,next,disk),migrating);
    }catch{return false;}
  }
  function replace(s){
    try{
      if(!valid(s))return false;
      loadDisk();const data=normalized(s,mode==='sample');
      return commit(fullFields(data),true);
    }catch{return false;}
  }
  function switchMode(newMode){
    if(!['personal','sample'].includes(newMode))return false;
    try{localStorage.setItem(prefix+'active',newMode);mode=newMode;cached=null;return true;}catch{return false;}
  }
  function shift(n){const d=new Date(today()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
  function seed(){
    const s=blank(true);s.profile={name:'阿岚',initialized:true};s.prefs.social=true;s.prefs.comparison=true;
    s.chapters=[
      {id:'sample-reading',title:'找回阅读的晚上',domain:'个人成长',vision:'下班后留一点时间，给工作以外的好奇心。',action:'回家坐下来，读一小会儿书。',target:8,status:'active'},
      {id:'sample-city',title:'城市漫游计划',domain:'旅行探索',vision:'用步行认识熟悉城市的另一面。',action:'沿着没走过的街，去一家旧书店。',target:4,status:'active'},
      {id:'sample-people',title:'两个人的散步',domain:'亲密关系',vision:'一起慢下来，好好说话。',action:'周末约两次没有手机的散步。',target:2,status:'done'}];
    const rows=[
      [-44,'connect','两个人沿着河走','谈起了上一次旅行。','sample-people'],
      [-34,'travel','绕进清晨的菜市场','早摊的热气飘到了路口。','sample-city'],
      [-30,'connect','饭后绕了远路','回去时已经过了两站。','sample-people'],
      [-12,'read','翻开了床头的随笔','只读了几页，却记住了一句话。','sample-reading'],
      [-8,'travel','走进街角旧书店','那扇小门后面藏着两排书架。','sample-city'],
      [-4,'create','画完第一张旅行明信片','想把今天的颜色带走。',null],
      [-3,'read','睡前给阅读留了十分钟','','sample-reading'],[-2,'read','在窗边读完一章','','sample-reading'],
      [-1,'finish','读完那本旅行随笔','合上书时，突然想去作者写过的街道。','sample-reading']];
    s.entries=rows.map(([n,type,title,note,chapterId],i)=>({id:'sample-event-'+i,type,title,note,chapterId,date:shift(n)}));return s;
  }
  function activateSample(){const previous=mode;if(!switchMode('sample'))return false;if(!read().profile.initialized&&!replace(seed())){switchMode(previous);return false}return true}
  window.addEventListener('storage',e=>{if(e.key===null||e.key.startsWith(slot())){cached=null;window.dispatchEvent(new Event('life-data-refresh'))}});
  window.LifeModel={domains,types,id,today,read,change,replace,valid,normalized,switchMode,activateSample};
})();
