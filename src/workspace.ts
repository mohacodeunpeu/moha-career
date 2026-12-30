import './workspace.css'
let text=''
let position={x:0,y:0,expanded:false}
export function bindWindow(id:string,preserve:boolean){
 const card=document.querySelector<HTMLElement>('.window')
 if(!card)return
 const bar=card.querySelector<HTMLElement>('.bar')!
 const expand=bar.querySelector<HTMLButtonElement>('[data-expand]')!
 const notes=card.querySelector('textarea')
 if(notes){notes.value=text;notes.oninput=()=>{text=notes.value}}
 if(!preserve)position={x:0,y:0,expanded:false}
 function move(x:number,y:number){
  const maxX=Math.max(0,(innerWidth-card!.offsetWidth)/2-5)
  const maxY=Math.max(0,(innerHeight-card!.offsetHeight-132)/2-3)
  position.x=Math.min(maxX,Math.max(-maxX,x))
  position.y=Math.min(maxY,Math.max(-maxY,y))
  card!.style.setProperty('--dx',position.x+'px')
  card!.style.setProperty('--dy',position.y+'px')
 }
 function fit(){
  card!.classList.toggle('expanded',position.expanded)
  expand.setAttribute('aria-pressed',String(position.expanded))
  move(position.x,position.y)
 }
 fit();window.onresize=fit
 expand.onclick=()=>{position.expanded=!position.expanded;fit()}
 bar.ondblclick=e=>{if(!(e.target as Element).closest('a,button'))expand.click()}
 bar.onpointerdown=e=>{
  if(e.button||position.expanded||innerWidth<981||(e.target as Element).closest('a,button'))return
  const dx=e.clientX-position.x,dy=e.clientY-position.y
  bar.setPointerCapture(e.pointerId)
  bar.onpointermove=m=>{if(bar.hasPointerCapture(m.pointerId))move(m.clientX-dx,m.clientY-dy)}
  bar.onlostpointercapture=()=>{bar.onpointermove=null}
 }
 if(id==='business'){
  const output=card.querySelector<HTMLButtonElement>('[data-export]')
  if(output)output.onclick=()=>{
   const details=[...card.querySelectorAll<HTMLElement>('.answer h3,.quote,.answer .line')].map(e=>e.innerText)
   const url=URL.createObjectURL(new Blob(['SALES INTELLIGENCE · SIMULATION\n\n'+details.join('\n\n')],{type:'text/plain;charset=utf-8'}))
   const a=document.createElement('a');a.href=url;a.download='simulation-crm.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
 }
}
