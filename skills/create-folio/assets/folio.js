const {cover,heights,margins,groups,definitions={},symbols:SYM={},links=[]}=edition
const [X0,X1]=margins,pages=heights.length-1
const reading=[{...cover,key:'cover',label:groups[0][1],takeaway:cover.answer},...edition.scenes]
const chapters=reading.map(s=>[s.key,s.page,s.from+','+s.to,s.location,s.title,s.intro,s.formula,s.answer])
const field=name=>Object.fromEntries(reading.map(s=>[s.key,s[name]]))
const layouts=field('layout'), statements=field('result'), SCENESYM=field('symbols')
const attr=s=>s.replaceAll('"','&quot;')
const labels=reading.map(s=>attr(s.label)),takeaways=reading.map(s=>attr(s.takeaway))
const results=new Map(edition.results.map(r=>[r.id,r]))
const bibliography=[null,...edition.references]
const idle={paint(){},resize(){},activate(){}}
const escapeRE=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const byLabel=new Map(edition.results.map(r=>[r.label,r.id]))
const resultPattern=byLabel.size?new RegExp('(?<![\\w.])(?:'+[...byLabel.keys()].sort((a,b)=>b.length-a.length).map(escapeRE).join('|')+')(?!\\w|\\.\\d)','g'):/(?!)/g
function citeResults(html){
 const box=document.createElement('div')
 box.innerHTML=html
 cite(box)
 return box.innerHTML
}
function linkPrintedCitations(){
 for(const [page,x,y,w,h,id] of links){
  const el=document.createElement('button')
  el.className='pbib';el.dataset.bib=id
  el.setAttribute('aria-label','Reference '+id)
  el.style.cssText='left:'+100*x/612+'%;top:'+100*y/heights[page]+'%;width:'+100*w/612+'%;height:'+100*h/heights[page]+'%'
  document.querySelector('.sheet[data-page="'+page+'"]').append(el)
 }
}
// Folio edition. The printed paper stays on the desk to the left; each scene
// on the right is tethered to its source passage by a vermilion thread.
const $=q=>document.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const math=(v,display=false)=>katex.renderToString(v,{throwOnError:false,displayMode:display})
const prose=s=>s.replace(/\$\$([^$]+)\$\$/g,(_,v)=>'<span class="calc">'+math(v,true)+'</span>').replace(/\$([^$]+)\$([,.?!]?)/g,(_,v,end)=>'<span class="nw">'+math(v)+end+'</span>')
const fmt=v=>String(+v.toFixed(3)).replace('-','−')
const figures=[],scenes=[]
let idx=0,seen=new Set([0])
const printPage=n=>'print/'+String(n).padStart(2,'0')+'.png'
const span=s=>s.split(',').map(Number)

// ───────────────────────────── Reading structure
const partColors=['#8e8a82','#c4472d','#d98a1f','#2f7d6d','#3d6fb5','#7a5ab8']
const groupAt=i=>groups.filter(g=>g[0]<=i).at(-1)[1]
const bibText=id=>{const b=bibliography[id];return b.a+'. <i>'+b.t+'</i>'+(/[?!]$/.test(b.t)?' ':'. ')+b.v+(b.arxiv?'. arXiv:'+b.arxiv:'')+'.'}
const bibLinks=id=>{
 const b=bibliography[id]
 return (b.arxiv?'<a href="https://arxiv.org/abs/'+b.arxiv+'" target="_blank" rel="noopener">arXiv ↗</a>':'')+
  '<a href="https://scholar.google.com/scholar?q='+encodeURIComponent(b.t)+'" target="_blank" rel="noopener">Scholar ↗</a>'
}
function reference(id,label){
 const b=bibliography[id]
 return '<button class="bib" data-bib="'+id+'" aria-label="Reference '+id+': '+b.a.replace(/"/g,'')+', '+b.t.replace(/"/g,'')+'">'+(label??id)+'</button>'
}
// Turn bracketed citations such as [5], [9, 14] or [25, Sec. 12.4] in prose into live references.
// Only text outside $…$ is touched.
function citeRefs(s){
 return s.split(/(\$[^$]+\$)/).map((part,i)=>i%2?part:part.replace(/\[(\d+(?:,\s*\d+)*)(,\s*[^\]\d][^\]]*)?\]/g,(_,ids,loc)=>
  '<span class="refs">['+ids.split(/,\s*/).map(n=>bibliography[+n]?reference(+n):n).join(', ')+(loc||'')+']</span>')).join('')
}
function bibCard(id){
 const b=bibliography[id]
 return '<div class="bcard"><div class="bnum mono">['+id+']</div><div><div class="btext">'+bibText(id)+'</div>'+(b.role?'<div class="brole">'+citeResults(prose(b.role))+'</div>':'')+'</div></div>'
}
function resultText(s){
 return s.split('\n').map(line=>line.startsWith('@')?'<div class="identity">'+math(line.slice(1))+'</div>':'<p>'+prose(line)+'</p>').join('')
}
function resultReference(id,display){
 let r=results.get(id)
 return '<button type="button" class="cite" data-result="'+id+'" aria-haspopup="dialog" aria-expanded="false">'+(display||r.label)+'</button>'
}
function symbolize(root,key){
 for(const leaf of $$('.katex-html span',root)){
  if(leaf.children.length||leaf.closest('.sym'))continue
  let ch=leaf.textContent.trim()
  if(ch.length!==1)continue
  let meaning=SCENESYM[key]?.[ch]||SYM[ch]
  if(!meaning)continue
  leaf.classList.add('sym');leaf.dataset.s=ch;leaf.dataset.m=meaning
 }
}

