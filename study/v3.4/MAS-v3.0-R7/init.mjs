import fs from 'node:fs'

import {simulate} from './r5.mjs'
import {peak} from './peaks.mjs'
import {effect,geometry} from './field.mjs'
import assert from 'node:assert/strict'
const data={...JSON.parse(fs.readFileSync('model/r10.json')),motion:JSON.parse(fs.readFileSync('model/motion.json'))}
const fixed=JSON.parse(fs.readFileSync('angles.json'))
function setup(b,aim,key){
 if(key==="noCenter")key="2_50-35-10"
 const d={...data,jets:data.jets.map((j,idx)=>{
  const a=j.slice(),X=a[4],Y=a[5],r=Math.abs(X-10),z=r<=4.5?0:r<7?1:2
  if(fixed[key]){
   const [alpha,beta]=fixed[key][idx].map(k=>k*Math.PI/180)
   a[9]=Math.cos(alpha);a[10]=-Math.sign(Y)*Math.sin(alpha);a[11]=-Math.abs(a[10])*Math.tan(beta)
  }
  if(b&&b[z]!=null){
   if(aim>z){a[9]=10-X;a[10]=-Y}
   a[11]=-Math.abs(a[10])*Math.tan(b[z]*Math.PI/180)
  }
  return a
 })}
 const table=geometry(d,{});for(let o of table){let dx=Math.abs(o.X-10);o.zone=dx<=4.5?0:dx<7?1:2}
 return table
}

import {below,estimate} from './pressure.mjs'
const table=setup(null,0,'2_40-15-10')
const widths=JSON.parse(fs.readFileSync('widths.json'))['2_40-15-10']
export {table,widths,data}
