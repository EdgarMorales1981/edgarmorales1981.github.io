'use strict';
(() => {
  // The original text lives only in the textarea. The paint layer is inert.
  const escape = text => text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  const keywords = new Set('as async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield'.split(' '))
  function paint(text,lang,hit=-1,end=-1) {
    const parts=[]
    let position=0
    function write(chunk,color) {
      if(!chunk)return
      let html
      if(position<end && position+chunk.length>hit) {
        const start=Math.max(0,hit-position), stop=end-position
        html=escape(chunk.slice(0,start))+'<span class="cp-hit">'+escape(chunk.slice(start,stop))+'</span>'+escape(chunk.slice(stop))
      } else html=escape(chunk)
      parts.push(color?'<span class="cp-'+color+'">'+html+'</span>':html)
      position+=chunk.length
    }
    function code(value,kind) {
      const js=kind==='js'
      const tokens=js
        ? /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?|\x60(?:\\[\s\S]|[^\x60\\])*\x60?|[$\w]+/g
        : /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\])*"?|'(?:\\[\s\S]|[^'\\])*'?|#[a-f\d]{3,8}\b|[+-]?\d*\.?\d+[\w%]*|[@#.]?[-\w]+/gi
      let last=0,m
      while((m=tokens.exec(value))) {
        write(value.slice(last,m.index))
        const t=m[0], first=t[0]
        let color=''
        if(first==='/')color='note'
        else if(/^["'\x60]/.test(t))color='str'
        else if(js) {
          if(keywords.has(t))color='key'
          else if(/^\d/.test(t))color='num'
          else if(value[tokens.lastIndex]==='(')color='attr'
        } else if(/^(?:[+-]?(?:\d|\.\d)|#[0-9a-f]{3,8}$)/i.test(t))color='num'
        else if(first==='@')color='key'
        else if(value[tokens.lastIndex]===':')color='attr'
        else if(first==='.'||first==='#'||value[tokens.lastIndex]==='{'||/^\s*\{/.test(value.slice(tokens.lastIndex,tokens.lastIndex+15)))color='tag'
        else if(value[tokens.lastIndex]==='(')color='key'
        write(t,color)
        last=tokens.lastIndex
      }
      write(value.slice(last))
    }
    // Bound the number of style nodes when a pasted file contains large inline assets.
    if(text.length>250000)write(text)
    else if(lang!=='html')code(text,lang)
    else {
      const tag=/<!--[\s\S]*?(?:-->|$)|<!doctype[^>]*>?|<\/?[a-z][\w.:-]*|&(?:#\d+|#x[\da-f]+|\w+);/gi
      const attr=/\/?>|\s+|"[^"]*"?|'[^']*'?|[^\s=<>/"']+|[\s\S]/y
      let m
      while((m=tag.exec(text))) {
        write(text.slice(position,m.index))
        const name=m[0].toLowerCase()
        if(name.startsWith('<!')||name.startsWith('&')) {
          write(m[0],name.startsWith('&')?'num':'note')
          continue
        }
        write(m[0],'tag')
        attr.lastIndex=position
        let token
        while((token=attr.exec(text))) {
          const t=token[0]
          if(t==='>'||t==='/>') {
            write(t,'tag')
            if(t==='>'&&(name==='<style'||name==='<script')) {
              const close=name==='<style'?/<\/style\s*>/ig:/<\/script\s*>/ig
              close.lastIndex=position
              code(text.slice(position,close.exec(text)?.index??text.length),name==='<style'?'css':'js')
            }
            break
          }
          write(t,/^["']/.test(t)?'str':/^[\s=]/.test(t)?'':'attr')
        }
        tag.lastIndex=position
      }
      write(text.slice(position))
    }
    return parts.join('')
  }

  function mount(parent,{onChange=()=>{},onCursor=()=>{}}={}) {
    const doc=parent.ownerDocument
    const el=(container,tag,cls,txt='')=>{
      const n=doc.createElement(tag)
      n.className='cp-'+cls
      n.textContent=txt
      container.append(n)
      return n
    }
    parent.replaceChildren()
    const shell=el(parent,'div','shell')
    const bar=el(shell,'div','search')
    bar.hidden=true
    bar.setAttribute('role','search')
    const query=el(bar,'input','query')
    query.placeholder='Buscar en el código'
    query.setAttribute('aria-label',query.placeholder)
    const count=el(bar,'span','match')
    count.setAttribute('role','status')
    const button=(symbol,label,fn)=>{
      const b=el(bar,'button','action',symbol)
      b.type='button'
      b.title=label
      b.setAttribute('aria-label',label)
      b.onclick=fn
      return b
    }
    const prev=button('↑','Coincidencia anterior',()=>move(-1))
    const next=button('↓','Coincidencia siguiente',()=>move(1))
    button('×','Cerrar búsqueda',closeFind)
    const area=el(shell,'div','editor')
    const gutter=el(area,'div','margin')
    const numbers=el(gutter,'pre','numbers')
    const panel=el(area,'div','panel')
    const row=el(panel,'div','row')
    const pre=el(panel,'pre','paint')
    const meter=el(panel,'span','measure')
    const input=el(panel,'textarea','input')
    for(const n of [gutter,row,pre,meter])n.setAttribute('aria-hidden','true')
    for(const n of [query,input]) {
      n.spellcheck=false
      n.autocapitalize='off'
      n.autocomplete='off'
      n.setAttribute('autocorrect','off')
    }
    input.wrap='off'
    input.dir='ltr'
    input.setAttribute('aria-description','Tab para sangrar. Pulsa Escape y luego Tab para salir. Control F para buscar.')
    input.setAttribute('aria-keyshortcuts','Control+F Meta+F')
    let lang='html', starts=[0], lastLine=-1, lineHeight=21
    let matches=[], active=-1, releaseTab=false, changes=0
    function scroll() {
      const x=-input.scrollLeft+'px', y=-input.scrollTop+'px'
      pre.style.transform='translate('+x+','+y+')'
      numbers.style.transform='translateY('+y+')'
      row.style.transform='translateY('+y+')'
    }
    function lineOf(offset) {
      let lo=0,hi=starts.length
      while(lo+1<hi) {
        const mid=(lo+hi)>>1
        if(starts[mid]<=offset)lo=mid
        else hi=mid
      }
      return lo
    }
    function cursor() {
      const i=input.selectionDirection==='backward'?input.selectionStart:input.selectionEnd
      const line=lineOf(i)
      if(line!==lastLine) {
        lastLine=line
        numbers.innerHTML=starts.map((_,j)=>j===line?'<span class="cp-current">'+(j+1)+'</span>':j+1).join('\n')
        row.style.top=(12+line*lineHeight)+'px'
      }
      onCursor(line+1,i-starts[line]+1)
    }
    function highlight() {
      const hit=matches[active]??-1
      pre.innerHTML=paint(input.value,lang,hit,hit<0?-1:hit+query.value.length)
    }
    function update() {
      starts=[0]
      const value=input.value
      for(let i=value.indexOf('\n');i>=0;i=value.indexOf('\n',i+1))starts.push(i+1)
      lastLine=-1
      lineHeight=parseFloat(doc.defaultView.getComputedStyle(input).lineHeight)||21
      if(!bar.hidden)search(false)
      else highlight()
      cursor()
      scroll()
    }
    function focus() {input.focus({preventScroll:true})}
    function select(start,end,activate) {
      if(activate)focus()
      input.setSelectionRange(start,end)
      start=input.selectionStart
      const line=lineOf(start),y=line*lineHeight+12
      if(y<input.scrollTop+4 || y+lineHeight>input.scrollTop+input.clientHeight-4)
        input.scrollTop=Math.max(0,y-input.clientHeight/3)
      meter.textContent=input.value.slice(starts[line],start)
      const x=meter.offsetWidth
      if(x<input.scrollLeft||x+30>input.scrollLeft+input.clientWidth)
        input.scrollLeft=Math.max(0,x-input.clientWidth/4)
      meter.textContent=''
      cursor()
      scroll()
    }
    function move(step) {
      const size=matches.length
      active=size?(active+step+size)%size:-1
      count.textContent=query.value?(active+1)+'/'+size:''
      prev.disabled=next.disabled=!size
      if(active!==-1)select(matches[active],matches[active]+query.value.length,false)
      highlight()
    }
    function search(jump=true) {
      matches=[]
      if(query.value) {
        const pattern=new RegExp(query.value.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&'),'gi')
        const text=input.value
        let m
        while((m=pattern.exec(text)))matches.push(m.index)
      }
      active=Math.max(0,matches.findIndex(i=>i>=input.selectionStart))
      if(jump)move(0)
      else {
        active=matches.indexOf(input.selectionStart)
        count.textContent=query.value?(active+1)+'/'+matches.length:''
        prev.disabled=next.disabled=!matches.length
        highlight()
      }
    }
    function find() {
      const selected=input.value.slice(input.selectionStart,input.selectionEnd)
      if(selected && selected.length<160&&!selected.includes('\n'))query.value=selected
      bar.hidden=false
      query.focus()
      query.select()
      search()
    }
    function closeFind() {
      bar.hidden=true
      active=-1
      matches=[]
      highlight()
      focus()
    }
    function changed() {
      changes++
      update()
      onChange(input.value)
    }
    function replace(a,b,str,start=a+str.length,end=start) {
      const rev=changes
      input.setSelectionRange(a,b)
      // Use the native edit transaction where available so Ctrl+Z also undoes indentation.
      let done=false
      try {done=doc.activeElement===input && !!str && !!doc.execCommand?.('insertText',false,str)}catch{}
      if(!done && changes===rev)input.setRangeText(str,a,b,'end')
      input.setSelectionRange(start,end)
      if(changes===rev)changed()
      select(start,end,false)
    }
    function keys(e) {
      if(e.isComposing||e.keyCode===229)return
      const tabExit=releaseTab
      releaseTab=false
      if(e.key==='Escape') {
        if(!bar.hidden) {e.preventDefault();closeFind()}
        else releaseTab=true
        return
      }
      if(e.ctrlKey||e.metaKey) {
        if(e.key.toLowerCase()==='f') {e.preventDefault();find()}
        return
      }
      if(e.altKey)return
      const value=input.value,a=input.selectionStart,b=input.selectionEnd
      const home=starts[lineOf(a)]
      if(e.key==='Tab'&&!tabExit) {
        e.preventDefault()
        if(a===b&&!e.shiftKey)return replace(a,b,'  ')
        const stop=b>a && value[b-1]==='\n'?b-1:b
        const last=(starts[lineOf(stop)+1]??(value.length+1))-1
        let delta=0,first=0
        const result=value.slice(home,last).split('\n').map((line,i)=>{
          const out=e.shiftKey?line.replace(/^(?:\t| {1,2})/,''):'  '+line
          const diff=out.length-line.length
          if(!i)first=diff
          delta+=diff
          return out
        }).join('\n')
        if(delta)replace(home,last,result,Math.max(home,a+first),Math.max(home,b+delta))
      } else if(e.key==='Enter'&&!e.shiftKey) {
        e.preventDefault()
        const before=value.slice(home,a),indent=before.match(/^[ \t]*/)[0]
        const open=/[({[]\s*$/.test(before)||lang==='html'&&/<(?!\/|!|(?:img|br|input|hr|link|meta|source|area|base|col|embed|param|track|wbr)\b)[a-z][^<>]*[^/]\s*>\s*$/i.test(before)
        const close=/^\s*(?:[)}\]]|<\/)/.test(value.slice(b,b+80))
        const leading='\n'+indent+(open?'  ':'')
        replace(a,b,leading+(open&&close?'\n'+indent:''),a+leading.length)
      }
    }
    query.oninput=()=>search()
    bar.onkeydown=e=>{
      if(e.key==='Escape'){e.preventDefault();closeFind()}
      else if(e.key==='Enter'&&e.target===query){e.preventDefault();move(e.shiftKey?-1:1)}
      else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'){e.preventDefault();query.select()}
    }
    input.onkeydown=keys
    input.oninput=changed
    input.onscroll=scroll
    input.onselect=input.onselectionchange=input.onkeyup=input.onclick=cursor
    input.onblur=()=>{releaseTab=false}
    function set(value,language='html') {
      lang=['html','css','js'].includes(language)?language:'html'
      input.setAttribute('aria-label','Código '+(lang==='js'?'JavaScript':lang.toUpperCase()))
      if(input.value!==value) {
        input.value=value
        input.setSelectionRange(0,0)
        input.scrollTop=input.scrollLeft=0
      }
      update()
    }
    set('')
    return {set,get:()=>input.value,focus,find,reveal:(start,end=start)=>select(start,end,true)}
  }
  window.CodePad=Object.freeze({mount})
})()
