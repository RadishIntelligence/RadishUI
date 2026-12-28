import { writeFileSync } from 'node:fs';
import { basename } from 'node:path';

// Use Playwright IDs, not titles or suite order, to match collection to execution.
export default class InteractionReporter {
  constructor(file = process.env.RADISHUI_INTERACTION_REPORT) {
    this.file = typeof file === 'string' ? file : process.env.RADISHUI_INTERACTION_REPORT;
    this.report = { tests: [], results: [], status: 'running' };
  }

  printsToStdio() { return true; }

  save() {
    writeFileSync(this.file, JSON.stringify(this.report, null, 2) + '\n');
  }

  onBegin(_config, suite) {
    this.report.tests = suite.allTests().map(({ id, location }) => ({
      id, file: basename(location.file), line: location.line, column: location.column,
    }));
    this.save();
  }

  onTestEnd(test, result) {
    this.report.results.push({ id: test.id, status: result.status, retry: result.retry, durationMs: result.duration });
    this.save();
  }

  onEnd(result) {
    this.report.status = result.status;
    this.report.durationMs = result.duration;
    this.save();
  }
}
