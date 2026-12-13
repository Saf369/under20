import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

export interface SaveSolutionPayload {
  problemId: number;
  leetcodeId: number;
  slug: string;
  title: string;
  category: string;
  difficulty: string;
  language: 'javascript' | 'python' | 'cpp';
  code: string;
  elapsedSeconds: number;
  under20: boolean;
  repo?: string; // e.g. "Saf369/under20"
  branch?: string; // e.g. "main"
  token?: string;
}

export interface SaveSolutionResult {
  savedLocally: boolean;
  pushedToGithub: boolean;
  method?: 'github-api' | 'git-cli';
  filePath: string;
  githubUrl?: string;
  needsAuth?: boolean;
  message: string;
}

export function slugifyCategory(category: string): string {
  return category
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getLanguageExt(language: 'javascript' | 'python' | 'cpp'): string {
  if (language === 'python') return 'py';
  if (language === 'cpp') return 'cpp';
  return 'js';
}

export function buildSolutionRelativePath(
  problemId: number,
  slug: string,
  category: string,
  language: 'javascript' | 'python' | 'cpp',
): string {
  const padded = String(problemId).padStart(3, '0');
  const catSlug = slugifyCategory(category);
  const ext = getLanguageExt(language);
  return `solutions/${catSlug}/${padded}-${slug}/solution.${ext}`;
}

export function buildSolutionFileContent(payload: SaveSolutionPayload): string {
  const cmt = payload.language === 'python' ? '#' : '//';
  const mins = Math.floor(payload.elapsedSeconds / 60);
  const secs = payload.elapsedSeconds % 60;
  const timeStr = `${mins}m ${String(secs).padStart(2, '0')}s`;
  const badge = payload.under20 ? 'Under 20 Min' : 'Completed';
  const header = [
    `${cmt} NeetCode #${payload.problemId} (LC #${payload.leetcodeId}): ${payload.title}`,
    `${cmt} Category: ${payload.category} | Difficulty: ${payload.difficulty}`,
    `${cmt} Solve Time: ${timeStr} (${badge}) | Language: ${payload.language}`,
    `${cmt} Saved at: ${new Date().toISOString()}`,
    '',
  ].join('\n');
  return `${header}${payload.code.trimEnd()}\n`;
}

export function parseGithubRepo(remoteUrl: string): { owner: string; repo: string } | null {
  const trimmed = remoteUrl.trim();
  const httpsMatch = trimmed.match(/github\.com\/([^/]+)\/([^/.]+?)(?:\.git)?$/i);
  if (httpsMatch) {
    return { owner: httpsMatch[1], repo: httpsMatch[2] };
  }
  const sshMatch = trimmed.match(/github\.com:([^/]+)\/([^/.]+?)(?:\.git)?$/i);
  if (sshMatch) {
    return { owner: sshMatch[1], repo: sshMatch[2] };
  }
  return null;
}

function runGit(args: string[], cwd: string, timeout = 8000): Promise<{ ok: boolean; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    execFile(
      'git',
      args,
      {
        cwd,
        timeout,
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
      },
      (err, stdout, stderr) => {
        resolve({
          ok: !err,
          stdout: stdout.trim(),
          stderr: (stderr || (err ? err.message : '')).trim(),
        });
      },
    );
  });
}

export async function readEnvToken(cwd = process.cwd()): Promise<string | undefined> {
  if (process.env.GITHUB_TOKEN?.trim()) {
    return process.env.GITHUB_TOKEN.trim();
  }
  for (const filename of ['.env.local', '.env']) {
    try {
      const raw = await fs.readFile(path.join(cwd, filename), 'utf-8');
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        if (trimmed.includes('=')) {
          const eq = trimmed.indexOf('=');
          const key = trimmed.slice(0, eq).trim();
          const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
          if (key === 'GITHUB_TOKEN' && val) return val;
        } else if (/^(ghp_|github_pat_)/.test(trimmed)) {
          return trimmed;
        }
      }
    } catch {
      // file does not exist
    }
  }
  return undefined;
}

export async function detectGitConfig(cwd = process.cwd()): Promise<{
  repo: string | null;
  branch: string;
  hasEnvToken: boolean;
}> {
  const [remote, branchRes, envToken] = await Promise.all([
    runGit(['remote', 'get-url', 'origin'], cwd, 2000),
    runGit(['rev-parse', '--abbrev-ref', 'HEAD'], cwd, 2000),
    readEnvToken(cwd),
  ]);
  const parsed = remote.ok ? parseGithubRepo(remote.stdout) : null;
  return {
    repo: parsed ? `${parsed.owner}/${parsed.repo}` : null,
    branch: branchRes.ok && branchRes.stdout && branchRes.stdout !== 'HEAD' ? branchRes.stdout : 'main',
    hasEnvToken: Boolean(envToken),
  };
}

