function startgestion(choice){
;(()=>{
'use strict'
const el=id=>document.getElementById(id), f=el('editor'), field=n=>f.elements.namedItem(n), picker=el('kind'), notice=t=>el('note').textContent=t
let key,file,reg,source,rows,index=-1,next,pending=false,version=0
function reset(i=-1){
 desk.changed(false);pending=false;index=i;notice('');f.reset();f.hidden=false;el('review').hidden=true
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
 desk.filter(key,rows);reset();el('editor').querySelector('fieldset').disabled=false
}
async function load(){
 const v=++version;key=picker.value;reg=key==='registre';file=reg?'documents-registre.json':'publications.json'
 el('tools').hidden=true;pending=false;f.hidden=true;el('review').hidden=true;el('fresh').disabled=true;el('items').textContent='Chargement…';notice('')
 try{
 const doc=await adminApp.read(file)
 if(v!==version||!f.isConnected)return
 if(reg?!Array.isArray(doc):!Array.isArray(doc.actualites)||!Array.isArray(doc.offres))throw Error()
 source=doc;draw();el('fresh').disabled=false
 }catch{if(v===version&&f.isConnected){el('items').textContent='Chargement impossible.';notice('Actualisez la page pour réessayer.');f.hidden=true}}
}
picker.onchange=()=>{if(!discard()){picker.value=key;return}desk.changed(false);if(picker.value==="medias"){picker.value=key;pending=false;openEditor("medias")}else load()}
el('fresh').onclick=()=>{if(discard()){reset();field('titre').focus()}}
f.oninput=()=>{desk.changed(true);pending=true;notice('')}
function preview(removing){
 el('direct').textContent=removing?'Confirmer le retrait':'Publier sur le site'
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
 notice('');el('report').textContent=''
 f.hidden=true;el('review').hidden=false;desk.changed(true);pending=true;el('heading').scrollIntoView({block:'center'})
}
f.onsubmit=e=>{e.preventDefault();preview(false)}
el('remove').onclick=()=>preview(true)
el('back').onclick=()=>{notice('');f.hidden=false;el('review').hidden=true}
if(['actualites','offres','registre'].includes(choice))picker.value=choice

adminApp.publish(()=>[file,source,next,null])
load()
})()

}
function startmedias(choice){
;(()=>{
'use strict'
const get=id=>document.getElementById(id),album=get('album'),form=get('mediaform')
const filename=n=>typeof n==='string'&&/^[\p{L}\p{N}][\p{L}\p{N}_. ()-]{0,170}\.(?:jpe?g|webp|png|mp4|webm)$/iu.test(n)&&!['blanc.webp','kasai.webp','illustrations.webp','metiers.webp'].includes(n.toLowerCase())
function youtube(value){
 try{const u=new URL(value),host=u.hostname.replace(/^(www\.|m\.)/,'')
 if(u.protocol!=='https:')return
 const id=host==='youtu.be'?u.pathname.slice(1):host==='youtube.com'?(u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1]):''
 if(id&&/^[\w-]{11}$/.test(id))return id
 }catch{}
}
function card(item,local){
 const node=document.createElement('figure'),caption=document.createElement('figcaption'),title=document.createElement('strong')
 node.className='mcmedia'
 const yt=item.youtube
 if(yt?!/^[\w-]{11}$/.test(yt):!filename(item.file))throw Error('Format incorrect')
 const video=!yt&&/\.(webm|mp4)$/i.test(item.file),media=document.createElement(video?'video':'img')
 const src=yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':local||window.mapendoConfig.url+'/storage/v1/object/public/mapendo-public/'+encodeURIComponent(item.file)
 if(video){media.controls=true;media.preload='metadata';media.playsInline=true;node.append(media)}
 else{const a=document.createElement('a'),label=document.createElement('small')
 a.href=yt?'https://www.youtube.com/watch?v='+yt:src;a.target='_blank';a.rel='noopener noreferrer'
 label.textContent=yt?'▶ Voir sur YouTube ↗':'Agrandir la photo ↗'
 media.alt=item.title;media.loading='lazy';media.referrerPolicy='no-referrer';a.append(media,label);node.append(a)}
 media.onerror=()=>{media.hidden=true;media.style.display='none';node.prepend(yt?'Aperçu indisponible':'Média indisponible. Vérifiez le fichier.')}
 media.src=src;title.textContent=item.title;caption.append(title,item.legend||'');node.append(caption);return node
}
const read=()=>adminApp.read('medias.json')
let rows,idx=-1,preview,download,dirty=false
const note=t=>get('note').textContent=t
function clean(){
 if(preview)URL.revokeObjectURL(preview)
 if(download)URL.revokeObjectURL(download)
 preview=download=null;get('sample').replaceChildren();get('review').hidden=true;form.hidden=false;note('')
}
function toggle(){
 const online=get('mode').value==='youtube'
 get('disk').hidden=get('formats').hidden=get('asset').disabled=online;get('online').hidden=get('url').disabled=!online;get('url').required=online
}
function edit(i){
 if(dirty&&!confirm('Abandonner les changements en cours ?'))return
 clean();form.reset();idx=i;desk.changed(false);dirty=false
 const current=rows[i];get('heading').textContent=current?'Modifier le média':'Nouveau média';get('remove').hidden=!current
 if(current){get('caption').value=current.title;get('legend').value=current.legend||''
 if(current.youtube){get('mode').value='youtube';get('url').value='https://youtu.be/'+current.youtube}
 else note('Fichier actuel · '+current.file+' — Laissez le champ vide pour le conserver.')}
 toggle();get('heading').scrollIntoView({block:'center'})
}
let prepared
adminApp.publish(()=>prepared)
function prepare(remove){
 get('direct').textContent=remove?'Confirmer le retrait':'Publier sur le site'
 clean()
 const list=rows.slice(),original=rows[idx],item={title:get('caption').value.trim(),legend:get('legend').value.trim()}
 let selected
 if(remove)list.splice(idx,1)
 else{
 if(!item.title)return note('Indiquez un titre.')
 if(get('mode').value==='youtube'){
 item.youtube=youtube(get('url').value.trim());if(!item.youtube)return note('Utilisez une adresse YouTube valide, y compris un lien Shorts ou youtu.be.')
 }else{
 selected=get('asset').files[0]
 item.file=selected?.name||original?.file
 if(!item.file)return note('Sélectionnez un fichier.')
 if(!filename(item.file))return note('Utilisez un nom simple et unique, par exemple chantier-01.jpg ou transport-01.mp4.')
 if(selected){
 if(!selected.size||selected.size>24000000)return note('Choisissez un fichier de 24 Mo maximum ou un lien YouTube.')
 if(rows.some(r=>r.file?.toLowerCase()===item.file.toLowerCase()))return note('Ce nom existe déjà. Renommez le fichier avant de continuer.')
 preview=URL.createObjectURL(selected)
 }}
 if(idx<0)list.unshift(item);else list[idx]=item
 }
 get('sample').append(card(remove?original:item,preview))
 prepared=['medias.json',rows,list,selected];get('report').textContent=''
 get('heading').textContent=remove?'Retrait de la galerie':'Aperçu avant publication'
 form.hidden=true;get('review').hidden=false;desk.changed(true);dirty=true;get('heading').scrollIntoView({block:'center'})
}
get('mode').onchange=toggle;form.oninput=()=>{desk.changed(true);dirty=true;note('')}
form.onsubmit=e=>{e.preventDefault();prepare(false)}
get('back').onclick=()=>{clean();get('heading').textContent=idx<0?'Nouveau média':'Modifier le média'}
get('remove').onclick=()=>prepare(true)
get('fresh').onclick=()=>edit(-1)
read().then(data=>{
 if(!form.isConnected)return
 if(!Array.isArray(data))throw Error()
 rows=data;const list=get('items');list.textContent=rows.length?'':'Aucun média publié.'
 rows.forEach((r,i)=>{const b=document.createElement('button');b.textContent=r.title;b.onclick=()=>edit(i);list.append(b)})
 desk.filter('medias',rows);form.querySelector('fieldset').disabled=false;get('fresh').disabled=false;toggle()
}).catch(()=>{if(form.isConnected)get('items').textContent='Galerie indisponible. Actualisez la page.'})
})()

}

let closeCampaign
function openEditor(key){
 const dashboard=document.getElementById('dashboard'),stage=document.getElementById('stage')
 if(!document.getElementById('login').hidden||!desk.leave())return
 desk.changed(false);document.getElementById('done').textContent='';if(key==='dashboard')desk.refresh()
 if(closeCampaign){closeCampaign();closeCampaign=null}
 stage.replaceChildren();dashboard.hidden=key!=='dashboard'
 if(dashboard.hidden){
 const section=['marketing','medias'].includes(key)?key:'gestion'
 stage.append(document.getElementById('tpl'+section).content.cloneNode(true))
 if(section==='marketing')closeCampaign=startMarketing();else if(section==='medias')startmedias();else startgestion(key)
 }
 window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');if(!link)return
 const k=link.hash.slice(1)
 if(['dashboard','marketing','actualites','offres','medias','registre'].includes(k)){e.preventDefault();openEditor(k)}
 else if(document.getElementById(k)?.tagName==='DETAILS')document.getElementById(k).open=true
})
