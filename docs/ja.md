# CIXP · 運用と組み込みのガイド

[CIXP](../README.md) · [🌐 7](README.md) · [PDF EN](CIXP-Whitepaper-EN.pdf) · [PDF PT](CIXP-Whitepaper-PT.pdf) · [cixp/cache-lab/1](../spec/cache-lab.md)

あるエージェントがキャッシュで問い合わせを減らしました。作者がオフラインになった後に値が変わっても、その助言は役立つでしょうか。木の根をつなぐ菌糸網から着想を得たこの実験では、各参加者が公開する内容を選び、例外を検証し、訂正を次の読者に伝えます。

## ローカル実験を始める

[CIXP-Lab-v0.0.1-i18n.zip](https://github.com/Rovemark/cixp/releases/download/v0.0.1/CIXP-Lab-v0.0.1-i18n.zip) · [SHA256SUMS-i18n.txt](https://github.com/Rovemark/cixp/releases/download/v0.0.1/SHA256SUMS-i18n.txt)

SQLite を内蔵する Node.js 22.13 以上を使います。ZIP の SHA-256 を macOS では shasum -a 256、Linux では sha256sum、Windows では Get-FileHash -Algorithm SHA256 で計算し、上記の一覧と照合します。すべてのファイルを展開し、そのフォルダーで次のコマンドを実行します。SQLite の実験的機能に関する警告が出ることがあります。外部パッケージや AI サービスのアカウントは不要です。

```sh
node --version
node -e "require('node:sqlite')"
node panel/start.js
```

表示されたアドレスは共有しないでください。**日本語** を選び、**実験を開始** を押します。4 件の記録を展開し、JSON を保存します。再実行すると鍵が変わります。Ctrl+C で終了します。端末だけで試すには `node bin/cixp.js demo` を実行します。

## 測定結果の読み方

| 条件 | 元データへの問い合わせ | 古い値を返した回数 |
|---|---:|---:|
| `reads` | 1 | 0 |
| `writes` | 1 | 4 |
| `invalidated` | 2 | 0 |

同じキーを 8 回読み取ります。後の 2 条件では 5 回目の直前に値が 1 から 2 に変わります。キャッシュを残すと 4 回古い値を返します。無効化すると問い合わせが 1 回増え、すべて正しい値になります。4 件目の記録は作者による助言の撤回です。撤回後も元の測定値を検証できます。

## 3 つのノードを手動で動かす

すべての端末をプロジェクトのルートで開き、空の保存先を使います。ORIGINAL は最初の記録の id にある 64 文字に置き換えます。author は公開鍵です。`--share` で公開への同意を示します。

**A · 作者** — 観測結果を公開し、ID を控えてサーバーを起動します。

```sh
node bin/cixp.js init --dir .cixp/a
node bin/cixp.js publish --dir .cixp/a --case reads --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**B · 複製先** — 別の端末で 2 回同期します。2 回目の追加件数は 0 です。B の起動後、A を Ctrl+C で停止します。

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js serve --dir .cixp/b --port 7402
```

**C · 評価者** — B から記録を取得します。run で手元の結果を確認し、反例と改善策を別々に公開します。

```sh
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
node bin/cixp.js run --case writes
node bin/cixp.js publish --dir .cixp/c --case writes --target ORIGINAL --share
node bin/cixp.js publish --dir .cixp/c --case invalidated --target ORIGINAL --share
node bin/cixp.js serve --dir .cixp/c --port 7403
```

**A · 再検討** — A の端末で C から B、続いて B から A へ同期します。結果を読み、A の鍵で元の助言を撤回し、A を再起動します。

```sh
node bin/cixp.js sync --dir .cixp/b --port 7403
node bin/cixp.js sync --dir .cixp/a --port 7402
node bin/cixp.js recall --dir .cixp/a --id ORIGINAL
node bin/cixp.js retract --dir .cixp/a --id ORIGINAL --share
node bin/cixp.js serve --dir .cixp/a --port 7401
```

**確認** — 別の端末で B を経由して撤回を C に伝えます。4 件の記録があり、元の記録の withdrawn が true になっていることを確認します。

```sh
node bin/cixp.js sync --dir .cixp/b --port 7401
node bin/cixp.js sync --dir .cixp/c --port 7402
node bin/cixp.js verify --dir .cixp/c
node bin/cixp.js recall --dir .cixp/c --id ORIGINAL
```

各サーバーを Ctrl+C で停止します。node.sqlite は各フォルダーに残ります。`--dir` を省略すると ~/.cixp を使います。更新は受信側が取得する必要があります。

## JavaScript API

ルートに lab.mjs として保存し、`node lab.mjs` を実行します。初回は 1 件、同じフォルダーで再実行すると 0 件が追加されます。verifyUnit は個別の署名付き記録を、merge はまとめて受け取った記録の参照関係を検証します。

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

## 研究結果を再現する

```sh
node --test
node research/reproduce.js
```

出力を results.json と比較します。書き込み位置の組み合わせは 128 通りです。即時かつ無コストの無効化を仮定すると、古い値を一度も返さずに 1,024 回の問い合わせのうち 448 回を省けます。4 通りの通信実験では、撤回を受信しなかった複製先が署名の正しい古い助言を返せることがわかります。AI の性能への影響は未知の課題で別途評価する必要があります。

[results.json](../research/results.json) · [reproduce.js](../research/reproduce.js) · [experience.json](../spec/experience.json)

## 運用上の制限と対処法

合成データと信頼できるローカルポートだけを使います。ポートが使用中なら両側で番号を変更します。参照先が見つからないときは元の記録を先に取得します。上限は 5 秒、応答ごとに 256 KiB、保存先ごとに 256 件です。満杯なら別のフォルダーを使います。他のローカルプロセスも履歴を読めます。秘密鍵は暗号化されずに保存されます。データベースを保護し、削除前に撤回に必要な鍵を保管してください。不具合報告には最小の再現手順と Node.js のバージョンを添えます。

## CIXP の出発点

菌糸が二本の木の根をつないでいるとき、片方の木に利益があったと判断するには何を測ればよいでしょうか。ソフトウェアでも、接続できたこと、情報が届いたこと、受け手の判断が改善したことには、それぞれ別の証拠が必要です。最後の問いに答えるには、同じ助言を受け取らなかった場合との比較が欠かせません。

二つの店が最後の一個を販売しています。商品写真は一日中キャッシュしても問題ないでしょう。在庫数に同じ方法を使うと、最初の支払い後にもう一人が購入できてしまいます。どちらも問い合わせ回数は減ります。何を最新に保つ必要があるかという条件まで伝えて、初めて助言が役立ちます。

## マニフェストの要点

経験はまず個人や組織の手元にあります。どの測定結果を公開し、どの背景情報を自分の手元に残すかは当事者が決めます。受け手にも採用を断る自由があります。画面では最初の成功と同じように、異議や撤回にも気づける必要があります。

Rovemark が提案する独立性の試験は、同社のサービスを停止した状態で別々のチームが独自の道具を使って結果を交換し、訂正できるかを調べるものです。現時点で確認できたのは同じ実装を使ったローカルプロセス間の動作です。独立した実装間の互換性は今後の課題です。

## 仮説を反証する方法

七つの間隙のそれぞれで、128 通りのうち 64 通りに書き込みが入ります。即時無効化では初回の取得に加えて書き込みごとに一度取得するため、128 + 7 × 64 = 576 回になります。最初の値を保持し続けると取得は 128 回で済みますが、769 回は古い値です。無効化通知の費用は計算に含めていません。

次の研究では未知の課題と同じ予算を用意し、単独で解く群、元の事例を読む群、複製された記憶を使う群、意見の相違から導いた規則を受け取る群を比べます。最後の群が二番目の群と同じ成績で費用だけ増えるなら、規則を作る意義は薄れます。助言によって悪化した判断も公表する必要があります。

[Manifesto · EN](../MANIFESTO.en.md) · [Whitepaper · EN](whitepaper.en.md) · [Manifesto · PT](../MANIFESTO.md) · [Whitepaper · PT](whitepaper.md)

[CONTRIBUTING](../CONTRIBUTING.md) · [SECURITY](../SECURITY.md) · [Apache-2.0](../LICENSE)
