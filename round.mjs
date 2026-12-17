import {ChatCompletionsCompatibleProvider} from '@future-agi/omega-core';
import {graph} from './graph.mjs';
import {perform} from './perform.mjs';
import {observe} from './observe.mjs';
import {measureBatch} from './batch.mjs';
import {readCase,finish,saved,persist,event} from './ledger.mjs';
import {receipt} from './receipt.mjs';

const model=new ChatCompletionsCompatibleProvider({
  id:'local',model:'qwen2.5-coder-1.5b-instruct',baseUrl:process.env.SHIFT_SPLIT_MODEL==='1'?'http://127.0.0.1:9932/v1':'http://127.0.0.1:9931/v1'
});

export async function round(db,browser,index,size) {
  const input={index,size};
  const previous=saved(db,'progress');
  if ((previous?.index??0)!==index) throw new Error('Inconsistent batch position');
  const checkpoint=previous?.checkpoint;
  const next=cp=>{
    if(cp.phase==='failed') {
      event(db,'failure',{index,step:cp.superstep});
      return;
    }
    persist(db,'progress',{index,checkpoint:cp,mismatches:previous?.mismatches??0},'checkpoint',{
      index,phase:cp.phase,step:cp.superstep,next:cp.nextNodeIds
    });
  };
  const inspect=id=>observe(browser,process.env.DESK_ROOT,id);
  const measure=()=>measureBatch(index*size,size,id=>readCase(db,id),
    (id,result)=>finish(db,id,result),inspect);
  let steps;
  if(checkpoint?.completedNodeIds.includes('final')) {
    steps=checkpoint.state.steps;
  } else {
    const run=await perform({model,measure,workflow:graph(model),onCheckpoint:next,checkpoint,input});
    if(run.status!=='succeeded') throw new Error('Omega batch failed at '+run.steps.at(-1)?.nodeId);
    steps=run.steps;
  }
  const traces=receipt(steps);
  const data=steps.find(step=>step.nodeId==='measure')?.output?.content;
  const {drift}=JSON.parse(data.summary);
  const completed=db.prepare('SELECT count(*) AS n FROM completed').get().n;
  if(completed!==(index+1)*size || !Number.isInteger(drift)) throw new Error('Incomplete batch');
  const mismatches=(previous?.mismatches??0)+drift;
  persist(db,'progress',{index:index+1,mismatches},'batch',{index,size,drift,...traces});
  return {completed,mismatches};
}
