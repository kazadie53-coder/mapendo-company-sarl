;(()=>{
'use strict'
const get=id=>document.getElementById(id),album=get('album')
const filename=n=>typeof n==='string'&&/^[\p{L}\p{N}][\p{L}\p{N}_. ()-]{0,170}\.(?:jpe?g|webp|png|mp4|webm)$/iu.test(n)&&!['blanc.webp','kasai.webp','illustrations.webp','metiers.webp'].includes(n.toLowerCase())
function card(item,local){
 const node=document.createElement('figure'),caption=document.createElement('figcaption'),title=document.createElement('strong')
 node.className='mcmedia'
 const yt=item.youtube
 if(yt?!/^[\w-]{11}$/.test(yt):!filename(item.file))throw Error('Format incorrect')
 const video=!yt&&/\.(webm|mp4)$/i.test(item.file),media=document.createElement(video?'video':'img')
 const src=yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':local||(window.mapendoConfig?window.mapendoConfig.url+'/storage/v1/object/public/mapendo-public/':'./')+encodeURIComponent(item.file)
 if(video){media.controls=true;media.preload='metadata';media.playsInline=true;node.append(media)}
 else{const a=document.createElement('a'),label=document.createElement('small')
 a.href=yt?'https://www.youtube.com/watch?v='+yt:src;a.target='_blank';a.rel='noopener noreferrer'
 label.textContent=yt?'▶ Voir sur YouTube ↗':'Agrandir la photo ↗'
 media.alt=item.title;media.loading='lazy';media.referrerPolicy='no-referrer';a.append(media,label);node.append(a)}
 media.onerror=()=>{media.hidden=true;media.style.display='none';node.prepend(yt?'Aperçu indisponible':'Média indisponible. Vérifiez le fichier.')}
 media.src=src;title.textContent=item.title;caption.append(title,item.legend||'');node.append(caption);return node
}
async function read(){return data('medias.json')}
if(album){
 read().then(rows=>{for(const row of rows)try{album.append(card(row))}catch{}album.hidden=!album.childElementCount}).catch(()=>{album.hidden=false;album.textContent='La galerie est temporairement indisponible.'})
 return
}
})()