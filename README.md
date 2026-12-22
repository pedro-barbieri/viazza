# Viazza

Planejador de viagens em família, com visual de app de iPhone. Funciona offline, instala na tela inicial e sincroniza entre os celulares da família por uma planilha Google.

**O que tem:** várias viagens · contagem regressiva e "Agora" ao vivo · plano dia a dia (voos, hospedagem, carro, passeios, refeições, notas) com guia do dia · listas de malas e documentos · gastos em várias moedas com orçamento · comparador de cartões e contas (IOF, spread, cashback) · informações úteis · exportar e importar viagens.

## 1. Publicar o app (GitHub Pages)
1. Neste repositório: **Settings › Pages › Build and deployment › Source: Deploy from a branch**, branch `main`, pasta `/ (root)`. Salve.
2. Em 1 ou 2 minutos o endereço aparece no topo da página (algo como `https://SEU-USUARIO.github.io/viazza/`).
3. No iPhone, abra o endereço no **Safari › Compartilhar › Adicionar à Tela de Início**.

## 2. Ligar a sincronização (Google Sheets)
1. Crie uma planilha no Google Sheets chamada "Viazza dados".
2. **Extensões › Apps Script**, apague o conteúdo e cole o arquivo [`apps-script/Code.gs`](apps-script/Code.gs).
3. **Configurações do projeto › Propriedades do script › Adicionar**: nome `VIAZZA_TOKEN`, valor = uma chave longa só da família.
4. **Implantar › Nova implantação › App da Web** · Executar como: **Eu** · Acesso: **Qualquer pessoa**. Autorize e copie a URL `/exec`.
5. No Viazza: engrenagem › cole a URL e a chave, escreva seu nome › **Salvar e sincronizar**. Repita no celular de quem vai editar junto.

A chave não fica no repositório: cada aparelho guarda a sua. Sem a chave, ninguém lê nem grava.

## 3. Importar uma viagem pronta
Engrenagem › **Importar viagem** › escolha o arquivo `.viazza.json`.

## Privacidade
O repositório é público e **não contém dados pessoais**. Reservas, códigos e gastos ficam no aparelho e na sua planilha privada.


## Novidades da versão 2

- **Meu mundo**: globo com pins das viagens feitas e das próximas, histórico por ano, nota e lembranças de cada viagem. O lugar é localizado pelo destino ("Cidade, País") usando o serviço gratuito Open-Meteo.
- **Cenário por destino**: a ilha e o canhoto do passe mudam conforme o tipo de lugar (lagos e montanhas, praia, cidade, neve, deserto, campo). Detecção automática, com escolha manual em Editar viagem.
- **Cores do app**: 6 temas em Ajustes (Marinho, Patagônia, Terracota, Safari, Grafite + coral, Lupino).
- **Pagamentos**: nada vem pré-cadastrado. Cada meio de pagamento é cadastrado com perguntas (modalidade, IOF, spread, cashback ou pontos, tarifa), com um menu de sugestões dos mais usados no Brasil e custos de referência de dez/2026, todos editáveis.
- **Viajantes**, **Reservas** (códigos com toque para copiar), **conversor de moeda** em Gastos, **exportar para o calendário** (.ics com alerta 2 h antes nos horários críticos), **copiar listas** de outra viagem.
- **Sincronização v2**: uma única chamada `sync`, a chave vai no corpo (nunca na URL) e as novidades são buscadas pela hora do servidor. **Se você já tinha instalado o Apps Script, cole o novo `Code.gs` e faça Implantar › Gerenciar implantações › Editar › Nova versão.**
- O globo usa o mapa-múndi `world-atlas` (via jsDelivr) e um trecho do `d3-geo` (licença ISC) incluído em `js/geo.min.js`. Sem internet, aparece um contorno simplificado dos continentes.

## Novidades da versão 3

- **Tema Safari** como padrão, com o ícone verde-oliva na tela inicial.
- **Ilhas em 3D** renderizadas para cada cenário (lagos e montanhas, praia, cidade, neve, deserto, campo). O renderizador está em `tools/render-island.c` e gera as imagens de `img/`.
- **Globo** com oceano, atmosfera, rotas animadas a partir da cidade de origem (Ajustes › Cidade de origem), pins pulsantes e giro com inércia.
- **Importar reserva** (botão + no Plano, ou Agora › Importar reserva): PDF, foto/print ou texto colado. Reconhece voos (número, rota, horários, localizador), hospedagem (check-in, check-out, endereço, código), carro (retirada, devolução, local) e passeios. Tudo passa por uma tela de revisão; itens que já estão no plano vêm desmarcados. PDFs são lidos no aparelho (`js/vendor`, pdf.js, licença Apache 2.0). Fotos usam o Tesseract.js, baixado da internet na primeira leitura.
- **Desfazer** ao apagar, aviso antes de descartar um formulário alterado, **Sincronizar agora**, **backup de tudo**, tela de **boas-vindas** no primeiro uso, **atalhos** na aba Agora.
- O `Code.gs` não mudou desde a versão 2.

