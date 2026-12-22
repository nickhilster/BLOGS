(()=>{'use strict';
const canvas=document.getElementById('scene'),overlay=document.getElementById('entities'),mainCtx=canvas.getContext('2d'),actorCtx=overlay.getContext('2d'),mq=matchMedia('(prefers-reduced-motion: reduce)'),$=id=>document.getElementById(id);
if(!mainCtx||!actorCtx)return;let c=mainCtx;
const sourceArticle=$('article-content');
if(sourceArticle){
 const targets=[document.querySelector('.maze-chapter .reading'),document.querySelector('.blocks-chapter .reading'),document.querySelector('.snake-chapter .reading'),document.querySelector('.city-chapter .reading')];
 const starts={'the-world-learns-how-you-play':1,'generate-the-next-chapter-while-you-are-away':2,'the-new-work-of-game-development':3};
 if(targets.some(t=>!t)||Object.keys(starts).some(id=>!sourceArticle.querySelector('#'+id)))return;
 let group=0;const receipt=document.querySelector('.world-receipt');
 for(const child of [...sourceArticle.childNodes]){if(child.nodeType===1&&child.id in starts)group=starts[child.id];if(group===3&&receipt)targets[group].insertBefore(child,receipt);else targets[group].appendChild(child)}
 sourceArticle.remove();
 for(const id of ['blocks-chapter','snake-chapter','city-chapter','cinematic-finale'])$(id).hidden=false;
 document.body.classList.add('game-ready');document.querySelector('.game-hud').hidden=false;
}

let seed=63391;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const glyphs={
A:['01110','11011','10001','11111','10001','10001','10001'],
D:['11110','10011','10001','10001','10001','10011','11110'],
E:['11111','10000','10000','11110','10000','10000','11111'],
F:['11111','10000','10000','11110','10000','10000','10000'],
G:['01111','11000','10000','10111','10001','11001','01111'],
H:['10001','10001','10001','11111','10001','10001','10001'],
I:['11111','00100','00100','00100','00100','00100','11111'],
L:['10000','10000','10000','10000','10000','10000','11111'],
M:['10001','11011','11111','10101','10001','10001','10001'],
N:['10001','11001','11101','10111','10011','10001','10001'],
O:['01110','11011','10001','10001','10001','11011','01110'],
S:['11111','10000','10000','11111','00001','00001','11111'],
T:['11111','00100','00100','00100','00100','00100','00100']};
function titleGraph(mobile=false){
 const lines=mobile?['THE','INFINITE','GAME IS','STILL','MADE OF','DOTS']:['THE INFINITE','GAME IS STILL','MADE OF DOTS'],widthOf=s=>[...s].reduce((a,ch)=>a+(ch===' '?3:6),0)-1,W=Math.max(...lines.map(widthOf))+4,H=lines.length*9+1,grid=new Uint8Array(W*H),ink=new Uint8Array(W*H),groups=[];
 const set=(x,y,bright=false)=>{if(x>=0&&x<W&&y>=0&&y<H){grid[y*W+x]=1;if(bright)ink[y*W+x]=1}};
 for(let j=0;j<lines.length;j++){let text=lines[j],x=Math.floor((W-widthOf(text))/2),y=1+j*9,line=[];for(let ch of text){if(ch===' '){x+=3;continue}let points=[];for(let row=0;row<7;row++)for(let col=0;col<5;col++)if(glyphs[ch][row][col]==='1'){set(x+col,y+row,true);points.push([x+col,y+row])}line.push(points);x+=6}groups.push(line)}
 // Thin, dim bridges connect individual letter corridors without erasing their visual spacing.
 function connect(A,B){let a,b,best=1e9;for(let p of A)for(let q of B){let d=Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);if(d<best){best=d;a=p;b=q}}
 let [x,y]=a;while(x!==b[0]){x+=Math.sign(b[0]-x);set(x,y)}while(y!==b[1]){y+=Math.sign(b[1]-y);set(x,y)}}
 for(let j=0;j<groups.length;j++){let line=groups[j];for(let k=1;k<line.length;k++)connect(line[k-1],line[k]);if(j)connect(groups[j-1].flat(),line.flat())}
 return graph(W,H,grid,ink);
}
function randomGraph(){let W=31,H=23,R=15,C=11,grid=new Uint8Array(W*H),n=(x,y)=>(y*2+1)*W+x*2+1,xy=p=>[p%W,Math.floor(p/W)];
 for(let y=0;y<C;y++)for(let x=0;x<R;x++)grid[n(x,y)]=1;
 function link(a,b){let [ax,ay]=xy(a),[bx,by]=xy(b),x=(ax+bx)/2,y=(ay+by)/2;grid[y*W+x]=1;grid[y*W+W-1-x]=1}
 let stack=[n(0,0)],seen=new Set(stack);while(stack.length){let p=stack.at(-1),[px,py]=xy(p),x=(px-1)/2,y=(py-1)/2,options=dirs.map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>a>=0&&b>=0&&a<R&&b<C).map(([a,b])=>n(a,b)).filter(q=>!seen.has(q));if(!options.length){stack.pop();continue}let q=options[Math.floor(rand()*options.length)];link(p,q);seen.add(q);stack.push(q)}
 for(let x=0;x<R-1;x++){link(n(x,0),n(x+1,0));link(n(x,C-1),n(x+1,C-1))}
 for(let y=0;y<C-1;y++){link(n(0,y),n(0,y+1));link(n(R-1,y),n(R-1,y+1))}
 for(let y=0;y<C;y++)for(let x=0;x<R;x++){if(x<R-1&&rand()<.17)link(n(x,y),n(x+1,y));if(y<C-1&&rand()<.17)link(n(x,y),n(x,y+1))}
 return graph(W,H,grid,grid)}
function graph(W,H,grid,ink){let N=W*H,open=[],neighbors=Array.from({length:N},()=>[]);for(let p=0;p<N;p++)if(grid[p]){open.push(p);let x=p%W,y=Math.floor(p/W);for(let [dx,dy] of dirs){let xx=x+dx,yy=y+dy,q=yy*W+xx;if(xx>=0&&xx<W&&yy>=0&&yy<H&&grid[q])neighbors[p].push(q)}}
 let distances=Array(N);for(let p of open){let d=new Int16Array(N).fill(-1),q=[p];d[p]=0;for(let i=0;i<q.length;i++)for(let next of neighbors[q[i]])if(d[next]<0){d[next]=d[q[i]]+1;q.push(next)}distances[p]=d}return {W,H,grid,ink,open,neighbors,distances}}
