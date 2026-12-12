import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { PROBLEM_BY_ID } from '../src/data/neet150';
import { executeProblemTests } from '../src/runner/executeTests';

describe('JavaScript test runner & failing case diagnostics', () => {
  it('passes all test cases for a correct Two Sum solution and captures stdout', async () => {
    const p = PROBLEM_BY_ID.get(3)!; // Two Sum
    const code = `
      var twoSum = function(nums, target) {
        console.log("checking", nums.length);
        const map = new Map();
        for (let i = 0; i < nums.length; i++) {
          const need = target - nums[i];
          if (map.has(need)) return [map.get(need), i];
          map.set(nums[i], i);
        }
      };
    `;
    const summary = await executeProblemTests(p, code, 'javascript', p.testCases, 'submit');
    expect(summary.allPassed).toBe(true);
    expect(summary.passedCount).toBe(p.testCases.length);
    expect(summary.firstFailureIndex).toBe(-1);
    expect(summary.results[0].stdout).toContain('checking 4');
  });

  it('detects failing edge cases and reports exact diffReason and firstFailureIndex', async () => {
    const p = PROBLEM_BY_ID.get(3)!; // Two Sum
    // Buggy solution that reuses same element index when nums[i] * 2 === target
    const buggySelfReuse = `
      var twoSum = function(nums, target) {
        for (let i = 0; i < nums.length; i++) {
          for (let j = 0; j < nums.length; j++) {
            if (nums[i] + nums[j] === target) return [i, j];
          }
        }
      };
    `;
    const summary = await executeProblemTests(p, buggySelfReuse, 'javascript', p.testCases, 'submit');
    expect(summary.allPassed).toBe(false);
    expect(summary.failedCount).toBeGreaterThanOrEqual(2);
    expect(summary.firstFailureIndex).toBe(1); // Case 2: [3, 2, 4], 6 returns [0, 0]
    expect(summary.results[1].passed).toBe(false);
    expect(summary.results[1].diffHint).toContain('Invalid index pair');
    expect(summary.results[2].passed).toBe(false);
  });

  it('handles syntax errors cleanly', async () => {
    const p = PROBLEM_BY_ID.get(1)!;
    const summary = await executeProblemTests(p, 'var containsDuplicate = ( => {', 'javascript', p.testCases, 'sample');
    expect(summary.allPassed).toBe(false);
    expect(summary.compileOrSetupError).toBeTruthy();
  });

  it('handles Linked List, Tree, LCA, Clone Graph, Class, and Codec runners', async () => {
    // Reverse Linked List (#35)
    const rev = PROBLEM_BY_ID.get(35)!;
    const revRes = await executeProblemTests(
      rev,
      `var reverseList = function(head) { let prev = null, cur = head; while (cur) { const nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; } return prev; };`,
      'javascript',
      rev.testCases,
      'submit',
    );
    expect(revRes.allPassed).toBe(true);

    // LCA of BST (#52)
    const lca = PROBLEM_BY_ID.get(52)!;
    const lcaRes = await executeProblemTests(
      lca,
      `var lowestCommonAncestor = function(root, p, q) { while (root) { if (p.val < root.val && q.val < root.val) root = root.left; else if (p.val > root.val && q.val > root.val) root = root.right; else return root; } };`,
      'javascript',
      lca.testCases,
      'submit',
    );
    expect(lcaRes.allPassed).toBe(true);

    // Clone Graph (#82) - rejects returning original reference!
    const cloneP = PROBLEM_BY_ID.get(82)!;
    const badCloneRes = await executeProblemTests(
      cloneP,
      `var cloneGraph = function(node) { return node; };`,
      'javascript',
      [cloneP.testCases[0]],
      'sample',
    );
    expect(badCloneRes.allPassed).toBe(false);
    expect(badCloneRes.results[0].error).toContain('original node references');

    const goodCloneRes = await executeProblemTests(
      cloneP,
      `var cloneGraph = function(node) {
        if (!node) return null;
        const map = new Map();
        function dfs(n) {
          if (map.has(n)) return map.get(n);
          const copy = new Node(n.val);
          map.set(n, copy);
          for (const nb of n.neighbors) copy.neighbors.push(dfs(nb));
          return copy;
        }
        return dfs(node);
      };`,
      'javascript',
      cloneP.testCases,
      'submit',
    );
    expect(goodCloneRes.allPassed).toBe(true);

    // MinStack (#22)
    const minStack = PROBLEM_BY_ID.get(22)!;
    const msRes = await executeProblemTests(
      minStack,
      `class MinStack {
        constructor() { this.st = []; this.mins = []; }
        push(v) { this.st.push(v); this.mins.push(this.mins.length ? Math.min(v, this.mins[this.mins.length - 1]) : v); }
        pop() { this.st.pop(); this.mins.pop(); }
        top() { return this.st[this.st.length - 1]; }
        getMin() { return this.mins[this.mins.length - 1]; }
      }`,
      'javascript',
      minStack.testCases,
      'submit',
    );
    expect(msRes.allPassed).toBe(true);

    // Codec (#60)
    const codec = PROBLEM_BY_ID.get(60)!;
    const codecRes = await executeProblemTests(
      codec,
      `class Codec {
        serialize(root) {
          const out = [];
          const dfs = (n) => { if (!n) { out.push('N'); return; } out.push(String(n.val)); dfs(n.left); dfs(n.right); };
          dfs(root);
          return out.join(',');
        }
        deserialize(data) {
          const vals = data.split(',');
          let i = 0;
          const dfs = () => {
            if (vals[i] === 'N') { i++; return null; }
            const node = new TreeNode(Number(vals[i++]));
            node.left = dfs();
            node.right = dfs();
            return node;
          };
          return dfs();
        }
      }`,
      'javascript',
      codec.testCases,
      'submit',
    );
    expect(codecRes.allPassed).toBe(true);
  });
});

describe('Python 3 harness verification', () => {
  const harnessPath = path.resolve(process.cwd(), 'server/py_harness.py');

  it('executes Python Solution class, ListNode, and reports errors cleanly', () => {
    const rev = PROBLEM_BY_ID.get(35)!;
    const payload = {
      code: `
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None
        curr = head
        while curr:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt
        return prev
`,
      spec: {
        runnerKind: rev.runnerKind,
        entryName: rev.entryName,
        paramTypes: rev.paramTypes ?? [],
        returnType: rev.returnType ?? 'value',
      },
      cases: rev.testCases.map((c) => ({ id: c.id, input: c.input })),
    };

    const stdout = execFileSync('python3', [harnessPath], {
      input: JSON.stringify(payload),
      encoding: 'utf-8',
    });
    const parsed = JSON.parse(stdout);
    expect(parsed.results).toHaveLength(rev.testCases.length);
    expect(parsed.results[0].actual).toEqual([5, 4, 3, 2, 1]);
    expect(parsed.results[2].actual).toEqual([]);
  });
});
