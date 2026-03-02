---
title: "PHPの`or die()`をTypeScriptで（適切な型ナロイング付き）"
description: "PHPのインラインエラーハンドリングパターンをTypeScriptに導入し、型システムも満足させる小さなユーティリティ。"
pubDate: 2026-03-01
---

*時には古い方法が最善である場合もあります。*

---

PHPには、TypeScriptの開発者がひそかにうらやむパターンがあります：

```php
$config = getenv('API_KEY') or die('Missing API_KEY');
```

1行で、値を取得するかメッセージとともにクラッシュするか。if文もなければ、try-catchもない。ただインラインでのエラーハンドリング。

これをTypeScriptに持ち込みました。

## パターン

```typescript
import { DIE } from "phpdie";

const apiKey = process.env.API_KEY ?? DIE("Missing API_KEY");
// TypeScriptはapiKeyがstringであり、string | undefinedではないことを知っています
```

これだけです。`API_KEY`が未定義の場合、プログラムは「Missing API_KEY」と共にクラッシュします。存在する場合は、適切な型ナロイングで値を取得します。

## これが機能する理由

魔法は`never`型の戻り値にあります：

```typescript
export function DIE(reason?: string | Error): never {
  if (typeof reason === "string") {
    const err = new Error(reason);
    throw err.stack;
  }
  throw reason;
}
```

`never`はTypeScriptに「この関数は通常の方法で戻ることがない」と伝えます。コンパイラはこれを**型ナロイング**に使用します。

以下を書くと：
```typescript
const value = possiblyUndefined ?? DIE("error");
```

TypeScriptは以下と考えます：
1. `possiblyUndefined`が定義されている場合 → それを返す
2. `possiblyUndefined`が未定義の場合 → `DIE()`が実行され、決して戻らない
3. したがって、この行の後、`value`は定義済みの型である必要がある

もはや`string | undefined`ではなく、ただの`string`です。

## 実際の使用例

### 環境変数

```typescript
const config = {
  apiKey: process.env.API_KEY ?? DIE("Missing API_KEY"),
  dbUrl: process.env.DATABASE_URL ?? DIE("Missing DATABASE_URL"),
  port: parseInt(process.env.PORT ?? DIE("Missing PORT")),
};
// すべてのフィールドが未定義でないことが保証されます
```

### フェッチチェーン

```typescript
const response = await fetch(url) ?? DIE("Fetch failed");
const data = await response.json() ?? DIE("Invalid JSON");
const user = data.users[0] ?? DIE("No users found");
// 各ステップがインラインで検証されます
```

### オブジェクトアクセス

```typescript
const settings = config.settings ?? DIE("Missing settings");
const theme = settings.theme ?? DIE("Missing theme");
// ネストされたif文はありません
```

## DIESバリアント

UIアラートを表示してから停止したいですか？

```typescript
import { DIES } from "phpdie";

const value = getValue() ?? DIES(alert, "Something went wrong!");
// アラートを表示してからスロー
```

`DIES`は最初に関数を呼び出してからスローします：

```typescript
export function DIES(alertFn: Function, ...args: any[]): never {
  alertFn(...args);
  throw new Error("DIES", { cause: args });
}
```

どのアラート関数でも動作します：
- ブラウザ用の`alert()`
- ログ用の`console.error()`
- UIライブラリ用の`toast.error()`
- モニタリング用の`Sentry.captureException()`

## 比較

### phpdieなし

```typescript
const apiKey = process.env.API_KEY;
if (!apiKey) {
  throw new Error("Missing API_KEY");
}
// これでapiKeyはstring

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error("Missing DATABASE_URL");
}
// これでdbUrlはstring
```

2つの変数で8行。

### phpdieあり

```typescript
const apiKey = process.env.API_KEY ?? DIE("Missing API_KEY");
const dbUrl = process.env.DATABASE_URL ?? DIE("Missing DATABASE_URL");
```

2行。同じ型安全性。

## インストール

```bash
npm install phpdie
```

```typescript
import { DIE, DIES } from "phpdie";
```

## 使用する場合

**適している用途：**
- 必須の環境変数
- 設定の検証
- 早期終了のアサーション
- パイプラインスタイルのコード

**不適な用途：**
- 回復可能なエラー（try-catchを使用）
- ユーザー向けのエラー（適切なエラーハンドリングを使用）
- ライブラリ（消費者にエラー処理を任せる）

## 哲学

時には最もシンプルな解決策が最善です。

PHPの`or die()`パターンは何十年も存在しています。洗練されていません。「クリーンアーキテクチャ」でもありません。しかし、うまく機能します。

TypeScriptの型システムはこのパターンを型安全にするほど強力です。`never`がその鍵で、コンパイラに「この分岐はここで終了する」と伝えます。

シンプルなパターンを受け入れ、型安全にし、コードをリリースしましょう。

---

## 試してみてください

**インストール:** `npm install phpdie`

**GitHub:** [github.com/snomiao/phpdie](https://github.com/snomiao/phpdie)

```typescript
const answer = getAnswer() ?? DIE("No answer found");
```

---

*Snowstar Miaoは時折PHPを評価しています。*