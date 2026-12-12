import type { Problem, TestCase } from '../types/problem';

export interface RawExecCaseResult {
  caseId: string;
  actual: unknown;
  stdout: string;
  error?: string;
  timedOut?: boolean;
  runtimeMs: number;
}

export interface RawExecResponse {
  compileError?: string;
  results?: RawExecCaseResult[];
}

const WORKER_PRELUDE = `
class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

class RandomNode {
  constructor(val = 0, next = null, random = null) {
    this.val = val;
    this.next = next;
    this.random = random;
  }
}

class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

class GraphNode {
  constructor(val = 0, neighbors = []) {
    this.val = val;
    this.neighbors = neighbors;
  }
}

function buildList(arr) {
  if (!arr || arr.length === 0) return null;
  const dummy = new ListNode(0);
  let cur = dummy;
  for (const v of arr) {
    cur.next = new ListNode(v);
    cur = cur.next;
  }
  return dummy.next;
}

function serializeList(head, limit = 2000) {
  const res = [];
  const seen = new Set();
  let cur = head;
  while (cur !== null && cur !== undefined) {
    if (seen.has(cur)) {
      res.push("__CYCLE__");
      break;
    }
    seen.add(cur);
    res.push(cur.val);
    cur = cur.next;
    if (res.length > limit) {
      res.push("__TRUNCATED__");
      break;
    }
  }
  return res;
}

function buildListCycle(spec) {
  const [arr, pos] = spec;
  if (!arr || arr.length === 0) return null;
  const nodes = arr.map((v) => new ListNode(v));
  for (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];
  if (typeof pos === "number" && pos >= 0 && pos < nodes.length) {
    nodes[nodes.length - 1].next = nodes[pos];
  }
  return nodes[0];
}

function buildListRandom(pairs) {
  if (!pairs || pairs.length === 0) return null;
  const nodes = pairs.map((p) => new RandomNode(p[0]));
  for (let i = 0; i < nodes.length - 1; i++) nodes[i].next = nodes[i + 1];
  for (let i = 0; i < pairs.length; i++) {
    if (pairs[i][1] !== null && pairs[i][1] !== undefined) {
      nodes[i].random = nodes[pairs[i][1]];
    }
  }
  return nodes[0];
}

function serializeListRandom(head, origSet) {
  if (!head) return [];
  const nodes = [];
  const idxMap = new Map();
  let cur = head;
  while (cur) {
    if (idxMap.has(cur)) break;
    if (origSet && origSet.has(cur)) {
      throw new Error("Returned node references original input list instead of deep copy");
    }
    idxMap.set(cur, nodes.length);
    nodes.push(cur);
    cur = cur.next;
  }
  return nodes.map((n) => [
    n.val,
    n.random && idxMap.has(n.random) ? idxMap.get(n.random) : null,
  ]);
}

function buildTree(arr) {
  if (!arr || arr.length === 0 || arr[0] === null) return null;
  const root = new TreeNode(arr[0]);
  const q = [root];
  let i = 1;
  while (q.length > 0 && i < arr.length) {
    const node = q.shift();
    if (i < arr.length && arr[i] !== null) {
      node.left = new TreeNode(arr[i]);
      q.push(node.left);
    }
    i++;
    if (i < arr.length && arr[i] !== null) {
      node.right = new TreeNode(arr[i]);
      q.push(node.right);
    }
    i++;
  }
  return root;
}

function findTreeNode(root, val) {
  if (!root) return null;
  if (root.val === val) return root;
  return findTreeNode(root.left, val) || findTreeNode(root.right, val);
}

function serializeTree(root) {
  if (!root) return [];
  const res = [];
  const q = [root];
  while (q.length > 0) {
    const node = q.shift();
    if (node === null || node === undefined) {
      res.push(null);
    } else {
      res.push(node.val);
      q.push(node.left ?? null);
      q.push(node.right ?? null);
    }
  }
  while (res.length > 0 && res[res.length - 1] === null) res.pop();
  return res;
}

function buildGraph(adj) {
  if (!adj || adj.length === 0) return { node: null, origSet: new Set() };
  const nodes = adj.map((_, i) => new GraphNode(i + 1));
  for (let i = 0; i < adj.length; i++) {
    nodes[i].neighbors = adj[i].map((n) => nodes[n - 1]);
  }
  return { node: nodes[0], origSet: new Set(nodes) };
}

function serializeGraph(node, origSet) {
  if (!node) return [];
  const visited = new Map();
  const q = [node];
  while (q.length > 0) {
    const cur = q.shift();
    if (visited.has(cur.val)) continue;
    if (origSet && origSet.has(cur)) {
      throw new Error("Returned graph contains original node references instead of deep copy");
    }
    visited.set(cur.val, cur);
    for (const nb of cur.neighbors || []) {
      if (!visited.has(nb.val)) q.push(nb);
    }
  }
  const maxVal = Math.max(...visited.keys());
  const out = [];
  for (let i = 1; i <= maxVal; i++) {
    const n = visited.get(i);
    out.push(n ? (n.neighbors || []).map((nb) => nb.val) : []);
  }
  return out;
}

function cloneJson(v) {
  return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
}

function convertArgs(rawArgs, paramTypes) {
  const converted = [];
  const roots = [];
  const origSet = new Set();
  for (let i = 0; i < rawArgs.length; i++) {
    const ptype = paramTypes && paramTypes[i] ? paramTypes[i] : "value";
    const raw = rawArgs[i];
    if (ptype === "list") {
      converted.push(buildList(raw));
    } else if (ptype === "list_array") {
      converted.push((raw || []).map((arr) => buildList(arr)));
    } else if (ptype === "list_cycle") {
      converted.push(buildListCycle(raw));
    } else if (ptype === "list_random") {
      const head = buildListRandom(raw);
      let cur = head;
      while (cur) {
        origSet.add(cur);
        cur = cur.next;
      }
      converted.push(head);
    } else if (ptype === "tree") {
      const r = buildTree(raw);
      roots.push(r);
      converted.push(r);
    } else if (ptype === "tree_node_val") {
      let target = null;
      for (const r of roots) {
        target = findTreeNode(r, raw);
        if (target) break;
      }
      converted.push(target);
    } else if (ptype === "graph") {
      const g = buildGraph(raw);
      for (const n of g.origSet) origSet.add(n);
      converted.push(g.node);
    } else {
      converted.push(cloneJson(raw));
    }
  }
  return { converted, origSet };
}

function convertReturn(res, convertedArgs, returnType, origSet) {
  const rtype = returnType || "value";
  if (rtype === "list") return serializeList(res);
  if (rtype === "list_random") return serializeListRandom(res, origSet);
  if (rtype === "tree") return serializeTree(res);
  if (rtype === "tree_node_val") return res ? res.val : null;
  if (rtype === "graph") return serializeGraph(res, origSet);
  if (rtype === "void_arg0") return cloneJson(convertedArgs[0]);
  if (rtype === "void_list_arg0") return serializeList(convertedArgs[0]);
  return res === undefined ? undefined : JSON.parse(JSON.stringify(res));
}
`;

