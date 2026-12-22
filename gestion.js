;(()=>{
'use strict'
const el=id=>document.getElementById(id), f=el('editor'), field=n=>f.elements.namedItem(n), picker=el('kind'), notice=t=>el('note').textContent=t
const repo='kazadie53-coder/mapendo-company-sarl',api='https://api.github.com/repos/'+repo+'/contents/'
const unpack=s=>new TextDecoder().decode(Uint8Array.from(atob(s),v=>v.charCodeAt(0)))
let key,file,reg,source,rows,index=-1,next,pending=false,version=0
function reset(i=-1){
 pending=false;index=i;notice('');f.reset();f.hidden=false;el('review').hidden=true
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
 rows.forEach((r,i)=>{let b=document.createElement('button');b.textContent=(r.titre??r.title)+' · '+r.date+(reg?' · '+r.reference:'');b.onclick=()=>{if(discard()){reset(i);el('heading').scrollIntoView({block:'center'})}};list.append(b)})
 reset();el('editor').querySelector('fieldset').disabled=false
}
async function load(){
 const v=++version;key=picker.value;reg=key==='registre';file=reg?'documents-registre.json':'publications.json'
 pending=false;f.hidden=true;el('review').hidden=true;el('fresh').disabled=true;el('items').textContent='Chargement…';notice('')
 try{
 let doc
 try{let r=await fetch(api+file+'?ref=main',{cache:'no-store',signal:AbortSignal.timeout(9000)})
 if(!r.ok)throw Error()
 const data=await r.json();doc=JSON.parse(unpack(data.content))
 }catch{let r=await fetch(file,{cache:'no-store'});if(!r.ok)throw Error();doc=await r.json()}
 if(v!==version)return
 if(reg?!Array.isArray(doc):!Array.isArray(doc.actualites)||!Array.isArray(doc.offres))throw Error()
 source=doc;draw();el('fresh').disabled=false
 }catch{if(v===version){el('items').textContent='Chargement impossible.';notice('Actualisez la page pour réessayer.');f.hidden=true}}
}
picker.onchange=()=>{if(!discard()){picker.value=key;return}if(picker.value==="medias"){picker.value=key;pending=false;location.href="medias.html"}else load()}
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
 notice('');el('feedback').textContent='';el('showfile').open=false
 f.hidden=true;el('review').hidden=false;pending=true;el('heading').scrollIntoView({block:'center'})
}
f.onsubmit=e=>{e.preventDefault();preview(false)}
el('remove').onclick=()=>preview(true)
el('back').onclick=()=>{notice('');f.hidden=false;el('review').hidden=true}
el('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(el('json').value);el('feedback').textContent='Fichier copié. Ouvrez GitHub pour valider.'}
 catch{el('showfile').open=true;el('json').select();el('feedback').textContent='Copiez le texte sélectionné puis ouvrez GitHub.'}
}
window.addEventListener('beforeunload',e=>{if(pending){e.preventDefault();e.returnValue=''}})
load()
})()
