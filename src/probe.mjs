import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const repository = 'RafalW3bCraft/account-desk';
function select(url, snapshot) {
  const prefix = 'https://api.github.com/repos/' + repository;
  if (url === prefix + '/issues?state=open&per_page=20') return snapshot.issues;
  if (url === prefix + '/commits?per_page=5') return snapshot.commits;
  throw new Error('Unexpected public request');
}

export async function inspectPage(browser, root, snapshot, width) {
  const page = await browser.newPage({viewport:{width,height:820}});
  try {
    await page.route('https://api.github.com/**', route => {
      const json = select(route.request().url(), snapshot);
      return route.fulfill({status:json ? 200 : 503, json:json ?? {}, headers:{'Access-Control-Allow-Origin':'*'}});
    });
    await page.goto(pathToFileURL(resolve(root, 'docs/index.html')).href);
    await page.locator('#repo:enabled').waitFor({timeout:8000});
    const ids = await page.evaluate(() => {
      const sources = document.querySelectorAll('#sources a[href*="/issues/"]');
      return Array.from(sources, source => Number(source.href.split('/').pop()));
    });
    const href = await page.isVisible('#decision') ? await page.getAttribute('#evidence','href') : null;
    await page.fill('#repo','other/project');
    const staleBlocked = await page.isDisabled('#save') && await page.isDisabled('#copy');
    return {ids,href,staleBlocked};
  } finally {
    await page.close();
  }
}

// Run in an isolated process with no concurrent fetches.
export async function inspectMcp(root, snapshot) {
  const {deskRpc} = await import(pathToFileURL(resolve(root,'live/mcp.js')).href);
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async url => {
      const json = select(String(url), snapshot);
      return Response.json(json ?? {}, {status:json ? 200 : 503});
    };
    const response = await deskRpc({id:1,jsonrpc:'2.0',method:'tools/call',
      params:{name:'project_handoff',arguments:{repository}}});
    const data = response.result?.structuredContent;
    if (!data) return null;
    return {ids:data.issues.map(i=>i.number),href:data.issues[0]?.url ?? data.commits[0]?.url ?? null};
  } finally {
    globalThis.fetch = original;
  }
}
