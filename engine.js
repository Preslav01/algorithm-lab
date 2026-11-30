/* Algorithm Lab — pure algorithm engine, usable in browser and Node. */
(function(root){
'use strict';
const sortIds=['bubble','insertion','merge'];
const isSort=id=>sortIds.includes(id);
const definitions={
 facIter:{name:'Факториел · итерация',time:'Θ(n)',space:'Θ(1)',code:['function factorial(n) {','  let result = 1;','  for (let i=1; i<=n; i++) {','    result *= i;','  }','  return result;','}']},
 facRec:{name:'Факториел · рекурсия',time:'Θ(n)',space:'Θ(n)',code:['function factorial(n) {','  if (n === 0) return 1;','  const child = factorial(n-1);','  return n * child;','}']},
 fibIter:{name:'Фибоначи · итерация',time:'Θ(n)',space:'Θ(1)',code:['function fib(n) {','  let a=0, b=1;','  for (let i=0; i<n; i++) {','    [a,b] = [b,a+b];','  }','  return a;','}']},
 fibRec:{name:'Фибоначи · рекурсия',time:'Θ(φⁿ)',space:'Θ(n)',code:['function fib(n) {','  if (n < 2) return n;','  const a = fib(n-1);','  const b = fib(n-2);','  return a+b;','}']},
 fibMemo:{name:'Фибоначи · мемоизация',time:'Θ(n)',space:'Θ(n)',code:['function fib(n, memo = new Map()) {','  if (memo.has(n)) return memo.get(n);','  if (n < 2) return n;','  const a = fib(n-1, memo);','  const b = fib(n-2, memo);','  memo.set(n, a+b);','  return a+b;','}']},
 linear:{name:'Линейно търсене',time:'Θ(n)',space:'Θ(1)',code:['function search(arr, target) {','  for (let i=0; i<arr.length; i++) {','    if (arr[i] === target) return i;','  }','  return -1;','}']},
 binary:{name:'Двоично търсене',time:'Θ(log(n+1))',space:'Θ(1)',code:['function search(arr, target) {','  let left=0, right=arr.length-1;','  while (left <= right) {','    const mid = Math.floor((left+right)/2);','    if (arr[mid] === target) return mid;','    if (arr[mid] < target) left=mid+1;','    else right=mid-1;','  }','  return -1;','}']},
 bubble:{name:'Bubble Sort · мехурче',time:'Θ(n²)',space:'Θ(1)',code:['function bubble(a) {','  for (let end=a.length-1; end>0; end--) {','    let changed = false;','    for (let j=0; j<end; j++) {','      if (a[j] > a[j+1]) {','        [a[j],a[j+1]] = [a[j+1],a[j]];','        changed = true;','      }','    }','    if (!changed) break;','  }','  return a;','}']},
 insertion:{name:'Insertion Sort · вмъкване',time:'Θ(n²)',space:'Θ(1)',code:['function insertion(a) {','  for (let i=1; i<a.length; i++) {','    const key = a[i];','    let j = i-1;','    while (j>=0 && a[j]>key) {','      a[j+1] = a[j];','      j--;','    }','    a[j+1] = key;','  }','  return a;','}']},
 merge:{name:'Merge Sort · сливане',time:'Θ(n log n)',space:'Θ(n)',code:['function mergeSort(a) {','  const tmp = new Array(a.length);','  function sort(lo,hi) {','    if (hi-lo <= 1) return;','    const mid = Math.floor((lo+hi)/2);','    sort(lo,mid); sort(mid,hi);','    let i=lo, j=mid, k=lo;','    while (i<mid && j<hi) {','      if (a[i]<=a[j]) tmp[k++]=a[i++];','      else tmp[k++]=a[j++];','    }','    while (i<mid) tmp[k++]=a[i++];','    while (j<hi) tmp[k++]=a[j++];','    for (k=lo; k<hi; k++) a[k]=tmp[k];','  }','  sort(0,a.length);','  return a;','}']}
};
function validate(id,input,trace){if(!Object.hasOwn(definitions,id))throw Error('Непознат алгоритъм.');if(!input||typeof input!=='object')throw Error('Липсват входни данни.');if(isSort(id)){if(!Array.isArray(input.arr)||Array.from(input.arr).some(x=>!Number.isSafeInteger(x)))throw Error('Въведи цели числа.');if(input.arr.length>(trace?40:1000))throw Error('Максимум '+(trace?40:1000)+' елемента за този режим.');}else if(id==='linear'||id==='binary'){if(!Array.isArray(input.arr)||Array.from(input.arr).some(x=>!Number.isSafeInteger(x))||!Number.isSafeInteger(input.target))throw Error('Въведи цели числа.');if(input.arr.length>(trace?40:100000))throw Error('Максимум '+(trace?40:100000)+' елемента за този режим.');if(id==='binary'&&input.arr.some((x,i)=>i>0&&x<input.arr[i-1]))throw Error('За двоично търсене масивът трябва да е сортиран.');}else{const limit=id.startsWith('fac')?18:id==='fibRec'?(trace?12:30):77;if(!Number.isInteger(input.n)||input.n<0||input.n>limit)throw Error('n трябва да е цяло число от 0 до '+limit+'.');}}
function run(id,input,trace=true){validate(id,input,trace);if(isSort(id))return sortRun(id,input,trace);let steps=[],stack=[],ops=0,calls=0,maxDepth=0,hits=0;const memo=new Map();let result;const n=input.n,arr=input.arr,target=input.target;
const emit=(line,message,vars={},active=-1,bounds=null,found=false)=>{if(trace)steps.push({line,message,vars:{...vars},stack:stack.map(x=>({...x})),ops,calls,maxDepth,hits,active,bounds,found,memo:Object.fromEntries(memo)});};
const push=(n)=>{calls++;stack.push({n,stage:'извикване'});maxDepth=Math.max(maxDepth,stack.length);};const pop=()=>stack.pop();
function fact(k){push(k);emit(0,`Извикване с n = ${k}`,{n:k});if(k===0){emit(1,'Базов случай: връщаме 1.',{n:k,result:1});pop();return 1;}stack.at(-1).stage='очаква резултат';emit(2,`Извикване с n = ${k-1}`,{n:k});const child=fact(k-1);ops++;const value=k*child;stack.at(-1).stage='връща '+value;emit(3,`${k} × ${child} = ${value}`,{n:k,child,result:value});pop();return value;}
function fib(k,cached){push(k);emit(0,`Извикване F(${k})`,{n:k});if(cached&&memo.has(k)){hits++;let v=memo.get(k);emit(1,'Използваме запомнен резултат.',{n:k,result:v});pop();return v;}if(k<2){emit(cached?2:1,'Базов случай.',{n:k,result:k});pop();return k;}stack.at(-1).stage='очаква F('+(k-1)+')';emit(cached?3:2,'Първа подзадача.',{n:k});const a=fib(k-1,cached);stack.at(-1).stage='очаква F('+(k-2)+')';emit(cached?4:3,'Втора подзадача.',{n:k,a});const b=fib(k-2,cached);ops++;let v=a+b;if(cached){memo.set(k,v);emit(5,'Записваме в паметта.',{n:k,a,b,result:v});}stack.at(-1).stage='връща '+v;emit(cached?6:4,`${a} + ${b} = ${v}`,{n:k,a,b,result:v});pop();return v;}
if(id==='facIter'){push(n);let r=1;emit(1,'Начално състояние.',{n,result:r});for(let i=1;i<=n;i++){r*=i;ops++;emit(3,`Умножаваме по ${i}.`,{n,i,result:r});}result=r;emit(5,'Край на цикъла.',{result});pop();}
if(id==='facRec')result=fact(n);
if(id==='fibIter'){push(n);let a=0,b=1;emit(1,'Начало F(0), F(1).',{n,a,b});for(let i=0;i<n;i++){[a,b]=[b,a+b];ops++;emit(3,'Преминаваме към следващото число.',{i:i+1,a,b});}result=a;emit(5,'Връщаме a.',{result});pop();}
if(id==='fibRec'||id==='fibMemo')result=fib(n,id==='fibMemo');
if(id==='linear'){push('търсене');result=-1;emit(0,'Начало на търсенето.',{target});for(let i=0;i<arr.length;i++){ops++;const match=arr[i]===target;emit(2,match?'Съвпадение!':`Проверка на индекс ${i}.`,{i,target,value:arr[i]},i,null,match);if(match){result=i;break;}}pop();}
if(id==='binary'){push('търсене');result=-1;let left=0,right=arr.length-1;emit(1,'Начален интервал.',{left,right,target},-1,[left,right]);while(left<=right){let mid=Math.floor((left+right)/2);ops++;const match=arr[mid]===target;emit(4,match?'Съвпадение!':`Проверка на средния елемент ${arr[mid]}.`,{left,right,mid,target,value:arr[mid]},mid,[left,right],match);if(match){result=mid;break;}if(arr[mid]<target){left=mid+1;emit(5,'Изключваме лявата половина.',{left,right,mid,target},-1,[left,right]);}else{right=mid-1;emit(6,'Изключваме дясната половина.',{left,right,mid,target},-1,[left,right]);}}pop();}
emit(-1,`Готово. Резултат: ${result}`,{result},id==='linear'||id==='binary'?result:-1,null,(id==='linear'||id==='binary')&&result>=0);return {result,steps,ops,calls,maxDepth,hits};}

// Sorting instrumentation: comparisons count key comparisons; writes count array
// assignments (including temporary merge buffer); swaps count pair exchanges.
function sortRun(id,input,trace){
 const a=input.arr.slice(),tmp=id==='merge'?new Array(a.length):[],steps=[],stack=[];let ops=0,writes=0,swaps=0,calls=0,maxDepth=0;
 function push(label){calls++;stack.push({n:label,stage:'активен интервал'});maxDepth=Math.max(maxDepth,stack.length);}
 function emit(line,message,vars={},active=[],kind='idle',bounds=null,sorted=[],buffer=false){if(trace)steps.push({line,message,vars:{...vars},array:a.slice(),active:active.slice(),kind,bounds,sorted:sorted.slice(),buffer:buffer?Array.from(tmp,x=>x??null):null,ops,writes,swaps,calls,maxDepth,hits:0,stack:stack.map(x=>({...x})),memo:{}});}
 const indexes=(lo,hi)=>!trace?[]:Array.from({length:Math.max(0,hi-lo)},(_,i)=>lo+i);
 push('сортиране');emit(0,'Начално състояние.',{n:a.length});
 if(id==='bubble'){
  for(let end=a.length-1;end>0;end--){let changed=false;for(let j=0;j<end;j++){ops++;emit(4,`Сравняваме ${a[j]} и ${a[j+1]}.`,{end,j},[j,j+1],'compare',[0,end],indexes(end+1,a.length));if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];writes+=2;swaps++;changed=true;emit(5,'Разменяме съседните елементи.',{end,j},[j,j+1],'write',[0,end],indexes(end+1,a.length));}}emit(9,changed?'Най-големият елемент е на мястото си.':'Няма размени: списъкът е сортиран.',{end,changed},[],'idle',null,changed?indexes(end,a.length):indexes(0,a.length));if(!changed)break;}
 }else if(id==='insertion'){
  for(let i=1;i<a.length;i++){const key=a[i];let j=i-1;emit(2,`Запазваме ключ ${key}.`,{i,j,key},[i],'idle',[0,i],indexes(0,i));while(j>=0){ops++;emit(4,`Сравняваме ${a[j]} с ключа ${key}.`,{i,j,key},[j],'compare',[0,i]);if(a[j]<=key)break;a[j+1]=a[j];writes++;emit(5,'Преместваме елемента надясно.',{i,j,key},[j,j+1],'write',[0,i]);j--;}a[j+1]=key;writes++;emit(8,`Вмъкваме ${key} на индекс ${j+1}.`,{i,j,key},[j+1],'write',null,indexes(0,i+1));}
 }else{
  function sort(lo,hi){push(`[${lo}, ${hi})`);emit(2,`Обработваме интервала [${lo}, ${hi}).`,{lo,hi},[],'idle',[lo,hi-1]);if(hi-lo<=1){emit(3,'Базов случай: най-много един елемент.',{lo,hi},[],'idle',[lo,hi-1]);stack.pop();return;}const mid=Math.floor((lo+hi)/2);emit(4,`Разделяме при индекс ${mid}.`,{lo,mid,hi},[mid],'idle',[lo,hi-1]);sort(lo,mid);sort(mid,hi);let i=lo,j=mid,k=lo;while(i<mid&&j<hi){ops++;emit(8,`Сравняваме ${a[i]} и ${a[j]}.`,{lo,mid,hi,i,j,k},[i,j],'compare',[lo,hi-1],[],true);let line;if(a[i]<=a[j]){tmp[k++]=a[i++];line=8;}else{tmp[k++]=a[j++];line=9;}writes++;emit(line,'Запис в помощния масив.',{lo,mid,hi,i,j,k},[],'write',[lo,hi-1],[],true);}while(i<mid){tmp[k++]=a[i++];writes++;emit(11,'Копираме остатъка от лявата част.',{lo,mid,hi,i,j,k},[],'write',[lo,hi-1],[],true);}while(j<hi){tmp[k++]=a[j++];writes++;emit(12,'Копираме остатъка от дясната част.',{lo,mid,hi,i,j,k},[],'write',[lo,hi-1],[],true);}for(k=lo;k<hi;k++){a[k]=tmp[k];writes++;emit(13,'Връщаме стойност от помощния масив.',{lo,mid,hi,k},[k],'write',[lo,hi-1],[],true);}emit(13,'Интервалът е слят.',{lo,mid,hi},[],'idle',[lo,hi-1],indexes(lo,hi));stack.pop();}
  sort(0,a.length);
 }
 stack.pop();emit(-1,'Готово. Масивът е сортиран.',{result:a.slice()},[],'idle',null,indexes(0,a.length));return {result:a,steps,ops,writes,swaps,calls,maxDepth,hits:0};
}

