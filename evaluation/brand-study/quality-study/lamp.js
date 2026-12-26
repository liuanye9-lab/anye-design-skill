// Actual lathed 3D meshes rendered by WebGL2; original concept demo, not CAD or photometry.
const canvas=document.getElementById('view'), fallback=document.getElementById('fallback');
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
const names=['低亮','中亮','高亮'];let mode=1,yaw=.05,pitch=.055,frame=0,ready=false;
const vert=`#version 300 es
precision highp float;layout(location=0)in vec3 position;layout(location=1)in vec3 normal;
uniform mat4 vp;out vec3 p;out vec3 n;
void main(){p=position;n=normal;gl_Position=vp*vec4(position,1.);}`;
const frag=`#version 300 es
precision highp float;in vec3 p;in vec3 n;uniform vec3 eye;uniform int matId;uniform float level;out vec4 pixel;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 tonemap(vec3 x){x=max(vec3(0),x);return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 direct(vec3 N,vec3 V,vec3 L,vec3 radiance,vec3 alb,float rough,float metal){vec3 H=normalize(V+L);float nl=max(dot(N,L),0.),nv=max(dot(N,V),.001),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);float a=rough*rough,a2=a*a,term=nh*nh*(a2-1.)+1.;float D=a2/max(3.14159*term*term,.0001);float k=(rough+1.)*(rough+1.)/8.;float G=nl/(nl*(1.-k)+k)*nv/(nv*(1.-k)+k);vec3 F0=mix(vec3(.04),alb,metal),F=F0+(1.-F0)*pow(1.-vh,5.);vec3 diffuse=(1.-F)*(1.-metal)*alb/3.14159;return (diffuse+D*G*F/max(4.*nl*nv,.001))*radiance*nl;}
void main(){vec3 N=normalize(n),V=normalize(eye-p),R=reflect(-V,N);if(matId==6&&dot(N,V)<0.)discard;vec3 alb=vec3(.45,.32,.20);float rough=.58,metal=0.;float contact=1.;float r=length(p.xz);
 if(matId==0){float g=.50*noise(vec2(p.x*7.,p.z*85.))+.35*noise(vec2(p.x*24.,p.z*160.))+.15*noise(p.xz*3.);float line=.5+.5*sin(p.z*138.+3.2*noise(p.xz*9.));alb=mix(vec3(.060,.026,.013),vec3(.16,.073,.034),g*.55+line*.08);rough=.4;contact=.26+.74*smoothstep(.19,.50,r);}
 else if(matId==1){alb=vec3(.77,.66,.50)*(.985+noise(vec2(p.y*300.,atan(p.z,p.x)*150.))*.035);rough=.60;contact=.7+.3*smoothstep(.015,.12,p.y);}
 else if(matId==2){alb=vec3(.57,.33,.13)*(.93+.14*noise(vec2(p.y*900.,atan(p.z,p.x)*18.)));rough=.29;metal=.88;}
 else if(matId==3){alb=vec3(.82,.74,.61);rough=.31;}
 else if(matId==4){alb=vec3(.063,.047,.036);metal=.30;rough=.38;}
 else if(matId==5){alb=vec3(.65,.36,.12);rough=.32;metal=.65;}
 else {float grain=noise(p.xy*10.)*.65+noise(p.xy*180.)*.35;alb=vec3(.18,.115,.072)*(.90+.17*grain);rough=.85;}
 vec3 key=normalize(vec3(-1.8,2.8,2.2)),fill=normalize(vec3(1.9,1.4,-.7));
 vec3 col=alb*(1.-metal*.82)*vec3(.23,.19,.15)*contact;
 col+=direct(N,V,key,vec3(2.1,1.88,1.62),alb,rough,metal)*contact;
 col+=direct(N,V,fill,vec3(.5,.62,.77),alb,rough,metal)*contact;
 vec3 ld=vec3(0,1.49,0)-p;float dist=length(ld);vec3 L=normalize(ld);float emission=level*3.55/(.55+dist*dist);float under=smoothstep(-.08,.65,1.50-p.y);float pool=(matId==0)?contact:1.;
 col+=direct(N,V,L,vec3(1.,.61,.31)*emission*under*pool,alb,rough,metal);
 float strip=exp(-pow((R.x+.39)*3.8,2.))*smoothstep(-.38,.89,R.y);float strip2=exp(-pow((R.x-.71)*9.,2.))*.5;
 col+=mix(vec3(.04),alb,metal)*(strip*.85+strip2)*(metal*.9+.22);
 if(matId==3){float bottom=1.-smoothstep(-.05,.36,N.y);float rad=length(p.xz)/.755;float diffuseDisc=1.-smoothstep(.80,1.0,rad);col+=vec3(1.,.50,.20)*level*(.25+1.35*bottom*diffuseDisc)+vec3(.07,.053,.034);}
 if(matId==5){col+=alb*(.18+.07*cos(atan(p.y-.173,p.x)*2.));} if(matId==0){float refl=exp(-dot(p.xz-vec2(0,.12),p.xz-vec2(0,.12))*1.35);col+=vec3(.24,.085,.026)*refl*level*.35*contact;}
 col=pow(tonemap(col),vec3(1./2.2));pixel=vec4(col,1.);}`;
