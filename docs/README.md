# CIXP documentation

[Project overview](../README.md) · [Download v0.0.1](https://github.com/Rovemark/cixp/releases/tag/v0.0.1) · [Release history](../CHANGELOG.md)

## Choose a lab guide

Each guide covers setup and checksums, interpretation of the three cases, a complete manual exchange between persistent peers, a JavaScript example, reproduction of the two studies, troubleshooting and privacy. Select the corresponding language in the panel. Protocol field names remain stable across languages.

| Guide | Panel language | Start button |
|---|---|---|
| [English](en.md) | English | Run experiment |
| [Português do Brasil](guia.md) | Português | Executar experimento |
| [Español](es.md) | Español | Ejecutar experimento |
| [Français](fr.md) | Français | Lancer le test |
| [Deutsch](de.md) | Deutsch | Test starten |
| [日本語](ja.md) | 日本語 | 実験を開始 |
| [简体中文](zh-CN.md) | 简体中文 | 运行实验 |

## Research library · second edition

| Edition | Manifesto | Whitepaper | Combined PDF |
|---|---|---|---|
| English | [Below the forest floor](../MANIFESTO.en.md) | [How far should an observation travel?](whitepaper.en.md) | [25 pages](CIXP-Whitepaper-EN.pdf) |
| Português do Brasil | [Manifesto](../MANIFESTO.md) | [A experiência que atravessa a rede](whitepaper.md) | [26 páginas](CIXP-Whitepaper-PT.pdf) |

The whitepaper examines what signatures establish, how an offline author changes availability, where a withdrawal can be lost and how to evaluate transfer on new tasks. The Spanish, French, German, Japanese and Chinese guides also include a condensed discussion of the manifesto and research design. The full essays are available in English and Brazilian Portuguese.

## Implementation and replication

- Compare a second reader with the [wire specification](../spec/cache-lab.md), [signed example](../spec/experience.json) and [verification test](../test/vector.test.js).
- Follow [the three processes](../src/demo.js) and inspect [the storage rules](../src/store.js).
- Review [the experiment design in code](../research/reproduce.js) and compare with [the reference output](../research/results.json).
- See [how to contribute](../CONTRIBUTING.md) or [report a security concern](../SECURITY.md).
