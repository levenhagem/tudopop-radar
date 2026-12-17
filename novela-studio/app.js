const $=s=>document.getElementById(s),api='https://lpgncfjzpxoemupiyazh.supabase.co/functions/v1/garimpo'
const icons={save:'M6 3h12v18l-6-4-6 4Z',yt:'M3 5h18v14H3Z M10 9l5 3-5 3Z',star:'M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3 M19 2V8 M16 5H22',search:'M17 17l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',copy:'M9 9h12v12H9Z M5 15H3V3h12v2',refresh:'M21 11a9 9 0 1 0-2 7M21 4v7h-7'}
const icon=(k,fill=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
let saved=new Set(JSON.parse(localStorage.garimpo||'[]')),tab=0,limit=12,data={},videos=[],timer
const refs=["https://www.bemparana.com.br/especiais/tv-novelas/lorena-e-juquinha-viram-fenomeno-e-ultrapassam-protagonistas-de-tres-gracas-em-buscas/","https://santaportal.com.br/1077-fm/buscas-por-beijo-gay-em-novelas-tiveram-pico-ha-10-anos-com-amor-a-vida/","https://noticiasdatv.uol.com.br/mobile/noticia/novelas/nao-e-adriana-os-5-personagens-de-quem-ama-cuida-mais-buscados-no-google-156438.amp","https://ofuxico.com.br/novelas/vale-tudo/maria-de-fatima-esta-com-tudo-personagem-e-a-mais-buscada-no-google/","https://gshow.globo.com/novelas/vale-tudo/noticia/maria-de-fatima-no-rio-veja-os-bastidores-da-chegada-da-vila-em-vale-tudo.ghtml","https://gshow.globo.com/novelas/vale-tudo/vem-por-ai/noticia/vale-tudo-raquel-apaga-tatuagem-com-nome-de-maria-de-fatima.ghtml","https://gshow.globo.com/novelas/vale-tudo/noticia/heleninha-descobre-leonardo-vivo-em-vale-tudo-reveja-o-momento.ghtml","https://gshow.globo.com/novelas/pega-pega/playlist/pega-pega-reveja-as-10-cenas-mais-vistas-da-primeira-semana.ghtml","https://gshow.globo.com/novelas/verao-90/noticia/assista-as-25-cenas-mais-vistas-de-verao-90-comentadas-pelo-elenco.ghtml","https://memoriaglobo.globo.com/google/amp/entretenimento/novelas/avenida-brasil/noticia/avenida-brasil.ghtml","https://memoriaglobo.globo.com/google/amp/entretenimento/novelas/mulheres-apaixonadas/noticia/mulheres-apaixonadas.ghtml","https://memoriaglobo.globo.com/entretenimento/novelas/lacos-de-familia/noticia/trama-principal.ghtml","https://memoriaglobo.globo.com/entretenimento/novelas/cheias-de-charme/noticia/cheias-de-charme.ghtml","https://memoriaglobo.globo.com/entretenimento/novelas/o-clone/"]
const originalShows=catalog.map(x=>x.show)
const levels=['','Leve','Envolvente','Intensa','Marcante']
const kinds=['Pico de busca','Personagem em destaque','Entre as mais vistas','Acervo da Globo']
const studies=[
 ['Três Graças',0,0,'Dois picos do casal até dez/2025 · Bem Paraná'],
 ['Amor à Vida',1,0,'Pico histórico do termo “beijo gay” em 2014 · balanço de 2023'],
 ['Quem Ama Cuida',2,1,'Crescimento nas buscas por personagem · 09/09/2026 · Notícias da TV'],
 ['Vale Tudo',3,1,'Personagens mais buscados de 31/03 a 09/04/2025 · OFuxico'],
 ['Pega Pega',7,2,'Seleção das dez mais vistas na primeira semana · gshow'],
 ['Verão 90',8,2,'Seleção das 25 mais vistas da novela · gshow'],
 ...['Avenida Brasil','Mulheres Apaixonadas','Laços de Família','Cheias de Charme','O Clone'].map((s,i)=>[s,9+i,3,'Memória Globo · referência sem ranking'])
]
const findings=`0|1|Romance|Lorena conhece Juquinha na noite das meninas|Repara na hora em que as duas se olham|1º pico
2|3|Família|Dora pede perdão a Adriana por não tê-la defendido|De que adianta pedir perdão agora?|Dora · 1º
4|1|Humor|Sandra Helena chega atrasada ao trabalho|Todo mundo já entrou no trabalho assim
1|4|Romance|Félix e Niko se beijam no último capítulo|Quem viu esse beijo quando foi ao ar?
3|3|Virada|Maria de Fátima desembarca no Rio com o dinheiro da casa|No segundo capítulo ela já estava no Rio com o dinheiro da casa|Maria de Fátima · 1º|4
6|2|Humor|Jimmy marca um encontro de Cadinho com duas esposas|O chefe negou a promoção. Olha a vingança do funcionário
0|2|Romance|O primeiro beijo de Lorena e Juquinha|Quem percebeu primeiro que ia rolar um beijo?|2º pico
3|4|Segredo|Heleninha encontra Leonardo vivo|Ela passou anos se culpando por uma morte que nunca aconteceu|Heleninha · 3º|6
5|1|Humor|Patrick entra no apartamento de Jerônimo atrás de doce de leite|Ele só queria saber de uma coisa na geladeira
2|1|Família|Nicolau indica um livro de Chico Xavier a Otoniel|Um conselho que veio em forma de livro|Nicolau · 4º
3|3|Família|Raquel apaga a tatuagem com o nome da filha|Ela tirou da pele o nome que mais amava|Raquel · 2º|5
4|2|Romance|Eric e Luíza se beijam|Um minuto pra entender por que esse casal conquistou tanta gente
2|4|Família|A morte de Carlos no começo da novela|A história de Adriana mudou logo nos primeiros capítulos|Carlos · 2º
3|4|Família|Raquel rasga o vestido de noiva de Fátima em 2025|O que uma filha precisa fazer pra mãe chegar a esse ponto?|Raquel · 2º|5
3|4|Segredo|Heleninha leva Leonardo à casa de Celina|Imagina abrir a porta e ver quem todo mundo achava que morreu|Heleninha · 3º|6
4|1|Romance|Eric fica encantado ao ver Luíza|O rosto dele entregou tudo antes da primeira palavra
4|2|Virada|Luíza quer assumir o Carioca Palace|Ela já tinha decidido quem ia mandar no hotel
4|3|Família|Eric conta a Luíza que Bebeth sumiu|Como contar que a sua filha desapareceu?
4|3|Família|Eric encontra Bebeth na mata|Ele só precisava ver a filha de novo
4|2|Família|Eric desabafa com Luíza sobre a filha|Amar a filha era fácil. Difícil era se entender com ela
4|3|Confronto|Antônia prende o ladrão do hotel|A hora em que a fuga acaba
5|1|Romance|Larissa e Diego se esbarram por acaso|Os dois tentaram agir naturalmente
5|2|Romance|Larissa e Diego dão o primeiro beijo|Quanto tempo você esperou por esse beijo?
5|2|Romance|Diego e Larissa se declaram na praia|Foi na praia que eles criaram coragem
5|2|Romance|Larissa e Diego voltam a ficar juntos|Quem mais tava esperando essa volta?
5|3|Confronto|Dandara exige respeito de Mercedes|Dessa vez ela terminou de falar
5|2|Virada|Larissa aparece na festa de casamento de Quinzinho e Dandara|A convidada que faltava pra mudar o clima da festa
5|2|Romance|Quinzinho tenta pedir perdão e descobre que Dandara viajou|Ele resolveu falar bem na hora em que ela foi embora
5|2|Romance|Manuzita reencontra João anos depois|Quantos anos cabem num olhar?
5|2|Romance|João diz a Manuzita que nunca quis a separação|Ela precisava ter ouvido isso anos antes
5|1|Humor|Gisela leva Patrick pra casa e irrita Mercedes|A visita que Mercedes menos queria receber
6|1|Família|A família de Tufão se reúne à mesa|Um almoço normal na casa mais barulhenta do Divino
6|1|Nostalgia|A família torce por Tufão em jogo no Maracanã|Quando a novela virava dia de jogo
6|2|Virada|Adauto bate o pênalti pelo Divino|Um bairro inteiro esperando esse chute
6|3|Família|Carminha muda de atitude com Rita quando Genésio chega|Olha a mudança na voz dela quando o pai entra
6|4|Família|Max e Carminha abandonam Rita no lixão|Foi ali que a história de Nina começou
6|3|Traição|Nina fotografa Carminha e Max às escondidas|Ela só precisava de uma foto
6|4|Segredo|Nilo revela a Carminha que Nina é Rita|Ela finalmente entendeu quem morava na casa dela
6|3|Traição|Tessália flagra Leleco com Muricy|Que desculpa ele ia inventar dessa vez?
6|4|Confronto|Carminha invade o casamento de Nina e Jorginho|Até no casamento ela conseguiu aparecer
7|3|Família|Dóris humilha Flora e Leopoldo|Os próprios avós tiveram de ouvir isso
7|2|Romance|Lorena e Expedito assumem o namoro para a família|O casal resolveu contar pra todo mundo de uma vez
7|4|Família|Salete pressente a morte de Fernanda|A menina sentiu antes que alguém contasse
7|4|Família|Téo e Fernanda são atingidos no Leblon|Um passeio que mudou a vida de duas famílias
8|1|Romance|Helena conhece Edu numa batida de trânsito|Tudo começou com uma batida na frente da livraria
8|3|Família|Helena percebe que Camila ama Edu e se afasta|Você abriria mão de um amor pela sua filha?
8|4|Segredo|Helena revela que Pedro é o pai de Camila|Pra salvar a filha ela precisou revelar o passado
9|1|Humor|Penha, Rosário e Cida se conhecem na prisão|O grupo que nasceu no lugar mais improvável
9|1|Humor|Chayene canta com Fabian|Qual dos dois queria aparecer mais?
9|3|Confronto|Penha denuncia Chayene|A patroa famosa não esperava essa reação
10|1|Romance|Lucas vê Jade dançando no Marrocos|Ele parou pra olhar e nunca mais esqueceu`
const extras=findings.split('\n').map((row,i)=>{
 const [group,level,tag,title,hook,detail,scene]=row.split('|'),[show,ref,kind,note]=studies[group]
 return {id:'r'+i,show,tag,level:+level,title,hook,term:title,ref,kind,note,detail,scene}
})
const prior=[4,3,4,4,3,4,4,3,3,2,4,3,1,1,2,4,3,4,4,3]
catalog.forEach((c,i)=>{c.level=prior[i]})
catalog.unshift(...extras)
function addFilter(id,label,values){
 const s=document.createElement('select');s.id=id;s.setAttribute('aria-label',label);s.add(new Option(label,''))
 values.forEach((t,i)=>s.add(new Option(t,String(i))))
 $('order').before(s);return s
}
const feeling=addFilter('level','Intensidade',levels.slice(1))
const evidence=addFilter('signal','Fonte de interesse',kinds)
function context(c){
 if(!c.tag)return ''
 let s='<div style="font-size:14px;color:#ffa4b4;margin-bottom:10px">'+levels[c.level]+' · '+(kinds[c.kind]||'Sugestão editorial')+'</div>'
 if(c.ref!=null)s+='<div style="font-size:13px;line-height:1.45;margin-bottom:12px;color:#c5bdcc">'+(c.detail?c.detail+' · ':'')+c.note+' · <a style="text-decoration:underline" target="_blank" rel="noopener" href="'+refs[c.ref]+'">Fonte</a>'+(c.scene?' · <a style="text-decoration:underline" target="_blank" rel="noopener" href="'+refs[c.scene]+'">Cena</a>':'')+'</div>'
 return s
}

const tabs=[...document.querySelectorAll('nav button')]
tabs.forEach((b,i)=>{b.innerHTML=icon(['star','yt','save'][i])+b.innerText;b.onclick=()=>switchTab(i)})
$('search').insertAdjacentHTML('afterbegin',icon('search'));$('refresh').insertAdjacentHTML('afterbegin',icon('refresh'))
for(const s of [...new Set(catalog.map(x=>x.show))].sort())for(const k of ['show','target'])if(k==='show'||originalShows.includes(s))$(k).add(new Option(s,s))
for(const t of new Set(catalog.map(x=>x.tag)))$('tag').add(new Option(t,t))
function switchTab(i){
 tab=i;tabs.forEach((b,j)=>b.classList.toggle('on',i===j))
 feeling.hidden=evidence.hidden=i===1;feeling.value=evidence.value=''
 $('sub').textContent=i===1?'Coleta automática das 20 novelas monitoradas.':i===2?'Suas referências neste navegador.':'Compare cenas por intensidade e fonte. Os dados de interesse são históricos.'
 for(const opt of $('show').options)opt.hidden=i===1&&!!opt.value&&!originalShows.includes(opt.value)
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
 return '<article><div class="cover '+(v?'video':'')+'" style="--a:'+colors+';--b:#361b31">'+(v?'<img loading="lazy" alt="" src="https://i.ytimg.com/vi/'+c.id+'/hqdefault.jpg"><span>YouTube</span>':art+'<span class="tag">'+esc(c.tag)+'</span><b>'+esc(c.show)+'</b>')+'<button data-save="'+c.id+'" aria-label="'+(active?'Remover dos salvos':'Salvar')+'" class="save '+(active?'saved':'')+'">'+icon('save',active)+'</button></div><div class="content"><h2>'+esc(c.title)+'</h2>'+(v?'<small>'+esc(c.channel)+' • '+new Date(c.date).toLocaleDateString('pt-BR')+'</small><p>'+(c.views!=null?Number(c.views).toLocaleString('pt-BR')+' visualizações':'')+(c.likes!=null?' · '+Number(c.likes).toLocaleString('pt-BR')+' curtidas':'')+'</p><small>Coleta de '+dt(c.collected)+'</small>':context(c)+'<p>“'+esc(c.hook)+'”</p>')+'<div class="actions"><a class="go" target="_blank" rel="noopener" href="'+link+'">'+icon('yt')+(v?'Assistir no YouTube':'Buscar no YouTube')+'</a>'+(v?'':'<button data-copy="'+idx+'" aria-label="Copiar título sugerido">'+icon('copy')+' Título</button>')+'</div></div></article>'
}
function render(reset=true){
 if(reset)limit=12
 const q=norm($('q').value.trim()),show=$('show').value,tag=$('tag').value
 let list=tab===0?catalog:tab===1?(data.items||[]).filter(v=>/^[a-zA-Z0-9_-]{11}$/.test(v.id)):[...catalog,...videos].filter(c=>saved.has(c.id))
 list=list.filter(c=>(feeling.value===''||c.level===Number(feeling.value)+1)&&(evidence.value===''||c.kind===Number(evidence.value))&&(!show||c.show===show)&&(!tag||tag===c.tag)&&norm([c.title,c.show,c.channel,c.hook,c.term].join(' ')).includes(q))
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
for(const k of ['show','tag','order','q','signal','level'])$(k).oninput=()=>render()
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
 $('target').value=originalShows.includes($('show').value)?$('show').value:originalShows[0];$('pin').value='';$('err').textContent='';$('modal').showModal()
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
const info=document.createElement('details')
info.innerHTML='<summary style="cursor:pointer;color:#ff92a5">Como interpretar os dados</summary><p>Os picos de busca são históricos e vêm de reportagens sobre o Google Trends. Um personagem em destaque pode ter várias cenas sugeridas, sem medição de cada cena. As listas do gshow medem visualizações em períodos próprios. O acervo confirma a cena ou a trama. Intensidade e títulos são escolhas editoriais. Não há classificação geral de audiência.</p>'
$('count').before(info)
const css=document.createElement('style')
css.textContent='.tools label{min-width:240px}.tools select{flex:1;min-width:153px}.tools{gap:8px}details{margin-top:16px;font-size:14px}@media(max-width:650px){.tools label{min-width:100%}.tools select{min-width:0;flex:1 1 43%}.actions{flex-wrap:wrap}.actions .go{min-width:155px}}'
document.head.append(css)
switchTab(0);load()
