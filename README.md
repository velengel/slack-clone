# Slack Clone

これはTDD（テスト駆動開発）で構築されるSlackのクローンアプリケーションです。

## 現在の機能

*   チャンネルリストの表示
*   選択したチャンネルのメッセージ表示
*   メッセージの投稿
*   メッセージへのリアクション追加
*   リアルタイムメッセージ更新 (Socket.IO)
*   リアルタイムリアクション更新 (Socket.IO)

## 技術スタック

### バックエンド
- Node.js
- Express
- TypeScript
- Socket.IO
- better-sqlite3 (SQLite クライアント)
- Vitest
- uuid (ユニークID生成)

### フロントエンド
- React
- TypeScript
- Vite
- Socket.IO Client
- Vitest
- React Testing Library

## 開発環境のセットアップ

### 1. バックエンド

`server` ディレクトリに移動して、以下のコマンドを実行します。

```bash
# serverディレクトリに移動
cd server

# 依存ライブラリのインストール
npm install

# サーバーの起動
npm start
```
サーバーは `http://localhost:3000` で起動します。

### 2. フロントエンド

`client` ディレクトリに移動して、以下のコマンドを実行します。

```bash
# clientディレクトリに移動
cd client

# 依存ライブラリのインストール
npm install

# 開発サーバーの起動
npm run dev
```
フロントエンドの開発サーバーが起動します。表示されたURLにブラウザでアクセスしてください。

## テストの実行

### バックエンドのテスト

`server` ディレクトリで以下のコマンドを実行します。

```bash
cd server
npm test
```

### フロントエンドのテスト

`client` ディレクトリで以下のコマンドを実行します。

```bash
cd client
npx vitest run
```

## トラブルシューティング

一般的な問題と解決策については、[troubleshooting.md](./troubleshooting.md) を参照してください。