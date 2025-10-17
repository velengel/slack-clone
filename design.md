# Slack Clone - 設計ドキュメント

このドキュメントは、TDD（テスト駆動開発）で構築されているSlackクローンアプリケーションの現在の設計とアーキテクチャについて説明します。

## 1. 全体アーキテクチャ

本アプリケーションは、クライアントとサーバーが分離されたモノレポ構成のWebアプリケーションです。RESTful APIとWebSocket (Socket.IO) を用いて通信を行います。

```mermaid
graph TD
    A["Client (React/Vite)"] -- "HTTP (REST API)" --> B("Server (Node.js/Express)")
    A -- "WebSocket (Socket.IO)" --> B
    B -- "SQLite (better-sqlite3)" --> C("Data Models")
```

## 2. 技術スタックと選択理由

### バックエンド
*   **Node.js / Express:** JavaScript/TypeScriptで統一された開発環境を提供し、軽量で高速なAPIサーバーを構築するため。
*   **TypeScript:** 型安全性を提供し、大規模なアプリケーション開発におけるコードの品質と保守性を向上させるため。
*   **Socket.IO:** クライアントとサーバー間のリアルタイム双方向通信を容易に実装するため。チャットアプリケーションの核となる機能に不可欠。
*   **Vitest:** 高速なユニットテストフレームワークとして、TDDサイクルを効率的に回すため。
*   **uuid:** メッセージやその他のエンティティにユニークなIDを確実に割り当てるため。
*   **better-sqlite3:** Node.js の最新バージョンとの互換性が高く、同期 API を提供するため、データ永続化層の実装を簡素化し、テスト環境での安定性を向上させるため。

### フロントエンド
*   **React:** 宣言的なUI構築とコンポーネントベースのアプローチにより、複雑なUIを効率的に開発するため。
*   **TypeScript:** フロントエンドでも型安全性と開発体験の向上を図るため。
*   **Vite:** 高速な開発サーバーとビルドプロセスを提供し、開発効率を最大化するため。
*   **Socket.IO Client:** バックエンドのSocket.IOサーバーとのリアルタイム通信を確立するため。
*   **Vitest / React Testing Library:** コンポーネントの振る舞いをテストし、UIの変更に強いテストを記述するため。

## 3. バックエンドの設計

### ドメインモデル
アプリケーションの中核となるエンティティは以下の通りです。
*   **`User`:** `id`, `name` を持つユーザー情報。
*   **`Channel`:** `id`, `name` を持つチャンネル情報。
*   **`Message`:** `id`, `text`, `userId`, `channelId`, `createdAt`, `reactions?` を持つメッセージ情報。
*   **`Reaction`:** `id`, `emoji`, `userId`, `messageId`, `createdAt` を持つリアクション情報。

これらのモデルは、`src/domain/models` ディレクトリに配置され、ビジネスロジックとバリデーションを含みます。

### データ永続化 (SQLite with better-sqlite3)
データストアとして `better-sqlite3` を使用した SQLite データベースを採用しています。これにより、開発初期段階での手軽さと、本番環境への移行の容易さを両立しています。
*   `SqliteStore` クラスがデータベース操作を抽象化し、`User`, `Channel`, `Message`, `Reaction` のデータを永続化します。
*   `runMigrations` メソッドにより、アプリケーション起動時に必要なテーブルが自動的に作成されます。
*   テスト環境ではインメモリデータベース (`:memory:`) を使用し、テストの分離と高速化を図っています。

### APIエンドポイント
Express を使用して以下の RESTful API エンドポイントを提供します。
*   `GET /api/channels`: 全てのチャンネルリストを取得。
*   `GET /api/channels/:channelId/messages`: 特定のチャンネルのメッセージリストを取得。各メッセージには関連するリアクションも含まれます。
*   `POST /api/channels/:channelId/messages`: 特定のチャンネルに新しいメッセージを投稿。
*   `POST /api/messages/:messageId/reactions`: 特定のメッセージにリアクションを追加。
*   `DELETE /api/messages/:messageId/reactions/:reactionId`: 特定のメッセージからリアクションを削除。

### リアルタイム通信 (Socket.IO)
*   `io.on('connection')`: クライアントからの接続を処理。
*   `socket.on('joinRoom', (room))` / `socket.on('leaveRoom', (room))`: クライアントが特定のチャンネル（ルーム）に参加/離脱するイベントを処理。
*   `io.to(channelId).emit('newMessage', newMessage)`: `POST /api/channels/:channelId/messages` で新しいメッセージが投稿された際、そのチャンネルに参加している全てのクライアントに `newMessage` イベントをブロードキャスト。
*   `io.to(message.channelId).emit('reactionAdded', newReaction)`: リアクションが追加された際、該当チャンネルのクライアントに `reactionAdded` イベントをブロードキャスト。
*   `io.to(message.channelId).emit('reactionRemoved', { messageId, reactionId })`: リアクションが削除された際、該当チャンネルのクライアントに `reactionRemoved` イベントをブロードキャスト。

## 4. フロントエンドの設計

### コンポーネント構成
*   **`App.tsx`:** アプリケーションのメインコンポーネント。状態管理（チャンネル、選択中のチャンネル、メッセージ）とAPI/Socket.IO連携を担います。メッセージとリアクションのリアルタイム更新ロジックもここに集約されています。
*   **`ChannelList.tsx`:** チャンネルの一覧を表示し、チャンネル選択イベントを親コンポーネントに通知します。
*   **`MessageList.tsx`:** 選択されたチャンネルのメッセージ一覧を表示します。各メッセージに関連するリアクションも表示し、リアクション追加ボタンを提供します。
*   **`MessageInput.tsx`:** メッセージ入力フォームと送信ボタンを提供し、メッセージ送信イベントを親コンポーネントに通知します。

### API連携とリアルタイム更新
*   `App.tsx` 内の `useEffect` フックを使用して、コンポーネントのマウント時や `selectedChannelId` の変更時にバックエンドAPIからデータをフェッチします。メッセージフェッチ時には、関連するリアクションも取得します。
*   `socket.io-client` を使用してバックエンドのSocket.IOサーバーに接続し、`newMessage`, `reactionAdded`, `reactionRemoved` イベントをリッスンしてメッセージリストとリアクションをリアルタイムで更新します。
*   Vite の `server.proxy` 設定により、`/api` へのリクエストはバックエンドサーバーに転送されます。

## 5. 重要な概念と前提

*   **TDD (テスト駆動開発):** 各機能はテストを先行して実装されており、コードの品質と信頼性を高めています。
*   **永続化データストア:** `better-sqlite3` を使用した SQLite データベースにより、サーバーを再起動してもデータが永続化されます。
*   **認証機能の未実装:** 現在、ユーザー認証機能は実装されていません。メッセージ投稿時やリアクション追加時の `userId` はフロントエンドでハードコードされており、セキュリティ上の考慮はされていません。
*   **基本的なエラーハンドリング:** API呼び出しやSocket.IO通信におけるエラーハンドリングは基本的なコンソールログに留まっています。本番環境ではより堅牢なエラー処理が必要です。
*   **UI/UX:** 現在のUIは最小限の機能を提供するためのものであり、デザインやユーザーエクスペリエンスは今後のフェーズで改善される予定です。