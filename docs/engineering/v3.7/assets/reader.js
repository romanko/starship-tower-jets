'use strict';
(function () {
 const by=(selector,base=document)=>base.querySelector(selector);
 const all=(selector,base=document)=>Array.from(base.querySelectorAll(selector));
 const lang=document.documentElement.lang;
 const narrow=matchMedia('(max-width:970px)');
 const menu=by('.toc-menu');
 if(menu) {
   const resize=()=>menu.open=!narrow.matches;
   resize();narrow.addEventListener('change',resize);
   const links=all('.toc a');
   for(const a of links)a.addEventListener('click',()=>{if(narrow.matches)menu.open=false});
   const chapters=all('.chapter');
   let was=-1;
   function highlight() {
     let i=0;
     chapters.forEach((s,j)=>{if(s.getBoundingClientRect().top<123)i=j;});
     if(i===was)return;
     links.forEach((a,j)=>{a.classList.toggle('selected',j===i);if(j===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
     const side=by('aside'),a=links[i];
     if(!narrow.matches && a && (a.getBoundingClientRect().bottom>side.getBoundingClientRect().bottom ||
       a.getBoundingClientRect().top<side.getBoundingClientRect().top)) side.scrollTop=Math.max(0,a.offsetTop-side.clientHeight/2);
     was=i;
   }
   addEventListener('scroll',highlight,{passive:true});highlight();
 }
 function keepSection(){
   for(const a of all('.language a'))a.hash=location.hash;
 }
 keepSection();addEventListener('hashchange',keepSection);
 const file=by('#readings'); if(!file)return;
 const data=JSON.parse(file.textContent);
 const DOT=lang==='en';
 const fmt=(n,d)=>(DOT?n.toFixed(d):n.toFixed(d).replace('.',','));
 const timeUnit=DOT?'s':'с',dist=DOT?'mm':'мм',force=DOT?'MN':'МН';
 for(const fig of all('.trace')){
   const slider=by('input',fig),isGap=fig.dataset.plot==='gap';
   const min=+slider.min,max=+slider.max;
   const cursor=by('svg line',fig),points=all('svg circle',fig);
   const label=by('output',fig),numbers=all('dd',fig),events=all('[data-ms]',fig);
   function measure(){
     const t=+slider.value,[gap,minus,plus]=data.on[t/2],alt=data.off[t/2];
     const x=76+(t-min)*879/(max-min);
     cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);
     const values=isGap?[gap,alt]:[minus/1000,plus/1000,(minus+plus)/1000];
     const py=v=>isGap?317-v*254/110:316-v*253/3.28;
     values.forEach((v,j)=>{
       const node=points[j];
       node.setAttribute('cx',x);node.setAttribute('cy',v==null?0:py(v));
       node.style.display=v==null?'none':'';
       numbers[j].textContent=v==null?'—':fmt(v,isGap?2:3)+' '+(isGap?dist:force);
     });
     label.textContent=fmt(t/1000,3)+' '+timeUnit;
     const current=events.find(b=>+b.dataset.ms===t);
     slider.setAttribute('aria-valuetext',label.textContent+(current?' · '+current.textContent:''));
     events.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ms===t)));
   }
   slider.addEventListener('input',measure);
   const plot=by('.plot',fig);
   function seek(ev) {
     const box=plot.getBoundingClientRect(),x=1000*(ev.clientX-box.left)/box.width;
     const t=Math.max(0,Math.min((x-76)/879,1));
     slider.value=2*Math.round((min+t*(max-min))/2);measure();
   }
   plot.addEventListener('pointermove',ev=>{if(ev.pointerType==='mouse'||ev.buttons)seek(ev)});
   plot.addEventListener('pointerdown',seek);
   for(const b of events)b.addEventListener('click',()=>{slider.value=b.dataset.ms;measure()});
   measure();fig.classList.add('enhanced');
 }
})();
