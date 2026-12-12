import type { Problem, TestCase } from '../types/problem';

export function formatValue(val: unknown): string {
  if (val === undefined) return 'undefined';
  try {
    const str = JSON.stringify(val);
    if (str === undefined) return String(val);
    if (str.length > 400) {
      return `${str.slice(0, 397)}...`;
    }
    return str;
  } catch {
    return String(val);
  }
}

export function formatInputDisplay(problem: Problem, rawInput: unknown[]): string {
  if (problem.runnerKind === 'class') {
    const [ops, args] = rawInput as [string[], unknown[][]];
    return `ops = ${formatValue(ops)}, args = ${formatValue(args)}`;
  }
  return rawInput.map((arg) => formatValue(arg)).join(', ');
}

function canonicalKey(val: unknown): string {
  return JSON.stringify(val);
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a === null || b === null || typeof a !== typeof b) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a as Record<string, unknown>);
    const kb = Object.keys(b as Record<string, unknown>);
    if (ka.length !== kb.length) return false;
    for (const k of ka) {
      if (!deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])) {
        return false;
      }
    }
    return true;
  }
  return false;
}

function deepFloatEqual(a: unknown, b: unknown, eps = 1e-5): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) <= eps;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, i) => deepFloatEqual(item, b[i], eps));
  }
  return deepEqual(a, b);
}

function describeMismatch(expected: unknown, actual: unknown): string {
  if (actual === undefined) {
    return 'Returned undefined — check that your function returns a value.';
  }
  if (typeof expected !== typeof actual || Array.isArray(expected) !== Array.isArray(actual)) {
    return `Type mismatch: expected ${Array.isArray(expected) ? 'array' : typeof expected}, got ${Array.isArray(actual) ? 'array' : typeof actual}.`;
  }
  if (Array.isArray(expected) && Array.isArray(actual)) {
    if (expected.length !== actual.length) {
      return `Length mismatch: expected ${expected.length} item(s), got ${actual.length}.`;
    }
    for (let i = 0; i < expected.length; i++) {
      if (!deepEqual(expected[i], actual[i])) {
        return `First mismatch at index ${i}: expected ${formatValue(expected[i])}, got ${formatValue(actual[i])}.`;
      }
    }
  }
  return `Expected ${formatValue(expected)}, got ${formatValue(actual)}.`;
}

function isPalindrome(s: string): boolean {
  let l = 0;
  let r = s.length - 1;
  while (l < r) {
    if (s[l] !== s[r]) return false;
    l++;
    r--;
  }
  return true;
}

function validateCourseOrder(numCourses: number, prerequisites: number[][], expected: number[], actual: unknown): { passed: boolean; diffHint?: string } {
  if (!Array.isArray(actual)) {
    return { passed: false, diffHint: 'Expected an array of course IDs.' };
  }
  if (expected.length === 0) {
    return actual.length === 0
      ? { passed: true }
      : { passed: false, diffHint: 'Cycle exists in prerequisites; expected [].' };
  }
  if (actual.length !== numCourses) {
    return { passed: false, diffHint: `Expected ${numCourses} courses in order, got ${actual.length}.` };
  }
  const pos = new Map<number, number>();
  for (let i = 0; i < actual.length; i++) {
    const c = actual[i];
    if (typeof c !== 'number' || c < 0 || c >= numCourses || pos.has(c)) {
      return { passed: false, diffHint: `Invalid or duplicate course value: ${formatValue(c)}.` };
    }
    pos.set(c, i);
  }
  for (const [course, prereq] of prerequisites) {
    if ((pos.get(prereq) ?? 0) >= (pos.get(course) ?? 0)) {
      return { passed: false, diffHint: `Prerequisite ${prereq} must appear before course ${course}.` };
    }
  }
  return { passed: true };
}

function validateAlienOrder(words: string[], expected: string, actual: unknown): { passed: boolean; diffHint?: string } {
  if (typeof actual !== 'string') {
    return { passed: false, diffHint: 'Expected a string result.' };
  }
  if (expected === '') {
    return actual === ''
      ? { passed: true }
      : { passed: false, diffHint: 'Input has invalid/cyclic order; expected "".' };
  }
  const chars = new Set<string>();
  for (const w of words) {
    for (const ch of w) chars.add(ch);
  }
  if (actual.length !== chars.size || new Set(actual.split('')).size !== chars.size) {
    return { passed: false, diffHint: `Result must contain each unique letter (${chars.size}) exactly once.` };
  }
  for (const ch of actual) {
    if (!chars.has(ch)) {
      return { passed: false, diffHint: `Unexpected character '${ch}' not in input words.` };
    }
  }
  const rank = new Map<string, number>();
  for (let i = 0; i < actual.length; i++) rank.set(actual[i], i);

  for (let i = 0; i < words.length - 1; i++) {
    const w1 = words[i];
    const w2 = words[i + 1];
    const minLen = Math.min(w1.length, w2.length);
    for (let j = 0; j < minLen; j++) {
      if (w1[j] !== w2[j]) {
        if ((rank.get(w1[j]) ?? 0) > (rank.get(w2[j]) ?? 0)) {
          return { passed: false, diffHint: `'${w1[j]}' must come before '${w2[j]}' based on "${w1}" vs "${w2}".` };
        }
        break;
      }
    }
  }
  return { passed: true };
}

