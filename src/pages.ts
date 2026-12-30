import {apps,availability,experience,methods,name,pitch,proof,role,roles,strengths,t,titles} from './content'
import {action,icon,line,link,picks,status} from './ui'
import {sales} from './sales'
type Contact={email:string,phone:string,linkedin:string}
let details:Contact|undefined
export async function loadProfile(){
 if(!['127.0.0.1','localhost'].includes(location.hostname) && import.meta.env.VITE_PROFILE_ENABLED!=='true')return
 const res=await fetch('/profile/contact.json')
 if(!res.ok||!res.headers.get('content-type')?.includes('application/json'))return
 const data=await res.json()
 if(/^[\w.+-]+@[\w.-]+\.[a-zA-Z]+$/.test(data.email) &&
    /^0[67](?:[ .]\d{2}){4}$/.test(data.phone) &&
    /^https:\/\/www\.linkedin\.com\/in\/[\w%-]+\/?$/.test(data.linkedin))details=data
}
export const email=()=>details?.email
const heading=(a:string)=>`<h2>${a}</h2>`
const text=(a:string)=>`<p>${a}</p>`
const ctas=()=>`<div class="actions">${link('cv',t('Voir mon CV','View my CV','Ver mi CV'),'primary')}${link('contact',t('Me contacter','Contact me','Contactarme'),'secondary')}</div>`
const more=(...items:string[])=>`<div class="actions">${items.map(i=>action(i)).join('')}</div>`
const metrics=()=>`<div class="metrics">${proof().map(([n,l,s])=>`<a href="#resultats"><b>${n}</b><strong>${l}</strong><small>${s}</small></a>`).join('')}</div>`
const timeline=()=>`<div class="timeline">${experience().map(([date,org,city,job,...facts])=>`<article><div><small>${date}</small><h3>${org}</h3><span>${city}</span></div><div><strong>${job}</strong>${facts.map(text).join('')}</div></article>`).join('')}</div>`
const tools=()=>line('CRM','HubSpot · Salesforce · Sales Navigator')+line(t('Outils','Tools','Herramientas'),'Excel · Google Sheets · Wix')
const formation=()=>`<div class="degrees">${line('Bachelor REM · Bac+3','PNBS · 2026')}${line('BTS NTC · Bac+2','PNBS · 2025')}</div>${heading(t('Certifications et cours','Certificates and courses','Certificados y cursos'))}
${line('ESSEC Business School','Les Fondamentaux de la Négociation · Coursera')}
${line('Salesforce / Pathstream','Sales and CRM Overview · Coursera')}
${line('Google AI',t('Certificat professionnel','Professional certificate','Certificado profesional'))}
${line('Microsoft',t('GitHub Copilot · cours','GitHub Copilot · course','GitHub Copilot · curso'))}`
const languages=()=>line(t('Français','French','Francés'),t('Langue maternelle','Native','Lengua materna'))+line(t('Anglais','English','Inglés'),'TOEIC 915/990 · B2')+line(t('Arabe','Arabic','Árabe'),t('Avancé','Advanced','Avanzado'))+line(t('Espagnol','Spanish','Español'),'B1')
const contacts=()=>{
 if(!details)return text(t('Coordonnées disponibles dans la version locale autorisée.','Contact details are available in the authorised local version.','Datos de contacto disponibles en la versión local autorizada.'))
 const {phone,email,linkedin}=details
 const row=(id:string,label:string,url:string)=>`<a class="contactlink" href="${url}" ${id==='linkedin'?'target="_blank" rel="noopener noreferrer"':''}>${icon(id)}<span>${label}</span>${icon('external')}</a>`
 return `<div class="contactrows">${row('contact',email,'mailto:'+email)}${row('phone',phone,'tel:+33'+phone.replaceAll(' ','').slice(1))}${row('linkedin','LinkedIn',linkedin)}</div><button id="copy">${icon('copy')} <span aria-live="polite">${t('Copier l’adresse e-mail','Copy email address','Copiar correo')}</span></button>`
}
const brief=()=>`<div class="eyebrow">${status(availability())} · Île-de-France</div><h1>${name}</h1><h3>${role()} · ${t('Recrutement','Recruitment','Selección de personal')}</h3><p class="lead">${pitch()}</p>${ctas()}${metrics()}`
export function express(){
 return `<article class="paper express">${brief()}
 <nav class="tabs">${['parcours','pourquoi-moi','formation','contact'].map(id=>`<a href="#express/${id}">${titles()[id]}</a>`).join('')}</nav>
 <section id="part-parcours">${heading(titles().parcours)}${timeline()}</section>
 <section id="part-pourquoi-moi">${heading(titles()['pourquoi-moi'])}${why()}${tools()}${more('methodes','business')}</section>
 <section id="part-formation">${heading(titles().formation)}${formation()}${heading(titles().international)}${languages()}${more('marathon')}</section>
 <section id="part-contact">${heading(titles().contact)}${status(availability())}${text('Malakoff (92) · Île-de-France · '+t('Permis B','Driving licence B','Permiso de conducir B'))}${contacts()}${more('cv','chambre')}</section></article>`
}
let job=0
export function chooseJob(n:number){job=n}
function why(){
 const list=roles(), points=strengths()
 return `<fieldset><legend>${t('Quel poste souhaitez-vous pourvoir ?','Which role are you hiring for?','¿Qué puesto desea cubrir?')}</legend>${picks(list.map(x=>x[0]),job,'job')}</fieldset>
 <div class="why" aria-live="polite"><div class="eyebrow">${list[job][0]} · ${t('Mes deux atouts clés','My two key strengths','Mis dos puntos fuertes')}</div>
 ${list[job][1].map((id,i)=>i<2?`<article><em>0${i+1}</em><div><h3>${points[id][0]}</h3>${text(points[id][1])}</div></article>`:`<details><summary>${points[id][0]}</summary>${text(points[id][1])}</details>`).join('')}</div>`
}
function page(id:string){
 switch(id){
 case 'bureau':return `<div class="letterhead"><div class="eyebrow">${status(availability())}</div><h1>${name}</h1><p class="lead">${role()} · ${t('Recrutement','Recruitment','Selección de personal')}</p></div>${metrics()}<div class="launchers">${[...apps,'international','notes'].map(k=>link(k)).join('')}</div>`
 case 'profil':return brief()+tools()+more('international','marathon','methodes')
 case 'parcours':return timeline()+more('resultats','cv')
 case 'resultats':return metrics()+heading('DÉFI GROUPE · 2025 – 2026')+
 line('360 000 €',t('Chiffre d’affaires collectif sur un mois d’activité POEI.','Team revenue in one month of the POEI training programme.','Facturación del equipo en un mes del programa de formación POEI.'))+
 line(t('4 placements','4 placements','4 incorporaciones'),t('En deux mois en CFA. Encadrement de deux alternants commerciaux.','In two months at an apprenticeship centre. I also supervised two sales apprentices.','En dos meses en un centro de formación profesional. Supervisé a dos aprendices comerciales.'))+
 line(t('35 présélections','35 pre-screenings','35 preselecciones'),experience()[1][5])+heading('Printemps Haussmann')+
 line('+10 %',experience()[4][4])+more('parcours','pourquoi-moi')
 case 'pourquoi-moi':return why()+more('business','contact')
 case 'cv':return details?`<div class="actions"><a class="primary" href="/profile/cv.pdf" download="Amine-Ben-Mansour-CV.pdf">${icon('download')}${t('Télécharger le CV','Download CV','Descargar CV')}</a><a href="/profile/cv.pdf" target="_blank" rel="noopener" class="secondary">PDF · FR ${icon('external')}</a></div>
 <p>${t('CV original en français · 1 page','Original French CV · 1 page','CV original en francés · 1 página')} · ${action('express',t('Lire en texte','Text version','Versión en texto'))}</p>
 <a href="/profile/cv.pdf" target="_blank" rel="noopener"><img class="cv" src="/profile/cv.png" alt="${t('Ouvrir le CV au format PDF','Open CV as PDF','Abrir el CV en PDF')}"></a>`:text(t('CV disponible en prévisualisation privée.','CV available in private preview.','CV disponible en la vista previa privada.'))
 case 'contact':return status(availability())+heading(t('Parlons de votre équipe.','Let’s talk about your team.','Hablemos de su equipo.'))+text(t('Je recherche un CDI en développement commercial B2B ou en recrutement.','I am looking for a permanent B2B sales or recruitment role.','Busco un contrato indefinido en desarrollo comercial B2B o selección de personal.'))+text('Malakoff (92) · Île-de-France · '+t('Permis B','Driving licence B','Permiso de conducir B'))+contacts()+more('cv')
 case 'formation':return formation()+more('international')
 case 'international':return languages()+heading(t('Lisbonne · 2025','Lisbon · 2025','Lisboa · 2025'))+experience().slice(2,4).map(r=>line(r[1],r[4])).join('')+more('parcours')
 case 'marathon':return `<div class="medal">${icon('marathon')}<b>42,195 km</b><span>2026 · ${t('Copenhague','Copenhagen','Copenhague')}</span></div>`+heading(t('Tenir la distance','Going the distance','Mantener el ritmo'))+text(t('Le marathon de Copenhague illustre ce que j’aime dans la prospection. Se fixer une étape réaliste, tenir un rythme et rester régulier quand la réponse se fait attendre.','The Copenhagen Marathon captures what I enjoy about prospecting. Set a realistic milestone, find a pace and stay consistent when a reply takes time.','El maratón de Copenhague refleja lo que me gusta de la prospección. Fijar una meta realista, encontrar el ritmo y ser constante aunque tarde la respuesta.'))+more('methodes')
 case 'notes':return `<p>${t('Vos notes restent dans cet onglet et disparaissent au rechargement.','Your notes stay in this tab and disappear on reload.','Las notas se quedan en esta pestaña y desaparecen al recargar.')}</p><textarea maxlength="5000" aria-label="${titles().notes}"></textarea>`
 case 'methodes':return methods().map(([a,b],i)=>line('0'+(i+1)+' / '+a,b)).join('')+more('business')
 case 'business':return sales()+more('methodes','contact')
 default:return ''
 }
}
export function desktop(id:string){
 const root=id==='bureau'
 return `<section class="window ${root?'home':''}"><div class="bar"><button data-back aria-label="${t('Retour','Back','Volver')}">${icon('back')}</button><a href="#bureau">${icon('bureau')} ${titles().bureau}</a><span> / MOHA 27</span><button data-expand aria-label="${t('Agrandir ou restaurer','Maximise or restore','Ampliar o restaurar')}">${icon('plus')}</button><a href="#${root?'chambre':'bureau'}" aria-label="${t('Fermer','Close','Cerrar')}">${icon('close')}</a></div>
 <div class="windowbody">${root?'':`<nav class="rail">${[...apps,'international','notes'].map(k=>link(k,undefined,k===id?'active':'')).join('')}</nav>`}
 <article class="paper ${id}">${root||id==='profil'?'':`<h1>${titles()[id]}</h1>`}${page(id)}</article></div></section>`
}
