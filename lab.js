const area=$('#game'),entries=$('#entries'),pic=i=>'assets/'+i+'.png'
function start(title){entries.hidden=true;area.hidden=false;area.innerHTML='<div class="bar"><button id="exit">←　LAB</button><strong>'+title+'</strong><span id="count"></span></div><div id="stage"></div>';$('#exit').onclick=()=>{entries.hidden=false;area.hidden=true;window.scrollTo({top:0,behavior:"instant"})};window.scrollTo({top:0,behavior:"instant"})}
$('#find').onclick=()=>{
start('Pocket Hunt')
let step=0
const stage=$('#stage'),rounds=[[5,9,11,'50% 65%'],[3,6,10,'65% 62%'],[8,4,1,'65% 55%']],types=['幾何線條','有機曲線','立體雕塑']
function render(){
$('#count').textContent=step<8?['Discover','Recognize','Understand'][step<2?0:step<5?1:2]+'　'+(step+1)+' / 8':'✓'
stage.innerHTML='<div class="center badges">'+['觀察','辨識','美學'].map((t,i)=>(step>=[2,5,8][i]?'◆ ':'◇ ')+t).join('　　 ')+'</div><div id="task"></div><p class="center" aria-live="polite" id="hint"></p>'
const task=$('#task'),hint=$('#hint')
if(step<2){
let spots=step?[[36,50],[68,48],[34,72],[68,72]]:[[37,31],[59,31],[35,60],[62,60]],found=0
task.innerHTML='<p class="center">點出照片中的四個口袋</p><div class="hunt"><img alt="尋找四個口袋" src="'+pic('g'+(step+6))+'"></div>'
let hunt=$('.hunt')
hunt.onclick=()=>hint.textContent='留意袋蓋與車線。已找到 '+found+' / 4'
spots.forEach(([x,y],i)=>{let b=document.createElement('button');b.style.left=x+'%';b.style.top=y+'%';b.setAttribute('aria-label','口袋 '+(i+1));hunt.append(b);b.onclick=e=>{e.stopPropagation();b.disabled=true;b.textContent='✓';b.classList.add('found');hint.textContent='已找到 '+ ++found+' / 4';if(found===4)next()}})
}else if(step<8){
let match=step<5,[answer,b,c,pos]=match?rounds[step-2]:[[9],[5],[3]][step-5]
task.innerHTML='<p class="center">'+(match?'這一處細節來自哪件服裝？':'這款口袋的主要造型是什麼？')+'</p><div class="sample"></div><div class="choices"></div>'
$('.sample').style.cssText='background:center / cover url("'+pic('g'+answer)+'");'+(match?'background-size:350%;background-position:'+pos:'height:35vh;background-size:contain;background-repeat:no-repeat')
let choices=match?[b,c]:[...types],correct=match?answer:types[step-5]
if(match)choices.splice([1,0,2][step-2],0,answer)
choices.forEach((v,i)=>{let btn=document.createElement('button');btn.innerHTML=match?'<img alt="造型 '+(i+1)+'" src="'+pic('g'+v)+'">':v;$('.choices').append(btn);btn.onclick=()=>{if(v===correct){btn.className='right';next()}else hint.textContent='再試一次，留意袋口的線條。'}})
}else{
task.innerHTML='<div class="center"><h2>Pocket Connoisseur</h2><p>你已集滿三枚徽章。</p><canvas id="award" width="1400" height="820"></canvas><a id="save" class="btn" download="ROVELI-Pocket-Hunt.png">下載證書　↓</a>　　 <button class="btn" id="retry">再玩一次</button></div>'
let a=$('#award'),ctx=a.getContext('2d');ctx.fillStyle='#d8c8b2';ctx.fillRect(0,0,1400,820);ctx.strokeRect(35,35,1330,750);ctx.fillStyle='#383c36';ctx.textAlign='center';['R O V E L I','Pocket Connoisseur','◆   Observation     ◆   Recognition     ◆   Aesthetics','POCKET LAB     /     08 OF 08'].forEach((v,i)=>{ctx.font=['44px Georgia','italic 112px Georgia','32px Georgia','24px Arial'][i];ctx.fillText(v,700,[176,395,555,695][i])});$('#save').href=a.toDataURL();$('#retry').onclick=$('#find').onclick}
function next(){hint.innerHTML='<button class="btn">'+(step===7?'查看證書':step===1||step===4?'下一關':'下一題')+'　→</button>';hint.firstChild.focus({preventScroll:true});hint.firstChild.scrollIntoView({block:'nearest'});task.inert=true;hint.firstChild.onclick=()=>{step++;render();window.scrollTo({top:0,behavior:"instant"})}}
}
render()}
$('#design').onclick=()=>{
start('Design Studio')
const stage=$('#stage'),swatches=['#f0ece3','#d8c8b2','#c7aa98','#9d9479','#383c36'],tones=['none','brightness(.91) sepia(.1)','brightness(.83) sepia(.27) hue-rotate(-26deg) saturate(1.35)','brightness(.68) sepia(.18)','brightness(.27) grayscale(.85)']
let state={base:1,items:[],index:-1},past=[],future=[],drag=null
const selected=()=>state.items[state.index],keep=()=>{past.push(structuredClone(state));future=[]}
stage.innerHTML=`<div class="studio">
<aside class="garments"><small>01　/　選擇衣型</small><div id="bases"></div></aside>
<div class="canvasFrame"><div class="board"><img draggable="false" alt="服裝"><div id="layer"></div></div><div id="status" role="status">將右側口袋拖到衣服上，或點一下加入。</div></div>
<aside class="tools"><small>02　/　加入口袋</small><div id="pieces"></div><small>03　/　調整口袋</small><div id="colors"></div>
<label>尺寸 <output id="sizeVal"></output><input type="range" id="size" min="6" max="46"></label><label>旋轉 <output id="angleVal"></output><input type="range" id="angle" min="-180" max="180"></label>
<div class="actions"><button id="undo">復原</button><button id="redo">重做</button><button id="del">刪除</button><button id="reset">重設</button></div><button class="solid" id="finish">完成設計　↗</button></aside></div>
<div id="gallery" hidden class="center"><button id="edit" class="btn">繼續編輯</button>　　 <button id="restart" class="btn">重新設計</button></div>`
const board=$('.board'),layer=$('#layer'),status=$('#status'),studio=$('.studio')
function constrain(o){
 const a=o.angle*Math.PI/180,m=o.size*.5*(Math.abs(Math.cos(a))+Math.abs(Math.sin(a)))
 o.x=Math.max(m,Math.min(100-m,o.x));o.y=Math.max(.75*m,Math.min(100-.75*m,o.y))
}
function style(el,o){
 el.style.cssText='width:'+o.size+'%;left:'+o.x+'%;top:'+o.y+'%;transform:translate(-50%,-50%) rotate('+o.angle+'deg);filter:'+tones[o.color]
}
function sync(){
 let o=selected()
 $('#undo').disabled=!past.length;$('#redo').disabled=!future.length
 for(let key of ['size','angle']){
 let el=$('#'+key);el.disabled=!o;el.value=o?o[key]:key==='size'?19:0;$('#'+key+'Val').value=o?o[key]+(key==='size'?'%':'°'):''
 }
 $('#del').disabled=$('#finish').disabled=!o
 ;[...$('#colors').children].forEach((b,i)=>{b.disabled=!o;b.setAttribute('aria-pressed',!!o&&o.color===i)})
 ;[...$('#bases').children].forEach((b,i)=>b.setAttribute('aria-pressed',i+1===state.base))
 ;[...layer.children].forEach((el,i)=>{el.classList.toggle('chosen',i===state.index);style(el,state.items[i])})
 status.textContent=o?'已選口袋 '+(state.index+1)+' / '+state.items.length+'　·　拖曳移動，方向鍵微調':'將口袋拖到衣服上，或點一下加入。'
}
function draw(){
 $('.board>img').src=pic('d'+state.base)
 layer.replaceChildren()
 state.items.forEach((o,i)=>{
 let el=document.createElement('button');el.className='piece';el.setAttribute('aria-label','移動口袋 '+(i+1));el.innerHTML='<img alt="" draggable="false" src="'+pic('p'+o.p)+'">';layer.append(el)
 el.onpointerdown=e=>begin(e,el,0,i)
 el.onkeydown=e=>{let d={ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0]}[e.key];if(!d)return;e.preventDefault();state.index=i;keep();o.x+=d[0];o.y+=d[1];constrain(o);sync()}
 el.onclick=()=>{state.index=i;sync()}
 });sync()
}
function add(p,x=50,y=50){
 keep();let o={p,x,y,size:19,angle:0,color:0};constrain(o);state.index=state.items.push(o)-1;draw()
}
function begin(e,el,p,i){
 if(drag||e.button!==0||!e.isPrimary)return
 e.preventDefault()
 let id=e.pointerId,x=e.clientX,y=e.clientY,old=structuredClone(state),moved=false,ghost
 if(!p){state.index=i;sync()}
 el.setPointerCapture(id);drag=true
 function update(ev){
 if(ev.pointerId!==id)return
 if(!moved&&Math.hypot(ev.clientX-x,ev.clientY-y)<4)return
 moved=true
 let r=board.getBoundingClientRect()
 if(p){
 if(!ghost){ghost=document.createElement('img');ghost.className='ghost';ghost.src=pic('p'+p);stage.append(ghost);ghost.style.width=r.width*.19+'px'}
 ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';board.classList.toggle('target',inside(ev,r))
 }else{
 let o=selected();o.x=old.items[i].x+100*(ev.clientX-x)/r.width;o.y=old.items[i].y+100*(ev.clientY-y)/r.height;constrain(o);style(el,o)
 }}
 function inside(ev,r){return ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom}
 function finish(ev){
 if(ev.pointerId!==id)return
 const ok=ev.type==='pointerup'
 if(ok)update(ev)
 el.onpointermove=el.onpointerup=el.onpointercancel=el.onlostpointercapture=null
 drag=null;ghost?.remove();board.classList.remove('target')
 if(!ok){state=old;draw();return}
 if(p){let r=board.getBoundingClientRect()
 if(!moved)add(p,50+(state.items.length%3-1)*9,51)
 else if(inside(ev,r))add(p,100*(ev.clientX-r.left)/r.width,100*(ev.clientY-r.top)/r.height)
 else status.textContent='請在中央服裝畫面內放開口袋。'
 }else{if(moved){past.push(old);future=[]}sync()}
 }
 el.onpointermove=update;el.onpointerup=el.onpointercancel=el.onlostpointercapture=finish
}
function options(id,n,fn){
for(let i=1;i<=n;i++){let b=document.createElement('button');$(id).append(b)
if(id==='#colors'){b.style.background=swatches[i-1];b.setAttribute('aria-label',['象牙白','暖沙','玫瑰棕','卡其','炭灰'][i-1])}
else b.innerHTML='<img draggable="false" alt="'+(id==='#bases'?['短外套','長大衣','馬甲','洋裝'][i-1]:'加入口袋 '+i)+'" src="'+pic((id==='#bases'?'d':'p')+i)+'">'
if(id==='#pieces'){b.onpointerdown=e=>begin(e,b,i);b.onclick=e=>{if(!e.detail)add(i)}}
else b.onclick=()=>{keep();fn(i);draw()}
}}
options('#bases',4,i=>state.base=i);options('#pieces',6);options('#colors',5,i=>selected().color=i-1)
for(let key of ['size','angle']){
let el=$('#'+key),changed=false
el.oninput=()=>{if(!changed)keep();changed=true;selected()[key]=+el.value;constrain(selected());sync()}
el.onchange=el.onblur=()=>changed=false
}
function restore(from,to){if(!from.length)return;to.push(state);state=from.pop();draw()}
$('#undo').onclick=()=>restore(past,future);$('#redo').onclick=()=>restore(future,past)
$('#del').onclick=()=>{keep();state.items.splice(state.index,1);state.index=state.items.length-1;draw()}
$('#reset').onclick=()=>{keep();state={base:1,index:-1,items:[]};draw()}
function exhibit(show){
 studio.classList.toggle('done',show);layer.inert=show;$('#gallery').hidden=!show;$('#count').textContent=show?'01 / 01':''
 window.scrollTo({top:0,behavior:'instant'})
}
$('#finish').onclick=()=>exhibit(true);$('#edit').onclick=()=>exhibit(false);$('#restart').onclick=$('#design').onclick
draw()
}
