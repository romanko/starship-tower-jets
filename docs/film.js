const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(40,1,.02,500),R=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true,alpha:true}),el=R.domElement
R.setPixelRatio(1);R.setScissorTest(true)
const group=p=>{let g=new T.Group;p.add(g);return g},ship=group(S),tower=group(S)
function mesh(p,g,c,x=0,y=0,z=0){
 let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,metalness:.24,roughness:.48}));p.add(m);m.position.set(x,y,z);return m
}
const box=(p,c,x,y,z,a,b,d)=>mesh(p,new T.BoxGeometry(a,b,d),c,x,y,z)
const steel=0x3e5366,amber=0xff942f,dark=0x253647
for(let [n,[v,i]] of Object.entries(await (await fetch('model.json')).json())){
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));g.setIndex(i);g.computeVertexNormals()
 let fixed=/Tower|Vertical/.test(n)
 let m=mesh(fixed?tower:ship,g,fixed?steel:n.startsWith('Star')?0xb2c0ce:dark)
 if(n.includes('crosshead')){m.position.y=28;m.scale.x=1.65;m.scale.z=1.75;m.position.z=6}
 if(/^Tower (upright|crossmember|diagonal)|^Vertical carriage guide/.test(n)){
  const lower=m.clone();lower.position.y=-62;tower.add(lower)
 }
 if(n.includes('footing'))m.position.y=-62
}
S.add(new T.HemisphereLight(0xe0efff,0x8999bb,1.7))
for(let [x,z,c] of [[8,6,0xfff1da],[-6,-6,0x7fcaff]]){
 let l=new T.DirectionalLight(c,2.4);l.position.set(x,8,z);S.add(l)
}
const H=45.36,parts=[],flames=[]
let mas=true
function beam(p,a,b,w,col=steel){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),mid=u.clone().lerp(v,.5)
 let m=box(p,col,...mid.toArray(),w,u.distanceTo(v),w)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
}
for(let s of [-1,1]){let flame=group(ship);flame.position.set(s*.94,7,0);flames.push(flame)
 for(let j=0;j<3;j++){
  let len=14-j*3,m=mesh(flame,new T.CylinderGeometry(.82-j*.12,.1,len,28),0xffffff,0,-len/2,0)
  m.material=new T.MeshBasicMaterial({color:[0xa181ff,0xffb770,0xffffee][j],transparent:true,opacity:[.33,.65,.98][j],depthWrite:false,blending:T.AdditiveBlending})
 }
}
import {simulate} from './physics.mjs'
const data=await(await fetch('r10.json')).json()
tower.position.z=-17
const teal=0x28cab9,blue=0x3989d4,V=T.Vector3
for(const s of [-1,1]){
 const pivot=group(S),arm=group(pivot),gas=group(arm)
 pivot.position.set(6.65*s,H,-20);arm.position.z=20
 const deck=box(arm,steel,0,-.175,-4.61,4,.35,32.78)
 box(arm,dark,0,-6.675,0,.4,.35,20)
 const edge=box(arm,amber,-s*1.96,-.17,-4.61,.09,.17,32.78)
 mesh(arm,new T.CylinderGeometry(1,1,4,24),steel,0,-2,-20)
 for(let k of [-1,1]){
  for(let j=0;j<=4;j++){
   const z=10-j*5
   beam(arm,[k*.05,-6.67,z],[k*1.85,-.18,z],.28)
   beam(arm,[k*.05,-6.67,z],[k*1.85,-.18,z-5],.29)
  }
  beam(arm,[0,-6.67,-10],[0,-9,-20],.37)
  beam(arm,[0,-9,-20],[k*1.85,-.18,-15],.32)
  beam(arm,[0,-9,-20],[k*1.85,-.18,-20],.32)
 }
 box(ship,steel,s*4.67,.52+H,1.35,1.38,1.04,1.02)
 box(ship,dark,s*5.08,.09+H,1.35,.75,.18,1.09)
 const outlets=[]
 for(let level of [1,2]){
  let Y=level===2?-.565:-7.065,col=level===2?teal:blue
  const zMid=level===1?0:-2.9,len=level===1?20:26.8
  box(gas,dark,0,Y,zMid,.40,.43,len)
  if(level===1)beam(gas,[0,Y,-10],[0,Y-2.33,-20],.36,col)
  box(gas,col,0,Y-.215,zMid,.27,.035,len)
  for(let z of [-12.35,-15.05]){
   let tank=mesh(gas,new T.CapsuleGeometry(.27,1.39,8,20),col,0,Y-.26-(level===1?(-10-z)*.233:0),z)
   tank.rotation.x=Math.PI/2
   for(let dz of [-.54,.54])mesh(gas,new T.CylinderGeometry(.28,.28,.11,24),steel,0,Y-.26-(level===1?(-10-z)*.233:0),z+dz).rotation.x=Math.PI/2
  }
 }
 for(let jet of data.jets.filter(j=>Math.sign(j[5])===s)){
  let [id,armId,row,n,X,Y,Z,a,b,ux,uy,uz]=jet
  const dir=new V(uy,uz,-ux).normalize(),origin=new V(0,Z-6.85,10-X)
  const nozzle=group(gas);nozzle.position.copy(origin);nozzle.quaternion.setFromUnitVectors(new V(0,1,0),dir)
  mesh(nozzle,new T.CylinderGeometry(.18,.115,.45,24),row===2?teal:blue,0,.22)
  const mouth=mesh(nozzle,new T.CylinderGeometry(.135,.135,.02,24),dark,0,.455)
  mesh(nozzle,new T.CylinderGeometry(.215,.215,.12,16),0xf6a631,0,.18)
  const spot=mesh(gas,new T.SphereGeometry(1,18,12),0xff9521)
  spot.material=new T.MeshBasicMaterial({color:0xff9828,transparent:true,opacity:.46,depthWrite:false})
  const plume=group(nozzle)
  const cone=mesh(plume,new T.CylinderGeometry(.106,.012,1,24,1,true),teal,0,.5)
  cone.material=new T.MeshBasicMaterial({color:0x008cff,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide})
  beam(plume,[0,0,0],[0,1,0],.038,0x007bfa)
  outlets.push({jet,plume,mouth,origin,dir,spot})
 }
 parts.push({edge,deck,pivot,gas,s,outlets})
}
data.motion=await(await fetch('motion.json')).json()
import {runs} from './scenes.mjs'
const histories=runs.map(([i,p])=>[0,1].map(m=>simulate(data,i,p,m)))
const W=960,B=756,ctx=document.getElementById('screenFilm').getContext('2d'),ink='#0a2439',mint='#006e84',red='#bf2548',green='#03776c'
R.setSize(1920,B);C.aspect=W/B;C.updateProjectionMatrix()
const [paper,stamp]=await Promise.all(['body.png','dtm103.png'].map(async name=>{let im=new Image;im.src=name;await im.decode();return im}))
const pageArt=document.createElement('canvas')
pageArt.width=1920;pageArt.height=1080
const paintArt=pageArt.getContext('2d')
paintArt.fillStyle=paintArt.createPattern(paper,'repeat');paintArt.fillRect(0,0,1920,1080)
paintArt.fillStyle='#fffdf752';paintArt.fillRect(0,0,1920,1080)
const logo=document.createElement('canvas');logo.width=202;logo.height=184
const lg=logo.getContext('2d');lg.imageSmoothingQuality='high';lg.drawImage(stamp,0,0,202,184)
function page(){ctx.drawImage(pageArt,0,0)}
const marker=mesh(S,new T.SphereGeometry(.48,20,16),0xff2744)
marker.material=new T.MeshBasicMaterial({color:0xff193b,depthTest:false,transparent:true});marker.renderOrder=12
const exhaust=mesh(ship,new T.CylinderGeometry(.55,.12,5,18),0xffffff,5.6,17,2)
exhaust.rotation.z=-1.48;exhaust.rotation.x=.5;exhaust.material.transparent=true;exhaust.material.opacity=.45
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function text(s,x,y,size,col=ink,bold=550,align='left',max=1840){
 ctx.fillStyle=col;ctx.font=bold+' '+size+'px system-ui';ctx.textAlign=align;ctx.fillText(s,x,y,max)
}
const ghost=new T.MeshBasicMaterial({color:0x008fce,wireframe:true,transparent:true,opacity:.038,depthWrite:false})
function draw(q,j,i,t){
 const view=i===3?1:3, wide=i<2, width=i===1?1312:wide?1920:960, x0=i===1?608:j*960; C.aspect=width/B;C.updateProjectionMatrix();ship.visible=i!==1
 for(const {edge,pivot,gas,deck,s,outlets} of parts){
  pivot.position.x=6.65*s+q.offset;pivot.rotation.y=s*q.angle;gas.visible=i===1||!!j;const slide=i===1?1-T.MathUtils.smoothstep(t,s<0?.36:.6,s<0?2.14:2.38):0
  gas.position.set(-slide*28,-slide*3.8,slide*4)
  if(i===1)gas.position.y-=1.6*Math.sin(Math.PI*slide)
  edge.material.color.set(q.hit&&q.side===s?0xfb1232:0x129d89)
  deck.material.transparent=view===1;deck.material.opacity=view===1?.28:1;deck.material.depthWrite=view!==1
  for(const {jet,plume,mouth,origin,dir,spot} of outlets){
   const a=q.jets.find(o=>o.id===jet[0]);plume.visible=!!a;mouth.material.emissive.setHex(a?0xffbe32:0)
   spot.visible=!!a&&i>1&&j===1&&a.load>.01
   if(a){plume.scale.setScalar(a.length);spot.position.copy(origin).addScaledVector(dir,a.length)
    spot.scale.setScalar(a.sigma*1.35);spot.material.opacity=Math.min(.82,.21+a.load*.047)}
   if(i===1){plume.visible=t>2.44&&((jet[0]+Math.floor(t*6))%4!==0);plume.scale.setScalar(2+.5*Math.sin(t*21));mouth.material.emissive.setHex(0x00cbff)}
  }
 }
 marker.visible=false
 marker.position.set(q.offset+q.side*(4.65+(20-q.x)*Math.sin(q.angle))/Math.cos(q.angle),H+q.dz,-q.x)
 ship.rotation.z=-q.a;ship.position.set(q.y-33*Math.sin(q.a),q.h+33*(1-Math.cos(q.a)),-q.x)
 exhaust.visible=!i&&t<3.2
 for(const f of flames)f.scale.y=Math.min(1,(5.5-t)*3)
 const f=T.MathUtils.smoothstep(t,0,3.25)
 const [yaw,pitch,r,y]=[[.49,-.21,26,44],[.67,-.38,42,40],[.65,-.32,35,43],[.21,1.02,48,44],[-.74,-.14,34,43],[-.34,-.64,35,42]][i]
 C.position.set(r*Math.sin(yaw)*Math.cos(pitch),y+r*Math.sin(pitch),r*Math.cos(yaw)*Math.cos(pitch));C.lookAt(0,y,0)
 R.setScissor(x0,0,width,B);R.setViewport(x0,0,width,B);R.render(S,C)
 const pt=marker.position.clone().project(C)
 q.screen=[x0+(pt.x+1)*width/2,134+(1-pt.y)*B/2]
 if(false){
  const save=ship.position.clone(),rot=ship.rotation.z
  ship.position.x+=q.vy*.24-33*.24*q.w;ship.position.y-=q.vz*.24;ship.rotation.z-=q.w*.24
  const hidden=[]
  ship.traverse(m=>{if(m.isMesh&&m.material.transparent){hidden.push(m);m.visible=false}})
  for(const p of parts)p.pivot.visible=false
  tower.visible=false;S.overrideMaterial=ghost;R.autoClear=false;R.render(S,C);R.autoClear=true;S.overrideMaterial=null
  for(const p of parts)p.pivot.visible=true
  tower.visible=true;for(const m of hidden)m.visible=true
  ship.position.copy(save);ship.rotation.z=rot
 }
}
import {roadster} from './roadster.js'
const car=roadster(T)
let ua=false
const tr=(a,b)=>ua?b:a
const summary=await(await fetch('summary.json')).json()
const titles=[['01   Late gust   /   22 m/s','01   Пізній порив   /   22 м/с'],['02   Crosswind   /   18 m/s','02   Боковий вітер   /   18 м/с'],['03   Arm sway + drift + tilt','03   Коливання клешень, знос і нахил']]
const num=v=>v.toFixed(1).replace('.',ua?',':'.')
function prepare(sec){
 if(sec<3){const q=histories[1][0][Math.round(250+sec*100)];draw(q,0,0,q.t);return {id:0,u:sec,qs:[q]}}
 if(sec<7){
  let u=(sec-3)*.75;draw(histories[0][1][330],0,1,u)
  R.setScissor(0,0,608,B);R.clear();R.setViewport(0,0,608,380);R.render(...car(u))
  return {id:1,u}
 }
 if(sec<11)return {id:2,u:sec-7}
 if(sec>=23)return {id:sec<30?4:sec<35?5:sec<40?6:7,u:sec}
 let i=Math.floor((sec-11)/4),u=sec-11-4*i,k=Math.min(550,250+Math.round(u*100))
 const qs=histories[i].map(h=>h[k])
 qs.forEach((q,j)=>draw(q,j,[2,4,5][i],q.t))
 return {id:3,i,u,qs,k}
}
function paint({id,u,i,qs,k},local){
 ua=local
 page()
 const gold='#a25c11',blue='#047390',navy='#102f44'
 const t=(en,uk,x,y,n,c=ink)=>text(tr(en,uk),x,y,n,c,740,'center',1770)
 const pill=(x,y,w,h,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
 const line=(x,y,a,b,c,w)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
 const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 function burst(x,y,r){
  ctx.beginPath();for(let n=0;n<24;n++){let a=n*Math.PI/12,d=n%2?r*.51:r;ctx.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}
  ctx.closePath();ctx.fillStyle='#ffda52';ctx.fill();ctx.lineWidth=6;ctx.strokeStyle=red;ctx.stroke()
 }
 function head(a,b){
  text(tr(a,b),54,91,70,ink,820,'left',1240)
  text(tr('MODEL   /   v2.0','МОДЕЛЬ   /   v2.0'),1685,80,32,mint,750,'right')
  rect(0,131,1720,4,'#c59859')
 }
 if(id===0){
  ctx.drawImage(el,0,134)
  head('Can Starship avoid a scrape?','Як уникнути тертя об клешні?')
  if(qs[0].first!==null){let [x,y]=qs[0].screen
   line(x,y,x+188,y-115,red,6);burst(x,y,43)
   pill(x+170,y-177,328,86,20,red);t('CONTACT','КОНТАКТ',x+334,y-117,51,'white')}
  t('What if the tower could steer Starship?','А якщо вежа допоможе керувати кораблем?',960,1009,68,mint)
 }else if(id===1){
  ctx.drawImage(el,0,134);head('Roadster idea × 4','Ідея Roadster × 4')
  rect(0,134,608,756,navy)
  for(let j=0;j<4;j++)ctx.drawImage(el,0,B-380,608,380,6+j%2*298,207+Math.floor(j/2)*206,298,186)
  t('4 × 10 cold-gas jets','4 × 10 газових сопел',304,729,53,'#92ecf9')
  t('Put the jets on the chopsticks.','Встановімо сопла на клешнях.',960,1008,76,mint)
 }else if(id===2){
  diagram(6,u)
  head('One autopilot. Two controls.','Один автопілот. Два канали.')
  text(tr('On Starship','На кораблі'),992,350,47,mint,700)
  text(tr('Landing engines','Посадкові двигуни'),992,442,76,ink,800,'left',855)
  rect(992,509,800,4,'#bb9564')
  text(tr('On the tower','На вежі'),992,618,47,mint,700)
  text(tr('4 × 10 cold-gas jets','4 × 10 газових сопел'),992,710,78,ink,800,'left',855)
  text(tr('No new thrusters on board.','Без нових сопел на борту.'),992,872,52,gold,700,'left',848)
 }else if(id===3){
  ctx.drawImage(el,0,134);head(...titles[i])
  rect(0,134,1920,80,'#fffdf6');rect(958,134,4,946,'#b2aea2')
  qs.forEach((q,j)=>{
   const x=j*960,hit=q.first!==null,c=hit?red:green
   text(tr('Tower jets ','Сопла вежі ')+(j?tr('ON','УВІМК.'):tr('OFF','ВИМК.')),x+44,194,51,j?blue:ink,810)
   if(hit){pill(x+532,144,248,60,16,red);t('CONTACT','КОНТАКТ',x+656,187,38,'white')}
   const h=histories[i][j],lowest=h.slice(0,k+1).reduce((a,b)=>a.gap<b.gap?a:b)
   const sample=lowest, gap=Math.max(0,sample.gap),d=Math.min(258,gap*1300)
   const cut=x+300,y=655
   pill(x+35,y,890,179,20,'#fffdf7f5')
   text(tr('MIN GAP','МІН. ЗАЗОР'),x+64,y+57,40,ink,730)
   rect(x+69,y+85,231,67,navy);rect(cut+d,y+85,592-d,67,'#9cabb4')
   rect(cut-5,y+85,6,67,gap?gold:red);rect(cut+d,y+85,7,67,gap?mint:red)
   if(gap)line(cut,y+118,cut+d,y+118,mint,5)
   else burst(cut,y+118,34)
   text(num(Math.max(0,q.minimum)*100)+tr(' cm',' см'),x+889,y+63,66,c,810,'right')
   rect(x,850,960,8,c)
  })
  const q=qs[1]
  rect(0,858,1920,222,navy)
  text(tr('ON STARSHIP','ДІЯ НА STARSHIP'),52,952,39,'#8ee4dc',820)
  text(tr('Tower jets','Сопла вежі'),52,1017,40,'white',650)
  ;[tr('Peak force','Пік сили'),tr('Est. peak local pressure','Оцінка піку місцевого тиску'),tr('Gas left','Залишок газу')].forEach((label,j)=>{
   const x=[625,1155,1690][j]
   text(label,x,928,38,'#a4dedc',660,'center',j===1?626:340)
   text([num(q.peakF)+tr(' kN',' кН'),num(q.peakP)+tr(' kPa',' кПа'),Math.round(100*(1-q.used/1141))+'%'][j],x,1032,79,'white',780,'center')
  })
 }else if(id===4){
  const q=summary.runs[0]
  head('01   What reaches the hull?','01   Що діє на корпус?')
  t('200 t ship   /   160 ms command cycle   /   50% normal momentum transfer assumed','Маса 200 т   /   Команди кожні 160 мс   /   Припускаємо передачу 50% нормального імпульсу',960,224,43,mint)
  const h=histories[0][1]
  for(let j=0;j<2;j++){
   const x=66+j*920
   pill(x,285,870,355,26,navy)
   text(j?tr('Local pressure · estimated peak','Локальний тиск · оцінка піку'):tr('Force · peak on hull','Сила · пік на корпусі'),x+42,353,42,'#9ee9dd',700)
   text(num(j?q.peakP:q.peakF)+(j?tr(' kPa',' кПа'):tr(' kN',' кН')),x+42,463,88,'white',800)
   if(j)text(tr('Assumed jet spread','Прийняте розсіювання'),x+825,453,31,'#9ee9dd',600,'right')
   else text((q.peakF/200).toFixed(2)+tr(' m/s²',' м/с²'),x+825,453,52,'#9ee9dd',600,'right')
   for(let n=0;n<=550;n++){
    const a=h[n],v=j?Math.exp(-.5*((n-275)/66)**2):Math.hypot(a.fx,a.fy)/q.peakF
    rect(x+42+n*1.42,595-v*98,1.6,v*98,'#74d8cc')
   }
   text(j?tr('Gaussian footprint','Гаусів профіль тиску'):tr('Time   0–5.5 s','Час   0–5,5 с'),x+435,628,25,'white',600,'center')
  }
  ;[tr('Net impulse','Сумарний імпульс'),tr('Air used','Витрата повітря'),tr('Ideal jet energy','Ідеальна енергія струменів')].forEach((s,j)=>{
   let x=345+600*j;text(s,x,761,42,mint,720,'center',570)
   text([num(q.net)+tr(' kN·s',' кН·с'),Math.round(q.used)+tr(' kg',' кг'),num(q.energy)+tr(' MJ',' МДж')][j],x,865,78,ink,800,'center')
  })
  t('Initial air supply   1,141 kg at 300 bar   •   Jets active for '+num(q.active_s)+' s','Початковий запас   1 141 кг за 300 бар   •   Сопла активні '+num(q.active_s)+' с',960,1000,46,gold)
 }else if(id===5){
  head('160 matched approaches','160 парних заходів')
  const [r,lo,hi]=summary.grid
  t('Hull contacts with the catch arms','Контакти обшивки з клешнями',960,272,68)
  ;[r.avoided+r.hitBoth,r.added+r.hitBoth].forEach((v,j)=>{
   let y=367+j*184
   text(j?tr('Jets ON','Із соплами'):tr('Jets OFF','Без сопел'),85,y+78,54,ink,740)
   rect(492,y,1080,106,'#d9d7cb');rect(492,y,v*1080/160,106,j?mint:red)
   text(v+' / 160',1843,y+82,64,ink,820,'right')
  })
  t('Contacts avoided at assumed momentum transfer','Скількох контактів вдалося уникнути за різної передачі імпульсу',960,790,46,mint)
  ;[lo,r,hi].forEach((a,j)=>text(a.eta*100+'%  →  '+a.avoided+' / 83',370+590*j,909,61,ink,810,'center'))
  t('Scenario grid   •   10 kN onboard assist assumed   •   No flight data','Сітка сценаріїв   •   Умовна бортова корекція 10 кН   •   Без льотних даних',960,1024,39,gold)
 }else if(id===6){
  head('What could this unlock?','Які можливості це відкриває?')
  const rows=ua?['Додаткове керування без нових сопел на борту','Точніше захоплення → потенційно менші клешні','Ширший діапазон погодних умов для посадки','Менше пошкоджень → швидша підготовка до старту']:['More control without adding thrusters to Starship','Tighter alignment could allow smaller arms','A wider weather window for landing','Fewer scrapes could shorten turnaround']
  rows.forEach((s,j)=>{const y=300+j*179;text('0'+(j+1),90,y,53,mint,800);text(s,247,y,62,ink,720,'left',1560);rect(90,y+53,1710,3,'#c1b6a2')})
  t('Potential benefits to verify','Ці можливості потребують перевірки',960,1010,47,gold)
 }else{
  t('One arm. Measure force and map hull pressure.','Одна клешня. Виміряймо силу й розподіл тиску на корпусі.',960,241,59,mint)
  rect(823,324,274,6,gold)
  t('How fast could the Roadster thruster team','Як швидко команда газової системи Roadster',960,498,77)
  t('test this on one chopstick?','могла б випробувати це на одній клешні?',960,616,81)
  t('Why not, Elon? :)','Чому ні, Ілоне? :)',960,862,95,mint)
 }
 ctx.save();ctx.globalCompositeOperation='multiply';ctx.drawImage(logo,1726,5,184,167);ctx.restore()
}

function diagram(id,u){
 const line=(a,b,c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
 const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 const stage=0,progress=0;ctx.save();const metal=ctx.createLinearGradient(382,0,562,0)
 ;['#67869c','#e6f3ff','#8ca3b8','#48617b'].forEach((c,i)=>metal.addColorStop(i/3,c))
 ctx.beginPath();ctx.moveTo(382,854);ctx.lineTo(382,405);ctx.quadraticCurveTo(382,250,472,184);ctx.quadraticCurveTo(562,250,562,405);ctx.lineTo(562,854);ctx.closePath();ctx.fillStyle=metal;ctx.fill()
 for(let n=0;n<12;n++)rect(382,420+n*36,180,2,'#4b69798c')
 if(stage===3){
  ctx.save();ctx.beginPath();ctx.rect(382,390,180,425);ctx.clip()
  for(let s of [-1,1])for(let y of [521,688]){
   const x=472+87*s,rad=83+progress*55,g=ctx.createRadialGradient(x,y,0,x,y,rad)
   g.addColorStop(0,progress>.28?'#0ae9ff':'#ffb43c');g.addColorStop(.57,'rgba(0,149,239,'+progress+')');g.addColorStop(1,'#ff982300')
   rect(x-rad,y-rad,rad*2,rad*2,g)
  }
  ctx.restore()
 }
 ctx.restore()
 const shrink=0,phase=(u*1.55)%1
 const pulse=(x,y)=>{line([472,338],[x,y],'#075642',8);line([472,338],[x,y],'#27d688',3)
 for(let i=0;i<3;i++){const t=(phase+i/3)%1;dot(472+(x-472)*t,338+(y-338)*t,10,"#07bc6d")}}
 for(let s of [-1,1]){
  const x=472+s*226,end=472+s*(405-96*shrink)
  for(let y of [494,661])line([x,y],[end,y],'#aec7d8',18)
  for(let n=0;n<4;n++)line([x+(end-x)*n/4,n%2?661:494],[x+(end-x)*(n+1)/4,n%2?494:661],'#829eb3',10)
  for(let rail of [494,661]){
   const y=rail+27,active=s===(Math.floor(u*1.45)%2?1:-1)
   rect(Math.min(x,end),rail+9,Math.abs(end-x),12,'#315a72')
   rect(x-17,rail+9,34,36,active?'#0078a8':'#53748c')
   if(!active||stage===5)continue
   line([x-s*17,y],[472+s*91,y], 'rgba(0,133,242,'+(.32+.42*phase)+')',20)
   pulse(x,y)
  }
  ctx.save();if(stage===5)ctx.translate(0,-115*progress);const ex=472+s*46
  rect(ex-24,845,48,45,'#506d80');if(stage!==5)pulse(ex,862)
  const plume=ctx.createLinearGradient(0,890,0,1020);plume.addColorStop(0,'#fffbd7');plume.addColorStop(.45,'#ff9652');plume.addColorStop(1,'#ff753300')
  line([ex,890],[ex,1002+15*Math.sin(u*40)],plume,37);ctx.restore()
 }
 ctx.save();if(stage===5)ctx.translate(0,-115*progress);rect(310,305,324,66,mint);text(tr('AUTOPILOT','АВТОПІЛОТ'),472,351,38,'white',850,'center');ctx.restore()
 text(tr('Tower jets','Сопла вежі'),695,781,34,mint,680,'center')
 if(stage===3)text(tr('Cooling concept','Можливе охолодження'),472,1050,32,mint,750,'center')
 if(stage===4)for(const x of [200,744]){
  ctx.beginPath();ctx.arc(x,600,134+8*Math.sin(u*9),0,2*Math.PI);ctx.strokeStyle='#c08016';ctx.lineWidth=6;ctx.stroke()
 }
 if(stage<3)text(tr('Engines','Двигуни'),665,925,34,'#af5300',680,'center')
 }

export function render(time,uk){paint(prepare(time),uk)}
