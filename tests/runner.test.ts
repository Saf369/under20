import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { PROBLEM_BY_ID } from '../src/data/neet150';
import { executeProblemTests } from '../src/runner/executeTests';
import { compareOutputs } from '../src/runner/comparator';
import { runCppWithGpp } from '../server/cppRunner';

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

describe('C++ g++ compiler & harness verification', () => {
  it('compiles and runs Two Sum, captures stdout, and reports failing cases', async () => {
    const p = PROBLEM_BY_ID.get(3)!;
    const out = await runCppWithGpp({
      code: `
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        cout << "n=" << nums.size() << endl;
        unordered_map<int, int> seen;
        for (int i = 0; i < (int)nums.size(); ++i) {
            int need = target - nums[i];
            if (seen.count(need)) return {seen[need], i};
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
      spec: {
        runnerKind: p.runnerKind,
        entryName: p.entryName,
        paramTypes: p.paramTypes ?? [],
        returnType: p.returnType ?? 'value',
      },
      cases: p.testCases.map((c) => ({ id: c.id, input: c.input })),
    });
    expect(out.compileError).toBeUndefined();
    const results = out.results as Array<{ caseId: string; actual: unknown; stdout: string; error?: string }>;
    expect(results).toHaveLength(p.testCases.length);
    expect(results[0].stdout).toContain('n=4');
    p.testCases.forEach((tc, i) => {
      expect(compareOutputs(p, tc, results[i].actual).passed).toBe(true);
    });
  });

  it('handles C++ ListNode*, TreeNode* LCA, GraphNode*, void in-place, and MinStack', async () => {
    const rev = PROBLEM_BY_ID.get(35)!;
    const lca = PROBLEM_BY_ID.get(52)!;
    const cloneP = PROBLEM_BY_ID.get(82)!;
    const rot = PROBLEM_BY_ID.get(136)!;
    const ms = PROBLEM_BY_ID.get(22)!;

    const [revOut, lcaOut, badClone, rotOut, msOut] = await Promise.all([
      runCppWithGpp({
        code: `
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        while (head) {
            ListNode* nxt = head->next;
            head->next = prev;
            prev = head;
            head = nxt;
        }
        return prev;
    }
};`,
        spec: { runnerKind: rev.runnerKind, entryName: rev.entryName, paramTypes: rev.paramTypes ?? [], returnType: rev.returnType ?? 'value' },
        cases: rev.testCases.map((c) => ({ id: c.id, input: c.input })),
      }),
      runCppWithGpp({
        code: `
class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        while (root) {
            if (p->val < root->val && q->val < root->val) root = root->left;
            else if (p->val > root->val && q->val > root->val) root = root->right;
            else return root;
        }
        return nullptr;
    }
};`,
        spec: { runnerKind: lca.runnerKind, entryName: lca.entryName, paramTypes: lca.paramTypes ?? [], returnType: lca.returnType ?? 'value' },
        cases: lca.testCases.map((c) => ({ id: c.id, input: c.input })),
      }),
      runCppWithGpp({
        code: `class Solution { public: Node* cloneGraph(Node* node) { return node; } };`,
        spec: { runnerKind: cloneP.runnerKind, entryName: cloneP.entryName, paramTypes: cloneP.paramTypes ?? [], returnType: cloneP.returnType ?? 'value' },
        cases: [{ id: cloneP.testCases[0].id, input: cloneP.testCases[0].input }],
      }),
      runCppWithGpp({
        code: `
class Solution {
public:
    void rotate(vector<vector<int>>& matrix) {
        int n = matrix.size();
        for (int i = 0; i < n; ++i)
            for (int j = i + 1; j < n; ++j)
                swap(matrix[i][j], matrix[j][i]);
        for (auto& row : matrix) reverse(row.begin(), row.end());
    }
};`,
        spec: { runnerKind: rot.runnerKind, entryName: rot.entryName, paramTypes: rot.paramTypes ?? [], returnType: rot.returnType ?? 'value' },
        cases: rot.testCases.map((c) => ({ id: c.id, input: c.input })),
      }),
      runCppWithGpp({
        code: `
class MinStack {
    vector<pair<int,int>> st;
public:
    MinStack() {}
    void push(int val) { st.push_back({val, st.empty() ? val : min(val, st.back().second)}); }
    void pop() { st.pop_back(); }
    int top() { return st.back().first; }
    int getMin() { return st.back().second; }
};`,
        spec: { runnerKind: ms.runnerKind, entryName: ms.entryName, paramTypes: [], returnType: 'value' },
        cases: ms.testCases.map((c) => ({ id: c.id, input: c.input })),
      }),
    ]);

    expect((revOut.results as Array<{ actual: unknown }>)[0].actual).toEqual([5, 4, 3, 2, 1]);
    expect((lcaOut.results as Array<{ actual: unknown }>)[0].actual).toBe(6);
    expect((badClone.results as Array<{ error?: string }>)[0].error).toContain('original node references');
    expect((rotOut.results as Array<{ actual: unknown }>)[0].actual).toEqual([[7, 4, 1], [8, 5, 2], [9, 6, 3]]);
    expect((msOut.results as Array<{ actual: unknown }>)[0].actual).toEqual([null, null, null, null, -3, null, 0, -2]);
  }, 20000);

  it('reports clean C++ compiler errors with user line numbers', async () => {
    const p = PROBLEM_BY_ID.get(1)!;
    const out = await runCppWithGpp({
      code: `class Solution {\npublic:\n    bool containsDuplicate(vector<int>& nums) {\n        return undefined_symbol;\n    }\n};`,
      spec: { runnerKind: p.runnerKind, entryName: p.entryName, paramTypes: p.paramTypes ?? [], returnType: p.returnType ?? 'value' },
      cases: [{ id: 'c1', input: p.testCases[0].input }],
    });
    expect(out.compileError).toBeTruthy();
    expect(out.compileError).toContain('solution.cpp:4:');
  });
});
