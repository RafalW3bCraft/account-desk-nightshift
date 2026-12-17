import {pathToFileURL} from 'node:url';

const project = 'RafalW3bCraft_account-desk-nightshift';
const organization = 'rafalw3bcraft';

async function get(path) {
  const response = await fetch('https://sonarcloud.io/api/' + path, {
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
    credentials: 'omit',
    headers: {Accept: 'application/json'}
  });
  if (!response.ok) throw new Error('SonarQube Cloud HTTP ' + response.status);
  return response.json();
}

// Use the analysis ID rather than a moving branch status for the second read.
export async function readGate(sha) {
  if (typeof sha !== 'string' || !/^[0-9a-f]{40}$/.test(sha)) {
    throw new Error('Supply the full main commit SHA.');
  }
  const [data, gate] = await Promise.all([
    get('project_analyses/search?project=' + project + '&branch=main&ps=1'),
    get('qualitygates/get_by_project?project=' + project + '&organization=' + organization)
  ]);
  const analysis = data.analyses?.[0];
  if (analysis?.revision !== sha) throw new Error('No matching main analysis for ' + sha);
  if (gate.qualityGate?.name !== 'Sonar way' || gate.qualityGate.default !== true) {
    throw new Error('Unexpected quality gate. Review project settings.');
  }
  const analysisId = analysis.key;
  if (typeof analysisId !== 'string' || !analysisId.trim()) throw new Error('Missing analysis ID');
  const result = await get('qualitygates/project_status?analysisId=' + encodeURIComponent(analysisId));
  const status = result.projectStatus?.status;
  if (status !== 'OK') throw new Error('Sonar way on ' + sha + ' is ' + (status || 'unavailable'));
  return {project, branch:'main', revision:sha, analysisId, gate:gate.qualityGate.name, status};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await readGate(process.argv[2]), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
