const film=$('#film'),filmControl=$('#filmControl')
const slowLink=/^(slow-)?2g$/.test(navigator.connection?.effectiveType)
let filmStopped=slowLink||navigator.deviceMemory<=2,filmVisible=false
if(filmStopped){
 filmControl.classList.remove('pause-icon')
 filmControl.setAttribute('aria-label','Включить фоновое видео')
}
let filmReady=!matchMedia('(max-width:760px), (pointer:coarse)').matches
function allowFilm(){
 if(filmReady)return
 filmReady=true
 animateFilm()
}
if(!filmReady){
 window.addEventListener('clipper-ready',allowFilm,{once:true})
 // Let the first image win on mobile. Never wait for video to finish the intro.
 if(!$('.loader').hidden&&!slowLink&&!navigator.connection?.saveData&&!motion.matches){
  const poster=machine.querySelector('img')
  if(poster.decode)poster.decode().then(allowFilm,allowFilm)
  else allowFilm()
 }
 setTimeout(allowFilm,3200)
}
function animateFilm(){
 if(!filmReady)return
 const show=filmVisible&&!document.hidden&&!motion.matches&&!navigator.connection?.saveData
 filmControl.hidden=!show
 if(show&&!filmStopped&&!$('dialog[open]')){
  if(!film.src)film.src=matchMedia('(max-width:760px) and (orientation:portrait)').matches?'mobile.mp4?v=23':'desktop.mp4'
  film.play().catch(()=>{film.classList.remove('moving')})
 }else film.pause()
}
film.onplaying=()=>film.classList.add('moving')
filmControl.onclick=()=>{
 filmStopped=!filmStopped
 filmControl.classList.toggle('pause-icon',!filmStopped)
 filmControl.setAttribute('aria-label',filmStopped?'Включить фоновое видео':'Остановить фоновое видео')
 animateFilm()
}
new IntersectionObserver(([e])=>{filmVisible=e.isIntersecting;animateFilm()}).observe($('#home'))
document.addEventListener('visibilitychange',animateFilm)
motion.addEventListener('change',animateFilm)
function nightMode(on){
 document.body.classList.toggle('night',on)
 $('#night').setAttribute('aria-pressed',String(on))
 $('#night').textContent=on?'DAY':'NIGHT'
 $('#night').title=on?'Дневной режим':'Ночной режим'
 $('#book .bg').src=on?'noir.webp':'deck.webp'
 animateFilm()
}
$('#night').onclick=()=>{
 const on=!document.body.classList.contains('night')
 nightMode(on)
 try{localStorage.setItem('mtNight',String(on))}catch{}
}
try{if(localStorage.getItem('mtNight')==='true')nightMode(true)}catch{}
function flash(){
 if(motion.matches||document.body.classList.contains('night'))return
 const target=viewer
 if(target.lastFlash&&Date.now()-target.lastFlash<800)return
 target.lastFlash=Date.now()
 target.animate([{filter:'brightness(1.7) contrast(.9)'},{filter:'brightness(1)'}],{duration:280})
}

const clients='https://n791190.yclients.com/company/742595/personal/menu?o=m'
const crew=[
 ['Фара','Премиум-барбер',4244646,'https://t.me/mensteritory/57'],
 ['TOKYO','Топ-барбер',4112196,null],
 ['Сергей','Топ-барбер',2730599,'https://t.me/mensteritory/77']
]
crew.forEach(([name,rank,id,work],i)=>{
 const portrait=id===2730599?'sergey.jpg':'m'+(i+1)+'.webp'
 const art=document.createElement('article')
 art.innerHTML='<button class="cover" aria-haspopup="dialog"><img loading="lazy" data-src="'+portrait+'" alt=""><strong>'+name+'</strong><span>'+rank+'</span></button><a class="link" aria-label="Записаться к мастеру '+name+'" href="'+clients+id+'" target="_blank" rel="noopener">ЗАПИСАТЬСЯ <svg class="mt-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M5 5H19V19"/></svg></a>'
 art.querySelector('button').onclick=()=>{
  $('#profile').innerHTML='<small>'+rank+'</small><h3>'+name+'</h3><img src="'+portrait+'" alt="'+name+'"><p>Мужская стрижка · '+(i?'2 000':'2 500')+' ₽<br>Стрижка и борода · '+(i?'3 200':'3 700')+' ₽</p>'+(work?'<a class="link" target="_blank" rel="noopener" href="'+work+'">РАБОТЫ МАСТЕРА <svg class="mt-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M5 5H19V19"/></svg></a>':'<a class="link" href="#lookbook">ОБЩИЙ ЛУКБУК <svg class="mt-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3V21M4 13 12 21 20 13"/></svg></a>')+'<a class="cta" target="_blank" rel="noopener" aria-label="Записаться к мастеру '+name+'" href="'+clients+id+'">ЗАПИСАТЬСЯ <svg class="mt-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M5 5H19V19"/></svg></a>'
  $('#portfolio').showModal()
 }
 $('#crewCovers').append(art)
})
all('.pop').forEach(dialog=>dialog.onclick=e=>{if(e.target.closest('.close,a'))dialog.close()})
const frames=['street','car','hands','skate','studio','session','backstage','fara']
gallery('.frames',frames,'MT CAM, кадр')
all('.frames button').forEach((b,i)=>{
 b.insertAdjacentHTML('beforeend','<span>MT—0'+(i+1)+'<em>'+(i<6?'02.08.25':i===6?'17.07.25':'21.10.25')+'</em></span>')
})
all('#camera .row button').forEach((b,i)=>b.onclick=()=>{
 const rail=$('.frames'),d=rail.children[1].offsetLeft-rail.children[0].offsetLeft
 rail.scrollTo({left:i?(rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-4?0:rail.scrollLeft+d):(rail.scrollLeft<4?rail.scrollWidth:rail.scrollLeft-d),behavior:motion.matches?'instant':'smooth'})
})
let tap=null
const chain=$('#chain')
function chainInput(e){
 document.documentElement.classList.toggle('touch-chain',e.type==='pointerdown')
}
document.addEventListener('pointerdown',chainInput,{capture:true,passive:true})
document.addEventListener('keydown',chainInput,true)

