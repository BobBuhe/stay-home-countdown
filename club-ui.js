// СВОИ ♥  Shared desktop overlay for the lobby, shift and public bar.
// All player-authored strings are text nodes; artwork is made from local paths.
(() => {
 'use strict';
 const ns='http://www.w3.org/2000/svg';
 function vector(tag,attrs){
   const el=document.createElementNS(ns,tag);
   for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
   return el;
 }
 const glyphs={
   down:'M5 9l7 7 7-7',minus:'M5 12h14',
   user:'M15.7 8a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 1 1 7.4 0M4 20a8 6.5 0 0 1 16 0',
   friends:'M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M2 19a6.5 5 0 0 1 13 0M16 5a3 3 0 0 1 0 6M17 14q5 1 5 5',
   cup:'M7 3h10v7a5 5 0 0 1-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 15v5m-4 0h8',
   chat:'M3 4h18v13H10l-6 4v-4H3ZM7 9h10M7 12h6',
   camera:'M3 7h4l2-3h6l2 3h4v12H3Zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
   clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
   pin:'M9 3h10l-2 2-1 6 3 3H5l3-3 1-6-2-2ZM12 14v7',
   star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
   plus:'M4 12h16M12 4v16',check:'M3 13l6 5L21 6',close:'M5 5l14 14m0-14L5 19',back:'M19 12H4l7-7m0 14-7-7',
   arrow:'M4 12h15l-7-7m0 14 7-7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
   pen:'M4 20l5-1L21 7l-4-4L5 15Zm10-14 4 4',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 15v2',
   eye:'M2 12Q12-3 22 12 12 27 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
   shield:'M12 2 3 6l1 7q1 5 8 9 7-4 8-9l1-7Zm-4 9 3 3 5-5',
   exit:'M10 4H4v16h6m-1-8h12l-5-5m0 10 5-5',flag:'M5 21V4q4-3 8 0t7 0v9q-4 3-7 0t-8 0',
   drop:'M4 5h16M9 5V3h6v2m3 0-1 16H7L6 5m4 5v6m4-6v6',
   group:'M3 8l9-5 9 5-9 5Zm0 4 9 5 9-5M3 16l9 5 9-5',
   mail:'M3 5h18v14H3Zm0 0 9 8 9-8',send:'M2 3l20 9-20 9 3-9ZM5 12h17',
   box:'M3 8h18v5H3zM5 13v8h14v-8M12 8v13M12 8q-8 0-6-4t6 4m0 0q8 0 6-4t-6 4',
   bolt:'M15 2 5 14h6l-2 8 10-12h-6Z',heart:'M12 21 3 12C-1 5 7 0 12 7c5-7 13-2 9 5Z'
 };
 function icon(type){
   const svg=vector('svg',{viewBox:'0 0 24 24',class:'coIcon',fill:'none',stroke:'currentColor','stroke-width':1.9,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true});
   svg.append(vector('path',{d:glyphs[type]||glyphs.star}));return svg;
 }
 // Original miniature stencil prints. Reusable on the profile page without CSS.
 const prints=[
   'M12 29 9 10l15 10h16l15-10-3 19 2 10-14 14H24L10 39Zm7 2 8 3m18-3-8 3m-7 7h4',
   'M43 7 14 35h15l-7 22 28-30H35Z',
   'M32 54 12 33C.5 17 21 5 32 21 43 5 63.5 17 52 33Zm-5-40 7 13-8 6 11 10-4 10',
   'M19 26C1 6 26 2 27 25h10C38 2 63 6 45 26l5 13-8 15H22l-8-15Zm6 8v4m14-4v4m-9 5h4',
   'M11 41 7 17l15 11L32 9l10 19 15-11-4 24Zm3 9h36m-18-19h.1',
   'M12 25 32 8l20 17v21L32 56 12 46Zm0 0 20 9 20-9M32 34v22m-9-33h.1m17 18h.1m4-4h.1M22 39h.1',
   'M8 28 24 12h16l16 16-24 26ZM8 28h48M24 12l-2 16 10 26 10-26-2-16',
   'M13 51V27a19 19 0 0 1 38 0v24l-10-6-9 8-9-8ZM25 26v6m14-6v6',
   'M12 17h30v30l-5 5H17l-5-5Zm30 7h8q9 0 4 12l-12 5M21 26v15m10-15v15M16 9h18',
   'M51 34a19 19 0 1 1-21-21Q13 42 51 34Zm-6-25v13m-7-6h14',
   'M52 32a20 20 0 1 1-40 0 20 20 0 1 1 40 0Zm-31-9 6 6m-6 0 6-6m10 0 6 6m-6 0 6-6M21 37q11 13 22 0',
   'M8 32q24-34 48 0-24 34-48 0Zm32 0a8 8 0 1 1-16 0 8 8 0 1 1 16 0M32 6v5m0 42v5'
 ];
 const dyes=['#ff765a','#74f5d6','#ff6088','#fde4b8','#ffca54','#bb9eff','#6ccdec','#ff918e','#ffbd5b','#9e9aff','#c5f078','#72e9d8'];
 window.clubAvatarSVG=function(index){
   const n=Number.isInteger(index)&&prints[index]?index:0;
   const svg=vector('svg',{viewBox:'0 0 64 64',class:'coPrint','aria-hidden':true});
   svg.append(vector('rect',{width:64,height:64,fill:dyes[n]}),
     vector('path',{d:'M0 5 31 0 0 25ZM64 41 32 64h32Z',fill:'#21142b',opacity:.14}),
     vector('path',{d:prints[n],stroke:'#201625','stroke-width':4.5,fill:'none','stroke-linejoin':'round','stroke-linecap':'round',transform:'rotate(-6 32 32)'}));
   return svg;
 };
 const palettes=['Зал','После дождя','Закат','Сумерки','Пурпурный дым','Бирюзовая волна'];
 const rims=['Бумага','Мята','Персик','Сирень','Малиновый неон','Золотой билет'];
 const modes={online:'В сети',away:'Отошёл',dnd:'Не беспокоить',invisible:'Невидимка'};
 const types={mug:'Кружка',lighter:'Зажигалка',shirt:'Одежда',gesture:'Жест',frame:'Рамка',background:'Фон',title:'Титул'};
 const clubs=[1,2,4,5,6,8,10,11];
 const date=t=>t?new Date(t).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'}):'—';
 const clock=t=>t?new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}):'';
 const time=t=>date(t)+' · '+clock(t);
 const duration=ms=>{const m=Math.floor((ms||0)/60000);return m<60?m+' мин':Math.floor(m/60)+' ч '+m%60+' мин'};
 const pct=(a,b)=>Math.max(0,Math.min(100,(+a||0)*100/Math.max(1,+b||0)))+'%';
 function append(node,children){
   for(const part of children.flat(Infinity))if(part!==undefined&&part!==null&&part!==false)node.append(part instanceof Node?part:String(part));
   return node;
 }
 function el(tag,cl,...children){
   const node=document.createElement(tag);if(cl)node.className=cl;
   return append(node,children);
 }
 const div=(c,...parts)=>el('div',c,...parts);
 const span=(c,...parts)=>el('span',c,...parts);
 const small=(...parts)=>span('coMeta',...parts);
 const row=(...parts)=>div('coLine',...parts);
 const actions=(...parts)=>div('coTools',...parts);
 const field=(label,node)=>el('label','coField',small(label),node);
 const title=(label,tail)=>div('coSection',el('h3','',label),tail);
 const badge=n=>n>0?span('coCount',n>99?'99+':n):null;
 const empty=(text,action)=>div('coEmpty',icon('bolt'),span('',text),action);
 function meter(n,max){const track=div('coMeter'),bar=span('');bar.style.width=pct(n,max);track.append(bar);return track}
 function button(label,glyph,action,cl='',key=label){
   const b=el('button',cl,glyph&&icon(glyph),label&&span('',label));b.type='button';b.dataset.ck=key;
   b.addEventListener('click',action);return b;
 }
 function shortcut(label,glyph,action,cl=''){
   const b=button('',glyph,action,'coIconBtn '+cl,label);b.title=label;b.setAttribute('aria-label',label);return b;
 }
 function textBox(id,value,placeholder,max,lines=1){
   const box=el(lines>1?'textarea':'input','');
   box.value=value||'';box.dataset.ck=id;box.placeholder=placeholder;box.maxLength=max;box.autocomplete='off';
   if(lines>1)box.rows=lines;else box.type='text';
   box.setAttribute('aria-label',placeholder);return box;
 }
 function select(id,current,options,onChange){
   const box=el('select','');box.dataset.ck=id;box.setAttribute('aria-label',id);
   for(const [value,name] of Object.entries(options)){
     const opt=el('option','',name);opt.value=value;opt.selected=value===String(current);box.append(opt);
   }
   if(onChange)box.onchange=()=>onChange(box.value);return box;
 }
 function form(submit,...parts){
   const f=el('form','coLine',...parts);f.onsubmit=e=>{e.preventDefault();submit()};return f;
 }
 function submitBtn(label,glyph='send',cl='coHot'){
   const b=el('button',cl,icon(glyph),span('',label));b.type='submit';b.dataset.ck=label;return b;
 }
 function stateOf(p){
   if(!p.online)return 'offline';
   if(p.mode&&p.mode!=='online')return p.mode;
   return p.room||p.status&&p.status!=='В сети'?'playing':'online';
 }
 function face(p){
   const avatar=div('coFace',window.clubAvatarSVG(p.avatar??((p.name?.charCodeAt(0)||0)%12)));
   avatar.dataset.frame=p.frame||0;
   if(p.online)avatar.append(span('coDot '+stateOf(p)));return avatar;
 }
 function presence(p){
   if(!p.status&&!['friend','self'].includes(p.relation))return small({received:'Хочет дружить',sent:'Заявка отправлена'}[p.relation]||'');
   const when=!p.online&&p.lastSeenAt?' · '+time(p.lastSeenAt):'';
   return span('coPresence '+stateOf(p),(p.status||(p.online?'В сети':'Не в сети'))+when);
 }
 const wins=p=>p?.progress?.achievements||[];
 const rewards=p=>p?.progress?.rewards||[];
 const where=(g,id)=>g?.find(x=>x.id===id);

 window.createClubUI=function({call,close:exit,joinRoom,joinPub,portrait,capture,website}){
   const dialog=el('dialog',''),rail=el('nav','coRail'),main=el('main','coBody'),hero=div('coRoom'),feedback=div('coNotice');
   const header=el('header','coTop'),dock=el('nav','coMenus'),shell=div('coShell',header,main,rail,dock);
   rail.setAttribute('aria-label','Друзья и чат');dock.setAttribute('aria-label','Разделы профиля');
   const convos=new Map(),collapsed=new Set();let filter='',context,lastChat='';
   dialog.id='nutr-club';dialog.setAttribute('aria-label','Свои · Стэй Хоум');dialog.lang='ru';
   feedback.setAttribute('role','status');feedback.hidden=true;
   main.tabIndex=-1;dialog.append(shell,feedback);document.body.append(dialog);
   dialog.oncancel=e=>{e.preventDefault();e.stopPropagation()};
   for(const name of ['click','pointerdown','pointerup','mousedown','mouseup','wheel','contextmenu']){
     dialog.addEventListener(name,e=>e.stopPropagation());
   }
   let hub,detail,thread,answer,formData={},page='profile',tab='',target='',group=0,search='',revision=0;
   let selectedAward='';
   let key=0,latest=0,showing=false,pending=false,dispose,portraitKey='',toastTimer,loadError=false,lastView,confirmation;
   const drafts=new Map();
   const isOpen=()=>dialog.open;
   const friends=()=>hub.peers.filter(p=>p.relation==='friend');
   const own=name=>name===hub.me.name;
   const peer=name=>hub.peers.find(p=>p.name===name)||hub.recent.find(p=>p.name===name);
   function toast(message,error=false){
     clearTimeout(toastTimer);feedback.textContent=String(message);feedback.classList.toggle('coBad',error);
     feedback.hidden=false;toastTimer=setTimeout(()=>{feedback.hidden=true},error?5100:2700);
   }
   function fail(e){toast(e?.message||'Пропала связь с баром',true)}
   function disposeArt(){
     dispose?.();dispose=undefined;hero.replaceChildren();portraitKey='';
   }
   function art(p){
     const id=p.name+JSON.stringify([p.look,p.gear,p.avatar]);
     return ()=>{if(portraitKey===id)return;
       disposeArt();portraitKey=id;
       try{dispose=portrait?.(hero,p)}catch(e){fail(e)}
       if(!hero.children.length&&!dispose)hero.append(window.clubAvatarSVG(p.avatar));
     };
   }
   function close(){
     key++;latest++;closeMenu();disposeArt();clearTimeout(toastTimer);feedback.hidden=true;
     pending=false;showing=false;loadError=false;preservePrompt(false);hub=detail=thread=lastView=answer=undefined;
     search=filter=lastChat='';convos.clear();drafts.clear();dock.replaceChildren();header.replaceChildren();main.replaceChildren();rail.replaceChildren();
     if(isOpen())dialog.close();
   }
   function open(name){
     if(!isOpen()){shell.classList.toggle('coFold',innerWidth<750);shell.classList.remove('coShow');dialog.showModal();main.focus()}
     go('profile',typeof name==='string'?name:'');
   }
   function go(next,name='',section='',g=0){
     key++;latest++;closeMenu();preservePrompt(false);page=next;
     if(innerWidth<750){shell.classList.add('coFold');shell.classList.remove('coShow')}tab=section;target=name;group=g;
     thread=detail=lastView=null;formData={};feedback.hidden=true;showing=false;
     if(hub&&own(target)&&page!=='chat')target='';
     if(!hub||target&&page!=='chat'||page==='chat'&&(target||group)){
       main.replaceChildren(div('coWaiting','Подключаемся…'));disposeArt();main.focus();
       if(hub)drawRail();return refresh(true);
     }
     if(page==='edit')formData={...hub.me,gear:{...hub.me.gear}};
     render(true);
   }
   function retry(){
     loadError=true;
     main.replaceChildren(empty('Не удалось загрузить раздел',button('Попробовать ещё раз','bolt',()=>refresh(true),'coHot')));
   }
   async function refresh(force=false){
     if(!isOpen()||!force&&(showing||pending||context||confirmation))return;
     const id=++latest;showing=true;
     try{
       const data=await call({op:'hub'});if(id!==latest||!isOpen())return;
       hub=data;if(own(target)&&page!=='chat')target='';
       if(!lastView)drawRail();
       if(page==='chat'&&(target||group)){
         if((target&&peer(target)?.relation!=='friend')||(group&&!where(hub.groups,group)))return go('chat');
         const r=await call({op:'thread',...(group?{group}:{name:target})});if(id!==latest)return;
         thread=r.messages;
         const src=group?where(hub.groups,group):peer(target);
         if(src?.unread){hub.unread-=src.unread;src.unread=0}
       }else if(target){
         const r=await call({op:'card',name:target});if(id!==latest)return;
         detail=r;
       }
       if(answer)answer=peer(answer.name)||{name:answer.name,relation:own(answer.name)?'self':'none'};
       if(page==='edit'&&!formData.gear)formData={...hub.me,gear:{...hub.me.gear}};
       const initial=loadError||!lastView;loadError=false;
       if(initial||force||!['edit','make','report'].includes(page)&&!dialog.querySelector('input:focus,textarea:focus,select:focus')||page==='chat')render(initial);
     }catch(e){if(id===latest){
       if(target||group){detail=thread=lastView=null;disposeArt()}
       if(!lastView)retry();fail(e);
     }}
     finally{if(id===latest)showing=false}
   }
   async function act(request,notice,onDone){
     if(pending)return;
     pending=true;dialog.setAttribute('aria-busy','true');latest++;showing=false;
     const stamp=key;
     try{
       const result=await (typeof request==='function'?request():call(request));
       if(stamp!==key||!isOpen())return;
       const changed=onDone?.(result);
       if(changed instanceof Promise)await changed;
       if(!isOpen())return;
       if(!(changed instanceof Promise))await refresh(true);
       if(notice&&isOpen())toast(notice);
     }catch(e){if(stamp===key&&isOpen())fail(e)}
     finally{pending=false;dialog.removeAttribute('aria-busy')}
   }
   function preservePrompt(restore=true){
     if(!confirmation)return;
     const {node,focus}=confirmation;node.remove();confirmation=null;shell.inert=false;
     if(restore)focus?.focus({preventScroll:true});
   }
   function ask(question,answer,run){
     preservePrompt(false);
     const focus=document.activeElement;
     const no=button('Отмена',null,()=>preservePrompt());
     const node=div('coAsk',div('',el('h3','',question),actions(no,button(answer,null,()=>{preservePrompt(false);run()},'coDanger'))));
     confirmation={node,focus};shell.inert=true;dialog.append(node);no.focus();
   }
   function closeMenu(restore=false){
     if(!context)return;
     const {node,source,statusKey}=context;context=null;node.remove();
     if(statusKey)shell.inert=false;
     if(restore)(source?.isConnected?source:rail.querySelector('.cxTrigger'))?.focus({preventScroll:true});
   }
   function statusPanel(source){
     if(pending||confirmation)return;
     closeMenu();
     const art=window.NutrClubVIII,keys=Object.keys(modes);
     const desc=[
       'Друзья увидят, где ты играешь, и смогут войти в доступную комнату.',
       'Комната скрыта. Уведомления клуба остаются.',
       'Комната скрыта. Уведомления клуба отключены.',
       'Друзья не видят комнату и время последнего входа. Уведомления клуба отключены.'
     ];
     let cur=Math.max(0,keys.indexOf(hub.me.mode)),other=true;
     const dial=div('cxDial'),preview=button('',null,()=>{other=!other;draw()},'cxFriend','Ракурс статуса');
     const apply=button('Применить · E',null,save,'cxApply','Сохранить статус');
     const leave=button('Назад · Esc','back',()=>closeMenu(true),'cxBack');
     const caption=el('p','cxDesc'),confirm=div('cxConfirm',caption,apply);
     const panel=div('cxStage',leave,small('Профиль'),el('h2','','Статус'),dial,div('cxFooter',preview,confirm));
     const node=div('coContext cxStatus',panel);
     node.classList.toggle('coQuiet',!!window.nutrStaff?.current?.gentle);
     node.setAttribute('role','dialog');node.setAttribute('aria-modal','true');node.setAttribute('aria-label','Статус игрока');
     confirm.setAttribute('aria-live','polite');
     preview.setAttribute('aria-live','polite');
     keys.forEach((value,i)=>{
       const b=button('',null,()=>choose(i),'cxLight','Статус · '+value);
       b.append(span('cxLamp'),el('b','',modes[value]));
       b.style.setProperty('--cxLamp',art.colors[i]);dial.append(b);
     });
     function draw(){
       const me=hub.me,active=keys.indexOf(me.mode);
       node.style.setProperty('--cxLight',art.colors[cur]);node.style.setProperty('--cxLive',art.colors[active]||art.colors[0]);
       [...dial.children].forEach((b,i)=>{
         b.setAttribute('aria-pressed',String(cur===i));
         b.setAttribute('aria-label',modes[keys[i]]+(i===active?' · Установлен':''));
         b.classList.toggle('cxActive',i===active);
         b.firstElementChild.replaceChildren(art.lamp(i,i===cur));
       });
       const incognito=other&&me.mode==='invisible';
       const avatar=other&&me.visibility==='private'?div('cxAnon',icon('user')):window.clubAvatarSVG(me.avatar);
       const label=incognito?'Не в сети':other?me.status||modes[me.mode]:modes[me.mode];
       preview.setAttribute('aria-pressed',String(other));
       preview.replaceChildren(avatar,div('cxCopy',small(other?'Как видят друзья':'Мой статус'),
          el('b','',me.name),span('cxVisible',label),el('em','',other?'Посмотреть у себя':'Глазами друга')));
       caption.textContent=desc[cur];
       apply.disabled=cur===active;
       apply.lastElementChild.textContent=apply.disabled?'Установлен ✓':'Применить · E';
     }
     function choose(i,focus=false){
       cur=(i+keys.length)%keys.length;draw();if(focus)dial.children[cur].focus();
     }
     function save(){
       if(pending||apply.disabled||context?.node!==node)return;
       const value=keys[cur];
       act({op:'edit',mode:value},'Статус обновлён',result=>{
         hub.me=result;revision++;
         if(context?.node===node){draw();dial.children[cur].focus({preventScroll:true})}
       });
     }
     node.onpointerdown=e=>{if(e.target===node)closeMenu(true)};
     let last=-Infinity;
     dial.onwheel=e=>{
       if(e.ctrlKey||!e.deltaY)return;
       e.preventDefault();if(performance.now()-last<112)return;
       last=performance.now();choose(cur+Math.sign(e.deltaY));
     };
     function statusKey(e){
       if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
       const d=({KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1,KeyW:-1,KeyS:1})[e.code];
       if(!d&&!['KeyR','KeyE','Space'].includes(e.code))return;
       e.preventDefault();e.stopPropagation();
       if(d)choose(cur+d,true);
       else if(!e.repeat){
         if(e.code==='KeyR')choose(Math.max(0,keys.indexOf(hub.me.mode)),true);
         else if(e.code==='KeyE')save();
         else preview.click();
       }
     }
     context={node,source,statusKey,draw};shell.inert=true;dialog.append(node);choose(cur,true);
   }
   function menuFor(p,source,x,y){
     closeMenu();
     const node=div('coContext',span('coMenuName',p.name),
       button('Открыть профиль','user',toProfile(p.name)),controls(p,true));
     node.setAttribute('role','menu');node.setAttribute('aria-label','Действия · '+p.name);
     for(const b of node.querySelectorAll('button')){
       b.setAttribute('role','menuitem');
       if(!b.textContent)b.append(span('',b.title));
     }
     dialog.append(node);context={node,source};
     node.addEventListener('click',e=>{if(e.target.closest('button'))closeMenu()});
     const area=source.getBoundingClientRect();
     const left=x??area.left,top=y??area.bottom;
     node.style.left=Math.max(6,Math.min(left,innerWidth-node.offsetWidth-8))+'px';
     node.style.top=Math.max(6,Math.min(top,innerHeight-node.offsetHeight-8))+'px';
     node.querySelector('button').focus({preventScroll:true});
   }
   dialog.addEventListener('pointerdown',e=>{if(context&&!context.node.contains(e.target))closeMenu()},true);
   for(const event of ['keyup','keydown'])dialog.addEventListener(event,e=>{
     if(!context&&!confirmation&&event==='keydown'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&
       !e.target.closest('input,textarea,select,.coRail,.coMenus,.coTop')){
       main.querySelector('.cvPage,.ciPanel,.cjSwitch,.ckTeams,.clBlock')?.browseKey?.(e);
     }
     if(!context&&!confirmation&&page==='wins'&&event==='keydown'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing){
       main.querySelector('.snGallery')?.awardKey?.(e);
     }
     if(!context)return;
     if(e.code==='Escape'){
       e.stopImmediatePropagation();e.preventDefault();if(event==='keyup')closeMenu(true);return;
     }
     if(event==='keyup')return;
     if(context.statusKey){context.statusKey(e);return}
     if(e.key==='Tab'){closeMenu(true);return}
     if(['ArrowDown','ArrowUp'].includes(e.key)){
       e.preventDefault();
       const choices=[...context.node.querySelectorAll('button')],i=choices.indexOf(document.activeElement);
       choices[(i+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length].focus();
     }
   },true);
   function friendItem(p){
     const b=button('',null,()=>go('chat',p.name),'coContact','Чат · '+p.name);
     const more=shortcut('Действия · '+p.name,'down',()=>menuFor(p,more),'coMore');
     more.setAttribute('aria-haspopup','menu');
     const node=div('coPeer '+stateOf(p),b,more);
     b.append(face(p),div('coData',span('coName',p.name),presence(p)));
     b.title=p.name+' · '+(p.status||'Не в сети');append(b,[badge(p.unread)]);
     node.oncontextmenu=e=>{e.preventDefault();menuFor(p,more,e.clientX,e.clientY)};
     b.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();menuFor(p,more)}};
     if(page==='chat'&&target===p.name)node.classList.add('coSelected');
     return node;
   }
   function railList(box){
     const scroll=box.scrollTop;
     const match=x=>x.name.toLowerCase().includes(filter.trim().toLowerCase());
     const list=friends().filter(match).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
     const bands=[
       ['Избранное',list.filter(e=>e.favorite)],
       ['В игре',list.filter(e=>!e.favorite&&stateOf(e)==='playing')],
       ['В сети',list.filter(e=>!e.favorite&&e.online&&stateOf(e)!=='playing')],
       ['Не в сети',list.filter(e=>!e.favorite&&!e.online)]
     ];
     const contents=[];
     const headings=(name,rows,fn)=>{
       if(!rows.length)return;
       const collapse=button(name,'down',()=>{
         if(collapsed.has(name))collapsed.delete(name);else collapsed.add(name);
         railList(box);Array.from(box.querySelectorAll('.coBand')).find(e=>e.dataset.ck===name)?.focus({preventScroll:true});
       },'coBand');
       const open=!collapsed.has(name);collapse.setAttribute('aria-expanded',String(open));
       collapse.append(small(rows.length));contents.push(collapse,...(open?rows.map(fn):[]));
     };
     for(const [name,rows] of bands)headings(name,rows,friendItem);
     headings('Групповые чаты',hub.groups.filter(match),groupEntry);
     if(!contents.length)contents.push(div('coEmpty',filter?'Совпадений нет':'В списке пока нет друзей.',
       button('Добавить друга','plus',newFriend,'coBare')));
     box.replaceChildren(...contents);box.scrollTop=scroll;
   }
   function newFriend(){
     search=filter.trim();answer=undefined;go('friends');
     const input=main.querySelector('[data-ck="Ник"]');input?.focus();input?.select();
   }
   function drawRail(){
     const p=hub.me,list=friends(),requests=hub.peers.filter(e=>e.relation==='received').length+hub.inbox.length;
     const brand=div('coSign',span('coWord',shell.classList.contains('coPager')?'На связи':'Стэй Хоум'),div('coLine',small('В игре'),duration(p.playMs)));
     const out=button('В игру',null,()=>exit(),'coQuit');
     out.append(el('kbd','','Esc'));
     const toggle=button('Друзья и чат','friends',()=>{
       shell.classList.toggle('coFold');
       shell.classList.toggle('coShow',!shell.classList.contains('coFold'));
       toggle.setAttribute('aria-expanded',String(!shell.classList.contains('coFold')));
     },'coToggle');
     toggle.setAttribute('aria-expanded',String(!shell.classList.contains('coFold')));
     header.replaceChildren(brand,div('coTopTools',span('coTime',clock(Date.now())),toggle,small('Tab'),out));
     const mine=button('',null,()=>go('profile'),'coMine','Мой профиль');
     mine.append(face(p),div('coData',span('coName',p.name),small('Уровень '+(p.progress?.level??1))));
     const mode=button(modes[p.mode]||'Статус','down',()=>statusPanel(mode),'cxTrigger','Статус');
     mode.setAttribute('aria-label','Изменить статус · '+(modes[p.mode]||'В сети'));
     mode.setAttribute('aria-haspopup','dialog');
     mode.style.setProperty('--cxLive',window.NutrClubVIII.colors[Object.keys(modes).indexOf(p.mode)]||'#64fce4');
     const active=page==='edit'||page==='history'||page==='report'?'profile':page==='make'?'teams':page;
     const menu=[
       ['profile','Мой профиль','user'],['friends','Друзья','friends',requests],['chat','Сообщения','chat',hub.unread],
       ['teams','Компании','group'],['wins','Достижения','cup'],['rewards','Коллекция','box'],['photos','Снимки','camera']
     ].map(([to,label,glyph,n])=>{
       const b=button(label,glyph,()=>{
         if(to==='chat'&&lastChat&&convos.has(lastChat))openTalk(lastChat);
         else go(to);
       },active===to&&(!target||to==='chat')?'coOn':'');append(b,[badge(n)]);
       b.setAttribute('aria-label',label);return b;
     });
     dock.replaceChildren(...menu);
     const lookup=textBox('Фильтр друзей',filter,'Поиск по друзьям',24),box=div('coContacts');
     lookup.oninput=()=>{filter=lookup.value;railList(box)};
     const old=rail.querySelector('.coContacts')?.scrollTop||0;
     const plus=shortcut('Добавить друга','plus',newFriend);
     const inbox=button('Приглашения','mail',()=>go('friends','','requests'),'coInbox');append(inbox,[badge(requests)]);
     const titleBar=div('coFriendsHead',span('','Друзья и чат'),
       small(list.filter(x=>x.online).length+' / '+list.length),
       shortcut('Свернуть друзей','minus',()=>toggle.click(),'coMinimize'));
     rail.replaceChildren(titleBar,div('coOwn '+stateOf(p),mine,mode),
       div('coFind',icon('search'),lookup,plus),box,
       div('coRailEnd',inbox,shortcut('Собрать компанию','group',()=>go('make'))));
     railList(box);box.scrollTop=old;
     context?.draw?.();
   }
   function render(initial=false){
     if(!isOpen()||!hub)return;
     const card=target?detail:hub.me;
     // Keep the text caret, focus and reading position if the server updates a roster mid-chat.
     const stamp=[page,tab,target,group,revision,hub,detail,thread,answer];
     if(!initial&&lastView&&JSON.stringify(stamp)===JSON.stringify(lastView))return;
     shell.classList.toggle('coPager',page==='chat'||page==='friends');
     shell.classList.toggle('coQuiet',!!window.nutrStaff?.current?.gentle);
     shell.classList.toggle('coEnter',!!initial);
     lastView=stamp;
     const focus=dialog.contains(document.activeElement)?document.activeElement:null;
     const id=focus?.dataset.ck,cursor=focus?.selectionStart,tail=focus?.selectionEnd;
     const scroll=initial?0:main.scrollTop,logs=main.querySelector('.coLog');
     const atEnd=initial||!logs||logs.scrollHeight-logs.scrollTop-logs.clientHeight<25,oldLog=logs?.scrollTop||0;
     const side=main.querySelector('.coConversations')?.scrollLeft||0;
     const contents={friends:roster,chat:messages,make:createGroup,teams:teams,edit:editor,report:report,
       profile:()=>profile(card),wins:()=>gallery(card),rewards:()=>collection(card),photos:()=>photos(card),history:()=>history(card)};
     drawRail();
     const content=contents[page]();
     main.replaceChildren(content);main.scrollTop=scroll;content.onMount?.();
     if(page==='profile'&&!card.private)art(card)();else disposeArt();
     const room=main.querySelector('.coLog'),chatList=main.querySelector('.coConversations');
     if(room)room.scrollTop=atEnd?room.scrollHeight:oldLog;
     if(chatList){
       if(initial)chatList.querySelector('.coSelected')?.scrollIntoView({block:'nearest',inline:'nearest'});
       else chatList.scrollLeft=side;
     }
     if(confirmation)return;
     const restore=!initial&&id&&Array.from(dialog.querySelectorAll('[data-ck]')).find(e=>e.dataset.ck===id);
     if(restore){
       restore.focus({preventScroll:true});if(cursor!=null)restore.setSelectionRange?.(cursor,tail);
     }else if(initial){(main.querySelector('[data-enter]')||main).focus({preventScroll:true})}
   }
   function repaint(){revision++;render()}
   function section(label,tail,back){
     return div('coTitle',back&&shortcut('Назад','back',back),el('h2','',label),tail);
   }
   function tabs(options,fallback){
     return div('coTabs',options.map(([id,label,count])=>{
       const b=button(label,null,()=>{tab=id;repaint();main.scrollTop=0},(tab||fallback)===id?'coOn':'');
       append(b,[badge(count)]);return b;
     }));
   }
   function toProfile(name){return ()=>go('profile',name)}
   function closedPair(){
     answer=undefined;
     if(target)return go('friends');
   }
   function roomAction(r){
     return button(r.pub?'Зайти в бар':'Войти в лобби',r.private?'lock':'arrow',
       ()=>act(()=>r.pub?joinPub():joinRoom(r.id)), 'coHot','Войти '+r.id);
   }
   function receiver(name,op){
     const verbs={accept:['Принять','check','Теперь вы друзья'],request:['В друзья','plus','Заявка отправлена'],
       invite:['Пригласить','mail','Приглашение отправлено'],decline:['Отклонить','close','Заявка закрыта']};
     const [word,symbol,reply]=verbs[op];
     return button(word,symbol,()=>act(op==='request'?async()=>{
       if(!hub.recent.some(p=>p.name===name)&&answer?.name!==name){
         const record=await call({op:'get',name});
         if(!record||record.relation!=='none')throw Error('Проверь ник и список заявок');
       }
       return call({op,name});
     }:{op,name},reply,op==='decline'?closedPair:null),op==='decline'?'coBare':'',op+name);
   }
   function controls(p,full=false){
     const {name,relation,room}=p,out=[];
     if(own(name))return actions(button('Изменить','pen',()=>go('edit'),'coHot'));
     if(relation==='friend'){
       if(room)out.push(roomAction(room));
       if(hub.outbox.some(x=>x.to===name))out.push(small('Приглашён'));
       else if(hub.canInvite)out.push(receiver(name,'invite'));
       out.push(button('Написать','chat',()=>go('chat',name),'',name+' чат'));
       out.push(shortcut(p.favorite?'Убрать из избранного':'В избранное','star',
         ()=>act({op:'favorite',name,on:!p.favorite},p.favorite?'Убрано из избранного':'В избранном'),p.favorite?'coFav':''));
       if(full)out.push(button('Убрать из друзей',null,()=>ask('Убрать '+name+' из друзей?','Убрать',
         ()=>act({op:'decline',name},'Игрок удалён из друзей',closedPair)),'coBare'));
     }else if(relation==='received')out.push(receiver(name,'accept'),receiver(name,'decline'));
     else if(relation==='sent')out.push(button('Отозвать заявку','close',()=>act({op:'decline',name},'Заявка отозвана',closedPair)));
     else out.push(receiver(name,'request'));
     if(full){
       out.push(button('Пожаловаться','flag',()=>go('report',name),'coBare'));
       out.push(button('Блокировать','lock',()=>ask('Заблокировать '+name+'? Вы перестанете быть друзьями.','Блокировать',
         ()=>act({op:'block',name},'Игрок заблокирован',()=>{answer=null;search='';return go('friends','','blocked')})),'coBare'));
     }
     return actions(out);
   }

   function person(p){
     const b=button('',null,toProfile(p.name),'coPerson','Профиль '+p.name);
     b.append(face(p),div('coData',span('coName',p.name,badge(p.unread)),presence(p)));return b;
   }
   function clubSpotlight(recent,requests,sent){
     const art=window.NutrClubIX;
     const records=recent?hub.recent.map(person=>({person,id:person.name})):
       [...hub.inbox.map(({from,room})=>({invite:room,person:peer(from)||{name:from},id:'room:'+from+':'+room.id})),
       ...requests.concat(sent).map(person=>({person,id:person.relation+':'+person.name}))];
     if(!records.length)return empty(recent?'Здесь появятся игроки, с которыми ты встречался в баре или в лобби.':'Заявок и приглашений пока нет.');
     const slot=recent?'recentPick':'requestPick',size=recent?6:5;
     const board=div(recent?'ciSky':'ciQueue'),pageInfo=small(),hero=div('ciHero'),info=div('ciInfo');
     const prev=button('‹',null,()=>step(-1),'ciTurn','Предыдущий игрок');
     const next=button('›',null,()=>step(1),'ciTurn','Следующий игрок');
     prev.setAttribute('aria-label','Назад');next.setAttribute('aria-label','Вперёд');
     const pager=div('ciNav',prev,pageInfo,next);
     prev.disabled=next.disabled=records.length<2;
     const head=el('h3','ciTitle',recent?'Недавние встречи':'Приглашения');
     const panel=div('ciPanel '+(recent?'ciRecent':'ciInvites'),head,board,hero,pager,info);
     if(!recent)panel.prepend(art.city());
     info.setAttribute('aria-live','polite');
     let index=Math.max(0,records.findIndex(x=>x.id===formData[slot])),start=-1,primary,decline;
     const invitationLabel=r=>r.invite?(r.invite.pub?'Бар 24/7':'Лобби'):r.person.relation==='received'?'Дружба':'Отправлено';
     function build(){
       board.replaceChildren();
       if(recent)board.append(art.sky());
       records.slice(start,start+size).forEach((r,i)=>{
         const person=r.person,n=start+i;
         const b=button('',null,()=>pick(n),recent?'ciStar':'ciEntry','Лента · '+r.id);
         if(recent){
           const state=({sent:'↗',friend:'✓',received:'!'})[person.relation];
           b.style.left=art.pos[i][0]+'%';b.style.top=art.pos[i][1]+'%';
           b.style.setProperty('--ciTint',art.color(person.name));
           b.append(art.sticker(person.name),span('ciName',person.name),small(state||String(n+1).padStart(2,'0')));
           b.title=person.name;
         }else{
           b.append(small(invitationLabel(r)),span('ciName',person.name));
           b.title=person.name+' · '+invitationLabel(r);
         }
         b.setAttribute('aria-label',b.title);board.append(b);
       });
     }
     function pick(n,focus=false){
       index=(n+records.length)%records.length;
       const r=records[index],p=r.person,{name,relation}=p;
       const base=Math.floor(index/size)*size;
       formData[slot]=r.id;
       if(start!==base){start=base;build()}
       const lights=board.querySelectorAll('button');
       lights.forEach((b,i)=>b.setAttribute('aria-pressed',String(start+i===index)));
       if(focus)lights[index-start].focus();
       pageInfo.textContent=String(index+1).padStart(2,'0')+' / '+String(records.length).padStart(2,'0');
       panel.style.setProperty('--ciAccent',art.color(name));
       hero.replaceChildren();
       if(!recent)hero.append(art.map(),art.cab());
       hero.append(art.sticker(name));
       const label=button('',null,toProfile(name),'ciLink','Открыть профиль · '+name);
       if(p.avatar!=null)label.append(face(p));
       label.append(span('ciNick',name),icon('arrow'));
       label.title='Открыть профиль · '+name;
       if(r.invite){
         const room=r.invite;
         primary=roomAction(room);
         decline=button('Скрыть','close',()=>act({op:'dismiss',name},'Приглашение скрыто'),'coBare','Отклонить приглашение · '+name);
         info.replaceChildren(label,small(room.pub?'Зовёт в бар':'Зовёт в лобби'),
           el('h3','ciRoom',room.pub?'Бар 24/7':room.name),actions(primary,decline));
       }else{
         const tools=controls(p),choices=tools.querySelectorAll('button');
         primary=relation==='friend'?null:choices[0];
         decline=relation==='received'?choices[1]:null;
         const status=relation==='friend'?presence(p):small(({sent:'Заявка отправлена',received:'Хочет дружить'})[relation]||'Недавняя встреча');
         info.replaceChildren(label,status,tools);
       }
       if(primary)primary.classList.add('ciPrimary');
     }
     function step(d){pick(index+d,true)}
     panel.browseKey=e=>{
       if(e.target!==main&&!panel.contains(e.target))return;
       const d=({KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1,KeyW:-1,KeyS:1,ArrowUp:-1,ArrowDown:1})[e.code];
       if(!d&&!['KeyE','KeyX'].includes(e.code))return;
       e.preventDefault();e.stopPropagation();
       if(d)step(d);
       else if(!e.repeat&&!pending){
         if(e.code==='KeyX')decline?.click();
         else if(primary)primary.click();
         else step(1);
       }
     };
     let last=-Infinity;
     board.onwheel=e=>{
       if(e.ctrlKey||!e.deltaY||records.length<2)return;
       e.preventDefault();
       if(performance.now()-last<114)return;
       last=performance.now();step(Math.sign(e.deltaY));
     };
     pick(index);
     return panel;
   }
   function blockedList(){
     const art=window.NutrClubXII,names=hub.blocked;
     if(!names.length)return empty('В чёрном списке никого нет.');
     const lookup=textBox('Фильтр блокировок',formData.blockQuery,'Ник игрока',18);
     const cards=div('clList'),counter=small(),hero=div('clCard'),detail=div('clDetail');
     const prev=button('‹',null,()=>step(-1),'clNav','Назад по чёрному списку');
     const next=button('›',null,()=>step(1),'clNav','Вперёд по чёрному списку');
     prev.setAttribute('aria-label','Предыдущий игрок');next.setAttribute('aria-label','Следующий игрок');
     const area=div('clLine',cards,art.rope());
     const panel=div('clBlock',div('clFind',field('Поиск в чёрном списке',lookup),area,div('clPages',prev,counter,next)),
       div('clPerson',hero,detail));
     let shown=[],index=0,base=-1,confirm=false;
     detail.setAttribute('aria-live','polite');
     function request(name){
       if(!name||pending||!hub.blocked.includes(name)||shown[index]!==name)return;
       if(!confirm){confirm=true;draw(index);detail.querySelector('.clCancel')?.focus();return}
       confirm=false;
       draw(index);
       act({op:'unblock',name},'Игрок разблокирован');
     }
     function cancel(){
       confirm=false;draw(index);
       detail.querySelector('.clMain')?.focus({preventScroll:true});
     }
     function draw(i,focus=false){
       index=shown.length?((i%shown.length)+shown.length)%shown.length:0;
       const name=shown[index],start=Math.floor(index/6)*6;
       if(base!==start){
         base=start;cards.replaceChildren();
         for(const [j,nick] of shown.slice(start,start+6).entries()){
           const b=button('',null,()=>draw(start+j),'clPass','Блокировка · '+nick);
           b.title=nick;b.setAttribute('aria-label',nick);
           b.append(art.strip(nick),art.seal(nick),span('clTag',nick));cards.append(b);
         }
       }
       counter.textContent=(shown.length?index+1:0)+' / '+shown.length;
       next.disabled=prev.disabled=shown.length<2||confirm;
       lookup.disabled=confirm;
       panel.classList.toggle('clConfirm',confirm);
       if(!name){
         hero.replaceChildren();detail.replaceChildren(small('Ник не найден'),button('Сбросить поиск',null,()=>{lookup.value='';filter()},'clMain'));
         return;
       }
       formData.blockName=name;
       [...cards.children].forEach((b,j)=>{b.disabled=confirm;b.setAttribute('aria-pressed',String(start+j===index))});
       if(focus)cards.children[index-start]?.focus();
       hero.replaceChildren(art.seal(name),art.cross());
       detail.style.setProperty('--clTint',art.tint(name));
       const main=button('Разблокировать',null,()=>request(name),confirm?'clAlt':'clMain','Разблокировать · '+name);
       detail.replaceChildren(small('Заблокировано · ',names.length),el('h3','clName',name),
         span('clReason',confirm?'Снять блокировку? Дружба автоматически не восстановится.':'В чёрном списке'),
         actions(confirm&&button('Отмена',null,cancel,'clMain clCancel'),main));
     }
     function filter(){
       formData.blockQuery=lookup.value;
       const q=lookup.value.trim().toLowerCase();
       shown=names.filter(name=>name.toLowerCase().includes(q));
       base=-1;draw(Math.max(0,shown.indexOf(formData.blockName)));
     }
     function step(dir){if(!confirm&&shown.length)draw(index+dir,true)}
     lookup.oninput=filter;
     lookup.onkeydown=e=>{
       if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(shown.length)draw(index,true)}
     };
     panel.browseKey=e=>{
       if(e.target!==main&&!panel.contains(e.target))return;
       const d=({KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1,KeyW:-3,KeyS:3,ArrowUp:-3,ArrowDown:3})[e.code];
       if(!d&&!['KeyE','KeyX'].includes(e.code))return;
       e.preventDefault();e.stopPropagation();
       if(d)step(d);else if(!e.repeat&&shown.length){
         if(e.code==='KeyE')request(shown[index]);else if(confirm)cancel();
       }
     };
     let last=-Infinity;
     area.onwheel=e=>{
       if(confirm||e.ctrlKey||!e.deltaY||shown.length<2)return;
       e.preventDefault();if(performance.now()-last<114)return;
       last=performance.now();step(Math.sign(e.deltaY));
     };
     filter();return panel;
   }
   function roster(){
     const peers=hub.peers,sorted=friends().sort((a,b)=>Number(b.favorite)-Number(a.favorite)||Number(b.online)-Number(a.online));
     const requests=peers.filter(p=>p.relation==='received'),sent=peers.filter(p=>p.relation==='sent');
     const find=textBox('Ник',search,'Точный ник игрока',18);
     find.oninput=()=>{search=find.value};
     const lookup=()=>{if(search.trim().length<2){toast('Ник должен содержать минимум два символа',true);return}
       act({op:'get',name:search.trim()},null,result=>{answer=result;revision++})};
     const groupRows=list=>list.map(p=>div('coPersonRow',person(p),controls(p)));
     let list;
     if(tab==='recent'||tab==='requests')list=clubSpotlight(tab==='recent',requests,sent);
     else if(tab==='blocked')list=blockedList();
     else list=[sorted.some(x=>x.favorite)?title('Избранное'):null,groupRows(sorted.filter(x=>x.favorite)),
       sorted.length?title('Друзья',small(sorted.filter(x=>x.online).length,' в сети')):null,
       groupRows(sorted.filter(x=>!x.favorite)),!sorted.length&&empty('Пока никого. Найди знакомого по нику или загляни в недавние встречи.')];
     const count=requests.length+hub.inbox.length;
     return div('coPage',section('Друзья',form(lookup,find,submitBtn('Найти','search'))),
       answer!==undefined&&div('coResult',answer?groupRows([answer]):small('Игрока с таким ником нет'),
         shortcut('Очистить поиск','close',()=>{search='';answer=undefined;repaint()})),
       tabs([['list','Все'],['requests','Заявки и приглашения',count],['recent','Недавние'],['blocked','Чёрный список']],'list'),
       !tab&&count?button('Заявки и приглашения · '+count,'mail',()=>{tab='requests';repaint()},'coHot'):null,list);
   }
   function report(){
     const box=textBox('Жалоба',drafts.get('report:'+target),'Что произошло?',240,4);
     box.oninput=()=>drafts.set('report:'+target,box.value);box.dataset.enter='';
     return div('coPage',section('Пожаловаться',null,toProfile(target)),title(target),field('Что должен знать администратор?',box),
       actions(button('Отправить жалобу','send',()=>act({op:'report',name:target,text:box.value.trim()},'Жалоба передана администратору',()=>{
         drafts.delete('report:'+target);return go('profile',target);
       }),'coHot')));
   }
   function groupEntry(g){
     const b=button('',null,()=>go('chat','','',g.id),'coPerson','Компания '+g.id);
     b.append(face({avatar:clubs[g.emblem]}),div('coData',span('coName',g.name,badge(g.unread)),small('Участников · ',g.members.length)));return b;
   }
   function teams(){
     const groups=hub.groups,art=window.NutrClubXI;
     const panel=div('coPage',section('Компании',button('Собрать компанию','plus',()=>go('make'),'coHot')));
     if(!groups.length){panel.append(empty('Собери постоянную компанию, выбери эмблему и добавь друзей в общий чат.'));return panel}
     const line=div('ckScarves'),details=div('ckDetail'),number=small();
     let index=Math.max(0,groups.findIndex(g=>g.id===formData.company)),base=-1;
     const open=members=>go('chat','',members?'members':'',groups[index].id);
     const prev=button('‹',null,()=>step(-1),'ckTurn','Предыдущая компания');
     const next=button('›',null,()=>step(1),'ckTurn','Следующая компания');
     prev.disabled=next.disabled=groups.length<2;
     prev.setAttribute('aria-label','Предыдущая компания');next.setAttribute('aria-label','Следующая компания');
     const stage=div('ckTeams',div('ckRail',line,div('ckNav',prev,number,next)),details);
     details.setAttribute('aria-live','polite');
     function pick(i,focus=false){
       index=(i+groups.length)%groups.length;const start=Math.floor(index/6)*6,g=groups[index];
       formData.company=g.id;
       if(start!==base){
         base=start;line.replaceChildren();
         groups.slice(start,start+6).forEach((group,n)=>{
           const b=button('',null,()=>pick(start+n),'ckScarf','Компания · '+group.id);
           b.title=group.name+' · Участников '+group.members.length;
           b.setAttribute('aria-label',b.title+(group.unread?' · Непрочитанных '+group.unread:''));
           b.append(art.scarf(group.emblem),window.clubAvatarSVG(clubs[group.emblem]),span('ckTag',group.name));
           append(b,[badge(group.unread)]);
           b.ondblclick=()=>go('chat','','',group.id);line.append(b);
         });
       }
       [...line.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(start+j===index)));
       if(focus)line.children[index-start]?.focus();
       number.textContent=(index+1)+' / '+groups.length;
       details.style.setProperty('--ckTint',art.colors[g.emblem%6]);
       details.replaceChildren(window.clubAvatarSVG(clubs[g.emblem]),
         small('Участников ',g.members.length,g.unread?' · Новых '+g.unread:''),
         el('h3','ckName',g.name),actions(button('Общий чат',null,()=>open(false),'ckMain'),
         button('Участники',null,()=>open(true),'ckAlt')));
     }
     function step(d){pick(index+d,true)}
     stage.browseKey=e=>{
       const d=({KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1,KeyW:-1,KeyS:1,ArrowUp:-1,ArrowDown:1})[e.code];
       if(!d&&!['KeyE','KeyX'].includes(e.code))return;
       e.preventDefault();e.stopPropagation();
       if(d)step(d);else if(!e.repeat)open(e.code==='KeyX');
     };
     let last=-Infinity;
     line.onwheel=e=>{
       if(e.ctrlKey||!e.deltaY||groups.length<2)return;
       e.preventDefault();if(performance.now()-last<114)return;
       last=performance.now();step(Math.sign(e.deltaY));
     };
     pick(index);panel.append(stage);return panel;
   }
   function createGroup(){
     const name=textBox('Название компании',formData.name,'Название компании',24);
     const emblem=formData.emblem||0;
     const van=window.NutrClubVI.garage(emblem,window.clubAvatarSVG(clubs[emblem]),name.value);
     const invited=formData.invited??=new Set();
     const available=friends();
     const submit=submitBtn('Создать','plus');
     name.dataset.enter='';name.minLength=2;name.required=true;
     name.oninput=()=>{formData.name=name.value;van.write(name.value)};
     const choices=swatches(clubs.map(x=>window.clubAvatarSVG(x)),emblem,'Эмблема',i=>{
       if(!pending){formData.emblem=i;repaint()}
     });
     const crowd=div('cvGuests');
     function count(){
       submit.lastElementChild.textContent=invited.size?'Создать и добавить · '+invited.size:'Создать';
     }
     for(const friend of available){
       const b=button('',null,()=>{
         if(pending)return;
         if(invited.has(friend.name))invited.delete(friend.name);
         else if(invited.size>=15)return toast('В компании может быть до 16 человек вместе с тобой.',true);
         else invited.add(friend.name);
         b.setAttribute('aria-pressed',String(invited.has(friend.name)));count();
       },'cvGuest','В компанию · '+friend.name);
       b.setAttribute('aria-pressed',String(invited.has(friend.name)));
       b.append(face(friend),span('',friend.name));crowd.append(b);
     }
     count();
     const save=()=>{
       const stamp=key,add=[...invited];
       if(!name.value.trim())return name.focus();
       act({op:'createGroup',name:name.value.trim(),emblem},'',async r=>{
         // Adding members remains a separate owner-only action. Never recreate the
         // group when just one friend cannot join, or continue after leaving.
         const errors=[];
         for(const who of add){
           if(stamp!==key||!isOpen())return;
           try{await call({op:'addMember',group:r.id,name:who})}
           catch(error){errors.push(who+' · '+(error.message||'Нет ответа'))}
         }
         if(stamp!==key||!isOpen())return;
         await go('chat','','members',r.id);
         if(isOpen()&&group===r.id)toast(errors.length?'Компания создана. Не удалось добавить · '+errors.join(', '):'Компания создана',!!errors.length);
       });
     };
     const make=form(save,submit);make.id='cvMake';name.setAttribute('form',make.id);
     return div('coPage cvPage cvGarage',section('Новая компания',null,()=>go('teams')),
       div('cvBuilder',van.hero,div('cvOptions',title('Название'),name,title('Эмблема'),choices,
         available.length>0&&title('Кого добавить?'),available.length>0&&crowd,
         make)));
   }
   function membership(g){
     const owner=own(g.owner),art=window.NutrClubVII;
     const adding=owner&&!!formData.adding;
     const absent=owner?friends().filter(p=>!g.members.includes(p.name)):[];
     const names=adding?absent.map(p=>p.name):g.members;
     const member=name=>own(name)?hub.me:peer(name);
     const mode=(label,value)=>{
       const b=button(label,null,()=>{
         if(adding===value)return;
         formData.adding=value;formData.actor='';repaint();
       },'cwMode');
       b.setAttribute('aria-pressed',String(adding===value));return b;
     };
     const stage=div('cwLine'),action=div('cwAction'),info=div('cwPerson');
     info.setAttribute('aria-live','polite');
     const prev=button('‹',null,()=>step(-1),'cwArrow','Предыдущий участник');
     const next=button('›',null,()=>step(1),'cwArrow','Следующий участник');
     prev.disabled=next.disabled=names.length<2;
     const leave=button('Покинуть компанию','exit',()=>ask('Выйти из компании «'+g.name+'»?','Выйти',
       ()=>act({op:'leaveGroup',group:g.id},'Ты вышел из компании',()=>go('teams'))),'coDanger cwLeave');
     const panel=div('coMembers cwCast',
       title(g.name,actions(button('В чат','chat',()=>go('chat','','',g.id),'cwMode'))),
       div('cwModes',mode('Состав · '+g.members.length,false),owner&&mode('Добавить друга · '+absent.length,true),
         small(owner?'Ты владелец':'Ты участник')),
       stage,div('cwControls',prev,info,next,action),leave);
     let index=Math.max(0,names.indexOf(formData.actor)),start=-1;
     function draw(focus=false){
       if(!names.length){
         stage.append(empty(adding?'Нет других друзей для добавления':'В компании пока никого нет.'));
         info.parentNode.hidden=true;return;
       }
       const name=names[index],person=member(name);
       formData.actor=name;
       const first=Math.floor(index/5)*5;
       if(first!==start){
         start=first;stage.replaceChildren();
         names.slice(start,start+5).forEach((who,i)=>{
           const candidate=member(who),role=g.owner===who?'Создатель':adding?'Друг':own(who)?'Это ты':'В компании';
           const card=button('',null,()=>{
             if(index===first+i)return toProfile(who)();
             index=first+i;draw();
           },'cwActor','Выбрать · '+who);
           card.title=who+' · '+role;
           card.append(art.portrait(who,candidate?.avatar),el('b','',who),small(role));stage.append(card);
         });
       }
       [...stage.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(start+i===index)));
       const profile=button('',null,toProfile(name),'cwName','Профиль · '+name);
       if(person)profile.append(face(person));
       profile.append(span('',name));profile.title='Профиль · '+name;
       info.replaceChildren(profile,small((index+1)+' / '+names.length,' · ',
         adding?(person?.status||'Друг'):g.owner===name?'Владелец компании':own(name)?'Это ты':'Участник компании'));
       action.replaceChildren();
       if(adding){
         action.append(button('Добавить','plus',()=>act({op:'addMember',group:g.id,name},'Друг добавлен',()=>{
           formData.adding=false;formData.actor=name;revision++;
         }),'cwAdd'));
       }else if(owner&&name!==g.owner){
         action.append(button('Исключить','close',()=>ask('Убрать '+name+' из компании?','Убрать',
           ()=>act({op:'kickMember',group:g.id,name},'Игрок исключён')),'cwRemove'));
       }
       if(focus)stage.children[index-start]?.focus({preventScroll:true});
     }
     function step(d,focus=false){
       if(names.length<2||confirmation||pending)return;
       index=(index+d+names.length)%names.length;draw(focus);
     }
     art.controls(panel,stage,step);
     draw();return panel;
   }
   function openTalk(code){
     const item=convos.get(code);if(!item)return;
     go('chat',item.name,'',item.group);
   }
   function talkTabs(){
     const links=[];
     for(const [code,item] of convos){
       const g=where(hub.groups,item.group),p=peer(item.name);
       if(!g&&p?.relation!=='friend'){convos.delete(code);continue}
       const name=g?g.name:p.name;
       const link=button('',null,()=>openTalk(code),'coTalkTab','Вкладка · '+name);
       link.append(face(g?{avatar:clubs[g.emblem]}:p),span('coName',name));append(link,[badge((g||p)?.unread)]);
       const active=code===lastChat;
       const drop=shortcut('Закрыть чат · '+name,'close',()=>{
         convos.delete(code);
         if(active){lastChat=Array.from(convos.keys()).at(-1);if(lastChat)openTalk(lastChat);else go('chat')}
         else repaint();
       });
       links.push(div('coTabBox'+(active?' coSelected':''),link,drop));
     }
     return div('coConversations',links,shortcut('Новый диалог','plus',()=>go('chat')));
   }
   function switchboard(members){
     const art=window.NutrClubX,bank=div('cjBook'),ports=div('cjPorts'),choices=div('cjFilters');
     const lookup=textBox('Поиск диалога',formData.pickerQuery,'Ник или компания',24);
     const people=members.map(p=>({p,key:'p'+p.name,group:false})).concat(hub.groups.map(p=>({p,key:'g'+p.id,group:true})));
     const details=div('cjChoice'),label=small();
     details.setAttribute('aria-live','polite');
     const prev=button('‹',null,()=>step(-1),'cjNext','Предыдущий диалог');
     const next=button('›',null,()=>step(1),'cjNext','Следующий диалог');
     prev.setAttribute('aria-label','Предыдущий диалог');next.setAttribute('aria-label','Следующий диалог');
     const panel=div('cjSwitch',div('cjForm',el('h3','','Новый диалог'),field('Поиск',lookup),choices,details,
       div('cjNav',prev,label,next,button('Новая компания','plus',()=>go('make'),'cjNew'))),
       div('cjDeck',bank,ports));
     let filter=formData.pickerFilter||0,shown=[],index=0,base=-1;
     const person=item=>item.group?{avatar:clubs[item.p.emblem]}:item.p;
     const open=()=>{
       const item=shown[index];if(!item)return;
       if(item.group)go('chat','','',item.p.id);else go('chat',item.p.name);
     };
     function pick(i,focus=false){
       index=shown.length?(i+shown.length)%shown.length:0;
       const start=Math.floor(index/6)*6,item=shown[index];
       if(start!==base){
         base=start;ports.replaceChildren();
         for(const [offset,entry] of shown.slice(start,start+6).entries()){
           const name=entry.p.name;
           const b=button('',null,()=>pick(start+offset),'cjWho','Адресат · '+entry.key);
           b.title=name+' · '+(entry.group?'Компания':'Личные');
           b.setAttribute('aria-label',b.title+(entry.p.unread?' · Непрочитанных '+entry.p.unread:''));
           b.style.gridColumn=String(offset%2+1);b.style.gridRow=String(Math.floor(offset/2)+1);
           b.append(face(person(entry)),span('cjWhoName',name));append(b,[badge(entry.p.unread)]);
           b.ondblclick=open;
           ports.append(b);
         }
       }
       bank.replaceChildren(art.patch(item?index-start:-1));
       prev.disabled=next.disabled=shown.length<2;
       label.textContent=(shown.length?index+1:0)+' / '+shown.length;
       if(!item){details.replaceChildren(small('Совпадений нет'));return}
       formData.pickerId=item.key;
       [...ports.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(start+j===index)));
       if(focus)ports.children[index-start]?.focus();
       const p=item.p;
       details.style.setProperty('--cjAccent',art.colors[index-start]);
       details.replaceChildren(face(person(item)),small(item.group?'Компания':'Личные',p.unread?' · Непрочитанных '+p.unread:''),
         el('b','cjName',p.name),item.group?small('Участников · ',p.members.length):presence(p),
         button('Открыть чат',null,open,'cjGo','Открыть диалог'));
     }
     function step(dir){if(shown.length)pick(index+dir,true)}
     function update(){
       const q=lookup.value.trim().toLowerCase();
       formData.pickerQuery=lookup.value;formData.pickerFilter=filter;
       [...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(filter===i)));
       shown=people.filter(x=>(!filter||x.group===(filter===2))&&x.p.name.toLowerCase().includes(q));
       base=-1;pick(Math.max(0,shown.findIndex(x=>x.key===formData.pickerId)));
     }
     ['Все','Личные','Компании'].forEach((text,i)=>{
       choices.append(button(text,null,()=>{filter=i;update()},'cjFilter','Адресаты · '+i));
     });
     lookup.oninput=update;
     lookup.onkeydown=e=>{
       if(e.isComposing)return;
       if(e.code==='Enter'){e.preventDefault();if(!e.repeat)open()}
       else if(e.code==='ArrowDown'){e.preventDefault();if(shown.length)pick(index,true)}
     };
     panel.browseKey=e=>{
       if(e.target!==main&&!panel.contains(e.target))return;
       const d=({KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1,KeyW:-2,KeyS:2,ArrowUp:-2,ArrowDown:2})[e.code];
       if(!d&&e.code!=='KeyE')return;
       e.preventDefault();e.stopPropagation();
       if(d)step(d);else if(!e.repeat)open();
     };
     let last=-Infinity;
     ports.onwheel=e=>{
       if(e.ctrlKey||!e.deltaY||shown.length<2)return;
       e.preventDefault();if(performance.now()-last<112)return;
       last=performance.now();step(Math.sign(e.deltaY));
     };
     update();return panel;
   }
   function messages(){
     const members=friends().sort((a,b)=>b.unread-a.unread||Number(b.online)-Number(a.online));
     const g=where(hub.groups,group),p=peer(target);
     if(!g&&!p)return div('coPage',section('Сообщения'),convos.size?talkTabs():null,
       members.length||hub.groups.length?switchboard(members):
         empty('Сначала найди друга или собери компанию.',button('К друзьям','friends',()=>go('friends'))));
     const label=g?g.name:target,code=g?'g'+group:'p'+target;
     lastChat=code;convos.set(code,{group,name:target});
     const tabs=talkTabs();
     if(g&&tab==='members')return div('coPage coChat',section('Сообщения'),tabs,membership(g));
     const box=textBox('Сообщение '+code,drafts.get(code),'Сообщение',400);
     box.dataset.enter='';box.oninput=()=>drafts.set(code,box.value);
     const send=()=>{
       const text=box.value.trim();if(!text)return;
       act({op:'send',...(g?{group}:{name:target}),text},null,()=>{
         if(drafts.get(code)?.trim()===text)drafts.delete(code);
         const log=main.querySelector('.coLog');if(log)log.scrollTop=log.scrollHeight;
         revision++;
       });
     };
     const log=div('coLog',(thread||[]).length?thread.map(m=>div('coMsg'+(own(m.from)?' coMe':''),
       div('coBy',span('',m.from),small(time(m.at))),el('p','',m.text))):empty('Напиши первым.'));
     log.setAttribute('role','log');
     const bar=div('coChatTop',g?icon('group'):face(p),span('coName',label),g?button('Участники','group',()=>go('chat','','members',group)):
       actions(presence(p),p.room&&roomAction(p.room),shortcut('Открыть профиль','user',toProfile(target))));
     const length=span('coLength',String(box.value.length)+'/400');
     box.addEventListener('input',()=>{length.textContent=String(box.value.length)+'/400'});
     const sendBtn=submitBtn('Отправить');
     sendBtn.setAttribute('aria-label','Отправить');
     sendBtn.title='Отправить · Enter';
     const compose=form(send,box,length,sendBtn);
     return div('coPage coChat',section('Сообщения'),tabs,div('coTalk',bar,log,compose));
   }
   function swatches(options,index,label,onChange,disabled=[]){
     return div('coSwatches',options.map((entry,i)=>{
       const b=shortcut(label+' '+(i+1),'check',()=>onChange(i),i===index?'coPicked':'');
       b.replaceChildren(entry);b.setAttribute('aria-pressed',String(i===index));
       if(disabled.includes(i)){b.disabled=true;b.title='Пока закрыто';b.append(icon('lock'))}
       return b;
     }));
   }
   function editor(){
     const p=formData;
     const bio=textBox('О себе',p.bio,'Напиши пару слов о себе',180,3);
     bio.oninput=()=>p.bio=bio.value;
     const privacy=select('Видимость профиля',p.visibility,{friends:'Только друзья',public:'Все игроки',private:'Только я'},
       value=>{p.visibility=value;if(value!=='public')p.website=false;repaint()});
     const web=el('input','');web.type='checkbox';web.disabled=p.visibility!=='public';web.checked=!!p.website;
     web.onchange=()=>p.website=web.checked;
     const options=(type,labels)=>div('coVariants',labels.map((label,i)=>{
       const locked=i>3&&!where(rewards(p),type+(i-3))?.unlocked;
       const b=button(label,locked?'lock':null,()=>{p[type]=i;repaint()},p[type]===i?'coOn':'',type+i);
       b.disabled=locked;const chip=span('coSample');chip.dataset[type]=i;b.prepend(chip);
       return b;
     }));
     const save=()=>{
       const {bio,avatar,frame,background,visibility,website,title}=p;
       act({op:'edit',bio,avatar,frame,background,visibility,website,title},'Профиль обновлён',r=>{hub.me=r;go('profile')});
     };
     const names={'':'Без титула'};
     for(const r of rewards(p))if(r.type==='title'&&r.unlocked)names[r.name]=r.name;
     return div('coPage cvPage cvProfile',section('Мой профиль',button('Сохранить','check',save,'coHot'),()=>go('profile')),
       div('coEditor',div('cvOptions',
         field('Титул',select('Титул',p.title,names,value=>{p.title=value;repaint()})),
         title('Рамка'),options('frame',rims),title('Фон'),options('background',palettes),
         title('Аватар'),swatches(prints.map((_,i)=>window.clubAvatarSVG(i)),p.avatar,'Аватар',i=>{p.avatar=i;repaint()})),
         window.NutrClubVI.pass(p,window.clubAvatarSVG(p.avatar))),
       div('cvPrivacy',field('О себе',bio),div('',field('Кто видит профиль',privacy),el('label','coOpt',web,'Показывать на сайте'),
         small(p.visibility!=='public'?'Для публикации на сайте выбери «Все игроки».':'На сайте видны ник, аватар, описание, дата регистрации, время в игре, любимый бар и достижения.'))));
   }
   function previewCard(p){
     const box=div('coStrip',face(p),div('coData',span('coName',p.name),small(p.title||'Стэй Хоум')));
     box.dataset.background=p.background||0;return box;
   }

   function comments(p){
     const key='wall:'+p.name,art=window.NutrClubVII,items=p.comments||[],mine=own(p.name);
     const input=textBox('Комментарий',drafts.get(key),'Оставить комментарий',240);
     const counter=small(input.value.length+' / 240'),postButton=submitBtn('Написать');
     input.oninput=()=>{
       drafts.set(key,input.value);counter.textContent=input.value.length+' / 240';
       postButton.disabled=!input.value.trim();
     };
     postButton.disabled=!input.value.trim();
     const post=()=>{
       const text=input.value.trim();if(!text||mine)return;
       act({op:'comment',name:p.name,text},'Комментарий добавлен',()=>{
         if(drafts.get(key)?.trim()===text)drafts.delete(key);
         formData.noteId=null;revision++;
       });
     };
     const quote=el('p','cwQuote'),authors=div('cwAuthors'),meta=div('cwMeta'),count=small();
     quote.setAttribute('aria-live','polite');
     const nav=div('cwControls',
       items.length>1&&button('‹',null,()=>step(-1),'cwArrow','Новее'),
       count,items.length>1&&button('›',null,()=>step(1),'cwArrow','Раньше'),meta);
     const panel=div('coWall cwWall',title('Стена'),
       div('cwBoard',art.mic(),div('cwSong',quote,authors,!!items.length&&nav)),
       !mine&&form(post,input,counter,postButton));
     let index=Math.max(0,items.findIndex(c=>c.id===formData.noteId));
     function draw(focus=false){
       if(!items.length){quote.textContent=mine?'Здесь появятся комментарии друзей.':'Оставь первый комментарий.';return}
       const c=items[index];formData.noteId=c.id;
       quote.textContent=c.text;quote.scrollTop=0;quote.classList.toggle('cwLong',c.text.length>75);
       count.textContent=(index+1)+' / '+items.length;
       authors.replaceChildren();meta.replaceChildren(small(time(c.at)));
       if(mine||own(c.from)){
         meta.append(button('Удалить','drop',()=>ask('Удалить комментарий?','Удалить',
           ()=>act({op:'deleteComment',id:c.id},'Комментарий удалён',()=>{
             formData.noteId=items[index+1]?.id??items[index-1]?.id;
           })),'cwRemove','Удалить комментарий · '+c.id));
       }
       const first=Math.max(0,Math.min(index-1,items.length-3));
       items.slice(first,first+3).forEach((item,i)=>{
         const author=own(item.from)?hub.me:peer(item.from);
         const selected=index===first+i;
         const b=button('',null,()=>{
           if(selected)return toProfile(item.from)();
           index=first+i;draw(true);
         },'cwAuthor','Запись · '+item.id);
         b.setAttribute('aria-pressed',String(selected));
         b.title=(selected?'Профиль · ':'Показать запись · ')+item.from;
         b.append(art.portrait(item.from,author?.avatar),span('',item.from));authors.append(b);
         if(focus&&selected)b.focus({preventScroll:true});
       });
     }
     function step(d,focus=false){
       if(items.length<2||confirmation||pending)return;
       index=(index+d+items.length)%items.length;draw(focus);
     }
     art.controls(panel,authors,step);
     draw();return panel;
   }
   function profile(p){
     const back=target?()=>go('friends'):null;
     const headline=section(target?'Профиль':'Мой профиль',actions(p.website&&button('На сайте','arrow',()=>act(()=>website(p.name)),'coBare'),
       !target&&button('Изменить','pen',()=>go('edit'))),back);
     if(p.private)return div('coPage',headline,previewCard(p),small('Профиль закрыт'),presence(p),controls(p,true));
     const pr=p.progress,showcase=p.pins.map(id=>where(wins(p),id)).filter(Boolean);
     if(!showcase.length)showcase.push(...wins(p).slice().sort((x,y)=>(y.at||0)-(x.at||0)||y.current/y.target-x.current/x.target).slice(0,3));
     const stat=(label,value)=>div('coData',small(label),el('b','',value));
     const player=div('coPoster',
       div('coArt',hero,span('coEdition',p.look?'Бар 24/7':'Стэй Хоум')),
       div('coProfileInfo',row(face(p),div('coData',span('coName',p.name),presence(p))),
          p.title&&span('coRibbon',icon('star'),p.title),
          p.bio&&el('p','coBio',p.bio),div('coStats',stat('Играет с',date(p.createdAt)),stat('В игре',duration(p.playMs)),
          stat('Бар 24/7',Number.isFinite(p.barMinutes)?duration(p.barMinutes*60000):p.favoriteBar?'Был здесь':'Нет визитов'),stat('В сети',duration(p.onlineMs))),
          div('coLevel',row(span('','Уровень ',pr.level),span('',pr.into,' / ',pr.need,' XP')),meter(pr.into,pr.need),
          small('Всего ',pr.xp,' XP'))));
     player.dataset.background=p.background;
     const awards=div('coAwards',showcase.map(a=>buttonCard(a,()=>go('wins',target,a.group))));
     const stats=actions(button('История смен','clock',()=>go('history',target)),
       button('Коллекция','box',()=>go('rewards',target)),
       (!target||p.relation==='friend')&&button('Снимки','camera',()=>go('photos',target)));
     return div('coPage',headline,player,target&&controls(p,true),
       title(p.pins.length?'Витрина':'Достижения',button(pr.earned+' / '+pr.total,'arrow',()=>go('wins',target),'coBare')),
       awards,stats,(!target||p.relation==='friend')&&comments(p));
   }
   function medal(a){
     return window.NutrSocialNeon.badge(a);
   }
   function buttonCard(a,doIt){
     const b=button('',null,doIt,'coAward'+(a.at?'':' coLocked'),a.id);
     b.append(medal(a),div('coData',span('coName',a.name),a.at?small(date(a.at)):meter(a.current,a.target)));
     b.title=a.description;return b;
   }
   function gallery(p){
     if(p.private)return empty('Профиль закрыт.');
     const list=wins(p),pr=p.progress;
     const head=section('Достижения',small(pr.earned,' из ',pr.total,' · ',pr.xp,' XP'),toProfile(p.name));
     const filter=tabs([['all','Все'],['earned','Получены'],['locked','В процессе'],
       ...Array.from(new Set(list.map(a=>a.group))).map(g=>[g,g])],'all');
     const shown=list.filter(a=>!tab||tab==='all'||a.group===tab||tab==='locked'&&!a.at||tab==='earned'&&a.at);
     const panel=div('coPage snGallery',head,meter(pr.earned,pr.total),filter);
     const toggle=a=>{
       if(!a?.at||target||pending)return;
       const pinned=p.pins.includes(a.id);
       if(!pinned&&p.pins.length>=3)return toast('На витрине три места. Сначала сними одно достижение.',true);
       const pins=pinned?p.pins.filter(id=>id!==a.id):p.pins.concat(a.id);
       act({op:'edit',pins},pinned?'Достижение снято с витрины':'Достижение на витрине');
     };
     const pins=div('snPins',small('На витрине ',p.pins.length,' / 3'));
     for(let i=0;i<3;i++){
       const a=where(list,p.pins[i]);
       if(!a){pins.append(span('snSlot','+'));continue}
       const slot=target?span('snSlot'):button('',null,()=>toggle(a),'snSlot','Снять · '+a.id);
       slot.append(medal(a));
       slot.title=(target?'':'Снять с витрины · ')+a.name;
       slot.setAttribute('aria-label',slot.title);
       pins.append(slot);
     }
     head.append(pins);
     if(!shown.length){panel.append(empty('В этой категории пока пусто.'));return panel}
     const size=6,stage=div('snLights'),info=div('snDetail'),total=Math.ceil(shown.length/size);
     info.setAttribute('aria-live','polite');
     let index=Math.max(0,shown.findIndex(a=>a.id===selectedAward));
     const start=Math.floor(index/size)*size;
     function selectSign(next,focus=false){
       index=(next+shown.length)%shown.length;
       const a=shown[index],pinned=p.pins.includes(a.id),gift=where(rewards(p),a.reward);
       selectedAward=a.id;
       if(index<start||index>=start+size){
         repaint();
         if(focus)main.querySelector('.snLights .snChosen')?.focus({preventScroll:true});
         return;
       }
       [...stage.children].forEach((item,i)=>item.classList.toggle('snChosen',start+i===index));
       if(focus&&document.activeElement!==stage.children[index-start]){
         stage.children[index-start].focus({preventScroll:true});return;
       }
       info.replaceChildren(div('snStarLine',small(a.xp>0?a.group+' · +'+a.xp+' XP':a.group),
          el('h3','',a.name),el('p','',a.description),
          gift&&span('coGift',icon('box'),gift.name),!a.at&&meter(a.current,a.target),
          small(a.at?date(a.at):a.current+' / '+a.target,' · У ',a.percent,'% игроков')));
       if(a.at&&!target)info.append(button(pinned?'Снять с витрины  ·  E':'На витрину  ·  E','pin',()=>toggle(a),'snPinAction','На витрину'));
     }
     shown.slice(start,start+size).forEach((a,i)=>{
       const sign=button('',null,()=>{selectSign(start+i);toggle(a)},'snSign',a.id);
       sign.append(medal(a));
       sign.title=a.name+' · '+a.description;
       sign.setAttribute('aria-label',a.name+(a.at?' · Получено':' · '+a.current+' / '+a.target));
       if(a.at&&!target)sign.setAttribute('aria-pressed',String(p.pins.includes(a.id)));
       sign.classList.toggle('snDim',!a.at);
       if(p.pins.includes(a.id))sign.append(span('snPinMark','✓'));
       sign.style.setProperty('--i',i);
       sign.onpointerenter=sign.onfocus=()=>selectSign(start+i);
       stage.append(sign);
     });
     const turn=step=>selectSign(((start/size+step+total)%total)*size);
     const pager=div('snPager',total>1&&button('‹',null,()=>turn(-1),'snTurn','Назад по наградам'),
       small(total>1?start/size+1+' / '+total+'    ·    ':'','A  D  — выбор'),
       total>1&&button('›',null,()=>turn(1),'snTurn','Вперёд по наградам'));
     panel.awardKey=e=>{
       const step={KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1}[e.code];
       if(!step&&e.code!=='KeyE')return;
       e.preventDefault();e.stopPropagation();
       if(step)selectSign(index+step,true);
       else if(!e.repeat)toggle(shown[index]);
     };
     panel.append(stage,pager,info);
     selectSign(index);
     return panel;
   }
   function collection(p){
     if(p.private)return empty('Профиль закрыт.');
     const list=rewards(p),head=section('Коллекция',small(list.filter(r=>r.unlocked).length,' из ',list.length),toProfile(p.name));
     if(!list.length)return div('coPage',head,empty('Коллекция пока пуста.'));
     const art=window.NutrClubVIII;
     const publicSlot=r=>['title','frame','background'].includes(r.type);
     const value=r=>!publicSlot(r)?r.id:r.type==='title'?r.name:Number(r.id.slice(-1))+3;
     const worn=r=>value(r)===(publicSlot(r)?p[r.type]:p.gear?.[r.type]);
     const equipped=list.filter(r=>r.unlocked&&worn(r));
     const groups=[...new Set(list.map(r=>r.type))].sort((a,b)=>Object.keys(types).indexOf(a)-Object.keys(types).indexOf(b));
     const records=groups.flatMap(type=>list.filter(r=>r.type===type));
     let current=where(records,formData.reward)||records.find(worn)||records[0];
     function apply(r){
       if(target||!own(p.name)||pending||!r?.unlocked)return;
       const item=value(r),active=worn(r),next=active?(typeof item==='number'?0:''):item;
       const request={op:'edit'};
       if(publicSlot(r))request[r.type]=next;
       else request.gear={[r.type]:next};
       act(request,active?'Предмет снят':'Выбрано · '+r.name);
     }
     function clearAll(){
       if(target||!own(p.name)||pending||!equipped.length)return;
       const changes={op:'edit'};
       for(const r of equipped){
         if(publicSlot(r))changes[r.type]=typeof value(r)==='number'?0:'';
         else (changes.gear??={})[r.type]='';
       }
       ask('Снять все выбранные награды, включая оформление профиля?','Снять всё',
         ()=>act(changes,'Награды сняты'));
     }
     const hero=div('cxHero'),categories=div('cxTypes'),tray=div('cxTray'),info=div('cxInfo');
     const stage=div('cxStage',div('cxGlass',art.dome(),hero),
       div('cxAside',small(target?'Коллекция · '+p.name:'Моя коллекция'),el('h3','','Награды'),categories,tray,info));
     const panel=div('coPage cvPage cxCollection',head,stage);
     info.setAttribute('aria-live','polite');
     const selectType=type=>selectRecord(records.find(r=>r.type===type&&worn(r))||records.find(r=>r.type===type));
     for(const type of groups){
       const b=button(types[type]||type,null,()=>selectType(type),'cxType','Награды · '+type);
       if(equipped.some(r=>r.type===type))b.classList.add('cxWorn');
       categories.append(b);
     }
     function selectRecord(r,focus=false){
       current=r;formData.reward=r.id;
       const index=records.indexOf(r),source=where(wins(p),r.achievement),active=worn(r);
       const previous=equipped.find(item=>item.type===r.type);
       [...categories.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(groups[i]===r.type)));
       hero.replaceChildren(art.item(r.id));hero.classList.toggle('cxLocked',!r.unlocked);
       if(tray.dataset.type!==r.type){
         tray.dataset.type=r.type;tray.replaceChildren();
         for(const item of records.filter(x=>x.type===r.type)){
           const b=button('',null,()=>selectRecord(item),'cxToken','Предмет · '+item.id);
           b.title=item.name+(item.unlocked?worn(item)?' · Выбрано':'':' · Закрыто');
           b.setAttribute('aria-label',b.title);b.classList.toggle('cxLocked',!item.unlocked);
           b.append(art.item(item.id));
           if(!item.unlocked||worn(item))b.append(span('cxTag',icon(item.unlocked?'check':'lock')));
           tray.append(b);
         }
       }
       for(const b of tray.children)b.setAttribute('aria-pressed',String(b.dataset.ck==='Предмет · '+r.id));
       const details=source?'За «'+source.name+'»':'С уровня '+r.level;
       const state=!r.unlocked?'Закрыто':active?'Выбрано':previous?'Выбрано · '+previous.name:'Свободно';
       const tools=actions();
       if(!target&&own(p.name)){
         const action=button(!r.unlocked?'Под замком':active?'Снять · E':'Выбрать · E',null,()=>apply(r),'cxApply','Применить награду');
         action.disabled=!r.unlocked;
         tools.append(action);
         if(equipped.length)tools.append(button('Снять всё',null,clearAll,'cxClear'));
       }
       info.replaceChildren(small(types[r.type]||r.type,'   /   ',String(index+1).padStart(2,'0')),
         el('h3','cxName',r.name),span('cxSource',details),span('cxState'+(active?' cxWorn':''),state),tools);
       if(focus)tray.querySelector('[aria-pressed=true]')?.focus();
     }
     const step=d=>selectRecord(records[(records.indexOf(current)+d+records.length)%records.length],true);
     panel.browseKey=e=>{
       const d=({KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1})[e.code];
       const t=({KeyW:-1,KeyS:1,ArrowUp:-1,ArrowDown:1})[e.code];
       if(!d&&!t&&(target||!['KeyE','KeyR'].includes(e.code)))return;
       e.preventDefault();e.stopPropagation();
       if(d)step(d);
       else if(t){
         const type=groups[(groups.indexOf(current.type)+groups.length+t)%groups.length];
         selectType(type);categories.querySelector('[aria-pressed=true]')?.focus();
       }else if(!e.repeat){if(e.code==='KeyR')clearAll();else apply(current)}
     };
     let last=-Infinity;
     tray.onwheel=e=>{
       if(e.ctrlKey||!e.deltaY)return;
       e.preventDefault();
       if(performance.now()-last<110)return;
       last=performance.now();step(Math.sign(e.deltaY));
     };
     selectRecord(current);
     return panel;
   }
   function history(p){
     const art=window.NutrClubVI;
     const names={success:'Смена закрыта',bankrupt:'Банкротство',intruder:'Вход остался открыт',
       abandoned:'Смена прервана',failure:'Поражение',interrupted:'Смена прервана'};
     const panel=div('coPage cvPage cvHistory',section('История смен',null,toProfile(p.name)),art.defs());
     if(!p.history?.length){panel.append(empty('Здесь появятся итоги твоих смен.'));return panel}
     const filter=formData.filter||0;
     const filterBy=n=>{formData.filter=(n+3)%3;formData.record=0;repaint()};
     panel.append(div('cvFilters',['Все','Закрытые','Остальные'].map((text,i)=>{
       const b=button(text,null,()=>filterBy(i),'cvFilter');
       b.setAttribute('aria-pressed',String(i===filter));return b;
     })));
     const records=p.history.filter(h=>!filter||(h.result==='success')===(filter===1));
     let index=Math.min(formData.record||0,Math.max(0,records.length-1));
     const hero=div('cvPoster'),roll=div('cvRoll'),pageNo=small();
     const newer=button('← Новее',null,()=>show(index-1),'cvLeaf');
     const older=button('Раньше →',null,()=>show(index+1),'cvLeaf');
     const more=button('',null,()=>{formData.folded=!formData.folded;show(index)},'coHot','Подробности');
     hero.setAttribute('aria-live','polite');
     function show(n){
       if(!records.length)return;
       index=formData.record=(n+records.length)%records.length;
       const h=records[index],name=names[h.result]||'Смена проиграна';
       panel.style.setProperty('--shine',art.shade(h.result));
       hero.replaceChildren(art.print(h.result),div('cvPosterText',small(time(h.at)),el('h3','',name),
         !formData.folded&&div('cvProfit',span('','Прибыль ',el('b','',String(h.profit)+' ₽')),
           h.grade&&span('','Оценка ',el('b','',h.grade)))));
       pageNo.textContent=(index+1)+' / '+records.length;
       more.textContent=formData.folded?'Подробнее · E':'Свернуть · E';
       [...roll.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
       const active=roll.children[index];
       if(active&&roll.isConnected)roll.scrollLeft=active.offsetLeft+(active.offsetWidth-roll.clientWidth)/2;
     }
     if(records.length){
       records.forEach((h,i)=>{
         const card=button('',null,()=>show(i),'cvEntry','Смена · '+i);
         card.append(art.print(h.result),span('',date(h.at)));
         card.title=time(h.at)+' · '+(names[h.result]||'Смена проиграна');
         roll.append(card);
       });
       newer.disabled=older.disabled=records.length<2;
       panel.append(hero,roll,div('cvNav',newer,pageNo,more,older));
     }else panel.append(empty('В этой категории пока нет смен.'));
     panel.browseKey=e=>{
       const d=({KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1})[e.code];
       const f=({KeyW:-1,KeyS:1,ArrowUp:-1,ArrowDown:1})[e.code];
       if(!d&&!f&&e.code!=='KeyE')return;
       e.preventDefault();e.stopPropagation();
       if(f)filterBy(filter+f);
       else if(d)show(index+d);
       else if(!e.repeat&&records.length)more.click();
     };
     panel.onMount=()=>show(index);
     return panel;
   }
   function photos(p){
     const take=button('Сохранить кадр · F8','camera',()=>act(capture,'Кадр сохранён'),'coHot');
     const items=(p.photos||[]).filter(pic=>typeof pic.src==='string'&&/^data:image\/(?:jpeg|png|webp);base64,/i.test(pic.src));
     const selected=items.find(pic=>String(pic.id)===tab);
     const panel=div('coPage cvPage cvAlbum',section('Снимки',!target&&take,selected?()=>{tab='';repaint()}:toProfile(p.name)),
       !target&&small((p.photos?.length||0)+' / 3  ·  Снимки видны тебе'+(p.visibility!=='private'?' и друзьям':'')+'. На сайте их нет.'));
     const line=div(selected?'cvZoom':'cvLine');
     let index=Math.max(0,items.indexOf(selected));
     function view(i){
       if(!items.length)return;
       tab=String(items[(i+items.length)%items.length].id);repaint();
     }
     items.forEach((pic,i)=>{
       if(selected&&pic!==selected)return;
       const shot=button('',null,()=>{if(selected){tab='';repaint()}else view(i)},'coShot cvPhoto','Снимок · '+pic.id);
       const image=el('img','');image.alt='Снимок · '+time(pic.at);image.draggable=false;image.src=pic.src;
       shot.append(window.NutrClubVI.clip(),image,span('cvDate',el('b','',String(i+1).padStart(2,'0')),time(pic.at)));
       shot.onpointerenter=shot.onfocus=()=>{index=i};
       line.append(div('cvPrint',shot,!target&&shortcut('Удалить снимок · '+time(pic.at),'drop',()=>ask('Удалить снимок?','Удалить',
         ()=>act({op:'photoDelete',id:pic.id},'Снимок удалён',()=>{tab=''})),'cvTrash')));
     });
     if(!selected&&!target)for(let i=items.length;i<3;i++){
       const slot=button('',null,()=>take.click(),'coShot cvPhoto cvFree','Сохранить в альбом · '+(i+1));
       slot.append(window.NutrClubVI.clip(),span('cvLens',icon('camera'),'F8'),
         span('cvDate',el('b','',String(i+1).padStart(2,'0')),'Свободно'));
       line.append(div('cvPrint',slot));
     }
     panel.append(line);
     if(!items.length)panel.append(empty(target?'Нет снимков':'Нажми F8 в игре, чтобы сохранить первый кадр.'));
     if(selected)panel.append(div('cvNav',items.length>1&&button('←',null,()=>view(index-1),'cvLeaf','Предыдущий кадр'),
       button('Все снимки',null,()=>{tab='';repaint()},'coHot'),
       items.length>1&&button('→',null,()=>view(index+1),'cvLeaf','Следующий кадр')));
     panel.browseKey=e=>{
       if(!items.length)return;
       const d=({KeyA:-1,KeyD:1,ArrowLeft:-1,ArrowRight:1})[e.code];
       if(!d&&e.code!=='KeyE')return;
       e.preventDefault();e.stopPropagation();
       if(!d){if(!e.repeat)line.children[selected?0:index].querySelector('.cvPhoto').click()}
       else if(selected)view(index+d);
       else line.children[(index+d+items.length)%items.length].querySelector('.cvPhoto').focus();
     };
     return panel;
   }
   return {open,close,refresh,isOpen};
 };
})();
