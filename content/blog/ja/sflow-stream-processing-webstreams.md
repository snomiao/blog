---
title: "約束を超えて：WebStreams APIによるストリーム処理"
description: "sflowがRxJSの複雑さを排除し、JavaScriptのストリームに関数型プログラミングパターンをもたらします。"
pubDate: 2026-03-01
translatedFrom: en/sflow-stream-processing-webstreams
---

*配列のようにデータを処理します。Promiseのように非同期を扱います。ストリームのようにスケールします。*

---

JavaScriptには非同期データを処理するための3つの方法があります：

1. **Promise** - 一度の値
2. **配列** - 一度に複数の値
3. **ストリーム** - 時間をかけて複数の値

ほとんどのコードは最初の2つを使用します。しかし、ストリームには真の力があります。

問題は？ストリームAPIは冗長です。RxJSは複雑です。私はもっとシンプルなものを求めていました。

## 現在のオプションの問題

### 生のWebStreams

```typescript
const readable = new ReadableStream({
  async pull(controller) {
    const data = await fetchNextChunk();
    if (data) {
      controller.enqueue(data);
    } else {
      controller.close();
    }
  }
});

const transformed = readable.pipeThrough(
  new TransformStream({
    transform(chunk, controller) {
      controller.enqueue(chunk.toUpperCase());
    }
  })
);
```

強力ですが冗長です。シンプルな変換には多すぎるボイラープレート。

### RxJS

```typescript
import { from, mergeMap, filter, toArray } from 'rxjs';

from([1, 2, 3, 4, 5]).pipe(
  mergeMap(id => from(fetch(`/api/${id}`).then(r => r.json()))),
  filter(user => user.isActive),
  toArray()
).subscribe(console.log);
```

100以上の演算子。ホット vs コールド オブザーバブル。サブスクリプション管理。急な学習曲線。

## 解決策：sflow

sflowはストリームで動作する配列メソッドを提供します：

```typescript
import { sflow } from "sflow";

await sflow([1, 2, 3, 4, 5])
  .map(async id => fetch(`/api/${id}`).then(r => r.json()))
  .filter(user => user.isActive)
  .toArray();
```

同じ結果。馴染みのあるAPI。WebStreamsの上に構築されています。

## 核心概念

### すべては非同期ファースト

すべてのメソッドは非同期関数を受け入れます：

```typescript
sflow(urls)
  .map(async url => {
    const res = await fetch(url);
    return res.json();
  })
  .filter(async data => {
    return await validate(data);
  })
  .toArray();
```

特別な非同期演算子は必要ありません。非同期関数だけです。

### チェイン可能なAPI

メソッドは`sflow<T>`を返し、流暢なチェーンを可能にします：

```typescript
sflow(data)
  .filter(x => x > 0)
  .map(x => x * 2)
  .chunk(10)
  .throttle(1000)
  .toArray();
```

### プルベースのバックプレッシャー

WebStreamsはプルベースです。消費者が準備できたときにデータが流れます。バッファオーバーフローなし。アイテムがドロップされることはありません。

```typescript
// これは数百万のアイテムを持っていてもメモリを圧倒しません
await sflow(hugeDataset)
  .map(process)
  .forEach(save)
  .run();
```

## 必要なメソッド

### 変換

```typescript
// Map: 各アイテムを変換
sflow([1, 2, 3]).map(x => x * 2);  // [2, 4, 6]

// Filter: 一致するアイテムを保持
sflow([1, 2, 3, 4]).filter(x => x % 2 === 0);  // [2, 4]

// FlatMap: マッピングしてフラット化
sflow([[1, 2], [3, 4]]).flatMap(x => x);  // [1, 2, 3, 4]

// Reduce: 単一の値に累積
sflow([1, 2, 3]).reduce((a, b) => a + b, 0);  // 6
```

### チャンク化

```typescript
// 固定サイズのチャンク
sflow([1, 2, 3, 4, 5]).chunk(2);  // [[1, 2], [3, 4], [5]]

// 時間ベースのチャンク
sflow(eventStream).chunkInterval(1000);  // 毎秒発行

// 条件付きチャンク
sflow(lines).chunkIf(line => line === "");  // 空白行で分割
```

### レート制限

