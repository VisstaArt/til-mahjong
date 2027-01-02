const turnTile=t=>((t<<1)&15)|(t>>3);
const reverseTurn=t=>(t>>1)|((t&1)<<3);
const opposite=t=>turnTile(turnTile(t));
const straight=t=>t===5||t===10;
function neighbor(size,i,d){
 if(d===1&&i>=size)return i-size;
 if(d===2&&i%size<size-1)return i+1;
 if(d===4&&i<size*(size-1))return i+size;
 if(d===8&&i%size!==0)return i-1;
 return -1
}
// Generate one winding road, or enumerate only the roads the actual pieces can form.
// Never enumerate unconstrained paths on a large grid.
function roadSearch({size,startNode,homeNode},length,shapes){
 const roads=[],path=[startNode],bits=Array(size*size).fill(0);
 bits[startNode]=1;
 let budget=shapes?16000:2400;
 function visit(i,entry){
  if(--budget<0)return;
  if(i===homeNode){
   if(!length||path.length===length)roads.push({path:path.slice(),bits:bits.slice()});
   return
  }
  const row=Math.floor(i/size),col=i%size;
  if(length&&path.length+row+Math.abs(col-homeNode)>length)return;
  const exits=shapes?(straight(shapes[i])?[opposite(entry)]:[turnTile(entry),reverseTurn(entry)]):shuffle([1,2,4,8]);
  for(const d of exits){
   const to=neighbor(size,i,d);
   if(to<0||bits[to]||(to===homeNode&&d!==1))continue;
   bits[i]=entry|d;bits[to]=opposite(d);path.push(to);
   visit(to,opposite(d));
   path.pop();bits[to]=0;
   if(budget<0||(!shapes&&roads.length))return
  }
 }
 path.push(startNode-size);
 visit(startNode-size,4);
 return budget<0?[]:roads
}
const spelled=(words,path)=>path.map(i=>words[i]).filter(Boolean);
// Compact phone board, using the same road and turn rules as the original adventure.
function buildRoad(words,decoys,round){
 const grid={size:5,startNode:22,homeNode:2};
 const length=round<3?11:round<7?13:15;
 const fallback=[22,17,16,15,10,11,12,13,8,7,2];
 for(let attempt=0;attempt<=60;attempt++){
   const goal=attempt===60?{path:fallback,bits:fallbackBits()}:roadSearch(grid,length)[0];
   if(!goal)continue;
   const labels=Array(25).fill("");
   const path=goal.path;
   words.forEach((word,i)=>labels[path[Math.round((i+1)*(path.length-1)/(words.length+1))]]=word);
   const unused=shuffle(labels.map((_,i)=>i).filter(i=>!goal.bits[i]));
   const tiles=goal.bits.map(b=>b||shuffle([3,6,9,12,5,10])[0]);
   const routes=roadSearch(grid,0,tiles);
   const other=routes.filter(r=>r.path.some(i=>!goal.bits[i]));
   if(!other.length&&attempt<30)continue;
   const locations=[...new Set([...other.map(r=>r.path.find(i=>!goal.bits[i])),...unused])];
   decoys.forEach((w,i)=>labels[locations[i]]=w);
   if(attempt<60&&other.some(r=>spelled(labels,r.path).join(" ")===words.join(" ")))continue;
   const scrambled=shuffle(path.slice(1,-1)).slice(0,5+Math.floor(round/2));
   for(const i of scrambled)tiles[i]=reverseTurn(tiles[i]);
   const m={...grid,tiles,words:labels,solutions:[goal],history:[]};
   if(!traceMaze(m).home||attempt===60)return m;
 }
 function fallbackBits(){
   const b=Array(25).fill(0);
   for(let i=1;i<fallback.length;i++){
     const prev=fallback[i-1],to=fallback[i],d=[1,2,4,8].find(v=>neighbor(5,prev,v)===to);
     b[prev]|=d;b[to]|=opposite(d);
   }
   return b;
 }
}
function traceMaze({tiles,size,startNode,homeNode}){
 let at=startNode,out=tiles[at];
 const path=[at];
 while(at!==homeNode){
  const to=neighbor(size,at,out),entry=opposite(out);
  if(to<0||path.includes(to)||!(tiles[to]&entry))break;
  path.push(to);out=tiles[to]^entry;at=to
 }
 return {path,home:at===homeNode}
}
function inspectMaze(m,q){
 const {path,home}=traceMaze(m),picked=spelled(m.words,path);
 const mismatch=picked.findIndex((w,i)=>w!==q.words[i]);
 const complete=mismatch===-1&&picked.length===q.words.length;
 return {path,home,picked,mismatch,complete,win:home&&complete}
}
function rotateRoad(m,i){
 if(i===m.startNode||i===m.homeNode||!Number.isInteger(i)||i<0||i>=m.tiles.length)return;
 m.tiles[i]=turnTile(m.tiles[i]);m.history.push(i)
}
function undoRoad(m){
 const i=m.history.pop();
 if(i!=null)m.tiles[i]=reverseTurn(m.tiles[i]);
 return i
}
function nextHint(m){
 let best=null;
 for(const r of m.solutions){
  let cost=0,first=null;
  for(const i of r.path){
   let t=m.tiles[i],turns=0;
   while(t!==r.bits[i]){turns++;t=turnTile(t)}
   if(turns&&!first)first={node:i,turns};
   cost+=turns
  }
  if(!best||cost<best.cost)best={cost,first}
 }
 return best.first
}
