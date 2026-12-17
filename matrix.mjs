import {permutations} from './permutations.mjs';

const labels=['bug','p0','urgent','blocker','priority: high','critical','p1','normal'];
const orders=[...permutations([0,1,2,3,4,5,6,7])];
export const limit=orders.length*labels.length;

export function scenario(id) {
  if (!Number.isSafeInteger(id) || id<0 || id>=limit) throw new RangeError('No such case');
  const label=labels[id%labels.length];
  const issues=[
    {number:1},
    {number:2,assignees:[{}]},
    {number:3,assignees:[]},
    {number:4,assignees:[{}],labels:[{name:label}]},
    {number:5,pull_request:{},labels:[{name:'urgent'}]},
    {number:6,assignees:[{}],labels:[{name:'bug'}]},
    {number:7,assignees:[]},
    {number:8,assignees:[{}]}
  ];
  // Coprime stride spreads ties, PR positions and cutoff cases across batches.
  const order=orders[(id*7919+Math.floor(id/8))%orders.length];
  return {label,issues:order.map(i=>({...issues[i],title:'Test'})),commits:[]};
}
