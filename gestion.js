;(async()=>{
const f=document.querySelector('#editor'),field=n=>f.elements.namedItem(n), entries=f.querySelector('#entries'),save=f.querySelector('#save'),out=f.querySelector('output')
try{
const [pub,registre]=await Promise.all(['publications.json','documents-registre.json'].map(async path=>{let r=await fetch(path,{cache:'no-store'});if(!r.ok)throw Error();return r.json()}))
const sets={...pub,registre},dirty=new Set()
const type=()=>field('type').value
function draw(){
 const key=type(),reg=key==='registre',file=reg?'documents-registre.json':'publications.json'
 for(const n of ['fin','texte','reference','status']){const el=field(n);el.disabled=reg===['fin','texte'].includes(n);el.parentElement.hidden=el.disabled;el.required=n!=='fin'&&!el.disabled}
 entries.replaceChildren()
 sets[key].forEach((v,i)=>{let row=document.createElement('p'),del=document.createElement('button');row.textContent=(v.titre||v.title)+' · '+v.date+' ';del.type='button';del.textContent='Retirer';del.onclick=()=>{if(confirm('Retirer cette entrée de la préparation ?')){sets[key].splice(i,1);dirty.add(file);draw()}};row.append(del);entries.append(row)})
 save.hidden=!dirty.has(file);save.querySelector('textarea').value=JSON.stringify(reg?registre:pub,null,2)
 save.querySelector('a').href='https://github.com/kazadie53-coder/mapendo-company-sarl/edit/main/'+file
 out.textContent=save.hidden?'':'Préparation locale en attente de publication sur GitHub.'
}
field('type').onchange=draw;f.querySelector('fieldset').disabled=false;draw()
f.onsubmit=e=>{e.preventDefault();let {titre,date,fin,texte,reference,status}=Object.fromEntries(new FormData(f)),key=type(),reg=key==='registre'
 if(fin&&fin<date){out.textContent='La date de fin précède la publication.';return}
 if(reg&&(!reference.trim()||registre.some(v=>v.reference.toUpperCase()===reference.trim().toUpperCase()))){out.textContent='Référence vide ou déjà présente.';return}
 sets[key].unshift(reg?{reference:reference.trim().toUpperCase(),title:titre,date,status}:{titre,date,fin,texte})
 dirty.add(reg?'documents-registre.json':'publications.json');f.reset();field('type').value=key;draw()}
f.querySelector('#copy').onclick=async()=>{let t=save.querySelector('textarea');t.select();try{await navigator.clipboard.writeText(t.value);out.textContent='Contenu copié. Terminez la publication dans GitHub.'}catch{out.textContent='Copiez la sélection manuellement.'}}
}catch{out.textContent='Chargement impossible. Réessayez avant toute modification.'}
})()