// ───────────────────────────── Definitions of words
const gloss=new Map()
for(const [terms,meaning] of Object.entries(definitions)){const names=terms.split('|');for(const n of names)gloss.set(n.toLowerCase(),{name:names[0],meaning})}
const words=!gloss.size?/(?!)/g:new RegExp('\\b('+[...gloss.keys()].map(escapeRE).sort((a,b)=>b.length-a.length).join('|')+')\\b','gi')
function textNodes(root){
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),out=[]
 while(w.nextNode())if(!w.currentNode.parentElement.closest('.katex,button,a,.term,.cite'))out.push(w.currentNode)
 return out
}
function defineTerms(region,used){
 let count=0
 for(const node of textNodes(region)){
  let s=node.data,last=0,frag=document.createDocumentFragment()
  for(const m of s.matchAll(words)){
   const e=gloss.get(m[0].toLowerCase());if(!e||used.has(e.name)||count>=1)continue
   used.add(e.name);count++
   const b=document.createElement('button');b.className='term';b.textContent=m[0];b.dataset.word=m[0].toLowerCase()
   frag.append(s.slice(last,m.index),b);last=m.index+m[0].length
  }
  if(last){frag.append(s.slice(last));node.replaceWith(frag)}
 }
}
// Results become live citations that can open the paper at the printed statement.
function cite(root){
 for(const node of textNodes(root)){
  let s=node.data,last=0,frag=document.createDocumentFragment()
  for(const m of s.matchAll(resultPattern)){
   const id=byLabel.get(m[0]);if(!id)continue
   const b=document.createElement('button');b.className='cite';b.dataset.result=id;b.textContent=m[0]
   frag.append(s.slice(last,m.index),b);last=m.index+m[0].length
  }
  if(last){frag.append(s.slice(last));node.replaceWith(frag)}
 }
}
function annotate(root){
 const key=chapters[+root.dataset.i]?.[0]
 cite(root)
 const used=new Set($$('.term',root).map(b=>gloss.get(b.dataset.word)?.name))
 for(const r of $$('.text,.answer,.fine',root))defineTerms(r,used)
 symbolize(root,key)
}

