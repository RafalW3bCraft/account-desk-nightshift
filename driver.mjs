import { inspectPage, inspectMcp } from './probe.mjs';
import { classify } from './triage.mjs';

export async function audit(browser, root, snapshot) {
  const result = [];
  const widths = [375, 1280];
  const mcp = await inspectMcp(root, snapshot);

  for (const width of widths) {
    const page = await inspectPage(browser, root, snapshot, width);
    const findings = classify(page, mcp, snapshot.issues);
    result.push({ width, page, mcp, findings });
  }

  return result;
}
