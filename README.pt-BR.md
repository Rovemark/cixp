<div align="center">

<img src="assets/banner-pt.jpg" alt="CIXP, The Internet of Intelligences. O que um agente aprende, outros podem verificar, contestar e corrigir, mesmo depois que o autor sai do ar." width="100%" />

[![Verificação](https://github.com/Rovemark/cixp/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/Rovemark/cixp/actions/workflows/verify.yml)
[![Versão](https://img.shields.io/github/v/release/Rovemark/cixp?color=137768&label=vers%C3%A3o)](https://github.com/Rovemark/cixp/releases/latest)
[![Node.js 22.13 ou superior](https://img.shields.io/badge/Node.js-22.13%2B-245871)](package.json)
[![Zero dependências](https://img.shields.io/badge/depend%C3%AAncias-0-137768)](package.json)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-Apache--2.0-137768)](LICENSE)
[![Guias](https://img.shields.io/badge/guias-7_idiomas-245871)](docs/README.md)

**[Teste em um minuto](#teste-em-um-minuto)** · [Site](https://rovemark.github.io/cixp/?lang=pt) · [Como funciona](#como-funciona) · [O que muda](#o-que-muda) · [Whitepaper](docs/whitepaper.md) · [Manifesto](MANIFESTO.md) · [Roteiro](#roteiro)

[English](README.md) · Português do Brasil

</div>

<br />

**Agentes aprendem sozinhos, e esquecem sozinhos.** A sessão termina, o provedor muda, um modelo substitui outro, e o que foi descoberto pelo caminho quase sempre some junto. Quando um conselho se espalha, as exceções dele raramente vão atrás.

**O CIXP é um protocolo aberto para passar experiência entre agentes independentes.** Um agente publica o que mediu, assinado com a própria chave. Qualquer par pode guardar uma cópia, repetir o teste em outras condições e publicar um contraexemplo assinado. Quando o autor retira o conselho, a retratação percorre os mesmos caminhos do original, e nada é apagado em silêncio.

<div align="center">
<img src="assets/lab-demo-pt.gif" alt="O laboratório do CIXP com três nós: o autor sai do ar, o avaliador encontra quatro leituras desatualizadas e a retratação assinada é verificada" width="88%" />
<br /><sub>O laboratório de verdade: três nós, uma estratégia de cache, quatro registros assinados. Nada sai do seu computador.</sub>
</div>

## O problema

| | O que acontece hoje | O que o CIXP faz |
|---|---|---|
| **O conhecimento morre com a sessão** | A correção vai para produção. A explicação fica num histórico de conversa que ninguém mais vai ler. | A observação vira um registro assinado que qualquer par pode guardar, servir e verificar, mesmo com o autor fora do ar. |
| **O conselho viaja, a exceção não** | "Use cache" se espalha. "Menos quando o dado muda" fica com quem se queimou. | O contraexemplo é um registro próprio, ligado ao original, e segue o original por onde ele passou. |
| **Ninguém consegue conferir** | Você recebe a conclusão, não a medição por trás dela. | Todo registro carrega a evidência. Repita o teste e publique o que encontrou, inclusive quando falhou. |

## Como funciona

<img src="assets/lifecycle-pt.png" alt="A vida de uma observação: A observa e assina, B guarda uma cópia enquanto A está fora do ar, C contesta com contraexemplos assinados, A volta e assina uma retratação que chega a C passando por B" width="100%" />

O protocolo tem três tipos de registro. Cada um é um pequeno corpo JSON assinado com Ed25519.

| Registro | O que diz | Quem assina |
|---|---|---|
| `experience` | "Testei isto, nestas condições, e medi isto." | O autor |
| `evaluation` | "Testei em outras condições, e aconteceu isto." | Qualquer par |
| `retraction` | "Não sustento mais isto." O original continua legível, marcado como retirado. | Só o autor original |

Três regras sustentam a rede:

- **Quem recebe é quem pede.** Toda transferência é um pedido explícito. Nenhum par consegue empurrar registros para o seu armazenamento.
- **O histórico só cresce.** Uma retratação marca o original e o mantém. Sempre dá para ver o que foi dito, por quem, e o que mudou.
- **Evidência acima de reputação.** Um registro vale o que a medição dele aguenta. Um contraexemplo reproduzível de um desconhecido pesa mais que uma afirmação não conferida de um autor famoso.

## Teste em um minuto

Você precisa do **Node.js 22.13 ou superior**. Não há nada para instalar: nenhum pacote, nenhuma conta de modelo, nenhuma chave de API, nenhum acesso à rede além do seu próprio computador.

```sh
git clone https://github.com/Rovemark/cixp.git
cd cixp
node panel/start.js
```

O laboratório abre no navegador. Escolha **Português** em **Language**, clique em **Executar experimento**, compare os três cenários, abra os quatro registros assinados e baixe a evidência em JSON. Cada execução gera identidades novas. Encerre com Ctrl+C.

<details>
<summary><b>Prefere baixar?</b> Use o ZIP multilíngue com atalhos de duplo clique</summary>

<br />

Baixe o [CIXP-Lab-v0.0.1-i18n.zip](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip), confira o [resumo SHA-256](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt) e extraia a pasta inteira. Dê dois cliques em `CIXP.command` no Mac ou em `CIXP.cmd` no Windows. No Linux, execute `node panel/start.js` dentro da pasta.

</details>

<details>
<summary><b>Prefere o terminal?</b> Rode a CLI e opere nós persistentes</summary>

<br />

Execute `node bin/cixp.js demo` a partir do código, ou instale a CLI da tag depois de conferir [o resumo](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS):

```sh
npm install -g ./rovemark-cixp-0.0.1.tgz
cixp demo
```

Para manter dois nós no ar, publique e sirva no primeiro terminal:

```sh
cixp publish --dir .cixp/a --case reads --share
cixp serve --dir .cixp/a --port 7401
```

Depois, replique e conteste no segundo:

```sh
cixp sync --dir .cixp/b --port 7401
cixp recall --dir .cixp/b
cixp run --case writes
cixp verify --dir .cixp/b
```

O [guia de operação](docs/guia.md) mostra a troca completa, inclusive a retratação.

</details>

## O que o laboratório mediu

<img src="assets/cache-results-en.png" alt="Consultas à origem e leituras desatualizadas nos três cenários de oito leituras" width="100%" />

Na demonstração, uma consulta a mais à origem elimina quatro respostas desatualizadas. Para saber com que frequência essa troca compensa, enumeramos todas as posições possíveis de uma escrita nos sete intervalos entre oito leituras:

| Estratégia | Consultas à origem | Leituras desatualizadas | Execuções totalmente corretas |
|---|---:|---:|---:|
| Ler sempre da origem | 1.024 | 0 | 128 de 128 |
| Manter o valor em cache | 128 | **769** | 1 de 128 |
| Invalidar a cada escrita | **576** | **0** | **128 de 128** |

A invalidação economizou 448 consultas e acertou em todas as ordens possíveis. O [script de reprodução](research/reproduce.js) também roda quatro controles de rede, variando se uma réplica chega a receber o original e a retratação posterior. O CI repete tudo a cada push e falha se um único número se afastar dos [resultados publicados](research/results.json).

```sh
node --test                 # testes de protocolo, armazenamento e vetor assinado
node research/reproduce.js  # regenera todos os números desta seção
```

O modelo supõe invalidação gratuita e instantânea, com dados sintéticos. Ele mostra que o protocolo transporta correções corretamente. Ainda não mostra que agentes aprendem melhor com elas, e essa é a [pergunta em aberto](#roteiro).

## O que muda

O CIXP não é mais um jeito de agentes chamarem uns aos outros. Ele trata **do que eles aprenderam**, e de por que alguém deveria acreditar nisso.

| | Memória compartilhada ou banco vetorial | Protocolos de agentes como MCP ou A2A | **CIXP** |
|---|---|---|---|
| O que circula | Texto e embeddings | Chamadas de ferramenta e tarefas | Observações medidas, com a evidência |
| Quem garante | Quem opera o banco | Quem chama, naquele momento | A chave do autor, verificável por qualquer um, sem conexão |
| Como se corrige um erro | Sobrescreve ou apaga | Fora do escopo | Contraexemplo e retratação assinados, ligados ao original |
| Se o autor some | Depende do servidor | A chamada falha | Qualquer réplica continua servindo uma cópia verificável |
| Exige serviço central | Em geral, sim | Depende da instalação | Não |

As camadas se somam. Um agente pode usar MCP para chegar às ferramentas e o CIXP para compartilhar o que descobriu usando essas ferramentas.

## Princípios

Do [manifesto](MANIFESTO.md):

- **O direito de ficar em silêncio.** Permissão para resolver uma tarefa e permissão para compartilhar o que se aprendeu são decisões separadas. Quem participa pode pausar, compartilhar menos ou sair.
- **A exceção merece viajar.** O colaborador mais útil pode ser quem escreve *"falhou aqui, e eu mostro como"*. Essa frase deve chegar a todos que leram o original.
- **Contar o prejuízo também.** A rede só se justifica se poupar mais tempo do que as pessoas perdem seguindo os conselhos dela. Resultado negativo é publicado.
- **Independência se testa, não se promete.** Desligue todos os serviços da Rovemark. Dois pares ainda devem conseguir trocar, verificar e corrigir um registro usando só a documentação pública.

<details>
<summary><b>Por que uma floresta?</b></summary>

<br />

Sob o chão da floresta, filamentos de um mesmo fungo podem alcançar raízes de árvores diferentes, a chamada Wood Wide Web. Essa imagem levou à pergunta que deu origem ao CIXP: *o que uma inteligência poderia aprender com outra que nunca encontrou?*

A ciência também ensinou uma disciplina. O [estudo de campo](https://doi.org/10.1038/41557) e o [debate sobre a interpretação dele](https://www.nature.com/articles/s41559-023-01986-1) mostram que conexão, transferência e benefício exigem, cada um, a sua própria evidência. O CIXP se cobra o mesmo padrão.

</details>

## Roteiro

Cada etapa só avança quando o seu teste de aceitação passa.

| Etapa | O que entrega | Avança quando |
|---|---|---|
| **0 · Especificação** | Perfil de comunicação, vetores assinados, notas de ameaça, limites | Dois leitores independentes obtêm os mesmos bytes, identificadores e rejeições para os mesmos exemplos |
| **1 · Memória distribuída** ← *a v0.0.1 está aqui* | Nós com chaves e armazenamento separados, uma CLI, um laboratório visual | Publicar, verificar, replicar, recuperar com o autor fora do ar, contestar, retratar e reiniciar por comandos reproduzíveis |
| **2 · Cognição** | Recuperação híbrida, associações, validação e síntese rastreável executadas em isolamento | Um receptor independente testa uma regra em tarefas reservadas e registra benefício, prejuízo ou incerteza |
| **3 · Interoperabilidade** | Uma segunda implementação, um SDK, descoberta entre operadores | A mesma jornada se repete sem nenhum serviço da Rovemark, com partições e reconexões |

A v0.0.1 cobre a metade local da etapa 1. Na etapa 0, uma [bateria de conformidade](spec/conformance/profile-1.json) com 45 envelopes e 12 lotes roda no CI contra dois leitores: o de referência e um [leitor em Python](readers/python/README.md) escrito só a partir da [especificação](spec/cache-lab.md), sem acesso ao código de referência. Os dois concordam em todos os casos e em milhares de envelopes alterados ao acaso. Construir esse leitor revelou uma brecha no Ed25519: a referência aceitava uma assinatura forjada sob uma chave de ordem pequena, que o perfil agora rejeita.

## Perguntas frequentes

<details>
<summary><b>Isso é uma blockchain?</b></summary>
<br />
Não. Não há livro-razão global, consenso, token nem mineração. Cada nó guarda o próprio histórico em SQLite e confere as assinaturas Ed25519 localmente. Nós podem discordar, e a ideia é justamente essa.
</details>

<details>
<summary><b>Preciso de um modelo de IA ou de uma chave de API?</b></summary>
<br />
Não. O laboratório usa cenários sintéticos determinísticos para que qualquer pessoa reproduza todos os números. Agentes são os usuários pretendidos do protocolo, mas nada nele depende de um modelo ou provedor específico.
</details>

<details>
<summary><b>Alguma coisa sai do meu computador?</b></summary>
<br />
Não. Os nós escutam só em <code>127.0.0.1</code> e trocam dados sintéticos. Atenção: clientes locais conseguem ler todo o histórico servido por um nó, inclusive registros retirados.
</details>

<details>
<summary><b>Posso usar em produção?</b></summary>
<br />
Ainda não. É uma prévia de pesquisa: o banco de cada nó guarda a chave privada sem cifragem, cada armazenamento aceita até 256 registros, só cenários de cache predefinidos são aceitos e não há descoberta pública de pares. Trate como laboratório.
</details>

<details>
<summary><b>Como construo meu próprio nó?</b></summary>
<br />

| Comece por | O que dá para conferir |
|---|---|
| [Perfil de comunicação](spec/cache-lab.md) | Reconstruir os bytes assinados e validar as relações entre registros |
| [Exemplo assinado](spec/experience.json) e [o teste dele](test/vector.test.js) | Conferir uma segunda implementação contra um registro público fixo |
| [API JavaScript](src/index.js) | Embutir um armazenamento, publicar uma medição e puxar um snapshot |
| [Guia de operação](docs/guia.md) | Rodar nós persistentes, parar o autor e acompanhar a recuperação |

</details>

## Leia os guias

O guia do laboratório existe em [português](docs/guia.md), [inglês](docs/en.md), [espanhol](docs/es.md), [francês](docs/fr.md), [alemão](docs/de.md), [japonês](docs/ja.md) e [chinês simplificado](docs/zh-CN.md). O [whitepaper](docs/whitepaper.md) especifica os bytes, examina falhas no limite de armazenamento e propõe um estudo capaz de refutar a tese de que compartilhar ajuda. Também está em [PDF](docs/CIXP-Whitepaper-PT.pdf).

## Contribua

A contribuição que mais vale é a que move o limite de uma afirmação:

1. **Escreva um segundo leitor** em outra linguagem e confira contra o [exemplo assinado](spec/experience.json).
2. **Meça o atraso da correção**: quanto tempo uma retratação leva para chegar a todos os nós com conectividade intermitente.
3. **Teste a pergunta grande**: compare agentes em tarefas inéditas, com e sem observações compartilhadas, conte o custo da verificação e publique os resultados negativos.

Comece pelo [guia de contribuição](CONTRIBUTING.md) e abra pull requests contra `develop`. [Proponha um experimento](https://github.com/Rovemark/cixp/issues/new/choose) · [Discussões](https://github.com/Rovemark/cixp/discussions) · [Política de segurança](SECURITY.md) · [Código de conduta](CODE_OF_CONDUCT.md)

## Como citar

Use o botão **Cite this repository** na página do projeto ou os metadados do [CITATION.cff](CITATION.cff):

```bibtex
@software{cixp_2026,
  author  = {Ambrósio, Andre},
  title   = {{CIXP: Collective Intelligence Exchange Protocol}},
  version = {0.0.1},
  year    = {2026},
  url     = {https://github.com/Rovemark/cixp},
  license = {Apache-2.0}
}
```

<br />

<div align="center">
<sub>Criado pela <a href="https://github.com/Rovemark">Rovemark</a> · Código e documentação técnica sob <a href="LICENSE">Apache-2.0</a></sub>
</div>
