// The macOS execution sandbox can deny LaunchServices and WindowServer before
// Chrome has a chance to connect to Playwright. Never probe it by launching Chrome.
export function interactionPolicy(platform, env) {
  if (platform === 'darwin' && env.CODEX_SANDBOX === 'seatbelt') {
    throw new Error('当前 macOS 沙盒不支持 Chrome 注册，已在启动前停止。请在获准运行浏览器的宿主环境执行交互测试。');
  }
  return {
    workers: 1,
    retries: 0,
    maxFailures: platform === 'darwin' ? 1 : 0,
  };
}

// Playwright merges CLI overrides after loading the config. Check the effective
// values before starting any workers, even for direct Playwright invocations.
export default function verifyRunPolicy(config) {
  if (config.workers !== 1 || config.maxFailures !== 1 || config.projects.some(project => project.retries !== 0)) {
    throw new Error('macOS 交互测试要求单 worker、零重试、首个失败即停止。');
  }
}
