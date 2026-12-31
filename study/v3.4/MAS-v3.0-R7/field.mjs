const R=4.5,lo=-24,hi=9.88
const phi=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)
function cdf(x){
 const t=1/(1+.2316419*Math.abs(x))
 const tail=phi(x)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
 return x>=0?1-tail:tail
}
export function geometry(data,opt){
 return data.jets.map(([id,arm,row,n,X,Y,Z,alpha,beta,U,V,W])=>{
  // Standardize unit vectors before applying a rotation in the arm frame.
  const m=Math.hypot(U,V,W); U/=m;V/=m;W/=m
  const near=Math.abs(X-10)<=4.5
  const angle=(opt.zone==='near'&&!near || opt.zone==='far'&&near)?null:opt.angle
  const t=Math.tan((angle??beta)*Math.PI/180),b=Math.sign(W)*t
  if(angle){
   if(opt.rotate){
    const q=Math.hypot(V,W)/Math.hypot(1,t)
    V=Math.sign(V)*q;W=b*q
   }else{
    W=b*Math.abs(V)
    const h=Math.hypot(U,V,W); U/=h;V/=h;W/=h
   }
  }
  return {id,arm,row,X,Y,Z,U,V,W}
 })
}
export function effect(o,st,mdot,ve,opt,trace){
 const {id,arm,row,X,Y,Z,U,V,W}=o,{c,s,x,y,tan,L,offset}=st
 const sign=Math.sign(Y),ux=U*c+sign*V*s,uy=V*c-sign*U*s
 const mod=2*(arm-1)+row-1
 const dx=20+(X-30)*c-x,l=L+Z-6.85,dy=offset+Y+sign*(30-X)*s-y-l*tan
 const n=opt.split?3:1,thrust=mdot*ve/1000,ps=trace?[]:null
 let fx=0,fy=0,m=0,hits=0
 for(let i=0;i<n;i++){
  const shift=n===3?(i-1)*opt.split:0,d=dy-shift*tan
  const v=uy-W*tan,k=ux**2+v**2,b=dx*ux+d*v,D=b*b-k*(dx*dx+d*d-R*R)
  if(D<=0||b>=0)continue
  const length=(-b-Math.sqrt(D))/k
  if(length<=0)continue
  const hx=dx+ux*length,hy=d+v*length,z=l+shift+W*length
  const nx=hx/R,ny=hy/R,inc=-(nx*ux+ny*uy),ut=nx*uy-ny*ux
  if(inc<=1e-6)continue
  hits++
  const sig=.10/(opt.thin?Math.sqrt(n):1)+.08*length,B=opt.widths?.[id]||opt.fan||1
  const loss=Math.exp(-.5*(B*B-1)*(sig/length)**2)
  const g=(opt.eta??.5)*thrust*inc*loss/n
  // Orthogonal cross section projected along the ray onto the tangent plane.
  const a2=sig**2*(1+(ut/inc)**2),z2=sig**2*(B*B+(W/inc)**2),az=sig**2*ut*W/inc**2
  const sz=Math.sqrt(z2),h=(hi-z)/sz,f=(lo-z)/sz
  const prob=cdf(h)-cdf(f),weight=g*Math.exp(-.5*a2/R**2)
  fx-=weight*nx*prob;fy-=weight*ny*prob
  m-=weight*ny*(z*prob+sz*(phi(f)-phi(h)))
  if(trace){
   const det=a2*z2-az**2
   ps.push({id,x:R*Math.atan2(hy,hx),z,length,inc,a2,z2,az,xx:z2/det,zz:a2/det,xz:-az/det,p:g/(2*Math.PI*Math.sqrt(det)),prob})
  }
 }
 return {id,mod,fx,fy,m,mdot,ve,thrust,hits,ps}
}
