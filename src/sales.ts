import {t} from './content'
import {icon,line,picks} from './ui'

const prospects=()=>[
 ['Orbe RH',t('Une agence ouvre deux antennes et reçoit trop peu de candidatures qualifiées.','An agency is opening two branches and is short of qualified applicants.','Una agencia abre dos sucursales y recibe pocas candidaturas adecuadas.'),t('Recruter','Hiring','Contratar'),t('Sélectionner un poste pilote, puis mesurer le nombre de profils retenus par entretien.','Pilot one vacancy and track shortlisted candidates per interview.','Elegir una vacante piloto y medir cuántos perfiles se seleccionan por entrevista.'),t('Pour vos deux ouvertures, quel poste doit être pourvu en premier ? Je vous propose de définir ensemble trois critères de sélection.','For your two openings, which role needs filling first? Let’s agree on three selection criteria.','De cara a las dos aperturas, ¿qué puesto necesitan cubrir primero? Les propongo acordar tres criterios de selección.')],
 ['Nacre Systems',t('Une équipe logiciel perd des opportunités entre la première démo et la relance.','A software sales team loses opportunities between first demo and follow-up.','Un equipo de software pierde oportunidades entre la primera demostración y el seguimiento.'),t('Structurer le CRM','CRM process','Organizar el CRM'),t('Attribuer chaque démo à un responsable et mesurer le délai de relance.','Assign each demo to an owner and measure time to follow-up.','Asignar un responsable a cada demostración y medir el tiempo de respuesta.'),t('Après vos démos, où les prospects décrochent-ils ? Je vous propose de revoir trois dossiers pour tester une relance à 48 h.','Where do leads drop out after your demos? Let’s review three deals to test a 48-hour follow-up.','¿En qué momento se pierde el contacto después de la demostración? Les propongo revisar tres casos y probar un seguimiento a las 48 horas.')],
 ['Atelier Rive',t('Une marque arrive à Lisbonne sans réseau de distributeurs locaux.','A brand is launching in Lisbon without a local distributor network.','Una marca llega a Lisboa sin una red de distribuidores locales.'),t('Prospecter','Prospecting','Prospectar'),t('Tester une séquence de prospection bilingue sur dix distributeurs et comparer les réponses.','Test bilingual outreach with ten distributors and compare reply rates.','Probar una secuencia bilingüe con diez distribuidores y comparar las respuestas.'),t('Pour votre lancement à Lisbonne, quels distributeurs ciblez-vous ? Je vous propose une première liste de dix contacts à valider.','Which distributors fit your Lisbon launch? I suggest we review a shortlist of ten contacts.','¿Qué distribuidores buscan para el lanzamiento en Lisboa? Les propongo validar una lista inicial de diez contactos.')]]
let company=0,need=-1,soon=-1,owner=-1
export function sales(){
 const a=prospects(), [brand,problem,solution,value,mail]=a[company]
 const ready=need===company && soon>=0 && owner>=0
 const priority=soon+owner
 const yesNo=[t('Non','No','No'),t('Oui','Yes','Sí')]
 const qualify=(key:string,label:string,sel:number)=>`<fieldset><legend>${label}</legend>${picks(yesNo,sel,key)}</fieldset>`
 return `<div class="demo"><div class="eyebrow">${t('Simulation locale · prospects fictifs · sans envoi ni IA connectée','Local simulation · fictional leads · no messages or live AI','Simulación local · empresas ficticias · sin envíos ni IA conectada')}</div>
 <h2>Sales Intelligence</h2><div class="pipeline">${[t('Prospect','Lead','Cliente potencial'),t('Besoin','Need','Necesidad'),t('Décision','Decision','Decisión'),'CRM'].map((step,i)=>`<span class="${i<=[3,2,1][ready?0:need===company?1:2]?'reached':''}">${step}</span>`).join('')}</div>
 <p>${t('Voici comment je prépare une relance assistée par IA. Les réponses sont préécrites. Je valide chaque décision.','This is how I prepare an AI-assisted follow-up. Responses are prewritten. I review each decision.','Así preparo un seguimiento con ayuda de la IA. Los textos están predefinidos y valido cada decisión.')}</p>
 <fieldset><legend>01 / ${t('Choisissez un prospect','Pick a prospect','Elija una empresa')}</legend>${picks(a.map(x=>x[0]),company,'company')}</fieldset>
 <p class="quote">${problem}</p>
 <fieldset><legend>02 / ${t('Quel est le besoin prioritaire ?','What is the primary need?','¿Cuál es la necesidad principal?')}</legend>${picks(a.map(x=>x[2]),need,'need')}</fieldset>
 <div aria-live="polite">${need<0?'':need!==company?`<p>${t('Ce levier pourra servir ensuite. Relisez le frein décrit par le prospect et choisissez une autre priorité.','That may help later. Consider the obstacle the prospect described and try another priority.','Ese enfoque puede servir más adelante. Revise el obstáculo descrito y elija otra prioridad.')}</p>`:
 `<div class="duo">${qualify('soon',t('03 / Échéance sous 30 jours ?','03 / Due within 30 days?','03 / ¿Plazo de 30 días o menos?'),soon)}${qualify('owner',t('04 / Décideur identifié ?','04 / Decision maker known?','04 / ¿Se sabe quién decide?'),owner)}</div>
 ${ready?`<article class="answer"><h3>${brand} · ${[t('À suivre','Nurture','En seguimiento'),t('À qualifier','Qualify','Por cualificar'),t('Prioritaire','High priority','Prioridad alta')][priority]}</h3>
 ${line(solution,value)}
 ${line(t('Brouillon de relance','Follow-up draft','Borrador de seguimiento'),mail+' '+(!owner?t('Qui devrait participer à cet échange ?','Who else should join this conversation?','¿Quién más debería participar?'):soon?t('Auriez-vous 20 minutes demain ?','Do you have 20 minutes tomorrow?','¿Tendría 20 minutos mañana?'):t('À quelle date souhaitez-vous faire le point ?','When should we revisit this?','¿Cuándo le gustaría retomar el tema?')))}
 ${line(t('Prochaine action CRM','Next CRM action','Próxima acción en el CRM'),!owner?(soon?t('Aujourd’hui, appeler le contact pour identifier le décideur.','Call today to identify the decision maker.','Llamar hoy para identificar a quien toma la decisión.'):t('Dans 7 jours, vérifier le calendrier et le circuit de décision.','In 7 days, check the timeline and approval process.','En 7 días, verificar el calendario y el proceso de decisión.')):soon?t('Sous 24 h, proposer un rendez-vous de cadrage avec le décideur.','Within 24 hours, propose a scoping call with the decision maker.','En 24 horas, proponer una reunión con la persona que decide.'):t('Dans 14 jours, confirmer le budget et la date de démarrage.','In 14 days, confirm budget and start date.','En 14 días, confirmar el presupuesto y la fecha de inicio.'))}
 <button data-export>${icon('download')} ${t('Exporter la fiche CRM','Export CRM record','Exportar ficha CRM')}</button> <button data-reset>${t('Recommencer','Start over','Reiniciar')} ${icon('back')}</button></article>`:''}`}</div></div>`
}
export function updateSales(b:HTMLButtonElement){
 const d=b.dataset
 if(d.company!==undefined||d.reset!==undefined){company=Number(d.company??0);need=soon=owner=-1}
 else if(d.need!==undefined)need=Number(d.need)
 else if(d.soon!==undefined)soon=Number(d.soon)
 else if(d.owner!==undefined)owner=Number(d.owner)
 else return false
 return true
}
