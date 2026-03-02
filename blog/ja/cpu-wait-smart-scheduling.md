---
title: "CPUモニタリングによるスマートなタスクスケジューリング"
description: "cpu-waitは、マシンに余力があるときにのみ重いタスクを実行することでシステムの過負荷を防ぎます。"
pubDate: 2026-03-02
---

*待機してアイドル状態。その後、実行。*

---

あなたは何か重要な作業をしている。そしてバックグラウンドでビルドが開始される。CPUが100%に急上昇。エディタがフリーズ。あなたの忍耐が尽きる。

もっと良い方法があります。

## 問題

重いタスクがあなたのアクティブな作業と競合します：

- **ビルドプロセス** - webpack、esbuild、tscウォッチ
- **テストスイート** - 数千のユニットテスト
- **データ処理** - ETLジョブ、ログ分析
- **デプロイメント** - Dockerビルド、アセットコンパイル

直ちに実行することは：

1. **システムの遅延** - 他のすべてが影響を受ける
2. **コンテキストスイッチ** - 待つ間に作業を中断する
3. **リソース競合** - 複数の重いプロセスがCPUを競う

## 解決策: cpu-wait

CLIツールで、CPUが閾値以下になるのを待ってから実行します：

```bash
npx cpu-wait -- npm run build
```

システムがアイドル状態のときにビルドが開始されます。

## 動作方法

```
┌─────────────────────────────────────────────────────────┐
│ CPU使用率の推移                                        │
│                                                         │
│ 100% ─ ▓▓▓▓▓▓▓▓                                        │
│  80% ─ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓     ─ ─ ─ 閾値 ─ ─ ─ ─ ─   │
│  60% ─ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                              │
│  40% ─ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                    │
│  20% ─ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░            │
│   0% ─────────────────────────────────────▶            │
│                                       ↑                 │
│                               コマンドが実行される      │
└─────────────────────────────────────────────────────────┘
```

1. CPU使用率を定期的に監視
2. 使用率が閾値以下になるとタイマーを開始
3. CPUが一定時間低いままだとコマンドを実行
4. 待機中にCPUが急上昇するとタイマーをリセット

## 基本的な使い方

### アイドル状態を待ち、ビルドする

```bash
npx cpu-wait -- npm run build
```

デフォルト: CPUが60秒間< 80%になるのを待ちます。

### カスタム閾値

```bash
# CPUが50%以下になるのを待つ
npx cpu-wait --threshold 50 -- npm run build
```

### カスタム期間

```bash
# CPUが30秒間低い状態になるのを待つ
npx cpu-wait --duration 30 -- ./heavy-script.sh
```

### 組み合わせオプション

```bash
npx cpu-wait \
  --threshold 40 \
  --duration 120 \
  --interval 2 \
  --verbose \
  -- npm run test
```

## CLIオプション

| フラグ | デフォルト | 説明 |
|------|---------|-------------|
| `-t, --threshold` | 80 | CPU使用率の閾値 (%) |
| `-d, --duration` | 60 | CPUが閾値以下でいるべき時間 (秒) |
| `-i, --interval` | 5 | チェック間隔 (秒) |
| `-v, --verbose` | off | 詳細な進行状況を表示 |
| `-q, --quiet` | off | 出力をすべて抑制 |

## 実例

### 利用可能時にビルド

```bash
# 開発中: コーディングを妨げずにビルド
npx cpu-wait -- npm run build
```

### アイドル時にバックアップ

```bash
# 本当にアイドルの際にのみバックアップを実行
npx cpu-wait --threshold 30 --duration 120 -- ./backup.sh
```

### ビデオ処理

```bash
# 他の作業と競合しない
npx cpu-wait --threshold 50 -- ffmpeg -i input.mp4 -c:v libx264 output.mp4
```

### コマンドの連鎖

```bash
# リソースが空いている時に全パイプラインを実行
npx cpu-wait -- bash -c "npm test && npm run build && npm run deploy"
```

### npmスクリプト

```json
{
  "scripts": {
    "build:when-idle": "npx cpu-wait -- npm run build",
    "test:when-idle": "npx cpu-wait --threshold 70 -- npm test"
  }
}
```

