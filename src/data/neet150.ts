import type { Problem, ProblemSeed } from '../types/problem';
import { CPP_STARTERS } from './cppStarters';
import { PART_1_PROBLEMS } from './part1_arrays_twopointers_sliding_stack';
import { PART_2_PROBLEMS } from './part2_binsearch_linkedlist';
import { PART_3_PROBLEMS } from './part3_trees_tries_heap';
import { PART_4_PROBLEMS } from './part4_backtracking_graphs_advgraphs';
import { PART_5_PROBLEMS } from './part5_dp1_dp2';
import { PART_6_PROBLEMS } from './part6_greedy_intervals_math_bit';

const SEEDS: ProblemSeed[] = [
  ...PART_1_PROBLEMS,
  ...PART_2_PROBLEMS,
  ...PART_3_PROBLEMS,
  ...PART_4_PROBLEMS,
  ...PART_5_PROBLEMS,
  ...PART_6_PROBLEMS,
];

export const NEET_150_PROBLEMS: Problem[] = SEEDS.map((seed) => ({
  ...seed,
  starterCode: {
    javascript: seed.starterCode.javascript,
    python: seed.starterCode.python,
    cpp: seed.starterCode.cpp ?? CPP_STARTERS[seed.id] ?? '',
  },
}));

export const PROBLEM_BY_ID = new Map<number, Problem>(
  NEET_150_PROBLEMS.map((p) => [p.id, p]),
);
