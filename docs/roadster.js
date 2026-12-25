export function roadster(T){
 const s=new T.Scene(),cam=new T.PerspectiveCamera(25,1.6,.1,50),car=new T.Group()
 s.add(car,new T.HemisphereLight(0xffffff,0x78889b,2))
 for(const [x,y,z,c,p] of [[-4,6,3,0xffede1,3],[4,3,-3,0xbcefff,4],[3,1,6,0xff8888,1]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);s.add(l)}
 function mesh(g,c,x=0,y=0,z=0,glow=false){
 const m=new T.Mesh(g,glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.26,metalness:.36,side:T.DoubleSide}))
 m.position.set(x,y,z);car.add(m);return m}
 function box(c,x,y,z,a,b,d,glow=false){return mesh(new T.BoxGeometry(a,b,d),c,x,y,z,glow)}
 const red=0xe2ecfa,black=0x0c1523,glass=0x153147
 function loft(rows,c){
 const pts=[],faces=[],n=32
 rows.forEach(([x,base,top,w],i)=>{
 for(let j=0;j<n;j++){
 const a=j*2*Math.PI/n,p=u=>Math.sign(u)*Math.pow(Math.abs(u),.52)
 pts.push(x,base+(top-base)*(.5+.5*p(Math.sin(a))),w*p(Math.cos(a)))
 if(i){const A=i*n+j,B=i*n+(j+1)%n;faces.push(A-n,B-n,A,B-n,B,A)}
 }})
 for(let i=1;i<n-1;i++){let k=n*(rows.length-1);faces.push(0,i,i+1,k,k+i+1,k+i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces);g.computeVertexNormals();mesh(g,c)}
 loft([[-2.31,.19,.42,.72],[-2.2,.14,.56,.91],[-1.85,.13,.71,1.01],[-1.43,.12,.81,1.03],[-1,.12,.76,.99],[-.46,.12,.72,.94],[.44,.12,.74,.96],[1.05,.13,.84,1.03],[1.48,.14,.89,1.07],[2.08,.22,.81,1],[2.26,.32,.76,.91]],red)
 loft([[-1.22,.65,.73,.81],[-.86,.69,.89,.84],[-.3,.71,1.18,.79],[.06,.71,1.26,.76],[.52,.7,1.25,.75],[.97,.72,1.13,.76],[1.57,.75,.86,.79]],glass)
 loft([[.65,.74,1.24,.765],[.77,.75,1.22,.79],[1.3,.75,1.02,.87],[1.92,.76,.83,.89]],red)
 const jets=[]
 for(let k of [-1,1]){
 box(black,0,.15,k*.97,2.26,.09,.08)
 box(black,.34,.51,k*.97,1.26,.11,.035).rotation.z=.15
 box(red,-.62,.85,k*1.01,.22,.08,.22)
 box(black,-2.26,.34,k*.56,.13,.18,.31).rotation.y=k*.14
 box(0xd5faff,-2.17,.531,k*.665,.067,.04,.48,true).rotation.y=-k*.4
 box(0xff3953,2.25,.67,k*.48,.05,.055,.84,true)
 for(let x of [-1.46,1.45]){
 const z=k*1.01
 mesh(new T.CylinderGeometry(.391,.391,.22,48),0x10151e,x,.398,z).rotation.x=Math.PI/2
 mesh(new T.TorusGeometry(.302,.022,8,48),0x98abb9,x,.398,z+k*.116)
 mesh(new T.CylinderGeometry(.26,.26,.02,36),0x425165,x,.398,z+k*.112).rotation.x=Math.PI/2
 for(let l=0;l<10;l++){let a=l*Math.PI/5;box(0xc0cdd6,x+.155*Math.cos(a),.398+.155*Math.sin(a),z+k*.14,.273,.034,.026).rotation.z=a+.18}
 mesh(new T.SphereGeometry(.081,20,12),black,x,.398,z+k*.144)
 }
 for(let [x,y,z,dx,dy,dz] of [[-1.91,.42,.947,0,0,1],[2.29,.45,.24,1,0,.03],[2.29,.45,.72,1,0,.09],[-1.24,.11,.64,0,-1,0],[1.24,.11,.64,0,-1,0]]){
 const v=new T.Vector3(dx,dy,dz*k).normalize(),o=new T.Vector3(x,y,z*k)
 const nozzle=mesh(new T.CylinderGeometry(.066,.082,.115,24),0x263743,x,y,z*k)
 nozzle.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v)
 for(let b=0;b<3;b++){
 let ray=mesh(new T.CylinderGeometry(.12-b*.045,.046-b*.01,1,24),b===2?0xffffff:0x28dafa,0,0,0,true)
 ray.material.transparent=true;ray.material.depthWrite=false;ray.material.opacity=[.14,.36,.95][b]
 ray.quaternion.copy(nozzle.quaternion);jets.push({ray,o,v,b,dx,dz,k})
 }
 }
 }
 box(black,-2.315,.236,0,.04,.1,.9)
 box(black,-2.24,.145,0,.19,.04,1.8)
 if(jets.length!==30)throw Error("10 nozzles required");return u=>{
 for(const {ray,o,v,b,dx,dz,k} of jets){
 const length=(1.55-.31*b)*(.93+.07*Math.cos(u*47+k))
 ray.visible=true
 ray.scale.y=length;ray.position.copy(o).addScaledVector(v,length/2+.055)}
 let a=.89-.20*u
 cam.position.set(Math.sin(a)*8,-1.85+.58*u,Math.cos(a)*8);cam.lookAt(0,-.10,0)
 return [s,cam]
 }
}