async function pushViaGithubApi(opts: {
  owner: string;
  repo: string;
  branch: string;
  filePath: string;
  content: string;
  commitMessage: string;
  token: string;
}): Promise<{ ok: boolean; githubUrl?: string; error?: string }> {
  const apiUrl = `https://api.github.com/repos/${opts.owner}/${opts.repo}/contents/${opts.filePath}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${opts.token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Under20-DSA-Platform',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  let existingSha: string | undefined;
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(opts.branch)}`, { headers });
  if (getRes.ok) {
    const data = (await getRes.json()) as { sha?: string };
    existingSha = data.sha;
  } else if (getRes.status !== 404) {
    const errText = await getRes.text();
    return { ok: false, error: `GitHub API lookup failed (${getRes.status}): ${errText}` };
  }

  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: opts.commitMessage,
      content: Buffer.from(opts.content, 'utf-8').toString('base64'),
      branch: opts.branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errBody = await putRes.text();
    return { ok: false, error: `GitHub API push failed (${putRes.status}): ${errBody}` };
  }

  const putData = (await putRes.json()) as { content?: { html_url?: string } };
  return {
    ok: true,
    githubUrl:
      putData.content?.html_url ??
      `https://github.com/${opts.owner}/${opts.repo}/blob/${opts.branch}/${opts.filePath}`,
  };
}

export async function saveAndPushSolution(
  payload: SaveSolutionPayload,
  repoRoot = process.cwd(),
): Promise<SaveSolutionResult> {
  const relPath = buildSolutionRelativePath(
    payload.problemId,
    payload.slug,
    payload.category,
    payload.language,
  );
  const absPath = path.resolve(repoRoot, relPath);
  const fileContent = buildSolutionFileContent(payload);

  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, fileContent, 'utf-8');

  const detected = await detectGitConfig(repoRoot);
  const targetRepo = (payload.repo?.trim() || detected.repo || 'Saf369/under20');
  const [owner, repo] = targetRepo.split('/');
  const branch = payload.branch?.trim() || detected.branch || 'main';
  const commitMessage = `Solve #${payload.problemId} ${payload.title} (${payload.language}) in ${Math.floor(payload.elapsedSeconds / 60)}m ${payload.elapsedSeconds % 60}s`;

  const token = payload.token?.trim() || (await readEnvToken(repoRoot));

  if (token && owner && repo) {
    const apiResult = await pushViaGithubApi({
      owner,
      repo,
      branch,
      filePath: relPath,
      content: fileContent,
      commitMessage,
      token,
    });
    if (apiResult.ok) {
      return {
        savedLocally: true,
        pushedToGithub: true,
        method: 'github-api',
        filePath: relPath,
        githubUrl: apiResult.githubUrl,
        message: `Saved locally & pushed to GitHub (${targetRepo}/${relPath})`,
      };
    }
    return {
      savedLocally: true,
      pushedToGithub: false,
      method: 'github-api',
      filePath: relPath,
      needsAuth: apiResult.error?.includes('401') || apiResult.error?.includes('403') || apiResult.error?.includes('404'),
      message: `Saved locally to ${relPath}, but GitHub push failed: ${apiResult.error}`,
    };
  }

  // Fallback: non-interactive git CLI push using configured SSH or credential helper
  const addRes = await runGit(['add', relPath], repoRoot);
  if (addRes.ok) {
    const diffRes = await runGit(['diff', '--cached', '--quiet', '--', relPath], repoRoot);
    if (!diffRes.ok) {
      await runGit(['commit', '--only', relPath, '-m', commitMessage], repoRoot);
    }
    const pushRes = await runGit(['push', '-u', 'origin', branch], repoRoot, 8000);
    if (pushRes.ok) {
      return {
        savedLocally: true,
        pushedToGithub: true,
        method: 'git-cli',
        filePath: relPath,
        githubUrl: owner && repo ? `https://github.com/${owner}/${repo}/blob/${branch}/${relPath}` : undefined,
        message: `Saved & pushed to GitHub (${relPath})`,
      };
    }
    const authBlocked =
      /could not read Username|Authentication failed|Permission denied|terminal prompts disabled/i.test(
        pushRes.stderr,
      );
    return {
      savedLocally: true,
      pushedToGithub: false,
      method: 'git-cli',
      filePath: relPath,
      needsAuth: authBlocked,
      message: authBlocked
        ? `Saved locally to ${relPath}. Add a GitHub Personal Access Token in GitHub Sync settings (or configure git SSH/credential helper) to auto-push directly to GitHub.`
        : `Saved locally to ${relPath}, but git push failed: ${pushRes.stderr}`,
    };
  }

  return {
    savedLocally: true,
    pushedToGithub: false,
    filePath: relPath,
    needsAuth: true,
    message: `Saved locally to ${relPath}. Configure a GitHub Token in Sync Settings to push directly to GitHub.`,
  };
}
