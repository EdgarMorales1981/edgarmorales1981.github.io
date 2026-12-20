'use strict';
;(() => {
  const KiB = 1024, maxBytes = 900 * KiB, maxFile = 25 * KiB * KiB
  const profiles = Object.freeze({
    small:    { edge: 960,  quality: 0.78, target: 150 * KiB },
    balanced: { edge: 1600, quality: 0.85, target: 420 * KiB },
    high:     { edge: 2400, quality: 0.91, target: maxBytes }
  })

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return '—'
    const unit = bytes >= KiB * KiB ? 2 : bytes >= KiB ? 1 : 0
    const amount = (bytes / KiB ** unit).toLocaleString('es', { maximumFractionDigits: 1 })
    return amount + ' ' + ['B', 'KiB', 'MiB'][unit]
  }

  function fail(message = 'No se pudo leer la foto. Usa JPG, PNG, WebP o AVIF estático.') {
    throw new Error(message)
  }
  function animated() {
    fail('La imagen contiene una animación. Selecciona una foto estática.')
  }
  function dimensions(w, h, maxSide = 16384) {
    if (!w || !h || Math.max(w,h) > maxSide || w * h > 54000000) {
      fail('Las dimensiones de la imagen no son válidas. Usa una imagen de hasta 54 megapíxeles.')
    }
  }

  // Comprobar los contenedores antes de reservar una superficie de píxeles.
  // No confiar en el nombre o el tipo enviado por el selector de archivos.
  function inspect(bytes, maxSide) {
    const b = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
    const len = bytes.length
    const u16 = i => b.getUint16(i), u32 = i => b.getUint32(i)
    const has = (at,s) => {
      for (let i=0;i<s.length;i++) if (bytes[at+i] !== s.charCodeAt(i)) return false
      return true
    }
    let chunks = 0
    const result = (type,w,h,alpha) => {
      dimensions(w,h,maxSide)
      return { type:'image/'+type,w,h,alpha }
    }
    if (len < 24) fail()
    if (u32(0) === 0x89504e47 && u32(4) === 0x0d0a1a0a && has(12,'IHDR') && u32(8) === 13) {
      let alpha = bytes[25] === 4 || bytes[25] === 6, pixels = false
      for(let p=8;p+12<=len && ++chunks<65536;){
        const size = u32(p)
        if (p+size+12>len) fail()
        if (has(p+4,'acTL') || has(p+4,'fcTL')) animated()
        if (has(p+4,'tRNS')) alpha=true
        if (has(p+4,'IDAT')) pixels=true
        if (has(p+4,'IEND') && !size && pixels) return result('png',u32(16),u32(20),alpha)
        p += 12+size
      }
    } else if (u16(0) === 0xffd8 && bytes[2] === 255) {
      for(let p=2;p+4<=len && ++chunks<65536;){
        if (bytes[p++]!==255) fail()
        while(bytes[p]===255) p++
        const marker = bytes[p++]
        if (marker===0xda || marker===0xd9 || p+2>len) fail()
        if (marker===1 || (marker>=0xd0 && marker<=0xd7)) continue
        const size=u16(p)
        if (size<2 || p+size>len) fail()
        if (size>=8 && marker>=0xc0 && marker<=0xcf && ![0xc4,0xc8,0xcc].includes(marker)) {
          return result('jpeg',u16(p+5),u16(p+3),false)
        }
        p+=size
      }
    } else if (has(0,'RIFF') && has(8,'WEBP')) {
      const end=b.getUint32(4,true)+8
      if (end>len) fail()
      let alpha=false, info
      for(let p=12;p+8<=end && ++chunks<65536;){
        const size=b.getUint32(p+4,true), at=p+8
        if (at+size>end) fail()
        if (has(p,'ANIM') || has(p,'ANMF')) animated()
        if (has(p,'VP8X') && size>=10) {
          if (bytes[at]&2) animated()
          alpha=!!(bytes[at]&16)
          const dim = i => 1 + bytes[i] + 256*bytes[i+1] + 65536*bytes[i+2]
          dimensions(dim(at+4),dim(at+7),maxSide)
        }
        if (has(p,'ALPH')) alpha=true
        if (has(p,'VP8 ') && size>=10 && has(at+3,'\x9d\x01\x2a')) {
          info=result('webp',b.getUint16(at+6,true)&16383,b.getUint16(at+8,true)&16383,alpha)
        }
        if (has(p,'VP8L') && size>=5 && bytes[at]===47) {
          const bits=b.getUint32(at+1,true)
          info=result('webp',1+(bits&16383),1+((bits>>>14)&16383),!!(bits&0x10000000))
        }
        p=at+size+(size%2)
      }
      if(info)return info
    } else if (has(4,'ftyp')) {
      let avif=false, info
      // Los cuadros ispe se encuentran en meta/iprp/ipco. No se recorren datos de píxeles.
      const boxes = (p,end,depth) => {
        while (p+8<=end && ++chunks<65536) {
          const size=u32(p)||end-p
          if (size<8 || p+size>end) fail()
          if (has(p+4,'ftyp')) {
            for(let i=p+8;i+4<=p+size;i+=4){
              if (has(i,'avis')) animated()
              if (has(i,'avif')) avif=true
            }
          } else if (has(p+4,'moov')) animated()
          else if (has(p+4,'ispe') && size>=20) {
            const item=result('avif',u32(p+12),u32(p+16),true)
            if(!info || item.w*item.h>info.w*info.h) info=item
          } else if (depth<3 && has(p+4,['meta','iprp','ipco'][depth])) {
            boxes(p+(depth===0?12:8),p+size,depth+1)
          }
          p+=size
        }
      }
      boxes(0,len,0)
      if (avif && info) return info
    }
    fail()
  }

  function base64(bytes) {
    if (bytes.toBase64) return bytes.toBase64()
    let body=''
    for (let i=0;i<bytes.length;i+=8192) body+=String.fromCharCode(...bytes.subarray(i,i+8192))
    return btoa(body)
  }
  function valid(src) {
    if (typeof src!=='string' || src.length>4*Math.ceil(maxBytes/3)+24) return false
    const prefix=/^data:image\/(webp|jpeg|png|avif);base64,/.exec(src)
    if (!prefix) return false
    const payload=src.slice(prefix[0].length)
    if (!payload || payload.length%4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(payload)) return false
    try {
      let bytes
      if (Uint8Array.fromBase64) bytes=Uint8Array.fromBase64(payload)
      else {
        const raw=atob(payload)
        bytes=new Uint8Array(raw.length)
        for (let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i)
      }
      return bytes.length<=maxBytes && inspect(bytes,2400).type==='image/'+prefix[1]
    } catch {return false}
  }

  async function decode(blob,info,edge) {
    if (typeof createImageBitmap==='function') {
      try {
        const options={imageOrientation:'from-image'}
        // Una sola dimensión conserva la proporción también al girar fotos verticales.
        if (Math.min(info.w,info.h)>edge) Object.assign(options,{resizeWidth:edge,resizeQuality:'high'})
        return await createImageBitmap(blob,options)
      } catch { /* Algunos navegadores solo admiten ciertos formatos en <img>. */ }
    }
    const img=new Image(), url=URL.createObjectURL(blob)
    try {
      img.src=url
      await img.decode()
      return img
    } catch { fail('El navegador no puede abrir esta foto. Prueba con una copia en JPG, PNG o WebP.') }
    finally { URL.revokeObjectURL(url) }
  }

  async function optimize(file,profile='balanced') {
    if (!file?.size || !file.arrayBuffer) fail('Selecciona una foto que no esté vacía.')
    if (file.size>maxFile) fail('Selecciona una foto de hasta 25 MiB.')
    if (!Object.hasOwn(profiles,profile)) profile='balanced'
    const {edge,quality,target}=profiles[profile]
    let info
    try {info=inspect(new Uint8Array(await file.arrayBuffer()))}
    catch(e) {if(e instanceof RangeError)fail();throw e}
    const blob=file.type===info.type?file:file.slice(0,file.size,info.type)
    const decoded=await decode(blob,info,edge)
    const canvas=document.createElement('canvas')
    try {
      const w=decoded.naturalWidth||decoded.width, h=decoded.naturalHeight||decoded.height
      dimensions(w,h)
      const encode=(mime,q)=>new Promise(resolve=>canvas.toBlob(resolve,mime,q))
      let ratio=Math.min(1,edge/Math.max(w,h)), best
      const budget=Math.min(target,Math.max(file.size,8*KiB))
      for(let pass=0;pass<8;pass++){
        canvas.width=Math.max(1,Math.round(w*ratio))
        canvas.height=Math.max(1,Math.round(h*ratio))
        const ctx=canvas.getContext('2d')
        if (!ctx) fail('No hay memoria suficiente para optimizar. Prueba con una foto más pequeña.')
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(decoded,0,0,canvas.width,canvas.height)
        // Se vuelven a codificar los píxeles, sin copiar los metadatos de la cámara.
        const first=await encode('image/webp',quality)
        const mime=first?.type==='image/webp'?'image/webp':info.alpha?'image/png':'image/jpeg'
        best=first?.type===mime?first:await encode(mime,quality)
        if (!best?.size) fail('No se pudo comprimir la imagen. Prueba con otra foto.')
        if (mime!=='image/png' && best.size>budget){
          for(const q of [quality-0.09,quality-0.18]){
            const candidate=await encode(mime,q)
            if (candidate?.size && candidate.size<best.size) best=candidate
            if(best.size<=budget)break
          }
        }
        if (mime!=='image/png' && info.type==='image/png' && best.size>file.size && file.size<256*KiB) {
          const lossless=await encode('image/png')
          if (lossless?.size && lossless.size<best.size) best=lossless
        }
        if(best.size<=maxBytes && (best.size<=target || pass>=2)) break
        ratio*=Math.max(0.42,Math.min(0.88,Math.sqrt(target/best.size)*0.96))
      }
      if (best.size>maxBytes) fail('La foto comprimida supera 900 KiB. Prueba con una imagen más pequeña.')
      const bytes=new Uint8Array(await best.arrayBuffer())
      const src='data:'+best.type+';base64,'+base64(bytes)
      if(!valid(src))fail('No se pudo verificar la foto comprimida.')
      return {src,width:canvas.width,height:canvas.height,bytes:best.size,originalBytes:file.size,profile}
    } finally {
      canvas.width=canvas.height=0
      decoded.close?.()
    }
  }
  window.NFPhotos=Object.freeze({optimize,valid,formatBytes})
})()
