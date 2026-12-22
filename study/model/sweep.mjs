import {simulate,inventory,area,flow,R,T0,P0,gamma} from './physics.mjs'
import {runs} from './scenes.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const d={...JSON.parse(fs.readFileSync('r10.json')),motion:JSON.parse(fs.readFileSync('motion.json'))}
const summary={diameter_mm:2000*Math.sqrt(area/Math.PI),volume_m3:inventory*R*T0/(P0*1e5),initial:flow(1),runs:[],grid:[]},signals=[]
function check(i,p,m,opt={}){
 const h=simulate(d,i,p,m,opt),q=h.at(-1)
 assert(Math.abs(inventory-q.used-q.p.reduce((s,x)=>s+inventory/4*(x/P0)**(1/gamma),0))<1e-7)
 assert(q.source*(opt.eta??.5)+1e-6>=q.impulse&&q.impulse+1e-6>=Math.hypot(q.jx,q.jy))
 assert(m||!q.used&&!q.peakF&&!q.peakP)
 assert(h.every(a=>a.jets.length<=8&&Number.isFinite(a.gap)))
 return h
}
for(const [i,p] of runs){
 const off=check(i,p,0).at(-1),h=check(i,p,1),q=h.at(-1)
 signals.push(h.map(a=>Math.hypot(a.fx,a.fy)))
 const {peakF,peakP,used,energy,source,impulse,jx,jy}=q
 summary.runs.push({i,p,contact:off.first,minGap:q.minimum,peakF,peakP,used,energy,source,impulse,jx,jy,net:Math.hypot(jx,jy),active_s:h.filter(a=>a.jets.length).length/100})
}
console.log(summary)
const out=['profile,W_ms,v_cms,eta,aux_kN,delay_ms,mass_t,off_gap_cm,on_gap_cm,off_hit,on_hit,gas_kg,F_kN,p_kPa']
for(const [eta,aux,delay,mass] of [[.5,10,4,200],[.25,10,4,200],[.75,10,4,200],[.5,0,4,200],[.5,30,4,200],[.5,10,8,200],[.5,10,4,250]]){
 const row={eta,aux,delay,mass,clearBoth:0,avoided:0,added:0,hitBoth:0}
 for(const i of [1,4,7,8])for(const W of [-22,-18,-14,-10,10,14,18,22])for(const v of [-30,-15,0,15,30]){
  const [a,b]=[0,1].map(m=>check(i,[0,0,0,v,i===8?.8:0,W],m,{eta,aux,delay,mass}).at(-1))
  const x=a.first!==null,y=b.first!==null
  row[x?(y?'hitBoth':'avoided'):(y?'added':'clearBoth')]++
  out.push([i,W,v,eta,aux,10*delay,mass,...[a,b].map(q=>Math.max(0,q.minimum*100)),+x,+y,b.used,b.peakF,b.peakP].join(','))
 }
 summary.grid.push(row);console.log(row)
}
for(const [k,v] of Object.entries({summary,signals}))fs.writeFileSync(k+'.json',JSON.stringify(v,null,2))
fs.writeFileSync('sweep.csv',out.join('\n')+'\n')
