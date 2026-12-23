'use strict'
function campaignBudget(start,end,amount,currency){
 const days=(!start||!end)?0:1+(Date.parse(end)-Date.parse(start))/86400000
 const invalid=!!(start&&end&&!(days>0))
 const total=days>0&&amount!==''&&Number(amount)>=0?
 new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(Math.round(Number(amount)*100)*days/100)+' '+currency:''
 return {invalid,duration:invalid?'Fin antérieure au début':!days?'Durée à préciser':days+' jour'+(days>1?'s':''),cost:total?'Total prévu · '+total:'Budget à préciser'}
}
function startMarketing(){
 const get=id=>document.getElementById('mk'+id)
 const form=get('Form'),field=k=>form.elements.namedItem(k),list=get('List'),file=get('File')
 const keys=['title','channel','goal','audience','start','end','amount','currency','message','action','target']
 const storageKey='mapendo.campagnes.v1.'+document.getElementById('account').textContent
 let id='',filename='',url='',drafts=[],available=true
 const tell=message=>get('Notice').textContent=message
 function render(){
  const val=k=>field(k).value
  const calc=campaignBudget(val('start'),val('end'),val('amount'),val('currency'))
  field('end').setCustomValidity(calc.invalid?'Choisissez une fin égale ou postérieure au début.':'')
  field('title').setCustomValidity(val('title').trim()?'':'Indiquez le nom de la campagne.')
  field('target').setCustomValidity(/^https:\/\//i.test(val('target'))?'':'Utilisez un lien https://')
  get('Days').textContent=calc.duration;get('Cost').textContent=calc.cost
  get('StoryText').textContent=val('message')||'Votre message'
  get('Channel').textContent=val('channel')+' · Aperçu'
  get('CTA').textContent=val('action')
  get('Delete').hidden=!id
  get('Filename').textContent=filename?(url?'Aperçu de ':'Pour revoir le média, sélectionnez à nouveau ')+filename:''
  get('Clear').hidden=!filename
 }
 function resetMedia(){
  if(url)URL.revokeObjectURL(url)
  url='';filename=''
  const blank=document.createElement('div');blank.className='empty';blank.textContent='Votre photo ou vidéo apparaîtra ici'
  get('Visual').replaceChildren(blank)
 }
 function dirty(){desk.changed(true);tell('');get('CopyNote').textContent='';render()}
 function options(){
  list.replaceChildren(new Option('Nouvelle campagne',''))
  drafts.forEach(d=>list.add(new Option(d.title,d.id)))
  list.value=id
 }
 function load(next){
  form.reset();resetMedia();const d=drafts.find(x=>x.id===next)
  id=d?d.id:''
  if(d){keys.forEach(k=>field(k).value=d[k]);filename=d.filename||''}
  list.value=id;get('CopyNote').textContent='';tell('');desk.changed(false);render()
 }
 function switchTo(next){if(desk.leave())load(next);else list.value=id}
 function read(){return JSON.parse(localStorage.getItem(storageKey)||'[]')}
 function persist(rows){
  try{
   if(!available||JSON.stringify(read())!==JSON.stringify(drafts))throw Error()
   localStorage.setItem(storageKey,JSON.stringify(rows));drafts=rows;return true
  }catch{tell('Enregistrement impossible ou liste modifiée ailleurs. Téléchargez la fiche avant de rouvrir cette rubrique.');return false}
 }
 list.onchange=()=>switchTo(list.value)
 get('New').onclick=()=>switchTo('')
 form.oninput=dirty
 form.onsubmit=e=>{
  e.preventDefault()
  const row=Object.fromEntries(keys.map(k=>[k,field(k).value]))
  row.id=id||crypto.randomUUID();row.filename=filename
  if(!persist([row,...drafts.filter(d=>d.id!==row.id)]))return
  id=row.id;options();render();desk.changed(false);tell('Brouillon enregistré dans ce navigateur.')
 }
 get('Delete').onclick=()=>{
  if(id&&confirm('Supprimer ce brouillon local et abandonner les changements en cours ?')&&persist(drafts.filter(d=>d.id!==id))){
   options();load('');tell('Brouillon supprimé.')
  }
 }
 file.onchange=()=>{
  const f=file.files[0];if(!f)return
  if(!/^(image\/(jpeg|png|webp)|video\/(mp4|webm))$/.test(f.type)){
   file.value='';tell('Formats acceptés : JPG, PNG, WebP, MP4 ou WebM.');return
  }
  resetMedia();url=URL.createObjectURL(f);filename=f.name
  const media=document.createElement(f.type.startsWith('video')?'video':'img')
  media.controls=true;media.playsInline=true;media.alt='Aperçu du visuel'
  media.onerror=()=>{if(media.isConnected)tell('Ce navigateur ne peut pas afficher ce média.')}
  media.src=url;get('Visual').replaceChildren(media);dirty()
 }
 get('Clear').onclick=()=>{file.value='';resetMedia();dirty()}
 get('Web').onclick=()=>{field('target').value=new URL('../',location.href).href;dirty()}
 get('Whats').onclick=()=>{field('target').value='https://wa.me/243993446629';dirty()}
 get('Copy').onclick=async()=>{
  const note=get('CopyNote'),message=field('message')
  if(!message.value.trim()){message.focus();note.textContent='Rédigez d’abord votre message.';return}
  try{await navigator.clipboard.writeText(message.value);note.textContent='Texte copié.'}
  catch{message.focus();message.select();note.textContent='Utilisez la commande Copier.'}
 }
 get('Export').onclick=()=>{
  if(!form.reportValidity())return
  const labels=['Nom','Placement souhaité','Objectif','Public','Début','Fin incluse','Montant par jour','Devise','Texte','Bouton','Destination']
  const lines=['MAPENDO COMPANY SARL','Projet de campagne — sans diffusion','',...keys.map((k,i)=>labels[i]+' · '+(field(k).value||'À préciser')),get('Days').textContent,get('Cost').textContent,'Média à joindre · '+(filename||'Aucun')]
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}))
  link.download='Mapendo-Campagne-'+field('title').value.replace(/[^a-z0-9_-]+/gi,'-')+'.txt'
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 load('')
 try{drafts=read();options()}catch{available=false;tell('Stockage local indisponible. Utilisez le téléchargement de la fiche.')}
 return ()=>{if(url)URL.revokeObjectURL(url)}
}
