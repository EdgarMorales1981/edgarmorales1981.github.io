'use strict'
;(()=>{
 const $=id=>document.getElementById(id),art=k=>Art[k]||'',site=$('studio'),dlg=$('dlg')
 const txt=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 const uid=()=> 'x'+crypto.randomUUID().replaceAll('-','').slice(0,16)
 const clone=x=>structuredClone(x)
 const small=()=>matchMedia('(max-width:870px)').matches
 const el=(name,parent,cl='',html='')=>{let n=document.createElement(name);n.className=cl;if(html)n.innerHTML=html;parent.append(n);return n}
 const setBtn=(b,icon,label,fn,cl='',hint=label)=>{b.type='button';b.className=cl;b.innerHTML=art(icon)+(label?'<span class="cut">'+txt(label)+'</span>':'');b.onclick=fn;b.title=hint||'';if(hint)b.setAttribute('aria-label',hint);return b}
 const button=(parent,...args)=>setBtn(el('button',parent),...args)
 const bind=(key,...args)=>setBtn($(key),...args)
 const ic=(key,i,h,f)=>bind(key,i,'',f,'ic',h)
 const toast=msg=>{clearTimeout(toast.t);$('toast').textContent=msg;$('toast').hidden=false;toast.t=setTimeout(()=>$('toast').hidden=true,3800)}
 const kinds={title:['Título','heading'],text:['Texto','type'],image:['Foto','image'],button:['Botón','rectangle-horizontal'],input:['Pregunta','text-cursor-input'],switch:['Interruptor','toggle-left'],divider:['Línea','minus'],space:['Espacio','move-vertical'],entries:['Respuestas','rows-3'],socialHeader:['Cabecera','panel-top'],post:['Publicación','newspaper'],stories:['Historias','gallery-horizontal'],composer:['Publicar','pencil'],people:['Personas','users-round'],profile:['Perfil','user-round'],search:['Búsqueda','search'],photoGrid:['Galería','grid-2x2'],ownPosts:['Mis publicaciones','rows-3'],savedPosts:['Guardados','bookmark'],dataList:['Lista de datos','rows-3']}
 const glyph={home:'house',compass:'compass',user:'user-round',bookmark:'bookmark',users:'users-round',grid:'layout-grid',book:'file-code-2',shop:'package-open',heart:'badge-check',calendar:'app-window',mail:'mail'}
 const icons={home:'Inicio',compass:'Explorar',user:'Perfil',bookmark:'Guardados',users:'Personas',grid:'Cuadrícula',book:'Libro',shop:'Tienda',heart:'Corazón',calendar:'Calendario',mail:'Correo'}
 const base={title:{text:'Mi título',size:26},text:{text:'Escribe aquí tu texto.',size:16},input:{text:'Nombre',placeholder:'Escribe tu nombre'},switch:{text:'Activar avisos'},image:{text:'Imagen',height:200,radius:14,fit:'cover'},button:{text:'Continuar',target:'¡Listo!',action:'alert',radius:12,size:16},entries:{text:'Respuestas'},space:{height:26}}
 const palette=['#694BEA','#3268F2','#128979','#D75178','#EF692E','#17203B']
 let p,sid,picked=null,view='design',device='phone',tab='insert',zoom=0,history=[],future=[],lastField=null,db,projects=new Map(),timer,pad,dirty=false,activeFile='project.json',drag=null,serial=Promise.resolve(),pending=new Map()
 const page=()=>p.screens.find(s=>s.id===sid)||p.screens[0], item=()=>page().items.find(n=>n.id===picked)
 const safeId=v=>typeof v==='string'&&/^[a-zA-Z][\w-]{0,62}$/.test(v)&&!(v in Object.prototype)
 const validColor=c=>typeof c==='string'&&/^#[0-9a-fA-F]{6}$/.test(c)
 const check=(a,photos=true)=>{
  const test=(ok,m='El formato del proyecto no es válido.')=>{if(!ok)throw Error(m)}
  const str=(v,max=4000)=>typeof v==='string'&&v.length<=max
  test(a?.version===1&&safeId(a.id)&&str(a.name,60)&&a.name.trim(),'Escribe el nombre de la aplicación.')
  test(a.theme&&['background','accent','text','muted'].every(k=>validColor(a.theme[k])),'Elige colores hexadecimales de seis cifras.')
  test(str(a.profile?.name,80)&&str(a.profile.bio,500)&&str(a.profile.avatar,63))
  test(a.assets&&typeof a.assets==='object'&&!Array.isArray(a.assets))
  let size=0
  for(const [k,v] of Object.entries(a.assets)){test(safeId(k)&&typeof v==='string'&&(!photos||NFPhotos.valid(v)),'Imagen no válida.');size+=v.length}
  test(size<29*1024*1024,'Las imágenes superan el límite de almacenamiento del proyecto.')
  test(Array.isArray(a.posts)&&a.posts.length<=200)
  for(const pic of [a.profile.avatar,...a.posts.flatMap(m=>[m.image,m.avatar])])if(pic)test(safeId(pic)&&Object.hasOwn(a.assets,pic),'Falta una fotografía.')
  const ids=new Set()
  function unique(id){test(safeId(id)&&!ids.has(id),'Cada componente necesita un identificador único.');ids.add(id)}
  for(const post of a.posts){unique(post.id);test(['name','text','location','image','avatar','time'].every(k=>str(post[k]))&&Number.isFinite(post.likes)&&post.likes>=0,'Revisa los datos de publicación.')}
  test(Array.isArray(a.screens)&&a.screens.length&&a.screens.length<=40,'Usa entre 1 y 40 pantallas.')
  for(const s of a.screens){
   unique(s.id);test(str(s.name,36)&&s.name.trim()&&Object.hasOwn(glyph,s.icon)&&Array.isArray(s.items)&&s.items.length<=180,'Revisa el nombre, el icono y los componentes de cada pantalla.')
   for(const n of s.items){
    unique(n.id);test(Object.hasOwn(kinds,n.type),'Tipo de componente desconocido.')
    for(const key of ['text','target','image','placeholder','postId','action'])if(n[key]!=null)test(str(n[key]))
    for(const key of ['color','ink'])if(n[key])test(validColor(n[key]))
    for(const key of ['size','height','radius'])if(n[key]!=null)test(Number.isFinite(n[key])&&n[key]>=0&&n[key]<=1200,'Tamaño no válido.')
    if(n.align)test(['left','center','right'].includes(n.align))
    if(n.image)test(safeId(n.image)&&Object.hasOwn(a.assets,n.image),'Falta la imagen elegida.');if(n.fit)test(['cover','contain','stretch'].includes(n.fit))
    if(n.type==='dataList')ListEditor.validate(n)
    if(n.type==='post')test(a.posts.some(m=>m.id===n.postId),'Falta la publicación asociada.')
    if(n.type==='button'){test(['alert','go','url','record','compose','messages','activity'].includes(n.action),'Acción desconocida.');if(n.action==='go')test(a.screens.some(sc=>sc.id===n.target),'Elige una pantalla de destino.');if(n.action==='url')test(/^https?:\/\/[^\s]+$/i.test(n.target),'Escribe un enlace que comience por https://.')}
   }
  }
  test(new Blob([JSON.stringify(a)]).size<32*1024*1024,'El proyecto ocupa demasiado. Reduce las fotos o las tablas antes de descargar.')
  return a
 }
 const snapshot=()=>({data:JSON.stringify(Compiler.model(p)),assets:p.assets,sid,picked})
 function remember(key){
  if(!key||lastField!==key){history.push(snapshot());while(history.length>60||history.length>1&&history.reduce((sum,x)=>sum+x.data.length,0)>24000000)history.shift()}
  lastField=key;future=[];buttons()
 }
 function travel(from,to){
  if(!from.length||dirty)return
  lastField=null;to.push(snapshot());const prev=from.pop()
  p={...JSON.parse(prev.data),assets:prev.assets};sid=prev.sid;picked=prev.picked;refresh();save()
 }
 function saved(label,icon='cloud-check'){
  $('save').className=icon==='cloud-check'?'ok':'';$('save').title=label;$('save').innerHTML=art(icon)+'<span>'+label+'</span>'
 }
 function save(){
  projects.set(p.id,p);pending.set(p.id,p);saved('Guardando…','refresh-cw')
  clearTimeout(timer);timer=setTimeout(flush,310)
 }
 function flush(){
  clearTimeout(timer)
  if(!pending.size)return serial
  if(!db){saved('Solo en memoria','cloud-off');return Promise.resolve(false)}
  const tx=db.transaction(['apps','info'],'readwrite')
  for(const value of pending.values())tx.objectStore('apps').put(value)
  tx.objectStore('info').put(p.id,'active');pending.clear()
  serial=new Promise(resolve=>{
   tx.oncomplete=()=>{if(!pending.size)saved('Guardado');resolve(true)}
   tx.onabort=()=>{saved('No guardado','cloud-off');toast('Almacenamiento lleno. Descarga una copia del proyecto.');resolve(false)}
  })
  return serial
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 window.addEventListener('pagehide',flush)
 function openDB(){
  return new Promise((resolve,reject)=>{
   const r=indexedDB.open('nexforge-expo-studio',1)
   r.onupgradeneeded=()=>{r.result.createObjectStore('apps',{keyPath:'id'});r.result.createObjectStore('info')}
   r.onerror=()=>reject(r.error)
   r.onsuccess=()=>{
    db=r.result;const tx=db.transaction(['apps','info']),list=tx.objectStore('apps').getAll(),active=tx.objectStore('info').get('active')
    tx.oncomplete=()=>{for(const app of list.result)projects.set(app.id,app);resolve(projects.get(active.result)||list.result[0])};tx.onabort=reject
   }
  })
 }
 function blank(name){
  return {id:uid(),version:1,name,profile:{name:'Mi perfil',bio:'',avatar:''},assets:{},theme:{accent:palette[0],text:'#1C2030',muted:'#737889',background:'#F5F6FA'},posts:[],screens:[{id:'home',name:'Inicio',icon:'home',items:[]}]}
 }
 function openProject(record){
  if(dlg.open)dlg.close()
  p=record;sid=p.screens[0].id;picked=null;view='design';activeFile='project.json';dirty=false;zoom=0
  history=[];future=[];lastField=null;tab='insert';closePanel();refresh();save();flush()
 }
 function buttons(){
  $('undo').disabled=!history.length||dirty;$('redo').disabled=!future.length||dirty
  $('quickUndo').disabled=$('undo').disabled;$('quickRedo').disabled=$('redo').disabled
  bind('project','folder-open',p.name||'Mi proyecto',projectMenu,'','Mis proyectos').insertAdjacentHTML('beforeend',art('chevron-down'))
 }
 function closePanel(){
  site.removeAttribute('data-panel')
  for(const btn of $('mobile').children)btn.classList.remove('on')
 }
 function mobileActive(which,cl){
  const current=which==='right'?'Editar':cl==='onlypages'?'Pantallas':'Añadir'
  for(const b of $('mobile').children)b.classList.toggle('on',b.textContent===current)
 }
 function panel(which,cl=''){if(small()){site.dataset.panel=which;$('left').className='panel '+cl;mobileActive(which,cl)}}
 function mode(v){
  if(!applyDraft())return
  if(v==='live'&&view!=='live'){if(!page().items.length&&p.screens.length===1){if(view!=='design'){view='design';refresh()}return firstBlock()}try{check(p,false)}catch(e){toast(e.message);return}}
  view=v;closePanel();zoom=0;refresh()
 }
 function refresh(){
  site.dataset.mode=view
  for(const b of $('modes').children)b.classList.toggle('on',b.dataset.id===view)
  const live=view==='live'
  bind('play',live?'arrow-left':'play',live?'Volver a editar':'Probar',()=>mode(live?'design':'live'))
  $('modes').hidden=!['split','code'].includes(view)
  buttons();pages();library();properties();paint();code();requestAnimationFrame(resize)
 }
 function firstBlock(){
  if(small()){switchPanel('left','onlylib','insert');return}
  dialog('¿Qué quieres añadir?')
  const group=el('div',dlg,'blocks choices')
  for(const type of ['title','text','image','button','input','dataList']){
   const [name,i]=kinds[type]
   button(group,i,name,()=>{dlg.close();insert(type)})
  }
 }
 function putList(value,original,before){
  const arr=page().items
  if(!original&&arr.length>=180)throw Error('La pantalla está llena. Crea otra pantalla.')
  const n={...value,id:original?.id||uid()}
  const idx=original?arr.indexOf(original):before==='end'?arr.length:before?arr.findIndex(m=>m.id===before):item()?arr.indexOf(item())+1:arr.length
  const changed=arr.slice();changed.splice(idx,original?1:0,n)
  check({...p,screens:p.screens.map(s=>s===page()?{...s,items:changed}:s)},false)
  remember();page().items=changed
  if(dlg.open)dlg.close()
  $('props').scrollTop=0; picked=n.id;view='design';closePanel();refresh();save();scrollToItem(n.id)
  toast(original?'Cambios guardados.':'Lista añadida. Toca Probar para usarla.')
 }
 function connect(original=null,before,quick){
  if(!applyDraft())return
  closePanel()
  ListEditor.open({dlg,dialog,option,el,button,art,txt,download},original,value=>putList(value,original,before),quick)
 }
 function dataMenu(){
  if(!applyDraft())return
  closePanel()
  const lists=page().items.filter(x=>x.type==='dataList')
  if(!lists.length)return connect()
  dialog('Mis datos')
  option('plus','Conectar otra lista','Añade más datos a esta pantalla.',()=>connect())
  for(const n of lists)option('rows-3',n.text||'Mi lista',n.source.kind==='url'?'Revisar el enlace o cambiar los datos.':'Editar los nombres y valores de la lista.',()=>connect(n))
 }
 const welcome=el('div',$('device'),'welcome')
 welcome.innerHTML=`<div class="startArt" aria-hidden="true">
 <svg viewBox="0 0 250 162" width="250" height="162" fill="none">
  <path d="M23 91C19 44 68 18 118 20c47 2 95 6 106 57 10 44-47 69-99 71-45 2-96-11-102-57Z" fill="#EDE9FF"/>
  <path d="M10 101C5 73 54 43 111 43s129 6 129 35c0 23-27 36-53 45" stroke="#BCAFF9" stroke-dasharray="4 6" stroke-width="1.5"/>
  <g transform="rotate(-10 122 85)"><rect x="61" y="25" width="120" height="116" rx="17" fill="#C3B5FA"/>
  <rect x="61" y="20" width="120" height="116" rx="17" fill="white" stroke="#654AE5" stroke-width="2.6"/>
  <path d="M61 43h120" stroke="#654AE5" stroke-width="2.4"/>
  <circle cx="75" cy="32" r="3" fill="#FF8975"/><circle cx="86" cy="32" r="3" fill="#FFCB5C"/><circle cx="97" cy="32" r="3" fill="#2AC698"/>
  <rect x="74" y="55" width="94" height="42" rx="8" fill="#E3DDFF"/>
  <circle cx="149" cy="68" r="7" fill="#FFAA53"/>
  <path d="M75 91l21-24a4 4 0 016 0l15 17 12-10a4 4 0 015 0l30 22H83q-7 0-8-5" fill="#8C78F5"/>
  <path d="M77 109h48m-48 11h69" stroke="#CEC8E8" stroke-width="5" stroke-linecap="round"/></g>
  <g transform="rotate(12 186 78)"><rect x="160" y="44" width="53" height="82" rx="12" fill="#4835B8"/>
  <rect x="160" y="39" width="53" height="82" rx="12" fill="#694EE8"/><path d="M181 47h11m-11 65h11" stroke="white" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M175 76l8 8 15-16" stroke="#95FFDB" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
  <path d="m30 28 3.5 10L44 41l-10.5 3.5L30 55l-3.5-10.5L16 41l10.5-3z" fill="#19B890"/>
  <path d="M184 10v15m-7-7h14M40 115v11m-5-5h10" stroke="#5641CE" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="218" cy="28" r="4" fill="#FF9566"/><path d="m143 103 12 42 7-14 14 11 6-7-14-11 14-6z" fill="#242348" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
 </svg></div>
 <h2>¿Qué quieres crear?</h2><p>Elige cómo empezar. Después puedes cambiar todo lo que quieras.</p>`
 const firstTitle=welcome.querySelector('h2')
 button(welcome,'plus','Añadir una pieza',firstBlock,'primary startAdd')
 button(welcome,'rows-3','Conectar mis datos',()=>connect(),'border startData')
 button(welcome,'sparkles','Probar con una heladería',()=>putList(ListEditor.example()),'openImport').id='welcomeExample'
 function helpBlank(){
  welcome.hidden=!!page().items.length||view==='live'
  firstTitle.textContent=p.screens.length>1?'Tu nueva pantalla':'¿Qué quieres crear?'
 }
 function paint(){
  helpBlank()
  if(view==='code')return
  window.phone($('mount'),p,{screenId:page().id,design:view!=='live',selected:picked,select:id=>select(id,true),changePage:id=>{
   if(view!=='live')openScreen(id);else if(p.screens.some(s=>s.id===id))sid=id
  }})
  const b=$('context');b.replaceChildren()
  button(b,'app-window',p.name,()=>select(null,true));el('i',b,'',art('chevron-right'))
  button(b,glyph[page().icon],page().name,()=>select('page',true))
  if(item()){el('i',b,'',art('chevron-right'));button(b,'',kinds[item().type][0],()=>select(picked,true))}
  el('em',b,'','Toca una pieza para cambiarla')
 }
 function resize(){
  if(!p||view==='code')return
  const st=$('stage'),d=$('device'),mobile=small(),live=mobile&&view==='live',gap=live?0:mobile?20:view==='live'?16:44
  const availW=Math.max(1,st.clientWidth-gap),availH=Math.max(1,st.clientHeight-gap)
  const frame=device==='web'||live?0:mobile?8:14
  let w=live?availW:device==='web'?Math.max(1060,availW):device==='tablet'?768:390
  let h=live?availH:device==='web'?Math.max(720,availH):device==='tablet'?1024:Math.max(430,Math.min(844,availH-frame))
  if(!live&&device==='phone'&&mobile&&view!=='split'){w=Math.min(414,Math.max(270,availW-frame));h=Math.max(310,Math.min(availH-frame,844))}
  if(!live&&!page().items.length&&device==='web'){w=availW;h=Math.max(320,availH)}
  const scale=live?1:zoom||Math.min(1,availW/(w+frame),availH/(h+frame))
  const wrap=$('sizer');wrap.style.width=(w+frame)*scale+'px';wrap.style.height=(h+frame)*scale+'px'
  d.style.width=w+frame+'px';d.style.height=h+frame+'px';d.style.transform='scale('+scale+')';d.className=device
  $('scale').textContent=Math.round(scale*100)+'%';$('deviceLabel').textContent=w+' × '+h
  for(const key of ['phone','tablet','web'])$(key).classList.toggle('on',key===device)
 }
 function openScreen(id){if(!applyDraft())return;sid=id;picked=null;lastField=null;closePanel();refresh()}
 function select(id,show=false){$('props').scrollTop=0;picked=id;lastField=null;properties();paint();if(tab==='layers')library();if(show)panel('right')}
 function pages(){
  const list=$('pages');list.replaceChildren()
  for(const s of p.screens){
   let btn=button(list,glyph[s.icon],s.name,()=>{if(sid===s.id&&view==='design'){select('page',true)}else openScreen(s.id)},'page'+(s.id===sid?' on':''))
   btn.ondblclick=()=>select('page',true)
  }
 }
 function addPage(targetButton=null){
  if(p.screens.length>=40)return toast('Ya tienes 40 pantallas. Usa una de ellas.')
  if(!applyDraft())return
  dialog('Nueva pantalla');const box=el('div',dlg,'line'),name=el('input',box);name.placeholder='Nombre de la pantalla';name.setAttribute('aria-label','Nombre de la pantalla');name.maxLength=36
  const create=()=>{if(!name.value.trim())return name.focus()
   remember();const role=({__proto__:null,explorar:['explore','compass'],personas:['people','users'],guardados:['saved','bookmark'],perfil:['profile','user']})[name.value.trim().toLowerCase()]
   let s={id:role&&!p.screens.some(sc=>sc.id===role[0])?role[0]:uid(),name:name.value.trim(),icon:role?.[1]||'grid',items:[]};p.screens.push(s);if(targetButton?.type==='button'){targetButton.action='go';targetButton.target=s.id}sid=s.id;picked=null;view='design';dlg.close();closePanel();refresh();save();toast('Pantalla creada. Toca Añadir para poner tu primera pieza.')}
  button(box,'plus','Crear',create,'primary');name.onkeydown=e=>{if(e.key==='Enter')create()};name.focus()
 }
 function library(){
  const lib=$('library');lib.replaceChildren()
  $('insertTab').classList.toggle('on',tab==='insert');$('layerTab').classList.toggle('on',tab==='layers')
  if(tab==='layers'){
   button(lib,glyph[page().icon],page().name,()=>select('page',true),'layer'+(picked==='page'?' on':''))
   for(const n of page().items){
    const [name,i]=kinds[n.type],b=button(lib,i,n.type==='post'?p.posts.find(m=>m.id===n.postId).name:n.text||name,()=>{select(n.id,true);scrollToItem(n.id)},'layer'+(n.id===picked?' on':''))
    b.insertAdjacentHTML('afterbegin',art('grip-vertical'));draggable(b,{id:n.id});
   }
   if(!page().items.length)el('p',lib,'muted','Todavía no hay piezas. Toca Añadir para empezar.')
   return
  }
  const dataBtn=button(lib,'rows-3','Conectar datos',dataMenu,'dataBtn')
  dataBtn.insertAdjacentHTML('beforeend',art('chevron-right'))
  let label=el('label',lib,'filter',art('search')),f=el('input',label);f.id='filter';f.placeholder='Buscar una pieza';f.setAttribute('aria-label','Buscar una pieza')
  const results=el('div',lib)
  function filter(){
   results.replaceChildren();const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
   for(const [title,keys] of [['Para empezar',Object.keys(kinds).slice(0,8)],['Listas y formularios',['dataList','entries']],['Comunidad',Object.keys(kinds).slice(9,-1)]]){
    const list=keys.filter(k=>clean(kinds[k][0]+' '+k+' '+title+(k==='image'?' imagen foto':k==='dataList'?' conectar datos tabla sqlite excel csv google enlace internet':'' )).includes(clean(f.value.trim())))
    const form=title==='Listas y formularios'&&clean('formulario preguntas guardar respuestas').includes(clean(f.value.trim()))
    if(!list.length&&!form)continue
    el('h4',results,'',title);let group=el('div',results,'blocks')
    if(form)button(group,'contact','Formulario',()=>addForm(),'','Añadir formulario')
    for(const type of list){
     let [name,i]=kinds[type];const b=button(group,i,name,()=>insert(type), '','Añadir '+name);draggable(b,{type})
    }
   }
   if(!results.childNodes.length)el('p',results,'muted','Sin coincidencias.')
  }
  f.oninput=filter;filter()
 }
 function draggable(b,data){
  if(data.id)b.dataset.dragId=data.id;else b.dataset.dragType=data.type;b.draggable=false
 }
 function scrollToItem(id){requestAnimationFrame(()=>requestAnimationFrame(()=>$('mount').querySelector('[data-testid="block-'+id+'"]')?.scrollIntoView({block:'nearest'})))}
 function addForm(){
  if(!applyDraft())return
  if(page().items.length>177)return toast('Para este formulario necesitas espacio para tres piezas.')
  const question={type:'input',id:uid(),text:'¿Qué te gustaría pedir?',placeholder:'Escribe aquí'}
  const submit={...base.button,type:'button',id:uid(),text:'Guardar respuesta',target:'',action:'record'}
  const list={type:'entries',id:uid(),text:'Mis respuestas'}
  remember();page().items.push(question,submit,list);picked=question.id
  closePanel();refresh();save();scrollToItem(question.id)
  toast('Toca la pregunta para cambiarla. Las respuestas se guardan en este equipo.')
 }
 function insert(type,before){
  if(!applyDraft())return
  if(type==='dataList')return connect(null,before)
  if(page().items.length>=180)return toast('Esta pantalla tiene demasiados elementos.')
  remember();const n={type,id:uid(),...base[type]}
  if(type==='post'){
   n.postId=uid();p.posts.push({id:n.postId,name:p.profile.name,text:'Escribe tu publicación.',avatar:p.profile.avatar,image:'',time:'Ahora',location:'',likes:0})
  }
  const arr=page().items
  const i=before==='end'?arr.length:before?arr.findIndex(m=>m.id===before):item()?arr.indexOf(item())+1:arr.length
  arr.splice(i,0,n);picked=n.id
  if(view==='code')view='split'
  closePanel();$('props').scrollTop=0;refresh();save();scrollToItem(n.id);if(small())panel('right')
 }
 function move(id,to){
  const arr=page().items,i=arr.findIndex(n=>n.id===id)
  if(i<0||i===to||to<0||to>=arr.length)return
  remember();arr.splice(to,0,arr.splice(i,1)[0]);picked=id;refresh();save();scrollToItem(id)
 }
 function remove(){
  const n=item();if(!n)return
  remember();page().items.splice(page().items.indexOf(n),1)
  if(n.type==='post'&&!p.screens.some(s=>s.items.some(t=>t.postId===n.postId)))p.posts=p.posts.filter(m=>m.id!==n.postId)
  trimImages();picked=null;closePanel();refresh();save();toast('Pieza eliminada. Puedes deshacer el cambio.')
 }
 function duplicate(){
  const n=item();if(!n)return
  if(page().items.length>=180)return toast('La pantalla está llena.')
  const next={...clone(n),id:uid()}
  if(n.type==='dataList'&&new Blob([JSON.stringify(p),JSON.stringify(next)]).size>=32*1024*1024)return toast('Ya no hay espacio para otra copia.')
  remember()
  if(n.type==='post'){next.postId=uid();p.posts.push({...p.posts.find(m=>m.id===n.postId),id:next.postId})}
  page().items.splice(page().items.indexOf(n)+1,0,next);picked=next.id;refresh();save();scrollToItem(next.id)
 }
 function update(){
  buttons();pages();paint();save();if(tab==='layers')library();if(!dirty&&view==='split')code()
 }
 function field(form,title,obj,key,opts={}){
  let label=el('label',form,'field',txt(title))
  let area=opts.color?el('span',label,'color'):label
  let f=el(opts.values?'select':opts.long?'textarea':'input',area)
  f.setAttribute('aria-label',title)
  if(opts.values)for(const [key,label] of Object.entries(opts.values))f.add(new Option(label,key))
  else if(opts.long)f.rows=4
  else f.type=opts.color?'color':opts.number?'number':'text'
  if(opts.number){f.min=opts.min??0;f.max=opts.max??900}
  if(!opts.values)f.maxLength=opts.limit||2000
  f.value=obj[key]??opts.default??''
  if(opts.placeholder)f.placeholder=opts.placeholder
  if(opts.color)area.style.setProperty('--sample',f.value)
  let hex=opts.color?el('span',area,'','Cambiar color'):null
  function change(){
   remember(f);obj[key]=opts.number?Math.min(+f.max,Math.max(+f.min,Number(f.value))):f.value
   if(hex){hex.title=f.value;area.style.setProperty('--sample',f.value)}
   if(opts.change)opts.change(f.value)
   update()
   if(opts.refresh)properties()
  }
  f[opts.values?'onchange':'oninput']=change
  f.onblur=()=>{lastField=null;if(opts.number)f.value=obj[key]??opts.default??''}
  if(opts.swatches){
   const row=el('div',form,'swatches')
   for(const [ci,c] of palette.entries()){
    const b=button(row,'','',()=>{f.value=c;change();properties()},f.value.toLowerCase()===c.toLowerCase()?'chosen':'','Usar '+['violeta','azul','verde','rosa','naranja','azul oscuro'][ci])
    b.style.setProperty('--swatch',c)
   }
  }
  return f
 }
 function photo(form,obj,key,title){
  el('h3',form,'',txt(title))
  const src=p.assets[obj[key]]
  if(src){let thumb=el('img',form,'thumb');thumb.src=src;thumb.alt=title}
  const row=el('div',form,'line')
  button(row,'image-plus',src?'Cambiar foto':'Subir foto',()=>{
   const at=p,upload=$('upload');upload.value=''
   upload.onchange=async()=>{
    const file=upload.files?.[0];if(!file)return
    try{
     const photo=await NFPhotos.optimize(file,key==='avatar'?'small':'balanced')
     if(at!==p||!([item(),p.profile,...p.posts].includes(obj)))return toast('Vuelve a elegir la pieza.')
     if(Object.values(p.assets).reduce((t,v)=>t+v.length,photo.src.length)>28*1024*1024)return toast('Falta espacio. Elimina las fotos que ya no uses.')
     remember();let name=uid();p.assets={...p.assets,[name]:photo.src};obj[key]=name;trimImages();update();properties()
     toast('Foto optimizada · '+NFPhotos.formatBytes(photo.bytes))
    }catch(e){toast(e.message)}
   };upload.click()
  },'border flex',title+' · '+(src?'Cambiar foto':'Subir foto'))
  if(src)button(row,'trash-2','',()=>{remember();obj[key]='';trimImages();properties();update()},'ic red','Quitar '+title)
 }
 function trimImages(){
  const used=new Set([p.profile.avatar,...p.posts.flatMap(post=>[post.image,post.avatar]),...p.screens.flatMap(s=>s.items.map(n=>n.image))])
  p.assets=Object.fromEntries(Object.entries(p.assets).filter(([k])=>used.has(k)))
 }
 function properties(){
  if(picked==='profileEditor')return profileEditor()
  let r=$('props'),n=item(),sc=page(),pageEdit=picked==='page';r.replaceChildren()
  let h=el('div',r,'line heading',art('pencil')+'<span class="flex">'+(n?'Editar pieza':pageEdit?'Editar pantalla':'Tu proyecto')+'</span>')
  button(h,'check','Listo',closePanel,'primary onlymobile done')
  const section=title=>{let b=el('section',r);if(title)el('h3',b,'',txt(title));return b}
  const [name,i]=n?kinds[n.type]:pageEdit?['Pantalla',glyph[sc.icon]]:['Aplicación','app-window']
  const head=section()
  if(n||pageEdit)el('div',head,'selected','<span class="tile">'+art(i)+'</span><div class="flex"><h2 class="cut">'+txt(name)+'</h2><span class="muted">'+txt(n?sc.name:p.name)+'</span></div>')
  if(pageEdit){
   field(head,'Título de la pantalla',sc,'name',{limit:36})
   field(head,'Icono de navegación',sc,'icon',{values:icons})
   let idx=p.screens.indexOf(sc),row=el('div',head,'line')
   for(const d of [-1,1])button(row,d===1?'arrow-right':'arrow-left','',()=>{remember();p.screens.splice(idx+d,0,p.screens.splice(idx,1)[0]);refresh();save()},'ic',d===1?'Mover a la derecha':'Mover a la izquierda').disabled=!p.screens[idx+d]
   button(row,'trash-2','Eliminar',()=>{
    if(p.screens.length<=1)return
    dialog('Eliminar pantalla');el('p',dlg,'','Se quitará «'+txt(sc.name)+'» y su contenido. Puedes deshacerlo.')
    button(dlg,'trash-2','Eliminar pantalla',()=>{remember();p.screens.splice(idx,1);sid=p.screens[0].id;picked=null
     for(const page of p.screens)for(const el of page.items)if(el.action==='go'&&el.target===sc.id)el.target=sid
     dlg.close();closePanel();refresh();save()},'border red')
   },'red border').disabled=p.screens.length<=1
   button(head,'plus','Nueva pantalla',addPage,'border')
  }
  if(!n||n.type==='socialHeader'){
   if(!pageEdit)field(head,'Nombre del proyecto',p,'name',{limit:60})
   const style=section('Apariencia')
   field(style,'Color principal',p.theme,'accent',{color:true,swatches:true})
   const more=el('details',style,'tech');el('summary',more,'','Más colores')
   field(more,'Fondo',p.theme,'background',{color:true})
   field(more,'Texto',p.theme,'text',{color:true})
   if(!n){
    const pageOps=section()
    button(pageOps,'pencil','Cambiar pantalla',()=>select('page',true),'border')
    button(pageOps,'user-round','Editar perfil',()=>profileEditor(),'border')
    const hints=el('div',r,'tips')
    el('b',hints,'',art('circle-help')+'¿Cómo funciona?')
    for(const [idx,msg] of ['Añade una pieza o una lista.','Tócala para cambiarla.','Pulsa Probar para usar tu app.'].entries()){
     el('div',hints,'tipStep','<i>'+(idx+1)+'</i><span>'+msg+'</span>')
    }
   }
  }
  if(!n)return
  if(n.type==='dataList'){
   const a=section('Mi lista')
   el('p',a,'muted',n.source.kind==='url'?'Esta lista lee un enlace de Internet.':'Datos en tu proyecto · '+n.source.rows.length+' filas')
   button(a,'rows-3','Editar datos',()=>connect(n),'primary')
   button(a,'play','Probar la lista',()=>mode('live'),'border')
  }
  const b=section(n.type==='dataList'?'Título de la lista':'Contenido')
  if('text' in n)field(b,n.type==='image'?'Descripción':'Texto',n,'text',{long:n.type==='text'})
  if(n.type==='input')field(b,'Ejemplo',n,'placeholder')
  if(n.type==='image'){
   photo(b,n,'image','Foto')
   field(b,'Ajuste',n,'fit',{values:{cover:'Rellenar',contain:'Encajar',stretch:'Estirar'}})
  }
  if(n.type==='post'){
   let post=p.posts.find(m=>m.id===n.postId)
   field(b,'Autor',post,'name',{limit:80});field(b,'Publicación',post,'text',{long:true})
   photo(b,post,'image','Foto de publicación')
   field(b,'Lugar',post,'location');field(b,'Antigüedad',post,'time')
   field(b,'Me gusta iniciales',post,'likes',{number:true,max:1e8})
   photo(b,post,'avatar','Foto del autor')
  }
  if(n.type==='profile'||n.type==='composer')profileFields(b)
  if(n.type==='stories'||n.type==='photoGrid'||n.type==='people'){
   el('p',b,'muted','Esta pieza usa las fotos y autores de tus publicaciones. Elige una para editarla.')
   for(const post of p.posts){
    const sc=p.screens.find(s=>s.items.some(i=>i.postId===post.id))
    if(sc)button(b,'image',post.name,()=>{sid=sc.id;const id=sc.items.find(i=>i.postId===post.id).id;pages();select(id,true);scrollToItem(id)},'border')
   }
  }
  if(n.type==='button'){
   let a=section('¿Qué hará este botón?')
   field(a,'Acción',n,'action',{values:{alert:'Mostrar un mensaje',go:'Ir a otra pantalla',url:'Abrir una página web',record:'Guardar respuestas',compose:'Nueva publicación',messages:'Notas locales',activity:'Actividad'},refresh:true,change:v=>n.target=v==='go'?p.screens.find(s=>s.id!==sid)?.id||sid:v==='url'?'https://':'¡Listo!'})
   if(n.action==='alert'||n.action==='url')field(a,n.action==='url'?'Dirección web':'Mensaje',n,'target')
   if(n.action==='go')field(a,'Destino',n,'target',{values:Object.fromEntries(p.screens.map(s=>[s.id,s.name]))})
   if(n.action==='go')button(a,'plus','Crear y enlazar pantalla',()=>addPage(n),'border')
   if(n.action==='record'){
    el('p',a,'muted','Guarda las respuestas de esta pantalla en el dispositivo.')
    if(!page().items.some(x=>['input','switch'].includes(x.type)))button(a,'plus','Añadir una pregunta',()=>insert('input',n.id),'border')
    else if(!page().items.some(x=>x.type==='entries'))button(a,'plus','Mostrar respuestas',()=>insert('entries'),'border')
   }
   field(a,'Color del botón',n,'color',{color:true,default:p.theme.accent})
   field(a,'Color del texto',n,'ink',{color:true,default:'#ffffff'})
  }
  if('size'in n)field(b,'Tamaño de letra',n,'size',{number:true,min:9,max:90})
  if(['text','title'].includes(n.type)){
   field(b,'Color',n,'color',{color:true,default:p.theme.text})
   field(b,'Alineación',n,'align',{values:{left:'Izquierda',center:'Centro',right:'Derecha'},default:'left'})
  }
  if('radius'in n)field(b,'Redondear esquinas',n,'radius',{number:true,max:150})
  if('height'in n)field(b,'Altura',n,'height',{number:true,min:1})
  if(b.children.length===1)b.remove()
  const ops=el('div',r,'ops'),idx=sc.items.indexOf(n)
  for(const delta of [-1,1])button(ops,delta<0?'arrow-up':'arrow-down',delta<0?'Subir':'Bajar',()=>move(n.id,idx+delta),'border').disabled=!sc.items[idx+delta]
  button(ops,'copy','Duplicar',duplicate,'border');button(ops,'trash-2','Eliminar',remove,'border red')
  if(['savedPosts','ownPosts','search','divider'].includes(n.type))el('p',head,'muted','Pulsa Probar para ver cómo funciona.')
 }
 function profileFields(parent){
  field(parent,'Nombre del perfil',p.profile,'name',{limit:80});field(parent,'Biografía',p.profile,'bio',{long:true,limit:500});photo(parent,p.profile,'avatar','Avatar')
 }
 function profileEditor(){
  picked='profileEditor'; const r=$('props');r.replaceChildren()
  let form=el('section',r);button(form,'arrow-left','Aplicación',()=>select(null,true),'border')
  profileFields(form)
 }
 function dialog(title){
  dlg.className='';dlg.replaceChildren();const h=el('div',dlg,'line dialogHead');el('h2',h,'',txt(title)).id='dialogTitle';button(h,'x','',()=>dlg.close(),'ic','Cerrar')
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
 }
 function option(icon,title,description,fn,trail='chevron-right'){
  const b=button(dlg,icon,'',fn,'option',title)
  b.innerHTML='<span class="tile">'+art(icon)+'</span><span class="flex"><b>'+txt(title)+'</b><small>'+txt(description)+'</small></span>'+art(trail);return b
 }
 function projectMenu(){
  if(!applyDraft())return
  dialog('Mis proyectos')
  el('p',dlg,'','Tus proyectos se guardan en este navegador. Descarga una copia para abrirlos en otro equipo.')
  for(const entry of projects.values())option('folder-closed',entry.name,entry.screens.length+(entry.screens.length===1?' pantalla':' pantallas'),()=>openProject(entry),entry===p?'check':'chevron-right')
  el('h3',dlg,'','Crear una aplicación')
  option('file-plus-2','Proyecto en blanco','Empieza con una pantalla vacía.',()=>{
   dialog('Nueva aplicación');const row=el('div',dlg,'line'),f=el('input',row);f.placeholder='Nombre de la aplicación';f.maxLength=60;f.setAttribute('aria-label',f.placeholder)
   const make=()=>{if(f.value.trim())openProject(blank(f.value.trim()));else f.focus()}
   button(row,'plus','Crear',make,'primary');f.onkeydown=e=>{if(e.key==='Enter')make()};f.focus()
  })
  option('upload','Importar proyecto','Abre una copia actual o anterior en ZIP o JSON.',()=>$('import').click())
  linkHelp()
 }
 function linkHelp(){const row=el('div',dlg,'links');button(row,'circle-help','Cómo empezar',guide,'border')}
 $('import').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return
  try{
   if(file.size>34*1024*1024)throw Error('Este proyecto es demasiado grande.')
   const app=check(/\.zip$/i.test(file.name)?Compiler.readZip(new Uint8Array(await file.arrayBuffer())):JSON.parse(await file.text()))
   app.id=uid();openProject(app);toast('Proyecto importado como copia.')
  }catch(err){dlg.close();toast(err instanceof SyntaxError?'El archivo no es un proyecto válido.':err.message)}
 }
 function download(name,data,mime='application/zip'){
  const url=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 function compile(){
  if(!applyDraft())return
  try{check(p,false)}catch(err){return toast(err.message)}
  flush();dialog('Descargar mi proyecto')
  const name=Compiler.name(p.name)
  el('p',dlg,'','Elige qué quieres hacer con <b>'+txt(p.name)+'</b>.')
  if(p.screens.some(s=>s.items.some(n=>n.type==='dataList')))el('p',dlg,'privacy','Incluye solo datos públicos. Las tablas locales se copian completas y los enlaces quedan visibles. Las filas añadidas al probar no se comparten.')
  const status=el('div',dlg);status.setAttribute('role','status')
  function pack(icon,title,desc,kind,fn,after){
   const b=option(icon,title,desc,async()=>{
    b.disabled=true;status.textContent='Preparando tu archivo…'
    try{
     const bytes=await fn()
     download(name+kind,bytes,kind.endsWith('json')?'application/json':kind.endsWith('html')?'text/html;charset=utf-8':'application/zip')
     status.innerHTML='<div class="tips">'+after+'</div>'
    }catch(e){status.textContent='No se pudo descargar. '+e.message}finally{b.disabled=false}
   },'download')
  }
  pack('globe','Abrir como página web','Un solo archivo que puedes abrir en el navegador.','.html',()=>Compiler.single(p),'Abre el archivo HTML en tu navegador. Los enlaces a datos necesitan Internet y permiso de la web de origen.')
  pack('save','Guardar una copia editable','Para seguir creando en visualNext desde otro equipo.','.visualnext.json',()=>JSON.stringify(Compiler.portable(p)),'Ve a Mis proyectos y toca Importar proyecto para abrir la copia.')
  pack('folder-closed','Web para publicar','Una carpeta comprimida para tu sitio web.','-web.zip',()=>Compiler.web(p),'Descomprime el archivo y abre index.html. Puedes subir el contenido de la carpeta a tu sitio web.')
  pack('smartphone','Proyecto para Android y iPhone','Archivos para preparar tu app en Expo. Requiere una compilación para instalarla.','-expo.zip',()=>Compiler.expo(p),'Abre el archivo README del proyecto para probarlo con Expo o generar una aplicación instalable.')
 }
 function guide(){
  dialog('Crea tu primera app')
  for(const [title,detail] of [['1. Añade una pieza','Toca Añadir y elige una foto, un texto o un botón. Puedes tocar cada pieza para cambiarla, moverla o quitarla.'],['2. Conecta una lista','Toca Datos o Conectar datos. Escribe los nombres o abre una tabla. Cuando veas el resultado, toca Poner en mi pantalla.'],['3. Prueba tu idea','Toca Probar y usa la app. Para seguir creando, toca Volver a editar. Si te equivocas al diseñar, pulsa Deshacer.'],['4. Llévatela','En Descargar puedes crear una página que se abre en el navegador o guardar una copia para seguir editando.']]){
   el('h3',dlg,'',title);el('p',dlg,'',detail)}
  button(dlg,'check','Entendido',()=>dlg.close(),'primary stretch')
 }
 function more(){
  dialog('Más opciones')
  option('folder-open','Mis proyectos','Crea otro proyecto o abre una copia.',projectMenu)
  option('circle-help','Cómo empezar','Aprende en cuatro pasos.',guide)
  if(small())option('download','Descargar','Abre tu web o guarda una copia.',compile)
  if(window.NexForgePWA?.canInstall)option('smartphone','Instalar visualNext','Pon el editor en tu pantalla de inicio.',async()=>{dlg.close();await NexForgePWA.install()})
  if(view==='design'){
   option('layers','Ordenar piezas','Arrastra una pieza o usa Subir y Bajar.',()=>{dlg.close();tab='layers';library();panel('left','onlylib')})
   option('code-xml','Vista avanzada','Opciones de código para desarrolladores.',()=>{
    dialog('Vista avanzada')
    for(const [key,name,ic,sub] of [['split','Diseño y código','columns-2','Mira los dos a la vez.'],['code','Ver código','code-xml','Archivos del proyecto a pantalla completa.']])option(ic,name,sub,()=>{dlg.close();mode(key)})
   })
  }else option('pencil','Volver al diseño','Continúa editando tu proyecto.',()=>{dlg.close();mode('design')})
  el('p',dlg,'muted','visualNext · Desarrollado por Edgar Morales')
 }
 const files=['project.json','App.js','src/Application.jsx','src/DataList.jsx','src/data.js','src/Social.jsx','src/Sheets.jsx','package.json','eas.json']
 const editorFiles=$('file')
 for(const f of files)editorFiles.add(new Option(f,f))
 editorFiles.onchange=()=>{if(!applyDraft()){editorFiles.value=activeFile;return}activeFile=editorFiles.value;code()}
 pad=CodePad.mount($('pad'),{
  onChange:()=>{if(activeFile!=='project.json')return;dirty=true;$('hint').textContent='Cambios pendientes · Aplica para actualizar el diseño';$('apply').disabled=false;buttons()},
  onCursor:(line,col)=>$('cursor').textContent='L '+line+' · C '+col
 })
 function code(){
  if(!p||!['split','code'].includes(view)||dirty)return
  editorFiles.value=activeFile
  const editable=activeFile==='project.json'
  const src=editable?JSON.stringify(Compiler.model(p),null,2):ExpoKit[activeFile]
  pad.set(src,'js');$('pad').querySelector('textarea').readOnly=!editable
  $('hint').textContent=editable?'Edita la estructura y pulsa Aplicar':'Código generado · editable en tu IDE'
  $('apply').hidden=!editable;$('apply').disabled=true;$('discard').hidden=true
 }
 function applyDraft(){
  if(!dirty)return true
  try{
   const m=JSON.parse(pad.get())
   const next=check({...m,assets:p.assets,id:p.id},false)
   remember();p=next;sid=page().id;picked=null;dirty=false;refresh();save();return true
  }catch(e){$('hint').textContent=e.message;$('discard').hidden=false;toast('Revisa el código o descarta los cambios.');return false}
 }
 ic('find','search','Buscar en el código',()=>pad.find())
 ic('copy','copy','Copiar código',async()=>{try{await navigator.clipboard.writeText(pad.get());toast('Código copiado.')}catch{pad.reveal(0,pad.get().length);toast('Código seleccionado para copiar.')}})
 const discard=button($('apply').parentElement,'rotate-ccw','',()=>{dirty=false;code();buttons()},'ic','Descartar cambios de código');discard.id='discard';discard.hidden=true
 bind('apply','check','Aplicar',()=>applyDraft()&&toast('Cambios aplicados.'),'primary')
 for(const [id,name,i] of [['design','Diseño','panels-top-left'],['split','Dividir','columns-2'],['code','Código','code-xml']]){
  button($('modes'),i,name,()=>mode(id)).dataset.id=id
 }
 for(const prefix of ['','quick']){
  bind(prefix?'quickUndo':'undo','undo-2','Deshacer',()=>travel(history,future))
  bind(prefix?'quickRedo':'redo','redo-2','Rehacer',()=>travel(future,history))
 }
 bind('compile','download','Descargar',compile,'primary')
 bind('more','ellipsis','Más',more)
 bind('newpage','plus','Nueva',()=>addPage(),'','Nueva pantalla')
 bind('doneLeft','check','Listo',closePanel,'onlymobile')
 button($('tabs'),'check','Listo',closePanel,'onlymobile endLibrary')
 bind('insertTab','plus','Añadir',()=>{tab='insert';library()})
 bind('layerTab','layers','Ordenar',()=>{tab='layers';library()})
 bind('guide','circle-help','Ayuda',guide)
 bind('projects','folder-open','Proyectos',projectMenu)
 $('shade').onclick=closePanel
 for(const [id,name,i] of [['phone','Móvil','smartphone'],['tablet','Tableta','tablet'],['web','Web','monitor']])bind(id,i,name,()=>{device=id;zoom=0;resize()})
 const scale=delta=>{zoom=Math.max(.24,Math.min(1.7,(zoom||parseFloat($('scale').textContent)/100)+delta));resize()}
 ic('smaller','minus','Alejar',()=>scale(-.1));ic('bigger','plus','Acercar',()=>scale(.1))
 ic('fit','scan','Ajustar al lienzo',()=>{zoom=0;resize()})
 $('scale').onclick=()=>{zoom=1;resize()}
 const mobile=$('mobile')
 function switchPanel(side,cl,which){
  if(site.dataset.panel===side&&(!cl||$('left').classList.contains(cl))&&(!which||tab===which)){closePanel();return}
  if(!applyDraft())return
  if(view!=='design')mode('design')
  if(which){tab=which;library()}
  panel(side,cl)
 }
 button(mobile,'plus','Añadir',()=>switchPanel('left','onlylib','insert'))
 button(mobile,'rows-3','Datos',dataMenu)
 button(mobile,'panels-top-left','Pantallas',()=>switchPanel('left','onlypages'))
 button(mobile,'pencil','Editar',()=>switchPanel('right'))
 button(mobile,'menu','Más',more)
 new ResizeObserver(resize).observe($('stage'))
 document.addEventListener('keydown',e=>{
  if(!p||dlg.open)return
  if(e.key==='Escape'){if(site.dataset.panel)closePanel();else if(view==='live')mode('design');else select(null);return}
  if(e.target.closest('input,textarea,select,[contenteditable=true]'))return
  if(view==='live')return
  if(e.key==='Delete'&&view==='design')remove()
  if(e.ctrlKey||e.metaKey){
   const k=e.key.toLowerCase();if(['s','z','y','d'].includes(k))e.preventDefault()
   if(k==='z'&&!e.shiftKey)travel(history,future)
   else if(k==='y'||k==='z'&&e.shiftKey)travel(future,history)
   if(k==='s'){if(applyDraft()){save();flush();toast(db?'Guardado local':'Descarga una copia para conservarla.')}}
   if(k==='d'&&view==='design')duplicate()
  }
 })
 // Both pointer and native drag gestures use the editor's real component bounds.
 const marker=el('div',site,'marker'),float=el('div',site,'floating')
 let gesture,dragY,scrollFrame,suppress=0
 function blocks(){return [...$('mount').querySelectorAll('[data-testid^="block-"]')]}
 function where(x,y){
  const box=$('mount').getBoundingClientRect()
  if(x<box.left||x>box.right||y<box.top||y>box.bottom){marker.hidden=true;dragY=null;return null}
  let idx=page().items.length,at=box.top+12
  const rows=blocks()
  for(let i=0;i<rows.length;i++){
   const rc=rows[i].getBoundingClientRect()
   if(y<=rc.top+rc.height/2){idx=i;at=rc.top;break}
   at=rc.bottom
  }
  marker.hidden=false
  Object.assign(marker.style,{top:Math.min(box.bottom-7,Math.max(box.top+7,at))+'px',left:box.left+8+'px',width:box.width-16+'px'})
  dragY=(y<box.top+40?-1:y>box.bottom-40?1:0)
  if(dragY&&!scrollFrame)autoScroll()
  return idx
 }
 function autoScroll(){
  if(!dragY||!drag){scrollFrame=null;return}
  const track=blocks()[0]?.parentElement?.parentElement
  if(track)track.scrollTop+=dragY*8
  scrollFrame=requestAnimationFrame(autoScroll)
 }
 function put(idx){
  if(idx===null||!drag||!applyDraft())return
  const arr=page().items
  if(drag.type)insert(drag.type,arr[idx]?.id||'end')
  else{const old=arr.findIndex(n=>n.id===drag.id);if(old>=0)move(drag.id,idx-(old<idx?1:0))}
 }
 function release(){
  clearTimeout(gesture?.timer);gesture=null;dragY=null;marker.hidden=true;float.hidden=true;drag=null;site.classList.remove('moving')
 }
 release()
 $('stage').ondragover=e=>{if(view!=='live'&&e.dataTransfer.types.includes('Files')){e.preventDefault();where(e.clientX,e.clientY)}}
 $('stage').ondrop=async e=>{
  e.preventDefault();const idx=where(e.clientX,e.clientY),file=e.dataTransfer.files[0];release()
  if(!file||view==='live'||idx===null||!applyDraft())return
  try{
   const original=page(),photo=await NFPhotos.optimize(file)
   if(page()!==original||view==='live'||dirty)return
   if(Object.values(p.assets).reduce((t,v)=>t+v.length,photo.src.length)>28*1024*1024)return toast('Falta espacio para la foto.')
   insert('image',original.items[idx]?.id||'end')
   if(item()?.type!=='image')return
   const name=uid();p.assets={...p.assets,[name]:photo.src};item().image=name;properties();update()
   toast('Imagen añadida · '+NFPhotos.formatBytes(photo.bytes))
  }catch(err){toast(err.message)}
 }
 document.addEventListener('dragend',release)
 document.addEventListener('click',e=>{if(Date.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}},true)
 site.addEventListener('pointerdown',e=>{
  if(view==='live'||!p||dlg.open||e.button!==0)return
  const row=e.target.closest('[data-testid^="block-"]'),pick=e.target.closest('[data-drag-type],[data-drag-id]')
  if(!row&&!pick)return
  
  const data=row?{id:row.dataset.testid.slice(6)}:pick.dataset.dragType?{type:pick.dataset.dragType}:{id:pick.dataset.dragId}
  const g=gesture={x:e.clientX,y:e.clientY,ptr:e.pointerId,data,active:false}
  if(e.pointerType!=='mouse')g.timer=setTimeout(()=>begin(g),240)
 },true)
 function begin(g){
  if(gesture!==g||g.active)return
  clearTimeout(g.timer);g.active=true;drag=g.data;site.classList.add('moving')
  try{site.setPointerCapture(g.ptr)}catch{}
  const k=drag.type||page().items.find(n=>n.id===drag.id)?.type
  float.textContent=kinds[k]?.[0]||'Mover';float.hidden=false
  float.style.left=g.x+'px';float.style.top=g.y+'px'
 }
 document.addEventListener('pointermove',e=>{
  const g=gesture;if(!g||e.pointerId!==g.ptr)return
  if(!g.active&&Math.hypot(g.x-e.clientX,g.y-e.clientY)>7){
   if(e.pointerType==='mouse'||Math.abs(g.x-e.clientX)>Math.abs(g.y-e.clientY))begin(g);else return release()
  }
  if(g.active){e.preventDefault();float.style.left=e.clientX+'px';float.style.top=e.clientY+'px';where(e.clientX,e.clientY)}
 },{capture:true,passive:false})
 document.addEventListener('pointerup',e=>{
  if(!gesture)return
  if(gesture.active){
   e.preventDefault();suppress=Date.now()+110
   const idx=where(e.clientX,e.clientY)
   const layer=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drag-id]')
   if(layer&&drag.id)move(drag.id,page().items.findIndex(n=>n.id===layer.dataset.dragId))
   else if(idx!==null){closePanel();put(idx)}
  }
  release()
 },true)
 document.addEventListener('pointercancel',()=>{if(gesture)release()},true)
 async function start(){
  site.inert=true
  try{
   let current;try{current=await openDB()}catch{}
   openProject(current||blank('Mi aplicación'))
  }catch(e){openProject(blank('Mi aplicación'));toast(e.message)}
  finally{site.inert=false}
 }
 start()
})()
