function embedFor(link){
 try{
 const u=new URL(link)
 const id=u.pathname.match(/^\/(?:video\/(?:private\/)?|play\/embed\/)([a-f0-9]{32})\/?$/i)
 if(id&&['rutube.ru','www.rutube.ru'].includes(u.hostname)){
 const key=u.searchParams.get('p')
 if(!key&&u.pathname.includes('/private/'))return ''
 return 'https://rutube.ru/play/embed/'+id[1]+'/'+(key?'?p='+encodeURIComponent(key):'')
 }
 const yt=youtubeID(link)
 return yt?'https://www.youtube-nocookie.com/embed/'+yt:''
 }catch{return ''}
}
const playlist = typeof songs!=='undefined' && Array.isArray(songs) ?
 songs.filter(x=>x && typeof x.title==='string' && typeof x.src==='string') : []
const videos = typeof live!=='undefined' && Array.isArray(live) ? live.filter(x=>x&&(x.src||x.url)) : []
const $=s=>document.querySelector(s)
function add(parent,tag,text=''){
 const el=document.createElement(tag)
 el.textContent=text
 parent.append(el)
 return el
}
const audio=$('audio'), tabs=[...document.querySelectorAll('.bar button')]
function clean(s){
 return s.normalize('NFC').replace(/\.(mp3|wav|m4a|flac|ogg|aac|mp4|mov|webm)$/i,'')
 .replace(/_(radio|voice|guitar|at|20\d\d|v\d+)$/i,'').replace(/_/g,' ')
 .replace(/\s*\((?:video|live|(?:duet )?f(?:ea)?t\.? .+?)\)/ig,' ')
 .replace(/\s+/g,' ').trim()
}
const normalize=s=>clean(s.split(' · ')[0]).toLowerCase().replace(/[’'‘]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const match=(r,t)=>(r.tracks.length?r.tracks:[r.name]).some(x=>normalize(x)===normalize(t))
function icon(kind){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 const path=document.createElementNS(svg.namespaceURI,'path')
 svg.setAttribute('viewBox','0 0 16 16')
 svg.setAttribute('width','1em')
 svg.setAttribute('height','1em')
 svg.setAttribute('aria-hidden','true')
 svg.style.verticalAlign='-0.13em'
 path.setAttribute('d',{arrow:'M3 13L13 3M4 3H13V12',play:'M3 1.5L14 8L3 14.5Z',pause:'M3 2H6.5V14H3ZM9.5 2H13V14H9.5Z'}[kind])
 path.setAttribute('fill',kind==='arrow'?'none':'currentColor')
 if(kind==='arrow'){
  path.setAttribute('stroke','currentColor')
  path.setAttribute('stroke-width','1.65')
  path.setAttribute('stroke-linecap','round')
  path.setAttribute('stroke-linejoin','round')
 }
 svg.append(path)
 return svg
}
function arrowLink(el){
 el.textContent=el.textContent.replace(/\s*\u2197$/,'')+' '
 el.append(icon('arrow'))
 return el
}
document.querySelectorAll('#links a').forEach(arrowLink)
const iconStyle=document.createElement('style')
iconStyle.textContent='.thumb:after{content:none!important}.thumb>.videoPlay{position:absolute;top:10px;left:10px;display:grid;place-items:center;width:34px;height:34px;color:white;background:#111b;border:1px solid #fff9;border-radius:50%;pointer-events:none}'
document.head.append(iconStyle)
function linksFor(el,title){
 el.replaceChildren()
 for(const r of releases.filter(r=>match(r,title))){
  arrowLink(add(el,'button',(r.tracks.length?'Альбом · ':'Сингл · ')+r.name)).onclick=()=>{
   if(cinema.open)closeVideo()
   if($('#release').open && opened===r)return
   details(r)
  }
 }
}
function theme(el,r){
 const hue=r?.tone??18
 el.style.setProperty('--accent','hsl('+hue+' 85% 73%)')
 el.style.setProperty('--glow','hsl('+hue+' 76% 57% / .22)')
}
function source(s){
 if(/^(https?:|blob:)/i.test(s))return s
 return (s.includes('/')?s:'media/'+s).split('/').map(encodeURIComponent).join('/')
}
// The queue belongs to the place where playback started.
const mainOrder=playlist.map((_,i)=>i)
let order=mainOrder, opened=null
function releaseOrder(r){
 const names=r.tracks.length?r.tracks:[r.name]
 return names.map(t=>playlist.findIndex(s=>normalize(s.title)===normalize(t))).filter(i=>i>=0)
}
let index=0
let albums=true
const statusLine=$('#status')
function stopSpin(){sync();document.body.classList.remove('playing')}
audio.onplaying=()=>{sync();document.body.classList.add('playing');statusLine.textContent=''}
audio.onpause=audio.onwaiting=audio.onemptied=stopSpin
audio.onended=()=>{
 stopSpin()
 const pos=order.indexOf(index)
 if(pos>=0&&pos+1<order.length)select(order[pos+1])
}
audio.addEventListener('play',()=>{
 if(!$('#release').open && audio.parentElement===$('#music') && audio.dataset.manual==='yes')order=mainOrder
 delete audio.dataset.manual
})
function manualPlay(){
 if(!$('#release').open)audio.dataset.manual='yes'
}
audio.addEventListener('pointerdown',manualPlay)
audio.addEventListener('keydown',manualPlay)
audio.onerror=()=>{
 stopSpin()
 const file=playlist[index]?.src
 statusLine.textContent=audio.error?.code===3?'Браузер не смог декодировать запись. Попробуй копию в MP3.':
 'Не удалось открыть «'+file+'». Проверь папку media, точное имя, апостроф и расширение. Если файл на месте, попробуй MP3.'
}
function select(i,play=true){
 delete audio.dataset.manual
 index=i
 const song=playlist[i]
 stopSpin()
 statusLine.textContent=''
 audio.preload=play?"metadata":"none"; audio.src=source(song.src)
 $('#current').textContent=song.title;linksFor($('#related'),song.title);sync()
 const release=releases.find(r=>!r.tracks.length&&match(r,song.title))||releases.find(r=>match(r,song.title))
 theme(document.documentElement,release)
 ;[...$('#queue').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 if(play)audio.play().catch(e=>{if(e.name==='NotAllowedError')statusLine.textContent='Нажми кнопку воспроизведения.'})
}
function queue(i=0,play=false){
 if(!playlist.length)return
 $('#music').hidden=$('#musicLink').hidden=false
 $('#queue').replaceChildren()
 playlist.forEach((s,j)=>add($('#queue'),'button',s.title).onclick=()=>toggle(j))
 select(i,play)
}
function sync(){
 const label=$('#now')
 if(label)label.textContent=(audio.paused?'На паузе · ':'Сейчас играет · ')+(playlist[index]?.title||'')
 for(const b of document.querySelectorAll('[data-play]'))b.replaceChildren(icon(+b.dataset.play===index&&!audio.paused?'pause':'play'),' '+playlist[b.dataset.play].title)
}
function toggle(i,scope=mainOrder){
 order=scope
 delete audio.dataset.manual
 if(scope!==mainOrder)attachPlayer()

 if(index!==i||audio.error)return select(i)
 if(audio.paused)audio.play().catch(()=>{statusLine.textContent='Не удалось запустить запись. Проверь файл в media.'})
 else audio.pause()
}
const cinema=$('#cinema'),film=$('#cinema video')
function closeVideo(){film.pause();cinema.close()}
cinema.onclose=()=>{cinema.querySelector("iframe")?.remove();film.hidden=false;film.pause();film.removeAttribute('src');film.load()}
$('#exit').onclick=closeVideo
function watch(v){
 audio.pause()
 $('#cinema p').textContent=v.title
 linksFor($('#cinema div'),v.title)
 if(v.embed){
  film.hidden=true
  const frame=document.createElement('iframe')
  frame.title=v.title
  frame.allow='clipboard-write; autoplay; fullscreen; picture-in-picture; encrypted-media'
  frame.allowFullscreen=true
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.src=v.embed
  film.after(frame)
  cinema.showModal()
  return
 }
 film.hidden=false
 film.onerror=()=>{if(film.hasAttribute('src'))$('#cinema p').textContent='Не удалось открыть '+v.title+'. Проверь путь или попробуй MP4 (H.264 / AAC).'}
 film.src=source(v.src)
 cinema.showModal()
 film.play().catch(()=>{})
 
}
function gallery(){
 const clips=$('#clips')
 clips.replaceChildren()
 $('#concert').hidden=$('#liveLink').hidden=!videos.length
 videos.forEach(v=>{
  const box=add(clips,'div')
  const link=typeof youtubeLinks==='undefined'?'':youtubeLinks[clean(v.title)]?.trim()
  v.embed=embedFor(link||v.url||v.src)
  const external=!v.embed&&v.url
  const b=add(box,external?'a':'button')
  b.className='thumb'
  if(link&&!v.embed)b.onclick=()=>alert("Проверь ссылку RUTUBE или YouTube для "+v.title)
  else if(external)b.href=v.url
  else b.onclick=()=>watch(v)
  const r=releases.find(r=>!r.tracks.length&&match(r,v.title))||releases.find(r=>match(r,v.title))
  const img=add(b,'img')
  img.src=r?.image||'at.svg';img.alt='';img.loading='lazy'
  const mark=add(b,'span');mark.className='videoPlay';mark.append(icon('play'))
  add(b,'strong',v.title)
  linksFor(add(box,'div'),v.title)
 })
}
function cover(parent,r){
 const c=add(parent,r.image?'img':'div',r.image?'':'AT.')
 c.className='cover'
 if(r.image)Object.assign(c,{src:r.image,alt:'',loading:'lazy'})
}
const norm=s=>s.toLowerCase().replace(/[’']/g,'').trim()
function movePlayer(parent,anchor=null){
 if(audio.parentElement===parent)return
 const playing=!audio.paused&&!audio.ended
 for(const node of [audio,statusLine]){
  if(parent.moveBefore && node.isConnected)parent.moveBefore(node,anchor)
  else parent.insertBefore(node,anchor)
 }
 if(playing&&audio.paused)audio.play().catch(()=>{})
}
function attachPlayer(){
 const dock=$('#releasePlayer')
 if(dock){dock.hidden=false;movePlayer(dock)}
}
function restore(){
 opened=null
 movePlayer($('#music'),$('#related'))
}
$('#release').onclose=restore
function details(r){
 restore()
 opened=r
 theme($('#release'),r)
 const panel=$('article')
 panel.replaceChildren()
 cover(panel,r)
 add(panel,'h2',r.name)
 if(r.artist)add(panel,'p',r.artist)
 
 const scoped=releaseOrder(r)
 const dock=add(panel,'div')
 dock.id='releasePlayer'
 dock.hidden=true
 add(dock,'p').id='now'
 const list=r.tracks.length?add(panel,'ol'):panel
 for(const title of r.tracks.length?r.tracks:[r.name]){
  const row=add(list,r.tracks.length?'li':'div')
  const i=scoped.find(n=>normalize(playlist[n].title)===normalize(title))
  const clips=videos.filter(v=>normalize(v.title)===normalize(title))
  if(i!==undefined){
   const b=add(row,'button')
   b.dataset.play=i
   b.onclick=()=>toggle(i,scoped)
  }else if(r.tracks.length)add(row,'span',title).className='trackName'
  for(const v of clips){
   const liveButton=add(row,'button','▷ Live')
   liveButton.className='liveAction'
   liveButton.setAttribute('aria-label','Live · '+title)
   liveButton.onclick=()=>watch(v)
  }
 }
 if(scoped.includes(index)&&(!audio.paused||audio.currentTime>0)){
  order=scoped
  attachPlayer()
 }
 sync()
 add(panel,'p','Профили Andrew Tomilin')
 const links=$('nav').cloneNode(true);links.removeAttribute('id');panel.append(links)
 if(!$('#release').open)$('#release').showModal()
 $('#release').scrollTop=0
}
function render(){
 const query=norm($('input[type=search]').value),grid=$('#grid')
 grid.replaceChildren()
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',!query&&albums===(i===0)))
 grid.classList.toggle('albums',albums&&!query)
 for(const r of releases){
 if(query?!norm([r.name,r.artist,...r.tracks].join(' ')).includes(query):!!r.tracks.length!==albums)continue
 const card=add(grid,'button')
 theme(card,r)
 cover(card,r)
 card.append(r.name)
 add(card,'p',r.tracks.length?'Альбом · '+r.tracks.length+' трек.':r.artist||'Сингл')
 card.onclick=()=>details(r)
 }
 if(!grid.children.length)add(grid,'p','Ничего не найдено')
}
tabs.forEach((b,i)=>b.onclick=()=>{albums=i===0;$('input[type=search]').value='';render()})
$('input[type=search]').oninput=render
render()

queue()
gallery()
