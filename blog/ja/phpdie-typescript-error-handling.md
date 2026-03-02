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
const value