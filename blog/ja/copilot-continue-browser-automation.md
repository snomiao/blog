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

毎秒、