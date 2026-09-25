import type { Reporter, TestCase, TestError, TestResult, TestStep } from '@playwright/test/reporter';

export default class RedactingReporter implements Reporter {
  private redact(value: string): string {
    return [process.env.KYSANA_EMAIL, process.env.KYSANA_PASSWORD]
      .filter((secret): secret is string => Boolean(secret))
      .reduce((text, secret) => text.replaceAll(secret, '[REDACTED]'), value);
  }

  private cleanError(error?: TestError): void {
    if (!error) return;
    if (error.message) error.message = this.redact(error.message);
    if (error.stack) error.stack = this.redact(error.stack);
    if (error.snippet) error.snippet = this.redact(error.snippet);
  }

  onStepBegin(_test: TestCase, _result: TestResult, step: TestStep): void {
    step.title = this.redact(step.title);
  }

  onStepEnd(_test: TestCase, _result: TestResult, step: TestStep): void {
    step.title = this.redact(step.title);
    this.cleanError(step.error);
  }

  onTestEnd(_test: TestCase, result: TestResult): void {
    result.errors.forEach(error => this.cleanError(error));
  }

  onError(error: TestError): void {
    this.cleanError(error);
  }
}
