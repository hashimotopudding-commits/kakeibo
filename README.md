# わたしの家計簿

スマホ向けの家計簿アプリ（PWA）。データは Firebase（Google ログイン＋Firestore）に自動保存されます。

- ルートの `index.html` などは公開用に組み立てたファイルです（GitHub Pages で配信）。
- 元のソースは `src/`。`src/index.html` を編集してから `node src/build.js` を `src/` で実行すると `src/web/` に公開用ファイルができます。