const colors=['#65ffff','#ff39bc','#a86aff','#ffca60'];let width=innerWidth,height=innerHeight,dpr=1,heroG=titleGraph(width<=700),mazeG=randomGraph();
function nearest(g,x,y){let best=1e9,q=g.open[0];for(let p of g.open){let d=(p%g.W+.5-x*g.W)**2+(Math.floor(p/g.W)+.5-y*g.H)**2;if(d<best){best=d;q=p}}return q}
function world(g){let spawns=[[.50,.76],[.17,.12],[.82,.13],[.5,.34]].map(([x,y])=>nearest(g,x,y)),actors=spawns.map((p,i)=>({at:p,to:p,prev:-1,progress:0,color:colors[i],speed:i===0?6.3:3.2+i*.22,tail:[],dir:null})),dots=new Uint8Array(g.grid);for(let p of spawns)dots[p]=0;return {g,spawns,actors,dots,remaining:g.open.length-new Set(spawns).size,delay:.4,eaten:0,round:0,captures:0,t:0}}
let titleWorld=world(heroG),mazeWorld=world(mazeG),mazeMapped=false;
function position(g,a){return [mix(a.at%g.W,a.to%g.W,a.progress)+.5,mix(Math.floor(a.at/g.W),Math.floor(a.to/g.W),a.progress)+.5]}
function closestDirection(g,a,dir){if(!dir)return null;let x=a.at%g.W,y=Math.floor(a.at/g.W),p=(y+dir[1])*g.W+x+dir[0];return g.neighbors[a.at].includes(p)?p:null}
function moveChoice(w,a,i,manual){let g=w.g,options=g.neighbors[a.at];if(i===0&&manual){let dest=closestDirection(g,a,manualDir)||closestDirection(g,a,a.dir);if(dest!==null){a.dir=[dest%g.W-a.at%g.W,Math.floor(dest/g.W)-Math.floor(a.at/g.W)];return dest}return a.at}
 if(options.length>1&&options.some(p=>p!==a.prev))options=options.filter(p=>p!==a.prev);
 let best=-Infinity,pick=options[0];for(let q of options){let score;
 if(i===0){let near=1e6;for(let p of g.open)if(w.dots[p])near=Math.min(near,g.distances[q][p]);let d=Math.min(...w.actors.slice(1).map(h=>g.distances[q][h.to]));score=(w.dots[q]?8:0)-near*1.4+Math.min(8,d)*1.1-(d<4?(4-d)*9:0)}
 else{let target=w.actors[0].to;score=-g.distances[q][target]+rand()*(i===3?5:1.7)}score+=rand()*.4;if(score>best){best=score;pick=q}}return pick??a.at}
function stepMaze(w,dt,manual){w.t+=dt;if(w.delay>0){w.delay-=dt;return}
 if(!w.remaining){w.round++;w.dots=new Uint8Array(w.g.grid);w.remaining=w.g.open.length;for(let p of w.spawns){if(w.dots[p])w.remaining--;w.dots[p]=0}}
 for(let i=0;i<w.actors.length;i++){let a=w.actors[i],travel=a.speed*dt;while(travel>1e-7){if(a.to===a.at){a.to=moveChoice(w,a,i,manual);a.progress=0;if(a.to===a.at)break}let d=Math.min(travel,1-a.progress);a.progress+=d;travel-=d;if(a.progress>1-1e-7){a.prev=a.at;a.at=a.to;a.progress=0;if(i===0&&w.dots[a.at]){w.dots[a.at]=0;w.eaten++;w.remaining--}}}a.tail.unshift(position(w.g,a));if(a.tail.length>10)a.tail.pop()}
 let [x,y]=position(w.g,w.actors[0]);for(let a of w.actors.slice(1)){let [xx,yy]=position(w.g,a);if(Math.hypot(x-xx,y-yy)<.53){w.captures++;w.actors.forEach((a,i)=>{a.at=a.to=w.spawns[i];a.prev=-1;a.progress=0;a.tail=[];a.dir=null});w.delay=.5;break}}
}
function transferMaze(){if(mazeMapped)return;mazeMapped=true;titleWorld.actors.forEach((a,i)=>{let [x,y]=position(heroG,a),p=nearest(mazeG,x/heroG.W,y/heroG.H),b=mazeWorld.actors[i];b.at=b.to=p;b.progress=0;b.prev=-1;b.tail=[]});mazeWorld.delay=0}
// Falling blocks: a genuine board, legal rotations, collisions, gravity, clears and autoplay placement.
const cols=12,rows=20,palette=['#66ffea','#a96dff','#f85bb9','#ffca63','#6aa4ff','#f68d63','#91fa9b'];
const shapes=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[0,1],[1,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]]];
function rotation(shape,k){let p=shape.map(v=>[...v]);for(let i=0;i<k;i++)p=p.map(([x,y])=>[-y,x]);let minX=Math.min(...p.map(p=>p[0])),minY=Math.min(...p.map(p=>p[1]));return p.map(([x,y])=>[x-minX,y-minY])}
let board=Array.from({length:rows},()=>Array(cols).fill(-1)),piece=null,bag=[],lines=0,drops=0,blockTime=0,fallTime=0,goal=null,blockReset=0;
function valid(shape,x,y,b=board){return shape.every(([dx,dy])=>x+dx>=0&&x+dx<cols&&y+dy<rows&&(y+dy<0||b[y+dy][x+dx]===-1))}
function clearRows(b){let out=b.filter(row=>row.some(v=>v<0)),n=rows-out.length;while(out.length<rows)out.unshift(Array(cols).fill(-1));return [out,n]}
function chooseGoal(){let best=Infinity,g=null;for(let r=0;r<4;r++){let s=rotation(shapes[piece.kind],r),maxX=Math.max(...s.map(p=>p[0]));for(let x=0;x<cols-maxX;x++){if(!valid(s,x,0))continue;let y=0;while(valid(s,x,y+1))y++;let tmp=board.map(row=>row.slice());for(let [dx,dy] of s)tmp[y+dy][x+dx]=piece.kind;let [b,n]=clearRows(tmp),heights=[],holes=0;for(let j=0;j<cols;j++){let peak=b.findIndex(row=>row[j]>=0);heights.push(peak<0?0:rows-peak);if(peak>=0)for(let k=peak+1;k<rows;k++)if(b[k][j]<0)holes++}let bump=heights.slice(1).reduce((a,h,i)=>a+Math.abs(h-heights[i]),0),score=holes*7.4+heights.reduce((a,b)=>a+b,0)*.42+bump*.61+Math.max(...heights)*.85-n*10;if(score<best){best=score;g={x,r}}}}return g}
function spawnBlock(){if(!bag.length){bag=[0,1,2,3,4,5,6];for(let i=bag.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}}let kind=bag.pop();piece={kind,r:0,shape:rotation(shapes[kind],0),x:Math.floor(cols/2)-1,y:0};if(!valid(piece.shape,piece.x,piece.y)){board=Array.from({length:rows},()=>Array(cols).fill(-1));blockReset++;}goal=chooseGoal()}
function lock(){for(let [x,y] of piece.shape){if(piece.y+y>=0)board[piece.y+y][piece.x+x]=piece.kind}let [b,n]=clearRows(board);board=b;lines+=n;drops++;spawnBlock()}
function blockMove(key){if(!piece)return false;if(key==='ArrowLeft'||key==='ArrowRight'){let x=piece.x+(key==='ArrowLeft'?-1:1);if(valid(piece.shape,x,piece.y)){piece.x=x;return true}}
 if(key==='ArrowUp'){let r=(piece.r+1)%4,s=rotation(shapes[piece.kind],r);for(let dx of [0,-1,1,-2,2])if(valid(s,piece.x+dx,piece.y)){piece.r=r;piece.shape=s;piece.x+=dx;return true}}
 if(key==='ArrowDown'){if(valid(piece.shape,piece.x,piece.y+1))piece.y++;else lock();return true}return false}