// Measurement implementations mirror the displayed source; no trace or validation in timed loop.
const pure={
 facIter:({n})=>{let result=1;for(let i=1;i<=n;i++)result*=i;return result;},
 facRec:({n})=>{function factorial(k){if(k===0)return 1;const child=factorial(k-1);return k*child;}return factorial(n);},
 fibIter:({n})=>{let a=0,b=1;for(let i=0;i<n;i++)[a,b]=[b,a+b];return a;},
 fibRec:({n})=>{function fib(k){if(k<2)return k;const a=fib(k-1),b=fib(k-2);return a+b;}return fib(n);},
 fibMemo:({n})=>{function fib(k,memo=new Map()){if(memo.has(k))return memo.get(k);if(k<2)return k;const a=fib(k-1,memo),b=fib(k-2,memo);memo.set(k,a+b);return a+b;}return fib(n);},
 linear:({arr,target})=>{for(let i=0;i<arr.length;i++)if(arr[i]===target)return i;return -1;},
 binary:({arr,target})=>{let left=0,right=arr.length-1;while(left<=right){const mid=Math.floor((left+right)/2);if(arr[mid]===target)return mid;if(arr[mid]<target)left=mid+1;else right=mid-1;}return -1;},
 bubble:({arr})=>{const a=arr.slice();for(let end=a.length-1;end>0;end--){let changed=false;for(let j=0;j<end;j++)if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];changed=true;}if(!changed)break;}return a;},
 insertion:({arr})=>{const a=arr.slice();for(let i=1;i<a.length;i++){const key=a[i];let j=i-1;while(j>=0&&a[j]>key){a[j+1]=a[j];j--;}a[j+1]=key;}return a;},
 merge:({arr})=>{const a=arr.slice(),tmp=new Array(a.length);function sort(lo,hi){if(hi-lo<=1)return;const mid=Math.floor((lo+hi)/2);sort(lo,mid);sort(mid,hi);let i=lo,j=mid,k=lo;while(i<mid&&j<hi){if(a[i]<=a[j])tmp[k++]=a[i++];else tmp[k++]=a[j++];}while(i<mid)tmp[k++]=a[i++];while(j<hi)tmp[k++]=a[j++];for(k=lo;k<hi;k++)a[k]=tmp[k];}sort(0,a.length);return a;}
};
// Calibrate independently, alternate measurement order, preserve raw series order.
function prepareBenchmark(id,input){
 validate(id,input,false);const fn=pure[id],expected=run(id,input,false).result;
 if(JSON.stringify(fn(input))!==JSON.stringify(expected))throw Error('Несъответствие на реализациите.');
 const series=n=>{let checksum=0;const start=performance.now();for(let i=0;i<n;i++){const v=fn(input);checksum+=Array.isArray(v)?v.length:v;}const ms=performance.now()-start;if(!Number.isFinite(checksum))throw Error('Невалиден резултат');return ms;};
 let count=1;while(series(count)<15&&count<100000)count*=10;
 return {id,count,series,samples:[]};
}
function finishBenchmark(b){const ordered=b.samples.slice().sort((a,b)=>a-b);return {id:b.id,median:ordered[3],min:ordered[0],count:b.count,samples:b.samples.slice()};}
function benchmarkPair(ids,input){if(!Array.isArray(ids)||ids.length<1||ids.length>2||new Set(ids).size!==ids.length)throw Error('Избери различни реализации.');const jobs=ids.map(id=>prepareBenchmark(id,input));for(let j=0;j<7;j++){const order=j%2?jobs.slice().reverse():jobs;for(const b of order)b.samples.push(b.series(b.count)*1000/b.count);}return jobs.map(finishBenchmark);}
function benchmark(id,input){return benchmarkPair([id],input)[0];}
const api={definitions,run,benchmark,benchmarkPair,pure,sortIds,isSort};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AlgorithmLab=api;
})(typeof globalThis!=='undefined'?globalThis:this);
