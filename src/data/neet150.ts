import type { Problem } from '../types/problem';
import { PART_1_PROBLEMS } from './part1_arrays_twopointers_sliding_stack';
import { PART_2_PROBLEMS } from './part2_binsearch_linkedlist';
import { PART_3_PROBLEMS } from './part3_trees_tries_heap';
import { PART_4_PROBLEMS } from './part4_backtracking_graphs_advgraphs';
import { PART_5_PROBLEMS } from './part5_dp1_dp2';
import { PART_6_PROBLEMS } from './part6_greedy_intervals_math_bit';

export const NEET_150_PROBLEMS: Problem[] = [
  ...PART_1_PROBLEMS,
  ...PART_2_PROBLEMS,
  ...PART_3_PROBLEMS,
  ...PART_4_PROBLEMS,
  ...PART_5_PROBLEMS,
  ...PART_6_PROBLEMS,
];

export const PROBLEM_BY_ID = new Map<number, Problem>(
  NEET_150_PROBLEMS.map((p) => [p.id, p]),
);
