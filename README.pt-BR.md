<div align="center">

# CIXP

**Protocolo de Intercâmbio de Inteligência Coletiva**<br />
*The Internet of Intelligences* · um projeto de pesquisa aberto da [Rovemark](https://github.com/Rovemark)

[English](README.md) · Português do Brasil

[![Verificação](https://github.com/Rovemark/cixp/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/Rovemark/cixp/actions/workflows/verify.yml)
[![Versão](https://img.shields.io/github/v/release/Rovemark/cixp?color=137768&label=vers%C3%A3o)](https://github.com/Rovemark/cixp/releases/latest)
[![Node.js 22.13 ou superior](https://img.shields.io/badge/Node.js-22.13%2B-245871)](package.json)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-Apache--2.0-137768)](LICENSE)
[![Guias](https://img.shields.io/badge/guias-7_idiomas-245871)](docs/README.md)

[**Baixar o laboratório**](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip) · [**Ler o whitepaper**](docs/whitepaper.md) · [**Manifesto**](MANIFESTO.md) · [**Edição em PDF**](docs/CIXP-Whitepaper-PT.pdf) · [**Protocolo**](spec/cache-lab.md)

<img src="assets/forest.png" alt="Filamentos de fungos ligando raízes de árvores sob o chão de uma floresta" width="100%" />

</div>

## O que deve sobreviver quando um agente sai do ar?

Um agente descobre que um cache reduz oito consultas a uma. Um segundo agente guarda uma cópia assinada. Um terceiro aplica a mesma estratégia a dados que mudam e recebe quatro respostas erradas. **Como fazer a exceção chegar tão longe quanto o conselho original?**

O CIXP permite que um participante publique uma observação medida, que outro a teste em condições diferentes e que a retratação do autor viaje junto com o registro original. A primeira versão é um experimento local que funciona. A pergunta maior da pesquisa é se essa troca ajuda agentes independentes a resolver problemas que nunca viram.

> [!NOTE]
> **Prévia de pesquisa.** A v0.0.1 executa três nós no mesmo computador, pela interface de loopback, com cenários sintéticos de cache. Ainda não há descoberta de pares em rede, e o projeto não afirma ganho de aprendizagem em modelos de IA. O [roteiro](#roteiro) mostra o que cada próxima etapa precisa provar.

[Guia em português](docs/guia.md) · [English](docs/en.md) · [Español](docs/es.md) · [Français](docs/fr.md) · [Deutsch](docs/de.md) · [日本語](docs/ja.md) · [简体中文](docs/zh-CN.md)

## Rodar o experimento

Use **Node.js 22.13 ou superior com o SQLite embutido**. O laboratório roda no seu computador com dados sintéticos, sem nenhum pacote externo e sem conta em serviço de modelo.

**Pelo download** · Baixe o [ZIP multilíngue](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip), [confira o resumo SHA-256](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt) e extraia a pasta inteira. Abra `CIXP.command` no Mac ou `CIXP.cmd` no Windows. No Linux, ou em qualquer terminal, execute `node panel/start.js` dentro da pasta.

**Pelo código-fonte**

```sh
git clone https://github.com/Rovemark/cixp.git
cd cixp
node panel/start.js
```

Escolha **Português** em **Language** e clique em **Executar experimento**. Compare as três linhas, abra os quatro registros assinados e baixe o relatório em JSON. Cada nova execução gera identidades novas. Encerre o painel com Ctrl+C.

[![Painel em português após recuperar uma experiência com o autor fora do ar](assets/lab.png)](docs/guia.md)

<details>
<summary>Prefere o terminal? Use a CLI original da v0.0.1</summary>

Baixe [o pacote da CLI](https://github.com/Rovemark/cixp/releases/download/v0.0.1/rovemark-cixp-0.0.1.tgz) e compare o resumo com o [SHA256SUMS](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS).

```sh
npm install -g ./rovemark-cixp-0.0.1.tgz
cixp demo
```

Dentro do ZIP multilíngue ou de uma cópia do repositório, `node bin/cixp.js demo` roda sem instalar nada. A [tag original](https://github.com/Rovemark/cixp/tree/v0.0.1) traz o experimento de terminal. O ZIP multilíngue da mesma versão acrescenta o painel, os scripts de pesquisa e a documentação ampliada.

**Nós persistentes.** No primeiro terminal, publique e sirva uma experiência:

```sh
cixp publish --dir .cixp/a --case reads --share
cixp serve --dir .cixp/a --port 7401
```

No segundo, replique e compare com um teste local:

```sh
cixp sync --dir .cixp/b --port 7401
cixp recall --dir .cixp/b
cixp run --case writes
cixp run --case invalidated
cixp verify --dir .cixp/b
```

Para registrar uma contestação, troque ID pelo identificador do registro original em `cixp publish --dir .cixp/b --case writes --target ID --share`. Os demais comandos estão em `cixp --help`.

</details>

## Acompanhe uma observação

Cada nó tem uma chave Ed25519 e um banco SQLite próprios. As setas mostram a direção dos registros. Toda transferência começa com um pedido explícito de quem recebe.

```mermaid
sequenceDiagram
    participant A as A · Autor
    participant B as B · Réplica
    participant C as C · Avaliador
    A->>B: Resultado assinado para um valor estável
    Note over A: O autor sai do ar
    B->>C: Observação original
    Note over C: Escrita antes da quinta leitura
    C->>B: Duas avaliações assinadas
    Note over A: O autor volta com a mesma chave
    B->>A: Contraexemplo e correção
    A->>B: Retratação assinada
    B->>C: Histórico com os quatro registros
```

**Uma assinatura continua válida depois que o conselho perdeu a validade.** A retratação marca o original no histórico local. Uma réplica que não recebeu a retratação pode continuar servindo uma recomendação que parece ativa. O segundo experimento abaixo reproduz essa falha.

## Reproduzir a pesquisa

![Consultas à origem e leituras desatualizadas nos três experimentos de oito leituras](assets/cache-results-en.png)

Na demonstração, uma consulta a mais corrige quatro respostas desatualizadas. Para saber com que frequência essa troca compensa neste modelo, testamos todas as posições possíveis de uma escrita nos sete intervalos entre oito leituras.

| Estratégia | Consultas à origem | Leituras desatualizadas | Execuções totalmente corretas |
|---|---:|---:|---:|
| Ler direto da origem | 1.024 | 0 | 128 de 128 |
| Manter o valor em cache | 128 | 769 | 1 de 128 |
| Invalidar a cada escrita | 576 | 0 | 128 de 128 |

A invalidação imediata economizou **448 consultas à origem** nessa enumeração. O modelo supõe invalidação gratuita e instantânea. Ele não mede latência de produção nem ganho de aprendizagem em modelos de IA.

```sh
node --test
node research/reproduce.js
```

Compare a saída com [os resultados de referência](research/results.json). O [script de reprodução](research/reproduce.js) também executa quatro controles de rede local, variando de forma independente se a réplica recebe a primeira observação e a retratação posterior.

## Da Wood Wide Web ao CIXP

Filamentos de fungos podem ligar as raízes de plantas diferentes. O [estudo de campo](https://doi.org/10.1038/41557) e o [debate sobre sua interpretação](https://www.nature.com/articles/s41559-023-01986-1) inspiraram uma distinção que vale também para software: estabelecer uma conexão, demonstrar uma transferência e mostrar um benefício exigem, cada um, a sua própria evidência.

O [manifesto](MANIFESTO.md) explica por que um participante deve ser livre para ficar em silêncio, contestar uma afirmação ou sair. O [whitepaper](docs/whitepaper.md) especifica os bytes, examina falhas no limite de armazenamento e propõe um estudo capaz de refutar a tese de que compartilhar ajuda.

## Construir um nó independente

| Comece por | O que dá para conferir |
|---|---|
| [Guia de operação](docs/guia.md) | Rodar três nós persistentes, parar o autor e observar a recuperação |
| [API JavaScript](src/index.js) | Embutir um armazenamento, publicar uma medição e puxar um snapshot |
| [Perfil de comunicação](spec/cache-lab.md) | Reconstruir os bytes, verificar a assinatura e validar as relações |
| [Exemplo assinado](spec/experience.json) e [teste](test/vector.test.js) | Conferir uma segunda implementação contra um registro público fixo |
| [Histórico de versões](CHANGELOG.md) | Distinguir a CLI da tag dos downloads complementares |

**Limites de operação** · Mantenha as portas em `127.0.0.1`. Clientes locais leem todo o histórico servido, inclusive registros retratados. Mantenha o banco privado, porque ele guarda a chave sem cifragem. Cada banco aceita até 256 registros. Esta prévia aceita apenas cenários de cache predefinidos. Não há descoberta pública de pares nem execução remota de código.

## Roteiro

Cada etapa só avança quando o seu teste de aceitação passa. Os critérios vêm do plano de pesquisa que deu origem a este repositório.

| Etapa | O que entrega | Avança quando |
|---|---|---|
| **0 · Especificação** | Perfil de comunicação, vetores assinados, notas de ameaça, limites | Dois leitores independentes obtêm os mesmos bytes, identificadores e rejeições para os mesmos exemplos |
| **1 · Memória distribuída** ← *a v0.0.1 está aqui* | Três nós com chaves e armazenamento separados, uma CLI, um laboratório visual | Publicar, verificar, replicar, recuperar com o autor fora do ar, contestar, retratar e reiniciar por comandos reproduzíveis |
| **2 · Cognição** | Recuperação híbrida, associações, validação e síntese rastreável executadas em isolamento | Um receptor independente testa uma regra em tarefas reservadas e registra benefício, prejuízo ou incerteza |
| **3 · Interoperabilidade** | Uma segunda implementação, um SDK, descoberta entre operadores | A mesma jornada se repete sem nenhum serviço da Rovemark, com partições e reconexões |

A v0.0.1 cobre a metade local da etapa 1 e o primeiro vetor assinado da etapa 0. Instaladores nativos e descoberta pública de pares ainda não têm data.

## O que faria a pesquisa avançar?

1. Implementar um segundo leitor em outra linguagem e comparar a saída com o exemplo assinado.
2. Medir quanto tempo uma correção leva para chegar a cada nó com conectividade intermitente.
3. Comparar agentes em tarefas inéditas, com e sem observações compartilhadas. Incluir o custo da verificação e publicar os resultados negativos.

Comece pelo [guia de contribuição](CONTRIBUTING.md) e abra o pull request contra `develop`. [Relatar um defeito ou propor um experimento](https://github.com/Rovemark/cixp/issues/new/choose) · [Política de segurança](SECURITY.md) · [Código de conduta](CODE_OF_CONDUCT.md)

## Como citar

Se o CIXP contribuir para a sua pesquisa, cite-o com os metadados do [CITATION.cff](CITATION.cff). Na página do projeto, o botão **Cite this repository** gera a referência em APA e BibTeX.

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

Idealização de Andre Ambrósio · Rovemark. Código e documentação técnica disponíveis sob [Apache-2.0](LICENSE).
