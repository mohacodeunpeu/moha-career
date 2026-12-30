import {PerspectiveCamera,Scene,WebGLRenderer,Vector3,Mesh,Material,Texture,PCFShadowMap} from 'three'
import {atelier} from './atelier'

const points:Record<string,number[]>={formation:[-4.57,3.1,-2.16],marathon:[-3.18,2.59,-2.16],contact:[-2.92,.55,1.35],cv:[-2.4,.136,2.26],international:[3.54,2.1,-2.19],parcours:[3.18,1,.46],methodes:[3.08,.21,2.05],lamp:[-3.36,2.09,.12],clock:[2.49,.29,1.15],mouse:[1.75,.189,2.12],keyboard:[-.18,.23,2.09],paris:[4.43,2.88,-2.17]}
const vec=(x=0,y=0,z=0)=>new Vector3(x,y,z)
export function mountGlass(host:HTMLElement,calm:boolean){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
 if(!context)return
 const renderer=new WebGLRenderer({canvas,context,antialias:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFShadowMap
 const scene=new Scene(), camera=new PerspectiveCamera(31,1,.15,36)
 const stage=host.closest<HTMLElement>('.stage')!
 const glass=stage.querySelector<HTMLElement>('.screen')!
 const spots=[...stage.querySelectorAll<HTMLElement>('[data-object]')].map(e=>[e,vec(...points[e.dataset.object!])] as const)
 let w=1,h=1,targetX=0,targetY=0,x=0,y=0,pan=0,panTo=0,zoom=0,frame=0,disposed=false,small=false
 let timing=0,hit='',intro=0
 const pulse=()=>{if(!disposed&&!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
 const kit=atelier(scene,pulse)
 function project(point:Vector3){
  const q=point.clone().project(camera)
  return [(1+q.x)*w/2,(1-q.y)*h/2]
 }
 function draw(now:number){
  frame=0
  if(disposed||document.hidden||!stage.isConnected)return
  const delta=(to:number,n:number)=>Math.abs(n-to)<.001?to:n+(to-n)*(calm?1:.155)
  x=delta(targetX,x);y=delta(targetY,y);pan=delta(panTo,pan)
  const span=small?Math.min(1,Math.max(.7,(1.8-w/h)*1.16)):0
  const focus=pan*span
  if(intro>0)zoom=Math.min(1,(now-intro)/560)**2.8
  const bob=timing?Math.sin(Math.max(0,Math.min(1,(now-timing)/460))*Math.PI):0
  camera.position.set(x*.72+focus*.68,3.47-y*.27-zoom*1.37,9.4-zoom*5.45)
  camera.lookAt(focus,1.56+zoom*.54,.96)
  camera.updateMatrixWorld()
  kit.keyboard.position.y=.075-(hit==='keyboard'?.056*bob:0)
  kit.receiver.position.y=.477+(hit==='contact'?.2*bob:0)
  kit.mouse.position.x=1.75+(hit==='mouse'?.085*bob:0)
  kit.bag.rotation.y=-.235+(hit==='parcours'?.17*bob:0)
  kit.book.rotation.y=-.28+(hit==='methodes'?.19*bob:0)
  kit.folio.position.y=.056+(hit==='cv'?.08*bob:0)
  kit.cert.rotation.z=hit==='formation'?.04*bob:0
  const [l,top]=project(vec(-1.77,3.31,1.1)),[r,bt]=project(vec(1.77,.89,1.1))
  const [cx,cy]=project(vec(0,2.1,1.1))
  Object.assign(glass.style,{width:(r-l)+'px',height:(bt-top)+'px',left:cx+'px',top:cy+'px',transform:`translate(-50%,-50%) perspective(1000px) rotateY(${(x+focus)*-4}deg) rotateX(${-8*(1-zoom)}deg)`})
  for(const [el,v] of spots){
   const [a,b]=project(v)
   el.style.left=a+'px';el.style.top=b+'px'
   el.style.visibility=a<10||a>w-10||b<8||b>h-8?'hidden':'visible'
  }
  renderer.render(scene,camera)
  stage.classList.add('live')
  if(x!==targetX||y!==targetY||pan!==panTo||now-timing<460&&timing!==0||intro&&zoom<1)pulse()
 }
 function fit(){
  w=Math.max(host.clientWidth,1);h=Math.max(host.clientHeight,1);small=w/h<1.38
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6,Math.sqrt(2350000/(w*h))))
  renderer.setSize(w,h,false);camera.aspect=w/h
  camera.fov=2*Math.atan(Math.max(4.975,Math.min(8.8,(small?4.7:8.73)/camera.aspect))/17.28)*180/Math.PI
  camera.updateProjectionMatrix();pulse()
 }
 const obs=new ResizeObserver(fit);obs.observe(host)
 host.append(canvas);fit()
 function pointer(e:PointerEvent){
  if(e.pointerType==='touch'||calm)return
  const rect=stage.getBoundingClientRect()
  targetX=((e.clientX-rect.x)/w-.5)*1.28;targetY=((e.clientY-rect.y)/h-.5)*2
  pulse()
 }
 let start=0,origin=0,swiped=false
 function down(e:PointerEvent){start=e.clientX;origin=panTo;swiped=false}
 function swipe(e:PointerEvent){
  if(e.pointerType!=='touch'||!small||!e.buttons)return
  if(Math.abs(e.clientX-start)>9){
   swiped=true;panTo=Math.max(-3.55,Math.min(3.55,origin+(start-e.clientX)/w*6));pulse()
  }
 }
 function prevent(e:Event){if(swiped){e.stopImmediatePropagation();e.preventDefault();swiped=false}}
 function interaction(e:Event){
  const {kind,on,rain,offset}= (e as CustomEvent).detail
  if(kind==='pan'){panTo=offset;pulse();return}
  if(kind==='enter'&&!calm){intro=performance.now();pulse();return}
  if(kind==='lighting')kit.lighting(on,rain)
  else if(!calm){hit=kind;timing=performance.now()}
  pulse()
 }
 function leave(){targetX=targetY=0;pulse()}
 stage.addEventListener('pointermove',pointer);stage.addEventListener('pointerleave',leave)
 stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',swipe)
 stage.addEventListener('click',prevent,true)
 stage.addEventListener('room-action',interaction)
 document.addEventListener('visibilitychange',pulse)
 function hover(e:PointerEvent){
  const node=(e.target as Element).closest<HTMLElement>('[data-object]')
  if(node&&e.pointerType!=='touch'&&!calm&&performance.now()-timing>360){
   hit=node.dataset.object!;timing=performance.now();pulse()
  }
 }
 stage.addEventListener('pointerover',hover)
 const interval=setInterval(()=>{if(!document.hidden){kit.tick();pulse()}},10000)
 return ()=>{
  disposed=true;cancelAnimationFrame(frame);clearInterval(interval);obs.disconnect()
  stage.removeEventListener('pointerover',hover);stage.removeEventListener('pointermove',pointer);stage.removeEventListener('pointerleave',leave)
  stage.removeEventListener('pointerdown',down);stage.removeEventListener('pointermove',swipe)
  stage.removeEventListener('click',prevent,true)
  stage.removeEventListener('room-action',interaction);document.removeEventListener('visibilitychange',pulse)
  const mats=new Set<Material>()
  scene.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();mats.add(o.material)}else if('material'in o)mats.add(o.material as Material)})
  mats.forEach(m=>{Object.values(m).forEach(v=>{if(v instanceof Texture)v.dispose()});m.dispose()})
  renderer.dispose();renderer.forceContextLoss();canvas.remove()
 }
}
