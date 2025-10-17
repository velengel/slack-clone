# トラブルシューティングガイド

## 1. TypeScript ESM インポートエラー (TS2835)

### 問題
`tsconfig.json`で`moduleResolution: "NodeNext"`または`"node16"`を使用している場合、TypeScriptファイル内の相対インポートパス（例: `import { MyClass } from './myClass';`）がコンパイル時に`TS2835`エラーを引き起こします。
エラーメッセージ: `Relative import paths need explicit file extensions in ECMAScript imports when '--moduleResolution' is 'node16' or 'nodenext'. Did you mean './myClass.js'?`

このエラーは、Node.jsのECMAScript Modules (ESM) の解決戦略に合わせて設定されたTypeScriptコンパイラが、相対インポートにおいて、たとえ`.ts`ファイルをインポートする場合であっても、*コンパイル後のJavaScriptファイル*（`.js`）のファイル拡張子を含むことを期待するために発生します。

### 原因
この挙動は、Node.jsのECMAScript Modulesの仕様によって義務付けられています。CommonJSとは異なり、ESMでは相対パスおよび絶対URLインポートに対して明示的なファイル拡張子が必要です。TypeScriptの`NodeNext`および`node16`モジュール解決戦略は、このNode.js ESMの挙動に準拠しています。

**参照:**
*   [TypeScript Handbook - ECMAScript Modules](https://www.typescriptlang.org/docs/handbook/modules.html) （「ECMAScript Module Resolution」セクションを参照）
*   [Node.js v20.x Documentation - ECMAScript Modules](https://nodejs.org/api/esm.html) （「Required file extensions」セクションを参照）

### 解決策
このエラーを解決するには、TypeScriptファイル内のすべての相対インポートパスに`.js`拡張子を追加します。

**例:**
*   **修正前:** `import { MyClass } from './myClass';`
*   **修正後:** `import { MyClass } from './myClass.js';`

この変更により、TypeScriptコンパイラはNode.js ESMのルールに従ってモジュールパスを正しく解決し、期待されるコンパイル済みJavaScriptファイルを指すようになります。
