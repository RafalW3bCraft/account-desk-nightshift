import {audit} from './driver.mjs';
import {scenario} from './matrix.mjs';

export async function observe(browser,root,id) {
  const input=scenario(id);
  const rows=await audit(browser,root,input);
  const findings=new Set(rows.flatMap(row=>row.findings));
  for(const {page,mcp} of rows){
    if(!mcp || !page) throw new Error('Missing browser or MCP result');
    for(const choice of [page,mcp]) {
      if(choice.ids.length!==5 || new Set(choice.ids).size!==5) findings.add('cutoff');
      if(choice.href!=='https://github.com/RafalW3bCraft/account-desk/issues/'+choice.ids[0]) findings.add('source');
      if(choice.ids.some(n=>!input.issues.some(i=>i.number===n && !i.pull_request))) findings.add('membership');
    }
  }
  return {label:input.label,order:input.issues.map(i=>i.number),findings:[...findings],
    mobile:rows[0].page.ids,desktop:rows[1].page.ids,mcp:rows[0].mcp.ids};
}
