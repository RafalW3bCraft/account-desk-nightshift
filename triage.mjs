export function classify(page, mcp, issues) {
  const findings = new Set();

  if (!page || !mcp || !Array.isArray(issues) || !Array.isArray(page.ids) || !Array.isArray(mcp.ids)) {
    return ['incomplete'];
  }

  if (page.href !== mcp.href) {
    findings.add('recommendation');
  }

  if (JSON.stringify(page.ids) !== JSON.stringify(mcp.ids)) {
    findings.add('ranking');
  }

  if (!page.staleBlocked) {
    findings.add('stale');
  }

  for (const issue of issues) {
    if (issue.pull_request && (page.ids.includes(issue.number) || mcp.ids.includes(issue.number))) {
      findings.add('pull-request');
    }
  }

  return Array.from(findings);
}

export function outcome(before, after) {
  if (![before,after].every(list=>Array.isArray(list) && !list.includes('incomplete'))) return 'Incomplete';
  if (before.length === 0 && after.length === 0) return 'Aligned';
  if (after.length === 0) return 'Drift resolved';
  return 'Review drift';
}
