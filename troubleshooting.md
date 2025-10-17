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

## 2. CLIエージェントにおける長時間実行 `npm` コマンド

### 問題
`npm start` や `npm test` のような `npm` コマンドは、サーバーの起動やテストの実行が完了した後もプロセスが継続し、CLIエージェントの実行をブロックする可能性があります。これにより、エージェントが次の指示に進むことができなくなります。

### 原因
これらのコマンドは、設計上、バックグラウンドで動作し続けるか、テストスイートが完了するまで実行を継続します。CLIエージェントは、コマンドの出力が終了するのを待機するため、プロセスが終了しない限り「受付待ち」の状態になります。

### 解決策
CLIエージェントとの対話中にこれらのコマンドを実行する場合は、以下の点に注意してください。

*   **`npm start`:** サーバーを起動するコマンドは、通常、バックグラウンドで実行されるべきです。エージェントが `run_shell_command` ツールを使用する場合、コマンドの最後に `&` を追加することでバックグラウンド実行を指示できます（例: `npm start &`）。ただし、これによりエージェントはコマンドの出力をリアルタイムで監視できなくなるため、サーバーが正常に起動したかどうかの確認は別途行う必要があります。

*   **`npm test`:** テストコマンドは、通常、すべてのテストが完了すると終了します。しかし、テストランナーによっては、監視モード（watch mode）で起動し、ファイル変更を監視し続ける場合があります。この場合、エージェントはコマンドが終了するのを無限に待機することになります。Vitestを使用している場合、非対話型でテストを実行し、完了後にプロセスを終了させるには、`vitest run` コマンドを使用します。エージェントが `npm test` を実行する際は、監視モードを無効にするオプション（例: `vitest run` や `jest --ci`）を使用するか、テスト完了後に手動でプロセスを終了する準備が必要です。

**エージェントへの指示:**
エージェントは、`npm start` や `npm test` のような長時間実行コマンドを実行する前に、その挙動についてユーザーに説明し、続行の許可を求めるようにします。ユーザーは、コマンドの実行方法（例: バックグラウンド実行、監視モードの無効化）や、コマンド完了後の次のステップについて指示を与えることができます。

## 3. Vite プロキシ設定エラー (404 Not Found)

### 問題
フロントエンド (Vite 開発サーバー) からバックエンド API (`/api/*`) へのリクエストが `404 Not Found` エラーになる。ブラウザの開発者コンソールには `GET http://localhost:5173/api/channels 404 (Not Found)` のようなエラーが表示される。

### 原因
Vite 開発サーバーが、`/api/*` へのリクエストをバックエンドサーバーに正しくプロキシできていないため。Vite の `server.proxy` 設定が不足しているか、誤っている場合に発生する。特に、`rewrite` オプションがバックエンドの期待するパスと一致しない場合に、バックエンドが `404` を返すことがある。

### 解決策
`client/vite.config.ts` に正しいプロキシ設定を追加または修正する。バックエンドが `/api` プレフィックスを期待している場合、`rewrite` オプションは不要。

**例 (`client/vite.config.ts`):**
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        // rewrite: (path) => path.replace(/^\/api/, ''), // バックエンドが /api プレフィックスを期待する場合、この行は不要
      },
    },
  },
})
```

修正後、フロントエンド開発サーバーを再起動する。

## 4. React の重複キー警告 (`Encountered two children with the same key`)

### 問題
React のリストレンダリングにおいて、`MessageList` コンポーネントなどで「`Encountered two children with the same key`」という警告が開発者コンソールに表示される。

### 原因
リスト内の要素に割り当てられた `key` プロップがユニークではないため。特に、バックエンドでメッセージIDを生成するロジックが単純な連番などで、サーバーの再起動などにより同じIDが再生成される場合に発生する。

### 解決策
メッセージIDの生成に、より堅牢でユニークなIDを生成する方法（例: UUID）を使用する。

**例 (バックエンド):**
1.  `uuid` ライブラリをインストールする: `npm install uuid @types/uuid`
2.  メッセージIDの生成に `uuidv4()` を使用する。

**`server/src/index.ts` の修正例:**
```typescript
import { v4 as uuidv4 } from 'uuid';
// ...

app.post('/api/channels/:channelId/messages', (req, res) => {
  // ...
  const newMessage = new Message({
    id: uuidv4(), // ユニークなIDを生成
    text,
    userId,
    channelId,
    createdAt: new Date()
  });
  // ...
});
```

**`server/src/data/inMemoryStore.ts` の修正例 (シードデータ):**
```typescript
import { v4 as uuidv4 } from 'uuid';
// ...

