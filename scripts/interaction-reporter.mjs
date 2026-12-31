import { writeFileSync } from 'node:fs';
import { basename } from 'node:path';

function failureKind(error) {
  const text = error?.message || '';
  if (/browserType\.launch|Failed to launch/i.test(text)) return 'launch';
  if (/context or browser has been closed|browser has disconnected/i.test(text)) return 'disconnected';
  if (/timed out|timeout/i.test(text)) return 'timeout';
  if (/expect\(/.test(text)) return 'assertion';
  return 'other';
}

// Use Playwright IDs, not titles or suite order, to match collection to execution.
// Store only allowlisted fields. No raw browser command, URLs, steps or error messages.
export default class InteractionReporter {
  constructor(file) {
    this.file = typeof file === 'string' ? file : process.env.RADISHUI_INTERACTION_REPORT;
    this.report = { tests: [], results: [], status: 'running', browsers: [] };
    this.partial = { stdout: '', stderr: '' };
  }

  printsToStdio() { return true; }

  save() {
    writeFileSync(this.file, JSON.stringify(this.report, null, 2) + '\n');
  }

  onBegin(config, suite) {
    this.report.playwright = config.version;
    this.report.startedAt = new Date().toISOString();
    this.report.tests = suite.allTests().map(({ id, location }) => ({
      id, file: basename(location.file), line: location.line, column: location.column,
    }));
    this.save();
  }

  onTestBegin(test) {
    this.report.active = test.id;
    this.lastStep = undefined;
    this.save();
  }

  onStepBegin(test, _result, step) {
    if (!step.location || !['expect', 'pw:api', 'test.step'].includes(step.category)) return;
    this.lastStep = { category: step.category, line: step.location.line, column: step.location.column };
  }

  onTestEnd(test, result) {
    const item = { id: test.id, status: result.status, retry: result.retry, durationMs: result.duration };
    if (result.status !== 'passed' && result.status !== 'skipped') {
      item.failure = failureKind(result.error);
      item.lastStep = this.lastStep;
      console.error(`[交互测试] ${basename(test.location.file)}:${test.location.line} ${item.status} (${item.failure})`);
    }
    this.report.results.push(item);
    delete this.report.active;
    this.save();
  }

  onError(error) {
    this.report.error = failureKind(error);
    this.save();
  }

  onStdOut(chunk) { this.consume('stdout', chunk); }
  onStdErr(chunk) { this.consume('stderr', chunk); }

  consume(stream, chunk) {
    const lines = (this.partial[stream] + chunk.toString()).split(/\r?\n/);
    this.partial[stream] = lines.pop().slice(-512);
    for (const line of lines) {
      if (stream === 'stderr') this.browserLog(line);
      else this.marker(line);
    }
  }

  browserLog(line) {
    // pw:browser logs the main process before the transport connects. Older or
    // different log formats must leave observations unknown rather than infer them.
    const event = /^(?:\S+Z\s+)?pw:browser\s+(.+)$/.exec(line)?.[1];
    if (!event) return;
    const launch = /^<launched> pid=(\d+)$/.exec(event);
    if (launch) {
      this.report.browsers.push({ pid: Number(launch[1]), launchedAt: new Date().toISOString(), exit: null });
      this.save();
      return;
    }
    const exit = /^\[pid=(\d+)\] <process did exit: exitCode=(null|-?\d+), signal=(null|SIG[A-Z0-9]+)>$/.exec(event);
    if (!exit) return;
    const browser = this.report.browsers.find(item => item.pid === Number(exit[1]));
    if (!browser) return;
    browser.exit = {
      at: new Date().toISOString(), code: exit[2] === 'null' ? null : Number(exit[2]),
      signal: exit[3] === 'null' ? null : exit[3],
    };
    this.save();
  }

  marker(line) {
    const event = /^radishui-browser (connected|teardown|disconnected) (\d{13}) ([\d.]*)$/.exec(line);
    if (!event) return;
    this.report.connection ??= {};
    this.report.connection[event[1] + 'At'] = new Date(Number(event[2])).toISOString();
    if (event[1] === 'connected') this.report.connection.version = event[3];
    this.save();
  }

  onEnd(result) {
    this.report.status = result.status;
    this.report.durationMs = result.duration;
    this.report.endedAt = new Date().toISOString();
    this.save();
  }
}
