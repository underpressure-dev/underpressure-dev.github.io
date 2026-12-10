(function(){
var c=document.getElementById('sig-canvas');if(!c)return;
var W=160,H=120;c.width=W;c.height=H;var x=c.getContext('2d');
var img=x.createImageData(W,H),d=img.data;
var rows=[];for(var i=0;i<H;i++)rows.push(new Float32Array(W));
var carriers=[],n=5;for(i=0;i<n;i++)carriers.push({p:14+Math.random()*(W-28),a:.35+Math.random()*.5,drift:(Math.random()-.5)*.02,on:Math.random()});
function line(t){var r=new Float32Array(W),k,j;
for(j=0;j<W;j++)r[j]=.08+Math.random()*.12;
for(k=0;k<n;k++){var s=carriers[k];s.p+=s.drift;if(s.p<8||s.p>W-8)s.drift*=-1;
s.on=(Math.sin(t/900+k*2.1)+1)/2;var amp=s.a*(s.on>.35?1:.15);
for(j=-3;j<=3;j++){var q=Math.round(s.p)+j;if(q>=0&&q<W)r[q]+=amp*Math.exp(-j*j/2.2)*(.8+Math.random()*.4)}}
return r}
function color(v,o){v=Math.min(1,v);var r,g,b;
if(v<.5){var u=v/.5;r=4+u*6;g=8+u*50;b=14+u*60}else{var w=(v-.5)/.5;r=10+w*117;g=58+w*151;b=74+w*122}
d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=255}
function draw(){for(var y=0;y<H;y++)for(var xx=0;xx<W;xx++)color(rows[y][xx],(y*W+xx)*4);x.putImageData(img,0,0)}
function step(t){rows.pop();rows.unshift(line(t));draw()}
for(i=0;i<H;i++)step(i*120);
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var last=0;function loop(t){if(t-last>70){last=t;step(t)}requestAnimationFrame(loop)}
var vis=true;if('IntersectionObserver' in window){new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis)requestAnimationFrame(loop)}).observe(c)}
function guarded(t){if(!vis)return;if(t-last>70){last=t;step(t)}requestAnimationFrame(guarded)}
requestAnimationFrame(guarded);
})();
