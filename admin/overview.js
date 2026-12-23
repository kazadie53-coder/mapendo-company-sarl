'use strict'
const desk = (() => {
 const el=id=>document.getElementById(id)
 const date=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Lubumbashi'}).format(new Date())
 function status(k,r,day=date()){
  if(k==='registre')return r.status==='valide'?'Valide':'Retiré'
  if(k==='medias')return r.youtube?'YouTube':/\.(webm|mp4)$/i.test(r.file)?'Vidéo':'Photo'
  return r.date>day?'Programmé':r.fin&&r.fin<day?'Expiré':'En ligne'
 }
 function fold(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
 function filter(k,rows){
  const box=el('items'),q=el('query'),select=el('filter'),summary=el('matches'),day=date()
  const buttons=[...box.querySelectorAll('button')]
  const labels=rows.map(r=>status(k,r,day))
  const index=rows.map(r=>fold([r.titre,r.title,r.reference,r.date,r.texte,r.legend,r.fin].join(' ')))
  q.value='';select.replaceChildren(new Option('Tous les statuts ou formats',''))
  for(const label of new Set(labels))select.add(new Option(label,label))
  buttons.forEach((b,i)=>{
   const tag=document.createElement('small')
   tag.textContent=labels[i]+(rows[i].fin?' · Fin le '+rows[i].fin.split('-').reverse().join('/'):'')
   b.append(tag)
  })
  function apply(){
   let count=0
   const term=fold(q.value)
   buttons.forEach((b,i)=>{
    b.hidden=!!((select.value&&labels[i]!==select.value)||!index[i].includes(term))
    if(!b.hidden)count++
   })
   summary.textContent=!rows.length?'':count?count+' sur '+rows.length:'Aucun résultat. Modifiez votre recherche.'
  }
  el('tools').hidden=!rows.length;q.oninput=select.onchange=apply;apply()
 }
 let dirty=false,busy=false,run=0
 function leave(){return !busy&&(!dirty||confirm('Quitter sans enregistrer vos modifications ?'))}
 function changed(value){dirty=value}
 window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue=true}})
 async function refresh(){
  if(!el('login').hidden)return
  const seq=++run,day=date(),info=el('sync')
  info.textContent='Actualisation…';el('refresh').disabled=true
  try{
   const [pub,media,docs]=await Promise.all(['publications.json','medias.json','documents-registre.json'].map(adminApp.read))
   if(seq!==run)return
   const groups={actualites:pub.actualites,offres:pub.offres,medias:media,registre:docs}
   const soon=new Date(day+'T00:00:00Z');soon.setUTCDate(soon.getUTCDate()+7)
   const end=soon.toISOString().slice(0,10)
   for(const [key,rows] of Object.entries(groups)){
    const card=el('stat-'+key),counts={}
    rows.forEach(r=>{const label=status(key,r,day);counts[label]=(counts[label]||0)+1})
    card.querySelector('b').textContent=rows.length
    card.querySelector('small').textContent=Object.entries(counts).map(([k,v])=>k+' · '+v).join('   /   ')||'Ajouter →'
   }
   const upcoming=pub.offres.filter(r=>r.fin&&r.fin<=end&&status('offres',r,day)==='En ligne').sort((a,b)=>a.fin.localeCompare(b.fin))
   el('due').hidden=!upcoming.length
   el('due').textContent='Clôture sous 7 jours · '+upcoming.map(r=>r.titre+' ('+r.fin.split('-').reverse().join('/')+')').join(' · ')
   info.textContent='Mis à jour à '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Lubumbashi'})+' · Mbuji-Mayi'
  }catch{info.textContent='Données indisponibles. Réessayez.';document.querySelectorAll('.stats b,.stats small').forEach(n=>n.textContent='—');el('due').hidden=true}
  finally{if(seq===run)el('refresh').disabled=false}
 }
 el('refresh').onclick=refresh
 el('showPass').onclick=()=>{
  const p=el('pass');p.type=p.type==='password'?'text':'password'
  el('showPass').textContent=p.type==='password'?'Afficher':'Masquer'
 }
 return {refresh,filter,leave,changed,saving:v=>busy=v,status,fold}
})()