function buildExecutorScript(code: string, spec: {
  runnerKind: string;
  entryName: string;
  paramTypes: string[];
  returnType: string;
}): string {
  const usesRandomNode = spec.paramTypes.includes('list_random');
  const nodeAlias = usesRandomNode ? 'const Node = RandomNode;' : 'const Node = GraphNode;';

  return `
"use strict";
${WORKER_PRELUDE}
${nodeAlias}

function __runCases(cases, spec) {
  let __logs = [];
  const console = {
    log: (...args) => __logs.push(args.map((a) => {
      try { return typeof a === "string" ? a : JSON.stringify(a); }
      catch { return String(a); }
    }).join(" ")),
    warn: (...args) => __logs.push(args.join(" ")),
    error: (...args) => __logs.push(args.join(" ")),
  };

  ${code}

  function resolveFunction(name) {
    try {
      const fn = eval(name);
      if (typeof fn === "function") return fn;
    } catch {}
    try {
      if (typeof Solution === "function") {
        const sol = new Solution();
        if (typeof sol[name] === "function") return sol[name].bind(sol);
      }
    } catch {}
    throw new Error("Could not find function or Solution method '" + name + "'.");
  }

  function resolveClass(name) {
    try {
      const cls = eval(name);
      if (typeof cls === "function") return cls;
    } catch {}
    throw new Error("Could not find class '" + name + "'.");
  }

  const results = [];
  for (const tc of cases) {
    __logs = [];
    const t0 = performance.now();
    let actual = undefined;
    let error = undefined;
    try {
      if (spec.runnerKind === "class") {
        const Cls = resolveClass(spec.entryName);
        const [ops, opArgs] = tc.input;
        const inst = new Cls(...opArgs[0]);
        const out = [null];
        for (let i = 1; i < ops.length; i++) {
          const method = ops[i];
          if (typeof inst[method] !== "function") {
            throw new Error("Method '" + method + "' not found on " + spec.entryName);
          }
          const r = inst[method](...opArgs[i]);
          out.push(r === undefined ? null : JSON.parse(JSON.stringify(r)));
        }
        actual = out;
      } else if (spec.runnerKind === "codec_tree") {
        let serializeFn, deserializeFn;
        try {
          const CodecCls = eval(spec.entryName);
          if (typeof CodecCls === "function") {
            const c = new CodecCls();
            serializeFn = c.serialize.bind(c);
            deserializeFn = c.deserialize.bind(c);
          }
        } catch {}
        if (!serializeFn) {
          serializeFn = resolveFunction("serialize");
          deserializeFn = resolveFunction("deserialize");
        }
        const root = buildTree(tc.input[0]);
        const encoded = serializeFn(root);
        const decoded = deserializeFn(encoded);
        actual = serializeTree(decoded);
      } else if (spec.runnerKind === "encode_decode") {
        const encodeFn = resolveFunction("encode");
        const decodeFn = resolveFunction("decode");
        const encoded = encodeFn(cloneJson(tc.input[0]));
        actual = decodeFn(encoded);
      } else {
        const fn = resolveFunction(spec.entryName);
        const { converted, origSet } = convertArgs(tc.input, spec.paramTypes);
        const res = fn(...converted);
        actual = convertReturn(res, converted, spec.returnType, origSet);
      }
    } catch (e) {
      error = e instanceof Error ? (e.name + ": " + e.message) : String(e);
    }
    const elapsed = Math.round((performance.now() - t0) * 100) / 100;
    results.push({
      caseId: tc.id,
      actual,
      stdout: __logs.join("\\n"),
      error,
      timedOut: false,
      runtimeMs: elapsed,
    });
  }
  return results;
}
`;
}