function stepBlocks(dt,manual){blockTime+=dt;fallTime+=dt;if(!manual&&blockTime>.07&&goal){blockTime=0;if(piece.r!==goal.r)blockMove('ArrowUp');else if(piece.x!==goal.x)blockMove(piece.x<goal.x?'ArrowRight':'ArrowLeft')}
 const speed=manual?.52:.13;if(fallTime>speed){fallTime=0;blockMove('ArrowDown')}}
 // Seed a few deliberately irregular neon bricks so the second world looks alive as it arrives.
 for(let y=rows-3;y<rows;y++)for(let x=0;x<cols;x++)if((x*7+y*3)%9<4)board[y][x]=(x+y)%palette.length;
 spawnBlock();
// LCD snake: grid movement, food, growth and self/wall collisions. No external assets.
let snakeCols=innerWidth<=700?22:34,snakeRows=innerWidth<=700?42:22,snake=[],food=-1,snakeDir=[1,0],snakePending=null,snakeEaten=0,snakeResets=0,snakeSteps=0,snakeClock=0;
const snakePos=p=>[p%snakeCols,Math.floor(p/snakeCols)];
function snakeFood(){let occupied=new Set(snake),free=[];for(let p=0;p<snakeCols*snakeRows;p++)if(!occupied.has(p))free.push(p);if(!free.length){resetSnake();return}food=free[Math.floor(rand()*free.length)]}
function resetSnake(){let x=Math.floor(snakeCols*.43),y=Math.floor(snakeRows*.56);snake=[0,1,2,3,4,5].map(i=>y*snakeCols+x-i);snakeDir=[1,0];snakePending=null;snakeFood()}
resetSnake();
function snakeNext(p,d){let [x,y]=snakePos(p),xx=x+d[0],yy=y+d[1];return xx>=0&&xx<snakeCols&&yy>=0&&yy<snakeRows?yy*snakeCols+xx:-1}
function snakeLegal(p){return p!==-1&&!snake.slice(0,p===food?snake.length:snake.length-1).includes(p)}
function chooseSnake(){let head=snake[0],blocked=new Set(snake.slice(1,-1)),q=[head],seen=new Set([head]),first=new Map(),winner=null;
 for(let i=0;i<q.length;i++){let p=q[i];if(p===food){winner=first.get(p);break}for(let d of dirs){let n=snakeNext(p,d);if(n<0||seen.has(n)||blocked.has(n)||p===head&&!snakeLegal(n))continue;seen.add(n);first.set(n,p===head?d:first.get(p));q.push(n)}}
 if(winner)return winner;
 let best=-1,choice=null;for(let d of dirs){let p=snakeNext(head,d);if(!snakeLegal(p))continue;let seen=new Set([p]),cells=[p];for(let i=0;i<cells.length;i++)for(let move of dirs){let n=snakeNext(cells[i],move);if(n>=0&&!blocked.has(n)&&!seen.has(n)){seen.add(n);cells.push(n)}}if(cells.length>best){best=cells.length;choice=d}}return choice||snakeDir}
function snakeKey(key){let d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[key];if(d&&!(d[0]===-snakeDir[0]&&d[1]===-snakeDir[1]))snakePending=d}
function stepSnake(dt,manual){snakeClock+=dt;if(snakeClock<(manual?.15:.105))return;snakeClock=0;snakeSteps++;let d=manual?(snakePending||snakeDir):chooseSnake(),n=snakeNext(snake[0],d);snakePending=null;if(!snakeLegal(n)){snakeResets++;resetSnake();return}snakeDir=d;snake.unshift(n);if(n===food){snakeEaten++;snakeFood()}else snake.pop()}
function lcdLayout(){let s=Math.min(width*(width<=700?.85:.91)/snakeCols,height*.84/snakeRows);return {s,x:(width-snakeCols*s)/2,y:(height-snakeRows*s)/2}}
function lcdDraw(l,alpha){if(alpha<=.001)return;c.save();c.globalAlpha=alpha;c.fillStyle='#1b2725';c.fillRect(0,0,width,height);let frame=14,cx=l.x-frame,cy=l.y-frame,ww=snakeCols*l.s+frame*2,hh=snakeRows*l.s+frame*2;c.fillStyle='#40534b';c.beginPath();c.roundRect(cx-11,cy-11,ww+22,hh+22,19);c.fill();c.strokeStyle='#87978a';c.lineWidth=2;c.stroke();c.fillStyle='#243d30';c.beginPath();c.roundRect(cx,cy,ww,hh,8);c.fill();let g=c.createLinearGradient(l.x,l.y,l.x+snakeCols*l.s,l.y+snakeRows*l.s);g.addColorStop(0,'#bcd596');g.addColorStop(.5,'#a4bf7b');g.addColorStop(1,'#8ca966');c.fillStyle=g;c.fillRect(l.x,l.y,snakeCols*l.s,snakeRows*l.s);
 c.fillStyle='#253b2522';for(let y=0;y<snakeRows;y++)for(let x=0;x<snakeCols;x++){let xx=l.x+x*l.s,yy=l.y+y*l.s;c.fillRect(xx+1,yy+1,l.s-2,l.s-2)}
 c.strokeStyle='#314d2c5c';c.lineWidth=2;c.strokeRect(l.x+1,l.y+1,snakeCols*l.s-2,snakeRows*l.s-2);c.restore()}
function snakeDraw(l,alpha){if(alpha<=.001)return;c.save();c.globalAlpha=alpha;let s=l.s,px=(p)=>{let [x,y]=snakePos(p);return [l.x+x*s,l.y+y*s]};for(let i=snake.length-1;i>=0;i--){let [x,y]=px(snake[i]);c.fillStyle=i===0?'#1b3522':'#29472a';c.fillRect(x+.08*s,y+.08*s,.84*s,.84*s);if(i===0){c.fillStyle='#c4dca0';let ex=snakeDir[0]===-1?.22:snakeDir[0]===1?.62:.22,ey=snakeDir[1]===-1?.22:snakeDir[1]===1?.62:.22;c.fillRect(x+ex*s,y+ey*s,s*.15,s*.15);if(snakeDir[0])c.fillRect(x+ex*s,y+.65*s,s*.15,s*.15);else c.fillRect(x+.65*s,y+ey*s,s*.15,s*.15)}}
 let [fx,fy]=px(food);c.fillStyle='#2c4729';c.fillRect(fx+.2*s,fy+.2*s,.6*s,.6*s);c.fillStyle='#b4ce87';c.fillRect(fx+.4*s,fy+.4*s,.2*s,.2*s);c.restore()}

