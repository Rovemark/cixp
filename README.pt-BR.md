# CIXP · Protocolo de intercâmbio de inteligência coletiva

**The Internet of Intelligences** · [Rovemark](https://github.com/Rovemark) · [English](README.md)

[Baixar v0.0.1](https://github.com/Rovemark/cixp/releases/tag/v0.0.1) · [Sete idiomas](docs/README.md) · [Guia completo](docs/guia.md) · [Whitepaper em PDF](docs/CIXP-Whitepaper-PT.pdf) · [Manifesto](MANIFESTO.md) · [Perfil de comunicação](spec/cache-lab.md)

![Ilustração conceitual da Wood Wide Web sob as raízes de três árvores](assets/forest.png)

## A ideia que veio da floresta

Filamentos de fungos podem ligar raízes de plantas diferentes. A imagem da **Wood Wide Web** inspirou a Rovemark a investigar o que pode viajar por uma conexão entre inteligências. Como saber se uma experiência recebida ajudou alguém a tomar uma decisão melhor? [Estudo de campo](https://doi.org/10.1038/41557) · [Revisão da evidência](https://www.nature.com/articles/s41559-023-01986-1)

O CIXP investiga como uma inteligência pode testar a experiência de outra, registrar uma exceção e devolver o resultado ao autor. O laboratório usa três processos independentes no mesmo computador, com interface visual ou linha de comando. Cada nó tem um par de chaves Ed25519 e um banco SQLite próprio.

## Abrir o painel

1. Baixe o [CIXP Lab em ZIP](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip), confira o [SHA-256](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt) e extraia a pasta. É necessário ter Node.js 22.13 ou superior.
2. Abra `CIXP.command` no Mac ou `CIXP.cmd` no Windows. No Linux ou em qualquer terminal compatível, execute `node panel/start.js` na pasta extraída.
3. Selecione **Português** em **Language** e clique em **Executar experimento**. Inspecione as assinaturas, baixe o relatório em JSON e repita com novas identidades. Use Ctrl+C para encerrar o painel.

![Captura do painel após a recuperação de uma experiência com o autor offline](assets/lab.png)

O ZIP é um complemento da release v0.0.1. O pacote original e os arquivos automáticos da tag trazem a demonstração pelo terminal.

## Instalar pela linha de comando

Use Node.js 22.13 ou superior com o módulo nativo `node:sqlite`. Algumas versões exibem um aviso de que o SQLite é experimental. Baixe o pacote e o arquivo SHA256SUMS da versão acima e confira o resumo SHA-256. Na pasta do download, execute:

```sh
npm install -g ./rovemark-cixp-0.0.1.tgz
cixp --version
cixp demo
```

Para testar direto do código-fonte, execute `node bin/cixp.js demo` na raiz do projeto. Para rodar a suíte completa, use `node --test`. A demonstração cria diretórios temporários, verifica cada etapa e remove os dados ao terminar.

## Como interpretar a demonstração

1. A faz oito leituras com cache. Uma consulta à origem basta. B guarda uma réplica assinada.
2. O processo A encerra. C recupera a experiência de B e confere a assinatura e as medições.
3. C introduz uma escrita antes da quinta leitura. Quatro respostas ficam desatualizadas. Ao invalidar o cache durante a escrita, o erro desaparece e o total de consultas à origem sobe para duas.
4. A reinicia com a mesma identidade, recebe as duas avaliações por B e publica uma retratação. C verifica que a experiência original está marcada como retirada e que o histórico conserva os quatro registros.

O ensaio mede uma regra de cache em dados sintéticos. A transferência de aprendizagem entre modelos ainda exige experimentos próprios.

## Operar nós persistentes

No primeiro terminal, publique e disponibilize uma experiência:

```sh
cixp publish --dir .cixp/a --case reads --share
cixp serve --dir .cixp/a --port 7401
```

No segundo terminal, consulte a réplica e compare o resultado com um teste local:

```sh
cixp sync --dir .cixp/b --port 7401
cixp recall --dir .cixp/b
cixp run --case writes
cixp run --case invalidated
cixp verify --dir .cixp/b
```

O comando `run` calcula a medição localmente. Para registrar uma contestação, substitua ID pelo identificador do registro original em `cixp publish --dir .cixp/b --case writes --target ID --share`. Consulte os demais comandos com `cixp --help`.

## Limites desta versão

Somente cenários sintéticos predefinidos. A transferência depende de sincronização explícita com uma porta conhecida em 127.0.0.1. O serviço expõe a processos locais todo o histórico compartilhado, inclusive réplicas e retratações. Mantenha o diretório do nó privado porque o banco contém a chave privada sem cifragem. Cada banco aceita até 256 registros. O painel controla a demonstração local. A descoberta pública e os instaladores nativos ficam para versões futuras.

Idealização de Andre Ambrósio · Rovemark. Código e documentação técnica públicos sob [Apache-2.0](LICENSE).
