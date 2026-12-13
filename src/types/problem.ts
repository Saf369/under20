export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type NeetCategory =
  | 'Arrays & Hashing'
  | 'Two Pointers'
  | 'Sliding Window'
  | 'Stack'
  | 'Binary Search'
  | 'Linked List'
  | 'Trees'
  | 'Tries'
  | 'Heap / Priority Queue'
  | 'Backtracking'
  | 'Graphs'
  | 'Advanced Graphs'
  | '1-D Dynamic Programming'
  | '2-D Dynamic Programming'
  | 'Greedy'
  | 'Intervals'
  | 'Math & Geometry'
  | 'Bit Manipulation';

export type Language = 'javascript' | 'python' | 'cpp';

export type ParamType =
  | 'value'
  | 'list'
  | 'list_array'
  | 'list_cycle'
  | 'list_random'
  | 'tree'
  | 'tree_node_val'
  | 'graph';

export type ReturnType =
  | 'value'
  | 'list'
  | 'list_random'
  | 'tree'
  | 'tree_node_val'
  | 'graph'
  | 'void_arg0'
  | 'void_list_arg0';

export type RunnerKind =
  | 'function'
  | 'class'
  | 'codec_tree'
  | 'encode_decode';

export type CompareMode =
  | 'exact'
  | 'unordered_array'
  | 'unordered_outer_array'
  | 'unordered_nested_array'
  | 'float'
  | 'two_sum'
  | 'longest_palindrome'
  | 'course_order'
  | 'alien_order'
  | 'tree_roundtrip'
  | 'encode_decode_roundtrip';

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface TestCase {
  id: string;
  label: string;
  /** Positional arguments passed to function, OR [ops, args] for class runner */
  input: unknown[];
  expected: unknown;
  isHidden?: boolean;
  note?: string;
}

export interface Problem {
  id: number; // 1..150 NeetCode 150 order
  leetcodeId: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: NeetCategory;
  recommendedMinutes: number; // <= 20
  statement: string;
  examples: ProblemExample[];
  constraints: string[];
  hints: string[];
  runnerKind: RunnerKind;
  entryName: string; // function name or class name
  paramTypes?: ParamType[];
  returnType?: ReturnType;
  compareMode: CompareMode;
  starterCode: {
    javascript: string;
    python: string;
    cpp: string;
  };
  testCases: TestCase[];
}

export type ProblemSeed = Omit<Problem, 'starterCode'> & {
  starterCode: {
    javascript: string;
    python: string;
    cpp?: string;
  };
};

export interface TestCaseResult {
  caseId: string;
  label: string;
  isHidden: boolean;
  passed: boolean;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  diffHint?: string;
  stdout?: string;
  error?: string;
  runtimeMs: number;
  timedOut?: boolean;
}

export interface RunSummary {
  language: Language;
  mode: 'sample' | 'submit';
  totalCount: number;
  passedCount: number;
  failedCount: number;
  allPassed: boolean;
  results: TestCaseResult[];
  firstFailureIndex: number; // -1 if none
  totalRuntimeMs: number;
  compileOrSetupError?: string;
}

export interface SolveRecord {
  problemId: number;
  solvedAt: string;
  bestTimeSeconds: number;
  under20: boolean;
  language: Language;
  attempts: number;
}
