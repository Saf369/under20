import type { Connect, Plugin } from 'vite';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isGppAvailable, runCppWithGpp, type CppCaseInput, type CppRunSpec } from './cppRunner.ts';
import { detectGitConfig, saveAndPushSolution, type SaveSolutionPayload } from './githubSync.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HARNESS_PATH = path.resolve(__dirname, 'py_harness.py');

function readBody(req: Connect.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1024 * 1024) {
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

export function pythonRunnerMiddleware(): Connect.NextHandleFunction {
  return async (req, res, next) => {
    if (req.url === '/api/health' && req.method === 'GET') {
      const [cpp, git] = await Promise.all([isGppAvailable(), detectGitConfig()]);
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: true, python: true, cpp, git }));
      return;
    }

    if (req.url === '/api/save-solution' && req.method === 'POST') {
      try {
        const raw = await readBody(req);
        const payload = JSON.parse(raw) as SaveSolutionPayload;
        const result = await saveAndPushSolution(payload);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(result));
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            savedLocally: false,
            pushedToGithub: false,
            filePath: '',
            message: err instanceof Error ? err.message : 'Unknown error saving solution',
          }),
        );
      }
      return;
    }

    if (req.url === '/api/run-python' && req.method === 'POST') {
      try {
        const raw = await readBody(req);
        const child = execFile(
          'python3',
          [HARNESS_PATH],
          { timeout: 10000, maxBuffer: 2 * 1024 * 1024 },
          (error, stdout, stderr) => {
            res.setHeader('Content-Type', 'application/json');
            if (error && !stdout) {
              res.statusCode = 200;
              res.end(
                JSON.stringify({
                  compileError:
                    error.killed
                      ? 'Time Limit Exceeded (execution killed after 10s)'
                      : stderr || error.message,
                }),
              );
              return;
            }
            res.statusCode = 200;
            res.end(stdout);
          },
        );
        child.stdin?.write(raw);
        child.stdin?.end();
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            compileError: err instanceof Error ? err.message : 'Unknown error',
          }),
        );
      }
      return;
    }

    if (req.url === '/api/run-cpp' && req.method === 'POST') {
      try {
        const raw = await readBody(req);
        const payload = JSON.parse(raw) as {
          code: string;
          spec: CppRunSpec;
          cases: CppCaseInput[];
        };
        const out = await runCppWithGpp(payload);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(out));
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            compileError: err instanceof Error ? err.message : 'Unknown error',
          }),
        );
      }
      return;
    }

    next();
  };
}

export function pythonRunnerPlugin(): Plugin {
  return {
    name: 'under20-python-runner',
    configureServer(server) {
      server.middlewares.use(pythonRunnerMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(pythonRunnerMiddleware());
    },
  };
}