// Shared original 3D concept city: camera-independent entity positions and activated nodes.
const cinematic=document.body.dataset.cityStyle==='cinematic',CITY_EXTENT=24,ROAD=6;
const cityRand=i=>{const x=Math.sin(i*127.1+91.7)*43758.5453;return x-Math.floor(x)};
const cityBuildings=[],cityBeacons=[],cityCars=[];
for(let z=-CITY_EXTENT;z<CITY_EXTENT;z+=ROAD)for(let x=-CITY_EXTENT;x<CITY_EXTENT;x+=ROAD){
 let i=cityBuildings.length,h=2.3+cityRand(i+2)*9.8; if((i%11)===2)h+=4;
 cityBuildings.push({x:x+3,z:z+3,w:3.8+cityRand(i+28)*.55,d:3.8+cityRand(i+38)*.55,h,id:i,hue:i%4});
}
for(let [x,z] of [[-18,-12],[-6,6],[6,-12],[18,12],[-12,18],[12,0]])cityBeacons.push({x,z,active:false});
function makeWalker(x,z,dx,dz,color,speed){return {x,z,dx,dz,tx:x+dx*ROAD,tz:z+dz*ROAD,request:null,color,speed,steps:0,trail:[]}}
let avatar=makeWalker(0,0,0,-1,'#91fff5',2.3);
for(let i=0;i<7;i++){let x=(Math.floor(cityRand(90+i)*7)-3)*ROAD,z=(Math.floor(cityRand(190+i)*7)-3)*ROAD,d=dirs[i%4];cityCars.push(makeWalker(x,z,d[0],d[1],['#fe5bac','#a98cff','#ffc66b','#5ad6ff'][i%4],2.8+cityRand(31+i)*1.4))}
let cityTime=0,cityActivated=0,cityCameraDirector=false,cityTicks=0,cityCamera=null,cityKeyIntent=null,finaleTriggered=false;let cityBlend=0,streetLook=null,cityTrail=[[0,4.8],[0,0]],lastCameraTime=0;
function cityAllowed(x,z){return x>=-CITY_EXTENT&&x<=CITY_EXTENT&&z>=-CITY_EXTENT&&z<=CITY_EXTENT}
function segment(a,manual){let choices=dirs.filter(([dx,dz])=>cityAllowed(a.x+dx*ROAD,a.z+dz*ROAD));let d=null;if(manual&&cityKeyIntent){d=choices.find(v=>v[0]===cityKeyIntent[0]&&v[1]===cityKeyIntent[1]);if(!d)d=choices.find(v=>v[0]===a.dx&&v[1]===a.dz)}else if(manual)return;
 if(!d){let nonReverse=choices.filter(v=>v[0]!==-a.dx||v[1]!==-a.dz);if(nonReverse.length)choices=nonReverse;d=choices[Math.floor(cityRand(a.steps*7+Math.round(a.x*13+a.z*19)+cityCars.indexOf(a)*113+225)*choices.length)]||choices[0]}
 if(!d)return;a.dx=d[0];a.dz=d[1];a.tx=a.x+a.dx*ROAD;a.tz=a.z+a.dz*ROAD;a.steps++;
}
function walk(a,dt,manual){let budget=a.speed*dt;while(budget>1e-6){let dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);if(d<.0001){a.x=a.tx;a.z=a.tz;segment(a,manual);dx=a.tx-a.x;dz=a.tz-a.z;d=Math.hypot(dx,dz);if(d<.0001)break}let m=Math.min(d,budget);a.x+=dx/d*m;a.z+=dz/d*m;budget-=m}a.trail.unshift([a.x,a.z]);if(a.trail.length>28)a.trail.pop()}
function cityKey(k){cityKeyIntent={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k]||null}
function cityStep(dt,manual){cityTime+=dt;cityTicks++;walk(avatar,dt,manual);let prev=cityTrail.at(-1);if(Math.hypot(avatar.x-prev[0],avatar.z-prev[1])>.015){cityTrail.push([avatar.x,avatar.z]);if(cityTrail.length>900)cityTrail.shift()}for(let a of cityCars)walk(a,dt,false);for(let b of cityBeacons)if(!b.active&&Math.hypot(b.x-avatar.x,b.z-avatar.z)<1.1){b.active=true;cityActivated++;updateHUD()}}
const vadd=(a,b)=>a.map((v,i)=>v+b[i]),vsub=(a,b)=>a.map((v,i)=>v-b[i]),vmul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>vmul(a,1/(Math.hypot(...a)||1));
function followTrail(distance){let remain=distance;for(let i=cityTrail.length-1;i>0;i--){let a=cityTrail[i],b=cityTrail[i-1],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>=remain&&d>0)return [mix(a[0],b[0],remain/d),mix(a[1],b[1],remain/d)];remain-=d}let p=cityTrail[0];return [p[0],p[1]]}
function getCamera(){
 const now=performance.now(),dt=lastCameraTime?Math.min(.05,(now-lastCameraTime)/1000):1/60;lastCameraTime=now;
 const target=cityCameraDirector?1:0;
 if(mq.matches||paused)cityBlend=target;else cityBlend=clamp(cityBlend+Math.sign(target-cityBlend)*Math.min(Math.abs(target-cityBlend),dt/1.65),0,1);
 const blend=smooth(cityBlend),angle=Math.PI*.24,isoEye=[Math.cos(angle)*54,45,Math.sin(angle)*54],isoLook=[0,2,0];
 const back=followTrail(4.8),streetEye=[back[0],3.1,back[1]],targetLook=[avatar.x+avatar.dx*9,1.4,avatar.z+avatar.dz*9];
 if(!streetLook||mq.matches)streetLook=targetLook;else streetLook=streetLook.map((v,i)=>mix(v,targetLook[i],1-Math.exp(-dt*4.5)));
 // Move above the road first, then descend; the road-following camera never snaps at a turn.
 const horizontal=smooth(clamp(cityBlend*1.55,0,1)),vertical=smooth(clamp((cityBlend-.34)/.66,0,1));
 const eye=[mix(isoEye[0],streetEye[0],horizontal),mix(isoEye[1],streetEye[1],vertical),mix(isoEye[2],streetEye[2],horizontal)];
 const look=isoLook.map((v,i)=>mix(v,streetLook[i],blend)),f=unit(vsub(look,eye)),r=unit(cross(f,[0,1,0])),u=unit(cross(r,f));
 document.body.dataset.camera=target?'cinematic':'isometric';document.body.dataset.cameraBlend=cityBlend.toFixed(3);
 return {eye,f,r,u,ortho:blend<.5,blend,focus:height*.72,orthoScale:Math.min(width*.98,height*.99)/61,cx:width*.5,cy:height*mix(.52,.51,blend)}
}
function camPoint(cam,p){let d=vsub(p,cam.eye);return [dot(d,cam.r),dot(d,cam.u),dot(d,cam.f)]}
function screenPoint(cam,p){let q=camPoint(cam,p);if(q[2]<.65)return null;return project(cam,q)}
function project(cam,q){let f=mix(cam.orthoScale,cam.focus/q[2],cam.blend);return [cam.cx+q[0]*f,cam.cy-q[1]*f,q[2]]}
function clipPoly(cam,pts){let q=pts.map(p=>camPoint(cam,p)),out=[];for(let i=0;i<q.length;i++){let a=q[i],b=q[(i+1)%q.length],ai=a[2]>=.65,bi=b[2]>=.65;if(ai)out.push(a);if(ai!==bi){let t=(.65-a[2])/(b[2]-a[2]);out.push(a.map((v,j)=>mix(v,b[j],t)))}}return out.map(p=>project(cam,p))}
function poly(cam,points,fill,stroke=null,lineWidth=1){let p=clipPoly(cam,points);if(p.length<3)return;c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let q of p.slice(1))c.lineTo(q[0],q[1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lineWidth;c.stroke()}}
function line3(cam,a,b,col,w=1){let aa=camPoint(cam,a),bb=camPoint(cam,b);if(aa[2]<.65&&bb[2]<.65)return;if(aa[2]<.65){let t=(.65-aa[2])/(bb[2]-aa[2]);aa=aa.map((v,j)=>mix(v,bb[j],t))}if(bb[2]<.65){let t=(.65-bb[2])/(aa[2]-bb[2]);bb=bb.map((v,j)=>mix(v,aa[j],t))}let p=project(cam,aa),q=project(cam,bb);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function groundRect(cam,x1,z1,x2,z2,color,stroke=null,y=0){poly(cam,[[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],color,stroke,.8)}
const neon=['#40e9ff','#c46aff','#ff5da8','#ffc67b'];
function facesFor(b,cam,extrusion){let x=b.x-b.w/2,X=b.x+b.w/2,z=b.z-b.d/2,Z=b.z+b.d/2,h=b.h*extrusion,base=[[x,0,z],[X,0,z],[X,0,Z],[x,0,Z]],top=base.map(([x,y,z])=>[x,h,z]),faces=[];
 for(let i=0;i<4;i++){let j=(i+1)%4,A=base[i],B=base[j],outward=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]][i];if(dot(outward,vsub(cam.eye,A))<=0)continue;let pts=[A,B,top[j],top[i]],depth=pts.reduce((s,p)=>s+camPoint(cam,p)[2],0)/4;faces.push({type:'side',pts,depth,b,side:i,h})}
 if(cam.eye[1]>h){let depth=top.reduce((s,p)=>s+camPoint(cam,p)[2],0)/4;faces.push({type:'roof',pts:top,depth,b,h})}return faces}