// ───────────────────────────── The paper on the desk
let pageScale=1,pageTop=[],cam=0,camTarget=0,tween=null,focusRect=null
function layoutPaper(){
 const lens=$('#lens'),W=lens.clientWidth,full=document.body.classList.contains('xray')
 if(W<60)return
 pageScale=full?Math.min((W-80)/612,1.9):W*.9/(X1-X0)
 const left=full?(W-612*pageScale)/2:W*.05-X0*pageScale,gap=full?36:22
 let y=0
 $$('.sheet').forEach((el,i)=>{
  el.style.width=612*pageScale+'px';el.style.height=heights[i+1]*pageScale+'px'
  el.style.left=left+'px';el.style.top=y+'px';pageTop[i+1]=y;y+=heights[i+1]*pageScale+gap
 })
 placeHighlights();aim(true)
}
function rectOn(page,a,b){return {page,a,b,y:pageTop[page]+a*pageScale,h:(b-a)*pageScale}}
function placeHighlights(){
 for(const m of $$('.mark,.hl,.hl2')){
  const [X0,X1]=m.bounds||margins
  const a=+m.dataset.a,b=+m.dataset.b
  m.style.top=a*pageScale+'px';m.style.height=Math.max(6,(b-a)*pageScale)+'px'
  m.style.left=(X0-4)*pageScale+'px';m.style.width=(X1-X0+8)*pageScale+'px'
 }
}
function buildPaper(){
 const sheets=$('#sheets')
 for(let n=1;n<=pages;n++){
  const el=document.createElement('div');el.className='sheet';el.dataset.page=n
  const img=new Image();img.src=printPage(n);img.alt='Printed page '+n;img.loading=n<4?'eager':'lazy';img.decoding='async'
  const no=document.createElement('span');no.className='pno mono';no.textContent=n
  el.append(img,no)
  chapters.forEach((c,i)=>{
   if(+c[1]!==n||!i)return
   const [a,b]=span(c[2]),m=document.createElement('button')
   m.bounds=reading[i].bounds;m.className='mark';m.dataset.a=a;m.dataset.b=b;m.dataset.to=i;m.dataset.tipTitle=reading[i].label;m.dataset.tip=c[4]
   m.setAttribute('aria-label','Scene: '+c[4])
   el.append(m)
  })
  sheets.append(el)
 }
 linkPrintedCitations()
 const hl=document.createElement('div');hl.className='hl';hl.innerHTML='<i></i>'
 const hl2=document.createElement('div');hl2.className='hl2';hl2.hidden=true
 $('#sheets').append(hl,hl2)
 const lens=$('#lens')
 lens.addEventListener('wheel',e=>{e.preventDefault();scrub(e.deltaY)},{passive:false})
 let drag=null
 lens.addEventListener('pointerdown',e=>{
  const button=e.target.closest('button')
  if(button&&!button.matches('.mark'))return
  drag={y:e.clientY,last:e.clientY,moved:false}
  const target=button||lens
  target.setPointerCapture(e.pointerId)
 })
 lens.addEventListener('pointermove',e=>{
  if(!drag)return
  if(!drag.moved&&Math.abs(e.clientY-drag.y)>3){
   drag.moved=true
   lens.setPointerCapture(e.pointerId) // Release over the lens so a drag won't click a passage.
  }
  if(drag.moved)scrub(drag.last-e.clientY)
  drag.last=e.clientY
 })
 lens.addEventListener('pointerup',()=>drag=null)
 lens.addEventListener('pointercancel',()=>drag=null)
 $('#return').onclick=()=>{hideSecond();aim()}
 $('#expand').onclick=()=>toggleOriginal()
}
const clampCam=v=>Math.max(-200,Math.min(v,(pageTop[pages]||0)+heights[pages]*pageScale-200))
function setCam(){$('#sheets').style.transform='translate3d(0,'+(-cam)+'px,0)';updateFolio()}
function cancelTween(){if(tween){cancelAnimationFrame(tween);tween=null}}
function flyTo(y,instant=false){
 camTarget=clampCam(y);cancelTween()
 if(instant||reduce){cam=camTarget;setCam();return}
 const from=cam,d=camTarget-from,T=Math.min(1300,520+Math.sqrt(Math.abs(d))*14),t0=performance.now()
 const step=now=>{
  const k=Math.min(1,(now-t0)/T),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2
  cam=from+d*e;setCam()
  if(k<1)tween=requestAnimationFrame(step);else tween=null
 }
 tween=requestAnimationFrame(step)
}
// Point the lens at the current passage.
function aim(instant=false){
 $('#return').hidden=true;secondOn=false
 if(!markPassage())return
 flyTo(focusRect.y+focusRect.h/2-$('#lens').clientHeight*.44,instant)
}
// Highlight the current passage without moving the paper.
function markPassage(){
 const c=chapters[idx];if(!idx||!c||!pageTop.length)return false
 const [a,b]=span(c[2]),r=rectOn(+c[1],a,b)
 focusRect=r
 const hl=$('.hl');hl.bounds=reading[idx].bounds;hl.dataset.a=a;hl.dataset.b=b
 $(`.sheet[data-page="${c[1]}"]`).append(hl);placeHighlights()
 $$('.sheet').forEach(s=>s.classList.toggle('here',+s.dataset.page===+c[1]))
 $$('.mark').forEach(m=>m.classList.toggle('current',+m.dataset.to===idx))
 hl.classList.remove('pulse');void hl.offsetWidth;hl.classList.add('pulse')
 return true
}
// Scrolling moves through the paper. Whichever passage sits on the reading
// line (44% down the lens) becomes the scene on the right.
let secondOn=false,ignoreUntil=0,pickTimer=null
function scrub(dy){
 if(!idx||!pageTop.length)return
 document.body.classList.add('scrolled')
 if(secondOn){hideSecond();aim();ignoreUntil=performance.now()+650;return}
 if(performance.now()<ignoreUntil)return
 cancelTween();cam=camTarget=clampCam(cam+dy);setCam()
 if(cam<-140&&dy<0){go(0);setCover(1);return}
 clearTimeout(pickTimer);pickTimer=setTimeout(()=>{const j=sceneAt();if(j!==idx)go(j,{follow:false})},60)
}
function sceneAt(){
 const line=cam+$('#lens').clientHeight*.44
 let best=idx||1,bd=Infinity
 for(let i=1;i<chapters.length;i++){
  const [a,b]=span(chapters[i][2]),r=rectOn(+chapters[i][1],a,b)
  const d=line<r.y?r.y-line:line>r.y+r.h?line-r.y-r.h:0
  if(d<bd-.5){bd=d;best=i}
 }
 return best
}
function updateFolio(){
 const mid=cam+$('#lens').clientHeight/2
 let n=1;for(let p=1;p<=pages;p++)if(pageTop[p]<=mid)n=p
 $('#folio').textContent='p. '+n+' / '+pages
}
// Show a cited statement on the paper without leaving the scene.
function showSecond(id){
 const r=results.get(id);if(!r)return
 const hl2=$('.hl2');hl2.bounds=r.bounds;hl2.dataset.a=r.from;hl2.dataset.b=r.to;hl2.hidden=false
 hl2.innerHTML='<span class="mono">'+r.label+'</span>'
 $(`.sheet[data-page="${r.page}"]`).append(hl2);placeHighlights()
 const y=pageTop[r.page]+(r.from+r.to)/2*pageScale
 flyTo(y-$('#lens').clientHeight*.44);secondOn=true
 $('#return').hidden=false;$('#return').textContent='↩ Back to p. '+chapters[idx][1]
}
function hideSecond(){$('.hl2').hidden=true}
function toggleOriginal(force){
 const on=document.body.classList.toggle('xray',force)
 $('#expand').innerHTML=on?'Back to the reading':'Read the original'
 requestAnimationFrame(()=>{layoutPaper()})
}

