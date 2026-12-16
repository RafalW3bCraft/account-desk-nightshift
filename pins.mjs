import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const baseline = '40e94ec2fbd2dcd39885288163adee6bb3c470c7';
export const candidate = '57f25a183a1adad593ea41ba8c5a98701628577d';
const pins = {
  [baseline]:'34978704bc441f1d52a60f13ef0e9259d680ec9a5ee3df7ac4a3a21e2f086bd5',
  [candidate]:'be4c3da268eddcad48170034600155cd03add010c456f3fb80d6b2b8825b756d'
};

export const fingerprint = root => {
  const files = [
    'docs/index.html',
    'docs/release.js',
    'docs/release.css',
    'live/mcp.js',
    'live/providers.js',
    'live/mcp-schema.js'
  ];
  const hash = crypto.createHash('sha256');
  for (const file of files) hash.update(fs.readFileSync(path.join(root, file)));
  return hash.digest('hex');
};

export function checkPin(root, revision) {
  if (!root || fingerprint(root) !== pins[revision]) {
    throw new Error('Check target path and source files for revision ' + revision);
  }
}
