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
const collections=[["Avenida Brasil","https://globoplay.globo.com/avenida-brasil/t/C6VSHpmYWC/cenas/"],["Amor à Vida","https://globoplay.globo.com/amor-a-vida/t/d6XYst7nyz/cenas/"],["Cheias de Charme","https://globoplay.globo.com/cheias-de-charme/t/ZHd9f7R1d2/cenas/"],["A Força do Querer","https://globoplay.globo.com/a-forca-do-querer/t/syS1XBD5V8/cenas/"],["Fina Estampa","https://globoplay.globo.com/fina-estampa/t/XnN7MTfmgg/cenas/"],["Pega Pega","https://globoplay.globo.com/pega-pega/t/J1NqwnmjsW/cenas/"],["Verão 90","https://globoplay.globo.com/verao-90/t/FSMqBDH86g/cenas/"],["Salve Jorge","https://globoplay.globo.com/salve-jorge/t/PqbGyWsY8F/cenas/"],["A Dona do Pedaço","https://globoplay.globo.com/a-dona-do-pedaco/t/c7sbwWz7jf/cenas/"],["O Outro Lado do Paraíso","https://globoplay.globo.com/o-outro-lado-do-paraiso/t/1cckn2nhSk/cenas/"],["Pantanal","https://globoplay.globo.com/pantanal/t/wM9wJbjHJN/cenas/"],["Renascer","https://globoplay.globo.com/renascer/t/7FVQttLvR5/cenas/"],["Bom Sucesso","https://globoplay.globo.com/bom-sucesso/t/tm7GgWkVHT/cenas/"],["Segundo Sol","https://globoplay.globo.com/segundo-sol/t/KvNj7ggCyH/cenas/"],["Espelho da Vida","https://globoplay.globo.com/espelho-da-vida/t/KJfXWfBNZP/cenas/"],["Além do Tempo","https://globoplay.globo.com/alem-do-tempo/t/hFgPw6yJtm/cenas/"],["O Tempo Não Para","https://globoplay.globo.com/o-tempo-nao-para/t/X6RDZ5rGNh/cenas/"],["Orgulho e Paixão","https://globoplay.globo.com/orgulho-e-paixao/t/fRM7YMKNS9/cenas/"],["Amor de Mãe","https://globoplay.globo.com/amor-de-mae/t/HFbkdv5bs2/cenas/"],["Um Lugar ao Sol","https://globoplay.globo.com/um-lugar-ao-sol/t/Lzydxktg5d/cenas/"],["Terra e Paixão","https://globoplay.globo.com/terra-e-paixao/t/5QppCkFCqH/cenas/"],["Vai na Fé","https://globoplay.globo.com/vai-na-fe/t/mNFh7jgxKX/cenas/"],["Três Graças","https://globoplay.globo.com/tres-gracas/t/hCSH8w7c2v/cenas/"],["Vale Tudo","https://globoplay.globo.com/vale-tudo/t/Sg7Y2Z1CsJ/cenas/"],["Travessia","https://globoplay.globo.com/travessia/t/Yzcdp2gzxJ/cenas/"],["Além da Ilusão","https://globoplay.globo.com/alem-da-ilusao/t/cM1zQ7R5wR/cenas/"],["Amor Perfeito","https://globoplay.globo.com/amor-perfeito/t/K6QpjwxWKd/cenas/"],["Garota do Momento","https://globoplay.globo.com/garota-do-momento/t/nHk7j9gJpP/cenas/"],["Dona de Mim","https://globoplay.globo.com/dona-de-mim/t/wRZfVpyyc8/cenas/"],["No Rancho Fundo","https://globoplay.globo.com/no-rancho-fundo/t/H8VQPLC9ry/cenas/"],["Mar do Sertão","https://globoplay.globo.com/mar-do-sertao/t/BWQmvJGbNz/cenas/"],["Salve-se Quem Puder","https://globoplay.globo.com/salve-se-quem-puder/t/FYST6Zg8kb/cenas/"],["Malhação: Viva a Diferença","https://globoplay.globo.com/malhacao-viva-a-diferenca/t/C86VK9vggk/cenas/"]]
const archiveRows=[[0,1,1,"4 min","Confronto",3,"Rita · Carminha","Rita não abaixou a cabeça pra madrasta"],
[0,7,1,"4 min","Traição",3,"Genésio · Carminha","Dessa vez quem enganou Carminha foi Genésio"],
[0,15,1,"2 min","Confronto",3,"Genésio · Carminha","Genésio resolveu cobrar explicações"],
[0,19,1,"1 min","Cotidiano",1,"Tufão · Monalisa","Uma ligação de Tufão pra Monalisa"],
[0,21,1,"25 seg","Cotidiano",2,"Carminha","Carminha de volta em casa"],
[0,27,2,"3 min","Cotidiano",1,"Verônica e Noêmia","Quando as duas mulheres de Cadinho se conheceram"],
[0,37,2,"1 min","Cotidiano",1,"Tufão · Carminha","O primeiro encontro que mudou a vida de Tufão"],
[0,39,2,"2 min","Traição",3,"Carminha · Tufão","A mentira que Carminha contou pra Tufão"],
[0,45,3,"5 min","Cotidiano",1,"Tufão e Monalisa · Carminha","Carminha já era assunto entre os noivos"],
[0,46,3,"4 min","Cotidiano",1,"Rita · Batata","Quando Rita conheceu o menino que chamava de Batata"],
[0,47,3,"56 seg","Cotidiano",2,"Batata · Rita","Batata entrou na frente por Rita"],
[0,52,3,"1 min","Cotidiano",1,"Rita · Jessica","Foi a vez de Rita cuidar de Jessica"],
[0,54,3,"3 min","Confronto",3,"Rita · Nilo","Nem Nilo conseguiu calar a menina"],
[0,59,3,"4 min","Romance",2,"Carminha e Tufão","Quando Tufão caiu de vez no charme de Carminha"],
[0,65,4,"2 min","Confronto",3,"Monalisa · Tufão","Monalisa colocou um ponto final na relação"],
[0,72,4,"1 min","Segredo",3,"Monalisa","Monalisa soube que ia ser mãe"],
[0,77,4,"1 min","Segredo",3,"Monalisa · Tufão","Tufão saiu e Monalisa ficou sabendo"],
[0,79,4,"2 min","Cotidiano",1,"Max · Monalisa","O telefonema de Max pra Monalisa"],
[0,99,6,"2 min","Romance",2,"Alexia e Cadinho","O beijo que complicou ainda mais a vida de Cadinho"],
[1,0,1,"2 min","Confronto",3,"Pilar · Paloma","Paloma na mira das críticas da mãe"],
[1,1,1,"3 min","Cotidiano",1,"Paloma · Ninho","Quando Ninho cruzou o caminho de Paloma"],
[1,7,1,"4 min","Romance",2,"Ninho · Paloma","Ninho abriu o coração pra Paloma"],
[1,9,1,"5 min","Segredo",3,"Paloma","Um bebê nos planos de Paloma?"],
[1,17,1,"6 min","Drama",4,"Paloma","Chegou a hora de nascer a filha de Paloma"],
[1,20,1,"2 min","Drama",4,"Félix · Paloma","Félix se deparou com a irmã desacordada"],
[1,23,1,"2 min","Família",4,"Bruno · Paloma","A menina que mudou a vida de Bruno"],
[1,33,2,"3 min","Segredo",3,"Edith · Félix","Edith começou a juntar as peças"],
[1,45,3,"56 seg","Segredo",3,"Félix · Edith","Félix precisou improvisar pra enganar a esposa"],
[1,57,3,"4 min","Traição",3,"Edith · Félix","Edith viu com os próprios olhos quem estava com Félix"],
[1,65,4,"4 min","Cotidiano",2,"Paloma · Ninho","Paloma resolveu procurar o pai da filha"],
[1,70,4,"2 min","Cotidiano",2,"Paloma · Ninho","Por que Paloma quis distância de Ninho?"],
[1,85,5,"1 min","Confronto",3,"Jonathan · Félix","Jonathan cobrou uma resposta de Félix"],
[1,98,5,"1 min","Cotidiano",1,"Ninho e Alejandra · Peru","O passado de Ninho reapareceu no Peru"],
[1,101,5,"4 min","Romance",2,"Bruno e Paloma","O beijo de Bruno e Paloma"],
[1,102,6,"5 min","Cotidiano",2,"Bruno · Paloma","Bruno queria uma oportunidade com Paloma"],
[1,106,6,"5 min","Confronto",3,"Vega · Gigi","Vega e Gigi perderam a paciência"],
[1,116,6,"39 seg","Traição",3,"Patrícia · Guto","Patrícia pegou Guto no flagra"],
[1,119,6,"1 min","Romance",2,"Félix · Jacques","O convite de Félix pra Jacques"],
[1,121,6,"1 min","Cotidiano",1,"Patrícia · Michel","Quando Michel apareceu na vida de Patrícia"],
[2,1,2,"27 seg","Cotidiano",2,"Chayene · Michel Teló","O dia em que Chayene deu de cara com Michel Teló"],
[3,4,1,"3 min","Cotidiano",2,"Eugênio","O sufoco de Eugênio durante a travessia"],
[3,6,1,"2 min","Cotidiano",2,"Bibi · Caio","Bibi cansou de esperar por Caio"],
[3,9,1,"4 min","Confronto",3,"Bibi · Caio","Quando Bibi colocou um fim na história com Caio"],
[3,24,2,"4 min","Romance",2,"Zeca e Rita","Esse beijo explica a saudade de Zeca e Ritinha"],
[3,36,2,"2 min","Romance",2,"Ruy · Rita","Ruy queria um beijo de Rita"],
[3,37,2,"4 min","Cotidiano",1,"Bibi · Heleninha","Quanto tempo sem ver Heleninha!"],
[3,38,2,"1 min","Confronto",3,"Ivana · Joyce","Ivana sabia como tirar Joyce do sério"],
[3,41,2,"1 min","Cotidiano",2,"Bibi","O aviso que ameaçou deixar Bibi sem casa"],
[3,46,3,"1 min","Cotidiano",2,"Zeca · Ritinha","Zeca foi atrás de Ritinha"],
[3,47,3,"1 min","Cotidiano",2,"Joyce · Simone · Ivana","Joyce perguntou a Simone sobre Ivana"],
[3,51,3,"58 seg","Cotidiano",2,"Cirilo · Caio · Bibi","Cirilo colocou Caio contra a parede por Bibi"],
[3,53,3,"1 min","Drama",4,"Ruy · Ritinha","Ruy passou dos limites com Ritinha"],
[3,58,4,"6 min","Cotidiano",2,"Ivana","Ivana queria um canto só dela"],
[3,59,4,"2 min","Confronto",3,"Joyce · Eugênio","O clima pesou entre Joyce e Eugênio"],
[3,66,4,"1 min","Confronto",3,"Aurora · Rubinho","Aurora e Rubinho bateram de frente"],
[3,71,4,"1 min","Cotidiano",2,"Bibi · Rubinho","Rubinho mexeu com o coração de Bibi"],
[3,79,5,"1 min","Cotidiano",2,"Edinalva · Ritinha","O recado que Ritinha deixou pra trás"],
[3,88,5,"2 min","Romance",2,"Joyce e Eugênio","Uma trégua no casamento de Joyce"],
[3,114,6,"2 min","Cotidiano",1,"Zeca · Belém","A chegada de Zeca à capital paraense"],
[5,13,1,"2 min","Cotidiano",2,"Borges · Márcio","Borges sentiu falta de Márcio"],
[5,14,1,"2 min","Cotidiano",2,"Eric · Bebeth","O medo de Eric pela filha"],
[5,16,1,"2 min","Cotidiano",2,"Márcio · Bebeth","Foi Márcio quem achou Bebeth perdida"],
[5,25,2,"2 min","Confronto",3,"Eric e Bebeth","Pai e filha não conseguiam se entender"],
[5,33,2,"30 seg","Cotidiano",1,"Malagueta","O lado de Malagueta que o hotel não conhecia"],
[5,39,2,"51 seg","Cotidiano",2,"Maria Pia · Bebeth","Uma saída com Maria Pia pra curtir um show"],
[5,46,3,"4 min","Drama",4,"Júlio","Júlio acabou topando o plano do assalto"],
[5,47,3,"1 min","Romance",2,"Luíza · Eric","O gesto de Eric que chegou em forma de buquê"],
[5,52,3,"1 min","Cotidiano",2,"Pedrinho Guimarães","Pedrinho abriu as portas do baile"],
[5,66,3,"37 seg","Cotidiano",1,"Bebeth · Cristóvão","Quando Cristóvão entrou na vida de Bebeth"],
[5,86,4,"55 seg","Família",3,"Sandra Helena · Júlio","Júlio recebeu a notícia de que seria pai"],
[5,101,5,"57 seg","Segredo",3,"Sandra Helena","O susto de Sandra Helena acabou sem bebê"],
[5,113,6,"2 min","Cotidiano",2,"Luíza","Luíza pensou em abrir mão das joias"],
[5,115,6,"1 min","Cotidiano",2,"Júlio · Pedrinho","Até Júlio ficou aflito com a saúde de Pedrinho"],
[5,121,6,"3 min","Cotidiano",2,"Eric · Carioca Palace","O destino do hotel nas mãos de Eric"],
[5,126,6,"51 seg","Cotidiano",2,"Agnaldo · Wanderley","Agnaldo reconheceu Wanderley na rua"],
[6,13,2,"22 seg","Drama",4,"Janaína · Jerônimo","Janaína soube do acidente do filho"],
[6,20,2,"1 min","Romance",2,"João e Manu","O beijo dos antigos parceiros de palco"],
[6,21,2,"1 min","Cotidiano",2,"João · Manu","A promessa de João depois de tanta saudade"],
[6,28,2,"1 min","Cotidiano",1,"João · Janaína · Jerônimo","João de volta com a mãe e o irmão"],
[6,31,2,"3 min","Confronto",3,"João · Jerônimo","João resolveu cobrar o irmão"],
[6,36,3,"1 min","Cotidiano",2,"Jerônimo · Manuzita · João","Jerônimo deu de cara com os dois juntos"],
[6,37,3,"2 min","Cotidiano",1,"Manuzita","Manu chegou pronta pra disputar o papel"],
[6,38,3,"1 min","Família",3,"Manuzita","Aquela vergonha que só a mãe da gente faz passar"],
[6,42,3,"2 min","Confronto",3,"Manuzita e Lidiane","Quando Manu perdeu a paciência com Lidiane"],
[6,43,3,"1 min","Romance",2,"Herculano e Janaína","O beijo de Janaína e Herculano"],
[6,49,3,"2 min","Cotidiano",1,"Jerônimo","Jerônimo foi pedir um favor à pessoa errada"],
[6,67,4,"4 min","Romance",2,"Herculano · Janaína","Herculano falou de amor pra Janaína"],
[7,3,1,"3 min","Cotidiano",2,"Morena · Beto","O que tanto incomodava Morena em Beto?"],
[7,14,1,"1 min","Confronto",3,"Morena · Vanúbia","Vanúbia e Morena armaram o barraco"],
[7,15,1,"45 seg","Confronto",3,"Sheila · Morena","Até Sheila deu uma bronca em Morena"],
[7,16,1,"2 min","Romance",2,"Haroldo · Lívia","Lívia chamou a atenção de Haroldo"],
[7,21,3,"28 seg","Confronto",3,"Érica · Théo","Érica não ia dar o braço a torcer pelo telefone"],
[7,39,4,"1 min","Cotidiano",2,"Wanda · Julinha","Julinha entrou na mira de Wanda"],
[7,41,4,"1 min","Cotidiano",1,"Yolanda · Leonor","Yolanda apareceu na festa de Leonor"],
[7,43,4,"33 seg","Confronto",3,"Yolanda · Amanda","A alfinetada de Yolanda em Amanda"],
[7,55,4,"36 seg","Confronto",3,"Lívia · Wanda · Europa","Wanda recebeu ordens de viajar pra Europa"],
[7,66,5,"1 min","Cotidiano",2,"Élcio · Théo","Élcio jurou que Théo ia pagar"],
[7,67,5,"1 min","Confronto",3,"Áurea · Morena","Áurea já rejeitava Morena sem nem conhecer"],
[7,69,5,"54 seg","Confronto",3,"Érica","As flores de Érica tinham um destino certo"],
[7,71,5,"1 min","Cotidiano",2,"Isaurinha · Leonor","O cheque que Leonor passou pra Isaurinha"],
[7,79,5,"3 min","Romance",2,"Ayla · Zyah","O olhar de Ayla quando viu Zyah"],
[7,85,5,"42 seg","Cotidiano",1,"Rosângela · Madrid","O desembarque de Rosângela na Espanha"],
[7,87,5,"1 min","Segredo",3,"Lívia · Irina","Lívia começou a duvidar de Irina"],
[7,89,5,"2 min","Cotidiano",1,"Esma · Sarila","Esma foi ver Sarila"],
[7,98,6,"1 min","Cotidiano",2,"Morena","A volta de Morena pra casa"],
[7,101,6,"1 min","Cotidiano",1,"Mustafa e Murat","A conversa de negócios de Mustafa e Murat"],
[7,109,6,"3 min","Cotidiano",1,"Helô e Maitê · Stênio","O que Helô e Maitê tinham a dizer sobre Stênio?"],
[8,0,1,"6 min","Cotidiano",1,"Maria da Paz · Dulce","Maria da Paz e Dulce juntas na cozinha"],
[8,2,1,"1 min","Cotidiano",2,"Miroel","Miroel não ia deixar aquilo barato"],
[8,7,1,"4 min","Drama",4,"Amadeu · Maria da Paz","Amadeu segurou Maria da Paz a tempo"],
[8,20,2,"4 min","Drama",4,"Ticiana · Maria","Maria em perigo nas mãos de Ticiana"],
[8,23,2,"1 min","Cotidiano",1,"Evelina · Maria","Até o padre entrou no plano de fuga"],
[8,29,2,"1 min","Cotidiano",2,"Vicente · Fabiana · Matheus","Fabiana foi parar na casa dos Matheus"],
[8,32,2,"2 min","Cotidiano",1,"Maria da Paz · São Paulo","A boleira chegou à cidade grande"],
[8,35,3,"3 min","Cotidiano",1,"Maria · Marlene","A chegada de Maria à casa de Marlene"],
[8,37,3,"2 min","Cotidiano",2,"Evelina · Fabiana","Onde foi parar Fabiana?"],
[8,41,3,"55 seg","Cotidiano",2,"Beatriz · Virgínia","Virgínia estava sozinha quando Beatriz apareceu"],
[8,54,4,"1 min","Família",3,"Gladys · Maria","Gladys deu a notícia do bebê pra Maria"],
[8,65,6,"3 min","Cotidiano",1,"Marlene · Maria · São Paulo","O conselho de Marlene pra Maria não ir embora"],
[8,67,6,"2 min","Cotidiano",1,"Eusébio · Maria","O parceiro de Maria na venda dos primeiros bolos"],
[8,70,6,"3 min","Confronto",3,"Agno · Régis","Agno cansou de ver Régis sem trabalhar"],
[9,1,1,"3 min","Drama",4,"Jonas","A explosão que deixou Jonas debaixo da terra"],
[9,6,1,"3 min","Romance",2,"Gael · Clara","O primeiro encanto de Gael por Clara"],
[9,7,1,"6 min","Cotidiano",2,"Elizabeth · Henrique","Henrique viajava demais pro gosto de Elizabeth"],
[9,11,1,"1 min","Romance",2,"Renato · Clara","Renato admitiu o que sentia por Clara"],
[9,12,1,"6 min","Romance",2,"Gael · Clara","Gael queria Clara no altar"],
[9,16,2,"3 min","Romance",2,"Clara · Renato","O convite de casamento que Renato não queria receber"],
[9,20,2,"2 min","Cotidiano",2,"Sophia · Clara · Nicácio","Sophia resolveu levar a nora pra mudar o visual"],
[9,26,2,"1 min","Confronto",3,"Clara · Gael","Clara deu uma bronca em Gael"],
[9,41,3,"4 min","Cotidiano",1,"Elizabeth · Renan","Elizabeth disse sim ao convite de Renan"],
[9,49,4,"5 min","Cotidiano",2,"Leandra · Mercedes","Leandra foi atrás de Mercedes"],
[9,61,4,"4 min","Cotidiano",2,"Gael · Estela","Gael tomou partido da irmã"],
[9,74,5,"2 min","Romance",2,"Bruno · Raquel","Bruno chamou Raquel pra sair"],
[9,76,5,"2 min","Romance",2,"Bruno · Raquel","O beijo de Bruno e Raquel"],
[9,78,5,"59 seg","Cotidiano",2,"Estela · Clara · Sophia","O que Estela contou a Clara sobre Sophia"],
[9,79,5,"6 min","Romance",2,"Renan e Elizabeth","O beijo que complicou a vida de Elizabeth"],
[9,82,6,"2 min","Drama",4,"Clara · Gael","Por que Clara não quis denunciar Gael?"],
[9,84,6,"3 min","Confronto",3,"Elizabeth · Renan","Elizabeth cobrou Renan pelo beijo"],
[9,86,6,"5 min","Drama",4,"Clara · Nicácio","Foi com Nicácio que Clara falou da violência"],
[9,88,6,"2 min","Cotidiano",2,"Samuel · Suzy","Samuel queria jantar com Suzy"],
[9,94,6,"2 min","Cotidiano",2,"Lorena · Vinicius · Gael","O aviso de Lorena sobre Gael"],
[10,3,1,"7 min","Confronto",3,"José Leôncio · Generosa","Por Generosa, José Leôncio encarou o pai"],
[10,4,1,"5 min","Cotidiano",1,"José Leôncio · Pantanal","A comitiva de José Leôncio chegou ao destino"],
[10,5,1,"3 min","Cotidiano",2,"Joventino · Pantanal","Joventino escolheu onde criar raízes"],
[10,24,3,"2 min","Cotidiano",1,"Eugênio · Gil · Maria","Gil e Maria ganharam um aliado"],
[10,25,3,"51 seg","Cotidiano",2,"José Leôncio","O dia em que José Leôncio saiu atrás de Joventino"],
[10,35,3,"7 min","Confronto",3,"Gil","Gil criou coragem pra encarar a onça"],
[10,36,4,"3 min","Drama",4,"Maria · Gil","Gil escapou graças a Maria"],
[10,44,4,"3 min","Cotidiano",2,"Madeleine · José Leôncio","Madeleine reparou no peão no restaurante"],
[10,47,4,"1 min","Confronto",3,"José Leôncio · Gustavo","José Leôncio não recuou diante de Gustavo"],
[10,49,5,"3 min","Cotidiano",2,"Gil · Maria","O que Gil contou sobre o ataque da onça"],
[10,50,5,"8 min","Romance",2,"José Leôncio e Madeleine","O beijo que uniu dois mundos diferentes"],
[10,52,5,"3 min","Cotidiano",2,"Madeleine · José Leôncio","Madeleine quis ficar até de manhã"],
[10,55,5,"4 min","Cotidiano",2,"Madeleine","O que os pais iam dizer sobre o peão?"],
[10,56,5,"4 min","Cotidiano",2,"Gil · Maria","Gil sentiu a distância de Maria"],
[10,57,5,"4 min","Cotidiano",2,"José Leôncio · Madeleine","José Leôncio acompanhou Madeleine até em casa"],
[10,59,5,"5 min","Romance",2,"José Leôncio · Madeleine","O peão queria se casar com Madeleine"],
[10,60,6,"8 min","Cotidiano",2,"Madeleine · Mariana","O sim da filha tirou Mariana do sério"],
[10,65,6,"1 min","Romance",2,"Irma e Madeleine","As irmãs finalmente deram uma trégua"],
[10,66,6,"2 min","Cotidiano",2,"Maria · Gil","Maria quis diminuir a distância entre os dois"],
[10,72,6,"9 min","Cotidiano",1,"Madeleine · Pantanal","Madeleine pisou no mundo de José Leôncio"],
[12,0,1,"1 min","Cotidiano",1,"Paloma","Paloma já se imaginava à frente da bateria"],
[12,4,1,"58 seg","Romance",2,"Luan e Alice","O beijo de Alice e Luan"],
[12,8,1,"49 seg","Cotidiano",2,"Paloma · Ramon","Paloma voltou no tempo pensando em Ramon"],
[12,10,1,"1 min","Confronto",3,"Ramon e Alice","Nem por telefone Ramon e Alice se entenderam"],
[12,18,1,"52 seg","Cotidiano",2,"Paloma · Alberto","Paloma quis se desculpar pelo que houve com Alberto"],
[12,30,3,"2 min","Cotidiano",2,"Ramon · Paloma","O medo de Ramon pela saúde de Paloma"],
[12,39,3,"1 min","Humor",1,"Diogo · Nana","Nana deixou Diogo sem saída"],
[12,46,3,"2 min","Romance",2,"Ramon · Alice","Ramon buscou uma trégua com Alice"],
[12,48,3,"2 min","Cotidiano",1,"Paloma · Búzios","Paloma desembarcou no litoral"],
[12,54,4,"1 min","Cotidiano",1,"Silvana e Marcos","Silvana e Marcos ficaram mais próximos"],
[12,73,5,"1 min","Cotidiano",2,"Nana · Prado Monteiro","Nana quis sair da editora"],
[12,79,5,"2 min","Humor",1,"Paloma","Paloma sem conseguir entrar na própria casa"],
[12,85,5,"4 min","Drama",4,"Paloma · Marcos","Como contar a Marcos que o tempo estava acabando?"],
[12,86,5,"34 seg","Segredo",3,"Alice · Paloma","Alice achou o resultado do exame da mãe"],
[12,87,5,"1 min","Romance",2,"Marcos e Paloma","O beijo de Paloma e Marcos"],
[12,92,5,"2 min","Traição",3,"Diogo e Gisele","O encontro que Diogo e Gisele queriam esconder"],
[12,95,6,"1 min","Cotidiano",2,"Paloma · Marcos","Olha quem estava ao lado de Paloma quando ela acordou"],
[12,105,6,"3 min","Romance",2,"Ramon · Paloma","Ramon sonhou com Paloma no altar"],
[12,111,6,"3 min","Drama",4,"Paloma","Todo aquele sofrimento por um exame que nem era dela"],
[13,10,1,"4 min","Romance",2,"Beto · Luzia","A voz de Luzia encantou Beto"],
[13,14,1,"3 min","Romance",2,"Beto e Luzia","Quando Beto e Luzia se beijaram"],
[13,15,1,"3 min","Romance",2,"Beto · Luzia","Beto queria levar Luzia ao altar"],
[13,26,2,"1 min","Família",3,"Remy · Karola · Beto","A ideia de Remy pra prender Beto"],
[13,27,2,"1 min","Cotidiano",1,"Luzia · Januária","Luzia recorreu a Januária"],
[13,36,2,"2 min","Cotidiano",2,"Beto · Edilei · Luzia","Quem Beto encontrou na casa de Luzia?"],
[13,40,3,"52 seg","Cotidiano",1,"Beto · Clóvis · Salvador","Clóvis cruzou o caminho de Beto na volta à Bahia"],
[13,44,3,"22 seg","Confronto",3,"Januária · Karola","Januária não quis papo com Karola"],
[13,47,3,"2 min","Família",3,"Beto · Luzia","Beto queria saber se Luzia esperava um bebê"],
[13,52,4,"2 min","Romance",2,"Roberval · Cacau","Roberval quis namorar Cacau"],
[13,53,4,"2 min","Romance",2,"Edgar e Cacau","O beijo de Cacau e Edgar"],
[13,64,5,"2 min","Drama",4,"Luzia · Edilei","Luzia ficou sem chão quando Edilei morreu"],
[13,73,5,"5 min","Cotidiano",2,"Luzia · Karola","Foi Karola quem convenceu Luzia a escapar"],
[13,74,5,"1 min","Confronto",3,"Cacau · Roberval","Cacau disse não a Roberval"],
[13,83,6,"4 min","Traição",3,"Karola · Luzia","Karola não contou a verdade pra Luzia"],
[13,87,6,"1 min","Família",3,"Laureta e Karola · Luzia","O bebê de Luzia virou assunto entre Laureta e Karola"],
[13,93,6,"3 min","Traição",3,"Roberval · Edgar · Cacau","Roberval viu os dois se beijando"],
[13,95,6,"1 min","Cotidiano",1,"Cacau","Um papo entre Cacau e o sobrinho"],
[13,97,6,"2 min","Cotidiano",1,"Groa · Luzia","Groa levou Luzia pro bar dele"],
[13,98,6,"1 min","Cotidiano",2,"Karola · Laureta","Karola foi atrás de Laureta"],
[14,4,1,"4 min","Drama",4,"Priscila · Isabel","Priscila queria entender como perdeu o pai"],
[14,6,1,"1 min","Cotidiano",1,"Flávio · Cris","O sonho de Flávio era ver Cris no altar"],
[14,10,2,"2 min","Cotidiano",2,"Margot · Alain · Cris","Margot abriu a casa pro casal"],
[14,11,2,"5 min","Cotidiano",2,"Vicente · Alain · Isabel","Vicente pediu uma segunda chance pra Isabel"],
[14,18,3,"2 min","Cotidiano",1,"Isabel · Cris · Alain","Isabel precisava de Cris pra chegar até Alain"],
[14,27,4,"1 min","Confronto",3,"Alain e Cris · Isabel","O nome que fez Alain e Cris brigarem"],
[14,28,4,"6 min","Traição",3,"Alain · Isabel","A traição que Alain não esqueceu"],
[14,29,4,"1 min","Confronto",3,"Lenita · Isabel","Lenita não deixou a atitude de Isabel passar"],
[14,30,4,"2 min","Drama",4,"Cris · Júlia","O acidente de Cris na antiga casa de Júlia"],
[14,36,5,"3 min","Cotidiano",2,"Margot · Vicente","Margot só queria um sinal de Vicente"],
[14,39,5,"4 min","Drama",4,"Américo · Ana · Cris","Américo intimidou Ana na busca por Cris"],
[14,41,5,"3 min","Cotidiano",2,"Pat · Alain","Pat quis mostrar a Alain que tinha talento"],
[14,51,6,"2 min","Cotidiano",2,"Cris · Júlia Castelo","A porta que levou Cris ao mundo de Júlia"],
[14,58,6,"55 seg","Cotidiano",2,"Ana · Cris","Ana não conseguia notícias de Cris"],
[15,3,2,"2 min","Segredo",3,"Felipe · Lívia","A fuga de Lívia e Felipe"],
[15,4,3,"1 min","Romance",2,"Felipe e Lívia","O beijo de um amor que atravessou o tempo"],
[15,7,5,"2 min","Segredo",4,"Vitória · Lívia","Vitória soube que era avó de Lívia"],
[15,13,6,"3 min","Cotidiano",2,"Felipe e Lívia","Nem outra vida separou esses dois"],
[16,5,2,"56 seg","Cotidiano",2,"Mateus · Petra","Mateus quis entender a escolha de Petra"],
[16,12,2,"42 seg","Cotidiano",2,"Samuca · Elmo","Elmo ouviu a versão de Samuca"],
[16,17,2,"1 min","Cotidiano",2,"Samuca","O que levou Samuca de volta ao hospital?"],
[16,25,3,"49 seg","Cotidiano",2,"Betina · Samuca","Betina esperava mais de Samuca"],
[16,26,3,"1 min","Confronto",3,"Samuca","Samuca bateu de frente com os militares"],
[16,33,3,"59 seg","Humor",1,"Samuca","Samuca perdeu a hora da reunião"],
[16,36,3,"59 seg","Cotidiano",1,"Betina · Marocas","A visita de Betina ao quarto de Marocas"],
[16,39,3,"1 min","Cotidiano",2,"Emílio","Emílio saiu derrotado do tribunal"],
[16,57,4,"1 min","Cotidiano",2,"Marocas","Os resultados dos exames chegaram pra Marocas"],
[16,73,5,"1 min","Cotidiano",1,"Carmen · Samuca","Carmen apareceu na casa de Samuca"],
[16,74,5,"1 min","Cotidiano",2,"Dom Sabino","A cidade pelos olhos de um homem de outro século"],
[16,83,5,"42 seg","Cotidiano",2,"Marciana · Vera Lúcia","Vera Lúcia voltou pra casa com Marciana"],
[16,85,5,"21 seg","Segredo",3,"Vera Lúcia","A fuga de Vera Lúcia"],
[16,94,6,"2 min","Cotidiano",1,"Samuca · Marocas","Um passeio de Marocas com Samuca"],
[16,99,6,"2 min","Segredo",4,"Dom Sabino","Como explicar a Dom Sabino que já era 2018?"],
[16,106,6,"41 seg","Cotidiano",1,"Carmem","Carmem chegou e percebeu o clima estranho"],
[16,107,6,"1 min","Cotidiano",2,"Marocas · Dom Sabino","Quando Marocas achou o pai"],
[17,1,1,"2 min","Cotidiano",1,"Elisabeta","O mundo era grande demais pra Elisabeta ficar parada"],
[17,12,1,"1 min","Cotidiano",1,"Elisabeta e Darcy","Tudo começou numa alfaiataria"],
[17,13,1,"1 min","Confronto",3,"Darcy e Elisabeta","Darcy e Elisabeta não se entenderam"],
[17,29,1,"1 min","Cotidiano",1,"Elisabeta","A entrada de Elisabeta que chamou atenção no baile"],
[17,31,2,"15 seg","Segredo",3,"Cecília · Rômulo","Cecília passou o baile evitando Rômulo"],
[17,40,2,"26 seg","Cotidiano",2,"Susana · Camilo","Camilo teve de ouvir as queixas de Susana"],
[17,41,2,"1 min","Romance",2,"Jorge · Ema","Jorge tirou Ema pra dançar"],
[17,47,2,"46 seg","Cotidiano",2,"Petúlia · Susana","Petúlia resolveu dar o troco em Susana"],
[17,53,2,"1 min","Cotidiano",1,"Susana · Jane","Jane era a última visita que Susana esperava"],
[17,56,3,"2 min","Confronto",3,"Elisabeta · Darcy","Elisabeta não se intimidou com Darcy"],
[17,58,3,"49 seg","Cotidiano",1,"Elisabeta · Camilo","Elisabeta foi até a casa de Camilo"],
[17,61,3,"2 min","Cotidiano",2,"Rômulo · Cecília","Rômulo queria uma chance com Cecília"],
[17,95,4,"1 min","Romance",2,"Darcy e Elisabeta","Da implicância ao beijo de Darcy e Elisabeta"],
[17,105,5,"1 min","Confronto",3,"Xavier · Ernesto","Ernesto ficou sem receber de Xavier"],
[17,111,5,"2 min","Romance",2,"Rômulo · Cecília","Rômulo quis oficializar o namoro com Cecília"],
[17,115,5,"1 min","Cotidiano",1,"Susana e Petúlia · Sarau","O sarau virou assunto entre Susana e Petúlia"],
[17,131,6,"3 min","Romance",2,"Darcy e Elisabeta","Darcy e Elisabeta repetiram o beijo"],
[18,0,1,"7 min","Drama",4,"Lurdes","Chegou a hora de Lurdes dar à luz"],
[18,8,1,"4 min","Drama",4,"Sinésio · Thelma","Thelma na mira de Sinésio"],
[18,10,1,"2 min","Cotidiano",1,"Betina e Magno · Brenda","Brenda virou assunto entre Betina e Magno"],
[18,23,2,"3 min","Cotidiano",1,"Camila","O primeiro contato de Camila com a turma"],
[18,38,3,"2 min","Cotidiano",1,"Magno · Dona Nicete","Quando Dona Nicete cruzou o caminho de Magno"],
[18,47,3,"1 min","Cotidiano",1,"Vitória · Davi","O começo da história de Vitória e Davi"],
[18,62,4,"2 min","Cotidiano",1,"Lurdes · Raul","O dia em que Lurdes e Raul se conheceram"],
[18,67,4,"1 min","Cotidiano",2,"Thelma · Danilo","Thelma fez de tudo pra ver o filho sorrir"],
[18,69,4,"52 seg","Cotidiano",2,"Magno · Betina","Por que Magno estava tão aflito por Betina?"],
[18,73,4,"57 seg","Confronto",3,"Lurdes · Magno","Até Magno levou bronca da mãe"],
[18,75,4,"1 min","Cotidiano",2,"Lurdes · Betina","Lurdes viu Betina em lágrimas"],
[18,80,5,"4 min","Cotidiano",1,"Vitória · Tiago","Vitória não segurou a emoção ao ver Tiago"],
[18,85,5,"1 min","Drama",4,"Érica · Lídia","Érica cansou de trabalhar pra Lídia"],
[18,88,5,"2 min","Confronto",3,"Danilo · Thelma","Danilo perdeu a paciência com a mãe"],
[18,92,5,"58 seg","Cotidiano",2,"Raul","Essa Érica não esperava de Raul"],
[18,104,6,"1 min","Confronto",3,"Érica e Lídia","Érica e Lídia chegaram ao limite"],
[18,110,6,"53 seg","Cotidiano",1,"Magno · Betina","Betina ganhou um aliado em Magno"],
[18,114,6,"2 min","Confronto",3,"Estela · Raul","Estela jogou charme pra cima de Raul"],
[18,123,6,"2 min","Cotidiano",1,"Tiago","Tiago viu pela primeira vez onde ia morar"],
[18,125,6,"2 min","Segredo",3,"Vitória","Um bebê a caminho pra Vitória"],
[19,10,1,"1 min","Cotidiano",1,"Christian · Lara","Quando Lara entrou na vida de Christian"],
[19,22,2,"1 min","Cotidiano",2,"Ravi","Quanto custava tirar Ravi daquela situação?"],
[19,23,2,"1 min","Confronto",3,"Bárbara · Renato","Bárbara colocou um ponto final no namoro"],
[19,24,2,"5 min","Drama",4,"Christian","A oferta perigosa que fizeram a Christian"],
[19,33,3,"6 min","Cotidiano",2,"Christian · Renato","Christian quis chegar mais perto do irmão"],
[19,36,3,"6 min","Traição",3,"Renato · Elenice","Outra história de Elenice que não se sustentou"],
[19,41,3,"3 min","Drama",4,"Renato","Renato encarou os traficantes"],
[19,45,4,"4 min","Cotidiano",2,"Christian · Renato","Christian voltou ao apartamento do irmão"],
[19,46,4,"4 min","Confronto",3,"Bárbara · Nicole","Bárbara e Nicole bateram boca"],
[19,69,6,"2 min","Romance",2,"Renato · Bárbara","O pedido de casamento que Bárbara recebeu"],
[19,77,6,"2 min","Cotidiano",1,"Rebeca · Tulio","Quem Rebeca encontrou no meio da festa?"],
[19,78,6,"5 min","Confronto",3,"Rebeca e Túlio","O clima azedou entre Rebeca e Túlio"],
[19,82,6,"4 min","Confronto",3,"Renato","A bronca de Renato na esposa"],
[20,3,1,"2 min","Romance",2,"Odilon · Anely","O anel que Odilon ficou de dar a Anely"],
[20,4,1,"5 min","Cotidiano",2,"Ramiro · Aline · João","Ramiro foi atrás de mãe e filho"],
[20,11,1,"48 seg","Romance",2,"Daniel · Aline","Daniel não conseguiu disfarçar o encanto por Aline"],
[20,13,1,"4 min","Família",3,"Daniel · Aline","Daniel falou de Aline pra mãe"],
[20,26,2,"3 min","Romance",2,"Caio · Aline","O beijo de Caio e Aline"],
[20,44,4,"2 min","Cotidiano",2,"Antônio · Aline","O que Antônio queria com Aline?"],
[20,46,4,"2 min","Traição",3,"Lucinda · Odilon","Lucinda pegou Odilon de olho na casa dela"],
[20,56,5,"5 min","Cotidiano",1,"Angelina · Daniel · Aline","Angelina queria que Daniel tirasse Aline da cabeça"],
[20,65,6,"4 min","Cotidiano",1,"Luigi · Nova Primavera","Nova Primavera ganhou um italiano"],
[21,1,1,"3 min","Humor",1,"Lumiar","Lumiar perdeu a hora da reunião"],
[21,2,1,"44 seg","Humor",1,"Sol","A cantada que Sol não achou engraçada"],
[21,10,1,"2 min","Cotidiano",1,"Sol · Jenifer","O telefonema de Sol pra filha"],
[21,15,2,"3 min","Cotidiano",1,"Vitinho · Lui","O conselho de Vitinho pro astro"],
[21,20,2,"2 min","Cotidiano",2,"Ben","Como Ben virou o jogo diante do juiz"],
[21,22,2,"59 seg","Humor",1,"Sol · Lui","Sol entrou no camarim errado"],
[21,24,2,"1 min","Cotidiano",1,"Lumiar","Lumiar apareceu no ritual do pai"],
[21,33,3,"2 min","Confronto",3,"Carlão e Sol","Sol e Carlão se desentenderam"],
[21,40,3,"6 min","Cotidiano",2,"Ben · Lumiar","Ben viu Lumiar na casa dos sogros"],
[21,41,3,"35 seg","Cotidiano",1,"Vitinho · Sol","Vitinho procurou Sol pelo telefone"],
[21,43,3,"1 min","Cotidiano",2,"Dora · Lumiar","Dora só queria mais um tempinho com a filha"],
[21,49,4,"3 min","Confronto",3,"Jenifer e Isabela","Jenifer e Isabela encararam a turma"],
[21,60,5,"2 min","Cotidiano",2,"Carlão","Carlão foi atrás de uma vaga na academia"],
[21,64,5,"2 min","Cotidiano",2,"Fred · Yuri","Fred quis se acertar com Yuri"],
[21,69,5,"2 min","Cotidiano",1,"Theo e Clara · Rafa","Os pais de Rafa falaram sobre o filho"],
[21,74,6,"2 min","Confronto",3,"Theo e Ben","O passado voltou a colocar os amigos em lados opostos"],
[22,8,1,"1 min","Segredo",3,"Josefa","Josefa escapou de casa"],
[22,20,2,"1 min","Cotidiano",1,"Paulinho · Gerluce","Paulinho viu Gerluce de novo"],
[22,22,2,"5 min","Drama",4,"Misael","O ataque que colocou Misael em risco"],
[22,28,3,"1 min","Cotidiano",1,"Ferette · Arminda","Um telefonema entre Ferette e Arminda"],
[22,29,3,"4 min","Cotidiano",2,"Gerluce · Gilmar","O pedido de desculpas a Gilmar virou fofoca"],
[22,31,4,"2 min","Confronto",3,"Gerluce · Rivaldo","A língua de Rivaldo tirou Gerluce do sério"],
[22,36,4,"1 min","Confronto",3,"Ferette · Vicente","Ferette não gostou do serviço da equipe de Vicente"],
[22,44,5,"5 min","Confronto",3,"Arminda · Raul","Raul bateu de frente com a mãe"],
[22,47,5,"2 min","Família",3,"Gerluce","Gerluce achou a mãe sem sentidos"],
[23,12,2,"1 min","Família",3,"Raquel · Rio","Raquel resolveu seguir a filha até o Rio"],
[23,15,2,"5 min","Família",3,"Heleninha","Na volta pra casa Heleninha quis saber do filho"],
[23,17,2,"4 min","Traição",3,"Maria de Fátima · César","Como Fátima tentou manipular César"],
[23,18,2,"3 min","Cotidiano",2,"Maria de Fátima e César · Copacabana Palace","O encontro de César e Fátima no hotel de luxo"],
[23,37,4,"8 min","Cotidiano",1,"Solange e Afonso · Tomorrow","A festa da Tomorrow juntou Solange e Afonso"],
[23,46,5,"3 min","Cotidiano",2,"Afonso · Solange","Afonso quis jantar com Solange"],
[23,48,5,"3 min","Cotidiano",1,"Fátima · César","Fátima chamou César pra festa"],
[23,52,6,"4 min","Cotidiano",2,"Heleninha · Tiago","O que Heleninha contou ao filho sobre a clínica"],
[23,58,6,"5 min","Cotidiano",1,"Lucimar · Jorginho","A lição de casa de Jorginho ganhou reforço"],
[24,8,1,"37 seg","Cotidiano",2,"Débora","Débora voltou a dividir o teto com a amiga"],
[24,10,1,"5 min","Romance",2,"Ari e Brisa","Ari e Brisa no tempo dos beijos"],
[24,13,1,"2 min","Cotidiano",2,"Leonor","Leonor resolveu recomeçar no exterior"],
[24,20,2,"1 min","Confronto",3,"Stênio · Rudá","Stênio não gostou do que Rudá fez"],
[24,30,2,"26 seg","Traição",3,"Stênio · Helô","Stênio percebeu o plano de Helô pra ver o ex"],
[24,31,2,"2 min","Drama",4,"Stênio · Helô","Até onde Stênio iria contra Helô?"],
[24,32,2,"3 min","Segredo",3,"Cidália · Guerra · Chiara","Cidália percebeu que Chiara não sabia a verdade"],
[24,33,2,"3 min","Segredo",4,"Leonor · Guida · Moretti","O noivo da irmã era justamente Moretti"],
[24,39,3,"2 min","Cotidiano",1,"Leonor · Stênio","Leonor recorreu a Stênio"],
[24,41,3,"2 min","Segredo",3,"Helô · Stênio","Dessa vez foi Helô quem descobriu o plano do ex"],
[24,58,4,"4 min","Cotidiano",1,"Ari · Chiara","O primeiro encontro de Ari e Chiara"],
[24,60,5,"4 min","Drama",4,"Stênio · Cidália · Guerra","Stênio foi à empresa atrás de Cidália"],
[24,62,5,"49 seg","Cotidiano",1,"Helô e Creuza","Creuza e Helô juntas outra vez"],
[24,63,5,"2 min","Cotidiano",2,"Creuza · Helô · Stênio","Creuza quis saber do ex de Helô"],
[24,67,5,"25 seg","Cotidiano",2,"Gil · Ari","Gil queria entender o trabalho de Ari"],
[24,71,5,"4 min","Cotidiano",2,"Ari · Guerra","O dia em que Ari ficou diante de Guerra"],
[24,75,5,"2 min","Romance",2,"Ari e Chiara","O beijo que complicou a vida de Ari"],
[24,77,6,"4 min","Cotidiano",1,"Dante · Ari","Ari devia ter ouvido Dante?"],
[24,81,6,"3 min","Confronto",3,"Laisa · Isa","Isa levou um puxão de orelha de Laisa"],
[24,88,6,"3 min","Cotidiano",2,"Guida · Rudá","A pergunta íntima que Guida fez ao filho"],
[25,0,1,"4 min","Romance",2,"Isadora · Davi","Olha o brilho nos olhos de Isadora quando viu Davi"],
[25,2,1,"1 min","Cotidiano",1,"Elisa · Matias","Elisa foi ver o pai"],
[25,5,1,"2 min","Cotidiano",2,"Violeta","Violeta resolveu fazer as malas"],
[25,7,1,"3 min","Confronto",3,"Heloísa e Violeta","O desentendimento entre as irmãs"],
[25,10,1,"2 min","Cotidiano",1,"Elisa · Davi","Quando o mágico entrou na vida de Elisa"],
[25,21,2,"1 min","Cotidiano",2,"Davi · Elisa","As palavras de Elisa chegaram por carta"],
[25,25,3,"1 min","Confronto",3,"Elisa","Matias tirou Elisa do sério"],
[25,30,3,"53 seg","Cotidiano",2,"Matias · Davi","Davi cara a cara com Matias"],
[25,31,3,"43 seg","Traição",3,"Davi · Matias","A história que Davi inventou pra Matias"],
[25,32,3,"3 min","Cotidiano",2,"Afonso","O futuro do engenho tirou o sossego de Afonso"],
[25,33,3,"2 min","Cotidiano",1,"Davi e Elisa","O reencontro do mágico com Elisa"],
[25,34,3,"2 min","Cotidiano",1,"Violeta · Heloísa","Heloísa pôde contar com a irmã"],
[25,35,3,"2 min","Cotidiano",2,"Abílio · Lorenzo","Abílio tomou o partido de Lorenzo"],
[25,59,5,"1 min","Cotidiano",2,"Matias","O recado que chegou por telegrama pra Matias"],
[25,72,6,"3 min","Confronto",3,"Davi · Matias","Davi encarou Matias"],
[25,78,6,"1 min","Cotidiano",1,"Violeta · Augusta","O telefonema de Violeta pra Augusta"],
[26,1,1,"4 min","Cotidiano",1,"Marê e Orlando","O dia em que Orlando conheceu Marê"],
[26,4,1,"3 min","Romance",2,"Marê e Orlando · Estádio","O gol que terminou em beijo"],
[26,6,1,"2 min","Cotidiano",2,"Orlando · Marê","Marê foi com Orlando até o quarto"],
[26,11,1,"3 min","Traição",4,"Leonel · Gilda","Leonel descobriu que Gilda tinha outro"],
[26,12,2,"5 min","Família",3,"Popó · Leonel","Popó queria que a filha fosse atrás de Leonel"],
[26,14,2,"2 min","Cotidiano",1,"Marê","A chegada de Marê ao hospital"],
[26,18,2,"3 min","Cotidiano",2,"Gilda","Gilda ouviu a notícia e ensaiou o choro"],
[26,31,4,"6 min","Drama",4,"Marê","A fuga de Marê com as companheiras de cela"],
[26,35,4,"3 min","Família",3,"Marê","Marê recorreu ao diretor na busca pelo menino"],
[26,39,5,"1 min","Cotidiano",2,"Julio · Marê","Júlio deu sua palavra de que tiraria Marê dali"],
[26,41,5,"3 min","Cotidiano",2,"Érico · Verônica","Érico chamou Verônica pra uma sessão de cinema"],
[26,46,6,"2 min","Cotidiano",2,"Marê · Júlio","A proposta de Júlio mexeu com Marê"],
[26,55,6,"1 min","Cotidiano",2,"Orlando · Brasil","Orlando resolveu voltar ao país"],
[27,0,1,"3 min","Cotidiano",1,"Beatriz","Hora da história com Beatriz no orfanato"],
[27,3,1,"4 min","Drama",4,"Maristela · Zélia","Zélia na mira de Maristela"],
[27,5,1,"5 min","Cotidiano",2,"Clarice","O dia em que Clarice esqueceu o próprio passado"],
[27,9,2,"4 min","Romance",2,"Beto · Beatriz","O olhar de Beto quando viu Beatriz"],
[27,19,3,"2 min","Cotidiano",2,"Bia · Beto","Bia foi atrás de Beto"],
[27,21,3,"3 min","Segredo",3,"Ulisses e Iolanda","O beijo que Ulisses e Iolanda esconderam"],
[27,32,4,"5 min","Cotidiano",1,"Maristela · Juliano · Zélia","Maristela queria Juliano bem longe de Zélia"],
[27,34,5,"4 min","Romance",2,"Beto e Bia","Uma trégua entre Beto e Bia"],
[28,11,2,"4 min","Cotidiano",2,"Samuel · Leo","O jeito de Leo enxergar as coisas surpreendeu Samuel"],
[28,14,2,"4 min","Cotidiano",2,"Filipa · Abel","Abel ouviu as queixas de Filipa"],
[28,16,2,"6 min","Confronto",3,"Marlon · Leo · Jussara","Marlon foi atrás de Leo e sobrou discussão com Jussara"],
[28,20,3,"4 min","Cotidiano",1,"Sofia · Leo","Quando Sofia e Leo se viram pela primeira vez"],
[28,26,4,"3 min","Cotidiano",2,"Leo · Abel · Samuel","Leo precisou dar explicações a pai e filho"],
[28,30,4,"3 min","Cotidiano",1,"Filipa","Filipa já estava planejando a comemoração"],
[28,34,4,"3 min","Cotidiano",1,"Rosa · Abel · Filipa","Rosa não gostou nada da festa e foi falar com Abel"],
[28,35,4,"1 min","Confronto",3,"Alan","Alan encarou o criminoso"],
[28,40,5,"4 min","Confronto",3,"Filipa · Abel","O clima pesou entre Filipa e Abel"],
[28,41,5,"4 min","Cotidiano",2,"Marlon · Alan","Alan mexeu com Marlon"],
[28,42,5,"4 min","Confronto",3,"Jaques · Filipa · Davi","Davi não deixou passar a provocação do tio"],
[28,43,5,"3 min","Humor",1,"Filipa · Davi","A atitude de Davi deixou Filipa sem graça"],
[28,45,5,"1 min","Cotidiano",1,"Bárbara · Marlon · Alan","A academia de Alan abriu com uma força de Bárbara"],
[28,53,6,"7 min","Romance",2,"Davi · Leo","Davi chegou perto de dar um beijo em Leo"],
[29,3,1,"6 min","Cotidiano",2,"Jordão · Zefa","Jordão tentou se acertar com Zefa"],
[29,4,1,"3 min","Confronto",3,"Zefa · Jordão","Foi Zefa quem deu a ordem de libertar Jordão"],
[29,8,2,"3 min","Cotidiano",2,"Manuela · Ariosto · Artur","Manuela quis fazer as pazes entre Ariosto e Artur"],
[29,18,3,"5 min","Cotidiano",2,"Tia Salete · Juquinha","Juquinha fez companhia a Salete no caminho de volta"],
[29,22,4,"7 min","Cotidiano",2,"Quinota · Marcelo Gouveia","Quando Marcelo apareceu no caminho de Quinota"],
[29,23,4,"6 min","Cotidiano",2,"Marcelo Gouveia · Quinota","Quinota foi parar no quarto de Marcelo"],
[29,24,4,"1 min","Traição",3,"Benvinda · Nastácio · Esperança","Benvinda viu o beijo que não devia"],
[29,25,4,"4 min","Segredo",3,"Artur · Quinota","Bastou Artur chegar pro hotel ficar sem Quinota"],
[29,29,5,"4 min","Cotidiano",2,"Artur · Dona Manuela","O medo de Artur pela saúde de Manuela"],
[29,43,6,"3 min","Cotidiano",2,"Quinota · Caridade","Caridade soube do noivado pela própria Quinota"],
[30,0,1,"7 min","Romance",2,"Zé Paulino e Candoca","O beijo de Candoca e Zé Paulino à beira do rio"],
[30,1,1,"5 min","Segredo",3,"Tertulinho","Tertulinho correndo de um marido furioso"],
[30,3,1,"3 min","Drama",4,"Candoca · Tereza","Até a cabra de Tereza precisou de Candoca"],
[30,5,1,"2 min","Drama",4,"Timbó","O aviso de que Timbó podia perder a terra"],
[30,6,1,"2 min","Confronto",3,"Candoca · Sabá Bodó","Candoca não se intimidou com Sabá Bodó"],
[30,9,1,"45 seg","Drama",4,"Zé Paulino · Candoca","Zé Paulino soube da prisão da noiva"],
[30,18,2,"3 min","Cotidiano",2,"Timbó","Timbó encarou o agrimensor pra proteger o que era dele"],
[30,19,2,"1 min","Confronto",3,"Padre Zezo · Quintilha","A bronca que Quintilha levou do padre"],
[30,27,3,"3 min","Cotidiano",2,"Candoca · Tertulinho · Zé Paulino","Quem estava na cama de Zé Paulino?"],
[30,29,3,"2 min","Drama",4,"Tertulinho · Candoca","Tertulinho ignorou o não de Candoca"],
[30,38,4,"2 min","Cotidiano",2,"Lorena · Candoca · Anita · Cira","Lorena comprou a briga de Candoca"],
[30,39,4,"1 min","Drama",4,"Zé Paulino · Tertulinho","Zé Paulino perdeu a paciência com Tertulinho"],
[30,51,6,"2 min","Cotidiano",1,"Xaviera · Canta Pedra","Canta Pedra recebeu Xaviera"],
[30,57,6,"2 min","Drama",4,"Candoca · Xaviera","Candoca deu um ultimato a Xaviera"],
[31,8,1,"3 min","Romance",2,"Rafael · Kyra","Rafael quis levar Kyra ao altar"],
[31,12,1,"2 min","Cotidiano",1,"Kyra e Alexia","Kyra e Alexia se esbarraram antes de viajar"],
[31,13,1,"40 seg","Cotidiano",1,"Gabi · Juan · Luna","Juan ganhou uma aliada pra voltar com Luna"],
[31,15,1,"1 min","Romance",2,"Juan · Luna","A surpresa romântica que Juan preparou pra Luna"],
[31,18,2,"55 seg","Romance",2,"Kyra · Rafael","As palavras de Rafael voltaram à cabeça de Kyra"],
[31,29,2,"3 min","Romance",2,"Alexia · Renzo","Renzo chamou a atenção de Alexia"],
[31,32,2,"1 min","Traição",3,"Alexia · Renzo","Alexia percebeu que tinha sido enganada"],
[31,33,2,"3 min","Família",3,"Juan · Luna","Juan tinha notícias da mãe de Luna"],
[31,37,2,"2 min","Cotidiano",1,"Alexia · Luna","Alexia precisou recorrer a Luna"],
[31,40,3,"1 min","Cotidiano",2,"Juan · Luna","Por que Juan queria Luna de volta no hotel?"],
[31,41,3,"1 min","Drama",4,"Dominique · Vitório","Vitório na mira de Dominique"],
[31,51,3,"57 seg","Drama",4,"Dominique · Renzo · Alexia","A ordem de Dominique que colocou Alexia em perigo"],
[31,56,3,"3 min","Confronto",3,"Renzo · Alexia","Renzo resolveu encarar Alexia"],
[31,57,4,"4 min","Romance",2,"Alexia e Renzo","Quem esperava esse beijo entre Renzo e Alexia?"],
[31,62,4,"4 min","Cotidiano",2,"Tarantino · Bia","Bia chamou a atenção de Tarantino"],
[31,63,4,"4 min","Drama",4,"Renzo","O acidente que Renzo causou ao volante"],
[31,74,5,"41 seg","Drama",4,"Téo · Luna","Téo tentou tranquilizar Luna em pleno resgate"],
[31,82,5,"1 min","Cotidiano",1,"Helena e Úrsula · Téo","Téo virou assunto entre Helena e Úrsula"],
[31,96,5,"34 seg","Cotidiano",2,"Rafael · Agnes · Kyra","Rafael deu sua palavra a Agnes na busca por Kyra"],
[31,100,6,"31 seg","Família",3,"Agnes · Bia","Bia tentou aliviar a dor da mãe"],
[32,2,1,"1 min","Cotidiano",2,"Das Dores","O que Das Dores viu na previsão do tempo?"],
[32,13,2,"1 min","Segredo",3,"Roney · Keyla","Como Roney soube que o neto nasceu no metrô?"],
[32,15,2,"2 min","Família",3,"Roney · Keyla","A visita do avô à maternidade"],
[32,16,2,"57 seg","Família",3,"Keyla","Keyla viu o bebê dentro da incubadora"],
[32,22,2,"3 min","Confronto",3,"Tato · Aldo","Depois de enfrentar Aldo, Tato foi embora"],
[32,24,2,"2 min","Confronto",3,"Keyla","Por que Keyla não queria sair com o bebê?"],
[32,27,3,"55 seg","Cotidiano",2,"Roney · Bóris","Roney abriu o coração pra Bóris"],
[32,29,3,"1 min","Drama",4,"Tato · Keyla","Tato contou a Keyla que ficou sem casa"],
[32,36,3,"1 min","Cotidiano",1,"Ellen · Jota","Ellen deu uma força a Jota na informática"],
[32,43,4,"2 min","Cotidiano",2,"Felipe · Lica · MB","MB viu Felipe consolando Lica e bateu o ciúme"],
[32,44,4,"51 seg","Romance",2,"Juca · Tina · Lica","Juca tentou reconciliar Tina e Lica"],
[32,46,4,"2 min","Cotidiano",1,"Anderson · Tina","O convite de Anderson pra uma volta de moto"],
[32,48,4,"1 min","Cotidiano",2,"Anderson · Tina","Tina foi conhecer uma batalha de rimas com Anderson"],
[32,58,5,"1 min","Cotidiano",1,"Benê · Lica · Clara","Benê queria Clara na lista de convidados"],
[32,62,5,"1 min","Romance",2,"Tato · Keyla","O primeiro beijo de Tato e Keyla"],
[32,63,5,"43 seg","Segredo",3,"Lica · Malu · Edgar","Lica soube do namoro de Malu e Edgar"],
[32,67,6,"2 min","Romance",2,"Keyla · Tato","Keyla queria uma trégua com Tato"],
[32,69,6,"1 min","Cotidiano",2,"Mitsuko · Tina · Anderson","A foto com Anderson que Tina precisou explicar"],
[32,73,6,"1 min","Cotidiano",2,"Clara · Lica","Clara quis contar sua versão pra Lica"],
[32,77,6,"43 seg","Cotidiano",2,"Marta · Malu · Edgar","Marta viu Edgar ao lado de Malu"]]
kinds.push('Trechos do Globoplay')
const archive=archiveRows.map(([s,j,chapter,duration,tag,level,title,hook])=>{
 const [show,url]=collections[s]
 return {id:'gp'+s+'-'+j,show,title,hook,tag,level,chapter,duration,kind:4,url,term:title.replaceAll(' · ',' ')+' capítulo '+chapter+' '+hook}
})
const grouped=collections.map(([show])=>archive.filter(c=>c.show===show))
const mixed=Array.from({length:Math.max(...grouped.map(g=>g.length))},(_,i)=>grouped.map(g=>g[i]).filter(Boolean)).flat()
const previous=catalog.slice()
catalog.length=0
mixed.forEach((v,i)=>{if(previous.length&&i%6===0)catalog.push(previous.shift());catalog.push(v)})
catalog.push(...previous)
const chapterFilter=addFilter('chapter','Capítulo',[1,2,3,4,5,6].map(n=>'Cap. '+n))
const randomOrder=new Map()
function shuffle(){
 const ids=catalog.map(c=>c.id)
 for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 ids.forEach((id,i)=>randomOrder.set(id,i))
}
shuffle()
const feeling=addFilter('level','Intensidade',levels.slice(1))
const evidence=addFilter('signal','Fonte de interesse',kinds)

