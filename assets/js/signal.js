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
if(v<.5){u=v/.5;r=4+u*4;g=9+u*55;b=10+u*30}else{u=(v-.5)/.5;r=8+u*72;g=64+u*153;b=40+u*102}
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
x.strokeStyle='rgba(79,217,142,.10)';x.lineWidth=1;
for(var g=0;g<=W;g+=40){x.beginPath();x.moveTo(g+.5,0);x.lineTo(g+.5,H);x.stroke()}
for(g=0;g<=H;g+=22){x.beginPath();x.moveTo(0,g+.5);x.lineTo(W,g+.5);x.stroke()}
x.beginPath();x.strokeStyle='#4fd98e';x.lineWidth=1.2;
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
var h=Math.round(lv[i]*(H-4));x.fillStyle=lv[i]>.8?'#d9a15a':'#3a8f68';x.fillRect(i*5,H-h,3,h)}}
step();return step}
function net(c){
var W=320,H=180,N=9,x=c.getContext('2d'),nd=[],i,j;c.width=W;c.height=H;
for(i=0;i<N;i++)nd.push({x:24+Math.random()*(W-48),y:20+Math.random()*(H-40),t:Math.random()*6});
var ed=[];for(i=0;i<N;i++){var ds=[];for(j=0;j<N;j++)if(j!==i)ds.push([j,Math.hypot(nd[i].x-nd[j].x,nd[i].y-nd[j].y)]);
ds.sort(function(a,b){return a[1]-b[1]});ed.push([i,ds[0][0]]);ed.push([i,ds[1][0]])}
function step(t){x.fillStyle='#05070a';x.fillRect(0,0,W,H);
x.strokeStyle='rgba(79,217,142,.08)';x.lineWidth=1;
for(var g=0;g<=W;g+=32){x.beginPath();x.moveTo(g+.5,0);x.lineTo(g+.5,H);x.stroke()}
for(g=0;g<=H;g+=30){x.beginPath();x.moveTo(0,g+.5);x.lineTo(W,g+.5);x.stroke()}
x.strokeStyle='rgba(79,217,142,.35)';
ed.forEach(function(e){x.beginPath();x.moveTo(nd[e[0]].x,nd[e[0]].y);x.lineTo(nd[e[1]].x,nd[e[1]].y);x.stroke();
var p=((t/1800)+e[0]*.37)%1;x.fillStyle='#4fd98e';x.fillRect(nd[e[0]].x+(nd[e[1]].x-nd[e[0]].x)*p-1,nd[e[0]].y+(nd[e[1]].y-nd[e[0]].y)*p-1,3,3)});
nd.forEach(function(n,k){var pu=(Math.sin(t/700+n.t)+1)/2;
x.strokeStyle='rgba(79,217,142,'+(.25+pu*.5)+')';x.strokeRect(n.x-7,n.y-7,14,14);
x.fillStyle=k===0?'#d9a15a':'#4fd98e';x.fillRect(n.x-2,n.y-2,5,5)})}
step(0);return step}
var reliefImg=null,reliefReady=false,landMask=null;
function loadRelief(cb){
if(reliefReady){cb();return}
if(!reliefImg){reliefImg=new Image();reliefImg.onload=function(){reliefReady=true;
var o=document.createElement('canvas');o.width=182;o.height=128;var q=o.getContext('2d');q.drawImage(reliefImg,0,0,182,128);
var dd=q.getImageData(0,0,182,128).data;landMask=[];
for(var y=0;y<128;y++)for(var x=0;x<182;x++){var k=(y*182+x)*4;if(dd[k]+dd[k+1]+dd[k+2]>45)landMask.push([x/182,y/128])}
(reliefImg._cbs||[]).forEach(function(f){f()})};reliefImg._cbs=[];reliefImg.src='/assets/img/relief-ch.webp'}
reliefImg._cbs.push(cb)}
function map(c){
var W,H,x=c.getContext('2d'),T,st,ct,ev,fix,hero=c.classList.contains('map-bg'),R=Math.random;
var IW=1820,IH=1280;
function rnd(a,b){return a+R()*(b-a)}
function P(u,v){return [T.ox+u*IW*T.s,T.oy+v*IH*T.s]}
function land(){return landMask&&landMask.length?landMask[Math.floor(R()*landMask.length)]:[.5,.5]}
function build(){
var cw=c.clientWidth||640,ch=c.clientHeight||360,sc=Math.max(1,cw/1280);
W=Math.round(cw/sc);H=Math.round(ch/sc);c.width=W;c.height=H;
var s=Math.min(W/IW,H/IH)*(hero?1.18:1.12);
T={s:s,ox:(W-IW*s)/2+(hero&&W>H*1.3?W*.1:0),oy:(H-IH*s)/2};
var pos=[[.733,.288,'A'],[.773,.518,'B'],[.643,.724,'C'],[.163,.642,'D']];
st=pos.map(function(p,i){return{u:p[0],v:p[1],code:'ST-'+p[2],ph:rnd(0,3),sw:rnd(0,6.28),sv:(i%2?-1:1)*rnd(.0007,.0012)}});
ct=[];for(var i=0;i<9;i++)ct.push(spawn());ev=[];fix=null}
function spawn(){var a=rnd(0,6.28),r=rnd(.62,.8),cx=.52+Math.cos(a)*r*.9,cy=.5+Math.sin(a)*r*.75,tg=land();
var ang=Math.atan2(tg[1]-cy,tg[0]-cx);return{u:cx,v:cy,a:ang+rnd(-.2,.2),sp:rnd(.00035,.0009),tr:[],id:'K-'+(10+Math.floor(R()*89)),born:0}}
function draw(t){
var d=x;d.globalCompositeOperation='source-over';d.fillStyle='#03060a';d.fillRect(0,0,W,H);
if(reliefReady){d.globalAlpha=.97;d.drawImage(reliefImg,T.ox,T.oy,IW*T.s,IH*T.s);d.globalAlpha=1}
// graticule ticks
d.strokeStyle='rgba(79,217,142,.07)';d.lineWidth=1;
for(var g=0;g<W;g+=48){d.beginPath();d.moveTo(g+.5,0);d.lineTo(g+.5,H);d.stroke()}
for(g=0;g<H;g+=48){d.beginPath();d.moveTo(0,g+.5);d.lineTo(W,g+.5);d.stroke()}
d.globalCompositeOperation='lighter';
var S=st.map(function(s){var p=P(s.u,s.v);return{x:p[0],y:p[1],s:s}});
// link arcs
for(var i=0;i<S.length;i++)for(var j=i+1;j<S.length;j++){var A=S[i],B=S[j],mx=(A.x+B.x)/2,my=(A.y+B.y)/2-Math.hypot(B.x-A.x,B.y-A.y)*.18;
d.strokeStyle='rgba(79,217,142,.28)';d.setLineDash([4,5]);d.beginPath();d.moveTo(A.x,A.y);d.quadraticCurveTo(mx,my,B.x,B.y);d.stroke();d.setLineDash([]);
var p=((t/2600)+(i*4+j)*.17)%1,q=1-p,px=q*q*A.x+2*q*p*mx+p*p*B.x,py=q*q*A.y+2*q*p*my+p*p*B.y;
d.fillStyle='rgba(160,255,210,.95)';d.fillRect(px-1.5,py-1.5,3.5,3.5)}
// rings, ping, sweep
S.forEach(function(o){var s=o.s;
d.strokeStyle='rgba(79,217,142,.16)';d.setLineDash([2,6]);
[.07,.13,.2].forEach(function(f){d.beginPath();d.arc(o.x,o.y,f*IW*T.s,0,6.2832);d.stroke()});d.setLineDash([]);
for(var k=0;k<3;k++){var ph=((t/4200)+s.ph/3+k/3)%1;d.strokeStyle='rgba(120,255,190,'+(.6*(1-ph)*(1-ph))+')';d.lineWidth=1.4;d.beginPath();d.arc(o.x,o.y,ph*IW*T.s*.22,0,6.2832);d.stroke()}
d.lineWidth=1;
var ang=s.sw+t*s.sv,rr=IW*T.s*.2;
for(k=0;k<26;k++){var aa=ang-k*.03;d.strokeStyle='rgba(79,217,142,'+(.28*(1-k/26))+')';d.beginPath();d.moveTo(o.x,o.y);d.lineTo(o.x+Math.cos(aa)*rr,o.y+Math.sin(aa)*rr);d.stroke()}
});
// contacts
ct.forEach(function(k,ix){k.u+=Math.cos(k.a)*k.sp*16;k.v+=Math.sin(k.a)*k.sp*16*1.3;
if(k.u<-.2||k.u>1.2||k.v<-.2||k.v>1.2){ct[ix]=spawn();return}
var p=P(k.u,k.v);k.tr.push(p);if(k.tr.length>60)k.tr.shift();
for(var q=1;q<k.tr.length;q++){d.strokeStyle='rgba(255,190,100,'+(q/k.tr.length*.6)+')';d.lineWidth=1.4;d.beginPath();d.moveTo(k.tr[q-1][0],k.tr[q-1][1]);d.lineTo(k.tr[q][0],k.tr[q][1]);d.stroke()}
d.lineWidth=1;d.save();d.translate(p[0],p[1]);d.rotate(k.a);d.fillStyle='#ffc46e';d.beginPath();d.moveTo(6,0);d.lineTo(-4,3.5);d.lineTo(-2,0);d.lineTo(-4,-3.5);d.closePath();d.fill();d.restore()});
// fix
if(!fix||t>fix.end){var k2=ct[Math.floor(R()*ct.length)];var pk=P(k2.u,k2.v);
var ss=S.slice().sort(function(a,b){return Math.hypot(a.x-pk[0],a.y-pk[1])-Math.hypot(b.x-pk[0],b.y-pk[1])});
fix={k:k2,a:ss[0],b:ss[1],start:t,end:t+7000}}
var f=fix,age=(t-f.start)/(f.end-f.start),al=age<.1?age*10:age>.85?(1-age)/.15:1,pk2=P(f.k.u,f.k.v);
d.strokeStyle='rgba(120,255,190,'+(.8*al)+')';d.lineWidth=1.2;
[f.a,f.b].forEach(function(o){var an=Math.atan2(pk2[1]-o.y,pk2[0]-o.x);d.beginPath();d.moveTo(o.x,o.y);d.lineTo(o.x+Math.cos(an)*W*1.2,o.y+Math.sin(an)*W*1.2);d.stroke()});
var sz=11+Math.sin(t/160)*2.5;d.lineWidth=1.4;d.strokeStyle='rgba(255,210,130,'+al+')';d.strokeRect(pk2[0]-sz,pk2[1]-sz,sz*2,sz*2);
d.beginPath();d.moveTo(pk2[0]-sz-6,pk2[1]);d.lineTo(pk2[0]-sz+4,pk2[1]);d.moveTo(pk2[0]+sz-4,pk2[1]);d.lineTo(pk2[0]+sz+6,pk2[1]);d.moveTo(pk2[0],pk2[1]-sz-6);d.lineTo(pk2[0],pk2[1]-sz+4);d.moveTo(pk2[0],pk2[1]+sz-4);d.lineTo(pk2[0],pk2[1]+sz+6);d.stroke();d.lineWidth=1;
// events
if(R()<.035){var ll=land(),pe=P(ll[0],ll[1]);ev.push({x:pe[0],y:pe[1],t:t,id:'E-'+Math.floor(10+R()*89)})}
ev=ev.filter(function(e){return t-e.t<2800});
ev.forEach(function(e){var a=(t-e.t)/2800;d.strokeStyle='rgba(140,255,200,'+(1-a)+')';d.beginPath();d.arc(e.x,e.y,3+a*26,0,6.2832);d.stroke();d.beginPath();d.arc(e.x,e.y,3+a*14,0,6.2832);d.stroke();
d.fillStyle='rgba(200,255,225,'+(1-a)+')';d.fillRect(e.x-1.5,e.y-1.5,3.5,3.5)});
// labels (normal blend)
d.globalCompositeOperation='source-over';d.font='10px ui-monospace,Consolas,monospace';
S.forEach(function(o){d.strokeStyle='#78ffbe';d.lineWidth=1.3;d.strokeRect(o.x-7,o.y-7,14,14);d.fillStyle='#78ffbe';d.fillRect(o.x-2.5,o.y-2.5,6,6);d.fillText(o.s.code,o.x+12,o.y-9)});
d.lineWidth=1;d.fillStyle='rgba(255,210,130,'+al+')';d.fillText('FIX '+f.k.id,pk2[0]+sz+8,pk2[1]-sz+8);
ev.forEach(function(e){var a=(t-e.t)/2800;d.fillStyle='rgba(200,255,225,'+(1-a)+')';d.fillText(e.id,e.x+9,e.y-7)});
// vignette
var gr=d.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);gr.addColorStop(0,'rgba(3,6,10,0)');gr.addColorStop(1,'rgba(3,6,10,.7)');d.fillStyle=gr;d.fillRect(0,0,W,H)}
build();
if(window.ResizeObserver){var rt=null,lw=c.clientWidth,ro=new ResizeObserver(function(){clearTimeout(rt);rt=setTimeout(function(){if(Math.abs(c.clientWidth-lw)>8){lw=c.clientWidth;build()}},200)});ro.observe(c)}
loadRelief(function(){});
return draw}
[].forEach.call(document.querySelectorAll('canvas[data-sig]'),function(c){
var f=c.dataset.sig==='trace'?trace(c):c.dataset.sig==='bars'?bars(c):c.dataset.sig==='net'?net(c):c.dataset.sig==='map'?map(c):waterfall(c);
if(c.dataset.sig==='map')loadRelief(function(){f(2000)});
items.push({c:c,f:f,vis:true,rate:c.dataset.sig==='waterfall'?70:c.dataset.sig==='net'||c.dataset.sig==='map'?45:110})});
if(reduce||!items.length)return;
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){
for(var i=0;i<items.length;i++)if(items[i].c===e.target)items[i].vis=e.isIntersecting})});
items.forEach(function(it){io.observe(it.c)})}
var last=0;
function loop(t){requestAnimationFrame(loop);
items.forEach(function(it){if(it.vis&&t-(it.last||0)>it.rate){it.last=t;it.f(t)}})}
requestAnimationFrame(loop);
})();

(function(){var tl=document.querySelector('.cons-tabs');if(!tl)return;
var tabs=[].slice.call(tl.querySelectorAll('[role=tab]'));
function sel(t){tabs.forEach(function(b){var on=b===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;
var p=document.getElementById(b.getAttribute('aria-controls'));if(p)p.hidden=!on});t.focus()}
tabs.forEach(function(b,i){b.addEventListener('click',function(){sel(b)});
b.addEventListener('keydown',function(e){var k=e.key,n=-1;if(k==='ArrowRight')n=(i+1)%tabs.length;else if(k==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(k==='Home')n=0;else if(k==='End')n=tabs.length-1;
if(n>-1){e.preventDefault();sel(tabs[n])}})})})();
