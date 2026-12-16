import {classify} from './triage.mjs';

function validChoice(choice) {
  return Array.isArray(choice?.ids) && choice.ids.every(Number.isSafeInteger) &&
    (choice.href === null || typeof choice.href==='string');
}

export function verifyRows(rows) {
  if (!Array.isArray(rows) || rows.length !== 2) {
    throw new Error('Expected both browser widths');
  }
  for (const [index,{width,page,mcp,findings}] of rows.entries()) {
    if (width!==[375,1280][index] || !validChoice(page) || !validChoice(mcp) ||
        !Array.isArray(findings) || !classify(page,mcp,[]).every(item=>findings.includes(item))) {
      throw new Error('Inconsistent comparison evidence');
    }
  }
}

export function verifyReport(result) {
  for(const rows of [result.before,result.controlled,result.live]) verifyRows(rows);
  if (!result.proof?.verified || !result.proof.scoredHandoff?.verificationCommand ||
      !result.analysis?.analyst?.trace || !result.analysis?.reviewer?.trace ||
      !/^[a-f0-9]{64}$/.test(result.hash)) throw new Error('Incomplete verification record');
}
