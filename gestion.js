;(()=>{
'use strict'
const el=id=>document.getElementById(id), f=el('editor'), field=n=>f.elements.namedItem(n), picker=el('kind'), notice=t=>el('note').textContent=t
const repo='kazadie53-coder/mapendo-company-sarl',api='https://api.github.com/repos/'+repo+'/contents/'
const pack=s=>btoa(Array.from(new TextEncoder().encode(s),v=>String.fromCharCode(v)).join(''))
const unpack=s=>new TextDecoder().decode(Uint8Array.from(atob(s),v=>v.charCodeAt(0)))
let key,file,reg,source,rows,sha,index=-1,next,busy=false,pending=false,version=0
const clear=()=>el('secret').value=''
function lock(v){busy=v;for(const n of ['kind','fresh','publish','back','secret','copy'])el(n).disabled=v;el('editfile').hidden=v;el('items').inert=v}
function reset(i=-1){
 clear();pending=false;index=i;notice('');f.reset();f.hidden=false;el('review').hidden=true
 el('heading').textContent=(i===-1?'Nouvelle entrée':'Modifier')+' · '+picker.selectedOptions[0].textContent
 el('remove').hidden=i===-1
 for(const name of ['fin','texte','reference','status']){
 const x=field(name);x.parentElement.hidden=x.disabled=reg===['fin','texte'].includes(name);x.required=!x.disabled&&name!=='fin'}
 field('date').value=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Lubumbashi'}).format(new Date())
 if(i>=0){let r=rows[i];field('titre').value=r.titre??r.title
 for(const name of ['date','texte','fin','reference','status'])if(r[name]!=null)field(name).value=r[name]}
}
function discard(){return !pending||confirm('Abandonner les changements en cours ?')}
function draw(){
 rows=reg?source:source[key];const list=el('items');list.replaceChildren()
 if(!rows.length)list.textContent='Aucune entrée dans cette rubrique.'
 rows.forEach((r,i)=>{let b=document.createElement('button');b.textContent=(r.titre??r.title)+' · '+r.date+(reg?' · '+r.reference:'');b.onclick=()=>{if(!busy&&discard()){reset(i);el('heading').scrollIntoView({block:'center'})}};list.append(b)})
 reset();el('editor').querySelector('fieldset').disabled=false
}
async function load(){
 const v=++version;key=picker.value;reg=key==='registre';file=reg?'documents-registre.json':'publications.json'
 clear();sha=null;pending=false;f.hidden=true;el('review').hidden=true;el('fresh').disabled=true;el('items').textContent='Chargement…';notice('')
 try{
 let doc,hash
 try{let r=await fetch(api+file+'?ref=main',{cache:'no-store',signal:AbortSignal.timeout(9000)})
 if(!r.ok)throw Error()
 const data=await r.json();doc=JSON.parse(unpack(data.content));hash=data.sha
 }catch{let r=await fetch(file,{cache:'no-store'});if(!r.ok)throw Error();doc=await r.json()}
 if(v!==version)return
 if(reg?!Array.isArray(doc):!Array.isArray(doc.actualites)||!Array.isArray(doc.offres))throw Error()
 source=doc;sha=hash;el('review').querySelector('details').hidden=false;draw();el('fresh').disabled=false
 }catch{if(v===version){el('items').textContent='Chargement impossible.';notice('Actualisez la page pour réessayer.');f.hidden=true}}
}
picker.onchange=()=>{if(discard())load();else picker.value=key}
el('fresh').onclick=()=>{if(discard()){reset();field('titre').focus()}}
f.oninput=()=>{pending=true;notice('')}
function preview(removing){
 const values=Object.fromEntries(new FormData(f))
 for(const k in values)values[k]=values[k].trim()
 const {titre,date,fin,texte,reference,status}=values
 let item=rows[index]
 if(!removing){
 if(!titre||!date||!(reg?reference:texte))return notice('Complétez les champs obligatoires.')
 if(fin&&fin<date)return notice('La fin de publication doit suivre la date de début.')
 if(reg&&rows.some((r,i)=>i!==index&&r.reference.toUpperCase()===reference.toUpperCase()))return notice('Cette référence existe déjà.')
 item=reg?{title:titre,date,reference:reference.toUpperCase(),status}:{titre,date,fin,texte}
 }
 next=structuredClone(source);let list=reg?next:next[key]
 if(removing)list.splice(index,1);else if(index===-1)list.unshift(item);else list[index]={...list[index],...item}
 el('action').textContent=removing?'Retrait de cette entrée':index===-1?'Nouvelle publication':'Modification'
 el('title').textContent=item.titre??item.title
 el('dates').textContent=item.date+(item.fin?' → '+item.fin:'')
 el('bodytext').textContent=reg?item.reference+' · '+(item.status==='valide'?'Valide':'Retiré'):item.texte
 el('json').value=JSON.stringify(next,null,2)+'\n'
 el('editfile').href='https://github.com/'+repo+'/edit/main/'+file
 el('publish').textContent=removing?'Confirmer le retrait':'Confirmer la publication'
 el('auth').hidden=!sha||location.origin!=='https://kazadie53-coder.github.io'||window.top!==window
 notice(el('auth').hidden?'Publication directe indisponible. Utilisez GitHub ou actualisez la page.':'')
 f.hidden=true;el('review').hidden=false;pending=true;el('heading').scrollIntoView({block:'center'})
}
f.onsubmit=e=>{e.preventDefault();preview(false)}
el('remove').onclick=()=>preview(true)
el('back').onclick=()=>{clear();notice('');f.hidden=false;el('review').hidden=true}
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('json').value);notice('Contenu copié. Validez les modifications sur GitHub.')}catch{el('json').select();notice('Copiez le texte sélectionné.')}}
el('publish').onclick=async()=>{
 if(busy||!sha||el('auth').hidden||el('review').hidden)return
 const token=el('secret').value.trim();clear()
 if(!/^github_pat_[a-zA-Z0-9_]+$/.test(token))return notice('Utilisez un jeton GitHub à accès limité, jamais votre mot de passe.')
 lock(true);notice('Enregistrement sur GitHub…')
 try{
 const response=await fetch(api+file,{method:'PUT',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(25000),headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({message:'Mapendo • '+el('action').textContent+' • '+key,branch:'main',content:pack(el('json').value),sha})})
 if(!response.ok){
 if([409,422].includes(response.status)){sha=null;el('auth').hidden=true;el('review').querySelector('details').hidden=true;return notice('Modification refusée. Conservez votre texte puis rechargez la page pour vérifier la dernière version.')}
 return notice([401,403,404].includes(response.status)?'Accès refusé. Vérifiez la validité du jeton et les droits d’écriture sur le dépôt Mapendo.':'Enregistrement refusé. Vérifiez le dépôt avant de réessayer.')}
 const saved=await response.json();sha=saved.content.sha;source=next;draw()
 notice('Enregistré sur GitHub. Le site sera actualisé après le déploiement.');el('heading').scrollIntoView({block:'center'})
 }catch{sha=null;el('auth').hidden=true;el('review').querySelector('details').hidden=true;notice('Résultat non confirmé. Vérifiez GitHub avant de réessayer.')}
 finally{lock(false)}
}
window.addEventListener('pagehide',clear)
window.addEventListener('beforeunload',e=>{if(pending){e.preventDefault();e.returnValue=''}})
load()
})()
