const $=q=>document.querySelector(q),header=$('header'),motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
const menu=$('.menu');menu.onclick=()=>{let open=header.classList.toggle('open');menu.setAttribute('aria-expanded',open);menu.textContent=open?'CLOSE　−':'MENU　＋'};header.onkeydown=e=>{if(e.key==='Escape'&&header.classList.contains('open'))menu.click()}
let last=0
onscroll=()=>{if(Math.abs(scrollY-last)>5){header.classList.toggle('up',scrollY>last&&scrollY>90&&!header.classList.contains('open'));last=scrollY}}
header.onfocusin=()=>header.classList.remove('up')
document.querySelectorAll('.dna button').forEach(b=>b.onclick=b.onpointerenter=b.onfocus=()=>{$('.detail').textContent=b.dataset.detail;document.querySelectorAll('.dna button').forEach(x=>x.setAttribute('aria-pressed',x===b))})
if($('#play')){
const p=$('#play'),v=$('video')
p.onclick=async()=>{p.hidden=true;v.controls=true;v.muted=false;try{await v.play()}catch{if(v.querySelector('source')){v.src=v.querySelector('source:last-child').src;v.play().catch(()=>p.hidden=false)}else p.hidden=false}}
v.onended=()=>{v.currentTime=0;v.controls=false;p.hidden=false}
}
if(motion&&$('.hero'))try{if(!sessionStorage.roveli){sessionStorage.roveli=1;document.body.insertAdjacentHTML('beforeend','<div class="splash"><div class="logo"></div><em>Artistry in every detail.</em></div>');const splash=$('.splash');setTimeout(()=>splash.remove(),2200)}}catch{}
if(motion)document.querySelectorAll('.wave').forEach(box=>{
const photo=box.querySelector('img'),c=box.querySelector('canvas'),ctx=c.getContext('2d')
let x,y,t0=0,running=false
box.onpointermove=box.onpointerdown=e=>{let r=box.getBoundingClientRect();x=e.clientX-r.left;y=e.clientY-r.top;t0=performance.now();if(!running)requestAnimationFrame(draw);running=true}
function draw(t){
let w=c.clientWidth,h=c.clientHeight,age=Math.max(0,t-t0),amp=(box.closest('.hero')?.30:.125)*Math.exp(-age/470)
if(!box.isConnected||!photo.naturalWidth||age>2200||!w){running=false;c.width=1;return}
let ratio=Math.min(devicePixelRatio,1.6)
if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)}
ctx.setTransform(ratio,0,0,ratio,0,0)
let s=Math.max(w/photo.naturalWidth,h/photo.naturalHeight),sx=(photo.naturalWidth-w/s)/2,sy=(photo.naturalHeight-h/s)*.18
ctx.clearRect(0,0,w,h)
ctx.save();ctx.beginPath();ctx.arc(x,y,360,0,Math.PI*2);ctx.clip()
for(let j=Math.max(0,Math.floor(y-360));j<h&&j<y+360;j+=3){
let d=j-y,off=amp*54*Math.sin(d*.043-t*.005)*Math.exp(-d*d/36000)
ctx.drawImage(photo,sx,sy+j/s,w/s,3.6/s,off,j,w,3.6)}
ctx.globalCompositeOperation='destination-in';let grad=ctx.createRadialGradient(x,y,0,x,y,360);grad.addColorStop(0,'black');grad.addColorStop(1,'transparent');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);ctx.restore();requestAnimationFrame(draw)}
})
if(motion&&'IntersectionObserver' in window){
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.animate(e.target.matches('figure')?[{opacity:0,clipPath:'inset(0 0 20% 0)'},{opacity:1,clipPath:'inset(0)'}]:[{opacity:.3,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:740,easing:'ease-out'});io.unobserve(e.target)}}))
document.querySelectorAll('section,.journal figure,.artwork figure').forEach(el=>{if(el.getBoundingClientRect().top>=innerHeight)io.observe(el)})
}

const drifting=[...document.querySelectorAll('.process>img:first-child,.artwork img')]
if(motion&&drifting.length){
 const scrollHeader=onscroll
 onscroll=()=>{scrollHeader();for(const img of drifting){const r=img.parentNode.getBoundingClientRect();img.style.translate='0 '+Math.max(-14,Math.min(14,(innerHeight/2-r.top-r.height/2)*.035))+'px'}}
}
if(motion&&matchMedia('(pointer:fine)').matches){
 const ring=document.createElement('span');ring.className='ring';ring.ariaHidden='true';document.body.append(ring)
 document.onpointermove=e=>{let active=e.target.closest('.wave,#play,.posterPanel,.grid figure div')
 ring.style.opacity=active?1:0;ring.style.translate=e.clientX+'px '+e.clientY+'px'}
 document.onpointerleave=()=>ring.style.opacity=0
}
