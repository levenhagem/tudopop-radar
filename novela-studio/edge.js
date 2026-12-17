const env=k=>Deno.env.get(k)
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'}
const out=(data,status=200)=>new Response(JSON.stringify(data),{headers,status})
async function db(path,body){
 const key=env('SUPABASE_SERVICE_ROLE_KEY')
 const r=await fetch(env('SUPABASE_URL')+'/rest/v1/'+path,{method:body?'POST':'GET',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify(body)})
 if(!r.ok)throw Error('Banco indisponível')
 return r.json()
}
async function youtube(endpoint,params){
 const r=await fetch('https://www.googleapis.com/youtube/v3/'+endpoint+'?'+new URLSearchParams(params),{headers:{'X-Goog-Api-Key':env('YOUTUBE_API_KEY')},signal:AbortSignal.timeout(9500)})
 if(!r.ok)throw Error('YouTube '+r.status)
 return (await r.json()).items
}
async function collect(show){
 const hits=await youtube('search',{part:'snippet',type:'video',q:'"'+show+'" novela cenas',regionCode:'BR',relevanceLanguage:'pt',maxResults:50,order:'relevance'})
 const ids=hits.map(v=>v.id.videoId).filter(Boolean)
 if(!ids.length)return []
 const items=await youtube('videos',{part:'snippet,statistics,contentDetails',id:ids.join(',')})
 return items.map(({id,snippet:s,statistics:t,contentDetails:d})=>({id,show,title:s.title,channel:s.channelTitle,date:s.publishedAt,views:t.viewCount,likes:t.likeCount,duration:d.duration}))
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return out({})
 const ready=!!env('YOUTUBE_API_KEY'), manual=!!env('GARIMPO_PIN')
 try{
 if(req.method==='GET'){
 const data=await db('garimpo_cache?select=videos,collected&order=collected.desc&collected=gt.'+encodeURIComponent(new Date(Date.now()-28*86400000).toISOString()))
 return out({ready,manual,at:data[0]?.collected,items:data.flatMap(row=>row.videos.map(v=>({...v,collected:row.collected})))})
 }
 if(req.method!=='POST')return out({},405)
 if(!ready)return out({error:'Falta configurar YOUTUBE_API_KEY no Supabase.'},503)
 const b=await req.json(), auto=b.auto===true
 if(!auto&&(!manual||b.pin!==env('GARIMPO_PIN')))return out({error:'Senha de coleta inválida.'},403)
 const shows=catalog.map(c=>c.show)
 if(!auto&&!shows.includes(b.show))return out({error:'Selecione uma novela.'},400)
 if(!await db('rpc/garimpo_reserve',{manual:!auto}))return out({error:auto?'Rodada já iniciada.':'Limite de 20 buscas manuais atingido hoje.'},429)
 const todo=auto?shows:[b.show];let count=0,failed=0
 async function worker(){
 while(todo.length){
 const show=todo.shift()
 try{const videos=await collect(show)
 await db('garimpo_cache',{show_name:show,collected:new Date().toISOString(),videos})
 count+=videos.length
 }catch{failed++}
 }}
 await Promise.all(Array.from({length:5},worker))
 return failed&&count===0?out({error:'Falha na coleta. Confira a chave, a cota e a API do YouTube.'},502):out({count,failed})
 }catch{return out({error:'Falha ao consultar o Garimpo.'},500)}
})