## Proteção e manutenção (versão 3.1)

- **Backups na planilha**: no Apps Script, rode uma vez a função `instalarBackups` (veja o topo do `Code.gs`). Todo dia às 3h é feita uma cópia; as últimas 14 ficam em abas ocultas, e aos domingos a planilha inteira é copiada para a pasta "Viazza backups" do Drive. Para voltar no tempo, use `restaurarBackup`.
- **Backups no aparelho**: o app guarda sozinho uma cópia por dia (7 dias) em cada celular. Ajustes › Backups automáticos › escolha a data para restaurar.
- **Autocorreção**: ao abrir, o app confere os dados e repara campos inválidos; se o armazenamento do navegador corromper, recupera do último backup. Erros são contornados e registrados em Ajustes (toque na versão, no rodapé).
- **Testes automáticos**: `bash tests/run_all.sh` roda os testes do leitor de vouchers, do backend (com o `Code.gs` real) e de ponta a ponta (todas as telas em 4 tamanhos, importação de PDF, desfazer, comparador, backup e sincronização entre dois aparelhos). O GitHub Actions roda tudo a cada atualização e uma vez por dia.
- Os testes usam só dados fictícios (`tests/fixtures`).

## Memórias (versão 3.2)

- Álbum de até **30 fotos por viagem** (Mais › Memórias, atalho na aba Agora). **Tirar foto** abre a câmera; **Da galeria** escolhe várias de uma vez.
- As fotos são reduzidas no próprio celular (cerca de 300 KB cada, com miniatura de ~25 KB). A data vem da própria foto (EXIF).
- Legenda, **capa da viagem** (aparece no histórico e no globo), **Relembrar** (apresentação em tela cheia, estilo stories) e o cartão **"Há um ano…"** na tela inicial no aniversário de uma viagem.
- Com a sincronização ligada, as fotos ficam na pasta **"Viazza fotos"** do Google Drive de quem instalou o Apps Script e aparecem para a família. **É preciso reimplantar o `Code.gs` (Gerenciar implantações › Nova versão) e autorizar o acesso ao Drive.**

## Fotos reais, categorias e gráfico (versão 3.3)
- **Foto real do destino na estação da viagem.** O app busca fotos livres no Wikimedia Commons de acordo com o mês e o hemisfério: Bariloche em julho aparece com neve, em dezembro com sol e lagos. Mapas, retratos e fotos verticais são descartados. O autor e a licença aparecem na foto. Para trocar, toque no ícone da câmera ou vá em Ajustes da viagem → Foto da viagem (dá para usar uma das suas Memórias). Sem internet, a ilha 3D aparece no lugar.
- **Globo com os países.** Divisas desenhadas, países visitados pintados em coral, pins com cores quentes (vermelho para os visitados, âmbar para as próximas viagens, rosa para os desejos) e bandeiras dos países visitados.
- **Quero conhecer.** Lista de lugares dos sonhos, que aparecem no globo com um coração.
- **Categorias.** Painel na aba Agora com Voos, Hospedagem, Carro, Transporte, Passeios, Restaurantes, Documentos e Notas, cada um com a sua lista e o botão de adicionar.
- **Adição rápida no Plano.** Escreva "jantar na Cervejaria 20h ARS 30000": o app entende o tipo, o horário e o valor, cria o item e já lança o gasto.
- **Dia tranquilo, cheio ou lotado.** Uma bolinha verde, laranja ou vermelha em cada dia do Plano.
- **Gráfico dos gastos.** Rosca com a proporção de cada categoria.
- **Sugestões de mala** conforme a estação, o tipo de destino e as crianças da viagem.
- **Compartilhar e imprimir o roteiro.** Texto dia a dia para WhatsApp e versão para salvar em PDF.
- Respeita os ajustes do iPhone de reduzir transparência e aumentar contraste.

## Topo com fotos dos lugares e menu novo (versão 3.4)
- **Fotos dos pontos famosos.** O app consulta o Wikidata e pega os monumentos, paisagens e atrações mais conhecidos num raio de 25 km do destino (em Bariloche: Lago Nahuel Huapi, Cerro Catedral, Centro Cívico, Catedral, Llao Llao, Cerro Otto), cada um com a foto oficial. Aeroportos, estações e outras cidades ficam de fora. No inverno, busca as versões com neve desses mesmos lugares.
- **Topo novo.** Foto grande, folha curva com os lugares em círculos (toque para trocar a foto), nome em serifa, etiquetas de estação, dias e viajantes. O crédito da foto aparece no botão de informações.
- **Foto das Memórias em alta.** A capa escolhida das suas fotos agora carrega a versão completa, não a miniatura.
- **Menu:** Agora · Roteiro · + · Carteira · Gastos. O + mostra as ações na ordem certa para antes, durante e depois da viagem. A Carteira junta reservas, como pagar, documentos, viajantes e informações úteis. Malas, Memórias, Viajantes e Ajustes ficam no painel Organizar da aba Agora.
- Pins do globo: vermelho (visitados), âmbar (próximas) e violeta (quero conhecer).