class InMemoryStore {
  // ...
  seed() {
    // ...
    const message1 = new Message({ id: uuidv4(), text: 'Hello everyone!', userId: user1.id, channelId: channel1.id, createdAt: new Date() });
    const message2 = new Message({ id: uuidv4(), text: 'Hi Alice!', userId: user2.id, channelId: channel1.id, createdAt: new Date() });
    // ...
  }
  // ...
}
```

修正後、バックエンドサーバーを再起動し、フロントエンドをリロードして、警告が解消されていることを確認する。

## 5. バックエンド TypeScript インポートエラー (TS2835) 再発

### 問題
`server/src/domain/models/message.ts` や `server/src/domain/models/reaction.test.ts` などで、TypeScript の相対インポートパスに `.js` 拡張子がないために `TS2835` エラーが再発する。

### 原因
`moduleResolution: "NodeNext"` または `"node16"` の設定下で、新しいファイルや既存のファイルにインポートを追加する際に、`.js` 拡張子の追加を忘れたため。

### 解決策
エラーが発生しているファイルの相対インポートパスに `.js` 拡張子を追加する。

**例:**
*   **修正前:** `import { Reaction } from './reaction';`
*   **修正後:** `import { Reaction } from './reaction.js';`

修正後、バックエンドサーバーを再起動する。

## 6. Vite プロキシ設定エラー (404 Not Found) 再発 - POST リクエスト

### 問題
フロントエンドからバックエンドのリアクションAPI (`POST /api/messages/:messageId/reactions`) へのリクエストが `404 Not Found` エラーになる。ブラウザの開発者コンソールには `POST http://localhost:5173/api/messages/msg3/reactions 404 (Not Found)` のようなエラーが表示され、`SyntaxError: Unexpected token '<'` が続く。

### 原因
Vite 開発サーバーのプロキシ設定が、特定の HTTP メソッド（この場合は `POST`）のリクエストを正しくバックエンドに転送できていないか、プロキシ設定が不完全なため。

### 解決策
`client/vite.config.ts` のプロキシ設定をより堅牢にする。特に、`secure: false` や `ws: true` の追加、および `rewrite` ルールがバックエンドの期待するパスと一致しているかを確認する。

**例 (`client/vite.config.ts`):**
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false, // 開発環境でSSL証明書の問題を回避
        ws: true,      // WebSocketのプロキシを有効化 (Socket.IO用)
      },
    },
  },
})
```

修正後、フロントエンド開発サーバーを再起動する。

## 7. `better-sqlite3` 導入時の TypeScript エラー (TS2709)

### 問題
`better-sqlite3` を導入した際に、`SqliteStore.ts` で `private db: Database;` のように `Database` を型として使用すると、`error TS2709: Cannot use namespace 'Database' as a type.` というエラーが発生する。

### 原因
`import Database from 'better-sqlite3';` のようにデフォルトインポートした場合、`Database` は値としてインポートされるため、型として直接使用できないため。

### 解決策
`db` プロパティの型定義を `import('better-sqlite3').Database` のように修正する。

**例 (`server/src/data/SqliteStore.ts`):**
*   **修正前:** `private db: Database;`
*   **修正後:** `private db: import('better-sqlite3').Database;`

修正後、バックエンドサーバーを再起動する。

## 8. Mermaid図のパースエラー

### 問題
`design.md`に記述したMermaid図がGitHub上で正しくレンダリングされず、`Parse error on line 2: ...` のようなエラーが発生する。

### 原因
Mermaidの構文が厳密であり、特にノードのテキストや矢印のラベルに特殊文字（括弧など）が含まれる場合に、引用符で囲む必要がある。また、矢印のラベルの記述方法も正確である必要がある。

### 解決策
1.  **ノードのテキストに括弧が含まれる場合:** ノードのテキスト全体を二重引用符で囲む。
    *   **修正前:** `A[Client (React/Vite)]`
    *   **修正後:** `A["Client (React/Vite)"]`
2.  **矢印のラベル:** 矢印のラベルも二重引用符で囲み、`-- "ラベル" -->` の形式で記述する。
    *   **修正前:** `-- HTTP (REST API) -->`
    *   **修正後:** `-- "HTTP (REST API)" -->`

### 修正過程
*   **初期エラー:** `A[Client (React/Vite)] -- HTTP (REST API) --> B(Server (Node.js/Express))` の部分でエラー。
*   **最初の試み:** 矢印のラベルを引用符で囲む。
    ```mermaid
    graph TD
        A[Client (React/Vite)] -- "HTTP (REST API)" --> B(Server (Node.js/Express))
        A -- "WebSocket (Socket.IO)" --> B
        B -- "SQLite (better-sqlite3)" --> C(Data Models)
    ```
    → これでもエラーが解消されなかった。
*   **シンプルな図での確認:** `graph TD A-->B` に置き換えてエラーが解消されることを確認。
*   **ノードテキストの追加:** `A[Client (React/Vite)]-->B(Server (Node.js/Express))` のようにノードテキストを追加した際に再度エラーが発生。
*   **ノードテキストの引用符囲み:** ノードテキストに括弧が含まれるため、`A["Client (React/Vite)"]-->B("Server (Node.js/Express)")` のように引用符で囲むことでエラーが解消された。
