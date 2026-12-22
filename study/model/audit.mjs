import fs from 'node:fs'
import {simulate,inventory,flow} from './physics.mjs'
import {runs} from './scenes.mjs'
const data={...JSON.parse(fs.readFileSync('r10.json')),motion:JSON.parse(fs.readFileSync('motion.json'))}
const src=fs.readFileSync('physics.mjs','utf8')
const variant=async code=>(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).simulate
const fine=await variant(src.replace('dt=.01,N=550','dt=.005,N=1100').replaceAll('i%16','i%32').replace('delay=4','delay=8'))
let dm=0,J=0,E=0
for(let i=0;i<16;i++){
 const {ve,mdot}=flow(1-dm/(inventory/2)),step=.01*8*mdot
 dm+=step;J+=step*ve/1000;E+=step*ve**2/2e6
}
const test={pulseTwoModules:{dm,J,E,normalUpperAtHalf:J/2},scenes:[]}
for(const [i,p] of runs){
 const row={}
 for(const [name,fn] of [['base',simulate],['fine',fine],['narrow',await variant(src.replace('.10+spread*length','(.10+spread*length)/2'))],['wide',await variant(src.replace('.10+spread*length','(.10+spread*length)*2'))]]){
 const q=fn(data,i,p,1).at(-1)
 row[name]=[100*q.minimum,q.peakF,q.peakP,q.used]
 }
 test.scenes.push(row)
}
let changes=0,off=0,on=0
for(const i of [1,4,7,8])for(const W of [-22,-18,-14,-10,10,14,18,22])for(const v of [-30,-15,0,15,30]){
 const params=[0,0,0,v,i===8?.8:0,W]
 for(const m of [0,1]){
 const hit=fn=>fn(data,i,params,m).at(-1).first!==null
 const a=hit(fine)
 if(a)m?on++:off++
 if(a!==hit(simulate))changes++
 }
}
test.fineGrid={changes,off,on}
fs.writeFileSync('audit.json',JSON.stringify(test,null,2));console.log(test)