## プログラムAPI

Node.jsアプリケーションでライブラリとして使用：

```typescript
import { waitCpu } from 'cpu-wait';

// デフォルトで待機
await waitCpu();
console.log('CPUが使用可能！');

// 重いコードを実行
await processData();
```

### カスタムオプション

```typescript
await waitCpu({
  threshold: 50,
  duration: 30,
  interval: 2,
  onProgress: (msg) => console.log(msg)
});
```

### 統合例

```typescript
import { waitCpu } from 'cpu-wait';

async function scheduleHeavyWork() {
  console.log('最適な条件を待っています...');
  
  await waitCpu({
    threshold: 60,
    duration: 45,
    onProgress: (message) => {
      updateStatusBar(`[CPU] ${message}`);
    }
  });
  
  console.log('重い作業を開始します...');
  await runExpensiveOperation();
}
```

## ユースケース

### CI/CDパイプライン

```yaml
# GitHub Actions: エージェント容量の待機
steps:
  - run: npx cpu-wait -- npm run build
    name: エージェント準備完了時にビルド
```

### 開発ワークフロー

```bash
# ターミナル1: アクティブな開発
vim src/app.ts

# ターミナル2: テストは入力停止を待つ
npx cpu-wait --threshold 60 -- npm test
```

### バッチ処理

```typescript
// システムを圧迫せずにファイルを処理
for (const file of files) {
  await waitCpu({ threshold: 70, duration: 10 });
  await processFile(file);
}
```

### サーバーメンテナンス

```bash
# トラフィックが少ないときにのみメンテナンスを実行
npx cpu-wait --threshold 20 --duration 300 -- ./maintenance.sh
```

### リソースキュー

```typescript
// CPUに配慮したカスタムジョブキュー
const queue = new JobQueue();

queue.process(async (job) => {
  await waitCpu({ threshold: 60 });
  return await executeJob(job);
});
```

## なぜこれ以外ではないのか

### Nice/Ioniceを使う？

`nice`はプロセスの優先度を下げますが、並行実行を防ぎません。重いタスクは即座に実行され、ただ遅くなります。`cpu-wait`はリソースが空くまで実行を完全に延期します。

### ジョブキューを使用？

ジョブキュー（Bull、Agenda）はインフラを追加します。RedisやMongoDBの依存関係があります。設定オーバーヘッド。`cpu-wait`は、セットアップ不要の単一のコマンドです。

### 夜間にCronを使う？

オフピークにスケジュールすることで予測可能な負荷に対処できますが、
- 結果を早く欲しいかもしれない
- オフピークはユーザーによって異なる
- システム負荷は予測不可能

`cpu-wait`は時間でなく実際のシステム状態に対応します。

## CPUの測定方法

ツールはすべてのコアのCPU使用率をサンプリングします：

```
総使用率 = (user + system + nice) / (user + system + nice + idle) × 100
```

サンプリングは設定された間隔で行われ（デフォルトは5秒）、平均値が閾値と比較されます。

## クロスプラットフォームサポート

以下で動作：
- **Linux** - /proc/statパース
- **macOS** - sysctlベースのサンプリング
- **Windows** - WMIクエリ

同じAPI、プラットフォームに関わらず同じ動作。

## パフォーマンスへの影響

モニタリング自体は軽量です：

- 約2MBのメモリフットプリント
- モニタリングには0.1%未満のCPU
- 単一のNode.jsプロセス
- バックグラウンドサービスなし

## インストール

```bash
# グローバル
npm install -g cpu-wait

# または直接使用
npx cpu-wait -- your-command
```

## 哲学

コンピュータは人間を待つべきです、その逆ではありません。

重いタスクは重要ですが、緊急ではないことが多いです。適切な時を待たせましょう。あなたのアクティブな作業が常に優先されます。

---

## 試してみる

**インストール:** `npm install -g cpu-wait`

**GitHub:** [github.com/snomiao/cpu-wait](https://github.com/snomiao/cpu-wait)

---

*Snowstar Miaoは開発者のワークフローを尊重するツールを作成します。*