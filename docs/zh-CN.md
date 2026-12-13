# CIXP · 操作与集成指南

[CIXP](../README.md) · [🌐 7](README.md) · [PDF EN](CIXP-Whitepaper-EN.pdf) · [PDF PT](CIXP-Whitepaper-PT.pdf) · [cixp/cache-lab/1](../spec/cache-lab.md)

一个智能体发现缓存可以减少查询次数。如果作者下线后数据发生变化，这条建议还适用吗？树根间的菌丝网络启发了这项实验。每个参与者都能决定发布什么、如何验证反例，以及是否采纳建议。实验还会追踪更正能否到达下一位读者。

## 启动本地实验

[CIXP-Lab-v0.0.1-i18n.zip](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip) · [SHA256SUMS-i18n.txt](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt)

使用内置 SQLite 的 Node.js 22.13 或更高版本。在 macOS 上用 shasum -a 256，在 Linux 上用 sha256sum，在 Windows 上用 Get-FileHash -Algorithm SHA256 计算 ZIP 的 SHA-256，并与上方校验文件逐字比对。完整解压后，在项目根目录中执行以下命令。SQLite 可能显示实验性功能警告。无需安装外部依赖或注册 AI 服务。

```sh
node --version
node -e "require('node:sqlite')"
node panel/start.js
```

请勿分享终端显示的地址。选择 **简体中文**，点击 **运行实验**。展开四条记录并下载 JSON 报告。再次运行会生成新密钥。按 Ctrl+C 关闭面板。只使用终端时可执行 `node bin/cixp.js demo`。

## 解读结果

| 场景 | 回源次数 | 读到旧值的次数 |
|---|---:|---:|
| `reads` | 1 | 0 |
| `writes` | 1 | 4 |
| `invalidated` | 2 | 0 |

每组读取同一个键八次。后两组在第五次读取前将值从 1 改为 2。保留旧缓存会得到四次错误结果。写入时让缓存失效，只需多回源一次就能全部读对。第四条记录是作者对原建议的撤回。撤回会保留测量记录，缓存失效则会清除实验中的缓存项。

## 手动运行三个持久节点

在项目根目录打开多个终端，给每个节点使用新的存储目录。把所有 ORIGINAL 替换为首次发布时返回的 64 位十六进制 id。author 字段是公钥。使用 `--share` 明确同意发布。

**A · 作者** — 发布观察结果，记下 ID，启动服务。

```sh
node bin/cixp.js init --dir .cixp/a
node bin/cixp.js publish --dir .cixp/a --case reads --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**B · 副本** — 在另一个终端同步两次。第二次新增记录数应为零。B 启动后，用 Ctrl+C 停止 A。

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js serve --dir .cixp/b --port 7402
```

**C · 评估者** — 从 B 获取记录。先用 run 在本地测试，再分别发布反例和改进方案。

```sh
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
node bin/cixp.js run --case writes
node bin/cixp.js publish --dir .cixp/c --case writes --target ORIGINAL --share
node bin/cixp.js publish --dir .cixp/c --case invalidated --target ORIGINAL --share
node bin/cixp.js serve --dir .cixp/c --port 7403
```

**A · 复核** — 在 A 空出的终端中，先从 C 同步到 B，再从 B 同步到 A。检查结果，用 A 的密钥撤回原建议，然后重新启动 A。

```sh
node bin/cixp.js sync --dir .cixp/b --port 7403
node bin/cixp.js sync --dir .cixp/a --port 7402
node bin/cixp.js recall --dir .cixp/a --id ORIGINAL
node bin/cixp.js retract --dir .cixp/a --id ORIGINAL --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**验证** — 在另一个终端通过 B 把撤回记录传给 C。应有四条记录，原记录的 withdrawn 字段应为 true。

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js verify --dir .cixp/c
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
```

按 Ctrl+C 停止各个服务。node.sqlite 保存在各自的目录中。省略 `--dir` 时默认使用 ~/.cixp。每个接收方都要主动拉取更新。

## JavaScript API

把代码保存到根目录下的 lab.mjs，执行 `node lab.mjs`。第一次导入一条记录，使用相同目录再次运行时新增零条。verifyUnit 验证单条记录，merge 检查整批记录之间的引用关系。

```js
import { Store, serve, sync, verifyUnit } from './src/index.js';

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

## 复现实验

```sh
node --test
node research/reproduce.js
```

将输出与 results.json 对照。八次读取之间共有七个间隙，对应 128 种写入组合。假设缓存能立即失效且没有额外开销，1,024 次回源中可省去 448 次，且没有读到旧值。四组网络对照实验表明，如果副本漏掉撤回记录，读者仍可能收到签名有效的过时建议。智能体能否从中获益，还需要用陌生任务单独验证。

[results.json](../research/results.json) · [reproduce.js](../research/reproduce.js) · [experience.json](../spec/experience.json)

## 运行限制和故障排查

只使用合成数据和可信的本地端口。端口被占用时要同时修改两端的端口号。找不到目标时先同步原记录。超时时间为五秒，每个响应最多 256 KiB，每个数据库最多 256 条记录。容量用尽后改用新目录。其他本地进程可以读取服务提供的历史记录。私钥以明文保存在数据库中，请妥善保护。卸载前保留日后撤回所需的密钥。报告问题时请附上最小复现步骤和 Node.js 版本。

## CIXP 的起点

菌丝连接了两棵树的根，我们还需要哪些证据才能判断其中一棵树从中受益？软件系统也有三个需要分别验证的问题。能否建立连接？信息是否到达？接收者的判断是否改善？回答最后一个问题，需要与接收者没有得到这条建议时的表现进行比较。

两家商店同时出售最后一件商品。把商品照片缓存一整天通常没有问题。要是库存也照此处理，第一位顾客付款之后，第二位顾客仍可能买到已经售罄的商品。两个服务的查询次数都减少了。只有把例外和适用条件一起传递，下一位读者才知道何时应当放弃这条建议。

## 宣言要点

一段经验首先属于产生它的人或组织。当事人有权决定公开哪些测量结果，保留哪些背景资料。接收者也有权拒绝采纳。界面应当让读者像看到最初的成功一样，清楚地看到反例与撤回记录。

Rovemark 提出了一项公开的独立性测试。关闭公司的服务后，两个团队能否用各自编写的工具交换观察结果并传递更正？当前实验验证了同一种实现的多个本地进程之间的交换。独立实现之间的互操作性仍有待验证。

## 如何检验假设

在 128 种组合中，每个间隙恰好有 64 次出现写入。立即让缓存失效时，除了每组第一次读取，还要在每次写入后回源一次，因此总数为 128 + 7 × 64 = 576。始终保留初始值只需回源 128 次，却会返回 769 次旧值。计算中没有计入传递失效通知的成本。

下一项研究计划用相同预算和未见过的任务比较四组参与者。第一组独立工作，第二组阅读原始案例，第三组使用复制的记忆，第四组获得从分歧中提炼出的规则。如果第四组与第二组表现相同却花费更多，提炼规则的价值就值得怀疑。研究还应公开因采纳建议而造成损失的案例。

[Manifesto · EN](../MANIFESTO.en.md) · [Whitepaper · EN](whitepaper.en.md) · [Manifesto · PT](../MANIFESTO.md) · [Whitepaper · PT](whitepaper.md)

[CONTRIBUTING](../CONTRIBUTING.md) · [SECURITY](../SECURITY.md) · [Apache-2.0](../LICENSE)
