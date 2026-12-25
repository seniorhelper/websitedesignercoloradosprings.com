/* Boulder hero: a relief-mapped sandstone boulder rolled by simple rigid-body math over a pre-rendered scene. */
(function(){
"use strict";
var hero=document.querySelector('.hero-rock');if(!hero)return;
var img=hero.querySelector('.rk-plate'),cv=hero.querySelector('canvas'),btn=hero.querySelector('.rk-push'),main=hero.querySelector('.rk-main'),say=hero.querySelector('.rk-say');
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,phone=matchMedia('(max-width:900px)').matches;
/* the phone bar and hero buttons do the same job, so only show one at a time */
var btns=hero.querySelector('.btns');
if('IntersectionObserver' in window)new IntersectionObserver(function(e){document.body.classList.toggle('hero-on',e[0].isIntersecting)}).observe(btns);

/* main button: go to the form with the matching option picked */
main.addEventListener('click',function(e){if(!hero.classList.contains('rk-done')||!window.CS||!CS.toForm||!document.querySelector('#start form[data-a]'))return;e.preventDefault();CS.toForm('I would like to start with the $99/mo subscribe-to-own website.','The $99/mo subscribe-to-own website')});

var HULL=/*HULL*/[-1.677,-0.662,-1.656,-0.724,-1.587,-0.8,-1.415,-0.952,-0.969,-1.325,-0.924,-1.359,-0.869,-1.397,-0.814,-1.432,-0.738,-1.477,-0.62,-1.518,-0.554,-1.536,-0.482,-1.546,-0.378,-1.556,-0.316,-1.56,0.23,-1.549,0.872,-1.435,0.972,-1.384,1.024,-1.342,1.124,-1.249,1.176,-1.194,1.373,-0.931,1.411,-0.876,1.567,-0.644,1.636,-0.527,1.691,-0.409,1.712,-0.33,1.732,-0.202,1.743,-0.136,1.757,-0.043,1.774,0.074,1.791,0.271,1.819,0.596,1.819,0.668,1.791,0.793,1.75,0.89,1.622,1.055,1.456,1.232,1.38,1.287,1.18,1.359,1.114,1.38,1.052,1.39,0.648,1.435,-0.454,1.539,-0.537,1.536,-0.599,1.525,-0.655,1.501,-0.706,1.47,-0.786,1.404,-0.876,1.328,-1.007,1.214,-1.325,0.934,-1.56,0.696,-1.594,0.634,-1.615,0.568,-1.629,0.499,-1.66,0.282,-1.674,0.157,-1.681,0.078,-1.684,0.012,-1.688,-0.088,-1.688,-0.361,-1.684,-0.558,-1.681,-0.617]/*END*/;
/* rolling tables: height of the center and distance rolled for each angle */
var T0=-.6,DT=.01,N=1500,hh=new Float32Array(N),xx=new Float32Array(N),cx=new Float32Array(N);
(function(){for(var i=0;i<N;i++){var t=T0+i*DT,c=Math.cos(t),s=Math.sin(t),lo=9,px=0;for(var k=0;k<HULL.length;k+=2){var z=-HULL[k]*s+HULL[k+1]*c;if(z<lo){lo=z;px=HULL[k]*c+HULL[k+1]*s}}hh[i]=-lo;cx[i]=px;xx[i]=i?xx[i-1]+(hh[i]+hh[i-1])*.5*DT:0}var z0=xx[Math.round(-T0/DT)];for(i=0;i<N;i++)xx[i]-=z0})();
function tab(a,t){var f=Math.max(0,Math.min(N-1.001,(t-T0)/DT)),i=f|0;return a[i]+(a[i+1]-a[i])*(f-i)}

var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});
if(!gl){hero.classList.add('rk-still');return}
var VS='attribute vec2 p;uniform vec4 r;varying vec2 v;void main(){v=p;gl_Position=vec4(r.xy+p*r.zw,0.,1.);}';
var NOISE='float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.)*.27+ns(p*4.1+3.)*.15+ns(p*8.3)*.08;}';
var FS_BG='precision highp float;varying vec2 v;uniform sampler2D P,M,S;uniform vec4 cr,st;uniform float w,lamp,stone,t,by,gl;uniform vec3 bo;'+NOISE+
'void main(){vec2 uv=vec2(v.x,1.-v.y);vec3 c=texture2D(P,uv).rgb;vec2 q=vec2(cr.x+v.x*(cr.y-cr.x),-2.35+v.y*7.);vec3 m=texture2D(M,uv).rgb;m=min(m*m*1.44,1.2);'+
/* the shade of the boulder slides off the shop from left to right */
'float e=smoothstep(w-.35,w+.35,q.x+(ns(q*2.6)-.5)*.35);float shop=smoothstep(1.05,.6,abs(q.x+2.62))*smoothstep(-.3,-.55,q.y);'+
'vec3 lin=c*c;vec3 d=lin*m;vec3 r=mix(lin,d,e);r=mix(r,mix(d,lin,lamp),shop*step(.001,1.-lamp)*max(0.,1.-abs(e-1.)*0.)*e);'+
/* cloud shade drifting over the land */
'float land=smoothstep(.6,-.4,q.y);r*=1.-.20*land*smoothstep(.45,.7,fb(vec2(q.x*.22-t*.05,q.y*.5)));'+
/* warm bloom from the windows */
'vec2 g=(q-vec2(-2.72,-1.2))*vec2(.9,1.25);r+=vec3(1.,.55,.20)*gl*.34*exp(-dot(g,g)*2.6);'+
'vec2 s=(q-st.xy)/st.zw;if(stone>0.&&s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){vec3 k=texture2D(S,vec2(s.x,1.-s.y)).rgb;vec2 b=min(s,1.-s);r=mix(r,k*k,smoothstep(0.,.06,min(b.x,b.y))*stone);}'+
/* contact shade under the boulder */
'if(bo.z>0.){vec2 k=(q-vec2(bo.x,-.03))*vec2(.95,7.);r*=1.-.62*bo.z*exp(-dot(k,k))*step(q.y,.05);}'+
'float top=smoothstep(4.62,3.7,q.y);gl_FragColor=vec4(sqrt(max(r,0.))*top,top);}';
var FS_B='precision highp float;varying vec2 v;uniform sampler2D C,R,K;uniform vec2 a;uniform float dim,px;const vec3 L=vec3(.5868,.6428,.4924);'+
'vec2 un(vec2 q){return vec2(q.x*a.x-q.y*a.y,q.x*a.y+q.y*a.x);}'+  /* screen to stone */
'vec2 rt(vec2 q){return vec2(q.x*a.x+q.y*a.y,-q.x*a.y+q.y*a.x);}'+
'vec2 U(vec2 q){return vec2(q.x*.5+.5,.5-q.y*.5);}'+
'void main(){vec2 q=v*2.-1.;vec2 s=un(q);if(abs(s.x)>.995||abs(s.y)>.995)discard;vec4 c=texture2D(C,U(s));if(c.a<.01)discard;vec3 n3=texture2D(R,U(s)).rgb;vec2 n=rt(n3.xy*2.-1.);float nz=sqrt(max(.02,1.-dot(n,n)));float h=texture2D(K,U(s)).r*1.5;'+
'vec2 dir=un(L.xy)/1.9;float sh=1.;float k=.03;for(int i=0;i<12;i++){vec2 z=s+dir*k;float hh=texture2D(K,U(z)).r*1.5;float A=texture2D(C,U(z)).a;sh=min(sh,1.-clamp((hh-(h+L.z*k)-.016)*20.,0.,1.)*A);k*=1.33;}'+
'float nl=max(dot(vec3(n,nz),L),0.)*sh;vec3 al=pow(c.rgb,vec3(2.2));'+
'vec3 li=nl*vec3(1.66,1.43,1.16)+vec3(.42,.62,.95)*.62*(.55+.45*n.y)+vec3(.62,.24,.12)*.30*(.5-.5*n.y);li*=mix(1.,.45,smoothstep(-.35,-.86,q.y)*.8);'+
'vec3 o=pow(clamp(al*li,0.,1.),vec3(.4545));gl_FragColor=vec4(o*c.a,c.a);}';
var VP='attribute vec4 p;attribute vec4 q;varying vec4 k;uniform vec4 r;void main(){k=q;gl_Position=vec4(p.xy*r.zw+r.xy,0.,1.);gl_PointSize=p.z;}';
var FP='precision highp float;varying vec4 k;'+NOISE+'void main(){vec2 u=gl_PointCoord*2.-1.;float d=dot(u,u);if(d>1.)discard;if(k.y>.5){float a=k.x*smoothstep(1.,.6,d);gl_FragColor=vec4(vec3(.42,.17,.09)*(1.15-.5*u.y)*a,a);return;}'+
'float f=fb(u*1.5+k.z*17.);float a=k.x*smoothstep(1.,.05,d+(f-.45)*1.3);float li=clamp(.72+(u.x-u.y)*.20+(f-.45)*.9,.4,1.15);gl_FragColor=vec4(vec3(.93,.70,.54)*li*a,a);}';
function prog(v,f){var p=gl.createProgram();[[35633,v],[35632,f]].forEach(function(a){var s=gl.createShader(a[0]);gl.shaderSource(s,a[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,35713))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)});gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'q');gl.linkProgram(p);var u={},n=gl.getProgramParameter(p,35718);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p:p,u:u}}
var bg,bo,dp,quad,pbuf,tex={},ready=false;
function setup(){bg=prog(VS,FS_BG);bo=prog(VS,FS_B);dp=prog(VP,FP);quad=gl.createBuffer();gl.bindBuffer(34962,quad);gl.bufferData(34962,new Float32Array([0,0,1,0,0,1,1,1]),35044);pbuf=gl.createBuffer();gl.enable(3042);gl.blendFunc(1,771)}
function load(n,src){return new Promise(function(ok,no){var i=new Image();i.decoding='async';i.onload=function(){try{var t=gl.createTexture();gl.bindTexture(3553,t);gl.pixelStorei(37441,false);gl.pixelStorei(37443,0);gl.texImage2D(3553,0,6408,6408,5121,i);gl.texParameteri(3553,10241,9729);gl.texParameteri(3553,10240,9729);gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);tex[n]=t;ok()}catch(e){no(e)}};i.onerror=no;i.src=src})}

