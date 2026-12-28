import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { interactionPolicy } from './interaction-policy.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const playwright = fileURLToPath(import.meta.resolve('@playwright/test/cli'));
const macShards = 4;

export function interactionPlan(platform, args) {
  if (platform !== 'darwin' || args.length) return [args];
  // Fully parallel enables test-level sharding. Each child still has ONE worker,
  // and the parent waits for it to exit before starting the next browser.
  return Array.from({ length: macShards }, (_, i) => [
    '--fully-parallel', '--workers=1', '--max-failures=1', '--retries=0',
    `--shard=${i + 1}/${macShards}`,
  ]);
}

function execute(command, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, env, stdio: 'inherit' });
    let interrupted;
    const stop = signal => {
      interrupted = signal;
      child.kill(signal);
    };
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    child.once('error', reject);
    child.once('close', (code, signal) => {
      process.off('SIGINT', stop);
      process.off('SIGTERM', stop);
      if (interrupted || signal || code !== 0) {
        reject(new Error(`${command} 退出异常 (${interrupted || signal || code})，停止后续任务。`));
      } else {
        resolve();
      }
    });
  });
}

export async function runInteraction({ platform, env, args, run = execute }) {
  interactionPolicy(platform, env);
  const batches = interactionPlan(platform, args);
  if (!args.includes('--list')) {
    await run('npm', ['run', 'build', '--workspace', '@radishintelligence/radish-ui-docs'], env);
  }
  for (const [i, flags] of batches.entries()) {
    if (batches.length > 1) console.log(`[交互测试] 第 ${i + 1}/${batches.length} 组`);
    await run(process.execPath, [playwright, 'test', '--config', 'playwright.config.mjs', ...flags], env);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await runInteraction({ platform: process.platform, env: process.env, args: process.argv.slice(2) });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
