// Four synthetic observations of relative pose (after image processing).
export function observer({seed=1,sigma=3,lag=4,period=4,bias=0,loss=false,sync=true}) {
 let z=seed>>>0
 const ran=()=>((z=(Math.imul(1664525,z)+1013904223)>>>0)+.5)/4294967296
 const noise=()=>sigma*.001*Math.sqrt(-2*Math.log(ran()))*Math.cos(2*Math.PI*ran())
 const frames=[],inputs=[],state=[0,0,0,0,0,0]
 function advance(ax,ay,aa){
   const q=[ax,ay,aa]
   inputs.push(q)
   for(let j=0;j<3;j++){state[2*j]+=.01*state[2*j+1]+.00005*q[j];state[2*j+1]+=.01*q[j]}
 }
 function capture(i,x,y,a){
   if(i%period)return
   const raw=[0,0,0]
   for(let k of [-1,-1,1,1]){
     const b=y+k*6*Math.tan(a)+noise()+bias*.001
     raw[0]+=(x+noise())/4;raw[1]+=b/4;raw[2]+=k*b/24
   }
   if(loss&&i>=44&&i<64)return
   frames.push({i,z:raw.map((v,j)=>v-state[2*j])})
 }
 function read(i){
   const a=frames.filter(f=>f.i<=i-lag).slice(-10)
   if(!a.length||i-a.at(-1).i>lag+12)return null
   const t=a.map(f=>(f.i-i)*.01)
   let n=t.length,b=0,c=0,d=0,e=0
   for(const h of t){b+=h;c+=h*h;d+=h**3;e+=h**4}
   // Ridge prior on residual velocity and acceleration.
   c+=0
   const out=[]
   for(let j=0;j<3;j++){
     let p=0,q=0,r=0
     for(let k=0;k<n;k++){const v=a[k].z[j];p+=v;q+=t[k]*v;r+=t[k]**2*v}
     const varZ=(Math.max(1,sigma)*.0005/(j===2?6:1))**2
     const C=c+varZ/(j===2?.03:.18)**2
     const E=e+varZ/(j===2?.05:.22)**2
     const A=C-b*b/n,B=d-b*c/n,H=E-c*c/n
     const Q=q-b*p/n,R=r-c*p/n,det=A*H-B*B
     const v=(H*Q-B*R)/det,h=(A*R-B*Q)/det
     out.push((p-b*v-c*h)/n+state[2*j],v+state[2*j+1],2*h)
   }
   return {x:out[0],vx:out[1],y:out[3],vy:out[4],ay:Math.max(-.65,Math.min(.65,out[5])),a:out[6],w:out[7],age:i-a.at(-1).i}
 }
 return {advance,capture,read}
}