export function compareOutputs(
  problem: Problem,
  testCase: TestCase,
  actual: unknown,
): { passed: boolean; diffHint?: string } {
  const { expected, input } = testCase;

  switch (problem.compareMode) {
    case 'exact':
    case 'tree_roundtrip':
    case 'encode_decode_roundtrip': {
      const passed = deepEqual(expected, actual);
      return passed ? { passed: true } : { passed: false, diffHint: describeMismatch(expected, actual) };
    }

    case 'float': {
      const passed = deepFloatEqual(expected, actual);
      return passed
        ? { passed: true }
        : { passed: false, diffHint: `Float mismatch (tolerance 1e-5): expected ${formatValue(expected)}, got ${formatValue(actual)}.` };
    }

    case 'unordered_array': {
      if (!Array.isArray(expected) || !Array.isArray(actual)) {
        return { passed: false, diffHint: describeMismatch(expected, actual) };
      }
      if (expected.length !== actual.length) {
        return { passed: false, diffHint: `Expected ${expected.length} item(s), got ${actual.length}.` };
      }
      const expSorted = [...expected].map(canonicalKey).sort();
      const actSorted = [...actual].map(canonicalKey).sort();
      const passed = expSorted.every((v, idx) => v === actSorted[idx]);
      return passed
        ? { passed: true }
        : { passed: false, diffHint: `Elements do not match (order ignored). Expected ${formatValue(expected)}, got ${formatValue(actual)}.` };
    }

    case 'unordered_outer_array': {
      if (!Array.isArray(expected) || !Array.isArray(actual)) {
        return { passed: false, diffHint: describeMismatch(expected, actual) };
      }
      if (expected.length !== actual.length) {
        return { passed: false, diffHint: `Expected ${expected.length} item(s), got ${actual.length}.` };
      }
      const expSorted = [...expected].map(canonicalKey).sort();
      const actSorted = [...actual].map(canonicalKey).sort();
      const passed = expSorted.every((v, idx) => v === actSorted[idx]);
      return passed
        ? { passed: true }
        : { passed: false, diffHint: `Group/tuple set mismatch (outer order ignored).` };
    }

    case 'unordered_nested_array': {
      if (!Array.isArray(expected) || !Array.isArray(actual)) {
        return { passed: false, diffHint: describeMismatch(expected, actual) };
      }
      if (expected.length !== actual.length) {
        return { passed: false, diffHint: `Expected ${expected.length} group(s), got ${actual.length}.` };
      }
      const normalize = (arr: unknown[]) =>
        arr
          .map((sub) =>
            Array.isArray(sub) ? JSON.stringify([...sub].map(canonicalKey).sort()) : canonicalKey(sub),
          )
          .sort();
      const expNorm = normalize(expected);
      const actNorm = normalize(actual);
      const passed = expNorm.every((v, idx) => v === actNorm[idx]);
      return passed
        ? { passed: true }
        : { passed: false, diffHint: `Nested groups do not match (inner & outer order ignored).` };
    }

    case 'two_sum': {
      const nums = input[0] as number[];
      const target = input[1] as number;
      if (!Array.isArray(actual) || actual.length !== 2) {
        return { passed: false, diffHint: 'Expected an array of 2 indices.' };
      }
      const [i, j] = actual as number[];
      if (
        typeof i !== 'number' ||
        typeof j !== 'number' ||
        i < 0 ||
        j < 0 ||
        i >= nums.length ||
        j >= nums.length ||
        i === j
      ) {
        return { passed: false, diffHint: `Invalid index pair [${i}, ${j}] for array length ${nums.length}.` };
      }
      if (nums[i] + nums[j] !== target) {
        return { passed: false, diffHint: `nums[${i}] + nums[${j}] = ${nums[i] + nums[j]}, expected ${target}.` };
      }
      return { passed: true };
    }

    case 'longest_palindrome': {
      const s = input[0] as string;
      const expStr = expected as string;
      if (typeof actual !== 'string') {
        return { passed: false, diffHint: 'Expected a string.' };
      }
      if (!isPalindrome(actual)) {
        return { passed: false, diffHint: `"${actual}" is not a palindrome.` };
      }
      if (!s.includes(actual)) {
        return { passed: false, diffHint: `"${actual}" is not a substring of "${s}".` };
      }
      if (actual.length !== expStr.length) {
        return { passed: false, diffHint: `Expected max palindrome length ${expStr.length}, got length ${actual.length} ("${actual}").` };
      }
      return { passed: true };
    }

    case 'course_order': {
      return validateCourseOrder(input[0] as number, input[1] as number[][], expected as number[], actual);
    }

    case 'alien_order': {
      return validateAlienOrder(input[0] as string[], expected as string, actual);
    }

    default: {
      const passed = deepEqual(expected, actual);
      return passed ? { passed: true } : { passed: false, diffHint: describeMismatch(expected, actual) };
    }
  }
}
