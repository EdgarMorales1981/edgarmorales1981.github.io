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
 const kinds={title:['Título','heading'],text:['Texto','type'],image:['Imagen','image'],button:['Botón','rectangle-horizontal'],input:['Campo','text-cursor-input'],switch:['Interruptor','toggle-left'],divider:['Línea','minus'],space:['Espacio','move-vertical'],entries:['Respuestas','rows-3'],socialHeader:['Cabecera','panel-top'],post:['Publicación','newspaper'],stories:['Historias','gallery-horizontal'],composer:['Publicar','pencil'],people:['Personas','users-round'],profile:['Perfil','user-round'],search:['Búsqueda','search'],photoGrid:['Galería','grid-2x2'],ownPosts:['Mis posts','rows-3'],savedPosts:['Guardados','bookmark']}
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
    if(n.type==='post')test(a.posts.some(m=>m.id===n.postId),'Falta la publicación asociada.')
    if(n.type==='button'){test(['alert','go','url','record','compose','messages','activity'].includes(n.action),'Acción desconocida.');if(n.action==='go')test(a.screens.some(sc=>sc.id===n.target),'Elige una pantalla de destino.');if(n.action==='url')test(/^https?:\/\/[^\s]+$/i.test(n.target),'Escribe un enlace que comience por https://.')}
   }
  }
  return a
 }
 const snapshot=()=>({data:JSON.stringify(Compiler.model(p)),assets:p.assets,sid,picked})
 function remember(key){
  if(!key||lastField!==key){history.push(snapshot());if(history.length>60)history.shift()}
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
  bind('project','',p.name,projectMenu,'','Mis proyectos').insertAdjacentHTML('beforeend',art('chevron-down'))
 }
 function closePanel(){site.removeAttribute('data-panel')}
 function panel(which,cl=''){if(small()){site.dataset.panel=which;$('left').className='panel '+cl}}
 function mode(v){
  if(!applyDraft())return
  if(v==='live'&&view!=='live'){try{check(p,false)}catch(e){toast(e.message);return}}
  view=v;closePanel();zoom=0;refresh()
 }
 function refresh(){
  site.dataset.mode=view
  for(const b of $('modes').children)b.classList.toggle('on',b.dataset.id===view)
  const live=view==='live'
  bind('play',live?'square':'play',live?'Editar':'Probar',()=>mode(live?'design':'live'))
  buttons();pages();library();properties();paint();code();requestAnimationFrame(resize)
 }
 function firstBlock(){
  dialog('Añadir componente')
  el('p',dlg,'','Elige una pieza y personalízala en Propiedades. También puedes arrastrarla desde Insertar.')
  const group=el('div',dlg,'blocks choices')
  for(const [type,[name,i]] of Object.entries(kinds))button(group,i,name,()=>{dlg.close();insert(type)})
 }
 const welcome=el('div',$('device'),'welcome')
 welcome.innerHTML='<div class="illustration" aria-hidden="true"><div class="orbit"></div><div class="shape1">'+art('type')+'</div><div class="shape2">'+art('image')+'</div><div class="shape3">'+art('mouse-pointer-2')+'</div><i></i></div><h2>Tu primera pantalla</h2><p>Arrastra un componente al lienzo o elige uno para empezar.</p>'
 const firstTitle=welcome.querySelector('h2')
 button(welcome,'plus','Añadir componente',firstBlock,'primary')
 button(welcome,'upload','Importar proyecto',()=>$('import').click(),'openImport')
 function helpBlank(){
  welcome.hidden=!!page().items.length||view==='live'
  firstTitle.textContent=p.screens.length>1?'Pantalla vacía':'Tu primera pantalla'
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
  el('em',b,'','Pulsa un elemento para editarlo')
 }
 function resize(){
  if(!p||view==='code')return
  const st=$('stage'),d=$('device'),mobile=small(),live=mobile&&view==='live',gap=live?0:mobile?20:view==='live'?16:44
  const availW=Math.max(1,st.clientWidth-gap),availH=Math.max(1,st.clientHeight-gap)
  const frame=device==='web'||live?0:mobile?8:14
  let w=live?availW:device==='web'?Math.max(1060,availW):device==='tablet'?768:390
  let h=live?availH:device==='web'?Math.max(720,availH):device==='tablet'?1024:Math.max(724,Math.min(844,availH-frame))
  if(!live&&device==='phone'&&mobile&&view!=='split'){w=Math.min(390,Math.max(300,availW-frame));h=Math.max(480,Math.min(availH-frame,844))}
  const scale=live?1:zoom||Math.min(1,availW/(w+frame),availH/(h+frame))
  const wrap=$('sizer');wrap.style.width=(w+frame)*scale+'px';wrap.style.height=(h+frame)*scale+'px'
  d.style.width=w+frame+'px';d.style.height=h+frame+'px';d.style.transform='scale('+scale+')';d.className=device
  $('scale').textContent=Math.round(scale*100)+'%';$('deviceLabel').textContent=w+' × '+h
  for(const key of ['phone','tablet','web'])$(key).classList.toggle('on',key===device)
 }
 function openScreen(id){if(!applyDraft())return;sid=id;picked=null;lastField=null;closePanel();refresh()}
 function select(id,show=false){picked=id;lastField=null;properties();paint();if(tab==='layers')library();if(show)panel('right')}
 function pages(){
  const list=$('pages');list.replaceChildren()
  for(const s of p.screens){
   let btn=button(list,glyph[s.icon],s.name,()=>{if(sid===s.id&&view==='design'){select('page',true)}else openScreen(s.id)},'page'+(s.id===sid?' on':''))
   btn.ondblclick=()=>select('page',true)
  }
 }
 function addPage(){
  if(!applyDraft())return
  dialog('Nueva pantalla');const box=el('div',dlg,'line'),name=el('input',box);name.placeholder='Nombre de la pantalla';name.setAttribute('aria-label','Nombre de la pantalla');name.maxLength=36
  const create=()=>{if(!name.value.trim())return name.focus()
   remember();const role=({explorar:['explore','compass'],personas:['people','users'],guardados:['saved','bookmark'],perfil:['profile','user']})[name.value.trim().toLowerCase()]
   let s={id:role&&!p.screens.some(sc=>sc.id===role[0])?role[0]:uid(),name:name.value.trim(),icon:role?.[1]||'grid',items:[]};p.screens.push(s);sid=s.id;picked=null;view='design';dlg.close();closePanel();refresh();save();toast('Pantalla creada. Añade componentes desde Insertar.')}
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
   if(!page().items.length)el('p',lib,'muted','Esta pantalla está vacía. Abre Insertar para empezar.')
   return
  }
  let label=el('label',lib,'filter',art('search')),f=el('input',label);f.id='filter';f.placeholder='Buscar componentes';f.setAttribute('aria-label','Buscar componentes')
  const results=el('div',lib)
  function filter(){
   results.replaceChildren();const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
   for(const [title,keys] of [['Básicos',Object.keys(kinds).slice(0,8)],['Datos',['entries']],['Comunidad',Object.keys(kinds).slice(9)]]){
    const list=keys.filter(k=>clean(kinds[k][0]+' '+k+' '+title+(k==='image'?' foto':'' )).includes(clean(f.value.trim())))
    if(!list.length)continue
    el('h4',results,'',title);let group=el('div',results,'blocks')
    for(const type of list){
     let [name,i]=kinds[type];const b=button(group,i,name,()=>insert(type), '','Insertar '+name);draggable(b,{type})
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
 function insert(type,before){
  if(!applyDraft())return
  if(page().items.length>=180)return toast('Esta pantalla tiene demasiados elementos.')
  remember();const n={type,id:uid(),...base[type]}
  if(type==='post'){
   n.postId=uid();p.posts.push({id:n.postId,name:p.profile.name,text:'Escribe tu publicación.',avatar:p.profile.avatar,image:'',time:'Ahora',location:'',likes:0})
  }
  const arr=page().items
  const i=before==='end'?arr.length:before?arr.findIndex(m=>m.id===before):item()?arr.indexOf(item())+1:arr.length
  arr.splice(i,0,n);picked=n.id
  if(view==='code')view='split'
  closePanel();refresh();save();scrollToItem(n.id);if(small())panel('right')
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
  trimImages();picked=null;closePanel();refresh();save();toast('Componente eliminado. Puedes deshacer el cambio.')
 }
 function duplicate(){
  const n=item();if(!n)return
  remember();const next={...n,id:uid()}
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
  let hex=opts.color?el('span',area,'',txt(f.value)):null
  function change(){
   remember(f);obj[key]=opts.number?Math.min(+f.max,Math.max(+f.min,Number(f.value))):f.value
   if(hex)hex.textContent=f.value
   if(opts.change)opts.change(f.value)
   update()
   if(opts.refresh)properties()
  }
  f[opts.values?'onchange':'oninput']=change
  f.onblur=()=>{lastField=null;if(opts.number)f.value=obj[key]??opts.default??''}
  if(opts.swatches){
   const row=el('div',form,'swatches')
   for(const c of palette){
    const b=button(row,'','',()=>{f.value=c;change();properties()},f.value.toLowerCase()===c.toLowerCase()?'chosen':'','Aplicar color '+c)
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
     if(at!==p||!([item(),p.profile,...p.posts].includes(obj)))return toast('Vuelve a elegir el componente.')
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
  let h=el('div',r,'line heading',art('sliders-horizontal')+'<span class="flex">Propiedades</span>')
  button(h,'x','',closePanel,'ic onlymobile','Cerrar propiedades')
  const section=title=>{let b=el('section',r);if(title)el('h3',b,'',txt(title));return b}
  const [name,i]=n?kinds[n.type]:pageEdit?['Pantalla',glyph[sc.icon]]:['Aplicación','app-window']
  const head=section()
  el('div',head,'selected','<span class="tile">'+art(i)+'</span><div class="flex"><h2 class="cut">'+txt(name)+'</h2><span class="muted">'+txt(n?sc.name:pageEdit?p.name:'React Native · Expo')+'</span></div>')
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
   if(!pageEdit)field(head,'Nombre de la app',p,'name',{limit:60})
   const style=section('Apariencia')
   field(style,'Color principal',p.theme,'accent',{color:true,swatches:true})
   field(style,'Fondo',p.theme,'background',{color:true})
   field(style,'Texto',p.theme,'text',{color:true})
   if(!n){
    const pageOps=section()
    button(pageOps,'pencil','Editar pantalla',()=>select('page',true),'border')
    button(pageOps,'user-round','Editar perfil',()=>profileEditor(),'border')
    el('div',r,'tips','<b>'+art('mouse-pointer-click')+'Edición directa</b>Toca un componente para editarlo. Arrastra para moverlo o usa las flechas en Propiedades. Pulsa Probar para interactuar.')
   }
  }
  if(!n)return
  const b=section('Contenido')
  if('text' in n)field(b,n.type==='image'?'Descripción':'Texto',n,'text',{long:n.type==='text'})
  if(n.type==='input')field(b,'Ejemplo',n,'placeholder')
  if(n.type==='image'){
   photo(b,n,'image','Imagen')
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
   el('p',b,'muted','Este componente usa las fotos y autores de las publicaciones. Selecciona una para editarla.')
   for(const post of p.posts){
    const sc=p.screens.find(s=>s.items.some(i=>i.postId===post.id))
    if(sc)button(b,'image',post.name,()=>{sid=sc.id;const id=sc.items.find(i=>i.postId===post.id).id;pages();select(id,true);scrollToItem(id)},'border')
   }
  }
  if(n.type==='button'){
   let a=section('Al tocar')
   field(a,'Acción',n,'action',{values:{alert:'Mostrar mensaje',go:'Ir a pantalla',url:'Abrir enlace',record:'Guardar formulario',compose:'Nueva publicación',messages:'Notas locales',activity:'Actividad'},refresh:true,change:v=>n.target=v==='go'?p.screens.find(s=>s.id!==sid)?.id||sid:v==='url'?'https://':'¡Listo!'})
   if(n.action==='alert'||n.action==='url')field(a,n.action==='url'?'Dirección web':'Mensaje',n,'target')
   if(n.action==='go')field(a,'Destino',n,'target',{values:Object.fromEntries(p.screens.map(s=>[s.id,s.name]))})
   if(n.action==='record')el('p',a,'muted','Guarda en el dispositivo los campos de esta pantalla. Añade Respuestas para leerlos.')
   field(a,'Color del botón',n,'color',{color:true,default:p.theme.accent})
   field(a,'Color del texto',n,'ink',{color:true,default:'#ffffff'})
  }
  if('size'in n)field(b,'Tamaño de letra',n,'size',{number:true,min:9,max:90})
  if(['text','title'].includes(n.type)){
   field(b,'Color',n,'color',{color:true,default:p.theme.text})
   field(b,'Alineación',n,'align',{values:{left:'Izquierda',center:'Centro',right:'Derecha'},default:'left'})
  }
  if('radius'in n)field(b,'Radio de las esquinas',n,'radius',{number:true,max:150})
  if('height'in n)field(b,'Altura',n,'height',{number:true,min:1})
  if(b.children.length===1)b.remove()
  const ops=el('div',head,'line ops'),idx=sc.items.indexOf(n)
  for(const delta of [-1,1])button(ops,delta<0?'arrow-up':'arrow-down','',()=>move(n.id,idx+delta),'ic',delta<0?'Subir componente':'Bajar componente').disabled=!sc.items[idx+delta]
  button(ops,'copy','',duplicate,'ic','Duplicar componente');button(ops,'trash-2','',remove,'ic red','Eliminar componente')
  if(['savedPosts','ownPosts','search','divider'].includes(n.type))el('p',head,'muted','Prueba su funcionamiento en la vista interactiva.')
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
  dlg.replaceChildren();const h=el('div',dlg,'line');el('h2',h,'',txt(title));button(h,'x','',()=>dlg.close(),'ic','Cerrar')
  if(!dlg.open)dlg.showModal()
 }
 function option(icon,title,description,fn,trail='chevron-right'){
  const b=button(dlg,icon,'',fn,'option',title)
  b.innerHTML='<span class="tile">'+art(icon)+'</span><span class="flex"><b>'+txt(title)+'</b><small>'+txt(description)+'</small></span>'+art(trail);return b
 }
 function projectMenu(){
  if(!applyDraft())return
  dialog('Mis proyectos')
  el('p',dlg,'','Los cambios se guardan en este navegador. Descarga el proyecto para usarlo en otro dispositivo.')
  for(const entry of projects.values())option('folder-closed',entry.name,entry.screens.length+' pantallas',()=>openProject(entry),entry===p?'check':'chevron-right')
  el('h3',dlg,'','Crear una aplicación')
  option('file-plus-2','Proyecto en blanco','Empieza con una pantalla vacía.',()=>{
   dialog('Nueva aplicación');const row=el('div',dlg,'line'),f=el('input',row);f.placeholder='Nombre de la aplicación';f.maxLength=60;f.setAttribute('aria-label',f.placeholder)
   const make=()=>{if(f.value.trim())openProject(blank(f.value.trim()));else f.focus()}
   button(row,'plus','Crear',make,'primary');f.onkeydown=e=>{if(e.key==='Enter')make()};f.focus()
  })
  option('upload','Importar proyecto','Abre un archivo de DraftWren en ZIP o JSON.',()=>$('import').click())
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
  flush();dialog('Compilar y exportar')
  const name=Compiler.name(p.name)
  el('p',dlg,'','Elige cómo quieres ejecutar <b>'+txt(p.name)+'</b>. Se incluyen tus pantallas, estilos, acciones e imágenes.')
  const status=el('div',dlg)
  function pack(icon,title,desc,kind,fn,after){
   const b=option(icon,title,desc,async()=>{
    b.disabled=true;status.textContent='Preparando el proyecto…'
    try{const bytes=await fn();download(name+kind,bytes,kind.endsWith('json')?'application/json':'application/zip');status.innerHTML='<div class="tips">'+after+'</div>'}
    catch(e){status.textContent=e.message}finally{b.disabled=false}
   },'download')
  }
  pack('smartphone','React Native + Expo','Proyecto completo para Android, iOS y web.','-expo.zip',()=>Compiler.expo(p),'Extrae el ZIP y abre la carpeta en tu IDE. Con Node 24 ejecuta <code>npm ci</code> y <code>npx expo start</code>. Escanea el QR con Expo Go. El README explica cómo crear el APK y firmar para iOS.')
  pack('globe','Web lista para abrir','HTML, JavaScript e imágenes en un ZIP.','-web.zip',()=>Compiler.web(p),'Descomprime y abre <code>index.html</code>. También puedes alojar estos archivos en un servidor web.')
  pack('file-json','Diseño editable','Copia de seguridad para importar en DraftWren.','.nexforge.json',()=>JSON.stringify(p),'Abre Mis proyectos → Importar proyecto para recuperar la aplicación.')
  el('p',dlg,'muted','El ZIP de Expo contiene el código fuente. La instalación independiente requiere una compilación para cada plataforma.')
 }
 function guide(){
  dialog('Crea tu primera aplicación')
  for(const [title,detail] of [['1. Diseña','Abre el nombre de la app para crear un proyecto o cargar un ZIP. Elige una pantalla, pulsa Insertar y añade un componente. En escritorio también puedes arrastrarlo.'],['2. Personaliza','Toca el texto, la foto o el botón en el lienzo. En Propiedades puedes escribir, cambiar los colores y elegir qué hará un botón. Usa Capas para ordenar los elementos.'],['3. Prueba','Pulsa ▶ para interactuar. Pulsa Editar para volver. Las fotos que subes en Diseño forman parte de la aplicación. Los datos de prueba se quedan en este dispositivo.'],['4. Compila','Elige el proyecto Expo o la web descargable. En Código puedes editar project.json y consultar el código de React Native. Para personalizar los archivos JSX, ábrelos en tu IDE.']]){
   el('h3',dlg,'',title);el('p',dlg,'',detail)}
  button(dlg,'check','Entendido',()=>dlg.close(),'primary stretch')
 }
 const files=['project.json','App.js','src/Application.jsx','src/Social.jsx','src/Sheets.jsx','package.json','eas.json']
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
 ic('undo','undo-2','Deshacer',()=>travel(history,future))
 ic('redo','redo-2','Rehacer',()=>travel(future,history))
 bind('compile','rocket','Compilar',compile,'primary')
 ic('newpage','plus','Añadir pantalla',addPage)
 bind('insertTab','layout-grid','Insertar',()=>{tab='insert';library()})
 bind('layerTab','layers','Capas',()=>{tab='layers';library()})
 bind('guide','circle-help','Guía rápida',guide)
 ic('projects','folder-open','Abrir proyectos',projectMenu)
 $('shade').onclick=closePanel
 for(const [id,name,i] of [['phone','Teléfono','smartphone'],['tablet','Tableta','tablet'],['web','Web','monitor']])ic(id,i,name,()=>{device=id;zoom=0;resize()})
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
 button(mobile,'panels-top-left','Pantallas',()=>switchPanel('left','onlypages'))
 button(mobile,'plus','Insertar',()=>switchPanel('left','onlylib','insert'),'on')
 button(mobile,'layers','Capas',()=>{if(site.dataset.panel==='left'&&tab==='insert'){tab='layers';library()}else switchPanel('left','onlylib','layers')})
 button(mobile,'sliders-horizontal','Editar',()=>switchPanel('right'))
 button(mobile,'code-xml','Código',()=>{
  if(view!=='design')return mode('design')
  dialog('Vista de trabajo')
  for(const [key,name,ic,sub] of [['split','Dividir','columns-2','Diseño y código juntos.'],['code','Código','code-xml','Archivos del proyecto a pantalla completa.']])option(ic,name,sub,()=>{dlg.close();mode(key)})
 })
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
