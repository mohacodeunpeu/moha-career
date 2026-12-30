import {titles} from './content'
const paths:Record<string,string>={
 chambre:'M3 11 12 3l9 8v10H3z M9 21v-8h6v8',
 bureau:'M3 4h18v13H3z M12 17v4 M7 21h10',
 express:'M14 2 4 14h7l-1 8 10-12h-7z',
 profil:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0',
 parcours:'M2 7h20v14H2z M8 7V4h8v3 M2 11q10 6 20 0 M12 12v4',
 resultats:'M4 20v-6 M10 20V9 M16 20V6 M3 9l5-5 5 1 7-3',
 cv:'M5 2h10l4 4v16H5z M14 2v6h5 M9 12h6 M9 16h6',
 'pourquoi-moi':'m12 2 3 6.4 7 1-5 5.1 1.2 7L12 18l-6.2 3.5L7 14.5 2 9.4l7-1z',
 business:'M11 3q0 8-8 9 8 1 8 9 1-8 8-9-7-1-8-9z M19 2v6m-3-3h6',
 formation:'M2 9 12 4l10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v8',
 contact:'M2 5h20v14H2z M2 6l10 8L22 6',
 international:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 marathon:'M17 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0M10 11 5 2h5l4 7 2-7h4l-5 10',
 notes:'M5 3h15v18H5z M8 3v18 M3 7h3 M3 12h3 M3 17h3',
 methodes:'M5 3h15v18H5z M8 3v18 M3 7h3 M3 12h3 M3 17h3',
 arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',close:'m5 5 14 14M5 19 19 5',
 plus:'M5 12h14 M12 5v14',download:'M12 3v12m-5-5 5 5 5-5 M4 15v6h16v-6',
 menu:'M3 6h18M3 12h18M3 18h18',external:'M6 18 19 5M7 5h12v12',
 motion:'M5 5v14M19 5v14M12 2v20M2 9v6M22 9v6',calm:'M4 12h16',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 pin:'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13 M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 phone:'M4 3h5l1 5-3 2q2 5 7 7l2-3 5 1v5Q5 23 3 4z',
 linkedin:'M4 10v10 M4 4v1 M10 10v10 M10 14c0-6 10-7 10 0v6',
 copy:'M8 8h13v13H8z M4 16H3V3h13v1'
}
export const icon=(id:string)=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`
export const link=(id:string,label=titles()[id],cls='')=>`<a href="#${id}" class="${cls}" aria-label="${label}">${icon(id)}<span>${label}</span></a>`
export const line=(a:string,b:string)=>`<div class="line"><strong>${a}</strong><span>${b}</span></div>`
export const action=(id:string,label=titles()[id])=>`<a class="action" href="#${id}">${label}${icon('arrow')}</a>`
export const status=(value:string)=>`<span class="status"><i></i>${value}</span>`
export const picks=(values:readonly string[],selected:number,group:string)=>values.map((v,i)=>`<button data-${group}="${i}" aria-pressed="${selected===i}">${v}</button>`).join('')