function drawFace(f,cam){let b=f.b,col=neon[b.hue],s=f.side,street=!cam.ortho;
 if(f.type==='roof'){poly(cam,f.pts,cinematic?'#16182d':'#1a243a',col+'95',street?1.1:.7);let x=b.x,z=b.z,h=f.h,sz=.48+cityRand(b.id+101)*.4;groundRect(cam,x-sz,z-sz,x+sz,z+sz,'#131527',col+'88',h+.04);if(b.id%6===0){line3(cam,[x,h,z],[x,h+1.4,z],col,1.4);let p=screenPoint(cam,[x,h+1.4,z]);if(p)glow(p[0],p[1],street?2:1.6,col,.8)}return}
 poly(cam,f.pts,['#131e32','#10172b','#19182e','#132337'][s],col+'86',street?1.2:.85);
 let [A,B]=f.pts,dx=B[0]-A[0],dz=B[2]-A[2];line3(cam,[A[0],f.h-.04,A[2]],[B[0],f.h-.04,B[2]],col+'af',street?1.7:1.1);if(b.id%3===0){line3(cam,[A[0],.15,A[2]],[A[0],f.h,A[2]],col+'9a',street?1.4:.9)}let floor=Math.max(1,Math.floor(f.h/.94)),count=4;
 for(let level=0;level<floor;level++)for(let i=0;i<count;i++){if(cityRand(b.id*257+level*7+i*31+s*11)>.70)continue;let t=(i+.22)/count,t2=(i+.75)/count,y=.30+level*.91;if(y+.28>f.h)continue;let a=[A[0]+dx*t,y,A[2]+dz*t],bb=[A[0]+dx*t2,y,A[2]+dz*t2],cc=[bb[0],y+.27,bb[2]],dd=[a[0],y+.27,a[2]];let bright=cityRand(b.id*41+level*11+i)>.86;poly(cam,[a,bb,cc,dd],col+(bright?'e0':'7b'))}
 if(b.id%7===2&&f.h>3.3){let y=f.h*.75,a=[A[0]+dx*.12,y,A[2]+dz*.12],bb=[A[0]+dx*.87,y,A[2]+dz*.87],cc=[bb[0],y+.42,bb[2]],dd=[a[0],y+.42,a[2]];poly(cam,[a,bb,cc,dd],'#101123',col+'c0',1.2);line3(cam,[a[0],y+.55,a[2]],[bb[0],y+.55,bb[2]],col,1.1);let ca=screenPoint(cam,a),cb=screenPoint(cam,bb),cd=screenPoint(cam,dd);if(ca&&cb&&cd){let ww=Math.hypot(cb[0]-ca[0],cb[1]-ca[1]),hh=Math.hypot(cd[0]-ca[0],cd[1]-ca[1]);if(ww>19&&hh>4){let mx=(ca[0]+cb[0]+cd[0]-ca[0])/2,my=(ca[1]+cb[1]+cd[1]-ca[1])/2;c.save();c.translate(mx,my);let angle=Math.atan2(cb[1]-ca[1],cb[0]-ca[0]);if(angle>Math.PI/2||angle< -Math.PI/2)angle+=Math.PI;c.rotate(angle);c.fillStyle=col;c.shadowColor=col;c.shadowBlur=street?8:3;c.font='bold '+Math.max(5,Math.min(18,hh*.75))+'px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(['NEXUS','NODE 07','BREACH','SIGNAL'][b.id%4],0,0,ww*.82);c.restore()}}}
}
function drawActor(a,cam,hero){let p=screenPoint(cam,[a.x,.12,a.z]),head=screenPoint(cam,[a.x,hero?1.25:.65,a.z]);if(!p||!head)return;let size=clamp(Math.abs(p[1]-head[1]),hero?3:2,hero?58:21),col=a.color;for(let i=0;i<a.trail.length;i+=4){let q=screenPoint(cam,[a.trail[i][0],.03,a.trail[i][1]]);if(q)glow(q[0],q[1],clamp(size*.06,1,3),col,(1-i/a.trail.length)*.32)}
 if(hero){c.save();c.strokeStyle=col;c.globalAlpha=.7;c.lineWidth=1.5;c.beginPath();c.ellipse(p[0],p[1],Math.max(5,size*.34),Math.max(2,size*.15),0,0,Math.PI*2);c.stroke();c.globalAlpha=1;c.shadowColor=col;c.shadowBlur=Math.max(4,size*.5);c.strokeStyle=col;c.lineWidth=Math.max(1.5,size*.09);c.beginPath();c.moveTo(p[0]-size*.18,p[1]);c.lineTo(head[0],head[1]+size*.25);c.lineTo(p[0]+size*.18,p[1]);c.stroke();c.fillStyle='#bcfff7';c.beginPath();c.arc(head[0],head[1],Math.max(2,size*.13),0,Math.PI*2);c.fill();c.restore()}
 else {c.fillStyle=col;c.save();c.shadowColor=col;c.shadowBlur=7;c.fillRect(p[0]-size*.3,p[1]-size*.36,size*.6,size*.25);c.restore()}}
function drawBeacon(b,cam){let p=screenPoint(cam,[b.x,.08,b.z]),top=screenPoint(cam,[b.x,1.7,b.z]);if(!p||!top)return;let col=b.active?'#a1fff2':'#ef69b7',size=Math.max(2,Math.min(12,Math.abs(p[1]-top[1])*.25));line3(cam,[b.x,.05,b.z],[b.x,1.65,b.z],col+'9b',1.2);glow(top[0],top[1],size*.35,col,.93);c.strokeStyle=col+'a7';c.lineWidth=1;c.beginPath();c.ellipse(p[0],p[1],size*1.25,size*.6,0,0,Math.PI*2);c.stroke()}
function cityDraw(alpha){if(alpha<=.001)return;let cam=getCamera(),extrusion=smooth(cityMix),street=!cam.ortho;c.save();c.globalAlpha=alpha;
 let bg=c.createLinearGradient(0,0,0,height);bg.addColorStop(0,cinematic?'#260b28':'#100b2b');bg.addColorStop(.55,'#07101d');bg.addColorStop(1,'#030711');c.fillStyle=bg;c.fillRect(0,0,width,height);
 if(street){let horizon=height*.32;let mist=c.createRadialGradient(width*.5,horizon,10,width*.5,horizon,width*.65);mist.addColorStop(0,'#ff579f27');mist.addColorStop(1,'#00000000');c.fillStyle=mist;c.fillRect(0,0,width,height)}
 // Orthogonal streets preserve the grid that was present in every preceding game.
 groundRect(cam,-CITY_EXTENT-1.2,-CITY_EXTENT-1.2,CITY_EXTENT+1.2,CITY_EXTENT+1.2,'#0c1825','#5b8edb67',-.04);
 for(let q=-CITY_EXTENT;q<=CITY_EXTENT;q+=ROAD){groundRect(cam,q-1.05,-CITY_EXTENT-1,q+1.05,CITY_EXTENT+1,'#152333',null,0);groundRect(cam,-CITY_EXTENT-1,q-1.05,CITY_EXTENT+1,q+1.05,'#152333',null,0);for(let h=-CITY_EXTENT;h<CITY_EXTENT;h+=2.1){line3(cam,[q,.018,h],[q,.018,h+.72],'#4fa0af99',1);line3(cam,[h,.018,q],[h+.72,.018,q],'#4fa0af99',1)}line3(cam,[q-1.04,.015,-CITY_EXTENT],[q-1.04,.015,CITY_EXTENT],'#6086e56d',1);line3(cam,[-CITY_EXTENT,.015,q+1.04],[CITY_EXTENT,.015,q+1.04],'#bc60da55',1)}
 let objects=cityBuildings.flatMap(b=>facesFor(b,cam,extrusion));for(let a of [avatar,...cityCars])objects.push({type:'actor',a,depth:camPoint(cam,[a.x,.5,a.z])[2]});for(let b of cityBeacons)objects.push({type:'beacon',b,depth:camPoint(cam,[b.x,.5,b.z])[2]});objects.sort((a,b)=>b.depth-a.depth);
 for(let f of objects){if(f.type==='actor')drawActor(f.a,cam,f.a===avatar);else if(f.type==='beacon')drawBeacon(f.b,cam);else drawFace(f,cam)}
 if(cam.ortho){let p=screenPoint(cam,[avatar.x,.15,avatar.z]),tag=screenPoint(cam,[avatar.x,15.6,avatar.z]);if(p&&tag){c.save();c.globalAlpha=manual?.95:.70;c.strokeStyle='#84ffff';c.setLineDash([3,5]);c.lineWidth=1;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(tag[0],tag[1]);c.stroke();c.setLineDash([]);c.fillStyle='#baffff';c.shadowColor='#5effff';c.shadowBlur=8;c.beginPath();c.moveTo(tag[0]-5,tag[1]-4);c.lineTo(tag[0]+5,tag[1]-4);c.lineTo(tag[0],tag[1]+4);c.closePath();c.fill();if(manual){c.font='bold 10px monospace';c.textAlign='center';c.fillText('Player 1',tag[0],tag[1]-11)}c.restore()}}

 // Tiny rain streaks live in the scene, not in the article.
 if(street){c.strokeStyle='#81deff2d';c.lineWidth=.7;for(let i=0;i<65;i++){let x=cityRand(i+901)*width,y=((cityRand(i+1701)*height+cityTime*(80+i%4*25))%height);c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+11);c.stroke()}}
 c.restore()}

let scrollMix=0,blockMix=0,snakeMix=0,cityMix=0,stage='maze',manual=false,manualDir=null,paused=mq.matches,last=0,frame=0,acc=0;
const directorButton=$('director'),button=$('activate'),motion=$('motion'),instructions=$('instructions'),touch=$('touch'),status=$('game-status'),announce=$('announcement');
function setManual(v){if(v&&stage==='blocks'&&!wordsReady)return;manual=v;document.body.classList.toggle('playing',v);manualDir=null;cityKeyIntent=null;button.setAttribute('aria-pressed',String(v));button.textContent=v?'■ Auto':'▸ Play';instructions.hidden=!v;touch.hidden=!(v&&matchMedia('(pointer:coarse)').matches);updateHUD();announce.textContent=v?'Game controls active. WASD or arrow keys. Escape returns to autoplay.':'Autoplay restored.';if(v&&paused)setPaused(false);if(!v&&stage==='blocks')goal=chooseGoal()}
function setPaused(v){paused=v;motion.setAttribute('aria-pressed',String(v));motion.textContent=v?'▷':'Ⅱ';motion.setAttribute('aria-label',v?'Resume ambient animation':'Pause ambient animation');if(v){cancelAnimationFrame(frame);frame=0;draw()}else if(!frame&&!document.hidden){last=0;frame=requestAnimationFrame(loop)}}
button.onclick=()=>setManual(!manual);directorButton.onclick=()=>{cityCameraDirector=!cityCameraDirector;directorButton.setAttribute('aria-pressed',String(cityCameraDirector));directorButton.textContent=cityCameraDirector?'Return view':'Director';announce.textContent='Camera changed. World state preserved.';draw()};$('city-play').onclick=()=>setManual(true);motion.onclick=()=>setPaused(!paused);

const blocksReading=document.querySelector('.blocks-chapter .reading');
let wordsReady=false,wordsStarted=false,wordsFinishedAt=0,wordCount=0;
const walker=document.createTreeWalker(blocksReading,NodeFilter.SHOW_TEXT),nodes=[];
while(walker.nextNode()){const n=walker.currentNode;if(n.parentElement.closest('p,h2')&&n.nodeValue.trim())nodes.push(n)}
for(const n of nodes){let frag=document.createDocumentFragment();for(const part of n.nodeValue.split(/(\s+)/)){if(!part)continue;if(/^\s+$/.test(part))frag.append(document.createTextNode(part));else{let span=document.createElement('span');span.className='word';span.textContent=part;frag.append(span);wordCount++}}n.replaceWith(frag)}
const words=[...blocksReading.querySelectorAll('.word')];words.forEach((el,i)=>el.style.setProperty('--delay',(i/Math.max(1,words.length-1)*1.75).toFixed(3)+'s'));blocksReading.classList.add('awaiting-words');
function updateHUD(){const label=stage==='city'?'PLAYER 1 · '+cityActivated+'/6 NODES':stage==='snake'?'SNAKE':stage==='blocks'?'BLOCKS':'MAZE';directorButton.hidden=stage!=='city';document.body.classList.toggle('city-mode',stage==='city');button.disabled=stage==='blocks'&&!wordsReady;status.textContent=label+' · '+(manual?'YOU PLAY':button.disabled?'ASSEMBLING':'AUTOPLAY');document.body.classList.toggle('lcd-mode',stage==='snake')}
function finishWords(){if(wordsReady)return;wordsReady=true;wordsFinishedAt=performance.now();blocksReading.classList.remove('awaiting-words','falling-words');updateHUD();if(paused)draw()}
function startWords(){if(wordsStarted)return;wordsStarted=true;blocksReading.classList.remove('awaiting-words');if(mq.matches){finishWords();return}blocksReading.classList.add('falling-words');setTimeout(finishWords,2400)}

function stageScroll(){let hero=document.querySelector('.hero'),second=$('blocks-chapter').getBoundingClientRect(),third=$('snake-chapter').getBoundingClientRect(),fourth=$('city-chapter').getBoundingClientRect();scrollMix=smooth(scrollY/(hero.offsetHeight*.72));blockMix=smooth((height*.88-second.top)/(height*.75));snakeMix=smooth((height*.88-third.top)/(height*.75));cityMix=smooth((height*.88-fourth.top)/(height*.75));if(blocksReading.getBoundingClientRect().top<height*.78||second.bottom<height)startWords();if(scrollMix>.015)transferMaze();let next=cityMix>.62?'city':snakeMix>.62?'snake':blockMix>.62?'blocks':'maze';if(next!==stage){stage=next;if(manual)setManual(false)}
 document.body.dataset.gameStage=stage;
 const distanceToBottom=document.documentElement.scrollHeight-(scrollY+height);
 if(stage==='city'&&cityMix>.98&&distanceToBottom<=Math.max(56,height*.06)&&!finaleTriggered){finaleTriggered=true;cityCameraDirector=true;directorButton.setAttribute('aria-pressed','true');directorButton.textContent='Return view';announce.textContent='Cinematic finale: the same city continues from Player 1’s perspective.';if(paused)draw()}
 updateHUD();if(paused)draw()}
addEventListener('scroll',stageScroll,{passive:true});
function key(k){let map={w:'ArrowUp',a:'ArrowLeft',s:'ArrowDown',d:'ArrowRight',W:'ArrowUp',A:'ArrowLeft',S:'ArrowDown',D:'ArrowRight'},v=map[k]||k;if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(v))return false;if(stage==='city')cityKey(v);else if(stage==='snake')snakeKey(v);else if(stage==='blocks')blockMove(v);else manualDir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[v];if(paused)draw();return true}
addEventListener('keydown',e=>{if(!manual)return;if(e.key==='Escape'){e.preventDefault();setManual(false);return}if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&key(e.key))e.preventDefault()});
touch.addEventListener('click',e=>{if(manual&&e.target.dataset.key)key(e.target.dataset.key)});
function resize(){width=innerWidth;height=innerHeight;let mobile=width<=700;if((snakeCols===22)!==mobile){snakeCols=mobile?22:34;snakeRows=mobile?42:22;resetSnake()}if((heroG.H>35)!==mobile){heroG=titleGraph(mobile);titleWorld=world(heroG);mazeMapped=false}dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);overlay.width=canvas.width;overlay.height=canvas.height;stageScroll();draw()}
addEventListener('resize',resize);mq.addEventListener('change',e=>setPaused(e.matches));
function layout(g,hero){let s=hero?Math.min(width*.90/g.W,height*.62/g.H):Math.min(width*.94/g.W,height*.94/g.H),cx=width*.5,cy=hero?height*.45:height*.5;return {s,x:cx-g.W*s/2,y:cy-g.H*s/2}}
function pos(l,g,p){return [l.x+(p%g.W+.5)*l.s,l.y+(Math.floor(p/g.W)+.5)*l.s]}
function glow(x,y,r,color,alpha=1){c.save();c.globalAlpha=alpha;c.fillStyle=color;c.shadowColor=color;c.shadowBlur=r*3.4;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()}
function graphDraw(w,l,alpha,hero){if(alpha<=.001)return;let g=w.g,s=l.s; c.save();c.globalAlpha=alpha;let grad=c.createLinearGradient(l.x,l.y,l.x+g.W*s,l.y+g.H*s);grad.addColorStop(0,'#a849ff');grad.addColorStop(.34,'#51b7ff');grad.addColorStop(.57,'#63fff6');grad.addColorStop(1,'#ff30b9');
 let path=new Path2D();for(let p of g.open){let x=p%g.W,y=Math.floor(p/g.W),xx=l.x+x*s,yy=l.y+y*s;
 if(hero&&!g.ink[p]){c.fillStyle='#ac9de666';c.beginPath();c.arc(xx+s/2,yy+s/2,.045*s,0,Math.PI*2);c.fill();continue}
 c.fillStyle=hero?'#2d235a8c':'#14152e';c.fillRect(xx+.05*s,yy+.05*s,.9*s,.9*s);
 for(let [dx,dy] of dirs){let X=x+dx,Y=y+dy,q=Y*g.W+X,inside=X>=0&&Y>=0&&X<g.W&&Y<g.H&&(hero?g.ink[q]:g.grid[q]);if(inside)continue;let a=.05*s,b=.95*s;if(dx===1){path.moveTo(xx+b,yy+a);path.lineTo(xx+b,yy+b)}else if(dx===-1){path.moveTo(xx+a,yy+a);path.lineTo(xx+a,yy+b)}else if(dy===1){path.moveTo(xx+a,yy+b);path.lineTo(xx+b,yy+b)}else{path.moveTo(xx+a,yy+a);path.lineTo(xx+b,yy+a)}}
 if(w.dots[p]){c.fillStyle=hero?'#fff4d1':'#ffdd9a';c.beginPath();c.arc(xx+.5*s,yy+.5*s,hero?.088*s:.065*s,0,Math.PI*2);c.fill()}
 }
 c.strokeStyle=grad;c.lineCap='round';c.lineJoin='round';c.shadowColor='#6d7dff';c.shadowBlur=hero?s*.65:s*.4;c.lineWidth=hero?s*.15:s*.11;c.stroke(path);c.shadowBlur=0;c.lineWidth=s*.045;c.stroke(path);c.restore()}
