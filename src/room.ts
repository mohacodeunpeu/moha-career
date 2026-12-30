import {availability,name,t,titles} from './content'
import {icon,link,status} from './ui'
const objects=['formation','marathon','contact','cv','international','parcours','methodes','lamp','clock','keyboard','mouse','paris']
const star='<svg class="star" viewBox="0 0 30 30" aria-hidden="true"><path fill="currentColor" d="M15 0Q16 14 30 15Q16 16 15 30Q14 16 0 15Q14 14 15 0"/></svg>'
const localLabels=():Record<string,string>=>({...titles(),parcours:t('Parcours','Experience','Trayectoria'),cv:'CV',methodes:t('Méthodes','Approach','Método'),international:t('Langues','Languages','Idiomas'),formation:t('Formation','Education','Formación'),marathon:t('Marathon','Marathon','Maratón'),
 lamp:t('Lampe','Lamp','Lámpara'),clock:t('Horloges','World time','Relojes'),mouse:t('Souris','Mouse','Ratón'),keyboard:t('Clavier','Keyboard','Teclado'),paris:t('Paris sous la pluie','Rain in Paris','Lluvia en París')})
const symbols:Record<string,string>={lamp:'business',clock:'time',mouse:'bureau',keyboard:'express',paris:'pin'}
export function room(){
 const labels=localLabels()
 function control(id:string,spot:boolean){
  const href=id==='mouse'?'bureau':id
  const tag=!symbols[id]||id==='mouse'?'a':'button'
  return `<${tag} ${tag==='a'?`href="#${href}"`:`data-effect="${id}"`} class="${spot?'spot':'object'} ${id}" ${spot?`data-object="${id}"`:''} aria-label="${labels[id]}">
  ${spot?`<span>${icon('plus')}</span><b>${labels[id]}</b>`:`${icon(symbols[id]||id)}${labels[id]}`}</${tag}>`
 }
 return `<section class="scene" aria-label="The Business Room">
 <div class="stage">
 <div class="glass"></div>
 <div class="screen"><a href="#bureau" class="enter">
 <div class="byline">${star}${name}${star}</div>
 <h1>PORTFOLIO</h1>
 <div class="ornament">${star}</div>
 <strong>${t('Chargé d’affaires · Commercial B2B','Account Manager · B2B Sales','Gestor de cuentas · Ventas B2B')}</strong>
 <span class="recruit">${t('Business Development · Sales · IA','Business Development · Sales · AI','Desarrollo comercial · Ventas · IA')}</span>
 <span class="start">${t('Entrer dans le bureau','Enter the office','Entrar al escritorio')}${icon('arrow')}</span>
 ${status(availability())}
 </a></div>
 ${objects.map(id=>control(id,true)).join('')}
 <div class="weather"></div>
 </div>
 <div class="room-toast" role="status"></div>
 <div class="views"><button data-pan="-3.2" aria-label="${labels.lamp}">${icon('back')}</button><button data-pan="0">${t('Recentrer','Centre','Centrar')}</button><button data-pan="3.2" aria-label="Paris">${icon('arrow')}</button></div></section>
 <div class="mobile-links">${link('cv',t('Voir mon CV','View my CV','Ver mi CV'),'primary')}${link('contact',t('Me contacter','Contact me','Contactarme'),'secondary')}</div>
 <div class="objects">${objects.filter(id=>!['contact','cv'].includes(id)).map(id=>control(id,false)).join('')}</div>`
}
let on=true,rain=false,timeout=0
export function signal(kind:string,offset=0){
 const stage=document.querySelector<HTMLElement>('.stage')
 if(!stage)return
 stage.dispatchEvent(new CustomEvent('room-action',{detail:{kind,on,rain,offset}}))
 if(kind==='lighting'){
  stage.classList.toggle('dim',!on)
  stage.classList.toggle('rain',rain)
  for(const [key,state] of [['lamp',on],['paris',rain]] as const)document.querySelectorAll('[data-effect="'+key+'"]').forEach(el=>el.setAttribute('aria-pressed',String(state)))
 }
}
export function effect(kind:string){
 if(kind==='lamp')on=!on
 if(kind==='paris')rain=!rain
 const cities=['Paris','Lisbon','New_York','Tokyo']
 const time=cities.map((n,i)=>[t('Paris','Paris','París'),t('Lisbonne','Lisbon','Lisboa'),'New York','Tokyo'][i]+' '+new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:['Europe','Europe','America','Asia'][i]+'/'+n}).format(new Date())).join('   ·   ')
 const messages:Record<string,string>={clock:time,keyboard:t('Touches 1 à 4 · Bureau, Express, CV, Contact','Keys 1–4 · Desktop, Express, CV, Contact','Teclas 1–4 · Escritorio, Exprés, CV, Contacto'),
 lamp:on?t('Lumière de travail','Work light','Luz de trabajo'):t('Clair de lune','Moonlight','Luz de luna'),
 paris:rain?t('Pluie sur Paris','Rain over Paris','Lluvia en París'):t('Ciel dégagé','Clear sky','Cielo despejado')}
 signal(kind);signal('lighting')
 const node=document.querySelector<HTMLElement>('.room-toast')!
 node.textContent=messages[kind];clearTimeout(timeout);timeout=window.setTimeout(()=>node.textContent='',4200)
}
