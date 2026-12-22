import fs from 'node:fs'
import {simulate} from './model/physics.mjs'
import {runs} from './model/scenes.mjs'
const read=f=>fs.readFileSync('model/'+f,'utf8')
const d={...JSON.parse(read('r10.json')),motion:JSON.parse(read('motion.json'))}
const range=a=>[Math.min(...a),Math.max(...a)]
const out={scenes:[],grid:[]}
const src=read('physics.mjs')
const variant=async pattern=>(await import('data:text/javascript;base64,'+Buffer.from(src.replace('Math.hypot(dx,dy)*Math.cos(a)<9.5',pattern)).toString('base64'))).simulate
const all=await variant('false')
for(const [i,p] of runs){
 const h=simulate(d,i,p,1),q=h.at(-1),jets=h.flatMap(a=>a.jets)
 const peak=h.find(a=>Math.hypot(a.fx,a.fy)===q.peakF)
 out.scenes.push({profile:i,activeIds:[...new Set(jets.map(j=>j.id))],path_m:range(jets.map(j=>j.length)),peakTime:peak.t,peakJets:peak.jets.length,peakLengths:peak.jets.map(j=>j.length),peakSource:peak.jets.reduce((s,j)=>s+j.thrust,0),netFraction:Math.hypot(q.jx,q.jy)/q.source,withoutCutoffGap_cm:all(d,i,p,1).at(-1).minimum*100})
}
console.log(out.scenes)
let csv=['cutoff_m,eta,profile,W_ms,v_cms,off_hit,on_hit,gap_cm,peak_kN,peak_kPa']
for(const [fn,cut] of [[simulate,9.5],[all,0]])for(const eta of [.25,.375,.5,.625,.75]){
 let avoided=0,added=0,both=0,clear=0,used=new Set()
 for(const i of [1,4,7,8])for(const W of [-22,-18,-14,-10,10,14,18,22])for(const v of [-30,-15,0,15,30]){
 const p=[0,0,0,v,i===8?.8:0,W],a=fn(d,i,p,0).at(-1).first!==null,h=fn(d,i,p,1,{eta}),q=h.at(-1),b=q.first!==null
 for(const x of h)for(const j of x.jets)used.add(j.id)
 if(a)b?both++:avoided++
 else b?added++:clear++
 csv.push([cut,eta,i,W,v,+a,+b,Math.max(0,q.minimum*100),q.peakF,q.peakP].join(','))
 }
 const row={cut,eta,avoided,added,both,clear,jetCount:used.size}
 console.log(row);out.grid.push(row)
}
fs.writeFileSync('review.json',JSON.stringify(out,null,2))
fs.writeFileSync('review.csv',csv.join('\n')+'\n')