// ───────────────────────────── The thread between source and explanation
let threadDrawn=0
function drawThread(){
 const path=$('#threadpath'),A=$('#threadA'),B=$('#threadB'),svg=$('#thread')
 const scene=scenes[idx],lens=$('#lens').getBoundingClientRect()
 if(!scene||!idx||document.body.classList.contains('xray')||innerWidth<900||!focusRect){svg.style.opacity=0;return}
 const anchor=scene.querySelector('.statement .lead')||scene.querySelector('.equation .base')||scene.querySelector('h2')
 const t=anchor.getBoundingClientRect(),hl=$('.hl').getBoundingClientRect()
 let y1=hl.top+hl.height/2
 const visible=y1>lens.top+8&&y1<lens.bottom-8&&t.width>0
 svg.style.opacity=visible?1:0
 if(!visible)return
 const x1=lens.right,x2=t.left-18,y2=t.top+t.height/2,dx=Math.max(40,(x2-x1)*.55)
 path.setAttribute('d',`M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}`)
 A.setAttribute('cx',x1);A.setAttribute('cy',y1);B.setAttribute('cx',x2);B.setAttribute('cy',y2)
 if(threadDrawn&&!reduce){
  const L=path.getTotalLength(),k=Math.min(1,(performance.now()-threadDrawn)/900)
  path.style.strokeDasharray=L;path.style.strokeDashoffset=L*(1-(1-Math.pow(1-k,3)))
  B.style.opacity=k>.95?1:0
  if(k>=1){threadDrawn=0;path.style.strokeDasharray='none'}
 }
}

