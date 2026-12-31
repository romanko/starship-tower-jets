// Free response without further MAS pulses. No future measurements.
export function future(z,i,cut,N,L,K,T,load,cmd){
 let {y,vy,a,w}=z
 const m=200,g=9.81,I=m*(52**2/12+4.5**2/4),lim=m*g*Math.tan(Math.PI/60)
 const count=Math.min(N-i,Math.round(100*T))
 let u=cmd,l=L
 for(let n=i;n<i+count;n++){
  if(n>i&&n%4===0)u=Math.max(-lim,Math.min(lim,-K[0]*y-K[1]*vy-K[2]*a-K[3]*w))
  const f=n<cut?m*g*Math.tan(a+Math.atan(u/(m*g))):0
  const aa=n<cut?-23*(f*Math.cos(a)-m*g*Math.sin(a))/I:0,ay=(load+f)/m
  y+=.01*(vy+.005*ay);vy+=.01*ay;a+=.01*(w+.005*aa);w+=.01*aa
  l+=.01*(1+g*Math.max(0,(n-cut+.5)*.01))
 }
 return [y+l*Math.tan(a),vy+l*w+(1+g*Math.max(0,(i+count-cut)*.01))*Math.tan(a)]
}