const weights=[25,20,20,15,10,10]
const criteria=['Curiosidade','Intensidade emocional','Retenção estimada','Popularidade estimada dos personagens','Comentários','Nostalgia']
const memoryGroups=[
 'Por Amor|Tieta|Laços de Família|O Clone|O Cravo e a Rosa|Mulheres Apaixonadas|Chocolate com Pimenta|Celebridade|Da Cor do Pecado|Senhora do Destino|Alma Gêmea|Páginas da Vida|A Favorita|Caminho das Índias|Avenida Brasil|Cheias de Charme',
 'Fina Estampa|Salve Jorge|Amor à Vida|Além do Tempo|A Força do Querer|Pega Pega|O Outro Lado do Paraíso|Malhação: Viva a Diferença|Orgulho e Paixão|O Tempo Não Para|Espelho da Vida|Segundo Sol|Verão 90|Bom Sucesso|A Dona do Pedaço|Amor de Mãe'
].map(s=>new Set(s.split('|')))
const spotlight={
 'Avenida Brasil':/carminha|nina|rita|tufao/,'Amor à Vida':/felix|niko/,'A Favorita':/flora|donatela/,
 'Por Amor':/helena|eduarda/,'Vale Tudo':/odete|fatima|raquel|heleninha/,'Três Graças':/lorena|juquinha/,
 'A Força do Querer':/bibi|ritinha|zeca/,'O Clone':/jade|lucas/,'Cheias de Charme':/chayene|empreguetes/,
 'Senhora do Destino':/nazare|maria do carmo/,'Laços de Família':/camila|helena/,'Mulheres Apaixonadas':/doris|salete|raquel/,
 'Alma Gêmea':/serena|cristina/,'A Dona do Pedaço':/maria da paz/,'Chocolate com Pimenta':/ana francisca/,
 'O Cravo e a Rosa':/catarina|petruchio/,'Salve Jorge':/morena|helo/,'Tieta':/tieta/
}
function evaluateScene(c){
 const t=norm(c.title+' '+c.hook)
 const twist=/segredo|descobr|revel|verdade|engan|menti[ru]|flag[a-z]*|escond|troc[ao]|trai[cud]|amante|quem era|morte que nunca|nao esperava|finalmente entendeu/.test(t)
 const choice=/voce|faria|perdo|culp|abandon|humilh|tra[ií]|vingan|denunci|troc[ao]|engan|direito|razao|mentir|quem mais/.test(t)
 const payoff=/descobr|revel|primeir|ultimo|finalmente|beijo|reencontr|voltou|troc[ao]|rasga|flagra|encontr|verdade|semana|invade|acaba|viu |entendeu/.test(t)
 const conflict=['Confronto','Traição','Vingança'].includes(c.tag)
 const stake=['Segredo','Virada','Drama'].includes(c.tag)
 const loved=spotlight[c.show]?.test(t)
 const legacy=c.show==='Vale Tudo'?(c.id==='c6'?10:4):memoryGroups[0].has(c.show)?10:memoryGroups[1].has(c.show)?8:4
 const parts=[
  Math.min(25,9+2*c.level+(twist?5:0)+(stake?3:conflict?2:0)+(t.includes('?')?3:0)),
  [0,6,11,16,20][c.level],
  Math.min(20,8+2*c.level+(payoff?3:0)+(conflict||twist?2:0)),
  loved?15:c.kind===1||c.kind===0?13:spotlight[c.show]?11:9,
  Math.min(10,4+(conflict?4:stake||c.tag==='Família'?2:1)+(choice?2:0)+(t.includes('?')?1:0)),
  legacy
 ]
 c.parts=parts;c.score=parts.reduce((a,b)=>a+b,0)
}
catalog.forEach(evaluateScene)
const thresholds=[90,80,70,60]
const minimum=addFilter('minimum','Score mínimo',thresholds.map(v=>v+' ou mais'))
function scoreBox(c){
 const color=c.score>=90?'#ffbf72':c.score>=80?'#79dfbc':'#f4a1bb'
 return '<details class="rating" style="--tint:'+color+';--value:'+c.score+'%"><summary><span>Score editorial</span><strong>'+c.score+'<small>/100</small></strong></summary>'+
 c.parts.map((v,i)=>'<div><span>'+criteria[i]+'</span><b>'+v+'/'+weights[i]+'</b></div>').join('')+
 '<p>Estimativa pelo tema, personagens e descrição da cena. A nota não representa uma porcentagem de chance de viralizar.</p></details>'
}