## Versão 4.0: roteiro vivo, carteira, cofre de documentos e gastos rápidos
- **Roteiro:** previsão do tempo em cada dia (até 16 dias antes, com aviso quando é longo prazo) e sugestão do que vestir e levar no dia e em cada passeio.
- **Cartão do item:** tocar num item abre detalhes com código para copiar, mapa, anotações, o que vestir e levar, anexos, Feito, Editar, Duplicar, Lembrete (arquivo de calendário com alarmes) e mudar de dia. Itens que já passaram pedem confirmação de que foram feitos; o próximo compromisso aparece em destaque na aba Agora.
- **Arrastar:** segure um item e arraste para cima ou para baixo para mudar o horário; solte sobre outro dia no topo, ou leve até a borda da tela, para trocar de dia. Sempre com Desfazer.
- **Carteira:** busca por código, voo, hotel ou lugar; filtros; a próxima reserva em destaque; o voucher importado fica anexado ao item (só neste aparelho).
- **Cofre de documentos:** passaportes, RG, seguro e autorizações ficam só neste aparelho, criptografados com AES-256 e uma senha sua; não vão para a planilha, o Drive nem o GitHub. Avisos quando um documento vence antes, durante ou até 6 meses depois da viagem.
- **Gastos:** lançar com valor, moeda e categoria em poucos toques, ou escrevendo uma frase ("táxi 8.000 pesos").
- **Fontes:** Fraunces nos títulos e Manrope no texto.
- **Código:** regras de negócio em `js/regras.js` (testadas em `tests/regras.test.cjs`) e cofre em `js/cofre.js`, separados do arquivo principal.

## Versão 4.1: mapa do roteiro e inteligência da viagem
- **Mapa no Roteiro (Lista | Mapa):** pins numerados na ordem do dia, linha com a sequência, hospedagem como base do dia, distância em linha reta entre os pontos, "Viagem toda" e rota do dia no Google Maps (tempos reais de deslocamento ficam com o Google ou a Apple; o Viazza não inventa tempos). Tocar no pin mostra o item; tocar no item centraliza o pin.
- **Endereço vira ponto no mapa sozinho** (busca do OpenStreetMap/Nominatim, uma consulta por segundo, resultado guardado no item). Dá para corrigir ou marcar tocando no mapa, ou buscando um endereço.
- **Mapa próprio e leve** (`js/mapa.js`): mapa base do OpenStreetMap (com o crédito exigido), arrastar, pinça, zoom e pins; sem bibliotecas externas.
- **De olho na viagem:** horários que se sobrepõem, pouco tempo depois de um voo, deslocamento longo com pouco tempo, chuva prevista em dia de passeio ao ar livre, reservas pendentes ou sem código, noite sem hospedagem e categoria acima do orçamento. Aparece na aba Agora, no item do roteiro e no cartão do item.
- **Índice de preparação:** pondera passagens, hospedagem e documentos mais que passeios; cada parte pode ser marcada como "não se aplica".

## Versão 4.4: navegação, tela inicial e servidor mais robusto
- **Folhas:** fecham arrastando para baixo, tocando fora, pelo X ou pelo gesto de voltar. O botão Salvar fica fixo no fim. Se houver alteração não salva, o app pergunta antes de descartar.
- **Cartão do item:** "Marcar como realizado" separado das ações (antes parecia o "Feito" de salvar). Mostra quem alterou por último e quando.
- **Ajustes:** "Ajustes do app" (sincronização, tema, backups) e "Ajustes da viagem" (com "Importar arquivo"). A engrenagem só mostra um sinal quando a sincronização tem problema; o rodapé da tela inicial mostra a última sincronização e o que falta enviar.
- **Tela inicial:** título conforme a próxima viagem, passe com atalhos (Roteiro, Carteira, Malas; perto e durante a viagem: Roteiro de hoje, Gastos, Carteira), outras viagens planejadas e um cartão para planejar mais uma.
- **Correções:** o aviso invisível bloqueava toques na parte de baixo da tela; "Quem pagou" do gasto era trocado pelo nome de quem editou; a chave da sincronização fica escondida em Ajustes.
- **Servidor (Code.gs v4):** gravação em lote; o mesmo registro duas vezes no envio fica com a versão mais nova; horário do servidor único na sincronização (o celular não recebe de volta o que acabou de mandar); fotos só da pasta "Viazza fotos" e com a extensão certa; contagem de registros ilegíveis; domingo calculado no fuso de Brasília; 7 backups diários na planilha.
