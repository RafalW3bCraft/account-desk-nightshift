import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {baseline,candidate} from './pins.mjs';

function git(...args) {
  const options = {
    encoding: 'utf8',
    env: { PATH: '/usr/bin:/bin' }
  };
  return execFileSync('/usr/bin/git', args, options).trim();
}

export function identity(mode) {
  const names=[];
  function collect(directory,relative='') {
    for(const entry of readdirSync(directory,{withFileTypes:true})) {
      if(entry.isDirectory()) {
        if(!['.git','.state','coverage','node_modules'].includes(entry.name)) {
          collect(join(directory,entry.name),relative?relative+'/'+entry.name:entry.name);
        }
      } else if(entry.isFile() && (/\.(html|mjs|css|json)$/.test(entry.name) ||
        ['regression.md','orders.gbnf'].includes(entry.name))) {
        names.push(relative?relative+'/'+entry.name:entry.name);
      }
    }
  }
  collect('.');
  // Preserve UTF-16 path order across locales so the same tree hashes identically.
  names.sort((a,b)=>{
    if(a===b)return 0;
    return a<b ? -1 : 1;
  });
  const hash=createHash('sha256');
  for(const name of names) {
    const bytes=readFileSync(join('.',name));
    hash.update(JSON.stringify([name,bytes.length])).update(bytes);
  }
  const source = hash.digest('hex');
  let revision=null;
  if(mode==='overnight'){
    revision=git('rev-parse','HEAD');
    if(git('branch','--show-current')!=='main' || git('rev-parse','origin/main')!==revision ||
      git('status','--porcelain','--untracked-files=normal') || !/^[0-9a-f]{40}$/.test(revision)){
      throw new Error('Use a fresh, clean main checkout in a dedicated workspace.');
    }
  }
  return {mode,provider:process.env.SHIFT_MODEL||'local',split:process.env.SHIFT_SPLIT_MODEL==='1',source,revision,baseline,candidate,node:process.version};
}
