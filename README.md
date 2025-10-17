# Slack Clone

これはTDD（テスト駆動開発）で構築されるSlackのクローンアプリケーションです。

## 技術スタック

### バックエンド
- Node.js
- Express
- TypeScript
- Socket.IO
- Vitest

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