chain.addEventListener('pointerdown',e=>{tap=[e.clientX,e.clientY]})
function gift(){if(!$('#promo').hidden)$('#gift').showModal()}
chain.addEventListener('click',e=>{
 if(e.target.closest('button,.drag')||!tap)return
 if(Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<7)gift()
 tap=null
})
chain.addEventListener('keydown',e=>{if(e.target===chain&&e.key==='Enter'){e.preventDefault();gift()}})
$('#prev').onclick=()=>startTrack((active+tracks.length-1)%tracks.length)
$('#next').onclick=()=>startTrack((active+1)%tracks.length)
$('#playback').onclick=()=>toggleTrack(active)
const vinyl=$('.vinyl')
function seek(pos){if(Number.isFinite(player.duration))player.currentTime=Math.max(0,Math.min(player.duration,pos))}
$('#seek').oninput=e=>seek(player.duration*e.target.value/1000)
let angle=null,turn=0
function bearing(e){const rect=vinyl.getBoundingClientRect();return Math.atan2(e.clientY-rect.y-rect.height/2,e.clientX-rect.x-rect.width/2)}
vinyl.onpointerdown=e=>{
 vinyl.setPointerCapture(e.pointerId)
 angle=bearing(e);turn=0
 vinyl.classList.add('scrub')
}
vinyl.onpointermove=e=>{
 if(angle===null)return
 const a=bearing(e),delta=Math.atan2(Math.sin(a-angle),Math.cos(a-angle))
 angle=a;turn+=delta
 vinyl.style.rotate=turn+'rad'
 seek(player.currentTime+delta*player.duration/(Math.PI*2))
}
vinyl.onlostpointercapture=()=>{angle=null;vinyl.classList.remove('scrub');vinyl.style.rotate=''}
vinyl.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(player.currentTime+(e.key==='ArrowRight'?2:-2))}
 if(e.key===' '){e.preventDefault();toggleTrack(active)}
}
$('#makepass').onclick=()=>$('#pass').showModal()
$('#passform').onsubmit=e=>{
 e.preventDefault()
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=1080;c.height=1440
 ctx.fillStyle='#111';ctx.fillRect(0,0,c.width,c.height)
 ctx.fillStyle='#f6f5f1';ctx.fillRect(36,36,1008,1368)
 ctx.fillStyle='#111'
 function line(str,y,font){ctx.font=font;ctx.fillText(str,92,y,894)}
 line('MEN’S TERRITORY®',235,'148px Anton')
 line('САНКТ-ПЕТЕРБУРГ     /     СЪЕЗЖИНСКАЯ, 19',321,'bold 36px Arial')
 ctx.fillRect(92,394,894,5)
 line($('#passday').value.split('-').reverse().join('.'),590,'148px Anton')
 line($('#passtime').value+'   МСК',758,'bold 120px Arial')
 line('Барбер  /  '+$('#passmaster').value,892,'bold 68px Arial')
 for(let x=92;x<986;x+=30)ctx.fillRect(x,984,15,4)
 line('+7 951 662 86 84',1134,'bold 68px Arial')
 line('Памятка о визите. Проверь запись в YCLIENTS.',1300,'36px Arial')
 const a=document.createElement('a');a.href=c.toDataURL();a.download='MT-PASS-'+$('#passday').value+'.png'
 const img=new Image()
 img.id='passPreview';img.alt='Билет на '+$('#passday').value+' в '+$('#passtime').value
 img.src=a.href;img.style.cssText='display:block;width:100%;margin-top:20px;user-select:auto;-webkit-touch-callout:default'
 $('#passPreview')?.remove()
 $('#passform').after(img)
 $('#passform').oninput=()=>img.remove()
 document.body.append(a);a.click();a.remove()
 img.scrollIntoView({block:'nearest'})
}


// Wait for the section to approach before requesting its images.
function revealPicture(img){
 img.decoding='async'
 img.src=img.dataset.src
 img.removeAttribute('data-src')
}
const pictures=all('img[data-src]').filter(img=>!img.closest('.photos'))
if('IntersectionObserver' in window && matchMedia('(max-width:760px), (pointer:coarse)').matches){
 const nearby=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   nearby.unobserve(entry.target)
   revealPicture(entry.target)
  }
 },{rootMargin:'260px 0px',scrollMargin:'0px 220px'})
 pictures.forEach(img=>nearby.observe(img))
}else pictures.forEach(revealPicture)
let swipeStart=null
viewer.addEventListener('touchstart',e=>{
 swipeStart=e.touches.length===1 && e.target.tagName==='IMG'?e.touches[0]:null
},{passive:true})
viewer.addEventListener('touchend',e=>{
 if(!swipeStart)return
 const dx=e.changedTouches[0].clientX-swipeStart.clientX
 const dy=e.changedTouches[0].clientY-swipeStart.clientY
 swipeStart=null
 if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))slide(dx<0?1:-1)
},{passive:true})
viewer.addEventListener('touchcancel',()=>swipeStart=null)
const overlayWatch=new MutationObserver(animateFilm)
all('dialog').forEach(dialog=>overlayWatch.observe(dialog,{attributes:true,attributeFilter:['open']}))
