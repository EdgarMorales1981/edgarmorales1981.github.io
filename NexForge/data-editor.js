'use strict'
;(()=>{
 const names = {title:'Nombre o título',detail:'Texto de abajo',extra:'Dato a la derecha',image:'Foto (enlace)'}
 const okColumn = c=>typeof c==='string'&&c.trim()&&c.length<=120&&!(c in Object.prototype)&&c!=='prototype'
 const keys = Object.keys(names)
 const example = ()=>({
  type:'dataList',text:'Helados Luna',searchable:true,allowAdd:true,
  fields:{title:'Sabor',detail:'Descripción',extra:'Precio',image:''},
  source:{kind:'local',columns:['Sabor','Descripción','Precio'],rows:[
   {Sabor:'Fresa',Descripción:'Con fresas frescas',Precio:'$2'},
   {Sabor:'Chocolate',Descripción:'Con trocitos de cacao',Precio:'$3'},
   {Sabor:'Mango',Descripción:'Con un toque de limón',Precio:'$2'}
  ]}
 })
 function validate(item){
  const {source:s,fields:f}=item
  const check=(ok,msg='Hay un problema con la lista. Revisa los datos.')=>{if(!ok)throw Error(msg)}
  check(s&&['local','url'].includes(s.kind)&&Array.isArray(s.columns)&&s.columns.length&&s.columns.length<=50)
  if(s.kind==='url'){
   Data.validateURL(s.url)
   check(typeof s.path==='string'&&s.path.length<=320)
  }
  check(s.columns.every(okColumn)&&new Set(s.columns).size===s.columns.length)
  check(f&&f.title&&keys.every(k=>f[k]===''||s.columns.includes(f[k])),'Elige qué mostrar como nombre.')
  check(!f.image||![f.title,f.detail,f.extra].includes(f.image),'Elige otra columna para la foto o selecciona No mostrar.')
  check(typeof item.searchable==='boolean'&&typeof item.allowAdd==='boolean')
  check(Array.isArray(s.rows)&&s.rows.length<=500)
  for(const r of s.rows)check(r&&typeof r==='object'&&!Array.isArray(r)&&Object.entries(r).every(([k,v])=>s.columns.includes(k)&&typeof v==='string'&&v.length<=4000))
  check(JSON.stringify(s.rows).length<3*1024*1024,'La lista es muy grande. Elige menos filas.')
 }
 function open(ui,original,save,quick=''){
  const {dlg,dialog,option,el,button,art,txt,download}=ui
  let draft=original?structuredClone(original):null, token=0, conn=null, sqlite=null, disposed=false
  const begin=title=>{
   token++
   conn?.abort(); conn=null
   dialog(title)
   dlg.className='dataDialog'
   dlg.scrollTop=0
  }
  const cleanup=()=>{disposed=true;token++;conn?.abort();sqlite?.close()}
  dlg.addEventListener('close',cleanup,{once:true})
  const info=(message,parent=dlg,cl='')=>el('p',parent,cl,txt(message))
  const error=(target,e)=>{
   target.textContent=e.message||'No pudimos abrir la lista. Inténtalo otra vez.'
   target.hidden=false
   target.scrollIntoView({block:'nearest'})
  }
  function alertBox(box=dlg){
   const out=el('div',box,'dataError');out.setAttribute('role','alert');out.hidden=true;return out
  }
  function input(parent,name,value='',placeholder='',limit=120){
   const label=el('label',parent,'field',txt(name)),f=el('input',label)
   f.value=value;f.maxLength=limit;f.placeholder=placeholder;f.autocomplete='off'
   return f
  }
  function select(parent,name,values,selected,change,optional=false){
   const l=el('label',parent,'field',txt(name)),sel=el('select',l)
   if(optional)sel.add(new Option('No mostrar',''))
   for(const col of values)sel.add(new Option(col,col))
   sel.value=selected;sel.onchange=()=>change(sel.value)
   return sel
  }
  function toggle(parent,name,checked,fn){
   const l=el('label',parent,'tick'),f=el('input',l);f.type='checkbox';f.checked=checked
   f.onchange=()=>fn(f.checked);el('span',l,'',txt(name))
  }
  function actions(back,label,next,icon='check',backText='Atrás'){
   const div=el('div',dlg,'dataActions')
   if(back)button(div,'arrow-left',backText,back,'border')
   return button(div,icon,label,next,'primary flex')
  }
  function pick(){
   sqlite?.close();sqlite=null
   begin('Conectar datos')
   info('¿De dónde quieres sacar la lista?')
   option('pencil','Escribir mi lista','Escribe nombres, precios o lo que quieras.',()=>{draft=null;write()})
   option('link-2','Pegar un enlace','Lee una hoja pública de Google o una lista de Internet.',()=>link())
   option('upload','Abrir un archivo','Elige una tabla de tu equipo. CSV, JSON o SQLite.',()=>fromFile())
   option('copy','Pegar una tabla','Copia las casillas de una hoja y pégalas aquí.',paste)
   option('sparkles','Usar un ejemplo','Prueba con los sabores de una heladería.',()=>{draft=example();review(pick)})
   button(dlg,'rows-3','Conectar una base de datos',database,'border stretch moreData')
  }
  function database(){
   begin('Mi base de datos')
   option('folder-open','Abrir un archivo SQLite','Elige una tabla para copiar sus datos a tu proyecto.',()=>fromFile(true))
   option('link-2','Usar un enlace de mi base','Lee los datos de PostgreSQL, MongoDB o SQLite a través de un enlace público.',()=>link('',database))
   const more=el('details',dlg,'tech')
   el('summary',more,'','¿Quién me da ese enlace?')
   info('Pídeselo a quien administra la base. Si no tiene uno, puedes darle este conector. Debe instalarlo en un servidor y elegir qué datos se pueden ver públicamente.',more)
   button(more,'download','Descargar el conector',()=>download('visualNext-conector.zip',Compiler.bridge()),'border stretch')
   button(dlg,'arrow-left','Volver a las opciones',pick,'border stretch moreData')
  }
  function make(result,url='',name='Mi lista'){
   const {columns,rows,path=''}=result
   const old=draft
   const keep=old&&Object.values(old.fields).every(k=>!k||columns.includes(k))
   draft={type:'dataList',text:old?.text||name,searchable:old?.searchable??true,allowAdd:!url&&(old?.allowAdd??false),
    source:{kind:url?'url':'local',...(url?{url,path}:{}),columns,rows},fields:keep?{...old.fields}:Data.suggestFields(columns)}
   validate(draft)
  }
  function link(start='',back=pick){
   begin('Pegar un enlace')
   info('Copia el enlace de una hoja pública de Google o de una lista en Internet. Se leerá cada vez que abras tu app.')
   const f=input(dlg,'Enlace público',start,'https://…',4096)
   f.type='url';f.inputMode='url';f.autocapitalize='none';f.spellcheck=false
   info('Usa solo datos que todos puedan ver. Nunca pegues claves ni contraseñas.',dlg,'privacy')
   if(location.protocol==='https:')button(dlg,'sparkles','Usar un enlace de ejemplo',()=>{
    if(!btn.disabled){f.value=new URL('helados.json',document.baseURI).href;btn.click()}
   },'border stretch')
   const details=el('details',dlg,'tech')
   el('summary',details,'','¿Qué enlaces sirven?')
   info('Una hoja de Google con permiso de lectura pública, un archivo CSV o una dirección que devuelva una lista en JSON. La web de origen debe permitir que otras páginas lean la lista.',details)
   const err=alertBox()
   const btn=actions(back,'Probar conexión',async()=>{
    err.hidden=true
    const run=token
    try{
     const url=Data.validateURL(f.value)
     f.disabled=btn.disabled=true;btn.querySelector('span').textContent='Leyendo la lista…'
     conn=new AbortController()
     const read=path=>Data.loadData(url,path,conn.signal)
     const result=await read(draft?.source?.url===url?draft.source.path:'')
     if(run!==token||disposed)return
     make(result,url)
     review(()=>link(url,back),result.paths,async(path,signal)=>Data.loadData(url,path,signal))
    }catch(e){if(run===token)error(err,e)}
    finally{btn.disabled=f.disabled=false;btn.querySelector('span').textContent='Probar conexión'}
   },'refresh-cw')
   f.onkeydown=e=>{if(e.key==='Enter')btn.click()}
  }
  function paste(){
   begin('Pegar una tabla')
   info('Copia la primera fila con los nombres de las columnas y debajo los datos. También puedes pegar una lista en formato JSON.')
   const a=el('textarea',dlg,'pasteArea');a.setAttribute('aria-label','Pega aquí tu tabla');a.rows=6
   a.placeholder='Nombre     Precio\nManzana    $2\nPera       $1'
   const err=alertBox()
   actions(pick,'Ver mi lista',()=>{
    try{const read=path=>Data.readData(a.value,path), result=read();make(result);review(paste,result.paths,read)}
    catch(e){error(err,e)}
   },'eye')
  }
  function fromFile(dbOnly=false){
   begin(dbOnly?'Abrir SQLite':'Abrir un archivo')
   info('Se copiará la tabla a tu proyecto. El archivo original queda intacto.')
   info(dbOnly?'Elige un archivo SQLite de hasta 20 MB.':'Puedes abrir archivos CSV o JSON de hasta 2 MB y SQLite de hasta 20 MB. Si usas Excel, guarda la hoja como CSV.')
   const f=el('input',dlg);f.type='file';f.accept=(dbOnly?'':'.csv,.tsv,.json,')+'.db,.sqlite,.sqlite3,.db3';f.hidden=true
   const err=alertBox(), b=actions(dbOnly?database:pick,'Elegir archivo',()=>f.click(),'folder-open')
   f.onchange=async()=>{
    const file=f.files[0],run=token;if(!file)return
    f.value='';b.disabled=true;err.hidden=true
    try{
     const name=file.name.replace(/\.[^./]+$/,'').slice(0,70)||'Mi lista'
     if(dbOnly||/\.(db3?|sqlite3?)$/i.test(file.name)){
      if(file.size>20*1024*1024)throw Error('Elige un archivo de hasta 20 MB.')
      const db=await window.openSQLite(await file.arrayBuffer())
      if(token!==run||disposed){db.close();return}
      sqlite=db;chooseTable(dbOnly)
     }else{
      if(file.size>2*1024*1024)throw Error('Elige un archivo de hasta 2 MB.')
      const text=await file.text()
      if(token!==run||disposed)return
      const read=path=>Data.readData(text,path), result=read()
      make(result,'',name)
      review(()=>fromFile(false),result.paths,read)
     }
    }catch(e){if(token===run)error(err,e)}finally{b.disabled=false}
   }
  }
  function chooseTable(dbOnly){
   begin('Elige una tabla')
   info('Se copiarán hasta 500 filas. Usa solo datos que quieras incluir en tu app.')
   const sel=select(dlg,'Tabla',sqlite.tables,sqlite.tables[0],()=>{})
   const err=alertBox(),b=actions(()=>{sqlite.close();sqlite=null;fromFile(dbOnly)},'Ver mi lista',async()=>{
    const run=token
    b.disabled=sel.disabled=true
    try{
     const result=await sqlite.readTable(sel.value)
     if(run!==token||disposed)return
     if(!result.rows.length)throw Error('Esta tabla está vacía. Elige otra.')
     make(result,'',sel.value)
     review(()=>chooseTable(dbOnly))
    }catch(e){if(run===token)error(err,e)}
    finally{b.disabled=sel.disabled=false}
   },'eye')
  }
  function write(){
   const creating=!draft
   if(!draft){
    draft=example();draft.text='Mi lista';draft.fields={title:'Nombre',detail:'Descripción',extra:'Precio',image:''}
    draft.source={kind:'local',columns:['Nombre','Descripción','Precio'],rows:[]}
   }
   const {source:s}=draft
   const columns=s.columns, rows=s.rows, count=columns.length
   begin(creating?'Escribir mi lista':'Editar los datos')
   const title=input(dlg,'Nombre de la lista',draft.text,'Mis frutas')
   title.oninput=()=>draft.text=title.value
   info('Escribe un nombre. Las otras casillas son opcionales.')
   const frame=el('div',dlg,'gridFrame'),table=el('table',frame,'sheet')
   const short=matchMedia('(max-width:560px)').matches && count<=4
   if(short)table.classList.add('stacked')
   let headings
   if(short){
    headings=el('details',dlg,'tech')
    el('summary',headings,'','Cambiar los nombres de los campos')
    dlg.insertBefore(headings,frame)
   }
   const head=table.createTHead().insertRow()
   const labels=columns.map((col,i)=>{
    const cell=el('th',head),f=el('input',cell);f.value=col;f.maxLength=120
    f.setAttribute('aria-label','Nombre de la columna '+(i+1));return f
   })
   el('th',head)
   if(short){
    const labelsTable=el('table',headings,'sheet stacked')
    labelsTable.append(table.tHead)
   }
   const body=table.createTBody()
   const line=row=>{
    const tr=body.insertRow()
    columns.forEach((col,i)=>{
     const td=tr.insertCell()
     if(short)el('span',td,'cellName',txt(col))
     const f=el('input',td)
     f.value=row[col]||'';f.maxLength=4000;f.placeholder=creating?['Ej. Fresa','Dulce','$2'][i]||'…':'…'
    })
    button(tr.insertCell(),'trash-2','',()=>{tr.remove();if(!body.rows.length)line({});renum()},'ic red','Quitar fila')
   }
   function renum(){
    ;[...body.rows].forEach((r,i)=>{
     r.querySelectorAll('input').forEach((f,j)=>{
      const label=labels[j].value||'Dato';f.setAttribute('aria-label',label+' de la fila '+(i+1))
      if(short)f.previousElementSibling.textContent=label
     })
     r.querySelector('button').setAttribute('aria-label','Quitar fila '+(i+1))
    })
   }
   labels.forEach(f=>f.onchange=renum)
   if(!rows.length){line({});if(!short)line({})}else rows.forEach(line)
   renum()
   const err=alertBox()
   button(dlg,'plus','Añadir fila',()=>{
    if(body.rows.length>=500)return error(err,Error('La lista ya tiene 500 filas.'))
    line({});renum();body.lastElementChild.querySelector('input').focus()
   },'border stretch moreData')
   if(!short)info('Puedes cambiar los nombres de arriba. Si solo quieres una columna, deja las demás vacías.',dlg,'muted')
   actions(creating?pick:()=>review(pick),'Ver mi lista',()=>{
    try{
     const cols=labels.map(f=>f.value.trim())
     if(!cols.every(okColumn)||new Set(cols).size!==count){if(headings)headings.open=true;throw Error('Pon un nombre diferente en cada campo de arriba.')}
     const lines=[...body.rows].map(r=>Object.fromEntries([...r.querySelectorAll('input')].map((f,i)=>[cols[i],f.value.trim()]))).filter(r=>Object.values(r).some(Boolean))
     if(!lines.length)throw Error('Escribe al menos un nombre para empezar.')
     if(lines.some(r=>!r[cols[columns.indexOf(draft.fields.title)]]))throw Error('Falta un nombre en una de las filas.')
     const fields=Object.fromEntries(keys.map(k=>[k,cols[columns.indexOf(draft.fields[k])]||'']))
     if(creating)for(const k of ['detail','extra'])if(lines.every(r=>!r[fields[k]]))fields[k]=''
     if(!creating&&cols.length===3&&fields.title===cols[0]){
      if(!fields.detail&&lines.some(r=>r[cols[1]])&&rows.every(r=>!r[columns[1]]))fields.detail=cols[1]
      if(!fields.extra&&lines.some(r=>r[cols[2]])&&rows.every(r=>!r[columns[2]]))fields.extra=cols[2]
     }
     const next={...draft,fields,source:{kind:'local',columns:cols,rows:lines}}
     validate(next);draft=next
     review(write)
    }catch(e){error(err,e)}
   },'eye')
  }
  function review(back,paths=[],reload){
   begin('Así se verá tu lista')
   const s=draft.source, remote=s.kind==='url'
   const err=alertBox()
   if(paths?.length>1&&reload){
    const l=select(dlg,'¿Qué lista quieres?',paths,s.path||paths[0],async value=>{
     const run=token
     conn=new AbortController()
     try{
      l.disabled=done.disabled=true
      const result=await reload(value,conn.signal)
      if(run!==token||disposed)return
      make(result,s.url);review(back,paths,reload)
     }catch(e){if(run===token){l.value=s.path||paths[0];error(err,e)}}
     finally{done.disabled=l.disabled=false}
    })
   }
   const status=el('div',dlg,'dataSuccess',art('circle-check'))
   el('span',status,'',txt(remote?(original?'Lista de Internet':'Enlace comprobado'):'Lista de este equipo · '+s.rows.length+(s.rows.length===1?' fila':' filas')))
   const title=input(dlg,'Nombre de la lista',draft.text,'Ej. Mis productos',120)
   const sample=el('div',dlg,'sample')
   function show(){
    sample.replaceChildren()
    if(!s.rows.length){info('Toca Probar de nuevo para leer los datos de Internet.',sample);return}
    const r=s.rows[0],f=draft.fields
    const row=el('div',sample,'demoRow')
    el('div',row,'tile',art(f.image?'image':'rows-3'))
    const main=el('div',row,'flex')
    el('b',main,'',txt(r?.[f.title]||'Sin nombre'))
    if(f.detail)el('small',main,'',txt(r?.[f.detail]||''))
    if(f.extra&&r?.[f.extra])el('strong',row,'',txt(r[f.extra]))
   }
   title.oninput=()=>draft.text=title.value
   show()
   const edit=el('div',dlg,'editSource')
   if(!remote)button(edit,'pencil','Editar filas',write,'border flex')
   else button(edit,'refresh-cw','Probar de nuevo',()=>link(s.url,()=>review(pick)),'border flex')
   button(edit,'link-2','Cambiar origen',pick,'border flex')
   const fields=el('details',dlg,'tech')
   el('summary',fields,'','Elegir qué mostrar')
   const group=el('div',fields,'mapFields')
   for(const [key,label] of Object.entries(names)){
    select(group,label,s.columns,draft.fields[key],val=>{draft.fields[key]=val;show()},key!=='title')
   }
   toggle(dlg,'Mostrar un buscador',draft.searchable,v=>draft.searchable=v)
   if(!remote)toggle(dlg,'Dejar que cada persona añada filas en su equipo',draft.allowAdd,v=>draft.allowAdd=v)
   info(remote?'La app volverá a leer el enlace al abrirse. El enlace será visible para quien tenga la app.':'La app incluirá una copia de la tabla. Las filas que se añadan al probarla se quedan en ese equipo.',dlg,'privacy')
   const done=actions(back,original?'Guardar cambios':'Poner en mi pantalla',()=>{
    try{
     draft.text=title.value.trim()||'Mi lista'
     validate(draft)
     if(remote)draft.source.rows=s.rows.slice(0,3)
     save(draft)
    }catch(e){error(err,e)}
   })
  }
  if(original)review(pick)
  else if(quick==='write')write()
  else pick()
 }
 window.ListEditor=Object.freeze({open,example,validate})
})()
