'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),E=require('./engine');
let codeCases=0,traceCases=0,invalid=0;
// Compile the displayed source itself, not just the instrumented engine.
for(const [id,d] of Object.entries(E.definitions)){
 const fn=d.code[0].match(/function (\w+)/)[1];const ctx=vm.createContext({});vm.runInContext(d.code.join('\n')+'\nthis.execute='+fn+';',ctx);
 const samples=E.isSort(id)?[[],[0],[5,4,3,2,1],[-1,0,-1,2],Array.from({length:40},(_,i)=>40-i)].map(arr=>({arr})):
 ['linear','binary'].includes(id)?[[],[0],[1,1,2,3],[-4,-2,0,2,4]].flatMap(arr=>[-4,0,1,4,99].map(target=>({arr,target}))):
 Array.from({length:id.startsWith('fac')?19:id==='fibRec'?13:78},(_,n)=>({n}));
 for(const input of samples){const r=E.run(id,input),s=r.steps;const v=E.isSort(id)?ctx.execute(input.arr.slice()):['linear','binary'].includes(id)?ctx.execute(input.arr,input.target):ctx.execute(input.n);
 assert.equal(JSON.stringify(v),JSON.stringify(r.result));codeCases++;
 assert.ok(s.length>0);assert.equal(s.at(-1).line,-1);assert.equal(s.at(-1).stack.length,0);
 for(let i=0;i<s.length;i++){assert.ok(s[i].line>=-1&&s[i].line<d.code.length);assert.ok(s[i].maxDepth>=s[i].stack.length);if(i){for(const k of ['ops','calls','maxDepth','hits'])assert.ok(s[i][k]>=s[i-1][k]);}}
 traceCases++;
 }
}
for(const [id,input,trace] of [['facIter',null,true],['linear',{arr:Array(2),target:0},true],['merge',{arr:Array(2)},true],['binary',{arr:Array(100001).fill(0),target:0},false],['linear',{arr:[Number.MAX_SAFE_INTEGER+1],target:0},true]]){assert.throws(()=>E.run(id,input,trace));invalid++;}
assert.throws(()=>E.benchmarkPair(['facIter','facIter'],{n:5}));invalid++;
const pair=E.benchmarkPair(['facIter','facRec'],{n:5});for(const r of pair){assert.equal(r.samples.length,7);assert.equal(r.median,r.samples.slice().sort((a,b)=>a-b)[3]);assert.equal(r.min,Math.min(...r.samples));assert.ok(r.samples.every(v=>Number.isFinite(v)&&v>=0));}
console.log(JSON.stringify({displayedCodeCases:codeCases,traceCases,additionalInvalidCases:invalid,pairedBenchmark:'PASS',status:'PASS'}));
