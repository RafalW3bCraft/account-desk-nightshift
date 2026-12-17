import {pathToFileURL} from 'node:url';

const project = 'RafalW3bCraft_account-desk-nightshift';
const api = 'https://sonarcloud.io/api/';
const history = api+'project_analyses/search?project='+project+'&branch=main&ps=1';
const branches = api+'project_branches/list?project='+project;
const settings = api+'qualitygates/get_by_project?project='+project+'&organization=rafalw3bcraft';

async function get(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000), redirect:'error',
    credentials:'omit', cache:'no-store', headers:{Accept:'application/json'}
  });
  if (!response.ok) throw new Error('SonarQube Cloud unavailable');
  return response.json();
}

const validSha=sha=>typeof sha==='string' && /^[0-9a-f]{40}$/.test(sha);

export function sameAnalysis(first,last,expectedSha) {
  return validSha(expectedSha) && typeof first?.key==='string' && first.key.trim().length>0 &&
    first.key===last?.key && first.revision===expectedSha && last.revision===expectedSha;
}

export async function readGate(sha) {
  if(!validSha(sha))throw new Error('Supply the full main commit SHA.');
  const first=(await get(history)).analyses?.[0];
  if(first?.revision!==sha)throw new Error('No matching main analysis.');
  const [data,gate]=await Promise.all([get(branches),get(settings)]);
  const main=data.branches?.find(branch=>branch.isMain && branch.name==='main');
  const last=(await get(history)).analyses?.[0];
  if(!sameAnalysis(first,last,sha) || main?.commit?.sha!==sha ||
     !first.date || main.analysisDate!==first.date){
    throw new Error('Analysis changed during verification.');
  }
  if(gate.qualityGate?.name!=='Sonar way' || gate.qualityGate.default!==true){
    throw new Error('Unexpected quality gate.');
  }
  if(main.status?.qualityGateStatus!=='OK')throw new Error('Main gate has not passed.');
  return {project,branch:'main',revision:sha,analysisId:first.key,gate:'Sonar way',status:'OK'};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try {
    await readGate(process.argv[2]);
    console.log('Sonar way passed on the requested main revision.');
  } catch {
    console.error('Unable to verify the main revision and quality gate.');
    process.exitCode=1;
  }
}
