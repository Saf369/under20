import type { Language, Problem, RunSummary, TestCase, TestCaseResult } from '../types/problem';
import { compareOutputs, formatInputDisplay, formatValue } from './comparator';
import { runJavaScriptCases, type RawExecResponse } from './jsRunner';

async function runServerCases(
  endpoint: '/api/run-python' | '/api/run-cpp',
  langLabel: string,
  code: string,
  problem: Problem,
  cases: TestCase[],
): Promise<RawExecResponse> {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        spec: {
          runnerKind: problem.runnerKind,
          entryName: problem.entryName,
          paramTypes: problem.paramTypes ?? [],
          returnType: problem.returnType ?? 'value',
        },
        cases: cases.map((c) => ({ id: c.id, input: c.input })),
      }),
    });

    if (!res.ok) {
      return {
        compileError: `${langLabel} runner unavailable (HTTP ${res.status}). Start the app with \`npm run dev\` or switch to JavaScript.`,
      };
    }

    return (await res.json()) as RawExecResponse;
  } catch (err) {
    return {
      compileError: `Could not reach ${langLabel} runner (${err instanceof Error ? err.message : String(err)}). Ensure \`npm run dev\` is running, or switch to JavaScript.`,
    };
  }
}

export async function executeProblemTests(
  problem: Problem,
  code: string,
  language: Language,
  cases: TestCase[],
  mode: 'sample' | 'submit',
): Promise<RunSummary> {
  const raw: RawExecResponse =
    language === 'javascript'
      ? await runJavaScriptCases(code, problem, cases)
      : language === 'python'
        ? await runServerCases('/api/run-python', 'Python 3', code, problem, cases)
        : await runServerCases('/api/run-cpp', 'C++ (g++)', code, problem, cases);

  if (raw.compileError) {
    return {
      language,
      mode,
      totalCount: cases.length,
      passedCount: 0,
      failedCount: cases.length,
      allPassed: false,
      results: [],
      firstFailureIndex: 0,
      totalRuntimeMs: 0,
      compileOrSetupError: raw.compileError,
    };
  }

  const rawById = new Map((raw.results ?? []).map((r) => [r.caseId, r]));
  const results: TestCaseResult[] = cases.map((tc) => {
    const execRes = rawById.get(tc.id);
    const inputDisplay = formatInputDisplay(problem, tc.input);
    const expectedDisplay = formatValue(tc.expected);

    if (!execRes) {
      return {
        caseId: tc.id,
        label: tc.label,
        isHidden: Boolean(tc.isHidden),
        passed: false,
        inputDisplay,
        expectedDisplay,
        actualDisplay: 'No output',
        error: 'Test case did not return a result.',
        runtimeMs: 0,
      };
    }

    if (execRes.error) {
      return {
        caseId: tc.id,
        label: tc.label,
        isHidden: Boolean(tc.isHidden),
        passed: false,
        inputDisplay,
        expectedDisplay,
        actualDisplay: execRes.timedOut ? 'Time Limit Exceeded' : 'Runtime Error',
        diffHint: execRes.error,
        stdout: execRes.stdout || undefined,
        error: execRes.error,
        timedOut: execRes.timedOut,
        runtimeMs: execRes.runtimeMs,
      };
    }

    const cmp = compareOutputs(problem, tc, execRes.actual);
    return {
      caseId: tc.id,
      label: tc.label,
      isHidden: Boolean(tc.isHidden),
      passed: cmp.passed,
      inputDisplay,
      expectedDisplay,
      actualDisplay: formatValue(execRes.actual),
      diffHint: cmp.diffHint,
      stdout: execRes.stdout || undefined,
      runtimeMs: execRes.runtimeMs,
    };
  });

  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.length - passedCount;
  const firstFailureIndex = results.findIndex((r) => !r.passed);
  const totalRuntimeMs = Math.round(results.reduce((acc, r) => acc + r.runtimeMs, 0) * 100) / 100;

  return {
    language,
    mode,
    totalCount: results.length,
    passedCount,
    failedCount,
    allPassed: failedCount === 0 && results.length > 0,
    results,
    firstFailureIndex,
    totalRuntimeMs,
  };
}