const v3=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function look(eye,target){const z=norm(v3(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
function persp(fov,aspect,n,f){const d=1/Math.tan(fov/2);return [d/aspect,0,0,0,0,d,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
function mul(a,b){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){for(let i=0;i<4;i++)out[c*4+r]+=a[i*4+r]*b[c*4+i]}return out}
const meshes=[];
function mesh(pos,nor,idx,id){const vao=gl.createVertexArray();gl.bindVertexArray(vao);for(const [i,data]of [pos,nor].entries()){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)}const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);meshes.push({vao,count:idx.length,id});return meshes.at(-1)}
function lathe(profile,id,transform=(p,n)=>[p,n],steps=120){const p=[],n=[],idx=[];for(let i=0;i<profile.length;i++){let [r,y]=profile[i],a=profile[Math.max(0,i-1)],b=profile[Math.min(profile.length-1,i+1)],dr=b[0]-a[0],dy=b[1]-a[1],nn=norm([dy,-dr]);if(r===0)nn=[0,i===0?-1:1];for(let s=0;s<=steps;s++){let t=2*Math.PI*s/steps,c=Math.cos(t),sn=Math.sin(t),[P,N]=transform([r*c,y,r*sn],[nn[0]*c,nn[1],nn[0]*sn]);p.push(...P);n.push(...N);if(i<profile.length-1&&s<steps){let j=i*(steps+1)+s;idx.push(j,j+1,j+steps+1,j+1,j+steps+2,j+steps+1)}}}mesh(p,n,idx,id)}
function cylinder(r,y0,y1,bevel,id,transform){let b=Math.min(bevel,(y1-y0)*.24,r*.35);lathe([[0,y0],[r-b,y0],[r-b*.3,y0+b*.25],[r,y0+b],[r,y1-b],[r-b*.3,y1-b*.25],[r-b,y1],[0,y1]],id,transform)}
function room(){mesh([-7,0,-7,7,0,-7,7,0,7,-7,0,7],[0,1,0,0,1,0,0,1,0,0,1,0],[0,1,2,0,2,3],0);const p=[],n=[],idx=[],seg=96;for(let i=0;i<=seg;i++){let a=2*Math.PI*i/seg,x=Math.cos(a),z=Math.sin(a);p.push(x*1.95,0,z*1.95,x*1.95,6,z*1.95);n.push(-x,0,-z,-x,0,-z);if(i<seg){let j=i*2;idx.push(j,j+2,j+1,j+1,j+2,j+3)}}mesh(p,n,idx,6)}
function geometry(){room();cylinder(.226,.007,.025,.004,4);lathe([[0,.024],[.204,.024],[.218,.025],[.228,.031],[.232,.042],[.231,.06],[.166,.610],[.161,.632],[.154,.643],[.140,.646],[0,.646]],1);cylinder(.034,.635,.665,.006,2);cylinder(.023,.656,1.474,.004,2);cylinder(.049,1.457,1.480,.005,2);lathe([[0,1.475],[.20,1.475],[.43,1.482],[.63,1.495],[.715,1.513],[.75,1.537],[.755,1.553],[.746,1.570],[.715,1.587],[.65,1.61],[.51,1.632],[.27,1.642],[0,1.646]],3);cylinder(.104,1.64,1.682,.006,2);const button=(p,n)=>[[p[0],p[2]+.173,p[1]+.210],[n[0],n[2],n[1]]];cylinder(.039,-.005,.011,.003,5,button);}
function create(src,type){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
let program,u;
try{if(!gl)throw Error('WebGL2 unavailable');program=gl.createProgram();gl.attachShader(program,create(vert,gl.VERTEX_SHADER));gl.attachShader(program,create(frag,gl.FRAGMENT_SHADER));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);gl.enable(gl.DEPTH_TEST);u=Object.fromEntries(['vp','eye','matId','level'].map(x=>[x,gl.getUniformLocation(program,x)]));geometry();ready=true}catch(e){fallback.hidden=false;document.getElementById('engine').textContent='渲染不可用';console.warn(String(e))}
function render(){frame=0;if(!ready)return;const r=canvas.getBoundingClientRect(),scale=Math.min(1.5,window.devicePixelRatio||1,900/Math.max(r.width,r.height));const w=Math.max(1,Math.round(r.width*scale)),h=Math.max(1,Math.round(r.height*scale));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}let eye=[Math.sin(yaw)*3.35,1.44+pitch*2,Math.cos(yaw)*3.35];gl.viewport(0,0,w,h);gl.clearColor(.29,.21,.15,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniformMatrix4fv(u.vp,false,mul(persp(.742,w/h,.08,20),look(eye,[0,.83,0])));gl.uniform3f(u.eye,...eye);gl.uniform1f(u.level,[.35,.85,1.65][mode]);for(const m of meshes){gl.bindVertexArray(m.vao);gl.uniform1i(u.matId,m.id);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0)}canvas.dataset.rendered='true';canvas.dataset.yaw=yaw.toFixed(3);canvas.dataset.pitch=pitch.toFixed(3);canvas.dataset.mode=String(mode)}
function schedule(){if(!frame)frame=requestAnimationFrame(render)}
function setMode(m){mode=m;document.getElementById('still').dataset.mode=m;document.getElementById('still').setAttribute('aria-label',names[m]+'状态的 L01 阅读灯概念图');document.getElementById('state').textContent=names[m]+' · 2700K 概念示意';schedule()}
document.querySelectorAll('input[name=light]').forEach(el=>el.addEventListener('change',()=>{if(el.checked)setMode(Number(el.value))}));
function turn(d){yaw+=d*.24;schedule()}document.querySelectorAll('[data-turn]').forEach(x=>x.addEventListener('click',()=>turn(Number(x.dataset.turn))));document.getElementById('reset').addEventListener('click',()=>{yaw=.05;pitch=.055;schedule()});
let dragging=false,px=0,py=0;canvas.addEventListener('pointerdown',e=>{if(!ready)return;dragging=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!dragging)return;yaw+=(e.clientX-px)*.007;pitch=Math.max(-.12,Math.min(.48,pitch+(e.clientY-py)*.004));px=e.clientX;py=e.clientY;schedule()});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>dragging=false);canvas.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}});if(gl)canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;fallback.hidden=false;document.getElementById('engine').textContent='渲染中断'});new ResizeObserver(schedule).observe(canvas);setMode(1);

