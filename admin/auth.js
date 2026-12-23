'use strict'
const adminApp=(()=>{
const {url,key}=window.mapendoConfig||{}
const by=id=>document.getElementById(id)
const login=by('login'),status=by('state')
let session,timeout
async function api(path,opts={}){
 const res=await fetch(url+path,{...opts,cache:'no-store',redirect:'error',headers:{apikey:key,...(session?{Authorization:'Bearer '+session.access_token}:{}),...opts.headers}})
 if(!res.ok)throw Error('Opération refusée ou connexion interrompue.')
 return res.status===204?null:res.json()
}
async function logout(){
 try{if(session)await api('/auth/v1/logout?scope=local',{method:'POST'})}catch{}
 finally{session=null;clearTimeout(timeout);location.reload()}
}
by('logout').onclick=()=>{if(desk.leave()){desk.changed(false);logout()}}
if(!url||!key){status.textContent='Configuration en attente.';return}
api('/rest/v1/mapendo_content?select=path').then(rows=>{
 if(!['medias.json','documents-registre.json','publications.json'].every(path=>rows.some(r=>r.path===path)))throw Error()
 if(!status.textContent)status.textContent='Service de publication disponible.'
}).catch(()=>{if(!status.textContent)status.textContent='Service de publication inaccessible. Vérifiez votre connexion et actualisez la page.'})
by('access').disabled=false
login.onsubmit=async e=>{
 e.preventDefault()
 const body=JSON.stringify({email:by('mail').value.trim(),password:by('pass').value})
 by('pass').value='';by('pass').type='password';by('showPass').textContent='Afficher';by('access').disabled=true;status.textContent='Connexion en cours…'
 try{
 session=await api('/auth/v1/token?grant_type=password',{method:'POST',headers:{'Content-Type':'application/json'},body})
 const roles=await api('/rest/v1/mapendo_admins?select=user_id')
 if(!roles.some(x=>x.user_id===session.user.id))throw Error()
 timeout=setTimeout(logout,Math.max(1,session.expires_in-30)*1000)
 by('account').textContent=session.user.email
 desk.changed(false);login.hidden=true;by('dashboard').hidden=false;by('logout').hidden=false;desk.refresh()
 }catch{session=null;status.textContent='Connexion impossible. Vérifiez vos identifiants et vos droits Mapendo.'}
 finally{by('access').disabled=false}
}
const versions=new WeakMap()
async function read(path){
 const [doc]=await api('/rest/v1/mapendo_content?select=body,revision&path=eq.'+encodeURIComponent(path))
 versions.set(doc.body,doc.revision);return doc.body
}
function publish(prepare){
 const b=by('direct'),report=by('report')
 b.onclick=async()=>{
 if(!session||!confirm('Confirmer cette modification publique ?'))return
 const [path,initial,body,file]=prepare(),revision=versions.get(initial)
 if(!revision)return
 desk.saving(true);by('stage').inert=true;report.textContent='Enregistrement…'
 try{
 if(file){
 const row=body.find(r=>r.file===file.name)
 if(row){
 row.file=crypto.randomUUID()+'.'+file.name.split('.').pop().toLowerCase()
 await api('/storage/v1/object/mapendo-public/'+row.file,{method:'POST',body:file,headers:{'Content-Type':file.type}}).catch(err=>{row.file=file.name;throw err})
 }
 }
 const rows=await api('/rest/v1/mapendo_content?path=eq.'+encodeURIComponent(path)+'&revision=eq.'+revision,{method:'PATCH',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({body,revision:crypto.randomUUID()})})
 if(rows.length!==1){report.textContent='La liste a changé ou vos droits sont insuffisants. Rouvrez la rubrique avant de modifier à nouveau.';return}
 desk.changed(false);desk.refresh();by('stage').replaceChildren();by('dashboard').hidden=false;by('done').textContent='Modification publiée.';window.scrollTo(0,0)
 }catch{report.textContent='Publication non confirmée. Rouvrez la rubrique pour vérifier la version enregistrée.'}
 finally{desk.saving(false);by('stage').inert=false}
 }
}
return {read,publish}
})()
