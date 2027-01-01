const $=id=>document.getElementById(id)
const video=$('movie'), seek=$('seek')
let ua=false, model=false, render, frame, start, pos=0
function labels(){
 $('mars').textContent=ua?'Марс-2027 →':'Mars-2027 →'
 document.documentElement.lang=ua?'uk':'en'
 $('en').ariaPressed=String(!ua)
 $('uk').ariaPressed=String(ua)
 $('videoMode').ariaPressed=String(!model)
 $('modelMode').ariaPressed=String(model)
 $('videoMode').textContent=ua?'Відео':'Video'
 $('note').textContent=ua?'Модель v2.0 · Сила й тиск розрахункові':'Model v2.0 · Force and pressure are estimates'
 $('save').href=video.src
 $('pdf').textContent=ua?'Розрахунки (EN)':'Engineering note'
 seek.ariaLabel=ua?'Час':'Time'
 $('full').ariaLabel=ua?'На весь екран':'Fullscreen'
 $('chapters').replaceChildren()
 for(const [t,en,uk] of [[0,'Start','Початок'],[11,'Late gust','Пізній порив'],[15,'Crosswind','Боковий вітер'],[19,'Arm sway','Коливання клешень'],[23,'Autopilot','Автопілот']]){
  const button=document.createElement('button')
  button.textContent='0:'+String(t).padStart(2,'0')+'  '+(ua?uk:en)
  button.onclick=()=>{if(model){jump(t);pause();run()}else{video.currentTime=t;video.play().catch(()=>{})}}
  $('chapters').append(button)
 }
}
function jump(t){
 pos=Math.max(0,Math.min(45,t));start=performance.now()-1000*pos
 draw()
}
function draw(){
 render(pos,ua);seek.value=pos
 $('time').textContent=pos.toFixed(2)+' / 45 s'
}
function pause(){cancelAnimationFrame(frame);frame=null;$('play').textContent='▶';$('play').ariaLabel=ua?'Пуск':'Play'}
function tick(now){
 pos=Math.min(45,Math.max(0,(now-start)/1000));draw()
 if(pos<45)frame=requestAnimationFrame(tick);else pause()
}
function run(){
 if(pos>=45)pos=0
 start=performance.now()-1000*pos
 $('play').textContent='Ⅱ';$('play').ariaLabel=ua?'Пауза':'Pause';frame=requestAnimationFrame(tick)
}
$('play').onclick=()=>frame?pause():run()
seek.oninput=()=>jump(+seek.value)
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('model').requestFullscreen()
$('modelMode').onclick=async()=>{
 if(model)return
 $('modelMode').disabled=true
 $('status').textContent=ua?'Завантаження 3D…':'Loading 3D…'
 try{
  render=(await import('./film.js')).render
  jump(video.currentTime)
  const playing=!video.paused
  video.pause();video.hidden=true;model=true;$('model').hidden=false
  labels();pause();if(playing)run()
  $('status').textContent=''
 }catch(e){console.error(e);$('status').textContent=ua?'3D недоступне. Перевірте WebGL.':'3D unavailable. Check WebGL support.'}
 finally{$('modelMode').disabled=false}
}
$('videoMode').onclick=()=>{
 if(!model)return
 const playing=!!frame
 pause();model=false;$('model').hidden=true;video.hidden=false
 video.currentTime=pos;labels();if(playing)video.play().catch(()=>{})
}
function language(next){
 if(next===ua)return
 ua=next
 const t=model?pos:video.currentTime, resume=!model&&!video.paused
 video.autoplay=false
 video.src='media/Starship-v2.0-'+(ua?'UA':'EN')+'.mp4'
 video.currentTime=t
 if(resume)video.play().catch(()=>{})
 if(model)draw()
 labels()
}
if(portalLanguage.preferred()==='uk')language(true)
$('uk').onclick=()=>{portalLanguage.remember('uk');language(true)}
$('en').onclick=()=>{portalLanguage.remember('en');language(false)}
labels()
