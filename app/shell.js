(() => {
  'use strict';
  const model=window.LifeModel,views=window.AppViews;
  const byId=id=>document.getElementById(id);
  const screen=byId('screen'), scroller=byId('app-scroll'), dock=byId('dock');
  const dialog=byId('popup'), picker=byId('import-file');
  const names={home:'今日手记',chapters:'我的章节',chapter:'章节详情',chapterEdit:'编辑章节',onboarding:'开启旅程',record:'记一笔',entry:'行动手记',history:'人生编年史',growth:'成长手册',social:'同行与对比',profile:'我的存档'};
  const paths={
    home:'M3 11 12 4l9 7M5 10v10h5v-5h4v5h5V10',map:'m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 4v14m6-12v15',
    book:'M3 5c4-.9 6.7-.3 9 1.8C14.3 4.7 17 4.1 21 5v14c-4-.9-6.7-.3-9 1.8-2.3-2.1-5-2.7-9-1.8zM12 7v13',
    finish:'M4 3h12a2 2 0 0 1 2 2v5M4 3v17h9M4 17h6m5 0 2 2 5-6',
    people:'M3 20c0-4 2-6 6-6s6 2 6 6M12 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M16 5a3 3 0 0 1 0 6m1 3q4 1 4 6',
    mountain:'m2 20 8-15 5 9 3-5 4 11zM7 11l3 2 2-3',heart:'M12 20 4 12C-.6 6.3 7.6 1.4 12 7c4.6-5.6 12.6-.7 8 5z',
    pen:'m4 16 11-11 4 4L8 20l-5 1zM13 7l4 4m1-9 4 4-2 2-4-4z',plus:'M12 5v14M5 12h14',
    leaf:'M4 19C4 9 9 5 20 4c-1 11-5 16-16 15zm0 0 10-9',star:'m12 3 2.6 5.5 6.4.9-4.6 4.5 1.1 6.2-5.5-3-5.5 3 1.1-6.2L3 9.4l6.3-.9z',
    flag:'M5 21V4m0 1c4-3 8 3 14 0v9c-6 3-10-3-14 0',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
    calendar:'M4 5h16v16H4zM7 3v5m10-5v5M4 10h16m-12 4h3',chevron:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',
    check:'m4 12 5 5L20 6',spark:'M12 2q2 8 9 10-7 2-9 10-2-8-9-10 7-2 9-10z',
    search:'M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0m-1 5 6 6',settings:'M3 7h18M3 17h18M8 4v6m8 4v6',
    person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 8 0 0 1 16 0',close:'m5 5 14 14M19 5 5 19',
    note:'M4 3h12l4 4v14H4zM15 3v5h5M7 12h9m-9 4h6',archive:'M3 4h18v4H3zM5 8v13h14V8m-10 5h6',
    chart:'M4 20h17M7 16v-5m5 5V4m5 12V8',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v3m0 14v3M2 12h3m14 0h3m-4-7 2-2M4 20l2-2',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-7 9 0 18 7-9 0-18z',
    layers:'m3 8 9-5 9 5-9 5zm0 5 9 5 9-5m-18 4 9 5 9-5',tree:'m4 17 7-10 5 5 4-6M3 20h18',
    compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0m-5-4-2.5 5.5L8 16l2.5-5.5z'
  };
  const icon=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paths[name]||paths[name==='edit'?'pen':'spark'])+'"/></svg>';
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let toastTimer,installPrompt,onConfirm,route='home',args={};
  let navIndex=Number.isFinite(history.state?.lifeStep)?history.state.lifeStep:0;
  const dockItems=[['home','home','今日'],['chapters','map','章节'],['record','plus','记一笔'],['history','book','编年史'],['growth','spark','成长']];
  function toast(msg){byId('status-bubble').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>byId('status-bubble').textContent='',3200)}
  function box(title,message,label,accept,cancel=true){
    if(dialog.open)dialog.close('cancel');onConfirm=accept;
    byId('dialog-title').textContent=title;dialog.setAttribute('aria-labelledby','dialog-title');
    byId('dialog-message').textContent=message;byId('dialog-ok').textContent=label;byId('dialog-cancel').hidden=!cancel;
    dialog.returnValue='cancel';dialog.showModal();
  }
  dialog.addEventListener('close',()=>{const action=onConfirm;onConfirm=null;if(dialog.returnValue==='ok'&&action)action()});
  const info=(title,message)=>box(title,message,'知道了',null,false);
  function routeParts(){const [raw,qs='']=location.hash.slice(1).split('?');return [Object.hasOwn(names,raw)?raw:'home',Object.fromEntries(new URLSearchParams(qs))]}
  function group(r){if(['chapter','chapterEdit'].includes(r))return 'chapters';if(r==='entry')return 'history';if(r==='social')return 'growth';if(r==='onboarding')return 'home';return r}
  function sendView(){if(window.parent!==window)window.parent.postMessage({event:'life-app:ready',view:route},window.LIFE_OFFLINE?'*':location.origin)}
  const dismissed={};
  function showReminder(){
    if(route!=='home'||document.querySelector('.home-reminder'))return;
    const state=model.read(),when=state.prefs.reminder,day=model.today(),mode=state.sample?'sample':'personal';
    if(!when||state.entries.some(e=>e.date===day))return;
    const now=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
    if(now<when)return;
    const key='life-atlas/reminder/'+mode;
    try{if(localStorage.getItem(key)===day)return}catch{}
    if(dismissed[key]===day)return;
    const card=document.createElement('aside');card.className='home-reminder';
    card.innerHTML='<div><b>给今天留一笔</b><span>你选择的提醒时段 · '+esc(when)+'</span></div><button type="button" data-remind-record>记下行动</button><button type="button" data-remind-hide aria-label="今天略过提醒">'+icon('close')+'</button>';
    const heading=screen.querySelector('.ah-home-head');if(!heading)return;heading.after(card);
    card.querySelector('[data-remind-record]').onclick=()=>go('record');
    card.querySelector('[data-remind-hide]').onclick=()=>{dismissed[key]=day;try{localStorage.setItem(key,day)}catch{}card.remove()};
  }
  function render(resetScroll=true){
    if(!Object.hasOwn(views,route))route='home';
    const state=model.read();
    byId('sample-tag').hidden=!state.sample;
    byId('app-back').hidden=['home','chapters','history','growth'].includes(route);
    const active=group(route);dock.querySelectorAll('button').forEach(b=>{if(b.dataset.view===active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
    byId('me').setAttribute('aria-pressed',String(route==='profile'));
    document.title=(names[route]||'今日手记')+' · 人生存档';
    views[route](screen,ctx,args);showReminder();
    if(resetScroll){scroller.scrollTop=0;scroller.focus({preventScroll:true})}sendView();
  }
  function go(view,nextArgs={}){
    if(!Object.hasOwn(names,view))return;
    const publicArgs=new URLSearchParams();
    for(const k of ['id','chapterId','type','tab','template','status'])if(typeof nextArgs[k]==='string')publicArgs.set(k,nextArgs[k]);
    const path='#'+view+(publicArgs.size?'?'+publicArgs.toString():'');
    const replace=(route==='record'&&view==='entry')||(route==='chapterEdit'&&view==='chapter')||location.hash===path;
    if(!replace)navIndex++;
    route=view;args={...nextArgs};
    try{history[replace?'replaceState':'pushState']({lifeView:view,lifeStep:navIndex,lifeArgs:args},'',path)}catch{navIndex=0}
    render();
  }
  function jumpHome(){
    route='home';args={};navIndex=0;try{history.replaceState({lifeView:'home',lifeStep:0,lifeArgs:{}},'','#home')}catch{}render();
  }
  function back(){if(navIndex>0)history.back();else go(({entry:'history',chapter:'chapters',chapterEdit:'chapters',social:'growth'})[route]||'home')}
  function startSample(){if(!model.activateSample()){toast('当前浏览器无法保存示例档');return}jumpHome();toast('已打开独立的示例存档')}
  function startFresh(){box('返回我的存档？','示例旅程单独保存，随时可以回来继续试用。','返回我的存档',()=>{if(!model.switchMode('personal'))return toast('无法切换存档');jumpHome()})}
  const transfer=byId('transfer'),transferText=byId('transfer-text');
  let backupURL='';
  function showTransfer(exporting){
    byId('transfer-title').textContent=exporting?'导出存档':'导入存档';
    byId('transfer-hint').textContent=exporting?'下载文件，或复制文本存到你选择的位置。备份包含手记原文。':'选择备份文件，或粘贴从人生存档导出的完整文本。下一步可核对章节与行动数量。';
    byId('transfer-alert').textContent='';transferText.readOnly=exporting;
    byId('transfer-download').hidden=byId('transfer-copy').hidden=!exporting;
    byId('transfer-choose').hidden=byId('transfer-paste').hidden=exporting;
    transferText.value='';
    if(exporting){
      const data=model.read();
      transferText.value=JSON.stringify({format:'life-atlas-mobile',version:1,date:model.today(),data},null,2);
      backupURL=URL.createObjectURL(new Blob([transferText.value],{type:'application/json;charset=utf-8'}));
      const link=byId('transfer-download');link.href=backupURL;link.download='人生存档_'+(data.sample?'示例':'个人')+'_'+model.today()+'.json';
    }
    transfer.showModal();
  }
  function exportBackup(){showTransfer(true)}
  function importBackup(){showTransfer(false)}
  byId('transfer-close').onclick=()=>transfer.close();
  transfer.addEventListener('close',()=>{const old=backupURL;backupURL='';if(old)setTimeout(()=>URL.revokeObjectURL(old),30000);transferText.value='';byId('transfer-download').removeAttribute('href')});
  byId('transfer-copy').onclick=async()=>{try{await navigator.clipboard.writeText(transferText.value);byId('transfer-alert').textContent='备份文本已复制'}catch{transferText.focus();transferText.select();byId('transfer-alert').textContent='备份文本已选中，请使用复制命令'}};
  byId('transfer-choose').onclick=()=>picker.click();
  function inspectBackup(raw){
    if(raw.length>10*1024*1024){byId('transfer-alert').textContent='请选择 10 MB 以内的备份。';return}
    try{
      const b=JSON.parse(raw);
      if(b.format!=='life-atlas-mobile'||b.version!==1||!model.valid(b.data))throw new Error();
      const s=b.data,current=model.read();
      transfer.close();
      box('导入这份备份？','备份有 '+s.chapters.length+' 个章节、'+s.entries.length+' 笔行动。确认将替换当前'+(current.sample?'示例档':'个人档')+'的内容。','确认替换',()=>{
        if(!model.replace(s))return toast('导入失败，当前存档仍可使用');jumpHome();toast('备份已导入');
      });
    }catch{byId('transfer-alert').textContent='无法读取。请使用从人生存档导出的完整备份。'}
  }
  byId('transfer-paste').onclick=()=>inspectBackup(transferText.value);
  picker.addEventListener('change',async()=>{const file=picker.files[0];picker.value='';if(!file)return;if(file.size>10*1024*1024){byId('transfer-alert').textContent='请选择 10 MB 以内的备份。';return}try{inspectBackup(await file.text())}catch{byId('transfer-alert').textContent='当前浏览器无法打开该文件，可以粘贴备份文本。'}});
  async function install(){
    if(window.LIFE_OFFLINE||location.protocol==='file:')return info('离线文件模式','这份文件可以直接使用。添加主屏幕请打开图鉴里的独立手机版。');
    if(window.parent!==window){box('打开独立手机版','在独立页面的「我的存档」中可添加到主屏幕。','打开手机版',()=>window.open('./', '_blank','noopener'));return}
    if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return info('已在独立窗口中','可以直接从主屏幕进入人生存档。');
    if(installPrompt){const prompt=installPrompt;installPrompt=null;try{await prompt.prompt();await prompt.userChoice}catch{toast('请打开浏览器菜单添加到主屏幕')}return}
    info('添加到主屏幕','iPhone 或 iPad 可以在 Safari 的分享菜单选择「添加到主屏幕」。支持安装的 Android 浏览器可在菜单中选择「安装应用」或「添加到主屏幕」。');
  }
  const ctx={read:model.read,change:model.change,go,id:model.id,esc,icon,toast,confirm:box,today:model.today,domains:model.domains,types:model.types,
    progress:chapterId=>model.read().entries.filter(e=>e.chapterId===chapterId).length,
    startSample,startFresh,exportBackup,importBackup,install};
  dock.innerHTML=dockItems.map(([view,symbol,label])=>'<button type="button" data-view="'+view+'" class="'+(view==='record'?'new':'')+'"><span class="nav-symbol">'+icon(symbol)+'</span><span>'+label+'</span></button>').join('');
  dock.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.view));
  byId('app-back').innerHTML=icon('back');byId('me').innerHTML=icon('person');byId('app-back').onclick=back;
  byId('app-brand').onclick=()=>go('home');byId('me').onclick=()=>go('profile');byId('sample-tag').onclick=startFresh;
  const fromLocation=()=>{const [r,a]=routeParts();route=r;args=history.state?.lifeView===r?history.state.lifeArgs||a:a;navIndex=history.state?.lifeStep||0;render()};
  window.addEventListener('popstate',fromLocation);
  window.addEventListener('hashchange',()=>{if(route!==routeParts()[0])fromLocation()});
  window.addEventListener('life-data-refresh',()=>{if(!dialog.open&&!['record','chapterEdit','profile','onboarding','history','social'].includes(route))render(false)});
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event});
  window.addEventListener('appinstalled',()=>{installPrompt=null;toast('人生存档已添加')});
  let clockTimer;
  function updateDeviceClock(){
    clearTimeout(clockTimer);
    if(document.hidden||!document.documentElement.dataset.previewDevice)return;
    const now=new Date();
    byId('device-clock').textContent=now.getHours()+':'+String(now.getMinutes()).padStart(2,'0');
    clockTimer=setTimeout(updateDeviceClock,60000-(now.getTime()%60000));
  }
  window.addEventListener('message',e=>{
    if(e.source!==window.parent||window.parent===window||(!window.LIFE_OFFLINE&&e.origin!==location.origin))return;
    if(e.data?.event==='life-guide:device'){
      const device=e.data.device;
      if(['iphone14','pixel7','iphoneSE'].includes(device)&&device!==document.documentElement.dataset.previewDevice){
        document.documentElement.dataset.previewDevice=device;
        updateDeviceClock();
      }
      return;
    }
    if(e.data?.event!=='life-guide:open')return;
    if(e.data.view==='sample')startSample();
    else if(Object.hasOwn(names,e.data.view))go(e.data.view);
  });
  if('serviceWorker' in navigator&&location.protocol!=='file:'&&!window.LIFE_OFFLINE)
    window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));
  document.addEventListener('visibilitychange',()=>{updateDeviceClock();if(!document.hidden)showReminder()});
  setInterval(()=>{if(!document.hidden)showReminder()},60000);
  fromLocation();
})();
