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
 const pos=(key,t)=>{let a=data.motion[key],u=clip(t*4-11,11)+11,i=Math.min(21,Math.floor(u));return a[i]+(a[i+1]-a[i])*(u-i)}
 let slide=0,duration=0,work=0,peak=0,speed=0,first=null,angular=0
 const pilot=(x,v)=>clip(-k*x-b*v,limit)
 const [X,Y,VX,VY,A,W]=params
 let x=X/100,y=Y/100,vx=VX/100,vy=VY/100,a=A*Math.PI/180,w=0
 const pressures=[300,300,300,300],history=[],I=mass*(52**2/12+4.5**2/4)
 const fractions=[1,1,1,1], queue=new Map()
 let energy=0,impulse=0,source=0,jx=0,jy=0,peakY=0
 let peakP=0,peakF=0; let pending=[],active=[],minimum=Infinity,used=0
 for(let i=0;i<=N;i++){
  const t=i*dt,h=depth*pos('drop',t),L=12.36-h,angle=opening*Math.PI/180*pos('opening',t+lag)
  const prev=history.at(-1),vz=prev?(prev.h-h)/dt:0
  const wind=W*(index===6?Math.cos(3*t):index===4?Number(t>=2.75&&t<3.85):index===3?1:Number(t>=1.65&&t<4.35))
  const gust=index===7||index===8
  const wx=gust?6*Math.sin(t*3.4):0
  const wy=wind*(gust?1+.16*Math.sin(t*7):1)
  const scale=.22756*Math.hypot(wx,wy),drag=scale*wy,dragX=scale*wx
  const sway=index===8?.055:0, arm=s=>sway*Math.sin(3.6*s)
  const offset=arm(t),future=offset+.24*3.6*sway*Math.cos(3.6*t),rv=vy-3.6*sway*Math.cos(3.6*t)
  const aim=y+.24*vy-future+.35*(L+.24*vz)*Math.tan(a+.24*w)
  const pred=y+.24*vy-future+(L+.24*vz)*Math.tan(a+.24*w)
  const dxAim=x+.24*vx
  const edge=y+L*Math.tan(a),{gap,side,dz}=clearance(y-offset,a,h,angle,x)
  const px=clip(pilot(dxAim,vx)-dragX/mass,limit),py=windAware?clip(-k*aim-b*rv-drag/mass,limit):pilot(y,vy),pa=attitude(a,w)
  const onboard=clip(-k*aim-b*rv-drag/mass-py,(opt.aux??10)/mass)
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
  if(i<N)for(const [id,arm,row,n,X0,Y0,Z,,,U,V,uz] of data.jets){
   const sign=Math.sign(Y0),c=Math.cos(angle),s=Math.sin(angle)
   const Xj=30+(X0-30)*c,Yj=offset+Y0+sign*(30-X0)*s,ux=U*c+sign*V*s,uy=V*c-sign*U*s
   const mod=2*(arm-1)+row-1,l=L+Z-6.85
   const dx=Xj-10-x,dy=Yj-y-l*Math.tan(a),v=uy-uz*Math.tan(a)
   if(Math.hypot(dx,dy)*Math.cos(a)<9.5||pressures[mod]<60)continue
   const b=dx*ux+dy*v,cc=dx**2+dy**2-20.25,k=ux*ux+v*v,D=b*b-k*cc
   if(D<0||b>=0)continue
   const length=(-b-Math.sqrt(D))/k
   if(l+uz*length < -24)continue
   const hx=dx+length*ux,hy=dy+length*v,hz=l+uz*length
   const ny=hy/4.5,nx=hx/4.5,cosInc=Math.min(1,Math.max(0,-nx*ux-ny*uy))
   const {mdot,ve}=flow(fractions[mod])
   const thrust=mdot*ve/1000,g=eta*thrust*cosInc
   const fx=-nx*g,fy=-ny*g,m=fy*hz
   const sigma=.10+spread*length
   available.push({id,mod,fx,fy,m,length,hx,hy,hz,sigma,mdot,ve,thrust,g,load:g/(2*Math.PI*sigma*sigma)})
  }
  if(enabled&&i%16===0){
   pending=[]
   let rx=-mass*(1.7*dxAim+2.5*vx)-dragX,ry=-mass*(1.7*aim+2.5*rv)-drag,rm=-I*(1.5*a+2.4*w)
   if(index===5){rm*=4;ry*=.4}
   rx*=gasGain;ry*=gasGain;rm*=gasGain;for(let j=0;j<8;j++){
    let best,score=0
    for(const q of available){
     if(pending.includes(q.id)||pending.filter(id=>available.find(o=>o.id===id).mod===q.mod).length>=4)continue
     let s=q.fx*(2*rx-q.fx)+q.fy*(2*ry-q.fy)+q.m*(2*rm-q.m)/160
     if(s>score){score=s;best=q}
    }
    if(!best)break
    pending.push(best.id);rx-=best.fx;ry-=best.fy;rm-=best.m
   }
  }
  if(enabled&&i%16===0){if(delay===0)active=pending;else queue.set(i+delay,pending)}
  const jets=available.filter(o=>active.includes(o.id))
  active=jets.map(j=>j.id)
  let fx=0,fy=0,m=0
  for(const j of jets){
   fx+=j.fx;fy+=j.fy;m+=j.m
   source+=j.thrust*dt;impulse+=j.g*dt;energy+=.5*j.mdot*j.ve**2*dt/1e6
  }
  // Approximate overlapping Gaussian footprints at impact centres and midpoints.
  for(const q of jets)for(const r of jets){
   if(q.id>r.id)continue
   let p=0
   for(const j of jets){
    const d2=(j.hx-(q.hx+r.hx)/2)**2+(j.hy-(q.hy+r.hy)/2)**2+(j.hz-(q.hz+r.hz)/2)**2
    p+=j.load*Math.exp(-d2/(2*j.sigma**2))
   }
   peakP=Math.max(peakP,p)
  }
  peakF=Math.max(peakF,Math.hypot(fx,fy))
  peakY=Math.max(peakY,Math.abs(fy));jx+=dt*fx;jy+=dt*fy
  angular=Math.max(angular,Math.abs(m));history.push({peakY,jx,jy,source,energy,impulse,onboard,peakP,peakF,offset,pred,angle,closing,speed,first,force,peak,slide,duration,work,hit,side,dz,vz,angular,available:available.length,w,px,py,t,x,y,a,h,fx,fy,m,wind,gap,minimum,used,p:[...pressures],jets,edge,vx,vy})
  for(const {mod,mdot} of jets){const dm=mdot*dt;used+=dm;fractions[mod]-=dm/(inventory/4);pressures[mod]=P0*fractions[mod]**gamma}
  const ax=px+(fx+dragX)/mass,ay=py+onboard+(fy+drag-side*force)/mass,alpha=pa+(m-side*force*(L+dz))/I
  x+=(vx+.5*ax*dt)*dt;y+=(vy+.5*ay*dt)*dt;a+=(w+.5*alpha*dt)*dt
  vx+=ax*dt;vy+=ay*dt;w+=alpha*dt
 }
 return history
}