// ───────────────────────────── Scenes
function buildCover(){
 const el=document.createElement('section');el.className='scene cover';el.dataset.i=0
 el.innerHTML=`<div class="binding">

  <div class="masthead"><div class="kicker sc">${cover.source}</div><h1>${cover.title.replaceAll('\n','<br>')}</h1>
  <div class="authors sc">${cover.authors}</div></div>
  <div class="engraving" style="display:grid;place-items:center">${cover.display?math(cover.display,true):prose(cover.center||'')}</div>
  <div class="verse">
   <div class="opening"><h2>${prose(cover.question)}</h2><div class="instruction mono">scroll to begin</div></div>
   <div class="changing">${prose(cover.context)}</div>
   <div class="resolution">${prose(cover.answer)}</div>
  </div></div>`
 $('#stage').append(el);scenes.push(el)
 const art=figuresByKey.cover?.(el,reduce)||{}
 const states=$$('.verse>div',el)
 figures.push({...idle,...art,paint(now){
  const current=coverP<.2?0:coverP<.62?1:2
  states.forEach((s,i)=>s.style.opacity=i===current?1:0)
  art.paint?.(now,coverP)
 }})
}
let coverP=0,coverGoal=0,coverTween=null
function setCover(goal){
 coverGoal=Math.max(0,Math.min(1,goal));cancelAnimationFrame(coverTween)
 const step=()=>{coverP+=(coverGoal-coverP)*(reduce?1:.085);if(Math.abs(coverGoal-coverP)>.0005)coverTween=requestAnimationFrame(step);else coverP=coverGoal}
 step()
}
function buildScene(i){
 const [k,page,,loc,title,intro,formula,answer]=chapters[i]
 const el=document.createElement('section');el.className='scene';el.dataset.i=i;el.hidden=true
 const parts=loc.split(' · '),sec=parts[0],what=parts.slice(1).join(' · ')
 el.classList.add('l-'+(layouts[k]||'stack'))
 if(!Object.hasOwn(figuresByKey,k))el.classList.add('textonly')
 const thm=statements[k]?results.get(statements[k]):null
 el.innerHTML=`<div class="kicker"><span class="sc">${sec}</span>${what?'<span class="what">'+what+'</span>':''}<button class="pg mono" hidden>p. ${page}</button></div>
 <h2>${title}</h2>
 ${thm?statement(thm):''}
 <div class="text"><p>${prose(citeRefs(intro))}</p></div>
 <div class="equation">${formula?math(formula,true):''}</div>
 <div class="figure"><canvas></canvas><div class="symcard" hidden></div></div>
 <div class="controls"></div>
 <div class="answer">${prose(citeRefs(answer))}</div>
 <div class="reference"><button class="replay" hidden></button></div>
 <div class="turn"></div>`
 $('#stage').append(el);scenes.push(el)

 annotate(el)
 figures.push({...idle,...figuresByKey[k]?.(el,reduce)})
 symbolize(el,k)
 el.querySelector('.pg').onclick=()=>{hideSecond();aim()}
}

// Scenes take different shapes so the eye does not settle into a template.
// A picture only where watching something move is the point. Elsewhere, text.
// A theorem set as a journal would set it: bold small-caps lead, italic body.
function statement(r){
 const lines=r.formal.split('\n')
 return '<div class="statement"><p><button class="cite lead" data-result="'+r.id+'">'+r.label+'.</button> '+lines.map(l=>l.startsWith('@')?'</p><div class="identity">'+math(l.slice(1),true)+'</div><p>':prose(l)+' ').join('')+'</p></div>'
}

// ───────────────────────────── Spine
function buildSpine(){
 const spine=$('#spine')
 let html='<div class="ticks">'
 groups.forEach(([start,name],g)=>{
  const end=groups[g+1]?.[0]??chapters.length
  html+='<div class="grp" style="flex:'+(end-start)+';--g:'+partColors[g%partColors.length]+'"><span class="gname">'+name+'</span><div class="row">'
  for(let i=start;i<end;i++)html+='<button class="tick" data-to="'+i+'" data-tip-title="'+labels[i]+' · p. '+chapters[i][1]+'" data-tip="'+takeaways[i]+'" aria-label="'+labels[i]+'"></button>'
  html+='</div></div>'
 })
 html+='</div><div class="count"><span id="count"></span></div>'
 spine.innerHTML=html
}
function refreshSpine(){
 $$('.tick').forEach(t=>{const i=+t.dataset.to;t.classList.toggle('current',i===idx);t.classList.toggle('read',seen.has(i)&&i!==idx)})
 $('#count').innerHTML=idx?'<b>'+idx+'</b> / '+(chapters.length-1):''
 $$('.grp').forEach(g=>g.classList.toggle('here',!!g.querySelector('.tick.current')))
}

