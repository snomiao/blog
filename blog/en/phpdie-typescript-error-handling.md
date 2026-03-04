---
title: "PHP's `or die()` in TypeScript (With Proper Type Narrowing)"
description: "A tiny utility that brings PHP's inline error handling pattern to TypeScript - and makes the type system happy."
pubDate: 2026-03-01
tags: ["typescript", "javascript", "patterns"]
---

*Sometimes the old ways are the best ways.*

---

PHP has a pattern that TypeScript developers secretly envy:

```php
$config = getenv('API_KEY') or die('Missing API_KEY');
```

One line. Get the value or crash with a message. No if statements. No try-catch. Just inline error handling.

I brought this to TypeScript.

## The Pattern

```typescript
import { DIE } from "phpdie";

const apiKey = process.env.API_KEY ?? DIE("Missing API_KEY");
// TypeScript knows apiKey is string, not string | undefined
```

That's it. If `API_KEY` is undefined, the program crashes with "Missing API_KEY". If it exists, you get the value with proper type narrowing.

## Why This Works

The magic is the `never` return type:

```typescript
export function DIE(reason?: string | Error): never {
  if (typeof reason === "string") {
    const err = new Error(reason);
    throw err.stack;
  }
  throw reason;
}
```

`never` tells TypeScript: "This function never returns normally." The compiler uses this for **type narrowing**.

When you write:
```typescript
const value = possiblyUndefined ?? DIE("error");
```

TypeScript thinks:
1. If `possiblyUndefined` is defined → return it
2. If `possiblyUndefined` is undefined → `DIE()` runs, which never returns
3. Therefore, after this line, `value` must be the defined type

No more `string | undefined`. Just `string`.

## Real Usage

### Environment Variables

```typescript
const config = {
  apiKey: process.env.API_KEY ?? DIE("Missing API_KEY"),
  dbUrl: process.env.DATABASE_URL ?? DIE("Missing DATABASE_URL"),
  port: parseInt(process.env.PORT ?? DIE("Missing PORT")),
};
// All fields are guaranteed non-undefined
```

### Fetch Chains

```typescript
const response = await fetch(url) ?? DIE("Fetch failed");
const data = await response.json() ?? DIE("Invalid JSON");
const user = data.users[0] ?? DIE("No users found");
// Each step is validated inline
```

### Object Access

```typescript
const settings = config.settings ?? DIE("Missing settings");
const theme = settings.theme ?? DIE("Missing theme");
// No nested if-statements
```

## The DIES Variant

Want to show a UI alert before dying?

```typescript
import { DIES } from "phpdie";

const value = getValue() ?? DIES(alert, "Something went wrong!");
// Shows alert, then throws
```

`DIES` calls your function first, then throws:

```typescript
export function DIES(alertFn: Function, ...args: any[]): never {
  alertFn(...args);
  throw new Error("DIES", { cause: args });
}
```

Works with any alert function:
- `alert()` for browser
- `console.error()` for logging
- `toast.error()` for UI libraries
- `Sentry.captureException()` for monitoring

## Comparison

### Without phpdie

```typescript
const apiKey = process.env.API_KEY;
if (!apiKey) {
  throw new Error("Missing API_KEY");
}
// Now apiKey is string

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error("Missing DATABASE_URL");
}
// Now dbUrl is string
```

8 lines for 2 variables.

### With phpdie

```typescript
const apiKey = process.env.API_KEY ?? DIE("Missing API_KEY");
const dbUrl = process.env.DATABASE_URL ?? DIE("Missing DATABASE_URL");
```

2 lines. Same type safety.

## Installation

```bash
npm install phpdie
```

```typescript
import { DIE, DIES } from "phpdie";
```

## When to Use

**Good for:**
- Required environment variables
- Configuration validation
- Early-exit assertions
- Pipeline-style code

**Not for:**
- Recoverable errors (use try-catch)
- User-facing errors (use proper error handling)
- Libraries (let consumers handle errors)

## The Philosophy

Sometimes the simplest solution is the best.

PHP's `or die()` pattern has been around for decades. It's not sophisticated. It's not "clean architecture." But it works.

TypeScript's type system is powerful enough to make this pattern type-safe. `never` is the key - it tells the compiler "this branch terminates here."

Embrace the simple patterns. Make them type-safe. Ship code.

---

## Try It

**Install:** `npm install phpdie`

**GitHub:** [github.com/snomiao/phpdie](https://github.com/snomiao/phpdie)

```typescript
const answer = getAnswer() ?? DIE("No answer found");
```

---

*Snowstar Miao occasionally appreciates PHP.*
