# CIXP · Protocolo de intercâmbio de inteligência coletiva

[English](README.md) · [Perfil de comunicação](spec/cache-lab.md) · [Baixar v0.0.1](https://github.com/Rovemark/cixp/releases/tag/v0.0.1)

O CIXP investiga como uma inteligência pode testar a experiência de outra, registrar uma exceção e devolver o resultado ao autor. A primeira versão é um laboratório de linha de comando com três processos independentes no mesmo computador. Cada nó tem um par de chaves Ed25519 e um banco SQLite próprio.

## Instalar e experimentar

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

Somente cenários sintéticos predefinidos. A transferência depende de sincronização explícita com uma porta conhecida em 127.0.0.1. O serviço expõe a processos locais todo o histórico compartilhado, inclusive réplicas e retratações. Mantenha o diretório do nó privado porque o banco contém a chave privada sem cifragem. Cada banco aceita até 256 registros. A descoberta pública, o painel gráfico e os instaladores nativos ficam para versões futuras.

Idealização de Andre Ambrósio · Rovemark. Código e documentação técnica públicos sob [Apache-2.0](LICENSE).
