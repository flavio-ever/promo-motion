<p align="center"><img src="docs/img/banner.svg" width="100%" alt="promo-motion"></p>

<p align="center"><b>Diga o assunto. Seu agente de IA entrega um vídeo vertical, com roteiro, voz, música, legenda e MP4.</b><br>
Uma skill para Claude Code, Codex e outros agentes. Propaganda, explicação, tutorial, história com dados e minidocumentário para TikTok, Reels e Shorts.</p>

<p align="center"><a href="README.md">English</a> · <b>Português</b></p>

## Veja

| Propaganda com dois personagens | Minidocumentário | Personagens, sem voz |
| :---: | :---: | :---: |
| <img src="docs/img/regar-pt.gif" width="200" alt="Uma planta manda mensagem dizendo que está com sede"> | <img src="docs/img/phone-booth-pt.gif" width="240" alt="Um ovo se transforma em orelhão"> | <img src="docs/img/cast-pt.gif" width="240" alt="Uma mulher anda e muda de roupa para músculos, ossos e raio-x"> |
| **Sua planta mandou mensagem**<br>app fictício, 18 s | **Por que o orelhão tinha forma de ovo?**<br>fatos com fonte, 36 s | **Um esqueleto, qualquer personagem**<br>pessoas e animais, 25 s |
| Ver com som: [português](https://flavio-ever.github.io/promo-motion/skill/examples/regar/projects/01-thirsty-plant/studio/anim/animation.html?lang=pt-br) · [inglês](https://flavio-ever.github.io/promo-motion/skill/examples/regar/projects/01-thirsty-plant/studio/anim/animation.html) | Ver com som: [português](https://flavio-ever.github.io/promo-motion/skill/examples/why-is-it-like-that/projects/01-egg-phone-booth/studio/anim/animation.html?lang=pt-br) · [inglês](https://flavio-ever.github.io/promo-motion/skill/examples/why-is-it-like-that/projects/01-egg-phone-booth/studio/anim/animation.html) | Ver com som: [português](https://flavio-ever.github.io/promo-motion/skill/examples/meet-the-cast/projects/01-one-skeleton/studio/anim/animation.html?lang=pt-br) · [inglês](https://flavio-ever.github.io/promo-motion/skill/examples/meet-the-cast/projects/01-one-skeleton/studio/anim/animation.html) |
| MP4: [português](https://github.com/flavio-ever/promo-motion/releases/latest/download/regar-pt.mp4) · [inglês](https://github.com/flavio-ever/promo-motion/releases/latest/download/regar-en.mp4) | MP4: [português](https://github.com/flavio-ever/promo-motion/releases/latest/download/phone-booth-pt.mp4) · [inglês](https://github.com/flavio-ever/promo-motion/releases/latest/download/phone-booth-en.mp4) | MP4: [português](https://github.com/flavio-ever/promo-motion/releases/latest/download/meet-the-cast-pt.mp4) · [inglês](https://github.com/flavio-ever/promo-motion/releases/latest/download/meet-the-cast-en.mp4) |

Uma IA fez os três com esta skill. Desenho, animação, música e efeitos saem de código, de graça. A voz dos dois primeiros é da ElevenLabs, que é paga e **opcional**: dá para usar a sua gravação, ou só legenda.

## Instalar

Precisa de Node 24+, Python 3 e ffmpeg. Para o Whisper, também do [uv](https://docs.astral.sh/uv/).

```sh
git clone https://github.com/flavio-ever/promo-motion.git
cd promo-motion/skill
npm install && npx playwright install chromium

mkdir -p ~/.claude/skills ~/.codex/skills
ln -s "$PWD" ~/.claude/skills/promo-motion
ln -s "$PWD" ~/.codex/skills/promo-motion
```

<img src="docs/img/icon.svg" width="72" align="right" alt="Ícone da skill">

`npm test` confere a instalação. No app do ChatGPT para computador, a skill aparece com este ícone; o Claude Code mostra só o nome.

## Seu primeiro vídeo

1. **Peça,** do seu jeito:
   ```
   /promo-motion faz um vídeo de 20 segundos sobre a minha padaria
   ```
2. **Responda até três perguntas,** cada uma com uma recomendação. No primeiro vídeo, a IA mostra os estilos e, se houver pessoas, o elenco. Você escolhe, e a sua marca guarda a escolha.
3. **Ela vai até o fim:** roteiro, voz ou legenda, cena, música e uma conferência dos próprios quadros. Quer aprovar o roteiro antes? Peça só o roteiro.
4. **Revise no navegador.** O player abre com a cena e o som. Anote no segundo que incomodou, e a IA corrige só aquilo.
5. **Poste.** O MP4 fica em `finished/`, e os textos para publicar estão no player.

## Usar

No Claude Code, comece com `/promo-motion`. No Codex, cite a skill pelo nome. Escreva no seu idioma: ela responde nele.

| Você quer | Escreva |
| --- | --- |
| Começar uma marca | `/promo-motion cria a marca Padaria Sol em ~/videos/padaria-sol` |
| Usar o código do app como referência | `/promo-motion cria a marca X em ~/videos/x, o código está em ~/dev/x` |
| Ideias | `/promo-motion três temas de vídeo para ~/videos/padaria-sol` |
| Só o roteiro | `/promo-motion roteiro sobre pão que acaba cedo, sem produzir` |
| O vídeo pronto | `/promo-motion faz o vídeo do pão que acaba cedo` |
| Uma cena com pessoas | `/promo-motion no vídeo 1, a padeira entrega o saco para uma criança, e o cachorro quer o pão` |
| Outro visual | `/promo-motion me mostra os estilos e refaz o vídeo 1 em recorte de papel` |
| Outro idioma | `/promo-motion faz a versão em inglês do vídeo 1` |
| O que está em alta | `/promo-motion o que está funcionando em anúncio de padaria no TikTok?` |
| Seguir uma referência | `/promo-motion estuda este video.mp4 e usa a mesma estrutura no meu` |
| Corrigir | `/promo-motion no vídeo 2, aos 5 s, não dá para entender o que é aquilo` |

## Escolha o visual

<p align="center"><img src="docs/img/styles-pt.jpg" width="560" alt="A mesma xícara de café em nove estilos"></p>

A mesma cena em nove estilos. Em cima: limpo, massinha, editorial. No meio: noite, caderno, recorte de papel. Embaixo: pixel, impresso, recife. A cor principal da sua marca continua em todos; a IA recomenda um e você decide.

**Faltou algum? [Mande o seu estilo](CONTRIBUTING.md#send-a-style).** É uma pasta com um arquivo CSS e uma descrição curta.

## Pessoas e animais

![As camadas do corpo, os rostos, os cabelos e os animais](docs/img/people.jpg)

Todo personagem usa o mesmo esqueleto. Assim, a IA escreve o que a pessoa faz, e não onde fica cada cotovelo.

- **Você escolhe** homem, mulher, adolescente ou criança, porte, tom de pele, cabelo, roupa, chapéu e o que vai nas mãos. A IA pode criar um cabelo, uma roupa ou um objeto novo sem mexer no esqueleto.
- **Ela mostra o elenco antes.** No primeiro vídeo com pessoas, a IA propõe duas ou três com a cara do seu público, em uma imagem, e recomenda uma. As escolhidas ficam na pasta da sua marca, e a mesma pessoa volta no próximo vídeo.
- **Movimentos prontos:** andar, correr, pular, agachar, sentar, subir, empurrar, levantar, jogar, tropeçar, cair, dançar e outros.
- **Contato.** O braço contorna o corpo em vez de atravessar, o pé não escorrega e a mão alcança o que segura. Chão, teto, paredes e degraus param o personagem.
- **Camadas:** roupa, corpo, músculos, ossos e raio-x, com uma janela que mostra só uma parte.
- **Animais:** cachorro, filhote, gato, coelho, cavalo, vaca e pássaro.
- **31 expressões** que trocam na hora. No celular, dá para ler melhor do que um rosto que se mexe o tempo todo. Quem fala é a sobrancelha e a boca:

![As expressões, de neutro, sorriso e risada a susto, fúria, tontura e enjoo](docs/img/expressions.jpg)

**As mesmas pessoas nos nove estilos.** O estilo muda o desenho, o elenco continua seu:

![Nia, Bia e Otto em nove estilos: limpo, massinha, editorial, noite, caderno, recorte de papel, pixel, impresso e recife](docs/img/cast-styles.jpg)

<details><summary>Ver como a IA escreve uma cena</summary>

```js
const room = M.world(stage, { floor: 1500 });
const box = room.prop('box', { x: 760 });
room.person({ body: 'woman', skin: 6, hair: 'curls', top: 'shirt' }, [
  { t: 0, x: 150, face: 'smile' },
  { t: 0.3, walk: 590, then: 60 },
  { t: 3, grab: box, face: 'happy' },
]);
```

</details>

É desenho plano com física simplificada: serve para contar uma história, não para ensinar medicina. [Como a IA usa](skill/references/people.md).

## O que ela faz por você

- **Pergunta** só o que muda o vídeo, no máximo três coisas, cada uma com uma recomendação.
- **Recomenda a duração** pelo roteiro. Se você quiser colocar tudo em 15 segundos, ela mostra o que está sobrando e sugere um segundo vídeo.
- **Discorda** uma vez quando o pedido piora o vídeo, explica o motivo e respeita a sua decisão.
- **Cita fontes** para número e pesquisa. O [guia de propaganda](skill/references/marketing.md) diz de onde vem cada regra e o quanto confiar nela.
- **Estuda referências.** Mede cortes, ritmo e fala de um vídeo que você enviar. Aproveita a estrutura, não a imagem nem o som, e não baixa vídeo de rede social.
- **Olha os quadros.** Uma ferramenta aponta trecho parado, tela vazia, texto coberto e personagem em posição ruim. Outra fotografa os segundos que você quiser e põe as fotos lado a lado: `node tools/sheet.mjs <animation.html> fotos.jpg 0:12:0.5`. A IA abre as imagens e precisa dizer o que é cada coisa.
- **Indica modelos de IA** para roteiro, cena e imagens geradas, com [rankings e termos datados](skill/references/models.md).

## O player de revisão

![Player com a cena, o roteiro, a linha do tempo e a troca de idioma](docs/img/player-pt.jpg)

Todo vídeo vem com ele. Abra `studio/anim/animation.html` no navegador: a cena com som, o roteiro palavra por palavra, as fontes, o narrador, a música, os efeitos e os textos para publicar. Algo estranho? **Anote no segundo exato** e copie as notas para a IA.

<details><summary>Ver a aba de dados e fontes</summary>

![Aba de dados com duração, volume, tema e fontes](docs/img/player-data-pt.jpg)

</details>

## Cada marca é uma pasta sua

A skill não muda de um assunto para outro. O que é seu fica na sua pasta, fora deste repositório. Pastas e comandos têm nome em inglês:

```
padaria-sol/
  brand/       público, dores, o que não pode, cores, fontes, logo, temas
  projects/    01-pao-que-acabou, 02-…
  finished/    os MP4 para postar
  campaign/    licenças de voz, música e imagem
```

Sem o código do produto, ela usa prints, o site ou a loja. Se só houver a sua explicação, ela pergunta como funciona e **ilustra**, sem inventar tela. As pastas em [`skill/examples`](skill/examples) mostram tudo preenchido.

## Arquitetura

O vídeo é **uma página da web que vira filme**. Nenhuma IA de vídeo inventa as imagens: a IA escreve o código da cena, e cada quadro é desenhado a partir dele. Por isso dá para corrigir uma palavra ou um segundo sem refazer o resto.

```mermaid
flowchart TB
  P([Seu pedido]) --> A[Seu agente de IA<br>Claude Code, Codex]
  S[Guias<br>SKILL.md, references] --> A
  M[(Pasta da sua marca<br>cores, público, limites)] --> A
  A --> R[Roteiro] --> E[ElevenLabs<br>ou sua gravação] --> W[Whisper<br>tempo de cada palavra]
  A --> C[Cena<br>HTML, SVG, JavaScript]
  K[Motor<br>celular, conversa, pessoas, legenda] --> C
  Y[Estilos] --> C
  W --> C
  A --> Z[Sintetizador<br>música e efeitos]
  C --> V[Conferência<br>texto cortado, tela vazia,<br>fotos dos quadros] --> H[Chromium<br>fotografa cada quadro] --> F[ffmpeg]
  E --> F
  Z --> F
  F --> O([MP4])
  C --> L([Player de revisão])
  classDef ours fill:#FF5436,stroke:#2B1220,color:#2B1220
  classDef out fill:#FFF3E6,stroke:#2B1220,color:#2B1220
  class S,K,Y,Z,V,L ours
  class A,E,W,H,F,C,R,M,P,O out
```

**O que está em laranja foi feito neste projeto.** O resto é o seu conteúdo ou ferramenta de terceiros.

1. **A voz vem primeiro.** Ela marca o tempo de tudo.
2. **O Whisper escuta a voz** e anota em que instante cada palavra é dita: `"planta" em 0,26 s`.
3. **A cena tem uma função, `seek(t)`.** Ela responde "como está a tela no segundo 7,3?", e o mesmo segundo dá sempre o mesmo desenho.
4. **O Chromium abre a página cinco vezes** e fotografa 30 quadros por segundo de vídeo, cada cópia com uma parte.
5. **O ffmpeg junta** quadros, voz, música e efeitos.

<details><summary>Todas as partes, e as ferramentas de terceiros</summary>

### Feito aqui

| Parte | Onde | O que faz |
| --- | --- | --- |
| **Motor** | [`motor/motor.js`](skill/motor/motor.js) | Celular, conversa, aviso, câmera, dinheiro, linha do tempo e legenda, tudo em função do tempo |
| **Personagens** | [`motor/people/`](skill/motor/people) | Esqueleto, contato, movimentos, roupas, rostos, objetos e animais |
| **Player de revisão** | [`motor/player.js`](skill/motor/player.js) | Cena, roteiro, som e anotações em uma tela |
| **Sintetizador** | [`tools/synth.mjs`](skill/tools/synth.mjs) | Música e efeitos por cálculo, sem gravação |
| **Estilos** | [`styles/`](skill/styles) | Nove visuais para a mesma cena |
| **Gravação e mixagem** | [`tools/`](skill/tools) `render`, `mix`, `make` | Comandam o Chromium e o ffmpeg, e abaixam a música quando alguém fala |
| **Conferência** | `check`, `look`, `length` | Acham texto cortado, tela vazia e roteiro longo demais |
| **Fotos dos quadros** | [`tools/sheet.mjs`](skill/tools/sheet.mjs) | Uma imagem com os segundos exatos que você pedir, para a IA ver o vídeo antes de você |
| **Alinhamento das palavras** | [`tools/voice/align.py`](skill/tools/voice/align.py) | Compara o que o Whisper ouviu com o seu roteiro, para a legenda ter as suas palavras exatas |
| **Guias** | [`SKILL.md`](skill/SKILL.md), [`references/`](skill/references) | O que a IA lê para escrever, dirigir, perguntar e revisar |

### Feito por outros

| Ferramenta | Quem faz | Papel aqui | Custo |
| --- | --- | --- | --- |
| **[Whisper](https://github.com/openai/whisper)** | OpenAI, código aberto. Roda pelo [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | **Escuta** a fala e dá o tempo de cada palavra. Não cria voz | Grátis, no seu computador: o áudio não é enviado para lugar nenhum |
| **[ElevenLabs](https://elevenlabs.io)** | ElevenLabs | **Fala** o roteiro; também faz música e efeitos | Paga e opcional |
| **[Playwright](https://playwright.dev) e Chromium** | Microsoft e projeto Chromium | Abrem a página e fotografam os quadros, usando a placa de vídeo | Grátis |
| **[ffmpeg](https://ffmpeg.org)** | Projeto FFmpeg | Monta o MP4 e nivela o som | Grátis |
| **[Blender](https://www.blender.org)** | Blender Foundation | Imagens de um mascote 3D, só quando a marca tem um | Grátis |

</details>

Sem React e sem Three.js; se uma cena precisar de 3D, dá para incluir. Um vídeo de 38 segundos foi gravado em cerca de 20, com uma RTX 2080 SUPER. Sem placa de vídeo também funciona, mais devagar (`RENDER_GL=cpu`).

<details><summary>Ver as peças prontas do motor</summary>

![Aviso no celular, conversa, notas de dinheiro, foto com crédito, número com fonte, linha do tempo, cartão e teclado](docs/img/parts.jpg)

</details>

<details><summary>Conectar a ElevenLabs (opcional)</summary>

1. Crie a chave em [elevenlabs.io](https://elevenlabs.io/app/developers/api-keys).
2. Guarde no seu computador. O comando pede a chave sem mostrar na tela:
   ```sh
   mkdir -p ~/.config/promo-motion && printf "Chave: " && read -rs K && (umask 077; echo "ELEVENLABS_API_KEY=$K" > ~/.config/promo-motion/elevenlabs.env); unset K
   ```
3. Teste sem gastar créditos: `python3 tools/voice/sound.py --plan`.

Em propaganda, o plano precisa estar **pago no dia em que o áudio é gerado**: o grátis não tem licença comercial. Não cole a chave na conversa com a IA. [Guia completo de voz](skill/references/voice.md).

</details>

<details><summary>Na mão, sem IA</summary>

```sh
node tools/brand.mjs ~/videos/padaria-sol "Padaria Sol"
node tools/new.mjs ~/videos/padaria-sol "Pão que acabou" --style paper
node tools/length.mjs ~/videos/padaria-sol/projects/01-pao-que-acabou/script.txt
node tools/make.mjs ~/videos/padaria-sol/projects/01-pao-que-acabou --finished
```

Entre os dois últimos vêm a voz e a cena: [passo a passo do motor](skill/references/motor.md).

</details>

## Limites

- Só vertical, 1080x1920.
- Os personagens são desenhos planos, em 2D. Eles viram e se mexem com profundidade, mas não há câmera 3D em volta deles.
- A IA não ouve o áudio. Ela mede volume e tempo; quem aprova o som é você.

## Contribuir

Um estilo, um cabelo, um movimento, um animal, uma correção: o [guia](CONTRIBUTING.md) mostra como. Pode escrever em português. [Mandar um estilo](https://github.com/flavio-ever/promo-motion/issues/new?template=style.yml) · [Pedir um personagem](https://github.com/flavio-ever/promo-motion/issues/new?template=character.yml) · [Abrir um bug](https://github.com/flavio-ever/promo-motion/issues/new?template=bug.yml) · [Dar uma ideia](https://github.com/flavio-ever/promo-motion/issues/new?template=idea.yml)

## Licença

[PolyForm Perimeter 1.0.0](LICENSE.md). Em resumo, e o texto da licença é que vale:

| Pode | Não pode |
| --- | --- |
| Usar, estudar, mudar e compartilhar | Vender a skill ou o motor |
| Fazer vídeos para o seu negócio e para clientes, inclusive cobrando | Oferecer produto ou serviço que concorra com ela, mesmo de graça |

O código é aberto para ler e contribuir, mas não é "open source" na definição da OSI, por causa dessa restrição. Os vídeos que você faz são seus. As fontes dos exemplos e dos estilos seguem a SIL OFL 1.1. As vozes dos exemplos foram geradas na ElevenLabs, com plano pago, para estes vídeos: pode ouvir, gravar e compartilhar os exemplos, mas não retire a voz para usar em outro trabalho, clonar ou treinar IA.
