import {simulate} from './model/physics.mjs'
import {runs} from './model/scenes.mjs'
import fs from 'node:fs'
const data={...JSON.parse(fs.readFileSync('model/r10.json')),motion:JSON.parse(fs.readFileSync('model/motion.json'))}
const h=simulate(data,...runs[0],1),q=h.find(a=>a.peakF===h.at(-1).peakF)
const rays=q.jets.map(j=>{
 const [id,arm,row,n,X,Y,Z]=data.jets.find(a=>a[0]===j.id)
 const x=20+(X-30)*Math.cos(q.angle)-q.x,y=q.offset+Y+Math.sign(Y)*(30-X)*Math.sin(q.angle)-q.y
 return {...j,x,y}
})
fs.writeFileSync('geometry.json',JSON.stringify({t:q.t,fx:q.fx,fy:q.fy,rays},null,2))
console.log(q.fx,q.fy,rays.map(j=>[j.x.toFixed(1),j.y.toFixed(1)]))
