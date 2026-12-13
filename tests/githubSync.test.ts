import { describe, expect, it, vi, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  buildSolutionFileContent,
  buildSolutionRelativePath,
  parseGithubRepo,
  saveAndPushSolution,
} from '../server/githubSync';

describe('GitHub solution sync', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('builds clean paths and formatted header comments for JS, Python, and C++', () => {
    expect(buildSolutionRelativePath(3, 'two-sum', 'Arrays & Hashing', 'cpp')).toBe(
      'solutions/arrays-and-hashing/003-two-sum/solution.cpp',
    );
    expect(buildSolutionRelativePath(106, 'coin-change', '1-D Dynamic Programming', 'python')).toBe(
      'solutions/1-d-dynamic-programming/106-coin-change/solution.py',
    );

    const pyContent = buildSolutionFileContent({
      problemId: 1,
      leetcodeId: 217,
      slug: 'contains-duplicate',
      title: 'Contains Duplicate',
      category: 'Arrays & Hashing',
      difficulty: 'Easy',
      language: 'python',
      code: 'class Solution:\n    def containsDuplicate(self, nums):\n        return len(set(nums)) < len(nums)',
      elapsedSeconds: 95,
      under20: true,
    });
    expect(pyContent).toContain('# NeetCode #1 (LC #217): Contains Duplicate');
    expect(pyContent).toContain('# Solve Time: 1m 35s (Under 20 Min)');
    expect(pyContent).toContain('return len(set(nums)) < len(nums)');
  });

  it('parses HTTPS and SSH GitHub remote URLs', () => {
    expect(parseGithubRepo('https://github.com/Saf369/under20.git')).toEqual({
      owner: 'Saf369',
      repo: 'under20',
    });
    expect(parseGithubRepo('git@github.com:Saf369/under20.git')).toEqual({
      owner: 'Saf369',
      repo: 'under20',
    });
  });

  it('writes solution locally and pushes directly to GitHub Contents API when token is set', async () => {
    const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'under20-sync-'));
    try {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 404, text: async () => 'Not Found' })
        .mockResolvedValueOnce({
          ok: true,
          status: 201,
          json: async () => ({
            content: {
              html_url:
                'https://github.com/Saf369/under20/blob/main/solutions/arrays-and-hashing/001-contains-duplicate/solution.js',
            },
          }),
        });
      vi.stubGlobal('fetch', fetchMock);

      const res = await saveAndPushSolution(
        {
          problemId: 1,
          leetcodeId: 217,
          slug: 'contains-duplicate',
          title: 'Contains Duplicate',
          category: 'Arrays & Hashing',
          difficulty: 'Easy',
          language: 'javascript',
          code: 'var containsDuplicate = (nums) => new Set(nums).size < nums.length;',
          elapsedSeconds: 42,
          under20: true,
          repo: 'Saf369/under20',
          branch: 'main',
          token: 'test-token',
        },
        tmpRoot,
      );

      expect(res.savedLocally).toBe(true);
      expect(res.pushedToGithub).toBe(true);
      expect(res.method).toBe('github-api');
      expect(res.githubUrl).toContain('001-contains-duplicate/solution.js');

      const savedFile = await fs.readFile(path.join(tmpRoot, res.filePath), 'utf-8');
      expect(savedFile).toContain('new Set(nums).size < nums.length');
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(fetchMock.mock.calls[1][0]).toBe(
        'https://api.github.com/repos/Saf369/under20/contents/solutions/arrays-and-hashing/001-contains-duplicate/solution.js',
      );
    } finally {
      await fs.rm(tmpRoot, { recursive: true, force: true });
    }
  });
});