function actorDraw(a,x,y,r,alpha,t){if(alpha<.01)return;c.save();c.globalAlpha=alpha;c.translate(x,y);c.shadowColor=a.color;c.shadowBlur=r*2.2;c.lineWidth=Math.max(1,r*.22);c.strokeStyle=a.color;c.fillStyle=a.color;if(a.color===colors[0]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();c.rotate(t*.6);c.fillStyle='#d6ffff';c.fillRect(-r*.32,-r*.32,r*.64,r*.64)}else{c.rotate(t*.9);let sides=a.color===colors[1]?3:a.color===colors[2]?4:6;c.beginPath();for(let i=0;i<sides;i++){let x=Math.cos(i*Math.PI*2/sides)*r,y=Math.sin(i*Math.PI*2/sides)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.stroke();c.beginPath();c.arc(0,0,r*.23,0,Math.PI*2);c.fill()}c.restore()}
function blockLayout(){let s=Math.min(height*.91/rows,width*.87/cols);return {s,x:width*.5-cols*s/2,y:(height-rows*s)/2}}
function brick(x,y,s,col,alpha){c.save();c.globalAlpha=alpha;c.fillStyle=col+'38';c.strokeStyle=col;c.shadowColor=col;c.shadowBlur=s*.2;c.lineWidth=Math.max(1,s*.07);c.fillRect(x+s*.07,y+s*.07,s*.86,s*.86);c.strokeRect(x+s*.07,y+s*.07,s*.86,s*.86);c.shadowBlur=0;c.fillStyle=col+'98';c.fillRect(x+s*.13,y+s*.13,s*.68,s*.10);c.restore()}
function blocksDraw(l,t,active=false){if(t<.001)return;if(active){for(let [x,y] of piece.shape)brick(l.x+(piece.x+x)*l.s,l.y+(piece.y+y)*l.s,l.s,palette[piece.kind],t*(manual?.9:.30));return}c.save();c.globalAlpha=t*.44;c.strokeStyle='#a982e44d';c.lineWidth=1;c.strokeRect(l.x-4,l.y-4,cols*l.s+8,rows*l.s+8);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){c.fillStyle='#b99eff12';c.fillRect(l.x+x*l.s+2,l.y+y*l.s+2,l.s-4,l.s-4)}c.restore();for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(board[y][x]>=0)brick(l.x+x*l.s,l.y+y*l.s,l.s,palette[board[y][x]],t*(manual?.85:.45))}
function draw(){if(!width||!height)return;c=mainCtx;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#070510';c.fillRect(0,0,width,height);let g=c.createRadialGradient(width*.5,height*.45,10,width*.5,height*.45,Math.max(width,height)*.72);g.addColorStop(0,'#151230');g.addColorStop(1,'#070510');c.fillStyle=g;c.fillRect(0,0,width,height);let hl=layout(heroG,true),ml=layout(mazeG,false),bl=blockLayout(),ll=lcdLayout(),t=scrollMix,b=blockMix,sn=snakeMix,ct=cityMix,br=wordsReady?(paused||mq.matches?1:smooth((performance.now()-wordsFinishedAt)/650)):0;
 graphDraw(titleWorld,hl,(1-t)*(1-b)*(1-sn),true);graphDraw(mazeWorld,ml,t*(manual?.85:.30)*(1-b)*(1-sn),false);
 // Relocating luminous tile edges makes the change a visible rearrangement, not just a fade.
 if(t>.02&&t<.98){let alpha=Math.sin(Math.PI*t)*.42*(1-b);for(let i=0;i<heroG.open.length;i++){let p=heroG.open[i];if(!heroG.ink[p])continue;let q=mazeG.open[Math.floor(i*mazeG.open.length/heroG.open.length)],a=pos(hl,heroG,p),z=pos(ml,mazeG,q),x=mix(a[0],z[0],t),y=mix(a[1],z[1],t),s=mix(hl.s,ml.s,t)*.71;c.strokeStyle='rgba(116,221,255,'+alpha+')';c.lineWidth=1.1;c.strokeRect(x-s/2,y-s/2,s,s)}}
 if(wordsReady&&b>.02&&b<.98){let alpha=Math.sin(Math.PI*b)*.48*(1-sn);for(let i=0;i<mazeG.open.length;i+=2){let p=mazeG.open[i],a=pos(ml,mazeG,p),k=(i*13)% (cols*rows),xx=bl.x+(k%cols+.5)*bl.s,yy=bl.y+(Math.floor(k/cols)+.5)*bl.s,s=mix(ml.s*.55,bl.s*.83,b);brick(mix(a[0],xx,b)-s/2,mix(a[1],yy,b)-s/2,s,palette[i%palette.length],alpha)}}
 blocksDraw(bl,b*br*(1-sn));lcdDraw(ll,sn*(1-ct));cityDraw(ct);c=actorCtx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,height);if(b<.999&&sn<.999){for(let i=0;i<4;i++){let a=titleWorld.actors[i],m=mazeWorld.actors[i],p=position(heroG,a),q=position(mazeG,m),x=mix(hl.x+p[0]*hl.s,ml.x+q[0]*ml.s,t),y=mix(hl.y+p[1]*hl.s,ml.y+q[1]*ml.s,t),r=mix(hl.s,ml.s,t)*.26;for(let j=0;j<Math.min(a.tail.length,m.tail.length||a.tail.length);j+=2){let pp=a.tail[j],qq=m.tail[j]||q;glow(mix(hl.x+pp[0]*hl.s,ml.x+qq[0]*ml.s,t),mix(hl.y+pp[1]*hl.s,ml.y+qq[1]*ml.s,t),r*.27,a.color,(1-j/10)*.35*(1-b)*(1-sn))}actorDraw(a,x,y,r,(1-b)*(1-sn),titleWorld.t+mazeWorld.t)}}
 blocksDraw(bl,b*br*(1-sn),true);snakeDraw(ll,sn*(1-ct)*(manual?.95:.44));c=mainCtx}
function sim(dt){if(blockMix<.999){if(scrollMix<.999)stepMaze(titleWorld,dt,manual&&stage==='maze'&&scrollMix<.5);if(scrollMix>.001)stepMaze(mazeWorld,dt,manual&&stage==='maze'&&scrollMix>=.5)}if(wordsReady&&blockMix>.001&&snakeMix<.999)stepBlocks(dt,manual&&stage==='blocks');if(snakeMix>.001&&cityMix<.999)stepSnake(dt,manual&&stage==='snake');if(cityMix>.001)cityStep(dt,manual&&stage==='city')}
function loop(now){frame=0;if(paused||document.hidden)return;let dt=last?Math.min(.08,(now-last)/1000):0;last=now;acc+=dt;while(acc>=1/60){sim(1/60);acc-=1/60}draw();frame=requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);frame=0;last=0;acc=0;if(!paused&&!document.hidden)frame=requestAnimationFrame(loop)});
resize();setPaused(paused);

})();
