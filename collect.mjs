import { promisify } from 'node:util';
import { execFile } from 'node:child_process';

const execFilePromise = promisify(execFile);

export async function collect() {
  const [commits, issues] = await Promise.all([
    execFilePromise('curl', ['-q', '-fsS', '--max-time', '20', 'https://api.github.com/repos/RafalW3bCraft/account-desk/commits?per_page=5'], { encoding: 'utf8' }),
    execFilePromise('curl', ['-q', '-fsS', '--max-time', '20', 'https://api.github.com/repos/RafalW3bCraft/account-desk/issues?state=open&per_page=20'], { encoding: 'utf8' })
  ]);

  const commitsData = JSON.parse(commits.stdout);
  const issuesData = JSON.parse(issues.stdout);

  return project(commitsData, issuesData);
}

// Retain only the fields that can affect ranking and sources.
export function project(commits, issues) {
  if (!Array.isArray(commits) || !Array.isArray(issues)) throw new Error('Incomplete snapshot');
  return {
    at: new Date().toISOString(),
    commits: commits.map(({sha}) => {
      if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error('Invalid commit');
      return {sha, commit:{message:'Public commit'}};
    }),
    issues: issues.map(item => {
      if (!Number.isSafeInteger(item.number) || item.number < 1) throw new Error('Invalid item');
      const issue = {number:item.number, title:'Public item'};
      if (item.pull_request) issue.pull_request = {};
      if (Array.isArray(item.assignees)) issue.assignees = item.assignees.length ? [{}] : [];
      issue.labels = (item.labels ?? []).map(label=>String(label.name ?? label).toLowerCase())
        .filter(name=>/^(p0|p1|critical|urgent|blocker|priority: high|bug)$/.test(name));
      return issue;
    })
  };
}
