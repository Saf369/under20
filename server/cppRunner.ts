import { execFile, type ExecException } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PRELUDE_PATH = path.resolve(__dirname, 'cpp_prelude.hpp');

export interface CppRunSpec {
  runnerKind: 'function' | 'class' | 'codec_tree' | 'encode_decode';
  entryName: string;
  paramTypes: string[];
  returnType: string;
}

export interface CppCaseInput {
  id: string;
  input: unknown[];
}

function buildClassDispatcher(entryName: string): string {
  switch (entryName) {
    case 'MinStack':
      return `
      MinStack inst;
      for (size_t i = 1; i < ops.size(); ++i) {
        const string& op = ops[i];
        const auto& a = op_args[i];
        if (op == "push") { inst.push((int)a.arr[0].i); out.arr.push_back(JsonVal(nullptr)); }
        else if (op == "pop") { inst.pop(); out.arr.push_back(JsonVal(nullptr)); }
        else if (op == "top") { out.arr.push_back(JsonVal(inst.top())); }
        else if (op == "getMin") { out.arr.push_back(JsonVal(inst.getMin())); }
        else throw runtime_error("Unknown MinStack method: " + op);
      }`;
    case 'TimeMap':
      return `
      TimeMap inst;
      for (size_t i = 1; i < ops.size(); ++i) {
        const string& op = ops[i];
        const auto& a = op_args[i];
        if (op == "set") { inst.set(a.arr[0].s, a.arr[1].s, (int)a.arr[2].i); out.arr.push_back(JsonVal(nullptr)); }
        else if (op == "get") { out.arr.push_back(JsonVal(inst.get(a.arr[0].s, (int)a.arr[1].i))); }
        else throw runtime_error("Unknown TimeMap method: " + op);
      }`;
    case 'LRUCache':
      return `
      LRUCache inst((int)op_args[0].arr[0].i);
      for (size_t i = 1; i < ops.size(); ++i) {
        const string& op = ops[i];
        const auto& a = op_args[i];
        if (op == "get") { out.arr.push_back(JsonVal(inst.get((int)a.arr[0].i))); }
        else if (op == "put") { inst.put((int)a.arr[0].i, (int)a.arr[1].i); out.arr.push_back(JsonVal(nullptr)); }
        else throw runtime_error("Unknown LRUCache method: " + op);
      }`;
    case 'Trie':
      return `
      Trie inst;
      for (size_t i = 1; i < ops.size(); ++i) {
        const string& op = ops[i];
        const auto& a = op_args[i];
        if (op == "insert") { inst.insert(a.arr[0].s); out.arr.push_back(JsonVal(nullptr)); }
        else if (op == "search") { out.arr.push_back(JsonVal(inst.search(a.arr[0].s))); }
        else if (op == "startsWith") { out.arr.push_back(JsonVal(inst.startsWith(a.arr[0].s))); }
        else throw runtime_error("Unknown Trie method: " + op);
      }`;
    case 'WordDictionary':
      return `
      WordDictionary inst;
      for (size_t i = 1; i < ops.size(); ++i) {
        const string& op = ops[i];
        const auto& a = op_args[i];
        if (op == "addWord") { inst.addWord(a.arr[0].s); out.arr.push_back(JsonVal(nullptr)); }
        else if (op == "search") { out.arr.push_back(JsonVal(inst.search(a.arr[0].s))); }
        else throw runtime_error("Unknown WordDictionary method: " + op);
      }`;
    case 'KthLargest':
      return `
      vector<int> init_nums;
      for (const auto& el : op_args[0].arr[1].arr) init_nums.push_back((int)el.i);
      KthLargest inst((int)op_args[0].arr[0].i, init_nums);
      for (size_t i = 1; i < ops.size(); ++i) {
        const string& op = ops[i];
        const auto& a = op_args[i];
        if (op == "add") { out.arr.push_back(JsonVal(inst.add((int)a.arr[0].i))); }
        else throw runtime_error("Unknown KthLargest method: " + op);
      }`;
    case 'Twitter':
      return `
      Twitter inst;
      for (size_t i = 1; i < ops.size(); ++i) {
        const string& op = ops[i];
        const auto& a = op_args[i];
        if (op == "postTweet") { inst.postTweet((int)a.arr[0].i, (int)a.arr[1].i); out.arr.push_back(JsonVal(nullptr)); }
        else if (op == "getNewsFeed") {
          auto feed = inst.getNewsFeed((int)a.arr[0].i);
          out.arr.push_back(JsonCodec<vector<int>>::to(feed));
        }
        else if (op == "follow") { inst.follow((int)a.arr[0].i, (int)a.arr[1].i); out.arr.push_back(JsonVal(nullptr)); }
        else if (op == "unfollow") { inst.unfollow((int)a.arr[0].i, (int)a.arr[1].i); out.arr.push_back(JsonVal(nullptr)); }
        else throw runtime_error("Unknown Twitter method: " + op);
      }`;
    case 'MedianFinder':
      return `
      MedianFinder inst;
      for (size_t i = 1; i < ops.size(); ++i) {
        const string& op = ops[i];
        const auto& a = op_args[i];
        if (op == "addNum") { inst.addNum((int)a.arr[0].i); out.arr.push_back(JsonVal(nullptr)); }
        else if (op == "findMedian") { out.arr.push_back(JsonVal(inst.findMedian())); }
        else throw runtime_error("Unknown MedianFinder method: " + op);
      }`;
    case 'DetectSquares':
      return `
      DetectSquares inst;
      for (size_t i = 1; i < ops.size(); ++i) {
        const string& op = ops[i];
        const auto& a = op_args[i];
        vector<int> pt;
        for (const auto& el : a.arr[0].arr) pt.push_back((int)el.i);
        if (op == "add") { inst.add(pt); out.arr.push_back(JsonVal(nullptr)); }
        else if (op == "count") { out.arr.push_back(JsonVal(inst.count(pt))); }
        else throw runtime_error("Unknown DetectSquares method: " + op);
      }`;
    default:
      return `throw runtime_error("Unsupported C++ class: ${entryName}");`;
  }
}

