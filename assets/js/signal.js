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
function map(c){
var W,H,x=c.getContext('2d'),bg,st,ct,ev,fix,pings=[],t0=0,R=Math.random;
function rnd(a,b){return a+R()*(b-a)}
function build(){
var cw=c.clientWidth||640,ch=c.clientHeight||360,sc=cw>900?2:1.5;
W=Math.round(cw/sc);H=Math.round(ch/sc);c.width=W;c.height=H;
bg=document.createElement('canvas');bg.width=W;bg.height=H;var b=bg.getContext('2d');
b.fillStyle='#05080a';b.fillRect(0,0,W,H);
b.strokeStyle='rgba(79,217,142,.07)';b.lineWidth=1;
for(var g=0;g<W;g+=24){b.beginPath();b.moveTo(g+.5,0);b.lineTo(g+.5,H);b.stroke()}
for(g=0;g<H;g+=24){b.beginPath();b.moveTo(0,g+.5);b.lineTo(W,g+.5);b.stroke()}
var np=Math.max(5,Math.round(W/150));
for(var p=0;p<np;p++){var cx=rnd(0,W),cy=rnd(0,H),ph=[rnd(0,6.3),rnd(0,6.3),rnd(0,6.3)],base=rnd(.08,.16)*Math.min(W,H),lv=Math.round(rnd(5,9));
for(var l=1;l<=lv;l++){var r0=base*l*.55;b.beginPath();
for(var a=0;a<=64;a++){var th=a/64*6.2832,r=r0*(1+.22*Math.sin(th*2+ph[0])+.14*Math.sin(th*3+ph[1])+.08*Math.sin(th*5+ph[2]));
var px=cx+Math.cos(th)*r,py=cy+Math.sin(th)*r*.78;a?b.lineTo(px,py):b.moveTo(px,py)}
b.closePath();b.strokeStyle=l%4===0?'rgba(79,217,142,.30)':'rgba(79,217,142,.13)';b.stroke()}}
st=[];var codes=['A','B','C','D'];
var pos=[[.58,.34],[.80,.62],[.46,.70],[.90,.24]];
for(var i=0;i<4;i++)st.push({x:W*(pos[i][0]+rnd(-.03,.03)),y:H*(pos[i][1]+rnd(-.05,.05)),code:'ST-'+codes[i],ph:rnd(0,3)});
ct=[];for(i=0;i<9;i++)ct.push({x:rnd(W*.3,W),y:rnd(0,H),a:rnd(0,6.28),v:rnd(.12,.34),tr:[],id:'K-'+(10+Math.floor(R()*89))});
ev=[];fix=null}
build();
if(window.ResizeObserver){var rt=null,ro=new ResizeObserver(function(){clearTimeout(rt);rt=setTimeout(function(){if(Math.abs(c.clientWidth/(W||1)-(c.clientWidth>900?2:1.5))>.3||Math.abs(c.width-Math.round(c.clientWidth/(c.clientWidth>900?2:1.5)))>3)build()},200)});ro.observe(c)}
function step(t){
var d=x;d.drawImage(bg,0,0);
// links
d.setLineDash([3,4]);d.strokeStyle='rgba(79,217,142,.22)';
for(var i=0;i<st.length;i++)for(var j=i+1;j<st.length;j++){d.beginPath();d.moveTo(st[i].x,st[i].y);d.lineTo(st[j].x,st[j].y);d.stroke()}
d.setLineDash([]);
for(i=0;i<st.length-1;i++){var p=((t/2200)+i*.3)%1;d.fillStyle='#4fd98e';d.fillRect(st[i].x+(st[i+1].x-st[i].x)*p-1,st[i].y+(st[i+1].y-st[i].y)*p-1,3,3)}
// range rings + pings
st.forEach(function(s){
d.strokeStyle='rgba(79,217,142,.12)';d.setLineDash([2,5]);
[.12,.22,.34].forEach(function(f){d.beginPath();d.arc(s.x,s.y,f*W,0,6.2832);d.stroke()});d.setLineDash([]);
for(var k=0;k<2;k++){var ph=((t/3600)+s.ph/3+k*.5)%1;d.strokeStyle='rgba(79,217,142,'+(.55*(1-ph))+')';d.lineWidth=1.2;d.beginPath();d.arc(s.x,s.y,ph*W*.36,0,6.2832);d.stroke()}
d.lineWidth=1});
// contacts
ct.forEach(function(k){k.x+=Math.cos(k.a)*k.v;k.y+=Math.sin(k.a)*k.v;
if(k.x<-10||k.x>W+10||k.y<-10||k.y>H+10){k.a=Math.atan2(H/2-k.y,W/2-k.x)+rnd(-.5,.5);k.tr=[]}
k.tr.push([k.x,k.y]);if(k.tr.length>46)k.tr.shift();
for(var q=1;q<k.tr.length;q++){d.strokeStyle='rgba(217,161,90,'+(q/k.tr.length*.45)+')';d.beginPath();d.moveTo(k.tr[q-1][0],k.tr[q-1][1]);d.lineTo(k.tr[q][0],k.tr[q][1]);d.stroke()}
d.fillStyle='#d9a15a';d.fillRect(k.x-1.5,k.y-1.5,4,4)});
// fix
if(!fix||t>fix.end){var k2=ct[Math.floor(R()*ct.length)];var ss=st.slice().sort(function(a,b){return Math.hypot(a.x-k2.x,a.y-k2.y)-Math.hypot(b.x-k2.x,b.y-k2.y)});
fix={k:k2,a:ss[0],b:ss[1],start:t,end:t+6500}}
var f=fix,age=(t-f.start)/(f.end-f.start),al=age<.1?age*10:age>.85?(1-age)/.15:1;
d.strokeStyle='rgba(79,217,142,'+(.6*al)+')';d.lineWidth=1;
[f.a,f.b].forEach(function(s){var an=Math.atan2(f.k.y-s.y,f.k.x-s.x);d.beginPath();d.moveTo(s.x,s.y);d.lineTo(s.x+Math.cos(an)*W,s.y+Math.sin(an)*W);d.stroke()});
var bx=f.k.x,by=f.k.y,sz=10+Math.sin(t/180)*2;d.strokeStyle='rgba(255,196,110,'+al+')';d.strokeRect(bx-sz,by-sz,sz*2,sz*2);
d.fillStyle='rgba(255,196,110,'+al+')';d.font='9px ui-monospace,Consolas,monospace';d.fillText('FIX '+f.k.id,bx+sz+4,by-sz+8);
// events
if(R()<.02)ev.push({x:rnd(0,W),y:rnd(0,H),t:t,id:'E-'+Math.floor(10+R()*89)});
ev=ev.filter(function(e){return t-e.t<2600});
ev.forEach(function(e){var a=(t-e.t)/2600;d.strokeStyle='rgba(79,217,142,'+(1-a)+')';d.beginPath();d.arc(e.x,e.y,3+a*16,0,6.2832);d.stroke();
d.fillStyle='rgba(79,217,142,'+(1-a)+')';d.fillRect(e.x-1,e.y-1,3,3);d.fillText(e.id,e.x+8,e.y-6)});
// stations
d.font='9px ui-monospace,Consolas,monospace';
st.forEach(function(s){d.strokeStyle='#4fd98e';d.strokeRect(s.x-6,s.y-6,12,12);d.fillStyle='#4fd98e';d.fillRect(s.x-2,s.y-2,5,5);d.fillText(s.code,s.x+10,s.y-8)});
// scan sweep line
var sw=(t/9000)%1;d.fillStyle='rgba(79,217,142,.05)';d.fillRect(sw*W-1,0,2,H)}
step(0);return step}
[].forEach.call(document.querySelectorAll('canvas[data-sig]'),function(c){
var f=c.dataset.sig==='trace'?trace(c):c.dataset.sig==='bars'?bars(c):c.dataset.sig==='net'?net(c):c.dataset.sig==='map'?map(c):waterfall(c);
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
