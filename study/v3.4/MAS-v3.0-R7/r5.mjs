import {estimate,below} from './pressure.mjs'
import {effect,geometry} from './field.mjs'
const clip=(v,b)=>Math.max(-b,Math.min(b,v))
const attitude=(a,w)=>clip(-2*a-2.4*w,.024)
// Profile at the two deck faces and at the shoulder of the conical segment.
export function clearance(y,a,h,angle=0,x=0){
 const c=Math.cos(a),s=Math.sin(a),L=12.36-h
 let gap=99,side,dz
 for(const k of [-1,1]){
  const shoulder=9.88*c-k*4.5*s-L
  for(const d of [0,-.35,Math.max(-.35,Math.min(0,shoulder))]){
   const slope=d>shoulder?.135/2.6:0
   const u=(L+d+k*(4.5+slope*9.88)*s)/(c+k*slope*s)
   const g=(4.65+(20-x)*Math.sin(angle))/Math.cos(angle)-k*(y+u*s)-c*(4.5-slope*(u-9.88))
   if(g<gap){gap=g;side=k;dz=d}
  }
 }
 return {gap,side,dz}
}
// X along the arms, Y across. SI except kN, kNm and bar.
export const dt=.01,N=550
export const gamma=1.4,R=287,cp=gamma*R/(gamma-1),T0=293.15,P0=300,Pamb=1.01325,inventory=1141
export const flux=P0*1e5*Math.sqrt(gamma/(R*T0))*(2/(gamma+1))**((gamma+1)/(2*(gamma-1)))
export const area=32.5/flux
export function flow(r){
 const P=P0*r**gamma,T=T0*r**(gamma-1)
 const mdot=area*flux*(P/P0)*Math.sqrt(T0/T)
 const ve=Math.sqrt(2*cp*T*(1-(Pamb/P)**((gamma-1)/gamma)))
 return {P,T,mdot,ve}
}
export function simulate(data,index,params,enabled,opt={}){
 const {mass=200,eta=.5,spread=.08,delay=4,limit=.18,k=2.5,b=3,gasGain=.6,depth=16,opening=7,stiff=3000,mu=.25,windAware=true,lag=0}=opt
 const table=opt.table, byId=new Map(table.map(o=>[o.id,o]))
 const pos=(key,t)=>{let a=data.motion[key],u=clip(t*4-11,11)+11,i=Math.min(21,Math.floor(u));return a[i]+(a[i+1]-a[i])*(u-i)}
 let slide=0,duration=0,work=0,peak=0,speed=0,first=null,angular=0
 const pilot=(x,v)=>clip(-k*x-b*v,limit)
 const [X,Y,VX,VY,A,W]=params
 let x=X/100,y=Y/100,vx=VX/100,vy=VY/100,a=A*Math.PI/180,w=0
 const pressures=[300,300,300,300],history=[],I=mass*(52**2/12+4.5**2/4)
 const fractions=[1,1,1,1], queue=new Map()
 let filtered=0;let energy=0,impulse=0,source=0,jx=0,jy=0,peakY=0
 let peakP=0,peakF=0; let pending=[],active=[],minimum=Infinity,used=0
 for(let i=0;i<=N;i++){
  const t=i*dt,h=depth*pos('drop',t),L=12.36-h,angle=opening*Math.PI/180*pos('opening',t+lag)
  const prev=history.at(-1),vz=prev?(prev.h-h)/dt:0
  const wind=W*(index===6?Math.cos(3*t):index===4?Number(t>=2.75&&t<3.85):index===3?1:Number(t>=1.65&&t<4.35))
  const gust=index===7||index===8
  const wx=gust?6*Math.sin(t*3.4):0
  const wy=wind*(gust?1+.16*Math.sin(t*7):1)
  const scale=.22756*Math.hypot(wx,wy),drag=scale*wy,dragX=scale*wx
  filtered+=dt/.35*(drag-filtered)
  const sway=index===8?.055:0, arm=s=>sway*Math.sin(3.6*s)
  const offset=arm(t),future=offset+.24*3.6*sway*Math.cos(3.6*t),rv=vy-3.6*sway*Math.cos(3.6*t)
  const blend=opt.blend??1
  const aim=y+.24*vy-blend*future+.35*(L+.24*vz)*Math.tan(a+.24*w)
  const pred=y+.24*vy-blend*future+(L+.24*vz)*Math.tan(a+.24*w)
  const dxAim=x+.24*vx
  const edge=y+L*Math.tan(a),{gap,side,dz}=clearance(y-offset,a,h,angle,x)
  const px=clip(pilot(dxAim,vx)-dragX/mass,limit),py=windAware?clip(-k*aim-b*(vy+blend*(rv-vy))-drag/mass,limit):pilot(y,vy),pa=attitude(a,w)
  const onboard=clip(-k*aim-b*(vy+blend*(rv-vy))-drag/mass-py,(opt.aux??10)/mass)
  const closing=prev?(prev.gap-gap)/dt:0,hit=gap<=0
  const force=hit?Math.max(0,-stiff*gap+400*closing):0
  if(hit){
   if(first===null)first=t
   if(!prev?.hit)speed=Math.max(speed,closing)
   slide+=Math.max(0,vz)*dt;duration+=dt;work+=force*mu*Math.max(0,vz)*dt
   peak=Math.max(peak,force)
  }
  minimum=Math.min(minimum,gap)
  const available=[]
  if(queue.has(i))active=queue.get(i)
  const st={c:Math.cos(angle),s:Math.sin(angle),x,y,tan:Math.tan(a),L,offset}
  const jets=[]
  let cost=0
  if(i<N)for(const ids of active)for(const id of ids){
    const o=byId.get(id),md=2*(o.arm-1)+o.row-1
    if(pressures[md]<opt.floor)continue
    const {mdot,ve}=flow(fractions[md])
    if(used+cost+mdot*dt>opt.budget)continue
    cost+=mdot*dt
    const jet=effect(o,st,mdot,ve,opt,true)
    jet.zone=o.zone;jets.push(jet)
  }
  if(i%4===0&&i+delay<N&&used<opt.budget){
   const need=pressures.map(p=>p>=opt.floor?opt.per:0)
   const choice=[[],[],[],[]],F=fractions.map(flow)
   for(const o of table){
    const md=2*(o.arm-1)+o.row-1
    if(!need[md])continue
    const q=effect(o,st,F[md].mdot,F[md].ve,opt,opt.smart)
    choice[md].push(q)
   }
   let rx=(opt.gain??.6)*(-mass*(1.7*dxAim+2.5*vx)-dragX-mass*px),ry=(opt.gain??.6)*(-mass*(1.7*aim+2.5*rv)-drag-mass*(py+onboard)),rm=(opt.gain??.6)*(-I*(1.5*a+2.4*w)-I*pa)
   if(opt.rate){
     const aL=L+opt.look*vz
     const error=y-blend*offset+aL*Math.tan(a)
     const vel=vy+blend*(rv-vy)+aL*w
     ry=opt.gain*(-mass*(opt.rate*error+opt.damp*vel)-drag-opt.bias*filtered-mass*(py+onboard))
   }
   const picks=[[],[],[],[]], footprint=[]
   for(let step=0;step<opt.cap;step++){
    let best,score=-Infinity
    for(let md=0;md<4;md++)if(picks[md].length<need[md])for(const q of choice[md]){
      if(picks[md].includes(q.id))continue
      let s=q.fx*(2*rx-q.fx)+q.fy*(2*ry-q.fy)+q.m*(2*rm-q.m)/160
      if(opt.smart){
       const e=estimate(footprint.concat(q.ps))
       s-=opt.penalty*Math.max(0,e-opt.target)**2
      }
      if(!q.hits)s-=1e9
      if(s>score){score=s;best=q}
    }
    if(!best||score<=opt.dead)break
    if(opt.smart)footprint.push(...best.ps);picks[best.mod].push(best.id);rx-=best.fx;ry-=best.fy;rm-=best.m
   }
   queue.set(i+delay,picks)
  }
  if(opt.guard && jets.length){
   while(jets.length && !below(jets.flatMap(j=>j.ps),opt.limitP)){
    let pick=0,v=Infinity
    for(let k=0;k<jets.length;k++){
     const e=estimate(jets.flatMap((j,n)=>n===k?[]:j.ps))
     if(e<v){v=e;pick=k}
    }
    jets.splice(pick,1);opt.cuts++
   }
  }
  let fx=0,fy=0,m=0
  for(const j of jets){
   fx+=j.fx;fy+=j.fy;m+=j.m
   source+=j.thrust*dt;impulse+=Math.hypot(j.fx,j.fy)*dt;energy+=.5*j.mdot*j.ve**2*dt/1e6
  }
  opt.low=Math.min(opt.low,...pressures);opt.n=Math.max(opt.n,jets.length);if(opt.record)opt.record(st,jets,t,first)
  peakF=Math.max(peakF,Math.hypot(fx,fy))
  peakY=Math.max(peakY,Math.abs(fy));jx+=dt*fx;jy+=dt*fy
  angular=Math.max(angular,Math.abs(m));history.push({h,gap,first,minimum,used,jx,jy,angular,peakF})
  for(const {mod,mdot} of jets){const dm=mdot*dt;used+=dm;fractions[mod]-=dm/(inventory/4);pressures[mod]=P0*fractions[mod]**gamma}
  if(opt.shared){
    fractions.fill(1-used/inventory)
    pressures.fill(P0*fractions[0]**gamma)
  }
  if(hit&&opt.stop)break
  const ax=px+(fx+dragX)/mass,ay=py+onboard+(fy+drag-side*force)/mass,alpha=pa+(m-side*force*(L+dz))/I
  x+=(vx+.5*ax*dt)*dt;y+=(vy+.5*ay*dt)*dt;a+=(w+.5*alpha*dt)*dt
  vx+=ax*dt;vy+=ay*dt;w+=alpha*dt
 }
 return history
}
