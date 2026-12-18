function validRevision(sha) {
  return typeof sha==='string' && /^[0-9a-f]{40}$/.test(sha);
}

function verified(receipt) {
  return receipt?.status==='OK' && validRevision(receipt.revision) &&
    receipt.project==='RafalW3bCraft_account-desk-nightshift' && receipt.branch==='main' &&
    receipt.gate==='Sonar way' && typeof receipt.analysisId==='string' && receipt.analysisId.trim().length>0;
}

// A manual deployment may still be serving an older revision.
export async function dashboardGate(env, readGate, readMain) {
  const deployed=env.RENDER==='true';
  const revision=deployed?env.RENDER_GIT_COMMIT:await readMain();
  if(!validRevision(revision))throw new Error('Missing revision');
  const receipt=await readGate(revision);
  if(!verified(receipt) || receipt.revision!==revision)throw new Error('Missing evidence');
  return {...receipt,scope:deployed?'deployment':'main'};
}

export function gateLabel(gate) {
  if (!verified(gate) || !['deployment','main'].includes(gate.scope))return 'Check unavailable';
  const scope=gate.scope==='deployment'?'Deployed':'Main';
  return '✓ '+scope+' '+gate.revision.slice(0,7);
}
