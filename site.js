const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)],nav=$('#nav'),menu=$('#menu')
function closeNav(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');all('nav details').forEach(d=>d.open=false)}
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'))
document.addEventListener('click',e=>{if(!e.target.closest('header')||e.target.closest('a'))closeNav()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()})
all('nav details').forEach(d=>d.ontoggle=()=>{if(d.open)all('nav details').filter(t=>t!==d).forEach(t=>t.open=false)})
const banner=$('.banner')
if(banner){
const slides=[
['Mbujimayi • Kasaï Oriental','Mapendo','Company SARL','Depuis Mbujimayi, nous accompagnons les particuliers et les entreprises dans leurs déplacements, leurs achats et leurs projets d’accès à l’eau.','road','Découvrir nos activités','#activites'],
['Transport','Un trajet,','une livraison','Précisez votre itinéraire, votre chargement ou le nombre de voyageurs pour demander un tarif.','m8','Préparer mon trajet','transport.html'],
['Eau et forage','Faciliter l’accès','à l’eau','Présentez les besoins de votre quartier pour un forage ou l’aménagement d’une source.','pic0','Étudier mon projet','#devis',2],
['Agroalimentaire','Valoriser les','produits locaux','De la transformation des denrées à leur vente, parlons de vos besoins en pâtisserie, en huilerie ou en produits vivriers.','pic1','Présenter mon besoin','#devis',4],
['Commerce','Préparer vos','approvisionnements','Indiquez vos besoins en produits vivriers et en fournitures pour votre commerce.','m7','Consulter nos services','#activites'],
['Environnement','Protéger les sols','contre l’érosion','Signalez les zones exposées au ruissellement et les infrastructures à préserver.','m1','Décrire le terrain','#devis',3],
['Construction','Des matériaux','pour vos chantiers','Nous facilitons vos achats de matériel et de matériaux de construction. Précisez les quantités et le lieu de livraison.','m6','Préparer ma demande','#devis',10],
['Partenariats','Travailler avec','Mapendo','Producteurs, artisans, fournisseurs et entreprises, présentez votre projet à notre équipe.','m4','Devenir partenaire','relations.html#partenaires'],
['Carrières','Rejoindre','notre équipe','Découvrez les offres disponibles ou présentez votre candidature spontanée.','pic2','Voir le recrutement','recrutement.html']]
let at=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const dots=slides.map((s,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',s[0]);b.onclick=()=>show(i);$('#dots').append(b);return b})
function show(n){at=(n+slides.length)%slides.length;let [label,a,b,p,photo,cta,link,k]=slides[at];$('.eyebrow').textContent=label;const span=document.createElement('span');span.textContent=b;$('.banner h1').replaceChildren(a,document.createElement('br'),span);$('.banner p').textContent=p;$('.scene').className='scene '+photo;banner.style.setProperty('--wash',photo==='road'||photo==='green'?'url(kasai.webp)':'none');let button=$('.actions a');button.textContent=cta;button.href=link;button.onclick=()=>{if(k!==undefined)pick(k)};dots.forEach((d,i)=>{d.classList.toggle('active',i===at);d.setAttribute('aria-pressed',i===at)})}
$('.controls>button').onclick=()=>show(at-1);$('#dots+button').onclick=()=>show(at+1)
function pause(){ $('#pause').textContent=paused?'▶':'Ⅱ';$('#pause').setAttribute('aria-label',paused?'Lecture':'Pause') }
$('#pause').onclick=()=>{paused=!paused;pause()};pause();show(0)
setInterval(()=>{if(!paused&&!document.hidden&&!banner.matches(':focus-within')&&!nav.querySelector('[open]')&&banner.getBoundingClientRect().bottom>0)show(at+1)},8500)
all('.filters button').forEach((button,i)=>button.onclick=()=>{
 all('.filters button').forEach(b=>b.setAttribute('aria-pressed',b===button))
 all('.tile').forEach(b=>b.hidden=i>0&&b.dataset.group!==button.textContent)
})
const dialog=$('dialog'),view=$('dialog div')
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const scene=$('.ring');let startX
scene.ontouchstart=e=>startX=e.touches[0].clientX
scene.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45)show(at+(dx<0?1:-1))}
all('.photo').forEach((b,i)=>b.onclick=()=>{view.replaceChildren();view.className='zoom '+b.classList[1];dialog.setAttribute('aria-label',b.nextElementSibling.textContent);dialog.showModal()})
function pick(i){$('#devis select').selectedIndex=Number(i)+1;$('#devis .result').hidden=true}
all('.tile').forEach((b,i)=>b.onclick=()=>{const item=all('.services details')[i];view.className='detail';let t=document.createElement('h3');t.textContent=item.querySelector('summary').textContent;let a=item.querySelector('a').cloneNode(true);a.className='btn';a.onclick=()=>{dialog.close();pick(i)};let img=document.createElement('div');img.className='detailpic '+b.classList[1];view.replaceChildren(img,t,item.querySelector('p').cloneNode(true),a);dialog.setAttribute('aria-label',t.textContent);dialog.showModal()})
}
if($('#print'))$('#print').onclick=()=>window.print()
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Lubumbashi'}).format(new Date())
if($('input[type=date]'))$('input[type=date]').min=today
all('.request').forEach(f=>{
 const result=f.querySelector('.result')
 f.oninput=()=>result.hidden=true
 f.onsubmit=e=>{e.preventDefault()
 const lines=Array.from(new FormData(f),([k,v])=>k+' : '+v.trim());const title=f.dataset.type
 const body=['Bonjour Mapendo Company SARL,',title,'',...lines].join('\n')
 result.querySelector('pre').textContent=body
 result.querySelector('.email').href='mailto:mapendocompany@gmail.com?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(body)
 result.querySelector('.chat').href='https://wa.me/243993446629?text='+encodeURIComponent(body)
 const copy=result.querySelector('.copy');copy.textContent='Copier';copy.onclick=async()=>{try{await navigator.clipboard.writeText(body);copy.textContent='Copié'}catch{copy.textContent='Sélectionnez le texte ci-dessus'}}
 result.hidden=false;result.scrollIntoView({block:'nearest'})}
})
async function data(file){
 if(window.mapendoConfig){
 const {url,key}=window.mapendoConfig
 const response=await fetch(url+'/rest/v1/mapendo_content?select=body&path=eq.'+encodeURIComponent(file),{headers:{apikey:key},cache:'no-store'})
 if(!response.ok)throw Error()
 return (await response.json())[0].body
 }
 const url='https://raw.githubusercontent.com/kazadie53-coder/mapendo-company-sarl/main/'+file
 try{
  const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(5000),referrerPolicy:'no-referrer'})
  if(!r.ok)throw Error()
  const rows=await r.json()
  if(file==='publications.json'?Array.isArray(rows.actualites)&&Array.isArray(rows.offres):Array.isArray(rows))return rows
 }catch{}
 const r=await fetch(file,{cache:'no-store'});if(!r.ok)throw Error();return r.json()
}
const check=$('#check')
if(check){
 const input=check.elements.ref,out=check.querySelector('[role=status]')
 check.onsubmit=async e=>{e.preventDefault();out.textContent='Vérification en cours…';try{const list=await data('documents-registre.json'),doc=list.find(d=>d.reference.toUpperCase()===input.value.trim().toUpperCase());out.textContent=doc?(doc.status==='valide'?'Référence enregistrée · ':'Validité non confirmée · ')+doc.title+' · '+doc.date:'Référence non enregistrée. Authenticité non confirmée.'}catch{out.textContent='Registre indisponible. Contactez Mapendo.'}}
 input.value=new URLSearchParams(location.search).get('ref')||'';if(input.value)check.requestSubmit()
}
if($('[data-feed]'))data('publications.json').then(list=>all('[data-feed]').forEach(feed=>{
 const k=feed.dataset.feed;let rows=list[k].filter(r=>(!r.fin||r.fin>=today)&&r.date<=today).sort((a,b)=>b.date.localeCompare(a.date))
 if(!rows.length)return
 feed.replaceChildren()
 for(const r of rows.slice(0,banner?2:undefined)){const a=document.createElement('article')
 for(const [tag,v] of [['small',r.date],['h3',r.titre],['p',r.texte],['small',r.fin?'Date limite · '+r.fin:'']]){let el=document.createElement(tag);el.textContent=v;a.append(el)}
 if(k==='offres'){const apply=document.createElement('a');apply.textContent='Postuler';apply.href='recrutement.html?poste='+encodeURIComponent(r.titre)+'#candidature';a.append(apply)}feed.append(a)}
})).catch(()=>all('[data-feed]').forEach(el=>el.textContent='Chargement indisponible. Contactez notre équipe.'))
if($('#candidature'))$('#candidature input[name=Poste]').value=new URLSearchParams(location.search).get('poste')||''
