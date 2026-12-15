const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=$('#menu'),burger=$('#burger'),viewer=$('#viewer'),machine=$('#machine'),motion=matchMedia('(prefers-reduced-motion: reduce)')
{
 const splash=$('.loader')
 function dismiss(){
  splash.hidden=true
  window.removeEventListener('keydown',onKey)
  window.removeEventListener('scroll',dismiss)
 }
 function onKey(e){if(e.key==='Escape'||e.key==='Tab')dismiss()}
 if(motion.matches||(location.hash&&location.hash!=='#home'))dismiss()
 else{
  const digits=all('#numberRun use')
  const start=performance.now()
  let previous='000'
  function count(now){
   if(splash.hidden)return
   const progress=Math.max(0,Math.min(1,(now-start)/1800))
   const value=String(Math.floor(812*(1-(1-progress)**1.65))).padStart(3,'0')
   digits.forEach((digit,i)=>{if(value[i]!==previous[i])digit.setAttribute('href','#count'+value[i])})
   previous=value
   if(progress<1)requestAnimationFrame(count)
  }
  requestAnimationFrame(count)
  splash.onanimationend=e=>{if(e.target===splash&&e.animationName==='openStage')dismiss()}
  window.addEventListener('keydown',onKey)
  window.addEventListener('scroll',dismiss,{passive:true})
  setTimeout(dismiss,3300)
 }
}
burger.onclick=()=>{menu.showModal();burger.setAttribute('aria-expanded','true')}
menu.onclick=e=>{if(e.target.closest('button,a'))menu.close()}
menu.onclose=()=>burger.setAttribute('aria-expanded','false')
for(let i=0;i<4;i++){const copy=$('.ticker div').cloneNode(true);copy.setAttribute('aria-hidden',true);$('.ticker').append(copy)}
const show=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('appear');show.unobserve(e.target)}}))
all('h2').forEach(e=>show.observe(e))
function scrollPage(){
 $('header').classList.toggle('solid',scrollY>35)
}
addEventListener('scroll',scrollPage,{passive:true});addEventListener('resize',scrollPage);scrollPage()
$('#promo').hidden=Date.now()>Date.parse('2027-02-04T23:59:59+03:00')
const data=[
['Мужская стрижка',45,2000,45,2500],
['Стрижка на удлинённые волосы',60,2200,60,3200],
['Детская стрижка до 12 лет',45,1600,45,2100],
['Стрижка машинкой, 1–2 насадки',30,1400,30,1900],
['Бритьё головы наголо',60,1600,45,1800],
['Стрижка + борода',80,3200,90,3700],
['Стрижка на удлинённые волосы + борода',90,3400,90,3900],
['Стрижка машинкой, 1–2 насадки + борода',60,2600,60,3100],
['Стрижка + бритьё лица',80,3200,80,3200],
['Стрижка + борода + SPA для лица + воск на 3 зоны',120,5600,120,5500],
['Стрижка + удаление волос в ушах и носу',60,3200],
['Воск на 3 зоны (уши, брови, нос)',15,1400,15,1200],
['Коррекция воском, 1 зона',10,600,10,400],
['Коррекция бороды / усов',30,1600,30,2000],
['Королевское бритьё',40,1600],
['Камуфляж седины на бороде',45,1800,45,2000],
['Камуфляж седины на голове',45,1800,45,2000],
['Мытьё головы и укладка',20,1000],
['SPA-уход за лицом',30,1600,30,2000],
['Чёрная маска для лица',30,1000],['Патчи под глаза',10,400],['Окантовка с подбриванием',10,800],['Пилинг',10,1000],['Отец + сын',80,3200,80,3400]]
let side=0,expanded=false
function list(){
 const k=1+side*2,rows=data.filter(r=>r[k])
 $('#tracks').innerHTML=rows.slice(0,expanded?rows.length:6).map((r,i)=>'<div class="track"><em>'+String(i+1).padStart(2,'0')+'</em>'+r[0]+'<span>'+r[k]+' МИН</span><strong>'+r[k+1].toLocaleString('ru')+' ₽</strong></div>').join('')
 $('#more').innerHTML=expanded?'СВЕРНУТЬ <svg class="mt-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12H20"/></svg>':'ВСЕ УСЛУГИ ('+rows.length+') <svg class="mt-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12H20M12 4V20"/></svg>'
 all('.tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',side===i))
}
all('.tabs button').forEach((b,i)=>b.onclick=()=>{side=i;expanded=false;list()})
$('#more').onclick=()=>{expanded=!expanded;list();if(!expanded)$('#price').scrollIntoView()}
list()
let photos,index,spotGallery
function slide(delta){index=(index+delta+photos.length)%photos.length;$('#viewer img').src=photos[index]+'.webp';if(spotGallery&&viewer.open)flash()}
function gallery(sel,files,label){
 files.forEach((f,i)=>{
 const b=document.createElement('button');b.innerHTML='<img loading="lazy" data-src="'+f+'.webp" alt="'+label+' '+(i+1)+'">'
 b.onclick=()=>{photos=files;spotGallery=sel==='.grid';index=i;slide(0);viewer.showModal()}
 $(sel).append(b)
 })}
