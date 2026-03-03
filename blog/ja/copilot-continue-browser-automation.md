---
title: "ブラウザでAIコーディングアシスタントを自動化する"
description: "copilot-continue.user.jsが中断を自動処理してGitHub Copilotを無人で動作させ続ける方法。"
pubDate: 2026-03-02
---

*AIに作業を続けさせる。*

---

あなたはVS Code WebでGitHub Copilotを使用しています。複雑な問題に取り組んでいます。席を外します。戻ってきます。

「Copilotがこの問題にしばらく取り組んでいます。続けますか？」

そこに座って、ボタンをクリックするのを待っていました。数分または数時間が無駄になりました。

## 問題点

GitHub Copilotがこれを中断します：

- **長時間作業** - 長時間の作業後、「続ける？」のプロンプト
- **許可リクエスト** - 「タスクの実行を許可しますか？」の確認
- **サービスエラー** - 「モデルが利用できません。再試行しますか？」のメッセージ
- **リポジトリアクセス** - 「許可」ダイアログ

それぞれが人的介入を必要とし、それぞれが進行を停止させます。

無人のワークフロー - 夜間処理、CI環境、自動テスト - では、これらの中断が障害となります。

## 解決策: copilot-continue.user.js

適切なボタンを自動でクリックするユーザースクリプト：

```javascript
// 簡略化された動作：
setInterval(() => {
  if (page.contains("Continue?")) clickButton("Continue");
  if (page.contains("Grant")) clickButton("Grant");
  if (page.contains("Try Again")) clickButton("Try Again");
}, 1000);
```

Copilotは動作を続けます。あなたは他のことを続けます。

## 動作方法

このスクリプトはユーザースクリプトマネージャー（Tampermonkey、Violentmonkey、Greasemonkey）で動きます。

毎秒、以下を行います：

1. 既知の中断メッセージをページでスキャン
2. 適切なアクションボタンを特定
3. 自動でクリック
4. コンソールにアクションを記録

### 検出されたパターン

**続行プロンプト:**
- 「Copilotがこの問題にしばらく取り組んでいます」
- 「ターミナルでコマンドを実行」
- 「反復を続けますか？」
- 「タスクの実行を許可しますか？」
- 「テストの実行を許可しますか？」

**許可リクエスト:**
- リポジトリアクセスダイアログ → 「許可」をクリック

**エラー回復:**
- 「モデルが予期せず応答を返さなかった」→ 「再試行」をクリック
- 「言語モデルが利用できない」→ 自動再試行
- 3回の失敗した再試行後→ ページ更新

## インストール

### ステップ1: ユーザースクリプトマネージャーをインストール

以下から選びます：
- [Tampermonkey](https://www.tampermonkey.net/) - 推奨
- [Violentmonkey](https://violentmonkey.github.io/)
- [Greasemonkey](https://www.greasespot.net/) (Firefox)

### ステップ2: スクリプトをインストール

以下に移動：
```
https://raw.githubusercontent.com/snomiao/copilot-continue.user.js/main/copilot-continue.user.js
```

あなたのユーザースクリプトマネージャーがインストールを促します。

以上です。VS Code Web環境で自動で動作します。

## 使用例

### 夜間処理

```
10:00 PM - 複雑なリファクタリングタスクを開始
10:05 PM - 就寝
8:00 AM - 完了した作業で目覚める
```

スクリプトがなければ、最初の「続ける？」プロンプトでCopilotは停止します。

### バッチ操作

複数のリポジトリでCopilotを動かす：

```bash
for repo in repos/*; do
  open "https://github.dev/$repo"
  #