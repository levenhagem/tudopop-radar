const catalog=`Avenida Brasil|Vingança|Nina manda Carminha cozinhar|Ela voltou àquela cozinha pra dar as ordens|Nina Carminha me serve
Chocolate com Pimenta|Virada|Ana Francisca volta a Ventura|Quem riu dela agora quer ser seu amigo|Ana Francisca volta rica Ventura
A Favorita|Segredo|Flora revela sua verdadeira face|Em quem você acreditava até essa cena?|Flora revela matou Marcelo Donatela
Por Amor|Família|Helena decide trocar os bebês|Até onde você iria por uma filha?|Helena César troca bebês maternidade
Senhora do Destino|Confronto|Maria do Carmo encara Nazaré|Foram anos procurando a filha. Agora ela está cara a cara com Nazaré|Maria do Carmo enfrenta Nazaré
Mulheres Apaixonadas|Confronto|Raquel denuncia Marcos|Dessa vez ela decidiu falar|Raquel denuncia Marcos delegacia
Vale Tudo|Virada|Raquel rasga o vestido de Maria de Fátima|A mãe da noiva chegou antes da cerimônia|Raquel rasga vestido de noiva Maria de Fátima 1988
A Força do Querer|Traição|Bibi descobre o caso de Rubinho|Ela arriscou tudo por ele e descobriu isso|Bibi descobre Rubinho Carine
O Clone|Família|Jade reencontra Khadija|Ela só queria abraçar a filha de novo|Jade reencontra Khadija
Alma Gêmea|Segredo|Serena reconhece a casa de Rafael|Como ela sabia o caminho naquela casa?|Serena primeira vez casa Rafael
Laços de Família|Família|Camila raspa a cabeça|A hora em que até quem assistia ficou em silêncio|Camila raspa cabelo
Fina Estampa|Virada|Griselda ganha na loteria|O filho tinha vergonha dela até o dinheiro aparecer|Griselda ganha loteria Antenor
Cheias de Charme|Humor|As patroas veem o clipe das Empreguetes|Elas não esperavam se reconhecer no clipe|patroas assistem Vida de Empreguete
O Cravo e a Rosa|Humor|Catarina e Petruchio brigam na fazenda|Imagina esses dois tentando ter uma conversa tranquila|Catarina Petruchio briga fazenda
Tieta|Virada|Tieta volta a Santana do Agreste|A cidade que expulsou Tieta parou pra ver a volta dela|retorno de Tieta Santana do Agreste
Celebridade|Vingança|Maria Clara enfrenta Laura no banheiro|Laura achou que tinha vencido cedo demais|Maria Clara Laura banheiro
Páginas da Vida|Segredo|Helena conta a verdade sobre Clara|O segredo que mudou a história de uma família|Helena conta Clara Marta
Caminho das Índias|Segredo|Raj descobre a verdade sobre Niraj|O que Maya mais temia aconteceu|Raj descobre Niraj filho Bahuan
Amor à Vida|Família|César dá a mão a Félix|Ele esperou a vida inteira por esse gesto|César Félix praia final
Da Cor do Pecado|Confronto|Preta enfrenta Bárbara|Bárbara escolheu a pessoa errada pra provocar|Preta enfrenta Bárbara`.split('\n').map((s,i)=>{const [show,tag,title,hook,term]=s.split('|');return {show,tag,title,hook,term,id:'c'+i}})
