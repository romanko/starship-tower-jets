const C=9*Math.PI,wrap=x=>x-C*Math.round(x/C),clip=z=>Math.max(-24,Math.min(9.88,z))
export function peak(ps){
 let best=0
 function mode(x,z){
  for(let k=0;k<32;k++){
   let a=0,b=0,c=0,v=0,u=0,w=0
   for(const j of ps){
    const dx=wrap(j.x-x),dz=j.z-z
    const r=dx*j.xx+dz*j.xz,s=dx*j.xz+dz*j.zz
    const h=j.p*Math.exp(-.5*(r*dx+s*dz))
    v+=h;u+=r*h;w+=s*h;a+=j.xx*h;b+=j.xz*h;c+=j.zz*h
   }
   best=Math.max(best,v)
   if(v<1e-10)break
   const nz=clip(z+(a*w-b*u)/(a*c-b*b))
   const dx=(u-b*(nz-z))/a
   if(Math.abs(dx)+Math.abs(nz-z)<.000001)break
   x+=dx;z=nz
  }
 }
 for(const j of ps)mode(j.x,clip(j.z))
 for(let i=0;i<ps.length;i++)for(let j=0;j<i;j++){
 const a=ps[i],b=ps[j],dx=wrap(b.x-a.x)
 if(dx*dx<8*(a.a2+b.a2)&&(a.z-b.z)**2<8*(a.z2+b.z2))mode(a.x+dx/2,clip((a.z+b.z)/2))
 }
 return best
}
