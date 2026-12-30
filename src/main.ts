import './style.css'
import {apps,lang,setLanguage,t,titles,type Lang} from './content'
import {chooseJob,desktop,express,loadProfile,email} from './pages'
import {updateSales} from './sales'
import {icon,link} from './ui'
import {bindWindow} from './workspace'
import {room,signal,effect} from './room'
import './cinema.css'

const site=document.querySelector<HTMLElement>('#site')!
const pref=matchMedia('(prefers-reduced-motion: reduce)')
let calm=pref.matches||localStorage.motion==='off'
const languages:Lang[]=['fr','en','es']
const initial=new URLSearchParams(location.search).get('lang')||localStorage.locale
setLanguage(languages.includes(initial as Lang)?initial:'fr')
let current='', cleanup:(()=>void)|undefined
let showLabels=false
const clock=new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})
function tick(){const node=document.querySelector('time');if(node)node.textContent=clock.format(new Date())}
setInterval(tick,10000)
function controls(){
 const pause=t('Réduire les animations','Reduce motion','Reducir animaciones')
 return `<button data-motion aria-label="${pause}" title="${pause}" aria-pressed="${calm}">${icon(calm?'calm':'motion')}</button>
 <div class="langs">${languages.map(l=>`<button data-lang="${l}" lang="${l}" aria-label="${l==='fr'?'Français':l==='es'?'Español':'English'}" aria-pressed="${l===lang}">${l.toUpperCase()}</button>`).join('')}</div>`
}
const header=()=>`<header><a class="brand" href="#chambre" aria-label="${titles().chambre}"><b>Moha<span>.</span></b><span>The Business Room</span></a>
<div class="city">${icon('pin')} Paris, FR <i></i><time></time></div>${controls()}</header>`
const footer=(home:boolean)=>`<footer><nav>
${home?link('bureau',t('Bureau','Desktop','Escritorio')):link('chambre',t('Chambre','Room','Despacho'))}
${current==='express'?link('bureau'):link('express','Express','quick')}
${link('cv','CV')}${link('contact')}
</nav><div class="extras">${home?`<button data-help aria-expanded="${showLabels}">${icon('plus')}${t('Explorer les objets','Explore objects','Explorar objetos')}</button>`:link('pourquoi-moi')}</div>
<button data-menu aria-expanded="false" aria-label="${t('Menu','Menu','Menú')}">${icon('menu')}</button></footer>`
function route(){
 const [id,part]=location.hash.slice(1).split('/')
 return {id:Object.hasOwn(titles(),id)?id:'chambre',part}
}
function motion(){
 cleanup?.(); cleanup=undefined
 document.body.classList.toggle('calm',calm)
 const glass=document.querySelector<HTMLElement>('.glass')
 if(glass){
   import('./glass').then(({mountGlass})=>{if(glass.isConnected&&!glass.childElementCount){cleanup=mountGlass(glass,calm);signal('lighting')}}).catch(()=>{})
 }
}
function render(preserve=false){
 const {id,part}=route()
 const home=id==='chambre', fast=id==='express'
 const sy=site.querySelector('.windowbody')?.scrollTop||0
 const y=scrollY,focus=document.activeElement as HTMLElement
 const key=focus?.dataset&&Object.keys(focus.dataset)[0]
 const entering=current==='chambre'&&id==='bureau'&&!calm
 current=id
 document.body.dataset.view=id
 document.title=`${home?'The Business Room':titles()[id]} — Amine Ben Mansour`
 site.innerHTML=`<a class="skip" href="#express">${t('Accès Express','Skip to Express','Acceso exprés')}</a>${header()}
 <main tabindex="-1" class="${home?'room':fast?'reader':'desk'}">${home?room():fast?express():desktop(id)}</main>
 ${footer(home)}<dialog aria-label="${t('Menu','Menu','Menú')}"><div><strong>${t('Menu','Menu','Menú')}</strong><button data-close aria-label="${t('Fermer','Close','Cerrar')}">${icon('close')}</button></div>
 ${['chambre','bureau','express',...apps,'notes','methodes','international','marathon'].map(i=>link(i)).join('')}</dialog>`
 bindWindow(id,preserve)
 tick()
 document.body.classList.toggle('labels',showLabels)
 motion()
 site.querySelectorAll('a[href="#'+id+'"]').forEach(a=>a.setAttribute('aria-current','page'))
 if(preserve){
   if(key)site.querySelector<HTMLElement>(`[data-${key}="${focus.dataset[key]}"]`)?.focus({preventScroll:true})
   if(key==='reset')site.querySelector<HTMLElement>('[data-company="0"]')?.focus({preventScroll:true})
   window.scrollTo(0,y);const inner=site.querySelector('.windowbody');if(inner)inner.scrollTop=sy
 }else{
   const target=fast&&part?document.getElementById('part-'+part):null
   if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView()}
   else {window.scrollTo(0,0);site.querySelector('main')!.focus({preventScroll:true})}
 }
 if(entering)document.querySelector('.window')?.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
}
function back(){
 if(history.state?.inside)history.back()
 else location.hash=['bureau','express'].includes(current)?'chambre':'bureau'
}
function visit(url:string){
 if(url===location.hash){render();return}
 history.pushState({inside:true},'',url);render()
}
let animating=false
site.addEventListener('click',async e=>{
 const el=(e.target as Element).closest<HTMLElement>('button,a')
 if(!el)return
 const url=el.getAttribute('href')
 if(url?.startsWith('#')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault()
   if(animating)return
   if(el.dataset.object)signal(el.dataset.object)
   if((el.classList.contains('enter')||el.classList.contains('mouse'))&&!calm){
     animating=true
     const scene=document.querySelector('.stage')!
     signal('enter')
     await scene.animate([{opacity:1,offset:0},{opacity:1,offset:.71},{opacity:.2}],{duration:565,fill:'forwards'}).finished
     animating=false
     if(!scene.isConnected)return
   }
   visit(url);return
 }
 if(!(el instanceof HTMLButtonElement))return
 const d=el.dataset, dialog=site.querySelector('dialog')!
 if(d.effect){effect(d.effect);return}
 if(d.pan!==undefined){signal('pan',Number(d.pan));return}
 if(d.menu!==undefined){dialog.showModal();el.setAttribute('aria-expanded','true');dialog.onclose=()=>el.setAttribute('aria-expanded','false');return}
 if(d.close!==undefined){dialog.close();return}
 if(d.back!==undefined){back();return}
 if(d.lang){
   setLanguage(d.lang as Lang);localStorage.locale=lang
   const dest=new URL(location.href);dest.searchParams.set('lang',lang);history.replaceState(history.state,'',dest);render(true);return
 }
 if(d.motion!==undefined){calm=!calm;localStorage.motion=calm?'off':'on';render(true);return}
 if(d.help!==undefined){
   showLabels=!showLabels;document.body.classList.toggle('labels',showLabels)
   el.setAttribute('aria-expanded',String(showLabels))
   if(showLabels&&!document.querySelector('.stage.live'))document.querySelector('.objects')?.scrollIntoView()
   return
 }
 if(el.id==='copy'&&email()){
   try{await navigator.clipboard.writeText(email()!);el.querySelector('span')!.textContent=t('Adresse copiée','Email copied','Dirección copiada')}
   catch{el.querySelector('span')!.textContent=email()!}
   return
 }
 if(d.job!==undefined){chooseJob(Number(d.job));render(true);return}
 if(updateSales(el)){
   render(true)
   const target=d.reset!==undefined?'.demo':d.company!==undefined?'.quote':'.answer, .duo, .demo [aria-live]'
   site.querySelector(target)?.scrollIntoView({block:'nearest',behavior:calm?'instant':'smooth'})
 }
})
history.scrollRestoration='manual'
window.addEventListener('popstate',()=>{
 const locale=new URLSearchParams(location.search).get('lang') as Lang
 if(languages.includes(locale))setLanguage(locale)
 render()
})
window.addEventListener('hashchange',()=>{if(current!==route().id)render()})
window.addEventListener('keydown',e=>{
 if(current==='chambre'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!site.querySelector('dialog')?.open&&/^[1-4]$/.test(e.key))visit('#'+['bureau','express','cv','contact'][+e.key-1])
 if(e.key==='Escape'&&!site.querySelector('dialog')?.open&&current!=='chambre'){e.preventDefault();back()}
})
pref.addEventListener('change',()=>{calm=pref.matches||localStorage.motion==='off';render(true)})
render()
loadProfile().then(()=>{
 if(!['cv','contact','express'].includes(current))return
 if(current==='express'&&route().part)render()
 else render(true)
}).catch(()=>{})
