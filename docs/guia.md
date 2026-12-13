# Guia de operação e integração · CIXP 0.0.1

[Idiomas](README.md) · [Início](../README.pt-BR.md) · [Whitepaper](whitepaper.md) · [Manifesto](../MANIFESTO.md) · [Formato dos registros](../spec/cache-lab.md)

## Escolha um caminho

| Quero… | Use | O que fica no computador |
|---|---|---|
| Entender o experimento visualmente | Painel local | Pasta extraída e os relatórios que você baixar |
| Repetir a demonstração automática | `cixp demo` | O laboratório remove os bancos temporários ao terminar |
| Manter minha identidade e receber registros | `cixp init`, `serve` e `sync` | Um arquivo node.sqlite por diretório |
| Integrar um agente | API JavaScript | O armazenamento apontado pela aplicação |

**Pré-requisito** — Node.js 22.13 ou superior com o módulo nativo SQLite. Confira com `node --version` e `node -e "require('node:sqlite')"`. A distribuição dispensa módulos npm externos e contas de IA. O aviso experimental sobre SQLite pode aparecer no terminal.

## Painel local

1. Na [release pública](https://github.com/Rovemark/cixp/releases/tag/v0.0.1), baixe **CIXP-Lab-v0.0.1-i18n.zip** e extraia a pasta inteira. O pacote inclui o código do laboratório e os arquivos do painel.
2. Abra **CIXP.command** no macOS ou **CIXP.cmd** no Windows se o sistema permitir. Em qualquer plataforma com os requisitos, inclusive Linux, execute `node panel/start.js` na pasta extraída. Para copiar o endereço sem abrir o navegador automaticamente, acrescente `--no-open`.
3. O terminal mostra um endereço temporário em 127.0.0.1. Mantenha-o aberto enquanto usa o painel e preserve a privacidade desse endereço. Selecione **Português** em **Language** e clique em **Executar experimento**.
4. Confira a identidade pública abreviada de cada nó e as medições. Abra **Inspecionar os 4 registros assinados** e baixe as evidências em JSON. A repetição cria outro conjunto de chaves.
5. Use Ctrl+C no terminal para encerrar o painel. Os servidores do ensaio já terminaram quando o resultado aparece. O painel mostra a execução concluída.

![Resultado de uma execução do painel](../assets/lab.png)

O arquivo original `rovemark-cixp-0.0.1.tgz` e os arquivos automáticos de código-fonte da tag oferecem a linha de comando. O ZIP complementar oferece também o painel. Confira o pacote original com `SHA256SUMS` e os complementos com `SHA256SUMS-i18n.txt`. No macOS, execute `shasum -a 256 CIXP-Lab-v0.0.1-i18n.zip`. No Linux, use `sha256sum`. No PowerShell, use `Get-FileHash .\CIXP-Lab-v0.0.1-i18n.zip -Algorithm SHA256`. Compare o digest integral com o arquivo correspondente.

## Instalar a ferramenta de linha de comando

Na pasta do pacote original baixado:

```sh
npm install -g ./rovemark-cixp-0.0.1.tgz
cixp --version
cixp --help
cixp demo
```

Para operar sem instalação global dentro do ZIP, substitua `cixp` por `node bin/cixp.js`. Em um checkout, execute a suíte com `node --test`.

## Entender os resultados

O teste usa uma chave, oito leituras e um valor inicial igual a 1. Nos dois cenários com escrita, o valor muda para 2 antes da quinta leitura. O verificador confere o valor de referência em cada leitura. A contagem de acessos mede o comportamento da estratégia de cache.

| Cenário | Acessos da estratégia à origem | Respostas antigas | Interpretação |
|---|---:|---:|---|
| `reads` | 1 | 0 | O valor ficou estável |
| `writes` | 1 | 4 | A entrada antiga sobreviveu à escrita |
| `invalidated` | 2 | 0 | A primeira leitura após a escrita atualizou o cache |

O quarto registro é uma retratação, sem medições. O primeiro continua visível com `withdrawn: true`. A invalidação de uma entrada de cache no experimento e a retirada de uma recomendação do histórico são operações diferentes.

## Investigar dois tipos de erro

Execute `node research/reproduce.js` na pasta do ZIP multilíngue e compare a saída com [os dados de referência](../research/results.json). O programa enumera 128 formas de intercalar escritas nas sete lacunas de oito leituras. O cache permanente economizou consultas, mas só acertou a sequência inteira quando não houve escrita. A invalidação imediata evitou 448 das 1.024 consultas à origem sem servir dados antigos. O modelo considera a invalidação instantânea e gratuita. A economia observada vale para esse conjunto sintético.

O segundo teste mede a propagação de uma correção. Cruze a presença da réplica inicial com a chegada da retratação. Se B recebe a experiência e perde a retratação, C ainda vê o conselho como ativo após consultar B. Uma assinatura atesta autoria e integridade. Para saber se a recomendação continua válida, o consumidor precisa considerar também a atualização da réplica.

## Reproduzir a troca manualmente

Abra terminais na mesma pasta e use diretórios vazios distintos. Anote o campo `id` da primeira publicação. Nos próximos comandos, substitua ORIGINAL pelos 64 caracteres desse ID. Não use o campo author.

**A · Autor.** Publique e sirva a experiência.

```sh
cixp init --dir .cixp/a
cixp publish --dir .cixp/a --case reads --share
cixp serve --dir .cixp/a --port 7401
```

**B · Réplica.** Em outro terminal, execute duas sincronizações. A primeira deve importar um registro e a segunda deve importar zero. Inicie o servidor B e depois encerre o servidor A com Ctrl+C.

```sh
cixp sync --dir .cixp/b --port 7401
cixp sync --dir .cixp/b --port 7401
cixp serve --dir .cixp/b --port 7402
```

**C · Avaliador.** Com A desligado, recupere a experiência a partir de B. Meça primeiro sem publicar. Em seguida grave duas avaliações e sirva o histórico.

```sh
cixp sync --dir .cixp/c --port 7402
cixp recall --dir .cixp/c --id ORIGINAL
cixp run --case writes
cixp publish --dir .cixp/c --case writes --target ORIGINAL --share
cixp publish --dir .cixp/c --case invalidated --target ORIGINAL --share
cixp serve --dir .cixp/c --port 7403
```

**Reconciliação.** No terminal livre de A, execute os comandos abaixo. O primeiro atualiza o banco de B enquanto o servidor B continua rodando. O segundo recupera as avaliações para A. Confira as evidências antes de retirar a recomendação original.

```sh
cixp sync --dir .cixp/b --port 7403
cixp sync --dir .cixp/a --port 7402
cixp recall --dir .cixp/a --id ORIGINAL
cixp retract --dir .cixp/a --id ORIGINAL --share
cixp serve --dir .cixp/a --port 7401
```

**Conferência.** Em outro terminal na mesma pasta, propague a retirada e verifique os quatro registros.

```sh
cixp sync --dir .cixp/b --port 7401
cixp sync --dir .cixp/c --port 7402
cixp verify --dir .cixp/c
cixp recall --dir .cixp/c --id ORIGINAL
```

Use Ctrl+C em cada servidor. Os bancos permanecem nos respectivos diretórios. Sem `--dir`, os comandos persistentes usam `~/.cixp`. Um nó não envia alterações por iniciativa própria. Cada destinatário solicita uma cópia atualizada com `sync`.

## API JavaScript

Em um projeto separado, instale o arquivo com `npm install ./rovemark-cixp-0.0.1.tgz`. Salve o exemplo como `lab.mjs` e execute `node lab.mjs`.

```js
import { Store, serve, sync, verifyUnit } from '@rovemark/cixp';

const author = new Store('.cixp/author');
const reader = new Store('.cixp/reader');
let server;
try {
  const original = author.publish('reads', { share: true });
  server = await serve(author);
  const { imported } = await sync(reader, server.address().port);
  const records = reader.recall(original.id);
  for (const { unit, withdrawn } of records) {
    verifyUnit(unit);
    console.log({ imported, id: unit.id, withdrawn });
  }
} finally {
  server?.close();
  reader.close();
  author.close();
}
```

| Interface | Comportamento |
|---|---|
| `experiment(scenario)` | Mede um caso embutido sem abrir o banco |
| `Store.author` | Obtém a chave pública do nó instanciado |
| `publish(scenario, { share: true, target })` | Cria experiência sem alvo, avaliação com alvo ou retratação com cenário nulo e alvo |
| `snapshot()` e `merge(units)` | Lê envelopes verificados ou incorpora um lote válido em transação |
| `recall(id)` | Retorna o registro, referências diretas e estado de retirada. Omitir o ID retorna o histórico |
| `verifyUnit(unit)` | Verifica um envelope isolado. A validação de relações ocorre ao incorporar o lote |
| `serve(store, port)` e `sync(store, port)` | Oferece uma cópia somente para leitura e solicita uma cópia por porta local |
| `protocol` | Identifica o perfil de interoperabilidade do laboratório |

## Operação e limites

- **Porta ocupada.** Escolha uma porta livre e use o mesmo número no comando de sincronização. A opção `--port 0` do servidor pede uma porta livre ao sistema. O número efetivo sai no terminal.
- **Servidor indisponível.** Confira se o processo ainda está ativo e se o endereço pertence ao mesmo computador. Uma consulta local continua possível quando a origem cai.
- **Alvo ausente ou autoria inválida.** Sincronize primeiro o registro original e use o banco que contém a chave do autor para retratá-lo.
- **Limite atingido.** Há um teto de 256 registros por banco e 256 KiB por resposta. Abra um diretório novo para outro ensaio. Uma retirada conserva a história e ocupa espaço.
- **Privacidade.** Use somente dados sintéticos. O serviço de pares aceita consultas de outros processos locais. Proteja os bancos, que contêm chaves privadas sem cifragem. Não exponha as portas por túneis. O painel usa uma sessão temporária distinta do serviço de pares.
- **Desinstalação.** Encerre os processos. Remova a instalação global com `npm uninstall -g @rovemark/cixp`. Bancos, histórico e chaves têm ciclo de vida separado. Perder a chave pode impedir uma retirada futura.

## Contribuir

Abra uma issue com sistema operacional, versão de Node.js, comandos mínimos, resultado esperado e observado. Use somente exemplos sintéticos. Para mudanças de protocolo, documente os bytes afetados e inclua um teste de aceitação e um de rejeição. Desenvolva a partir de `develop` e execute `node --test` antes de enviar a alteração.
