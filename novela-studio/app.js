const $=s=>document.getElementById(s),api='https://lpgncfjzpxoemupiyazh.supabase.co/functions/v1/garimpo'
const icons={save:'M6 3h12v18l-6-4-6 4Z',yt:'M3 5h18v14H3Z M10 9l5 3-5 3Z',star:'M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3 M19 2V8 M16 5H22',search:'M17 17l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',copy:'M9 9h12v12H9Z M5 15H3V3h12v2',refresh:'M21 11a9 9 0 1 0-2 7M21 4v7h-7'}
const icon=(k,fill=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
let saved=new Set(JSON.parse(localStorage.garimpo||'[]')),tab=0,limit=12,data={},videos=[],timer
const tabs=[...document.querySelectorAll('nav button')]
tabs.forEach((b,i)=>{b.innerHTML=icon(['star','yt','save'][i])+b.innerText;b.onclick=()=>switchTab(i)})
$('search').insertAdjacentHTML('afterbegin',icon('search'));$('refresh').insertAdjacentHTML('afterbegin',icon('refresh'))
for(const s of catalog.map(x=>x.show).sort())for(const k of ['show','target'])$(k).add(new Option(s,s))
for(const t of new Set(catalog.map(x=>x.tag)))$('tag').add(new Option(t,t))
function switchTab(i){
 tab=i;tabs.forEach((b,j)=>b.classList.toggle('on',i===j))
 $('tag').hidden=i!==0;$('order').innerHTML=(i===1?'<option value="views">Mais vistos</option><option value="date">Mais recentes</option>':'<option value="priority">Minha prioridade</option>')+'<option value="abc">Nome da novela</option>'
 $('q').value='';$('tag').value='';$('show').value='';render()
}
function toast(s){clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,3200)}
function persist(){localStorage.garimpo=JSON.stringify([...saved]);render(false)}
function dt(s){return new Date(s).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}
function card(c){
 const v=!c.tag, active=saved.has(c.id),idx=catalog.indexOf(c),colors=['#ad3844','#b27643','#76349c','#3c678f','#a93769','#217a74','#685598'][idx%7]
 const link=v?'https://www.youtube.com/watch?v='+c.id:'https://www.youtube.com/results?search_query='+encodeURIComponent(c.show+' '+c.term)
 const art='<svg class="orn" viewBox="0 0 120 120" fill="none" stroke="white" stroke-width=".7">'+Array.from({length:13},(_,i)=>'<ellipse cx="60" cy="60" rx="'+(16+idx%5*5)+'" ry="56" transform="rotate('+(i*(5+idx%6))+' 60 60)"/>').join('')+'</svg>'
 return '<article><div class="cover '+(v?'video':'')+'" style="--a:'+colors+';--b:#361b31">'+(v?'<img loading="lazy" alt="" src="https://i.ytimg.com/vi/'+c.id+'/hqdefault.jpg"><span>YouTube</span>':art+'<span class="tag">'+esc(c.tag)+'</span><b>'+esc(c.show)+'</b>')+'<button data-save="'+c.id+'" aria-label="'+(active?'Remover dos salvos':'Salvar')+'" class="save '+(active?'saved':'')+'">'+icon('save',active)+'</button></div><div class="content"><h2>'+esc(c.title)+'</h2>'+(v?'<small>'+esc(c.channel)+' • '+new Date(c.date).toLocaleDateString('pt-BR')+'</small><p>'+(c.views!=null?Number(c.views).toLocaleString('pt-BR')+' visualizações':'')+(c.likes!=null?' · '+Number(c.likes).toLocaleString('pt-BR')+' curtidas':'')+'</p><small>Coleta de '+dt(c.collected)+'</small>':'<p>“'+esc(c.hook)+'”</p>')+'<div class="actions"><a class="go" target="_blank" rel="noopener" href="'+link+'">'+icon('yt')+(v?'Assistir no YouTube':'Buscar no YouTube')+'</a>'+(v?'':'<button data-copy="'+idx+'" aria-label="Copiar título sugerido">'+icon('copy')+' Título</button>')+'</div></div></article>'
}
function render(reset=true){
 if(reset)limit=12
 const q=norm($('q').value.trim()),show=$('show').value,tag=$('tag').value
 let list=tab===0?catalog:tab===1?(data.items||[]).filter(v=>/^[a-zA-Z0-9_-]{11}$/.test(v.id)):[...catalog,...videos].filter(c=>saved.has(c.id))
 list=list.filter(c=>(!show||c.show===show)&&(!tag||tag===c.tag)&&norm([c.title,c.show,c.channel,c.hook,c.term].join(' ')).includes(q))
 if(tab===1)list=[...new Map(list.map(c=>[c.id,c])).values()]
 const pref=new Set(catalog.filter(c=>saved.has(c.id)).map(c=>c.tag))
 const sort=$('order').value
 list.sort((a,b)=>sort==='abc'?a.show.localeCompare(b.show):sort==='views'?(+b.views||0)-(+a.views||0):sort==='date'?Date.parse(b.date)-Date.parse(a.date):Number(pref.has(b.tag))-Number(pref.has(a.tag)))
 $('count').textContent=list.length+' '+(list.length===1?['sugestão editorial','vídeo do YouTube','item salvo'][tab]:tab===0?'sugestões editoriais':tab===1?'vídeos do YouTube':'itens salvos')
 $('status').textContent=tab!==1?'':data.offline?'Sem conexão com a coleta. As sugestões editoriais continuam disponíveis.':!data.ready?'Aguardando a configuração da chave do YouTube. Use Descobertas para pesquisar agora.':data.at?'Última coleta em '+dt(data.at)+' · Atualização a cada 6 horas':'Aguardando a primeira coleta.'
 $('cards').innerHTML=list.slice(0,limit).map(card).join('')||'<p>'+(tab===2&&!saved.size?'Toque no marcador de uma cena para salvá-la aqui.':'Nenhum resultado disponível para esta seleção.')+'</p>'
 $('more').hidden=list.length<=limit
}
$('cards').onclick=async e=>{
 const b=e.target.closest('button');if(!b)return
 const id=b.dataset.save
 if(id){if(saved.has(id))saved.delete(id);else saved.add(id);persist();toast(saved.has(id)?'Salvo neste dispositivo':'Removido dos salvos')}
 else{const title=catalog[b.dataset.copy].hook;try{await navigator.clipboard.writeText(title);toast('Título copiado')}catch{prompt('Copie o título',title)}}
}
for(const k of ['show','tag','order','q'])$(k).oninput=()=>render()
$('more').onclick=()=>{limit+=12;render(false)}
$('privacy').onclick=()=>$('policy').showModal()
$('clear').onclick=()=>{if(confirm('Apagar todos os favoritos deste dispositivo?')){saved.clear();persist();$('policy').close()}}
async function load(){
 try{
 const r=await fetch(api,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error()
 data=await r.json();videos=[...new Map(data.items.filter(v=>/^[\w-]{11}$/.test(v.id)).map(v=>[v.id,v])).values()]
 }catch{data.offline=true}
 render(false)
}
$('refresh').onclick=async()=>{
 const b=$('refresh');b.disabled=true;await load();b.disabled=false
 const ok=data.ready&&data.manual&&!data.offline
 $('note').textContent=data.offline?'Não foi possível conectar ao Supabase. Tente novamente.':!data.ready?'Configure YOUTUBE_API_KEY nos Secrets do Supabase para ativar as coletas. As pesquisas diretas em Descobertas funcionam sem chave.':!data.manual?'Defina GARIMPO_PIN no Supabase para liberar buscas manuais.':'Cada busca atualiza uma novela e usa 1 das 20 consultas manuais do dia.'
 for(const k of ['target','pin','send'])$(k).hidden=!ok
 $('target').value=$('show').value||catalog[0].show;$('pin').value='';$('err').textContent='';$('modal').showModal()
}
$('cancel').onclick=()=>$('modal').close()
$('form').onsubmit=async e=>{
 e.preventDefault();const show=$('target').value;$('send').disabled=true;$('err').textContent='Buscando…'
 try{
 const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({show,pin:$('pin').value}),signal:AbortSignal.timeout(35000)})
 const result=await r.json();if(!r.ok){$('err').textContent=result.error;return}
 $('modal').close();await load();switchTab(1);$('show').value=show;render();toast(result.count+' vídeos encontrados')
 }catch{$('err').textContent='A coleta não respondeu. Verifique a conexão.'}finally{$('send').disabled=false;$('pin').value=''}
}
render();load()
