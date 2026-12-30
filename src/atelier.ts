import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {t} from './content'

type Parent=T.Object3D
const pi=Math.PI
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function add<O extends Parent>(parent:Parent,obj:O,x:number,y:number,z:number){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
const group=(p:Parent,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z)
const basic=(color:string)=>new T.MeshBasicMaterial({color})
function surface(color:string,roughness=.65,metalness=0){
 return new T.MeshStandardMaterial({color,roughness,metalness})
}
function texture(w:number,h:number,paint:(g:CanvasRenderingContext2D)=>void){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d')!)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function box(p:Parent,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
 const geo=r?new RoundedBoxGeometry(w,h,d,2,Math.min(w/2,h/2,d/2,r)):new T.BoxGeometry(w,h,d)
 return add(p,new T.Mesh(geo,m),x,y,z)
}
function cyl(p:Parent,m:T.Material,x:number,y:number,z:number,r:number,h:number,top=r){
 return add(p,new T.Mesh(new T.CylinderGeometry(top,r,h,40),m),x,y,z)
}
function tube(p:Parent,m:T.Material,r:number,pts:number[][]){
 const path=new T.CatmullRomCurve3(pts.map(([x,y,z])=>vec(x,y,z)))
 return add(p,new T.Mesh(new T.TubeGeometry(path,Math.max(32,pts.length*2),r,8,false),m),0,0,0)
}
function plane(p:Parent,m:T.Material,x:number,y:number,z:number,w:number,h:number){
 return add(p,new T.Mesh(new T.PlaneGeometry(w,h),m),x,y,z)
}
function graphic(p:Parent,x:number,y:number,z:number,w:number,h:number,write:(g:CanvasRenderingContext2D)=>void){
 const tex=texture(768,Math.round(768*h/w),write)
 return plane(p,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z,w,h)
}
function mark(p:Parent,x:number,y:number,z:number,w:number,str:string,color:string){
 return graphic(p,x,y,z,w,w*.23,g=>{
  g.fillStyle=color;g.textAlign='center';g.font='bold 112px Georgia';g.fillText(str,384,127,755)
 })
}
// Join static submeshes in the local coordinates of each moving part.
function batch(p:T.Group){
 const buckets=new Map<T.Material,T.Mesh[]>()
 for(const o of p.children){
  if(!(o instanceof T.Mesh)||o.material.transparent||o.material.map)continue
  if(!buckets.has(o.material))buckets.set(o.material,[])
  buckets.get(o.material)!.push(o)
 }
 buckets.forEach((meshes,m)=>{
  if(meshes.length<3)return
  const gs=meshes.map(o=>{o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;return g.applyMatrix4(o.matrix)})
  p.add(new T.Mesh(mergeGeometries(gs),m))
  meshes.forEach(o=>{p.remove(o);o.geometry.dispose()})
  gs.forEach(g=>g.dispose())
 })
}
export function atelier(scene:T.Scene,update:()=>void){
 let seed=45
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const root=group(scene)
 const ivory=surface('#e6dcc0',.38),trim=surface('#a89a7e'),ink=surface('#121820',.45)
 const black=surface('#05090e'),gold=surface('#dcaa5b',.26,.62),bronze=surface('#835727',.34,.38)
 const sage=surface('#1c4b46',.35),wall=surface('#173043'),paper=surface('#fff1cd')
 const tan=surface('#8c401c',.48),leather=surface('#442116',.5)
 const velvet=surface('#132e35'),light=basic('#ffebad')
 const grain=texture(1024,512,g=>{
  g.fillStyle='#65351f';g.fillRect(0,0,1024,512)
  for(let i=0;i<3200;i++){
   const y=rand()*512
   g.strokeStyle=rand()<.48?'#39190318':'#da8a4312';g.lineWidth=.2+rand()*1.7
   g.beginPath()
   for(let j=0;j<=1024;j+=8)g.lineTo(j,y+5*Math.sin(.009*j+.1*y)+2*Math.sin(.017*j+.4*y)+rand()*1.6)
   g.stroke()
  }
  for(let i=0;i<6;i++)g.fillStyle='#270d0755',g.fillRect(0,85*i,1024,1)
 })
 const wood=surface('#ffffff',.42);wood.map=grain;wood.bumpMap=grain;wood.bumpScale=.035
 const halo=texture(256,256,g=>{
  const a=g.createRadialGradient(128,128,0,128,128,128)
  a.addColorStop(0,'#fff');a.addColorStop(.4,'#ffffff8d');a.addColorStop(.75,'#ffffff27');a.addColorStop(1,'#ffffff00')
  g.fillStyle=a;g.fillRect(0,0,256,256)
 })
 function shade(x:number,z:number,w:number,d:number,op=.94){
  const m=new T.MeshBasicMaterial({map:halo,color:'#120901',transparent:true,opacity:op,depthWrite:false})
  plane(root,m,x,.006,z,w,d).rotation.x=-pi/2
 }
 function glow(p:Parent,x:number,y:number,z:number,w:number,c:string,power:number){
  const s=add(p,new T.Sprite(new T.SpriteMaterial({map:halo,color:c,depthWrite:false,blending:T.AdditiveBlending,opacity:power})),x,y,z)
  s.scale.setScalar(w);return s
 }
 // Study and window, separate distant city plane for parallax
 scene.background=new T.Color('#15243b')
 box(root,wood,0,-.17,.25,18,.34,7.5,.06)
 box(root,wall,-3.6,2.4,-2.62,11.5,8,.18)
 box(root,wood,-3.5,.48,-2.46,11.5,.96,.16)
 for(let i=-9;i<=2;i++)box(root,wood,i,.48,-2.34,.07,.94,.06,.02)
 for(const y of [.91,1,1.08])box(root,y===1?bronze:wood,-3.5,y,-2.32,11.6,.062,.14,.012)
 const city=new T.TextureLoader().load('/horizon.webp',update);city.colorSpace=T.SRGBColorSpace
 const sky=new T.MeshBasicMaterial({map:city,color:'#f5fbff'})
 plane(root,sky,5.32,2.07,-5.7,7.35,6.02)
 for(const x of [2.12,2.24,3.04,5.49,6.33,7.15])box(root,ink,x,2.76,-2.4,.09,6,.2,.018)
 for(const y of [.4,1.1,4.52])box(root,ink,4.48,y,-2.38,4.9,.09,.19,.018)
 box(root,wood,4.45,.42,-2.32,4.98,.14,.72,.034)
 for(let i=0;i<9;i++){
  const y=5.1-i*.137
  box(root,ink,4.48,y,-2.1,4.7,.045,.18,.012).rotation.x=-.31
 }
 // Frame and embossed certificate
 const cert=group(root,-4.57,3.10,-2.35)
 for(const [w,h,z,m] of [[2.03,1.43,0,wood],[1.92,1.32,.05,gold],[1.87,1.27,.075,ink],[1.74,1.14,.095,paper]] as const)box(cert,m,0,0,z,w,h,.065,.018)
 graphic(cert,0,0,.131,1.65,1.06,g=>{
  g.strokeStyle='#765036';g.strokeRect(8,8,752,474);g.fillStyle='#4f3721';g.textAlign='center'
  g.font='25px Georgia';g.fillText('P  N  B  S    •    P A R I S',384,97)
  g.font='italic 78px Georgia';g.fillText('Bachelor REM',384,208)
  g.font='32px Georgia';g.fillText('Amine Ben Mansour',384,295)
  g.font='26px Georgia';g.fillText('—  2026  —',384,356)
  g.fillStyle='#8c4735';g.beginPath();g.arc(640,376,47,0,pi*2);g.fill()
  g.fillStyle='#ffdb90';g.font='52px Georgia';g.fillText('✦',640,392)
 })
 // Ribbon and medal
 for(const x of [-.08,.08])box(root,sage,-3.18+x,3.21,-2.26,.105,1.06,.04).rotation.z=x*1.6
 cyl(root,gold,-3.18,2.59,-2.23,.23,.065).rotation.x=pi/2
 cyl(root,bronze,-3.18,2.59,-2.18,.19,.03).rotation.x=pi/2
 mark(root,-3.18,2.59,-2.16,.33,'42.195','#fbd480')
 // Porcelain CRT. Deep tapered bevel, glass, inset speaker and indicator.
 const pc=group(root,0,0,.08)
 box(pc,trim,0,.145,0,2.98,.28,1.65,.12)
 box(pc,ivory,0,.265,0,3.2,.18,1.74,.083)
 box(pc,trim,0,1.94,-.77,3.78,3.04,1.55,.28)
 box(pc,ivory,0,2,.13,4.18,3.32,1.55,.24)
 box(pc,trim,0,2.1,.838,3.91,2.85,.22,.11)
 box(pc,ink,0,2.1,.87,3.77,2.72,.23,.11)
 const screen=surface('#082631',.23,.12);screen.emissive.set('#03232b')
 box(pc,screen,0,2.1,.781,3.65,2.58,.48,.22)
 for(let i=0;i<31;i++)box(pc,ink,.55+.036*i,.572,.908,.017,.127,.013,.005)
 for(let i=0;i<3;i++)box(pc,trim,-.2+i*.2,.57,.912,.131,.062,.05,.016)
 box(pc,gold,1.815,.58,.887,.152,.135,.066,.023)
 box(pc,light,1.815,.58,.925,.087,.07,.025,.01)
 glow(pc,1.815,.58,.95,.32,'#ffb025',.82)
 mark(pc,-1.34,.565,.908,.85,'MOHA   /   27','#402d22')
 batch(pc);shade(0,0,6.5,3.5);shade(0,.63,4.8,1.9)
 // Solid keycaps and legends
 const keyboard=group(root,-.16,.075,2.08)
 keyboard.rotation.x=.088
 box(keyboard,trim,0,0,0,2.99,.128,.94,.057)
 box(keyboard,ivory,0,.041,0,3.05,.112,.94,.044)
 box(keyboard,ink,0,.093,0,2.94,.035,.83,.016)
 const glyphs=['1234567890−+=','AZERTYUIOP[]','QSDFGHJKLM%','WXCVBN,.;:/']
 for(let j=0;j<5;j++){
  const len=j===4?7:15
  for(let i=0;i<len;i++){
   const width=j===4&&i===3?1.45:.172
   const x=(i-7)*.192
   const xx=j===4?(i===3?0:(i-3)*.237+Math.sign(i-3)*.61):x
   box(keyboard,j===0&&i===0?tan:i===14&&j===2?sage:i===0||i>12||j===4?trim:ivory,xx,.137,j*.16-.32,width,.097,.141,.02)
  }
 }
 graphic(keyboard,0,.188,-.078,2.88,.64,g=>{
  g.fillStyle='#483936';g.font='18px monospace';g.textAlign='center'
  glyphs.forEach((row,j)=>row.split('').forEach((ch,i)=>g.fillText(ch,76+i*51.2,27+j*42.5)))
 }).rotation.x=-pi/2
 batch(keyboard);shade(-.16,2.21,4.63,1.54)
 // Optical mouse and the cord
 const mouse=group(root,1.75,.081,2.14)
 mouse.rotation.y=-.19
 box(mouse,trim,0,0,0,.42,.13,.65,.065)
 box(mouse,ivory,0,.056,0,.43,.17,.66,.085)
 box(mouse,ink,0,.139,-.159,.012,.008,.23)
 box(mouse,bronze,0,.15,-.09,.043,.039,.096,.018)
 tube(root,ink,.016,[[1.81,.12,1.87],[1.78,.07,1.35],[2.12,.06,1.1],[2.15,.06,.22],[1.18,.04,-.47]])
 shade(1.75,2.2,.79,1.03)
 // Lamp in spun brass with a glass green shade
 const lamp=group(root,-3.36,0,-.04)
 for(const [r,h,y,m] of [[.5,.084,.063,bronze],[.46,.08,.134,gold],[.29,.135,.205,bronze],[.047,1.89,1.175,gold],[.13,.14,.36,bronze],[.158,.23,2.05,bronze]] as const)cyl(lamp,m,0,y,0,r,h)
 tube(lamp,gold,.036,[[-.63,2.16,0],[-.48,1.97,-.11],[0,1.94,-.13],[.48,1.97,-.11],[.63,2.16,0]])
 const jade=surface('#12624a',.19,.25)
 const shadeTop=add(lamp,new T.Mesh(new T.SphereGeometry(1,48,20,0,2*pi,0,pi*.49),jade),0,2.12,0)
 shadeTop.scale.set(.788,.409,.46)
 const rim=cyl(lamp,gold,0,2.117,0,.796,.045);rim.scale.z=.59
 const bulb=basic('#ffecae')
 cyl(lamp,bulb,0,2.08,0,.74,.042).scale.z=.54
 tube(lamp,gold,.009,[[.43,2.08,.15],[.43,1.6,.15]])
 cyl(lamp,gold,.43,1.56,.15,.035,.089)
 const aura=glow(lamp,0,2.045,.35,2.1,'#ff9b38',.53)
 shade(-3.36,0,2.14,1.6)
 // Desk phone
 const phone=group(root,-2.87,.17,1.01);phone.rotation.y=.27
 box(phone,black,0,0,0,1.32,.28,.96,.117)
 const pad=group(phone,0,.164,0);pad.rotation.x=.33
 box(pad,ink,0,0,0,1.2,.22,.86,.093)
 for(let i=0;i<12;i++)box(pad,i===11?tan:trim,(i%3-1)*.192,.134,Math.floor(i/3)*.119-.098,.156,.06,.089,.021)
 const receiver=group(phone,0,.477,-.287)
 box(receiver,ink,0,0,0,1.28,.19,.269,.093)
 for(const s of [-1,1])box(receiver,black,s*.557,-.068,0,.305,.33,.365,.105)
 tube(phone,black,.022,Array.from({length:160},(_,i)=>[-.75+Math.cos(i*.86)*.055,.44-i*.0035+.05*Math.sin(i*.86),-.26+i*.0042]))
 shade(-2.87,1.12,2.4,1.67);batch(pad)
 // Leather satchel with stitching and brass hardware
 const bag=group(root,3.36,0,-.082);bag.rotation.y=-.235
 box(bag,leather,0,.72,0,1.875,1.435,.524,.105)
 box(bag,tan,0,.73,.208,1.817,1.334,.143,.067)
 box(bag,leather,0,1.161,.247,1.87,.61,.163,.077)
 tube(bag,leather,.069,[[-.375,1.42,0],[-.31,1.63,0],[0,1.68,0],[.31,1.63,0],[.375,1.42,0]])
 for(const x of [-.58,.58]){
  box(bag,leather,x,.76,.32,.161,1.29,.061,.024)
  for(const z of [-.065,.065])box(bag,bronze,x+z,.73,.354,.009,1.22,.006)
  box(bag,gold,x,.885,.36,.225,.245,.068,.025)
  box(bag,leather,x,.885,.39,.163,.151,.02)
  box(bag,gold,x,.859,.412,.044,.159,.033,.01)
  box(bag,gold,x*.64,1.452,0,.144,.076,.19,.016)
 }
 for(let i=0;i<43;i++)box(bag,bronze,-.86+.041*i,.914,.334,.021,.009,.009)
 mark(bag,0,1.152,.339,.39,'ABM','#dfb773')
 shade(3.36,.1,3.5,2.04);batch(bag)
 // Folio and notebook
 const folio=group(root,-2.42,.056,2.28);folio.rotation.y=.24
 box(folio,bronze,0,0,0,1.25,.04,1.05,.018)
 box(folio,paper,0,.037,0,1.22,.06,1.006,.019)
 box(folio,ivory,0,.074,0,1.25,.023,1.025,.01)
 box(folio,gold,.33,.09,-.54,.48,.032,.17,.016)
 mark(folio,-.12,.09,-.06,.71,'C.V.','#402416').rotation.x=-pi/2
 mark(folio,0,.09,.187,.97,'AMINE BEN MANSOUR','#643e25').rotation.x=-pi/2
 shade(-2.44,2.31,2.21,1.65)
 const book=group(root,3.08,.105,2.05);book.rotation.y=-.28
 box(book,paper,0,0,0,1.06,.127,1.26,.028)
 for(const y of [-.07,.07])box(book,sage,0,y,0,1.113,.04,1.31,.019)
 box(book,velvet,.354,.093,0,.058,.018,1.304)
 mark(book,-.075,.095,-.08,.65,t('CARNET','NOTES','NOTAS'),'#e5bf72').rotation.x=-pi/2
 const pen=group(book,-.07,.15,.39);pen.rotation.y=.11;pen.rotation.z=pi/2
 cyl(pen,black,0,0,0,.039,.96)
 for(const y of [-.46,-.22,.44])cyl(pen,gold,0,y,0,.042,.044)
 shade(2.93,2,1.99,2.31)
 // Paris time
 const clock=group(root,2.486,.289,.91);clock.rotation.y=-.18
 box(clock,ink,0,0,0,.98,.438,.38,.085)
 box(clock,black,0,0,.178,.895,.363,.073,.035)
 const time=graphic(clock,0,0,.22,.815,.26,()=>{})
 const dial=(time.material as T.MeshBasicMaterial).map!
 function tick(){
  const c=dial.image as HTMLCanvasElement,g=c.getContext('2d')!
  g.clearRect(0,0,c.width,c.height);g.fillStyle='#ffcc85';g.textAlign='center';g.font='bold 205px monospace'
  g.fillText(new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}).format(new Date()),384,191)
  dial.needsUpdate=true
 }
 tick();shade(2.52,1.1,1.6,1)
 const key=add(scene,new T.PointLight(0xffa049,8,8,1.65),-3.23,1.91,.73)
 const fill=add(scene,new T.DirectionalLight(0xffe6c6,0.74),-3,6,6)
 const moon=add(scene,new T.PointLight(0x739eff,17,10,1.65),3.7,3.78,.52)
 scene.add(new T.HemisphereLight(0xafceff,0x844522,.68))
 add(scene,new T.PointLight(0x89e4ff,1.52,3.9),0,1.8,1.58)
 // A low spotlight grazes the keys and casts relief across the walnut.
 const beam=add(scene,new T.SpotLight(0xffc079,27,10,1.24,.93,1.7),-2.77,3.72,3.35)
 beam.target=add(scene,new T.Object3D(),-.6,.08,1.2)
 beam.castShadow=true;beam.shadow.mapSize.set(1024,1024);beam.shadow.bias=-.0002;beam.shadow.normalBias=.012
 beam.shadow.camera.near=.3;beam.shadow.camera.far=11
 beam.shadow.autoUpdate=false;beam.shadow.needsUpdate=true
 const backdrop=texture(512,512,g=>{
  for(let n=0;n<29000;n++){
   g.fillStyle=rand()<.5?'#ffffff0d':'#060b1e33';g.fillRect(rand()*512,rand()*512,1.5,1.5)
  }
 })
 for(const mat of [leather,tan,sage,ivory,wall]){
   mat.bumpMap=backdrop;mat.bumpScale=mat===ivory?.002:.014
 }
 for(const sx of [-6.6,-5.49,-2.36,-1.72]){
   box(root,velvet,sx,2.94,-2.48,.085,3.74,.07,.012)
   box(root,bronze,sx+.05,2.94,-2.48,.013,3.74,.07)
 }
 for(const y of [1.32,4.12])box(root,velvet,-3.93,y,-2.46,3.14,.056,.076)
 for(let row=0;row<5;row++){
  const z=row*.16-.32
  for(let j=0;j<2;j++)box(keyboard,black,1.457-j*2.914,.101,z,.019,.015,.119)
 }
 for(let i=0;i<12;i++){
  const label='123456789*0#'[i]
  mark(pad,(i%3-1)*.192,.166,Math.floor(i/3)*.119-.098,.071,label,'#120f0a').rotation.x=-pi/2
 }
 for(const x of [-.21,.21])box(clock,bronze,x,-.24,0,.112,.144,.21,.03)
 shade(0,.92,4.51,.91);shade(-2.87,1.14,1.82,1.53)
 shade(2.56,1,1.28,.91);shade(3.21,.41,2.5,1.22)
 root.traverse(o=>{if(o instanceof T.Mesh && o.material.isMeshStandardMaterial){
   o.receiveShadow=true;o.castShadow=o.parent!==root
 }})
 return {tick,root,keyboard,receiver,book,bag,mouse,folio,cert,
  lighting(on:boolean,rain:boolean){
   beam.intensity=on?27:4;key.intensity=on?8:.02;aura.visible=on;bulb.color.set(on?'#ffecae':'#6e735d')
   fill.intensity=on?0.74:.34;moon.intensity=rain?23:17
   sky.color.set(rain?'#7798c9':'#f5fbff')
  }}
}