export async function runJavaScriptCases(
  code: string,
  problem: Problem,
  cases: TestCase[],
  timeoutMs = 2500,
): Promise<RawExecResponse> {
  const spec = {
    runnerKind: problem.runnerKind,
    entryName: problem.entryName,
    paramTypes: problem.paramTypes ?? [],
    returnType: problem.returnType ?? 'value',
  };

  let scriptBody: string;
  try {
    scriptBody = buildExecutorScript(code, spec);
  } catch (err) {
    return { compileError: err instanceof Error ? err.message : String(err) };
  }

  // Fallback for non-Worker test environments (like jsdom)
  if (typeof Worker === 'undefined') {
    try {
      const factory = new Function(
        'cases',
        'spec',
        `${scriptBody}\nreturn __runCases(cases, spec);`,
      );
      const results = factory(
        cases.map((c) => ({ id: c.id, input: c.input })),
        spec,
      ) as RawExecCaseResult[];
      return { results };
    } catch (err) {
      return { compileError: err instanceof Error ? `${err.name}: ${err.message}` : String(err) };
    }
  }

  const workerCode = `
self.onmessage = function(e) {
  const { cases, spec } = e.data;
  try {
    ${scriptBody}
    const results = __runCases(cases, spec);
    self.postMessage({ results });
  } catch (err) {
    self.postMessage({
      compileError: err instanceof Error ? (err.name + ": " + err.message) : String(err),
    });
  }
};
`;

  const blob = new Blob([workerCode], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);

  return new Promise<RawExecResponse>((resolve) => {
    const worker = new Worker(url);
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        results: cases.map((c) => ({
          caseId: c.id,
          actual: undefined,
          stdout: '',
          error: `Time Limit Exceeded (>${timeoutMs}ms) — check for infinite loops or suboptimal time complexity.`,
          timedOut: true,
          runtimeMs: timeoutMs,
        })),
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(event.data as RawExecResponse);
    };

    worker.onerror = (event) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        compileError: event.message || 'Syntax or runtime error while loading JavaScript code.',
      });
    };

    worker.postMessage({
      cases: cases.map((c) => ({ id: c.id, input: c.input })),
      spec,
    });
  });
}
