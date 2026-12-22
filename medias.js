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
 const src=yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':local||'./'+encodeURIComponent(item.file)
 if(video){media.controls=true;media.preload='metadata';media.playsInline=true;node.append(media)}
 else{const a=document.createElement('a'),label=document.createElement('small')
 a.href=yt?'https://www.youtube.com/watch?v='+yt:src;a.target='_blank';a.rel='noopener noreferrer'
 label.textContent=yt?'▶ Voir sur YouTube ↗':'Agrandir la photo ↗'
 media.alt=item.title;media.loading='lazy';media.referrerPolicy='no-referrer';a.append(media,label);node.append(a)}
 media.onerror=()=>{media.hidden=true;media.style.display='none';node.prepend(yt?'Aperçu indisponible':'Média indisponible. Vérifiez le fichier.')}
 media.src=src;title.textContent=item.title;caption.append(title,item.legend||'');node.append(caption);return node
}
const root='https://api.github.com/repos/kazadie53-coder/mapendo-company-sarl/contents/medias.json?ref=main'
async function read(){
 if(form)try{
 const r=await fetch(root,{cache:'no-store',signal:AbortSignal.timeout(8000)})
 if(r.ok){const data=await r.json();return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(data.content),c=>c.charCodeAt(0))))}
 }catch{}
 const r=await fetch('medias.json',{cache:'no-store'});if(!r.ok)throw Error();return r.json()
}
if(album){
 read().then(rows=>{for(const row of rows)try{album.append(card(row))}catch{}album.hidden=!album.childElementCount}).catch(()=>{album.hidden=false;album.textContent='La galerie est temporairement indisponible.'})
 return
}
if(!form)return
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
 clean();form.reset();idx=i;dirty=false
 const current=rows[i];get('heading').textContent=current?'Modifier le média':'Nouveau média';get('remove').hidden=!current
 if(current){get('caption').value=current.title;get('legend').value=current.legend||''
 if(current.youtube){get('mode').value='youtube';get('url').value='https://youtu.be/'+current.youtube}
 else note('Fichier actuel · '+current.file+' — Laissez le champ vide pour le conserver.')}
 toggle();get('heading').scrollIntoView({block:'center'})
}
function prepare(remove){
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
 download=URL.createObjectURL(new Blob([JSON.stringify(list,null,2)+'\n'],{type:'application/json'}));get('download').href=download
 get('instructions').textContent=remove?'Déposez uniquement medias.json pour retirer ce média de la galerie. Le fichier original restera dans le dépôt.':selected?'Déposez ensemble le fichier medias.json et le fichier original « '+selected.name+' » à la racine du dépôt. Utilisez un nom qui ne remplace aucun fichier existant.':'Déposez uniquement le fichier medias.json à la racine du dépôt.'
 get('heading').textContent=remove?'Retrait de la galerie':'Aperçu avant publication'
 form.hidden=true;get('review').hidden=false;dirty=true;get('heading').scrollIntoView({block:'center'})
}
get('mode').onchange=toggle;form.oninput=()=>{dirty=true;note('')}
form.onsubmit=e=>{e.preventDefault();prepare(false)}
get('back').onclick=()=>{clean();get('heading').textContent=idx<0?'Nouveau média':'Modifier le média'}
get('remove').onclick=()=>prepare(true)
get('fresh').onclick=()=>edit(-1)
read().then(data=>{
 if(!Array.isArray(data))throw Error()
 rows=data;const list=get('items');list.textContent=rows.length?'':'Aucun média publié.'
 rows.forEach((r,i)=>{const b=document.createElement('button');b.textContent=r.title;b.onclick=()=>edit(i);list.append(b)})
 form.querySelector('fieldset').disabled=false;get('fresh').disabled=false;toggle()
}).catch(()=>{get('items').textContent='Galerie indisponible. Actualisez la page.'})
})()
