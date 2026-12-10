(function(){
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var items=[];
function waterfall(c){
var W=160,H=120;c.width=W;c.height=H;var x=c.getContext('2d');
var img=x.createImageData(W,H),d=img.data,rows=[],i,n=6,car=[];
for(i=0;i<H;i++)rows.push(new Float32Array(W));
for(i=0;i<n;i++)car.push({p:10+Math.random()*(W-20),a:.35+Math.random()*.5,v:(Math.random()-.5)*.02});
function line(t){var r=new Float32Array(W),k,j;
for(j=0;j<W;j++)r[j]=.07+Math.random()*.12;
for(k=0;k<n;k++){var s=car[k];s.p+=s.v;if(s.p<8||s.p>W-8)s.v*=-1;
var on=(Math.sin(t/900+k*2.1)+1)/2,amp=s.a*(on>.35?1:.15);
for(j=-3;j<=3;j++){var q=Math.round(s.p)+j;if(q>=0&&q<W)r[q]+=amp*Math.exp(-j*j/2.2)*(.8+Math.random()*.4)}}
return r}
function col(v,o){v=Math.min(1,v);var r,g,b,u;
if(v<.5){u=v/.5;r=4+u*6;g=8+u*50;b=14+u*60}else{u=(v-.5)/.5;r=10+u*117;g=58+u*151;b=74+u*122}
d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=255}
function step(t){rows.pop();rows.unshift(line(t));
for(var y=0;y<H;y++)for(var xx=0;xx<W;xx++)col(rows[y][xx],(y*W+xx)*4);x.putImageData(img,0,0)}
for(i=0;i<H;i++)step(i*120);
return step}
function trace(c){
var W=320,H=90;c.width=W;c.height=H;var x=c.getContext('2d'),pk=[];
for(var i=0;i<7;i++)pk.push({p:20+Math.random()*(W-40),a:.3+Math.random()*.6,w:2+Math.random()*3});
var prev=new Float32Array(W);
function step(t){x.fillStyle='#05070a';x.fillRect(0,0,W,H);
x.strokeStyle='rgba(127,209,196,.10)';x.lineWidth=1;
for(var g=0;g<=W;g+=40){x.beginPath();x.moveTo(g+.5,0);x.lineTo(g+.5,H);x.stroke()}
for(g=0;g<=H;g+=22){x.beginPath();x.moveTo(0,g+.5);x.lineTo(W,g+.5);x.stroke()}
x.beginPath();x.strokeStyle='#7fd1c4';x.lineWidth=1.2;
for(var j=0;j<W;j++){var v=.08+Math.random()*.07;
for(var k=0;k<pk.length;k++){var q=pk[k],on=(Math.sin(t/1100+k*1.7)+1)/2;v+=q.a*(on>.3?1:.2)*Math.exp(-((j-q.p)*(j-q.p))/(2*q.w*q.w))}
v=prev[j]*.55+v*.45;prev[j]=v;var y=H-4-Math.min(v,1)*(H-10);
if(j)x.lineTo(j,y);else x.moveTo(j,y)}
x.stroke()}
step(0);return step}
function bars(c){
var W=160,H=40,N=32;c.width=W;c.height=H;var x=c.getContext('2d'),lv=[];
for(var i=0;i<N;i++)lv.push(Math.random());
function step(){x.fillStyle='#05070a';x.fillRect(0,0,W,H);
for(var i=0;i<N;i++){lv[i]=Math.max(.05,Math.min(1,lv[i]+(Math.random()-.5)*.25));
var h=Math.round(lv[i]*(H-4));x.fillStyle=lv[i]>.8?'#d9a15a':'#4f9a8f';x.fillRect(i*5,H-h,3,h)}}
step();return step}
[].forEach.call(document.querySelectorAll('canvas[data-sig]'),function(c){
var f=c.dataset.sig==='trace'?trace(c):c.dataset.sig==='bars'?bars(c):waterfall(c);
items.push({c:c,f:f,vis:true,rate:c.dataset.sig==='waterfall'?70:110})});
if(reduce||!items.length)return;
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){
for(var i=0;i<items.length;i++)if(items[i].c===e.target)items[i].vis=e.isIntersecting})});
items.forEach(function(it){io.observe(it.c)})}
var last=0;
function loop(t){requestAnimationFrame(loop);
items.forEach(function(it){if(it.vis&&t-(it.last||0)>it.rate){it.last=t;it.f(t)}})}
requestAnimationFrame(loop);
})();