```typescript
// Throttle: インターバルごとに最大1
sflow(events).throttle(100);  // 最大10/秒

// Debounce: サイレンスを待つ
sflow(keystrokes).debounce(300);  // 最後のキー入力後300ms待つ
```

### 並行処理

```typescript
// 制限付きの同時非同期操作
await sflow(urls)
  .pMap(
    async url => fetch(url).then(r => r.json()),
    { concurrency: 5 }
  )
  .toArray();
```

### 終端操作

```typescript
// すべてを収集
const array = await sflow(data).toArray();

// 最初を取得
const first = await sflow(data).toFirst();

// 最後を取得
const last = await sflow(data).toLast();

// カウント
const count = await sflow(data).toCount();

// 実行するだけ（副作用のために）
await sflow(data).forEach(save).run();
```

## 実際の例

### APIページネーション

```typescript
async function* fetchAllPages() {
  let page = 1;
  while (true) {
    const data = await fetch(`/api/items?page=${page}`).then(r => r.json());
    if (data.length === 0) break;
    yield* data;
    page++;
  }
}

const allItems = await sflow(fetchAllPages())
  .filter(item => item.isValid)
  .toArray();
```

### ログ処理

```typescript
await sflow(logFileStream)
  .lines()
  .filter(line => line.includes("ERROR"))
  .map(line => parseLogLine(line))
  .chunk(100)
  .forEach(async batch => {
    await sendToMonitoring(batch);
  })
  .run();
```

### CSVからJSONへ

```typescript
const records = await sflow(csvText)
  .lines()
  .skip(1)  // ヘッダーをスキップ
  .map(line => {
    const [name, age, email] = line.split(",");
    return { name, age: parseInt(age), email };
  })
  .filter(record => record.age >= 18)
  .toArray();
```

### レート制限付きのバッチAPI呼び出し

```typescript
await sflow(userIds)
  .chunk(50)  // 50のバッチ
  .throttle(1000)  // 1秒ごとに1バッチ
  .map(async batch => {
    return fetch("/api/users/batch", {
      method: "POST",
      body: JSON.stringify(batch)
    }).then(r => r.json());
  })
  .flatMap(results => results)
  .forEach(user => updateUI(user))
  .run();
```

### オブジェクトの変換

```typescript
// MongoDBスタイルのアンワインド
await sflow([
  { id: 1, tags: ["a", "b"] },
  { id: 2, tags: ["c"] }
])
.unwind("tags")
.toArray();
// [{ id: 1, tags: "a" }, { id: 1, tags: "b" }, { id: 2, tags: "c" }]

// 計算フィールドを追加
await sflow(users)
  .mapAddField("fullName", u => `${u.first} ${u.last}`)
  .toArray();
```

## sflow vs RxJS

| アスペクト | sflow | RxJS |
|--------|-------|------|
| 学習曲線 | 低（配列に似ている） | 高（リアクティブパラダイム） |
| バンドルサイズ | 約10KB | 約40KB |
| 非同期処理 | ネイティブ | 演算子が必要 |
| バックプレッシャー | 組み込み（WebStreams） | 手動 |
| 使用例 | データパイプライン | リアクティブUI |

**sflowを選ぶのは、以下のとき：**
- データパイプラインを処理するとき
- fetch/fileストリームで作業するとき
- 馴染みのある配列メソッドが必要なとき
- バンドルサイズが重要なとき

**RxJSを選ぶのは、以下のとき：**
- 複雑なUIイベントの調整が必要なとき
- 同じソースに複数のサブスクライバーが必要なとき
- ホットオブザーバブルが必要なとき

## インストール

```bash
npm install sflow
```

```typescript
import { sflow } from "sflow";

const result = await sflow(data)
  .map(transform)
  .filter(validate)
  .toArray();
```

## 哲学

ストリームは配列よりも難しくあるべきではありません。

WebStreams APIは強力ですが低レベルです。RxJSは包括的ですが複雑です。sflowはその中間に位置します：配列メソッドのシンプルさとストリーミングの力。

もし配列に対して`.map()`や`.filter()`が使えるなら、sflowも使えます。

---

## 試してみる

**インストール:** `npm install sflow`

**GitHub:** [github.com/snomiao/sflow](https://github.com/snomiao/sflow)

**デモ:** [sflow-examples.vercel.app](https://sflow-examples.vercel.app)

---

*Snowstar Miaoは現代JavaScriptのためのストリーム処理ツールを作成しています。*