function context(c){
 if(!c.tag)return ''
 let s=scoreBox(c)+'<div style="font-size:14px;color:#ffa4b4;margin-bottom:10px">'+levels[c.level]+' · '+(kinds[c.kind]||'Sugestão editorial')+'</div>'
 if(c.url)s+='<div style="font-size:14px;margin:0 0 12px;color:#e4dce6">Cap. '+c.chapter+' · '+c.duration+' · <a style="text-decoration:underline;color:#ff9aab" target="_blank" rel="noopener" href="'+esc(c.url)+'">Trechos no Globoplay ↗</a></div>'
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
 minimum.value="";minimum.hidden=i===1;chapterFilter.value="";chapterFilter.hidden=feeling.hidden=evidence.hidden=i===1;feeling.value=evidence.value=''
 $('sub').textContent=i===1?'Coleta automática das 20 novelas monitoradas.':i===2?'Suas referências neste navegador.':'Explore '+catalog.length+' momentos de '+new Set(catalog.map(c=>c.show)).size+' novelas e séries.'
 for(const opt of $('show').options)opt.hidden=i===1&&!!opt.value&&!originalShows.includes(opt.value)
 $('tag').hidden=i!==0;$('order').innerHTML=(i===1?'<option value="views">Mais vistos</option><option value="date">Mais recentes</option>':'<option value="score">Maior score</option><option value="priority">Minha prioridade</option><option value="mix">Embaralhar</option><option value="cap">Por capítulo</option>')+'<option value="abc">Nome da novela</option>'
 $('q').value='';$('tag').value='';$('show').value='';render()
}
function toast(s){clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,3200)}
function persist(){localStorage.garimpo=JSON.stringify([...saved]);render(false)}
function dt(s){return new Date(s).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}
function card(c){
 const v=!c.tag, active=saved.has(c.id),idx=catalog.indexOf(c),colors=['#ad3844','#b27643','#76349c','#3c678f','#a93769','#217a74','#685598'][idx%7]
 const link=v?'https://www.youtube.com/watch?v='+c.id:'https://www.tiktok.com/search?q='+encodeURIComponent(c.show+' '+(c.chapter?c.title.replaceAll(' · ',' ')+' capítulo '+c.chapter:c.term))
 const art='<svg class="orn" viewBox="0 0 120 120" fill="none" stroke="white" stroke-width=".7">'+Array.from({length:13},(_,i)=>'<ellipse cx="60" cy="60" rx="'+(16+idx%5*5)+'" ry="56" transform="rotate('+(i*(5+idx%6))+' 60 60)"/>').join('')+'</svg>'
 return '<article><div class="cover '+(v?'video':'')+'" style="--a:'+colors+';--b:#361b31">'+(v?'<img loading="lazy" alt="" src="https://i.ytimg.com/vi/'+c.id+'/hqdefault.jpg"><span>YouTube</span>':art+'<span class="tag">'+esc(c.tag)+'</span><b>'+esc(c.show)+'</b>')+'<button data-save="'+c.id+'" aria-label="'+(active?'Remover dos salvos':'Salvar')+'" class="save '+(active?'saved':'')+'">'+icon('save',active)+'</button></div><div class="content"><h2>'+esc(c.title)+'</h2>'+(v?'<small>'+esc(c.channel)+' • '+new Date(c.date).toLocaleDateString('pt-BR')+'</small><p>'+(c.views!=null?Number(c.views).toLocaleString('pt-BR')+' visualizações':'')+(c.likes!=null?' · '+Number(c.likes).toLocaleString('pt-BR')+' curtidas':'')+'</p><small>Coleta de '+dt(c.collected)+'</small>':context(c)+'<p>“'+esc(c.hook)+'”</p>')+'<div class="actions"><a class="go" target="_blank" rel="noopener" href="'+link+'">'+icon(v?'yt':'search')+(v?'Assistir no YouTube':'Buscar no TikTok')+'</a>'+(v?'':'<button data-copy="'+idx+'" aria-label="Copiar título sugerido">'+icon('copy')+' Título</button>')+'</div></div></article>'
}
function render(reset=true){
 if(reset)limit=12
 const q=norm($('q').value.trim()),show=$('show').value,tag=$('tag').value
 let list=tab===0?catalog:tab===1?(data.items||[]).filter(v=>/^[a-zA-Z0-9_-]{11}$/.test(v.id)):[...catalog,...videos].filter(c=>saved.has(c.id))
 list=list.filter(c=>(!minimum.value||c.score>=thresholds[minimum.value])&&(!chapterFilter.value||c.chapter===Number(chapterFilter.value)+1)&&(feeling.value===''||c.level===Number(feeling.value)+1)&&(evidence.value===''||c.kind===Number(evidence.value))&&(!show||c.show===show)&&(!tag||tag===c.tag)&&norm([c.title,c.show,c.channel,c.hook,c.term].join(' ')).includes(q))
 if(tab===1)list=[...new Map(list.map(c=>[c.id,c])).values()]
 const pref=new Set(catalog.filter(c=>saved.has(c.id)).map(c=>c.tag))
 const sort=$('order').value
 list.sort((a,b)=>sort==='score'?(b.score??-1)-(a.score??-1):sort==='mix'?randomOrder.get(a.id)-randomOrder.get(b.id):sort==='cap'?(a.chapter??999)-(b.chapter??999):sort==='abc'?a.show.localeCompare(b.show):sort==='views'?(+b.views||0)-(+a.views||0):sort==='date'?Date.parse(b.date)-Date.parse(a.date):Number(pref.has(b.tag))-Number(pref.has(a.tag)))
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
for(const k of ['show','tag','order','q','minimum','chapter','signal','level'])$(k).oninput=()=>{if(k==='order'&&$('order').value==='mix')shuffle();render()}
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
info.innerHTML='<summary style="cursor:pointer;color:#ff92a5">Como interpretar os dados</summary><p>O score soma até 100 pontos. Curiosidade e retenção usam pistas de revelação, conflito e desfecho na descrição. A intensidade vem da classificação da cena. A popularidade usa uma seleção editorial de personagens conhecidos e destaques de busca. Comentários consideram dilemas e perguntas. Nostalgia considera a época da novela. Toque na nota para conferir os pontos. Não há dados de retenção do TikTok nessa estimativa. A seleção do Globoplay cobre os capítulos iniciais. A duração indicada é a do trecho no catálogo. Abra a lista e procure pelo capítulo e pelos personagens. Os picos de busca são históricos e vêm de reportagens sobre o Google Trends. Um personagem em destaque pode ter várias cenas sugeridas, sem medição de cada cena. As listas do gshow medem visualizações em períodos próprios. O acervo confirma a cena ou a trama. Intensidade e títulos são escolhas editoriais. Não há classificação geral de audiência.</p>'
$('count').before(info)
const css=document.createElement('style')
css.textContent='.tools label{min-width:240px}.tools select{flex:1;min-width:153px}.tools{gap:8px}details{margin-top:16px;font-size:14px}@media(max-width:650px){.tools label{min-width:100%}.tools select{min-width:0;flex:1 1 43%}.actions{flex-wrap:wrap}.actions .go{min-width:155px}}'
css.textContent+='.rating{margin:0 0 13px;padding:10px 12px;border-radius:10px;background:#151419;font-size:14px}.rating summary,.rating div{display:flex;align-items:center;justify-content:space-between;gap:9px}.rating summary{cursor:pointer;flex-wrap:wrap}.rating summary span:after{content:" ＋";color:var(--tint)}.rating[open] summary span:after{content:" −"}.rating strong{color:var(--tint);font-size:20px;gap:2px;letter-spacing:0}.rating small{font-size:12px}.rating summary:after{content:"";width:100%;height:4px;border-radius:6px;background:linear-gradient(to right,var(--tint) var(--value),#37323a var(--value))}.rating div{margin-top:9px;font-size:13px}.rating p{font-size:12px}.rating summary::-webkit-details-marker{display:none}'
document.head.append(css)
switchTab(0);load()
