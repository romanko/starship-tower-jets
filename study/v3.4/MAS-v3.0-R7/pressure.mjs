// Periodic cylinder, evaluate mixture at centres, for planning only.
const C=9*Math.PI
export function estimate(ps){
 let best=0
 for(const a of ps){
  let h=0
  const y=Math.min(9.88,Math.max(-24,a.z))
  for(const b of ps){
   let x=a.x-b.x; x-=C*Math.round(x/C)
   const z=y-b.z
   const d=x*x*b.xx+2*x*z*b.xz+z*z*b.zz
   if(d<48)h+=b.p*Math.exp(-.5*d)
  }
  best=Math.max(best,h)
 }
 return best
}
// Upper envelope on rectangles. Max marginal along either axis bounds each kernel.
// Return false when the bound is inconclusive.
export function below(ps,limit,depth=10){
 if(!ps.length)return true
 function check(x,z,u,v,l){
  let sum=0
  for(const b of ps){
   let dx=x-b.x;dx-=C*Math.round(dx/C)
   const a=Math.max(0,Math.abs(dx)-u),c=Math.max(0,Math.abs(z-b.z)-v)
   sum+=b.p*Math.exp(-.5*Math.max(a*a/b.a2,c*c/b.z2))
   if(sum>limit)break
  }
  if(sum<=limit)return true
  if(!l)return false
  u/=2;v/=2
  return check(x-u,z-v,u,v,l-1)&&check(x-u,z+v,u,v,l-1)&&check(x+u,z-v,u,v,l-1)&&check(x+u,z+v,u,v,l-1)
 }
 return check(0,-7.06,C/2,16.94,depth)
}
