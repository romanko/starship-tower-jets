import {future} from './forecast.mjs'
import {table,widths} from './init.mjs'
import {flow,clearance} from './r5.mjs'
import {effect} from './field.mjs'
import {peak} from './peaks.mjs'
import {below} from './pressure.mjs'
import {observer} from './vision.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const K=JSON.parse(fs.readFileSync('gains.json'))['23std']
const m=200,I=m*(52**2/12+4.5**2/4),g=9.81,dt=.01
const cap=(x,b)=>Math.max(-b,Math.min(x,b))
export function sim(o){
 const {N=110,coast=0,v=0,Y=0,W=0,kind='predict',eta=.5,delay=4,windAt=0,end=N,k=4,b=4,h=.15,weight=1,sync=true,gain=1,guard=9,trace=false}=o
 let y=Y/100,vy=v/100,x=0,vx=0,a=0,w=0,u=0,min=1e5,at=null,used=0,F=0,P=0,pitch=0,cuts=0,err=0,nn=0,first=null
 const frac=[1,1,1,1],cmd=new Map(),history=[],cam=observer(o)
 let active=[]
 const cut=N-coast
 for(let i=0;i<=N;i++){
  const fly=i<cut,rem=(N-i)*dt,drop=rem+.5*g*((coast*dt)**2-(Math.max(0,i-cut)*dt)**2),L=12.36-drop
  const gap=clearance(y,a,drop,0,x).gap
  min=Math.min(min,gap);pitch=Math.max(pitch,Math.abs(a)*180/Math.PI)
  if(gap<=0)at=i*dt
  if(at!==null||i===N){if(trace)history.push({i,gap});break}
  const D=i>=windAt&&i<end?.22756*W*Math.abs(W):0
  if(i%4===0)u=cap(-K[0]*y-K[1]*vy-K[2]*a-K[3]*w,m*g*Math.tan(Math.PI/60))
  if(!fly)u=0
  function engine(ang){const f=fly&&sync?m*g*Math.tan(ang+Math.atan(u/(m*g))):0
    return [f,fly&&sync?-23*(f*Math.cos(ang)-m*g*Math.sin(ang)):0]}
  const fyT=fly?m*g*Math.tan(a+Math.atan(u/(m*g))):0
  const mt=fly?-23*(fyT*Math.cos(a)-m*g*Math.sin(a)):0
  const st={c:1,s:0,x,y,tan:Math.tan(a),L,offset:0}
  cam.capture(i,x,y,a)
  const z=cam.read(i)
  const view=z?{...st,x:z.x,y:z.y,tan:Math.tan(z.a)}:null
  const [ft,mh]=engine(z?.a||0)
  const flows=frac.map(flow)
  function jet(j,s,actual=false){const md=2*(j.arm-1)+j.row-1,q=flows[md]
   return q.P<60?null:effect(j,s,q.mdot,q.ve,{widths,eta:actual?eta:.5},true)}
  if(kind!=='off'&&i%4===0&&i+delay<N){
   const chosen=[]
   if(z){
    const e=z.y+L*Math.tan(z.a),ev=z.vy+L*z.w+(1+g*Math.max(0,i-cut)*dt)*Math.tan(z.a)
    const t=kind==='react'?0:Math.min(h,rem)
    const load=kind==='oracle'?D:kind==='predict'?m*z.ay*weight:0
    let pred=e+t*ev+.5*t*t*(load/m+ft/m+L*mh/I)
    let rate=ev
    if(o.horizon){
     const [pe,pv]=future(z,i,cut,N,L,K,o.horizon,load,u)
     pred=pe;rate=pv
    }
    const list=table.map(j=>({j,q:jet(j,view)})).filter(j=>j.q?.hits)
    let rx=-m*(2*z.x+3*z.vx),ry=gain*(-m*(k*pred+b*rate)-load-ft),rm=-I*(1.5*z.a+2.4*z.w)-mh
    const cnt=[0,0,0,0]
    while(chosen.length<8){
     let best,score=25
     for(const j of list){
      const q=j.q
      if(cnt[q.mod]>=4||chosen.includes(j.j))continue
      const val=q.fx*(2*rx-q.fx)+q.fy*(2*ry-q.fy)+q.m*(2*rm-q.m)/160
      if(val>score){score=val;best=j}
     }
     if(!best)break
     const q=best.q;rx-=q.fx;ry-=q.fy;rm-=q.m;chosen.push(best.j);cnt[q.mod]++
    }
   }
   cmd.set(i+delay,chosen)
  }
  if(cmd.has(i))active=cmd.get(i)
  const est=view?active.map(j=>({j,q:jet(j,view)})).filter(v=>v.q?.hits):[]
  while(!below(est.flatMap(p=>p.q.ps),guard)){est.pop();cuts++}
  let fx=0,fy=0,mom=0,fx0=0,fy0=0,m0=0,ps=[]
  for(const {j,q} of est){
    const p=jet(j,st,true)
    fx0+=q.fx;fy0+=q.fy;m0+=q.m;fx+=p.fx;fy+=p.fy;mom+=p.m;ps.push(...p.ps)
    const dm=p.mdot*dt;frac[p.mod]-=dm/285.25;used+=dm
  }
  if(est.length&&first===null)first=i*dt
  if(ps.length&&!below(ps,P,3))P=Math.max(P,peak(ps))
  if(z&&i>=30){err+=(z.ay*m-D)**2;nn++}
  F=Math.max(F,Math.abs(fy))
  if(trace)history.push({i,gap,D,estimated:z?.ay*m,fy,fyT,P,used})
  cam.advance(fx0/m,(ft+fy0)/m,(mh+m0)/I)
  const ax=fx/m,ay=(D+fyT+fy)/m,aa=(mt+mom)/I
  x+=(vx+.5*ax*dt)*dt;vx+=ax*dt;y+=(vy+.5*ay*dt)*dt;vy+=ay*dt;a+=(w+.5*aa*dt)*dt;w+=aa*dt
 }
 assert(used<=1141&&Number.isFinite(min))
 return {hit:+(at!==null),gap:100*Math.max(min,0),at,used,P,F,pitch,cuts,first,rmse:Math.sqrt(err/(nn||1)),...(trace?{history}:{})}
}
