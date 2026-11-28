#!/usr/bin/env node
import { run } from "./run";

run(process.argv.slice(2)).then(
  (result) => {
    if (result.stdout) process.stdout.write(result.stdout.endsWith("\n") ? result.stdout : result.stdout + "\n");
    if (result.stderr) process.stderr.write(result.stderr.endsWith("\n") ? result.stderr : result.stderr + "\n");
    process.exitCode = result.code;
  },
  (err: unknown) => {
    process.stderr.write(`kumply: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exitCode = 2;
  }
);
