---
title: "Smart Task Scheduling with CPU Monitoring"
description: "How cpu-wait prevents system overload by running heavy tasks only when your machine has capacity."
pubDate: 2026-03-02
tags: ["javascript", "performance", "cli"]
---

*Wait for idle. Then execute.*

---

You're working on something important. In the background, a build kicks off. CPU spikes to 100%. Your editor freezes. Your patience runs out.

There's a better way.

## The Problem

Heavy tasks compete with your active work:

- **Build processes** - webpack, esbuild, tsc watching
- **Test suites** - thousands of unit tests
- **Data processing** - ETL jobs, log analysis
- **Deployments** - Docker builds, asset compilation

Running them immediately means:

1. **System slowdown** - Everything else suffers
2. **Context switching** - You stop working while waiting
3. **Resource conflicts** - Multiple heavy processes fight for CPU

## The Solution: cpu-wait

A CLI tool that waits for CPU to drop below a threshold before executing:

```bash
npx cpu-wait -- npm run build
```

The build starts only when your system is idle.

## How It Works

```
┌─────────────────────────────────────────────────────────┐
│ CPU Usage Over Time                                     │
│                                                         │
│ 100% ─ ▓▓▓▓▓▓▓▓                                        │
│  80% ─ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓     ─ ─ ─ threshold ─ ─ ─ ─ ─   │
│  60% ─ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                              │
│  40% ─ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                    │
│  20% ─ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░            │
│   0% ─────────────────────────────────────▶            │
│                                       ↑                 │
│                               Command executes          │
└─────────────────────────────────────────────────────────┘
```

1. Monitor CPU usage at intervals
2. When usage drops below threshold, start a timer
3. If CPU stays low for the duration, execute command
4. If CPU spikes during wait, reset timer

## Basic Usage

### Wait for Idle, Then Build

```bash
npx cpu-wait -- npm run build
```

Default: Wait for CPU < 80% for 60 seconds.

### Custom Threshold

```bash
# Wait for CPU below 50%
npx cpu-wait --threshold 50 -- npm run build
```

### Custom Duration

```bash
# Wait for CPU to be low for 30 seconds
npx cpu-wait --duration 30 -- ./heavy-script.sh
```

### Combined Options

```bash
npx cpu-wait \
  --threshold 40 \
  --duration 120 \
  --interval 2 \
  --verbose \
  -- npm run test
```

## CLI Options

| Flag | Default | Description |
|------|---------|-------------|
| `-t, --threshold` | 80 | CPU usage threshold (%) |
| `-d, --duration` | 60 | How long CPU must stay below threshold (s) |
| `-i, --interval` | 5 | Check interval (s) |
| `-v, --verbose` | off | Show detailed progress |
| `-q, --quiet` | off | Suppress all output |

## Real-World Examples

### Build When Available

```bash
# Development: build without interrupting coding
npx cpu-wait -- npm run build
```

### Backup When Idle

```bash
# Run backup only when system is truly idle
npx cpu-wait --threshold 30 --duration 120 -- ./backup.sh
```

### Video Processing

```bash
# Don't compete with other work
npx cpu-wait --threshold 50 -- ffmpeg -i input.mp4 -c:v libx264 output.mp4
```

### Chained Commands

```bash
# Run entire pipeline when resources are free
npx cpu-wait -- bash -c "npm test && npm run build && npm run deploy"
```

### npm Scripts

```json
{
  "scripts": {
    "build:when-idle": "npx cpu-wait -- npm run build",
    "test:when-idle": "npx cpu-wait --threshold 70 -- npm test"
  }
}
```

## Programmatic API

Use as a library in Node.js applications:

```typescript
import { waitCpu } from 'cpu-wait';

// Wait with defaults
await waitCpu();
console.log('CPU is available!');

// Run your heavy code
await processData();
```

### Custom Options

```typescript
await waitCpu({
  threshold: 50,
  duration: 30,
  interval: 2,
  onProgress: (msg) => console.log(msg)
});
```

### Integration Example

```typescript
import { waitCpu } from 'cpu-wait';

async function scheduleHeavyWork() {
  console.log('Waiting for optimal conditions...');
  
  await waitCpu({
    threshold: 60,
    duration: 45,
    onProgress: (message) => {
      updateStatusBar(`[CPU] ${message}`);
    }
  });
  
  console.log('Starting heavy work...');
  await runExpensiveOperation();
}
```

## Use Cases

### CI/CD Pipelines

```yaml
# GitHub Actions: Wait for agent capacity
steps:
  - run: npx cpu-wait -- npm run build
    name: Build when agent is ready
```

### Development Workflow

```bash
# In terminal 1: Active development
vim src/app.ts

# In terminal 2: Tests wait for you to stop typing
npx cpu-wait --threshold 60 -- npm test
```

### Batch Processing

```typescript
// Process files without overwhelming the system
for (const file of files) {
  await waitCpu({ threshold: 70, duration: 10 });
  await processFile(file);
}
```

### Server Maintenance

```bash
# Run maintenance only during low traffic
npx cpu-wait --threshold 20 --duration 300 -- ./maintenance.sh
```

### Resource Queuing

```typescript
// Custom job queue with CPU awareness
const queue = new JobQueue();

queue.process(async (job) => {
  await waitCpu({ threshold: 60 });
  return await executeJob(job);
});
```

## Why Not Just...

### Use Nice/Ionice?

`nice` lowers process priority but doesn't prevent concurrent execution. Your heavy task still runs immediately, just slower. `cpu-wait` defers execution entirely until resources are free.

### Use a Job Queue?

Job queues (Bull, Agenda) add infrastructure. Redis or MongoDB dependencies. Configuration overhead. `cpu-wait` is a single command with zero setup.

### Use Cron at Night?

Scheduling at off-hours works for predictable loads but:
- You might need results sooner
- Off-hours vary by user
- System load is unpredictable

`cpu-wait` responds to actual system state, not time.

## How CPU is Measured

The tool samples CPU usage across all cores:

```
Total Usage = (user + system + nice) / (user + system + nice + idle) × 100
```

Sampling happens at the configured interval (default: 5 seconds). The average is compared against your threshold.

## Cross-Platform Support

Works on:
- **Linux** - /proc/stat parsing
- **macOS** - sysctl-based sampling
- **Windows** - WMI queries

Same API, same behavior across platforms.

## Performance Impact

The monitoring itself is lightweight:

- ~2MB memory footprint
- <0.1% CPU for monitoring
- Single Node.js process
- No background services

## Installation

```bash
# Global
npm install -g cpu-wait

# Or use directly
npx cpu-wait -- your-command
```

## The Philosophy

Computers should wait for humans, not the other way around.

Heavy tasks are important, but they're rarely urgent. Let them wait for the right moment. Your active work always gets priority.

---

## Try It

**Install:** `npm install -g cpu-wait`

**GitHub:** [github.com/snomiao/cpu-wait](https://github.com/snomiao/cpu-wait)

---

*Snowstar Miao builds tools that respect developer workflow.*