// ───────────────────────────── Navigation
// Keep the clicked passage in view as the paper shrinks back into its pane.
function returnToSlide(mark){
 const paper=$('#paper'),lens=$('#lens')
 const full=paper.getBoundingClientRect(),start=mark.getBoundingClientRect()
 go(+mark.dataset.to,{fromPaper:true})
 if(reduce)return
 layoutPaper()
 const pane=paper.getBoundingClientRect(),end=mark.getBoundingClientRect()
 const timing={duration:420,easing:'cubic-bezier(.22,.75,.25,1)'}
 // Hold the lens at its final size so resizing the frame doesn't relayout the PDF.
 const fixed={width:lens.clientWidth+'px',height:lens.clientHeight+'px',flex:'none',overflow:'visible',transformOrigin:'0 0'}
 const scale=start.width/end.width
 const x=start.left-full.left-(end.left-pane.left)*scale
 const y=start.top-full.top-(end.top-pane.top)*scale
 lens.animate([
  {...fixed,transform:`translate(${x}px,${y}px) scale(${scale})`},
  {...fixed,transform:'none'}
 ],timing)
 paper.animate([full,pane].map(r=>({width:r.width+'px',height:r.height+'px',zIndex:40})),timing)
}
function go(j,{push=true,follow=true,fromPaper=false}={}){
 j=Math.max(0,Math.min(chapters.length-1,j))
 const from=idx,forward=j>from
 if(follow)clearTimeout(pickTimer)
 closeOverlay();hidePeek();clearTip();hideSecond()
 if(follow&&document.body.classList.contains('xray'))toggleOriginal(false)
 if(j===idx&&scenes[j].hidden===false)return
 const old=scenes[from],next=scenes[j]
 idx=j;seen.add(j)
 if(push)history.replaceState(null,'','#'+(j+1))
 const wasCover=document.body.classList.contains('cover')
 document.body.classList.toggle('cover',j===0)
 if(old&&old!==next){
  if(reduce||fromPaper)old.hidden=true
  else old.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateY(${forward?-18:18}px)`}],{duration:220,easing:'ease-in'}).onfinish=()=>{if(idx!==from)old.hidden=true}
 }
 scenes.forEach((s,n)=>{if(n!==from&&n!==j)s.hidden=true})
 const reveal=()=>{
  if(idx!==j)return
  next.hidden=false;$('#stage').scrollTop=0
  figures[j].resize()
  if(j&&!next.classList.contains('textonly'))figures[j].activate(forward)
  if(!reduce){
   next.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'})
  }
  threadDrawn=performance.now()
 }
 if(fromPaper)reveal()
 else setTimeout(reveal,old&&old!==next&&!reduce?200:0)
 if(j){
  if(wasCover)setTimeout(()=>{layoutPaper();aim(true)},reduce?0:560)
  else if(follow)aim()
  else markPassage()
 }
 refreshSpine()
}
const next=()=>{if(idx===0&&coverGoal<1){setCover(coverGoal<.3?.45:1);return}go(idx+1)}
const prev=()=>{if(idx===0){setCover(coverGoal>.6?.45:0);return}if(idx===1){go(0);setCover(1);return}go(idx-1)}

// ───────────────────────────── Tips, peeks, overlays
function place(el,box,below=false){
 const r=el.getBoundingClientRect();box.hidden=false
 let x=r.left+r.width/2-box.offsetWidth/2,y=below?r.bottom+10:r.top-box.offsetHeight-10
 if(y<8)y=r.bottom+10
 if(y+box.offsetHeight>innerHeight-8)y=r.top-box.offsetHeight-10
 box.style.left=Math.min(innerWidth-box.offsetWidth-10,Math.max(10,x))+'px'
 box.style.top=Math.max(8,y)+'px'
}
function clearTip(){$('#tip').hidden=true}
function tip(el,title,body){$('#tip').innerHTML=(title?'<b>'+title+'</b>':'')+prose(body);place(el,$('#tip'))}
let peekFor=null,peekTimer
function crop(page,a,b,[X0,X1]=margins){
 const w=X1-X0
 return '<div class="crop" style="aspect-ratio:'+w+'/'+(b-a)+'"><img alt="Printed statement, page '+page+'" src="'+printPage(page)+'" style="width:'+(612/w*100)+'%;left:'+(-X0/w*100)+'%;top:'+(-a/(b-a)*100)+'%"></div>'
}
function showPeek(el){
 clearTimeout(peekTimer)
 const id=el.dataset.result,r=results.get(id);if(peekFor===el)return
 peekFor=el
 const box=$('#peek')
 box.innerHTML='<div class="phead"><b>'+r.label+'</b><span class="mono">p. '+r.page+'</span></div>'+crop(r.page,r.from,r.to,r.bounds)+'<div class="pplain">'+resultText(r.plain)+'</div><div class="pfoot mono">click to show it on the paper</div>'
 place(el,box,true)
}
function hidePeek(){peekFor=null;$('#peek').hidden=true}
function overlay(html){$('#sheet').innerHTML='<button class="x mono" type="button" onclick="closeOverlay()">Close</button>'+html;$('#overlay').hidden=false;$('#overlay').scrollTop=0;clearTip();hidePeek()}
function closeOverlay(){$('#overlay').hidden=true}
function outline(){
 let html='<h1>Contents</h1><div class="toc">'
 groups.forEach(([start,name],g)=>{
  const end=groups[g+1]?.[0]??chapters.length
  html+='<section><h3 class="sc">'+name+'</h3>'
  for(let i=start;i<end;i++)html+='<a href="#'+(i+1)+'" data-to="'+i+'" class="'+(i===idx?'here':'')+'"><span class="n mono">'+String(i).padStart(2,'0')+'</span><span class="t"><b>'+(i?chapters[i][4]:prose(cover.question))+'</b><em>'+prose(reading[i].takeaway)+'</em></span><span class="p mono">p.&nbsp;'+chapters[i][1]+'</span></a>'
  html+='</section>'
 })
 overlay(html+'</div>')
}
function glossary(){
 overlay('<h1>Definitions</h1><dl class="terms">'+Object.keys(definitions).sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})).map(k=>'<div><dt>'+k.split('|')[0]+'</dt><dd>'+citeResults(prose(definitions[k]))+'</dd></div>').join('')+'</dl>')
}

function resultsOverlay(){
 if(!results.size)return overlay('<h1>Results</h1><p>See the outline for the argument.</p>')
 overlay('<h1>Results</h1><p class="bintro">In the order of the paper, each followed by an explanation in plain language. Hover over a label for the printed statement; click it to find the statement on the paper.</p><ol class="reslist">'+[...results.values()].map(r=>'<li><div class="rhead">'+resultReference(r.id)+'<span class="mono">p.&nbsp;'+r.page+'</span></div>'+resultText(r.plain)+'</li>').join('')+'</ol>')
}

function bibliographyOverlay(id){
 if(bibliography.length===1)return overlay('<h1>References</h1><p>This paper has no bibliography.</p>')
 overlay('<h1>References</h1><p class="bintro">Each entry notes the role the work plays in the argument.</p><ol class="biblist">'+bibliography.slice(1).map((b,i)=>'<li id="bib-'+(i+1)+'" class="'+(i+1===+id?'here':'')+'">'+bibCard(i+1)+'<div class="blinks mono">'+bibLinks(i+1)+'</div></li>').join('')+'</ol>')
 if(id)requestAnimationFrame(()=>$('#bib-'+id)?.scrollIntoView({block:'center'}))
}
function tipBib(el){const id=+el.dataset.bib,b=bibliography[id];$('#tip').innerHTML='<b>['+id+']</b><div class="tbib">'+bibText(id)+'</div>'+(b.role?'<div class="trole">'+citeResults(prose(b.role))+'</div>':'')+'<div class="tfoot mono">click for all references</div>';place(el,$('#tip'))}

// ───────────────────────────── Boot
function boot(){
 history.scrollRestoration='manual'
 buildPaper();buildCover()
 for(let i=1;i<chapters.length;i++)buildScene(i)
 buildSpine()
 const start=Math.min(chapters.length-1,Math.max(0,(parseInt(location.hash.slice(1))||1)-1))
 idx=-1;scenes.forEach(s=>s.hidden=true)
 idx=start;scenes[start].hidden=false;document.body.classList.toggle('cover',!start);seen.add(start)
 requestAnimationFrame(()=>{layoutPaper();figures[start].resize();if(start)figures[start].activate();aim(true);threadDrawn=performance.now();refreshSpine()})
 document.addEventListener('click',e=>{
  const to=e.target.closest('[data-to]')
  if(to&&!e.metaKey&&!e.ctrlKey){
   e.preventDefault()
   if(to.matches('body.xray .mark'))returnToSlide(to)
   else go(+to.dataset.to)
   return
  }
  const bb=e.target.closest('[data-bib]')
  if(bb){e.preventDefault();clearTip();bibliographyOverlay(bb.dataset.bib);return}
  const c=e.target.closest('.cite')
  if(c){
   closeOverlay();hidePeek()
   const id=c.dataset.result
   if(!idx){const j=Math.max(1,reading.findIndex(s=>s.result===id));go(j);setTimeout(()=>{if(idx===j)showSecond(id)},950)}
   else showSecond(id)
   return
  }
  if(e.target.closest('#overlay')&&!e.target.closest('#sheet'))closeOverlay()
 })
 document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return
  const t=e.target
  if(t.closest('#peek')){clearTimeout(peekTimer);return}
  const sym=t.closest('.sym');if(sym)return lightSymbol(sym)
  const term=t.closest('.term');if(term){const g=gloss.get(term.dataset.word);return tip(term,g.name,g.meaning)}
  const bb=t.closest('[data-bib]');if(bb)return tipBib(bb)
  const c=t.closest('.cite');if(c)return showPeek(c)
  const tk=t.closest('[data-tip]');if(tk)return tip(tk,tk.dataset.tipTitle,tk.dataset.tip)
 })
 document.addEventListener('pointerout',e=>{
  const t=e.target
  if(t.closest('.sym')&&!e.relatedTarget?.closest?.('.sym'))unlight()
  if(t.closest('.term,[data-tip],[data-bib]'))clearTip()
  if(t.closest('.cite,#peek')&&!e.relatedTarget?.closest?.('.cite,#peek'))peekTimer=setTimeout(hidePeek,260)
 })
 document.addEventListener('focusin',e=>{const t=e.target;if(t.matches('.term')){const g=gloss.get(t.dataset.word);tip(t,g.name,g.meaning)}else if(t.matches('[data-bib]'))tipBib(t);else if(t.matches('.cite'))showPeek(t)})
 document.addEventListener('focusout',()=>{clearTip()})
 $('#stage').addEventListener('scroll',()=>{clearTip();hidePeek()})
 let over=0
 $('#stage').addEventListener('wheel',e=>{
  if(idx)return
  e.preventDefault();if(coverGoal>=1&&coverP>.97&&e.deltaY>0){over+=e.deltaY;if(over>260){over=0;go(1)}return}over=0;setCover(coverGoal+e.deltaY/900)},{passive:false})
 let touchY=null
 $('#stage').addEventListener('touchstart',e=>{if(!idx)touchY=e.touches[0].clientY},{passive:true})
 $('#stage').addEventListener('touchmove',e=>{if(idx||touchY==null)return;const y=e.touches[0].clientY;setCover(coverGoal+(touchY-y)/500);touchY=y},{passive:true})
 $('#b-outline').onclick=outline;$('#b-terms').onclick=glossary;$('#b-results').onclick=resultsOverlay;$('#b-refs').onclick=()=>bibliographyOverlay();$('#b-original').onclick=()=>{if(idx)toggleOriginal()}
 addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,textarea'))return
  const k=e.key
  if(!$('#overlay').hidden)return
  if(k==='Escape'){if(document.body.classList.contains('xray'))toggleOriginal(false);else{hidePeek();clearTip();hideSecond();aim()}return}
  if(['ArrowRight','ArrowDown','PageDown',' '].includes(k)){if(k===' '&&e.target.matches('button'))return;e.preventDefault();next()}
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(k)){e.preventDefault();prev()}
  else if(k==='o'||k==='O'){if(idx)toggleOriginal()}
  else if(k==='g'||k==='m')outline()
  else if(k==='d')glossary()
  else if(k==='t')resultsOverlay()
  else if(k==='b')bibliographyOverlay()
  else if(k==='r'&&idx)figures[idx].activate(true)
  else if(k==='Home')go(0)
  else if(k==='End')go(chapters.length-1)
 })
 // A slider keeps focus after a drag; give the arrow keys back to the reader.
 document.addEventListener('pointerup',e=>{if(e.target.matches?.('input[type=range]'))setTimeout(()=>e.target.blur(),0)})
 addEventListener('hashchange',()=>{const j=(parseInt(location.hash.slice(1))||1)-1;if(j!==idx)go(j,{push:false})})
 addEventListener('resize',()=>{layoutPaper();figures[idx].resize()})
 document.fonts.ready.then(()=>{layoutPaper();figures[idx].resize()})
 new ResizeObserver(()=>{layoutPaper();figures[idx]?.resize()}).observe($('#lens'))
 new ResizeObserver(()=>figures[idx]?.resize()).observe($('#stage'))
 const loop=now=>{
  if($('#overlay').hidden&&!scenes[idx].classList.contains('textonly'))figures[idx].paint(now)
  drawThread()
  requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
// Light up every occurrence of a symbol and say what it is.
function lightSymbol(el){
 const scene=el.closest('.scene'),s=el.dataset.s
 $$('.sym.lit').forEach(x=>x.classList.remove('lit'))
 $$('.sym',scene).filter(x=>x.dataset.s===s).forEach(x=>x.classList.add('lit'))
 if(scene.classList.contains('textonly'))return tip(el,'',el.dataset.m)
 const card=scene.querySelector('.symcard')
 card.innerHTML='<span class="glyph">'+math(s==='˙'?'\\dot{\\ }':s)+'</span><span>'+prose(el.dataset.m)+'</span>'
 card.hidden=false
 const fig=scene.querySelector('.figure').getBoundingClientRect(),r=el.getBoundingClientRect()
 card.style.left=Math.max(0,Math.min(fig.width-card.offsetWidth,r.left+r.width/2-fig.left-card.offsetWidth/2))+'px'
}
function unlight(){clearTip();$$('.sym.lit').forEach(x=>x.classList.remove('lit'));$$('.symcard').forEach(c=>c.hidden=true)}

boot()