gallery('.strip',['fade',79,'crop',73,7,93,61,119,51,43,78,120,72,80],'Стрижка MEN’S TERRITORY №')
gallery('.grid',['hall','wall','deck','rocky'],'Барбершоп на Съезжинской, фото')
all('#lookbook .row button').forEach((b,i)=>b.onclick=()=>{
 const el=$('.strip'),d=el.children[1].offsetLeft-el.children[0].offsetLeft
 el.scrollTo({left:i?(el.scrollLeft+el.clientWidth>=el.scrollWidth-3?0:el.scrollLeft+d):(el.scrollLeft<2?el.scrollWidth:el.scrollLeft-d),behavior:motion.matches?'instant':'smooth'})})
all('#viewer button').forEach((b,i)=>b.onclick=()=>i?slide(i===1?-1:1):viewer.close())
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
viewer.onkeydown=e=>{if(e.key==='ArrowRight')slide(1);if(e.key==='ArrowLeft')slide(-1)}

const colors=all('.swatches button'), shirts=all('.photos>div')
let shirtRequest=0
function prepareShirt(img){
 if(!img.dataset.src)return
 img.loading='eager'
 img.decoding='async'
 img.src=img.dataset.src
 img.removeAttribute('data-src')
}
function warmShirts(){
 all('.photos img').forEach(img=>{
  prepareShirt(img)
  if(img.decode)img.decode().catch(()=>{})
 })
}
if('IntersectionObserver' in window){
 const merchObserver=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   merchObserver.disconnect()
   warmShirts()
  }
 },{rootMargin:'500px 0px'})
 merchObserver.observe($('.merch-head'))
}else warmShirts()
colors.forEach((btn,i)=>{
 btn.addEventListener('pointerenter',warmShirts,{once:true})
 btn.onclick=async()=>{
  const request=++shirtRequest
  colors.forEach(item=>item.removeAttribute('aria-busy'))
  const images=[...shirts[i].querySelectorAll('img')]
  images.forEach(img=>{img.fetchPriority='high';prepareShirt(img)})
  if(!images.every(img=>img.complete&&img.naturalWidth)){
   btn.setAttribute('aria-busy','true')
   await Promise.all(images.map(img=>img.decode?img.decode().catch(()=>{}):Promise.resolve()))
   if(request!==shirtRequest)return
   btn.removeAttribute('aria-busy')
  }
  shirts.forEach((pair,j)=>pair.hidden=i!==j)
  colors.forEach((item,j)=>item.setAttribute('aria-pressed',j===i))
 }
})
const tracks=[
 {
  "title": "Maison Margiela",
  "artist": "ASHY 43",
  "url": "https://music.apple.com/ru/album/maison-margiela/6814519444?i=6814519451&uo=4",
  "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/46/7a/f1/467af125-e0e8-46cd-87e0-6836e45213b7/mzaf_7814039438203818675.plus.aac.p.m4a"
 },
 {
  "title": "AMG",
  "artist": "ASHY 43",
  "url": "https://music.apple.com/ru/album/amg/6814519444?i=6814519459&uo=4",
  "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/7d/06/71/7d06718d-3de6-337b-0df5-983031946c8b/mzaf_2326913720429995644.plus.aac.p.m4a"
 },
 {
  "title": "Мнение",
  "artist": "ASHY 43 & D4P",
  "url": "https://music.apple.com/ru/album/%D0%BC%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5/6814519444?i=6814519922&uo=4",
  "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4f/d5/25/4fd525f1-6203-cdd1-8244-5a417d634b51/mzaf_12729181191578370554.plus.aac.p.m4a"
 },
 {
  "title": "43 812 15 17",
  "artist": "ASHY 43 & Admony",
  "url": "https://music.apple.com/ru/album/43-812-15-17/6814519444?i=6814519927&uo=4",
  "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/19/30/0d/19300d45-0252-3d51-94f1-a9e8b00f54f0/mzaf_6404973080259311993.plus.aac.p.m4a"
 },
 {
  "title": "Окей",
  "artist": "ASHY 43",
  "url": "https://music.apple.com/ru/album/%D0%BE%D0%BA%D0%B5%D0%B9/6814519444?i=6814519933&uo=4",
  "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b4/03/d5/b403d590-6b7b-7180-fd67-ba9e077f03a1/mzaf_3920334911264960499.plus.aac.p.m4a"
 },
 {
  "title": "Не плачь",
  "artist": "ASHY 43, NIKER & KNIGGHT",
  "url": "https://music.apple.com/ru/album/%D0%BD%D0%B5-%D0%BF%D0%BB%D0%B0%D1%87%D1%8C/6814519444?i=6814519935&uo=4",
  "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/8a/46/db/8a46db1e-8978-891a-acb5-26ed91776828/mzaf_15602733575625580081.plus.aac.p.m4a"
 },
 {
  "title": "Repeat",
  "artist": "ASHY 43",
  "url": "https://music.apple.com/ru/album/repeat/6814519444?i=6814519939&uo=4",
  "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/35/26/ea/3526ea29-2d28-9fc7-e6cb-ea3334fc788d/mzaf_2139288213391210711.plus.aac.p.m4a"
 },
 {
  "title": "Выдох",
  "artist": "ASHY 43",
  "url": "https://music.apple.com/ru/album/%D0%B2%D1%8B%D0%B4%D0%BE%D1%85/6814519444?i=6814520182&uo=4",
  "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/99/64/86/99648670-a1be-fa8b-30ce-7dbc11961b64/mzaf_102479547359151554.plus.aac.p.m4a"
 },
 {
  "title": "Унесенные ветром",
  "artist": "ASHY 43 & NIKER",
  "url": "https://music.apple.com/ru/album/%D1%83%D0%BD%D0%B5%D1%81%D0%B5%D0%BD%D0%BD%D1%8B%D0%B5-%D0%B2%D0%B5%D1%82%D1%80%D0%BE%D0%BC/6814519444?i=6814520185&uo=4",
  "preview": "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/36/2a/66/362a667c-479a-1545-5f0b-0ff02e88e9c5/mzaf_7001317408569426630.plus.aac.p.m4a"
 }
]
const player=$('#player'),feedback=$('#feedback')
const sound=$('#sound')
let active=3
player.volume=.35
async function startTrack(i){
 feedback.textContent=''
 if(active!==i||!player.src||player.error){
  player.pause()
  active=i
  player.src=tracks[i].preview
 }
 try{await player.play()}catch(e){
  if(e.name==='AbortError'||active!==i)return
  problem()
 }
}
function toggleTrack(i){
 if(active===i&&!player.paused){player.pause();return}
 startTrack(i)
}
sound.onclick=()=>toggleTrack(active)
function syncPlayer(){
 const playing=!player.paused&&!player.ended
 sound.classList.toggle('pause-icon',playing)
 sound.title=(playing?'Пауза':'Включить музыку')+' — '+tracks[active].title
 sound.setAttribute('aria-label',sound.title)
 $('#playback').textContent=playing?'Пауза':'Слушать'
 $('#playing').textContent=tracks[active].artist+' / '+tracks[active].title
 $('.vinyl').classList.toggle('playing',playing)
 all('#beats button').forEach((b,j)=>{
  const on=active===j&&playing
  b.setAttribute('aria-pressed',on)
  b.setAttribute('aria-label',(on?'Пауза — ':'Слушать отрывок — ')+tracks[j].title)
 })
}
function problem(){feedback.textContent='Не удалось загрузить отрывок. Открой трек в Apple Music по стрелке справа.';syncPlayer()}
tracks.forEach((song,i)=>{
 const row=document.createElement('div')
 row.className='song'
 const b=document.createElement('button')
 b.innerHTML='<em>'+String(i+1).padStart(2,'0')+'</em><strong>'+song.title+'</strong><i aria-hidden="true"></i>'
 b.title=song.artist
 b.onclick=()=>toggleTrack(i)
 const link=document.createElement('a')
 link.href=song.url;link.innerHTML='<svg class="mt-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19 19 5M5 5H19V19"/></svg>';link.target='_blank';link.rel='noopener'
 link.setAttribute('aria-label',song.artist+' — '+song.title+' в Apple Music')
 row.append(b,link);$('#beats').append(row)
})
player.onplay=player.onplaying=player.onpause=syncPlayer
player.onended=()=>startTrack((active+1)%tracks.length)
player.onerror=problem
player.ontimeupdate=()=>{
 const pct=player.duration?player.currentTime/player.duration*100:0
 $('#seek').value=pct*10
 $('.vinyl').setAttribute('aria-valuenow',Math.round(pct))
 $('#beats').style.setProperty('--pos',pct+'%')
}
syncPlayer()

