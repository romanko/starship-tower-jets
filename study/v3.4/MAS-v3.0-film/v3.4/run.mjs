import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const read=p=>JSON.parse(fs.readFileSync(p)),dest=process.cwd(),checks=read('../v3.2.1/check.json'),base=read('../v3.3/results.json').params,angles=read('angles.json')
const [id,profile='40-15-10',mode='pilot',config='{}']=process.argv.slice(2)
const opt=JSON.parse(config)
const rows=fs.readFileSync('../v3.3/series.csv','utf8').trim().split('\n').slice(1).map(s=>s.split(',').map(Number))
process.chdir('../../MAS-v3.0-R7')
let src=fs.readFileSync('r7.mjs','utf8').replaceAll("from './","from '"+pathToFileURL(process.cwd())+"/")
const {table}=await import(pathToFileURL(process.cwd()+'/init.mjs'))
for(let j of table){
 const {o,d}=checks.fitted.find(q=>q.id===j.id)
 const q=angles[profile].find(q=>q.id===j.id);assert(q.min>2&&q.L)
 const v=profile==='40-15-10'?d:q.d
 Object.assign(j,{X:30-o[2],Y:Math.sign(j.Y)*6.65+o[0],Z:o[1]+6.85,U:-v[2],V:v[0],W:v[1]})
}
src=src.replace('if(val>score)','if(val>score&&below(foot.concat(q.ps),guard))').replace('const chosen=[]','const chosen=[],foot=[]').replace('chosen.push(best.j)','foot.push(...q.ps);chosen.push(best.j)').replace('while(!below(est.flatMap(p=>p.q.ps),guard)){est.pop();cuts++}', 'for(let k=0;k<est.length;k++)if(!below(est.slice(0,k+1).flatMap(p=>p.q.ps),guard)){est.splice(k--,1);cuts++}')
.replace('-load-ft)','-load-ft*(o.force??1))').replace('2.4*z.w)-mh','2.4*z.w)-mh*(o.torque??1)')
.replace('(ft+fy0)/m,(mh+m0)/I','(ft*(o.obs??1)+fy0)/m,(mh*(o.obs??1)+m0)/I')
.replace('const cnt=',`
    const reach=Math.min(rem,o.look??.26)
    const response=ft/m+L*mh/I
    const ep=e+reach*ev+.5*reach**2*response
    const demand=Math.abs(ep)
    if(o.axis){
     const target=-m*(k*e+b*ev)-m*response*(o.ff??.5)
     ry=target;rm=0
    }
    let allow=true
    if(o.safe){
      let margin=1
      for(let j=i;j<=N;j+=2){
       const dtp=(j-i)*.01
       const drop=(N-j)*.01+.5*g*((coast*.01)**2-(Math.max(0,j-cut)*.01)**2)
       const lim=.15+.135/2.6*Math.max(0,12.36-drop-.35-9.88)
       const pos=o.linear?e+ev*dtp:future(z,i,cut,N,L,K,dtp,0,u)[0]
       margin=Math.min(margin,lim-Math.abs(pos)-.5*(o.bound??.38)*dtp*dtp)
      }
      allow=margin<o.safe
    }
    const cnt=`)
.replace('while(chosen.length<8)',`while(allow&&chosen.length<(o.limit??8)&&(!(o.zone)||demand>o.zone))`)
.replace('const val=q.fx',`if(o.one&&chosen.length&&chosen[0].arm!==j.j.arm)continue
      const eff=q.fy+q.m*m*L/I
      const val=(o.axis?eff*(2*ry-eff):q.fx`).replace('q.m)/160','q.m)/160)-(o.cost??0)*q.mdot/32.5')
.replace('ry-=q.fy','ry-=o.axis?q.fy+q.m*m*L/I:q.fy')
.replace('D,estimated:z?.ay*m,fy,fyT,P,used','D,e:y+L*Math.tan(a),vy,a,w,fy,fyT,P,used,jets:est.map(a=>a.j.id),mom,mt,pressure:peak(ps)')
const {sim}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
const cases=[]
for(let f of ['fastReact','checkfastReact']){
 let lines=fs.readFileSync(f+'.csv','utf8').trim().split('\n'),keys=lines.shift().split(',')
 for(let line of lines){const {coast,windAt,end,W,v,Y,seed}=Object.fromEntries(line.split(',').map((v,k)=>[keys[k],+v]));cases.push({coast,windAt,end,W,v,Y,seed})}
}
process.chdir(dest)
let out=[],probe=sim({...base,...opt}),diff=[]
for(let i=0;i<cases.length;i++){
 let c=cases[i],focus=rows[i][4]!==rows[i][5]
 if(mode==='pilot'&&i%11!==0&&!focus)continue
 if(mode==='hold'){
 let seed=982451653+i*5237,ran=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 c={seed:170099+i*193,W:(ran()<.5?-1:1)*(7+18*ran()),Y:16*ran()-8,v:32*ran()-16,windAt:Math.floor(ran()*36),end:80+Math.floor(ran()*31),coast:Math.floor(ran()*31)}
 }
 let a=sim({...base,...c,...opt,trace:focus&&mode==='full'})
 if(a.history)diff.push({i,c,h:a.history})
 if(mode==='full'&&id==='ref'){assert(a.hit===rows[i][4]);assert(Math.abs(a.used-rows[i][9])<1e-6)}
 if(mode==='full'&&id==='cam')assert(a.hit===rows[i][5])
 out.push([i,a.hit,a.gap*10,a.used,a.P,a.F,a.at])
}
let sum={id,profile,mode,opt,n:out.length,hits:out.reduce((a,r)=>a+r[1],0),ok50:out.filter(r=>r[2]>=50).length,kg:out.reduce((a,r)=>a+r[3],0)/out.length,maxP:Math.max(...out.map(a=>a[4])),testGas:probe.used,testGap:probe.gap*10,testP:probe.P,testF:probe.F}
fs.writeFileSync('runs/'+mode+'-'+id+'.json',JSON.stringify({sum,out,diff,probe}))
console.log(id,sum.hits,sum.ok50,...[sum.kg,sum.maxP,sum.testGas,sum.testGap].map(v=>v.toFixed(2)))
