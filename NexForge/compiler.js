'use strict'
;(()=>{
 const zip=(files)=>fflate.zipSync(Object.fromEntries(Object.entries(files).map(([key,value])=>[key,typeof value==='string'?fflate.strToU8(value):value])),{level:5})
 const json=x=>JSON.stringify(x,null,2)+'\n'
 const name=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,38)||'mi-aplicacion'
 const model=project=>{const {assets,...record}=project;return record}
 // Only the editor needs a sample. Published pages always read the live source.
 function portable(input){
  const p=structuredClone(input)
  for(const screen of p.screens)for(const item of screen.items){
   if(item.type==='dataList'&&item.source.kind==='url')item.source.rows=[]
  }
  return p
 }
 function files(input){
  const p=portable(input)
  const f={...ExpoKit},slug=name(p.name),conf=JSON.parse(f['app.json'])
  // Preserve bundle identifiers so existing projects can keep their update path.
  const tag='com.nexforge.app'+slug.replace(/-/g,'')
  Object.assign(conf.expo,{slug,name:p.name,android:{package:tag},ios:{bundleIdentifier:tag,supportsTablet:true}})
  f['app.json']=json(conf);f['project.json']=json(model(p));f['visualnext.json']=json(p)
  f['.gitignore']='node_modules/\n.expo/\ndist/\n*.jks\n*.keystore\n*.p8\n*.p12\n.env*\n'
  const paths=[]
  for(const [id,src] of Object.entries(p.assets)){
   if(!/^[a-zA-Z][\w-]{0,62}$/.test(id))throw Error('Nombre de recurso no válido')
   const ext=src.split(';')[0].split('/')[1].replace('jpeg','jpg')
   if(!['jpg','png','webp','avif'].includes(ext))throw Error('Formato de imagen no válido')
   const path='assets/'+id+'.'+ext
   f[path]=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0))
   paths.push('  '+JSON.stringify(id)+': require("./'+path+'")')
  }
  f['images.js']='export default {\n'+paths.join(',\n')+'\n}\n'
  return f
 }
 function readZip(input){
   const candidates=['visualnext.json','nexforge.json']
   let found=false
   const parts=fflate.unzipSync(input,{filter:file=>{
    if(!candidates.includes(file.name)||found)return false
    if(file.originalSize>32*1024*1024)throw Error('El diseño es demasiado grande.')
    return found=true
   }})
   const key=candidates.find(k=>parts[k])
   if(!key)throw Error('Elige una copia de tu proyecto de visualNext en ZIP o JSON.')
   return JSON.parse(fflate.strFromU8(parts[key]))
 }
 async function web(input,single=false){
  const p=portable(input)
  const names=['player.js','photos.js','licenses.txt']
  const source=await Promise.all(names.map(async name=>{const r=await fetch(name);if(!r.ok)throw Error('No se pudo leer '+name);return r.text()}))
  const title=p.name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const head='<!doctype html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="referrer" content="no-referrer"><title>'+title+'</title><style>html,body,#app{height:100%;margin:0}#app{display:flex;flex-direction:column}</style></head><body><div id="app"></div>'
  const run='window.phone(document.getElementById("app"),'+JSON.stringify(p).replaceAll('<','\\u003c')+');'
  const end='</body></html>'
  if(single){
   const safeScript=code=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'<\/script>'
   return head+safeScript(source[1])+safeScript(source[0])+safeScript(run)+'<script type="text/plain" id="licenses">'+source[2].replace(/<\/script/gi,'<\\/script')+'</script>'+end
  }
  const html=head+'<script src="photos.js"></script><script src="player.js"></script><script src="project.js"></script>'+end
  return zip({'index.html':html,'project.js':run,'player.js':source[0],'photos.js':source[1],'licenses.txt':source[2],'visualnext.json':json(p),'README.txt':'Descomprime y abre index.html o sube la carpeta a un servidor web. Para seguir editando importa el ZIP en visualNext. Las respuestas se guardan en este dispositivo. Los enlaces externos necesitan Internet y permiso de la web de origen.'})
 }
 window.Compiler={name,files,model,readZip,web,portable,single:p=>web(p,true),expo:p=>zip(files(p)),bridge:()=>zip(DataBridge)}
})()