/* ---- scene state (units: the boulder is about 3.3 wide) ---- */
var X0=-8.5,X1=5.5,S=100,ox=0,ob=0,W=0,H=0,dpr=1;
var th=0,om=0,mode='idle',tm=0,last=0,drag=null,lamp=0,wipe=-9,stone=0,glow=0,shake=0,parts=[],raf=0,seen=true,auto=0,gone=0,rest=0;
function size(){var b=hero.getBoundingClientRect(),i=img.getBoundingClientRect();W=b.width;H=b.height;S=i.width/(X1-X0);ox=i.left-b.left-X0*S;ob=i.bottom-b.top-2.35*S;dpr=Math.min(devicePixelRatio||1,phone?1.75:1.5);var w=Math.round(W*dpr),h=Math.round(H*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
function rx(x){return(ox+x*S)/W*2-1}function ry(z){return 1-(ob-z*S)/H*2}
function puff(x,z,n,pw,sz){if(calm)return;for(var i=0;i<n&&parts.length<230;i++){var a=Math.random()*Math.PI;parts.push({x:x+(Math.random()-.5)*.8,z:z+Math.random()*.08,vx:Math.cos(a)*pw*(.4+Math.random()),vz:Math.sin(a)*pw*.55*Math.random(),l:0,m:1.1+Math.random()*1.7,s:sz*(.5+Math.random()),a:.30+Math.random()*.30,k:0,r:Math.random()})}}
function grit(x,z,n,pw){if(calm)return;for(var i=0;i<n&&parts.length<260;i++)parts.push({x:x+(Math.random()-.5)*.5,z:z,vx:(Math.random()-.5)*pw,vz:Math.random()*pw,l:0,m:1.3,s:.025+Math.random()*.045,a:1,k:1,r:Math.random()})}
function quadAt(u,x0,z0,w,h){gl.uniform4f(u.r,rx(x0)+shakeX(),ry(z0),w*S/W*2,h*S/H*2)}
function shakeX(){return shake?Math.sin(tm*61)*shake*.004:0}
function bind(n,t,u){gl.activeTexture(33984+n);gl.bindTexture(3553,t);gl.uniform1i(u,n)}
function draw(){
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(16384);
  var bx=tab(xx,th),bz=tab(hh,th),u;
  gl.bindBuffer(34962,quad);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.vertexAttribPointer(0,2,5126,false,0,0);
  gl.useProgram(bg.p);u=bg.u;quadAt(u,X0,-2.35,X1-X0,7);bind(0,tex.P,u.P);bind(1,tex.M,u.M);bind(2,tex.S,u.S);
  gl.uniform4f(u.cr,X0,X1,0,0);gl.uniform4f(u.st,-1.25,-.35,2.5,1.6);gl.uniform1f(u.w,wipe);gl.uniform1f(u.lamp,lamp);gl.uniform1f(u.stone,stone);gl.uniform1f(u.t,tm);gl.uniform1f(u.gl,glow);gl.uniform3f(u.bo,bx+tab(cx,th)*.5,0,gone?0:1);
  gl.drawArrays(5,0,4);
  if(!gone){gl.useProgram(bo.p);u=bo.u;quadAt(u,bx-1.9*1.03,bz-1.9*1.03,3.914,3.914);gl.uniform2f(u.a,Math.cos(th),Math.sin(th));bind(0,tex.C,u.C);bind(1,tex.R,u.R);bind(2,tex.K,u.K);gl.drawArrays(5,0,4)}
  if(parts.length){var a=new Float32Array(parts.length*8);parts.forEach(function(p,i){var f=p.l/p.m,al=p.k?p.a*(f<.8?1:5-5*f):p.a*Math.min(1,f*7)*Math.pow(1-f,1.4);a.set([p.x,p.z,Math.min(420,p.k?p.s*S*dpr:p.s*S*dpr*(1+2.2*Math.sqrt(f))),0,al,p.k,p.r,0],i*8)});
    gl.useProgram(dp.p);gl.uniform4f(dp.u.r,rx(0),ry(0),S/W*2,S/H*2);gl.bindBuffer(34962,pbuf);gl.bufferData(34962,a,35040);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,4,5126,false,32,0);gl.vertexAttribPointer(1,4,5126,false,32,16);gl.drawArrays(0,0,parts.length)}
}
var side=0;
function step(dt){
  tm+=dt;
  if(mode==='idle'){
    var tgt=drag?drag.t:.030*Math.sin(tm*1.75)+.012*Math.sin(tm*4.1);
    var k=drag?60:46;om+=((tgt-th)*k-om*(drag?12:9))*dt;th+=om*dt;
    var s=th>0?1:-1;if(s!==side){side=s;var e=tab(cx,th);if(Math.abs(om)>.03){puff(e,.02,2,.25,.10);grit(e+(s<0?-.1:.1),.02,2,.35)}}
    lamp=.10+.05*Math.sin(tm*9)*Math.sin(tm*2.3);
    if(drag&&th>.30)go(.9);
    if(!drag&&!calm){auto+=dt;if(auto>9)go(1.25)}
  }else if(mode==='roll'){
    var h=tab(hh,th),c=tab(cx,th);om+=(5.4*(-c+.34)/(1.05+h*h))*dt;om=Math.max(om,.85);om*=1-.10*dt;var b=th;th+=om*dt;
    /* each flat side slaps down */
    var j=tab(cx,th)-c;if(j>.16){var f=Math.min(1,j*om*.55);var gx=tab(xx,th)+tab(cx,th);puff(gx,.03,Math.round(5+13*f),.9+1.4*f,.26);grit(gx,.04,Math.round(6*f),1.6);shake=Math.max(shake,f);om*=1-.10*f}
    var x=tab(xx,th);wipe=Math.max(wipe,-3.95+x*1.25);if(x>.25&&!stone){stone=1;puff(-.1,.05,16,.8,.30)}
    if(x>1.1)lamp=Math.min(1,lamp+dt*2.2);
    if(ox+(x-2)*S>W+20||th>12){mode='done';gone=1;rest=0;puff((W-ox)/S+.2,.0,34,2.1,.55);shake=1.3}
  }else{rest+=dt;wipe=Math.min(9,wipe+dt*3);lamp=Math.min(1,lamp+dt*2.2);if(rest>.35&&!hero.classList.contains('rk-done'))done()}
  var want=(mode==='idle'?.12:lamp)*(1+(mode==='done'?.55*Math.exp(-rest*1.6):0));glow+=(want-glow)*Math.min(1,dt*6);
  shake*=Math.exp(-dt*7);if(shake<.02)shake=0;
  for(var i=parts.length;i--;){var p=parts[i];p.l+=dt;if(p.l>p.m){parts.splice(i,1);continue}if(p.k){p.vz-=6*dt;if(p.z<0&&p.x>-.85&&p.vz<0&&p.z>-.1){p.vz*=-.3;p.vx*=.7;p.z=0}if(p.z<-1.62){p.vz=0;p.vx=0;p.z=-1.62}}else{p.vx*=1-1.7*dt;p.vz=p.vz*(1-1.7*dt)+.10*dt;p.vx+=.10*dt}p.x+=p.vx*dt;p.z+=p.vz*dt}
}
function go(v){if(mode!=='idle')return;mode='roll';drag=null;om=Math.max(om,v);hero.classList.add('rk-rolling');puff(tab(cx,th),.03,14,1,.26);
  if(calm){th=12;mode='done';gone=1;stone=1;wipe=9;lamp=1;glow=1;done();draw()}else kick()}
function done(){hero.classList.add('rk-done');hero.classList.remove('rk-rolling');btn.querySelector('span').textContent='Roll it back';main.textContent='Start at $99/mo';if(say&&auto<9)say.textContent='The boulder rolled away. In its place is a small stone that says $99 a month, and the shop lights are on.'}
function reset(){th=0;om=0;mode='idle';gone=0;stone=0;wipe=-9;lamp=.1;auto=-1e9;parts=[];hero.classList.remove('rk-done','rk-rolling');btn.querySelector('span').textContent='Push it';puff(0,.05,26,1.2,.3);if(calm)draw();else kick()}
function frame(t){raf=0;if(!ready||!seen||document.hidden)return;var dt=Math.min(.25,Math.max(0,(t-last)/1000)||.016),n=Math.ceil(dt/.017);last=t;for(var i=0;i<n;i++)step(dt/n);draw();raf=requestAnimationFrame(frame)}
function kick(){if(!raf&&ready&&!calm){last=performance.now();raf=requestAnimationFrame(frame)}}

btn.addEventListener('click',function(){if(!ready)return;if(mode==='done')reset();else go(1.25)});
function hit(e){var b=hero.getBoundingClientRect(),x=(e.clientX-b.left-ox)/S-tab(xx,th),z=(ob-(e.clientY-b.top))/S-tab(hh,th);return x*x+z*z<2.6}
cv.addEventListener('pointerdown',function(e){if(!ready||mode!=='idle'||!hit(e))return;drag={x:e.clientX,y:e.clientY,t:0,m:0,p:e.pointerId};auto=-1e9;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',function(e){if(!ready)return;if(!drag){if(e.pointerType==='mouse')cv.style.cursor=mode==='idle'&&hit(e)?'grab':'';return}var d=(e.clientX-drag.x)/S;drag.m=Math.max(drag.m,Math.abs(d)*S);drag.t=Math.max(-.07,Math.min(.4,d*.42));cv.style.cursor='grabbing'});
function up(e){if(!drag)return;var d=drag;drag=null;cv.style.cursor='';if(e.type==='pointerup'&&(d.m<8||d.t>.16))go(1.25)}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('resize',function(){if(ready){size();draw()}});
document.addEventListener('visibilitychange',kick);
if('IntersectionObserver' in window)new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)kick()}).observe(hero);
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();ready=false;hero.classList.remove('rk-live');hero.classList.add('rk-still')});

function start(){
  try{setup()}catch(e){hero.classList.add('rk-still');return}
  var D='/img/hero/',s=phone?'-s':'';if(phone){X0=-4.7;X1=3.7}
  Promise.all([load('P',D+'plate'+s+'.webp'),load('M',D+'shade'+s+'.webp'),load('S',D+'stone.webp'),load('C',D+'rock'+s+'.webp'),load('R',D+'rock'+s+'-n.webp'),load('K',D+'rock-h.webp')]).then(function(){size();lamp=.1;ready=true;step(.001);draw();hero.classList.add('rk-live');kick();}).catch(function(){hero.classList.add('rk-still')});
}
if(img.complete)start();else{img.addEventListener('load',start);img.addEventListener('error',start)}
})();