function buildMainCpp(userCode: string, spec: CppRunSpec): string {
  const usesRandomNode = spec.paramTypes.includes('list_random');
  const macroHeader = usesRandomNode ? '#define UNDER20_RANDOM_NODE\n' : '';
  const ptypesLiteral = spec.paramTypes.map((p) => `"${p}"`).join(', ');

  let execBlock = '';
  if (spec.runnerKind === 'class') {
    execBlock = `
      const auto& ops_json = tc.get("input").arr[0];
      const auto& args_json = tc.get("input").arr[1];
      vector<string> ops;
      for (const auto& o : ops_json.arr) ops.push_back(o.s);
      const auto& op_args = args_json.arr;
      JsonVal out = JsonVal::make_array();
      out.arr.push_back(JsonVal(nullptr));
      ${buildClassDispatcher(spec.entryName)}
      actual = std::move(out);
    `;
  } else if (spec.runnerKind === 'codec_tree') {
    execBlock = `
      Codec codec;
      TreeNode* root = build_tree(tc.get("input").arr[0]);
      string encoded = codec.serialize(root);
      TreeNode* decoded = codec.deserialize(encoded);
      actual = serialize_tree(decoded);
    `;
  } else if (spec.runnerKind === 'encode_decode') {
    execBlock = `
      Solution sol;
      vector<string> strs;
      for (const auto& s : tc.get("input").arr[0].arr) strs.push_back(s.s);
      string encoded = sol.encode(strs);
      vector<string> decoded = sol.decode(encoded);
      actual = JsonCodec<vector<string>>::to(decoded);
    `;
  } else {
    execBlock = `
      Solution sol;
      vector<string> ptypes = {${ptypesLiteral}};
      actual = invoke_member(sol, &Solution::${spec.entryName}, tc.get("input"), ptypes, "${spec.returnType}");
    `;
  }

  return `${macroHeader}#include "cpp_prelude.hpp"

// --- USER CODE START ---
${userCode}
// --- USER CODE END ---

static volatile sig_atomic_t g_timed_out = 0;
static void alarm_handler(int) {
  g_timed_out = 1;
}

int main() {
  using namespace under20;
  ios::sync_with_stdio(false);
  cin.tie(nullptr);

  ostringstream stdin_buf;
  stdin_buf << cin.rdbuf();
  string raw = stdin_buf.str();

  JsonParser parser(raw);
  JsonVal payload = parser.parse();
  const auto& cases = payload.get("cases").arr;

  signal(SIGALRM, alarm_handler);

  JsonVal out_obj = JsonVal::make_object();
  JsonVal results_arr = JsonVal::make_array();

  for (const auto& tc : cases) {
    JsonVal res_obj = JsonVal::make_object();
    res_obj.obj.emplace_back("caseId", tc.get("id"));

    ostringstream user_stdout;
    streambuf* old_cout = cout.rdbuf(user_stdout.rdbuf());

    JsonVal actual(nullptr);
    string err;
    bool timed_out = false;
    g_timed_out = 0;

    auto t0 = chrono::steady_clock::now();
    alarm(3);
    try {
      ${execBlock}
      if (g_timed_out) {
        timed_out = true;
        err = "Time Limit Exceeded (>3000ms)";
      }
    } catch (const exception& e) {
      err = string("Runtime Error: ") + e.what();
    } catch (...) {
      err = "Unknown C++ runtime exception";
    }
    alarm(0);
    auto t1 = chrono::steady_clock::now();
    cout.rdbuf(old_cout);

    double elapsed_ms = chrono::duration<double, milli>(t1 - t0).count();
    elapsed_ms = round(elapsed_ms * 100.0) / 100.0;

    res_obj.obj.emplace_back("actual", actual);
    res_obj.obj.emplace_back("stdout", JsonVal(user_stdout.str()));
    if (!err.empty()) {
      res_obj.obj.emplace_back("error", JsonVal(err));
    }
    res_obj.obj.emplace_back("timedOut", JsonVal(timed_out));
    res_obj.obj.emplace_back("runtimeMs", JsonVal(elapsed_ms));
    results_arr.arr.push_back(std::move(res_obj));
  }

  out_obj.obj.emplace_back("results", std::move(results_arr));
  cout << dump_json(out_obj) << "\\n";
  return 0;
}
`;
}

