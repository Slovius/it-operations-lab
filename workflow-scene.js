const viewport=document.getElementById('flow-viewport');
const canvas=document.getElementById('flow-canvas');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const xs=[-3.15,0,3.15], steps=['intake','policy','human'];
const colors=[0x84a9ff,0x72f6d5,0xca9bff];

try{
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.183.0/build/three.module.js');
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 renderer.setClearColor(0x000000,0);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,3,-3,.1,60);
 camera.position.set(5.6,7.9,14);camera.lookAt(0,.10,0);
 scene.add(new T.HemisphereLight(0xe2f4ff,0x1f2950,2.5));
 const lamp=new T.DirectionalLight(0xbbe9ff,3);lamp.position.set(-3,6,5);scene.add(lamp);
 const grid=new T.GridHelper(14,30,0x3d527c,0x283659);grid.position.y=-.68;grid.material.transparent=true;grid.material.opacity=.46;scene.add(grid);
 const fill=(color,emissiveIntensity=.18)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity,roughness:.32,metalness:.3});
 const edge=(geo,color)=>new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color,transparent:true,opacity:.6}));
 function mesh(geo,mat,x,y,z,parent=scene){const ob=new T.Mesh(geo,mat);ob.position.set(x,y,z);parent.add(ob);return ob;}
 const podium=new T.BoxGeometry(2.04,.28,1.72), bands=[], icons=[];
 for(let i=0;i<3;i++){
   const x=xs[i], group=new T.Group();group.position.set(x,.08,0);scene.add(group);icons.push(group);
   mesh(podium,fill(0x23375a,.1),x,-.5,0);
   const line=edge(podium,colors[i]);line.position.set(x,-.5,0);scene.add(line);
   const mat=fill(colors[i]);bands.push(mat);
   mesh(new T.BoxGeometry(1.92,.06,1.6),mat,x,-.31,0);
   if(i===0){
     for(let k=0;k<3;k++){
       const slab=new T.BoxGeometry(1.14,.095,.76);
       const doc=mesh(slab,fill(0x7baffb,.27),(k-1)*.11,k*.20,0,group);
       doc.rotation.y=k*.15;doc.add(edge(slab,0xaecfff));
     }
     for(let k=0;k<3;k++)mesh(new T.BoxGeometry(.45,.025,.026),fill(0x17294b),(k-1)*.05,.46,-.2+k*.14,group);
   }else if(i===1){
     const core=new T.IcosahedronGeometry(.53,0);
     mesh(core,fill(0x6af0c9,.45),0,.42,0,group);const lines=edge(core,0xe7fff9);lines.position.y=.42;group.add(lines);
     for(let k=0;k<3;k++){const ring=mesh(new T.TorusGeometry(.79,.016,5,48),fill(0x77ffe4,.8),0,.42,0,group);ring.rotation.set(1.15,k*Math.PI/3+.22,k*.4);}
   }else {
     const shape=new T.Shape();shape.moveTo(0,.65);shape.lineTo(.54,.46);shape.lineTo(.43,-.11);shape.lineTo(0,-.49);shape.lineTo(-.43,-.11);shape.lineTo(-.54,.46);shape.closePath();
     const shieldGeo=new T.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:false});
     const shield=mesh(shieldGeo,fill(0x9664da,.25),0,.52,0,group);shield.add(edge(shieldGeo,0xd9b5ff));
     const mark=new T.BufferGeometry().setFromPoints([new T.Vector3(-.25,.6,.16),new T.Vector3(-.06,.38,.16),new T.Vector3(.29,.79,.16)]);group.add(new T.Line(mark,new T.LineBasicMaterial({color:0xf5e8ff})));
   }
 }
 for(const z of [-.31,0,.31]){
   const rail=new T.CylinderGeometry(.022,.022,6.15,12);
   const ob=mesh(rail,fill(z===0?0x558cab:0x324c74),0,-.15,z);ob.rotation.z=Math.PI/2;
 }
 const packets=Array.from({length:5},(_,i)=>mesh(new T.BoxGeometry(.105,.105,.105),fill(i%2?0x78f2d3:0x9e9cff,.8),0,-.12,0));
 let visible=true,start=performance.now();
 function paint(ms){
   const time=motion.matches?0:(ms-start)*.001;
   const step=steps.indexOf(document.documentElement.dataset.flowStep||'intake');
   for(let i=0;i<3;i++){bands[i].emissiveIntensity=i===step?.62:.14;icons[i].position.y=.02+Math.sin(time*1.6+i)*.11;icons[i].rotation.y=i===1?time*.53:i===0?-.1+Math.sin(time*.7)*.17:-.04+Math.sin(time*.72)*.19;}
   for(let i=0;i<packets.length;i++){const t=(time*.16+i/packets.length)%1;packets[i].position.set(-3.06+6.12*t,-.13,(i%3-1)*.31);packets[i].rotation.y=time*.7+i;}
   renderer.render(scene,camera);
 }
 function layout(){
   const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
   renderer.setSize(w,h,false);
   const aspect=w/h,halfY=Math.max(2.42,5.63/aspect);
   camera.left=-halfY*aspect;camera.right=halfY*aspect;camera.top=halfY;camera.bottom=-halfY;camera.updateProjectionMatrix();paint(performance.now());
 }
 function loop(){renderer.setAnimationLoop(visible&&!motion.matches?paint:null);if(visible&&motion.matches)paint(performance.now());}
 new ResizeObserver(layout).observe(viewport);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;loop();}).observe(viewport);
 motion.addEventListener('change',loop);
 new MutationObserver(()=>{if(motion.matches||!visible)paint(performance.now());}).observe(document.documentElement,{attributeFilter:['data-flow-step']});
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();viewport.classList.remove('ready');renderer.setAnimationLoop(null);});
 canvas.addEventListener('webglcontextrestored',()=>{layout();viewport.classList.add('ready');loop();});
 layout();viewport.classList.add('ready');loop();
}catch{ /* The inline workflow illustration remains visible without WebGL or the CDN. */ }