function cleanCompilerDiagnostic(stderr: string, mainCppPath: string, userCodeLineOffset: number): string {
  const escaped = mainCppPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return stderr
    .replace(new RegExp(escaped + ':(\\d+):(\\d+):', 'g'), (_m, lineStr, colStr) => {
      const userLine = Math.max(1, Number(lineStr) - userCodeLineOffset);
      return `solution.cpp:${userLine}:${colStr}:`;
    })
    .replace(new RegExp(escaped, 'g'), 'solution.cpp')
    .trim();
}

export async function runCppWithGpp(payload: {
  code: string;
  spec: CppRunSpec;
  cases: CppCaseInput[];
}): Promise<{ compileError?: string; results?: unknown[] }> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'under20-cpp-'));
  const mainPath = path.join(tmpDir, 'main.cpp');
  const binPath = path.join(tmpDir, 'runner');
  const preludeDest = path.join(tmpDir, 'cpp_prelude.hpp');

  try {
    await fs.copyFile(PRELUDE_PATH, preludeDest);
    const fullSource = buildMainCpp(payload.code, payload.spec);
    await fs.writeFile(mainPath, fullSource, 'utf-8');

    const linesBeforeUser = fullSource.split('// --- USER CODE START ---')[0].split('\n').length;

    const compileResult = await new Promise<{ ok: boolean; stderr: string }>((resolve) => {
      execFile(
        'g++',
        ['-std=c++20', '-O1', '-pipe', mainPath, '-o', binPath],
        { timeout: 12000, maxBuffer: 2 * 1024 * 1024 },
        (err, _stdout, stderr) => {
          if (err) {
            resolve({ ok: false, stderr: stderr || err.message });
          } else {
            resolve({ ok: true, stderr });
          }
        },
      );
    });

    if (!compileResult.ok) {
      return {
        compileError: cleanCompilerDiagnostic(compileResult.stderr, mainPath, linesBeforeUser),
      };
    }

    const execResult = await new Promise<{ stdout: string; stderr: string; err?: ExecException }>((resolve) => {
      const child = execFile(
        binPath,
        [],
        { timeout: 3500, maxBuffer: 2 * 1024 * 1024 },
        (err, stdout, stderr) => {
          resolve({ stdout, stderr, err: err ?? undefined });
        },
      );
      child.stdin?.write(JSON.stringify({ cases: payload.cases }));
      child.stdin?.end();
    });

    if (execResult.err && !execResult.stdout.trim()) {
      return {
        compileError: execResult.err.killed
          ? 'Time Limit Exceeded (C++ process terminated after 3.5s — check for infinite loops)'
          : `Runtime Crash: ${execResult.stderr || execResult.err.message}`,
      };
    }

    return JSON.parse(execResult.stdout) as { results: unknown[] };
  } catch (err) {
    return {
      compileError: err instanceof Error ? err.message : String(err),
    };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

let cachedGppCheck: boolean | null = null;
export async function isGppAvailable(): Promise<boolean> {
  if (cachedGppCheck !== null) return cachedGppCheck;
  cachedGppCheck = await new Promise<boolean>((resolve) => {
    execFile('g++', ['--version'], { timeout: 2000 }, (err) => resolve(!err));
  });
  return cachedGppCheck;
}
