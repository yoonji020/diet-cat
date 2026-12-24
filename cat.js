// 3D 고양이. makeCat(놓을 자리, {tap, love, pause}) → {setCat, setPose, setHat, fit, start}. three.js가 필요하다
window.makeCat=(view,on={})=>{
const T=window.THREE,PI=Math.PI;if(!T)return null;
const C={ink:'#452f39',cream:'#fff0e3',mauve:'#9d8590',pink:'#f7b0ab',blush:'#fbb9b0',red:'#d2595c',gold:'#f2b94a',white:'#ffffff',tongue:'#ec7f80',food:'#b9783f',green:'#7fbf4d',tear:'#6fa3e6'};
let S={pose:'idle',hat:'',cat:'gray'},R;
try{R=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return null}
view.append(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60),root=new T.Group();scene.add(root);
scene.add(new T.AmbientLight('#fff3ec',1.6));const key=new T.DirectionalLight('#ffffff',1.62);key.position.set(-3,6,6);scene.add(key);
const gd=new Uint8Array(128);for(let i=0;i<128;i++){const u=Math.min(1,Math.max(0,(i/127-.52)/.05));gd[i]=135+120*u*u*(3-2*u)}
const grad=new T.DataTexture(gd,128,1,T.RedFormat);grad.minFilter=grad.magFilter=T.LinearFilter;grad.needsUpdate=true;

// 재질: 만화풍 명암. patch를 주면 그 식이 참인 곳을 회보라색으로 칠한다
const mats={};
function mat(c,patch,pc=C.mauve){if(c.isMaterial)return c;const k=c+(patch||'');if(mats[k])return mats[k];const m=new T.MeshToonMaterial({color:c,gradientMap:grad});
 if(patch){m.onBeforeCompile=s=>{s.uniforms.uP={value:new T.Color(pc)};s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');s.fragmentShader='varying vec3 vO;uniform vec3 uP;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec3 p=vO;float d='+patch+';float w=fwidth(d);diffuseColor.rgb=mix(diffuseColor.rgb,uP,smoothstep(-w,w,d));}')};m.customProgramCacheKey=()=>patch}
 return mats[k]=m}
// 윤곽선: 부위마다 번호(R)를 매겨 따로 그린 뒤, 번호가 달라지는 경계에만 선을 긋는다. 이음매 구간은 이어질 부위 번호(G)를 함께 적어 선을 비운다
let ids=0;const idMat=(id,alt=id,sg=1,v=99)=>new T.ShaderMaterial({uniforms:{q:{value:new T.Vector4(id/255,alt/255,sg,v)},cz:{value:-9}},vertexShader:'varying float y,z;void main(){y=position.y;z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y,z;uniform vec4 q;uniform float cz;void main(){if(z<cz)discard;gl_FragColor=vec4(q.x,y*q.z>q.w?q.y:0.,0.,1.);}'});
const lined=[],part=(m,id,...a)=>{if(!m.userData.idm){lined.push(m);m.layers.enable(2)}m.userData.id=id;m.userData.idm=idMat(id,...a);return m};
const flat=c=>c.isMaterial?c:mats['f'+c]||(mats['f'+c]=new T.MeshBasicMaterial({color:c}));
// 고양이마다 바뀌는 재질
const basic=c=>new T.MeshBasicMaterial({color:c}),toon=c=>new T.MeshToonMaterial({color:c,gradientMap:grad});
const faceM=basic(C.ink),toeM=basic(C.ink),eyeA=basic(C.ink),eyeB=basic('#7a5560'),earM=basic(C.pink),blushM=basic(C.blush),bowM=toon(C.red),bowL=basic('#8f3a44'),bellM=toon(C.gold),starM=basic('#cf5a2a'),padM=basic(C.pink);
const FU={k:{value:0},A:{value:new T.Color()},B:{value:new T.Color()},C:{value:new T.Color()},t:{value:0},cz:{value:-9}};
const FUR=`uniform float uZ;varying vec3 vO;varying float vT;uniform float uK,uT;uniform vec3 uA,uB,uC;
float ed(float d){float w=fwidth(d);return smoothstep(-w,w,d);}
float ln(float d,float w){return ed(w-abs(d));}
vec3 hue(float h){return pow(.68+.32*cos(6.2832*(h+vec3(0.,.67,.33))),vec3(1.9));}
vec3 fur(vec3 p,float v){int k=int(uK+.5);vec3 c=uA;
#if PART==0
 if(p.z<uZ)discard;
 float d=ed((p.y/.94)-mix(-.1,1.03-1.06*pow(sqrt(p.x*p.x+.006),.92),smoothstep(-.35,.3,p.z)));
 if(k==0)c=mix(uA,uB,d);
 if(k==1){float ax=abs(p.x),tp=smoothstep(.36,.75,p.y),m=ln(p.x,.075*tp)*step(.36,p.y);m=max(m,ln(ax-.25-.1*(p.y-.6),.06*smoothstep(.48,.8,p.y))*step(.48,p.y));float side=smoothstep(.68,.98,ax);m=max(m,ln(p.y-.12-.12*ax,.05*side)*step(.68,ax));m=max(m,ln(p.y+.1-.05*ax,.05*side)*step(.68,ax));
  if(p.z<-.1)m=max(m,ed(sin(p.y*13.+1.)-.55)*step(ax,.75));c=mix(uA,uB,m);c=mix(c,uC,ed(1.-length(vec2(p.x/.52,(p.y+.5)/.34)))*step(0.,p.z));}
 if(k==4)c=mix(uA,hue(p.x*.34+p.y*.2-uT*.12),d);
 if(k==5)c=mix(uA,uB,smoothstep(.25,1.,p.y)*.55);
 if(k==7){float q=1.-length(vec2(p.x/(.74-.3*p.y),(p.y+.2)/(.44+.1*cos(p.x*5.))));c=mix(uA,uC,ed(q)*step(0.,p.z));}
#endif
#if PART==1
 float d=ed(-p.z-.22+p.y*.4+.05*sin(p.y*9.));
 if(k==0)c=mix(uA,uB,d);
 if(k==1){c=mix(uA,uB,ed(sin(p.y*15.)-.35)*ed(.12-p.z));c=mix(c,uC,ed(p.z-.2-p.x*p.x*.6));}
 if(k==2)c=mix(uA,uC,ed(1.-length(vec2(p.x/.2,(p.y-.02)/.16)))*step(0.,p.z));
 if(k==4)c=mix(uA,hue(p.x*.3+p.y*.4-uT*.12+.4),d);
 if(k==5)c=mix(uA,uB,smoothstep(.1,.6,-p.z+p.y*.3)*.7);
#endif
#if PART==2
 if(k==0||k==5||k==7)c=uB;if(k==4)c=hue(p.y*.3+p.x*.2-uT*.12+.15);
#endif
#if PART==3
 if(k==7)c=uB;
 if(k==1)c=mix(uA,uB,ed(sin(p.y*17.+1.)-.5)*step(-.05,p.y));
#endif
#if PART==4
 if(k==0)c=mix(uB,uA,ed(v-.66));if(k==1){c=mix(uA,uB,ed(sin(v*30.)-.2));c=mix(c,uC,ed(v-.86));}if(k==4)c=hue(v*1.1-uT*.3);if(k==5)c=mix(uA,uB,ed(v-.7));if(k==6)c=mix(uA,uB,ed(v-.72));if(k==7)c=uB;
#endif
#if PART==5
 if(k==1)c=uC;if(k==7)c=uB;
#endif
return c;}`;
const furs={};function fur(part){if(furs[part])return furs[part];const m=toon('#ffffff');m.onBeforeCompile=q=>{Object.assign(q.uniforms,{uK:FU.k,uA:FU.A,uB:FU.B,uC:FU.C,uT:FU.t,uZ:FU.cz});q.vertexShader='varying vec3 vO;varying float vT;attribute float aT;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vT=aT;');q.fragmentShader='#define PART '+part+'\n'+FUR+'\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=fur(vO,vT);')};m.customProgramCacheKey=()=>'fur'+part;return furs[part]=m}
function add(par,g,m,o=1,x=0,y=0,z=0){const a=new T.Mesh(g,typeof m==='string'?mat(m):m);a.position.set(x,y,z);if(o)part(a,++ids);par.add(a);return a}
const ball=(x,y,z,n=48)=>new T.SphereGeometry(1,n,Math.round(n*.7)).scale(x,y,z),group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const deform=(g,f)=>{const a=g.attributes.position,v=new T.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);f(v);a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
const stroke=(p,pts,w=.017,c=toeM)=>{const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),14,w,7),flat(c));p.add(m);for(const q of[pts[0],pts[pts.length-1]]){const b=new T.Mesh(new T.SphereGeometry(w,8,6),flat(c));b.position.set(...q);m.add(b)}return m};
// 발가락 선: 발 표면을 따라 긋는다
const toes=(p,x,y,z,a,b,c,xs)=>xs.map(q=>stroke(p,[.3,-.05,-.45].map(k=>{const d=Math.sqrt(1-(q/a)**2-k*k);return[x+q,y+k*b,z+c*d+.008]}),.015));
const curve=(pts,n=26)=>new T.SplineCurve(pts.map(q=>new T.Vector2(...q))).getPoints(n).map(v=>[Math.max(0,v.x),v.y]);
const lathe=(pts,n=40)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n);

const shadow=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:'#452f39',transparent:true,opacity:.16}));shadow.rotation.x=-PI/2;shadow.position.y=-.045;root.add(shadow);

const cat=group(root);
// 몸
const body=group(cat),belly=add(body,deform(ball(.7,.74,.62,60),v=>{const k=1-.16*Math.max(0,v.y/.74)+.07*Math.max(0,-v.y/.74);v.x*=k;v.z*=k}),fur(1),1,0,.72,0);
const hind=[-1,1].map(s=>{const g=group(body,s*.54,.17,.2);g.rotation.y=s*.28;add(g,deform(ball(.24,.18,.37,34),v=>{v.x*=1+.14*v.z/.37}),fur(5));toes(g,0,0,0,.27,.18,.37,[-.075,.075]);return g});
let collar;const bow=group(body,0,1.0,.6);bow.rotation.x=-.2;{const pts=Array.from({length:40},(_,i)=>{const a=i/40*2*PI,y=1.1-.07*Math.sin(a),v=(y-.72)/.74,k=Math.sqrt(1-v*v)*(1-.16*v);return new T.Vector3(Math.cos(a)*(.7*k+.022),y,Math.sin(a)*(.62*k+.022))});collar=add(body,new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),90,.052,12,true),bowM)}
for(const s of[-1,1]){
 const L=add(bow,deform(ball(.25,.21,.12,36),v=>{const t=(v.x*s/.25+1)/2;v.y*=.38+.75*t;v.z*=.6+.5*t}),bowM,1,s*.27,.03,.02);L.rotation.z=s*.1;
 stroke(bow,[[s*.13,.05,.115],[s*.22,.075,.142],[s*.31,.1,.13]],.013,bowL);stroke(bow,[[s*.14,.0,.115],[s*.23,-.015,.142],[s*.3,-.02,.135]],.013,bowL);
 const q=add(bow,deform(ball(.085,.17,.045,22),v=>{v.x*=1-.45*v.y/.17}),bowM,1,s*.13,-.2,.07);q.rotation.z=s*.38}
add(bow,ball(.145,.14,.13,32),bellM,1,0,-.03,.12);{const q=new T.Mesh(ball(.035,.028,.02,14),flat('#fff3cf'));q.position.set(-.05,.04,.235);bow.add(q)}
stroke(bow,[[-.09,-.045,.222],[0,-.058,.252],[.09,-.045,.222]],.015);stroke(bow,[[0,-.06,.252],[0,-.115,.226]],.016);
const pads=[],ftoes=[];
const legs=[-1,1].map(s=>{const g=group(cat,s*.25,.86,.4);g.userData.s=s;const arm=add(g,deform(new T.CapsuleGeometry(.2,.4,14,32),v=>{const k=1.05-.2*Math.max(0,v.y+.1);v.x*=k;v.z*=k}),fur(3),1,0,-.38,0);part(arm,arm.userData.id,belly.userData.id,1,-.03);const F=[.238,.18,.255];part(add(g,ball(...F,32),fur(5),1,0,-.69,.06),arm.userData.id);
 ftoes.push(...toes(g,0,-.69,.06,...F,[-.07,.07]));
 // 발바닥: 앞발을 들었을 때 카메라를 보는 쪽에 붙인다
 const n=new T.Vector3(0,.12,1).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(-.75,0,s*2.25,'ZXY')).invert()).normalize(),u=new T.Vector3(0,-1,0).addScaledVector(n,n.y).normalize(),q=new T.Vector3().crossVectors(u,n);
 for(const[k,m,a,b]of[[-.22,0,.07,.055],[.36,-.42,.03,.036],[.52,0,.032,.038],[.36,.42,.03,.036]]){const d=n.clone().addScaledVector(u,k).addScaledVector(q,m).normalize(),t=1/Math.sqrt((d.x/F[0])**2+(d.y/F[1])**2+(d.z/F[2])**2),o=new T.Mesh(ball(a,b,.014,18),padM);o.position.copy(d).multiplyScalar(t).add(new T.Vector3(0,-.69,.06));o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(q,u,n));g.add(o);pads.push(o)}
 return g});
// 꼬리
const N=17,M=14,tr=[];{const cut=N-6;for(const q of[1,.8,.45])tr.push([0,Math.sqrt(1-q*q),-q,0]);for(let i=0;i<N;i++){tr.push([i,1,0,i>cut?1:0]);if(i===cut)tr.push([i,1,.01,1])}for(const q of[.45,.8,1])tr.push([N-1,Math.sqrt(1-q*q),q,1])}
const tg=new T.BufferGeometry(),tp=new Float32Array(tr.length*M*3),tcol=new Float32Array(tr.length*M);{const ix=[];tr.forEach((q,i)=>{for(let j=0;j<M;j++){tcol[i*M+j]=q[0]/(N-1);if(i<tr.length-1){const u=i*M+j,v=i*M+(j+1)%M;ix.push(u,v,u+M,v,v+M,u+M)}}});tg.setAttribute('position',new T.BufferAttribute(tp,3));tg.setAttribute('aT',new T.BufferAttribute(tcol,1));tg.setIndex(ix)}
const tail=add(cat,tg,fur(4));tail.frustumCulled=false;const tpos=Array.from({length:N},()=>new T.Vector3()),V=()=>new T.Vector3(),vt=V(),va=V(),vb=V(),vr=V();
function tailMesh(f){vr.set(0,f,1-f).normalize();tr.forEach(([i,k,o],n)=>{vt.subVectors(tpos[Math.min(N-1,i+1)],tpos[Math.max(0,i-1)]).normalize();va.crossVectors(vt,vr).normalize();vb.crossVectors(vt,va);const R0=.145+.05*Math.sin(Math.min(1,i/N*1.1)*PI*.8),c=tpos[i];for(let j=0;j<M;j++){const a=j/M*2*PI,x=Math.cos(a)*R0*k,y=Math.sin(a)*R0*k,z=o*R0,q=(n*M+j)*3;tp[q]=c.x+va.x*x+vb.x*y+vt.x*z;tp[q+1]=c.y+va.y*x+vb.y*y+vt.y*z;tp[q+2]=c.z+va.z*x+vb.z*y+vt.z*z}});tg.attributes.position.needsUpdate=true;tg.computeVertexNormals()}

// 머리
const head=group(cat,0,1.95,.08),A=[1.17,.94,1],cw=y=>.1*Math.exp(-(((y+.32)/.42)**2));
const skull=add(head,deform(ball(...A,90),v=>{v.x*=1+cw(v.y);if(v.y<-.5)v.y=-.5+(v.y+.5)*.9}),fur(0));
const ears=[-1,1].map(s=>{const g=group(head,s*.7,.52,0);g.userData.s=s;const L=curve([[.44,-.24],[.42,0],[.34,.24],[.22,.46],[.1,.61],[0,.65]]);const E=add(g,lathe(L,48).scale(1,1,.55),fur(2));part(E,E.userData.id,skull.userData.id,-1,-.36);
 add(g,lathe(L,36).scale(.66,.72,.4),earM,0,0,.0,.125);return g});
function stick(o,x,y,out=0,sp=0){const x0=x/(1+cw(y)),z=A[2]*Math.sqrt(Math.max(0,1-(x0/A[0])**2-(y/A[1])**2)),n=new T.Vector3(x0/A[0]**2,y/A[1]**2,z/A[2]**2).normalize();o.position.set(x,y,z).addScaledVector(n,out);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);if(sp)o.rotateZ(sp);head.add(o);return o}
const arc=(r,t,a,rot)=>{const m=new T.Mesh(new T.TorusGeometry(r,t,10,28,a).rotateZ(rot),faceM);for(const q of[rot,rot+a]){const b=new T.Mesh(new T.SphereGeometry(t,12,8),faceM);b.position.set(Math.cos(q)*r,Math.sin(q)*r,0);m.add(b)}return m};
// 얼굴 표면을 따라 긋는 선
const onFace=(x,y,o=.012)=>{const x0=x/(1+cw(y)),z=A[2]*Math.sqrt(1-(x0/A[0])**2-(y/A[1])**2),n=new T.Vector3(x0/A[0]**2,y/A[1]**2,z/A[2]**2).normalize();return[x+n.x*o,y+n.y*o,z+n.z*o]};
const face={open:[],joy:[],shut:[],sad:[]};
for(const s of[-1,1]){
 const e=group(head),dot=(a,b,c,x,y,z,col,n='')=>{const q=new T.Mesh(ball(a,b,c,26),flat(col));q.name=n;q.position.set(x,y,z);e.add(q)};
 dot(.15,.21,.05,0,0,0,eyeA);dot(.105,.095,.02,0,-.085,.042,eyeB,'shine');dot(.052,.066,.02,-.045,.085,.052,C.white,'shine');dot(.024,.028,.014,.05,-.055,.062,C.white,'shine');const pd=(g,a,b,x,y,z,col)=>{const q=new T.Mesh(ball(a,b,.02,28),flat(col));q.position.set(x,y,z);g.add(q)};
 {const g=group(e);g.name='eyeB';pd(g,.112,.1,0,-.095,.042,'#ffeeb0');pd(g,.04,.135,0,0,.052,'#241b27')}e.name='eye';stick(e,s*.47,-.1);face.open.push(e);
 face.joy.push(stick(arc(.14,.032,PI*.84,PI*.08),s*.46,-.12,.01));
 face.shut.push(stick(arc(.14,.032,PI*.7,PI*1.15),s*.46,-.03,.01));
 face.sad.push(stick(arc(.15,.032,PI*.55,PI*1.225),s*.46,0,.01,s*-.28));
 stick(new T.Mesh(ball(.17,.105,.03,28),blushM),s*.77,-.36,-.006);for(const q of[-.05,.05])stick(new T.Mesh(new T.CapsuleGeometry(.011,.07,4,8),flat('#e98d86')),s*.77+q,-.36,.026,-.35);
 for(const y of[-.16,-.34])stroke(head,[[s*1.06,y,.42],[s*1.24,y+(y>-.2?.03:-.03),.44],[s*1.46,y+(y>-.2?.05:-.09),.38]],.016,faceM);
}
const nose=stick(new T.Mesh(deform(ball(.062,.042,.035,20),v=>{v.x*=1+.35*v.y/.042}),faceM),0,-.25,.01);{const q=new T.Mesh(ball(.018,.01,.01,10),flat('#a8848c'));q.position.set(-.015,.016,.034);nose.add(q)}
const smile=[-1,1].map(s=>stroke(head,[[0,-.318],[.018,-.352],[.062,-.381],[.112,-.374],[.15,-.335]].map(q=>onFace(s*q[0],q[1])),.0185,faceM)),frown=stick(arc(.09,.0185,PI*.72,PI*.14),0,-.44,.01);
const mouth=group(head);{const a=new T.Mesh(ball(.116,.13,.03,30),flat('#452f39')),b=new T.Mesh(ball(.08,.064,.02,22),flat(C.tongue));a.position.y=-.12;b.position.set(0,-.165,.022);mouth.add(a,b)}stick(mouth,0,-.345,-.004);

// 모자
const hats={sprout:group(head,0,.9,.05),santa:group(head,0,.72,.02),chef:group(head),cap:group(head),crown:group(head)},HP={sprout:[.9,.05],santa:[.72,.02],chef:[.74,.02],cap:[.66,.06],crown:[.78,.04]};
add(hats.sprout,new T.CapsuleGeometry(.04,.24,6,12),C.green,1,0,.1,0);for(const s of[-1,1]){const l=add(hats.sprout,ball(.23,.07,.14,24),C.green,1,s*.2,.33,0);l.rotation.z=s*.42}
{const h=hats.santa;add(h,new T.TorusGeometry(.5,.13,16,44).rotateX(PI/2),C.white,1,0,.1,0);const c=add(h,lathe(curve([[.5,0],[.45,.25],[.33,.52],[.18,.75],[.05,.86],[0,.87]],30),48),C.red,1,0,.02,0);const g=c.geometry.attributes.position;for(let i=0;i<g.count;i++){const y=g.getY(i);g.setX(i,g.getX(i)+y*y*.42);g.setY(i,y-y*y*.12)}c.geometry.computeVertexNormals();add(h,ball(.15,.15,.15,24),C.white,1,.36,.8,0);h.rotation.z=-.06}

// 요리사 모자, 운동 모자, 왕관
{const h=hats.chef,c='#fffdf8',b=add(h,lathe(curve([[.4,0],[.43,.02],[.42,.2],[.43,.38],[.42,.4],[0,.4]],24),48),c);const top=[[0,.56,0,.34,.27],...[0,1,2,3,4,5].map(i=>[Math.cos(i*PI/3+.5)*.33,.52,Math.sin(i*PI/3+.5)*.33,.26,.23])];let q;top.forEach(([x,y,z,a,k],i)=>{const m=add(h,ball(a,k,a,30),c,1,x,y,z);if(i)part(m,q.userData.id);else q=m});stroke(h,[[-.17,.07,.395],[-.17,.31,.395]],.012,flat('#d9cfc6'));stroke(h,[[0,.07,.43],[0,.31,.43]],.012,flat('#d9cfc6'));stroke(h,[[.17,.07,.395],[.17,.31,.395]],.012,flat('#d9cfc6'));h.rotation.z=-.05}
{const h=hats.cap,B='#4b86dd';add(h,deform(new T.SphereGeometry(.62,48,24,0,PI*2,0,PI/2),v=>{v.y*=.82}),B);add(h,deform(ball(.5,.045,.4,40),v=>{v.y-=v.x*v.x*.32;if(v.z<0)v.z*=.4}),'#2f5fae',1,0,.06,.6).rotation.x=.18;add(h,ball(.075,.05,.075,18),'#2f5fae',1,0,.51,0);add(h,ball(.19,.17,.06,26),'#fffdf8',1,0,.24,.555).rotation.x=-.42}
{const h=hats.crown,g=new T.CylinderGeometry(.46,.4,.42,80,8,true);deform(g,v=>{const a=Math.atan2(v.x,v.z),u=(v.y+.21)/.42;v.y=u*(.2+.27*Math.pow(Math.abs(Math.cos(a*2.5)),1.4))});const m=toon('#ffc93a');m.side=T.DoubleSide;add(h,g,m);const e=add(h,new T.TorusGeometry(.405,.045,12,60).rotateX(PI/2),'#ffc93a',1,0,.02,0);for(let i=0;i<5;i++){const a=i*PI*2/5;add(h,ball(.066,.066,.066,16),i?'#ffe27a':'#e2394a',1,Math.sin(a)*.47,.5,Math.cos(a)*.47);const o=new T.Mesh(ball(.05,.06,.025,16),flat(i%2?'#4b86dd':'#e2394a'));o.position.set(Math.sin(a)*.435,.17,Math.cos(a)*.435);o.rotation.y=a;h.add(o)}h.rotation.z=-.07}

// 밥그릇
const bowl=group(cat,0,0,1.2);add(bowl,lathe([[0,0],[.62,0],[.56,.4],[.48,.42],[.44,.32],[0,.3]],48),C.red);add(bowl,ball(.45,.1,.45,30),C.food,0,0,.3,0);for(let i=0;i<22;i++){const a=i*2.4,q=.41*Math.sqrt(i/22);add(bowl,ball(.075,.06,.075,12),i%3?'#c98d4b':'#a96f34',0,Math.cos(a)*q,.43-q*q*.35,Math.sin(a)*q)}
{const f=group(bowl,0,.2,.605);f.rotation.x=-.15;f.add(new T.Mesh(ball(.15,.085,.02,20),flat(C.white)));const t=new T.Mesh(new T.CircleGeometry(.11,3),flat(C.white));t.position.set(.18,0,.012);t.rotation.z=PI;f.add(t);const e=new T.Mesh(ball(.018,.018,.01,10),flat(C.ink));e.position.set(-.08,.02,.022);f.add(e)}

// 전용 장식
let loaf;const ex={alien:group(head),bread:group(head),sushi:group(head,0,2.0,-.54),pudding:group(head,0,1.62,-.8),rainbow:group(root,0,-.2,-1.1)},gM=basic('#1d1a21'),lensM=basic('#38333f');
// 선글라스: 얼굴 곡면을 따라 바깥 위로 치켜 올라간 렌즈
for(const s of[-1,1]){const O=new T.CatmullRomCurve3([[.17,-.16],[.36,-.4],[.68,-.33],[.93,-.02],[.97,.32],[.72,.38],[.38,.21],[.16,.0]].map(q=>new T.Vector3(q[0],q[1],0)),true).getPoints(56).slice(0,-1),cx=.56,cy=0,pos=[],ix=[],K=9,L=O.length,pt=(x,y,o)=>onFace(s*x,y,o);
 for(let k=0;k<=K;k++)for(const q of O){const f=k/K;pos.push(...pt(cx+(q.x-cx)*f,cy+(q.y-cy)*f,.09+.05*(1-f*f)))}for(let k=0;k<K;k++)for(let i=0;i<L;i++){const a=k*L+i,b=k*L+(i+1)%L,c=a+L,d=b+L;s>0?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);const m=lensM.clone();m.side=T.DoubleSide;ex.alien.add(new T.Mesh(g,m));
 add(ex.alien,new T.TubeGeometry(new T.CatmullRomCurve3(O.filter((_,i)=>i%2===0).map(q=>new T.Vector3(...pt(q.x,q.y,.09))),true),110,.042,10,true),gM,1);
 for(const[a,b,w]of[[[.42,.12],[.58,-.2],.03],[[.54,.2],[.66,-.04],.018]]){const e=[0,.5,1].map(t=>pt(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.146));stroke(ex.alien,e,w,'#8d8896')}
 stroke(ex.alien,[pt(.95,.2,.09),[s*1.13,.2,.42],[s*1.2,.18,.02]],.035,gM)}
stroke(ex.alien,[onFace(-.17,-.08,.09),onFace(0,-.03,.12),onFace(.17,-.08,.09)],.036,gM);
{const sh=k=>{const q=new T.Shape();q.moveTo(-1.12*k,-.8*k);q.lineTo(1.12*k,-.8*k);q.quadraticCurveTo(1.3*k,-.8*k,1.3*k,-.6*k);q.lineTo(1.3*k,.42*k);q.bezierCurveTo(1.75*k,.62*k,1.72*k,1.42*k,1.0*k,1.44*k);q.bezierCurveTo(.55*k,1.56*k,-.55*k,1.56*k,-1.0*k,1.44*k);q.bezierCurveTo(-1.72*k,1.42*k,-1.75*k,.62*k,-1.3*k,.42*k);q.lineTo(-1.3*k,-.6*k);q.quadraticCurveTo(-1.3*k,-.8*k,-1.12*k,-.8*k);return q};
 loaf=add(ex.bread,new T.ExtrudeGeometry(sh(1),{depth:.4,bevelSize:.05,bevelThickness:.05,bevelSegments:4,curveSegments:24}),'#d28f4a',1,0,0,-.45);for(const z of[-.503,.003]){const m=new T.Mesh(new T.ShapeGeometry(sh(.88),24),flat('#ffe9bd'));m.position.set(0,.04,z);if(z<-.3)m.rotation.y=PI;ex.bread.add(m)}
 for(const[x,y,q]of[[-1.2,.95,.05],[1.24,.8,.04],[.9,1.14,.055],[-1.0,-.45,.04],[-.75,1.16,.035],[1.0,-.5,.045],[.55,-.58,.035],[-.4,-.6,.03]]){const m=new T.Mesh(ball(q,q*.75,.01,12),flat('#eccb8f'));m.position.set(x,y,.008);ex.bread.add(m)}}
const butter=group(ex.bread,.12,1.575,-.25);add(butter,deform(new T.BoxGeometry(1,1,1,10,8,10),v=>{const f=q=>Math.sign(q)*Math.pow(1-Math.pow(1-Math.min(1,Math.abs(q)*2),2.2),.8)/2,k=1/Math.pow(Math.pow(Math.abs(v.x*2),8)+Math.pow(Math.abs(v.y*2),8)+Math.pow(Math.abs(v.z*2),8),.125)*Math.max(Math.abs(v.x*2),Math.abs(v.y*2),Math.abs(v.z*2));v.set(v.x*k*.5,v.y*k*.19,v.z*k*.33)}),'#ffe26a',1,0,.115,0);
const melt=add(butter,ball(.36,.045,.262,34),'#fff0a0',1,0,.0,.0);for(const[x,y,a,b]of[[-.16,-.1,.075,.15],[.07,-.06,.06,.1],[.22,-.045,.045,.075]])part(add(butter,ball(a,b,.035,20),'#fff0a0',1,x,y,.258),melt.userData.id);
// 음식 몸통. 머리 묶음 안에 두고 실제 크기로 되돌려(1/.74) 얼굴을 감싼다
const RW=1.47,SW=1.773,PW=1.7,FS=1/.74,rice0=group(head,0,0,0),riceXY=(x,y)=>-.4+.74*Math.pow(Math.max(0,1-Math.abs(x/RW)**4-Math.abs((y-.15)/1.03)**4),.25);rice0.scale.setScalar(FS);
const rice=add(rice0,deform(ball(1,1,1,110),v=>{const q=Math.pow(v.x**4+v.y**4+v.z**4,-.25),b=1+.012*Math.sin(v.x*17+v.y*5)*Math.sin(v.y*19)+.01*Math.sin(v.z*16+v.x*9);v.set(v.x*q*RW*b,v.y*q*1.03*b+.15,v.z*q*.74*b-.4)}),'#fef8ee');
for(let i=0,n=0;n<46&&i<600;i++){const x=Math.sin(i*12.9898)*RW*.93,y=.15+Math.sin(i*78.233+1)*.93,z=riceXY(x,y);if((x/.98)**2+((y-.02)/.86)**2<1||z<-.1)continue;n++;const g=new T.Mesh(new T.CapsuleGeometry(.022,.065,4,8),flat('#e3d5bf'));g.position.set(x,y,z+.004);g.rotation.z=i*1.7;rice0.add(g)}
const salmon=add(rice0,deform(new T.BoxGeometry(2,1,2,44,5,34),v=>{const u=v.x,w=v.z,a=Math.abs(u),b=Math.abs(w),e=Math.sqrt(Math.max(0,Math.min(1,(1-a)*7,(1-b)*6)));v.set(SW*u*(1-.07*b**4),1.36-.38*a**3-.26*b**4+.03*Math.sin(u*5+1)+v.y*.34*(.3+.7*e),-.4+.93*w*(1-.12*a**4))}),mat('#ff8a4c','sin(p.x*7.6+p.z*3.5+p.y*2.)-.8','#ffdcc4'));

const wasabi=group(ex.sushi);[[.33,.135,.03,0],[.245,.12,.2,.05],[.16,.1,.345,-.03]].forEach(([a,b,y,x],i)=>{add(wasabi,ball(a,b,a*.95,30),'#a5d152',1,x,y,0).rotation.z=(i%2?-1:1)*.1});add(wasabi,deform(new T.ConeGeometry(.095,.24,20,8),v=>{const t=(v.y+.12)/.24;v.x+=t*t*.11}),'#a5d152',1,-.01,.5,0);
// 푸딩 몸통과 휘핑크림
const pud=group(head,0,-1.35,-.81),jelly=add(pud,deform(lathe(curve([[0,0],[.8,0],[.95,.035],[.985,.13],[.93,.38],[.8,.75],[.74,.98],[.67,1.07],[.5,1.09],[0,1.09]],70),96),v=>{const a=Math.atan2(v.x,v.z),k=1+.022*Math.cos(a*14)*Math.max(0,1-v.y);v.x*=k*PW;v.z*=k*.97;v.y*=2.06}),mat('#ffd878','p.y-(1.66+.13*sin(atan(p.x,p.z)*7.+.6)+.07*sin(atan(p.x,p.z)*12.))','#9a4d1f'));
{const on=(a,y,q)=>[Math.sin(a)*q*(PW+.012),y,Math.cos(a)*q*.982];stroke(pud,[on(-.62,.62,.945),on(-.62,.45,.973),on(-.62,.32,.988)],.032,flat('#fff1bf'));stroke(pud,[on(-.62,.2,.99),on(-.62,.17,.988)],.032,flat('#fff1bf'));stroke(pud,[on(-.75,1.97,.752),on(-.62,1.985,.75),on(-.45,1.99,.75)],.026,flat('#cf8550'))}ex.sushi.scale.setScalar(1.5);ex.pudding.scale.setScalar(1.5);
[[0,.02,0,.22,.1],[-.13,.0,.1,.14,.09],[.13,.0,.1,.14,.09],[0,.0,.17,.13,.085],[0,.13,0,.13,.09]].forEach(([x,y,z,a,b])=>add(ex.pudding,ball(a,b,a,26),'#fffaf0',1,x,y,z));add(ex.pudding,ball(.12,.115,.12,26),'#e2394a',1,0,.28,.03);{const h=new T.Mesh(ball(.028,.035,.02,10),flat('#ffd3d6'));h.position.set(-.045,.32,.125);ex.pudding.add(h)}stroke(ex.pudding,[[0,.38,.03],[.03,.48,.02],[.11,.55,0]],.018,flat('#6b4a2a'));
const arch=['#ff8b8b','#ffc06b','#ffe97a','#8fdc93','#83bdf5','#c39bf0'].map((c,i)=>{const m=add(ex.rainbow,new T.TorusGeometry(2.0-i*.115,.0585,8,60,PI).scale(1.02,1.98,1),flat(c));return m});arch.forEach(m=>part(m,arch[0].userData.id));

// 고양이 목록. A 바탕, B 무늬, C 셋째 색
const CATS={
 gray:{k:0,n:'회색냥이',d:'처음 만나는 고양이. 누구에게나 다정해.',A:C.cream,B:C.mauve,C:C.cream},
 cheese:{k:1,n:'치즈냥이',d:'먹보. 밥도 빨리 먹고, 쓰다듬으면 금방 넘어와.',A:'#ffc67a',B:'#ee9540',C:'#fff1dd',eb:'#5f8a45',bow:'#4e9fbf',bl:'#2f6680',gain:1.8,eat:1.6},
 black:{k:2,n:'깜고',d:'새침해. 처음엔 고개를 돌리지만 계속 쓰다듬으면 풀려.',A:'#4b4357',B:'#4b4357',C:'#4b4357',line:'#1c151f',face:'#f3dfe0',ea:'#ffd75e',eb:'#f0b429',ear:'#e79aa6',blush:'#a9607a',bow:'#f0c04a',bl:'#a97c1e',bell:'#e9e4ee',gain:.6,shy:.5},
 alien:{k:3,n:'외계냥이',d:'선글라스를 절대 안 벗어. 늘 조금 떠 있어.',A:'#7dff2e',B:'#7dff2e',C:'#7dff2e',ear:'#c9ff9c',blush:'#4fe03c',pad:'#c9ff9c',words:1,bare:1},
 rainbow:{k:4,n:'무지개냥이',d:'무늬가 계속 흘러. 기쁘면 무지개가 떠.',A:'#fffaf5',B:'#fffaf5',C:'#fffaf5',eb:'#5a9fe0',ear:'#ffc9d6',bow:'#7cc4f2',bl:'#3f7fae'},
 bread:{k:5,n:'식빵냥이',d:'식빵에 얼굴이 박혔어. 옆으로 넘어지면 혼자 못 일어나.',bare:1,A:'#fff0cb',B:'#d9994f',C:'#fff0cb',eb:'#93602c',ear:'#ffcfa3',bow:'#d95f43',bl:'#8f3322'},
 sushi:{k:6,n:'초밥냥이',d:'밥에 얼굴이 박혔어. 연어를 이고 종종걸음쳐.',bare:1,A:'#fffdf8',B:'#fffdf8',C:'#fffdf8',eb:'#4d7d63',bow:'#5f9468',bl:'#33573b'},
 pudding:{k:7,n:'푸딩냥이',d:'푸딩에 박힌 샴고양이. 말이 많고 출렁거려.',bare:1,A:'#fff1d6',B:'#74472f',C:'#b98460',ea:'#2b2029',eb:'#58bdf7',ear:'#d79a86',blush:'#e0907c',pad:'#e8a898',words:2,gain:1.2}};
let W=CATS.gray,pop=0;
function setCat(c){S.cat=c;const v=W=CATS[c];FU.k.value=v.k;FU.A.value.set(v.A);FU.B.value.set(v.B);FU.C.value.set(v.C);const L=v.line||C.ink;toeM.color.set(L);faceM.color.set(v.face||C.ink);eyeA.color.set(v.ea||C.ink);bow.visible=collar.visible=!v.bare;belly.visible=CATS[c].k<5;pud.visible=c==='pudding';rice0.visible=c==='sushi';skull.userData.idm.uniforms.cz.value=FU.cz.value=c==='bread'?-.02:CATS[c].k>5?-.35:-9;eyeB.color.set(v.eb||'#7a5560');earM.color.set(v.ear||C.pink);blushM.color.set(v.blush||C.blush);bowM.color.set(v.bow||C.red);bowL.color.set(v.bl||'#8f3a44');bellM.color.set(v.bell||C.gold);padM.color.set(v.pad||C.pink);
 for(const k in ex)ex[k].visible=k===c;head.traverse(o=>{if(o.name==='eyeB')o.visible=c==='black';if(o.name==='eye')o.scale.x=c==='black'?1.12:1;if(o.name==='shine')o.visible=c!=='black'});const n=parseInt(L.slice(1),16);lm.uniforms.c.value.set((n>>16)/255,(n>>8&255)/255,(n&255)/255);
 setHat(S.hat);pop=1;love=0}

// 효과
const spr=(txt,col)=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.font='900 76px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.fillText(txt,48,50);const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));m.material.map.colorSpace=T.SRGBColorSpace;root.add(m);return m};
const zs=[0,1,2].map(()=>spr('z',C.ink)),stars=[0,1,2,3].map(()=>{const m=add(root,new T.CapsuleGeometry(.05,.2,6,12),starM,0);return m});
const tears=[-1,1].map(s=>{const m=add(head,lathe([[0,-.11],[.06,-.095],[.085,-.04],[.06,.03],[0,.13]],20),flat(C.tear),0);m.userData.s=s;return m});

// 자세 값. h: 머리 위치와 회전, b: 몸 크기, l: 앞다리 [앞뒤, 바깥, 높이, 앞으로], t: 꼬리 [시작각, 말림, 바닥에 눕힘]
const P={
 idle:{h:[0,1.95,.08,0,0,0],b:[1,1,1],l:[-.04,-.02,.87,.47],t:[.15,.17,0],e:0,f:0,w:0},
 sleep:{h:[.12,.98,.62,.12,.1,.1],b:[1.28,.66,1.35],l:[-1.45,.1,.3,.95],t:[.2,.17,1],e:.15,f:0,w:0},
 happy:{h:[0,2.02,.08,-.1,0,0],b:[.97,1.08,.97],l:[-.75,2.25,.92,.3],t:[.6,.12,0],e:-.12,f:0,w:0},
 eat:{h:[0,1.42,.5,.5,0,0],b:[1.02,.95,1.08],l:[0,.2,.84,.42],t:[.3,.15,0],e:.05,f:0,w:1},
 sad:{h:[0,1.68,.3,.3,0,0],b:[1.05,.9,1.05],l:[-.1,0,.85,.5],t:[.1,.13,1],e:1,f:0,w:0}};
// 쓰다듬기: love는 0~1, 문지른 만큼 차고 손을 떼면 천천히 내려간다
const hand={on:false,zone:'',x:0,y:0,spd:0},ray=new T.Raycaster();let love=0,peak=false,emit=0,purr=0,squint=0,Z={head:0,chin:0,belly:0};
const hs=new T.Shape();hs.moveTo(0,-.5);hs.bezierCurveTo(-.75,.02,-.5,.55,-.22,.5);hs.bezierCurveTo(-.08,.48,0,.36,0,.26);hs.bezierCurveTo(0,.36,.08,.48,.22,.5);hs.bezierCurveTo(.5,.55,.75,.02,0,-.5);const hg=new T.ShapeGeometry(hs,14);
const hearts=Array.from({length:14},()=>{const g=group(scene);const a=new T.Mesh(hg,flat(C.ink)),b=new T.Mesh(hg,flat('#f0697a')),c=new T.Mesh(ball(.09,.06,.01,12),flat('#ffd3d6'));a.scale.set(1.22,1.2,1);b.position.z=.01;c.position.set(-.22,.24,.03);c.rotation.z=.6;g.add(a,b,c);g.visible=false;g.userData={t:9};return g});
const word=(txt)=>{const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.font='800 60px Pretendard Variable,Pretendard,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.lineJoin='round';x.strokeStyle='#fff';x.strokeText(txt,128,48);x.fillStyle=C.ink;x.fillText(txt,128,48);const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));m.material.map.colorSpace=T.SRGBColorSpace;m.visible=false;m.userData={t:9};scene.add(m);return m};
const purrs=[word('골골'),word('고롱고롱')],beeps=[word('삐릿'),word('삐리리')],meows=[word('냐앙'),word('냥냥냥')];
function heart(x,y){const h=hearts.find(q=>q.userData.t>1.5);if(!h)return;h.userData={t:0,x,y,d:(Math.random()-.5)*.9,s:.24+Math.random()*.14};}
function touch(e){const b=view.getBoundingClientRect(),v=new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(v,cam);const h=ray.intersectObjects([skull,belly,...(S.cat==='bread'?[loaf]:[]),...(S.cat==='sushi'?[salmon,rice]:[]),...(S.cat==='pudding'?[jelly]:[]),...ears.map(o=>o.children[0]),...legs.map(o=>o.children[0]),...hind.map(o=>o.children[0])],false)[0];if(!h)return null;
 const isHead=h.object===skull||ears.some(o=>o.children[0]===h.object),l=head.worldToLocal(h.point.clone());return{zone:isHead?(l.y<-.42?'chin':'head'):'belly',x:l.x,y:l.y,w:h.point}}
// 식빵냥이: [높이, 앞뒤 기울기, 옆 기울기, 팔 각도, 팔 앞뒤, 납작함]
const TOAST={idle:[1.47,0,0,1.15,0,1],sleep:[1.31,-.14,.12,.75,0,.97],happy:[1.52,-.05,0,2.3,-.5,1.02],eat:[1.43,.17,0,.95,-.6,1],sad:[1.37,.14,0,.45,0,.95]};let toast=[...TOAST.idle];
const flatP=p=>[...p.h,...p.b,...p.l,...p.t,p.e,p.w];let cur=flatP(P.idle),yaw=0,pitch=0,vy=0,drag=null,look=[0,0],lt=[0,0],still=matchMedia('(prefers-reduced-motion:reduce)').matches,t0=performance.now(),pt=0,blink=2,twitch=4,tmp=0,wk=0,lift=0,arcS=0,slip=0,sv=0;
const show=(a,v)=>a.forEach(o=>o.visible=v);
function setPose(p){S.pose=p;love=0;peak=false;pt=0;}
let dn=0,dk=0;
function setHat(h){S.hat=h;for(const k in hats)hats[k].visible=k===h;}
function step(dt){
 const p=S.pose,g=flatP(P[p]),k=1-Math.exp(-dt*(p==='sleep'?4:9)),m=still?0:1;pt+=dt;const t=pt;cur=cur.map((v,i)=>v+(g[i]-v)*k);
 const[hx,hy,hz,rx,ry,rz,bx,by,bz,lx,lo,ly,lz,ta,tc,tf,ear,bw]=cur;
 const br=Math.sin(t*(p==='sleep'?1.5:2.4))*m,jt=t%.62/.62,fly=W.k===3&&p!=='sleep'&&p!=='eat'?1:0,jump=p==='happy'?Math.sin(jt*PI)*(W.k>4?.42:.55)*m:0,sq=p==='happy'?(jt<.12||jt>.9?-.07:.03)*m:0;
 FU.t.value+=dt*m;lift+=(fly*((p==='happy'?.08:.34)+Math.sin(performance.now()/650)*.07*m)-lift)*(1-Math.exp(-dt*5));pop=Math.max(0,pop-dt*2.6);cat.scale.setScalar(1-Math.sin(pop*PI)*.07*m);
 cat.position.y=.03+jump+lift;const sh=1-jump*.45-lift*.5;shadow.scale.set((1.05+(bz-1)*.6)*sh,(1.05+(bz-1)*1.6+bw*.3)*sh,1);shadow.position.z=(bz-1)*.8+bw*.35;
 body.scale.set(bx*(1-sq-br*.006),by*(1+sq+br*(p==='sleep'?.035:.014)),bz);
 const chew=p==='eat'?Math.max(0,Math.sin(t*9*(W.eat||1)))*m:0,dip=p==='eat'?Math.sin(t*2.2*(W.eat||1))*.09*m:0;

 hand.spd*=Math.exp(-dt*5);const rub=hand.on?Math.min(1,hand.spd/2.2):0;love=Math.min(1,Math.max(0,love+dt*(rub>.08?(.28+rub*.45)*(W.gain||1):hand.on?-.05:-.3)));
 for(const z in Z)Z[z]+=((hand.on&&hand.zone===z?1:0)-Z[z])*(1-Math.exp(-dt*7));squint+=((love>(W.shy||.12)?1:0)-squint)*(1-Math.exp(-dt*12));
 if(rub>.15&&love>(W.shy||.25)){emit+=dt*(2+rub*5)*love;if(emit>1){emit=0;hand.zone==='head'?heart(hand.wx+(Math.random()-.5)*.8,Math.max(2.9,hand.wy+.3)):heart((Math.random()<.5?-1:1)*(1.25+Math.random()*.25),1.5+Math.random()*.6)}}
 if(love>.97&&!peak){peak=true;for(let i=0;i<7;i++)setTimeout(()=>heart((i-3)*.42,3+Math.random()*.3),i*60);on.love?.()}if(love<.4)peak=false;
 purr-=dt;const chat=W.words===2&&p==='idle'&&love<.1;if((love>.55||chat)&&purr<0){purr=chat?3.2:1.3;const w=(W.words===2?meows:W.words?beeps:purrs).find(q=>q.userData.t>1.6);if(w)w.userData={t:0,x:(Math.random()<.5?-1:1)*1.35,y:2.1+Math.random()*.6}}
 hearts.forEach(h=>{const u=h.userData;u.t+=dt;h.visible=u.t<1.5;if(!h.visible)return;const q=u.t/1.5;h.position.set(u.x+u.d*q+Math.sin(u.t*5)*.06,u.y+q*1.3,1.5);h.scale.setScalar(u.s*Math.min(1,q*7)*(q>.75?(1-q)*4:1));h.rotation.set(0,0,Math.sin(u.t*4)*.2);h.quaternion.premultiply(cam.quaternion)});
 [...purrs,...beeps,...meows].forEach(w=>{const u=w.userData;u.t+=dt;w.visible=u.t<1.6;if(!w.visible)return;const q=u.t/1.6;w.position.set(u.x,u.y+q*.4,1.4);w.scale.set(.95,.36,1);w.material.opacity=Math.min(1,q*6)*Math.min(1,(1-q)*3)});
 const vib=Math.sin(t*75)*.007*love*m,tick=Z.belly*Math.min(1,love*2.2)*(p==='idle'||p==='sad'?1:.3);
 for(const i of[0,1])look[i]+=((p==='sleep'||p==='eat'||squint>.5?0:lt[i])-look[i])*(1-Math.exp(-dt*6));
 head.position.set(hx+vib+Z.head*hand.x*.07+Math.sin(t*13)*.03*tick*m,hy+br*.02+(by-1)*.0-dip*.6+sq*1.4-Z.head*.07+Z.chin*.05,hz-Z.chin*.05);head.scale.set(1+Z.head*.015*(1+Math.sin(t*6)*.5),1-Z.head*.03*(1+Math.sin(t*6)*.4),1);
 const away=W.shy&&love<W.shy?Math.max(Z.head,Z.chin,Z.belly)*(1-love/W.shy*.6):0;
 head.rotation.set(rx+dip-away*.12+Z.head*.1-Z.chin*(p==='idle'?.32:.12)-look[1]*.3+(p==='sad'?Math.sin(t*1.3)*.03*m:0),ry+look[0]*.5*(1-away)-(hand.x<0?-1:1)*away*.55+(p==='sad'?Math.sin(t*.9)*.08*m:0),rz-Z.head*hand.x*.2+Z.chin*hand.x*.12+Math.sin(t*9)*.07*tick*m+(p==='idle'?Math.sin(t*.8)*.035*m:p==='happy'?Math.sin(t*5)*.07*m:0));
 twitch-=dt;if(twitch<-.35)twitch=(p==='sleep'?7:2.5)+Math.random()*4;const tw=twitch<0?Math.sin(-twitch/.35*PI*3)*.16*m:0;
 for(const e of ears){const s=e.userData.s;const near=Math.max(0,1-Math.abs(hand.x-s*.6)*1.1)*Z.head,fl=ear+near*.55+Z.head*.18+squint*.1;e.rotation.set(fl*.35,0,-s*(.3+fl*.95)+(s>0?tw:0)-jump*s*.12);e.position.y=.52-ear*.1}
 legs.forEach(l=>{const s=l.userData.s;l.position.set(s*(.245+(bx-1)*.3),ly+tick*.04,lz-tick*.12);l.rotation.set(lx-tick*.7,0,s*(lo+tick*(1.75+Math.sin(t*14+s*1.4)*.2*m)+(p==='happy'?Math.sin(t*10+s)*.14*m:0)),'ZXY')});
 // 꼬리: 한 마디씩 방향을 틀어 이어 붙인다
 let x=(-.18-.24*tf)*bx,y=.3*by,z=-.5*bz;if(W.k===6){z-=.32;y=.17}if(W.k===5){x=cat.position.x-.35;y=.62;z=-.2}const wag=(p==='happy'?.32:p==='sleep'?.02:p==='sad'?.02:.1)*m,ws=p==='happy'?11:2.2;
 tpos.forEach((o,i)=>{const a=ta+tc*i+Math.sin(t*ws*(1+0*love)-i*.32)*(wag+love*.12*m)*(.4+i/N),f=tf;const dx=-Math.cos(a),dy=Math.sin(a)*(1-f),dz=Math.sin(a)*f-(1-f)*Math.max(0,.9-i*.13);const n=Math.hypot(dx,dy,dz)||1;x+=dx/n*.105;y+=dy/n*.105;z+=dz/n*.105;y=Math.max(.17,y);if(f>.3)y+=(.18-y)*.25*f;o.set(x,y,z)});tailMesh(tf);
 const top=jump*.5;sv+=((top-slip)*90-sv*9)*dt;slip+=sv*dt;wasabi.position.y=Math.max(0,slip)*.7;wasabi.rotation.z=Math.sin(t*2.6)*.05*m+Math.sin(t*6)*slip*.2;wasabi.scale.y=1+Math.min(.25,Math.max(-.2,sv*.02));wasabi.visible=!S.hat;butter.visible=!S.hat;
 arcS+=((p==='happy'||love>.8?1:0)-arcS)*(1-Math.exp(-dt*6));ex.pudding.visible=W.k===7&&!S.hat;ex.rainbow.scale.set(Math.max(.01,arcS),Math.max(.01,arcS),1);if(W.k===4)starM.color.setHSL((t*.5)%1,.75,.62);else starM.color.set('#cf5a2a');
 // 몸 구조가 다른 두 고양이
 hind.forEach((o,i)=>{const s=i?1:-1;o.position.set(s*.54,.17,.2);o.scale.setScalar(1);o.rotation.set(0,s*.28,0)});ears.forEach(e=>e.position.z=0);
 cat.position.x=0;cat.rotation.y=W.yaw||0;bowl.position.z=1.2;for(const q in hats){hats[q].scale.setScalar(1);hats[q].position.set(0,...HP[q])}
 // 음식냥이: 음식 몸통에 얼굴이 박히고 두 발로 걷는다. dy 얼굴 높이, ax/az 팔 위치, f 걸음 빠르기, sw 좌우 흔들림
 const FD={5:{dy:0,ax:1.12,az:.05,fz:.12,f:7.5,sw:.065,x:.24},6:{dy:-.3,ax:1.28,az:-.12,fz:.16,f:13,sw:.028,x:.26},7:{dy:-.17,ax:1.32,az:-.25,fz:.2,f:6.2,sw:.05,x:.26}}[W.k];
 if(FD){toast=toast.map((v,i)=>v+(TOAST[p][i]-v)*(1-Math.exp(-dt*8)));wk+=((p==='idle'&&love<.12&&!hand.on?1:0)-wk)*(1-Math.exp(-dt*5));const ph=t*FD.f,up=Math.min(1,tick),w=wk*m,hy0=toast[0]+FD.dy;
  const jig=W.k===7?(Math.sin(ph*2)*.045*w+Math.sin(t*3)*.012*m+Math.max(-.16,Math.min(.16,sv*.03))+Math.sin(t*14)*.03*Math.min(1,love*1.5)*m-(p==='sleep'?.13:0)):0;
  cat.position.x=Math.sin(t*.75)*FD.x*w;cat.rotation.y=Math.cos(t*.75)*.5*w;body.scale.setScalar(1);
  head.position.set(vib+Z.head*hand.x*.05+(W.k===6?Math.sin(t*46)*.007*w:0),hy0+Math.abs(Math.sin(ph))*.035*w+br*.012+dip*.2-(p==='sleep'&&W.k===7?.12:0),0);head.rotation.set(toast[1]+dip*.4-look[1]*.12+Z.head*.05-Z.chin*.08,look[0]*.25*(1-wk),toast[2]+Math.sin(ph)*FD.sw*w-Z.head*hand.x*.1+Math.sin(t*9)*.06*up*m+(p==='happy'?Math.sin(t*5)*.06*m:0));head.scale.set(.74,.74*toast[5]*(1+br*.012),.74);
  ex.bread.scale.setScalar(1.42);ex.bread.position.set(0,-.36,.44);ears.forEach(e=>e.position.z=.47);rice0.position.set(0,.0,0);pud.scale.set(FS*(1+jig*.8),FS*(1-jig),FS*(1+jig*.8));pud.rotation.z=W.k===7?Math.sin(ph-.9)*.04*w:0;ex.pudding.position.y=-1.35+3.02*(1-jig);ex.pudding.position.x=-pud.rotation.z*2.6;
  legs.forEach(l=>{const s=l.userData.s,sw=Math.sin(ph+(s>0?PI:0))*.35*w;l.scale.setScalar(.62);l.position.set(s*FD.ax,toast[0]-.42+FD.dy*.6,FD.az);l.rotation.set(toast[4]*(1-up)-.5*up+sw,0,s*(toast[3]*(1-up)+2.1*up+(p==='happy'||up>.1?Math.sin(t*12+s)*.16*m:0)),'ZXY')});
  hind.forEach((o,i)=>{const s=i?1:-1,q=Math.max(0,Math.sin(ph+(i?PI:0)))*w;o.position.set(s*.52,.15+q*(W.k===6?.08:.13),FD.fz+(p==='sleep'?.2:0));o.rotation.set(-q*.5-(p==='sleep'?.5:0),s*.18,0);o.scale.set(.95,.95,.85)});
  const top=W.k===5?[1.72,.12]:W.k===6?[1.93,-.54]:[1.56,-.8];for(const q in hats){hats[q].scale.setScalar(1.3);hats[q].position.set(0,top[0]+(q==='sprout'?.08:q==='cap'?-.06:0),top[1])}}
 tail.visible=!FD;if(!FD){body.position.y=0;legs.forEach(l=>l.scale.setScalar(1))}
 // 표정
 blink-=dt;if(blink<-.13)blink=1.8+Math.random()*3.5;{const up=(p==='happy'&&pt>.12||tick>.5);show(pads,up);show(ftoes,!up)}const E=p==='sleep'||p==='eat'?'shut':squint>.5||p==='happy'?'joy':p==='happy'?'joy':p==='sleep'||p==='eat'?'shut':p==='sad'?'sad':'open';for(const q in face)show(face[q],q===E&&W.k!==3);face.open.forEach(o=>o.scale.y=blink<0?.12:1);
 const o=p==='happy'?1:tick>.35?.8:p==='eat'?.25+chew*.6:0;mouth.visible=o>0;mouth.scale.set(p==='eat'?.8:1,o||1,1);const sm=p!=='sad'||squint>.5;show(smile,o>0||sm);frown.visible=!o&&!sm;nose.visible=true;
 bowl.visible=bw>.03;bowl.scale.setScalar(Math.max(.01,bw));
 zs.forEach((s,i)=>{const u=((t*.35+i/3)%1);s.visible=p==='sleep'&&t>.6;s.position.set(1.15+u*.7+Math.sin(u*7)*.08,1.75+u*1.5,.6);s.scale.setScalar(.3+u*.35);s.material.opacity=Math.sin(u*PI)});
 stars.forEach((s,i)=>{s.visible=p==='happy';const a=(i-1.5)*.42,r=1.62+Math.sin(jt*PI)*.2;s.position.set(Math.sin(a)*r,2.1+jump+lift+(W.k>4?.25:0)+Math.cos(a)*r*.95,0);s.rotation.z=-a;if(S.hat&&Math.abs(i-1.5)<1)s.visible=false});
 tears.forEach(q=>{const s=q.userData.s,u=(t*.55+(s>0?.5:0))%1;q.visible=p==='sad'&&t>.4&&squint<.5;const yy=-.2-u*.5,xx=s*(.5+u*.06);q.position.set(xx,yy,Math.sqrt(Math.max(0,1-(xx/1.2)**2-(yy/.94)**2))+.05);q.scale.setScalar(Math.min(1,u*5)*(1-Math.max(0,u-.85)*6))});
 // 춤: 좌우로 들썩이며 팔을 흔들고, 중간에 한 바퀴 돈다
 dn+=((S.dance?1:0)-dn)*(1-Math.exp(-dt*9));cat.rotation.z=0;if(dn>.01){dk+=dt;const a=dk*7.2,sw=Math.sin(a),d=dn*m,u=Math.min(1,Math.max(0,(dk%3.4-1.5)/.7)),hop=Math.abs(Math.cos(a));
  cat.position.x=cat.position.x*(1-d)+sw*.34*d;cat.position.y+=(hop*.3-jump*.75)*d;cat.rotation.z=-sw*.24*d;cat.rotation.y+=(Math.sin(a/2)*.35+u*u*(3-2*u)*2*PI)*d;head.rotation.z+=sw*.1*d;legs.forEach(l=>l.rotation.z+=sw*.55*d);shadow.position.x=sw*.34*d}else{dk=0;shadow.position.x=0}
 if(!drag){yaw+=vy*dt;vy*=Math.exp(-dt*3);if(Math.abs(vy)<.05)yaw-=Math.atan2(Math.sin(yaw),Math.cos(yaw))*(1-Math.exp(-dt*.8));pitch*=Math.exp(-dt*1.5)}
 root.rotation.set(pitch,yaw,0);
}
const rt=new T.WebGLRenderTarget(4,4,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false});
const TAP=[];for(const[k,n]of[[1,14],[.62,8]])for(let i=0;i<n;i++){const a=(i+(k<1?.5:0))/n*2*PI;TAP.push(`T(${(Math.cos(a)*k).toFixed(4)},${(Math.sin(a)*k).toFixed(4)})`)}
const lm=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{t:{value:rt.texture},px:{value:new T.Vector2()},w:{value:new T.Vector2()},c:{value:new T.Vector3(69/255,47/255,57/255)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 px,w;uniform vec3 c;
void main(){vec2 o=texture2D(t,u).rg,s;float a=0.,b=0.;
#define E(p) (step(.002,abs(p.r-o.r))*step(.002,abs(p.g-o.r))*step(.002,abs(o.g-p.r)))
#define T(i,j) s=texture2D(t,u+vec2(i,j)*w.x*px).rg;a+=step(.002,abs(s.r-o.r))*step(min(s.r,o.r),.001);s=texture2D(t,u+vec2(i,j)*w.y*px).rg;b+=step(.001,min(s.r,o.r))*E(s);
${TAP.join(';')};
float l=max(smoothstep(.06,.3,a/22.),smoothstep(.06,.3,b/22.));if(l<.01)discard;gl_FragColor=vec4(c,l);}`});
const ls=new T.Scene(),lq=new T.Mesh(new T.PlaneGeometry(2,2),lm);lq.frustumCulled=false;ls.add(lq);
for(const o of[...zs,...stars,...hearts,...purrs,...beeps,...meows,...tears])o.traverse(q=>q.layers.set(1));R.autoClear=false;
function render(){for(const m of lined){m.userData.m=m.material;m.material=m.userData.idm}cam.layers.set(2);R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(scene,cam);R.setRenderTarget(null);for(const m of lined)m.material=m.userData.m;
 R.clear();cam.layers.set(0);R.render(scene,cam);R.render(ls,cam);cam.layers.set(1);R.render(scene,cam);cam.layers.set(0)}
let fitH=2.85,fitY=1.62;function size(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,h);const v=R.getDrawingBufferSize(new T.Vector2());rt.setSize(v.x,v.y);lm.uniforms.px.value.set(1/v.x,1/v.y);const q=v.y*2.5/fitH;lm.uniforms.w.value.set(Math.max(1.6,q*.0062),Math.max(1.3,q*.0043));cam.aspect=w/h;const d=fitH/Math.tan(cam.fov*PI/360)+.9;cam.position.set(0,fitY+.27+d*.12,d);cam.lookAt(0,fitY,0);cam.updateProjectionMatrix()}
const ro=new ResizeObserver(size);ro.observe(view);size();
function loop(n){requestAnimationFrame(loop);const dt=Math.min(.05,(n-t0)/1000);t0=n;if(!view.clientWidth||on.pause?.())return;step(dt);render()}
const at=e=>{const b=view.getBoundingClientRect();return[(e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2]};
const grip=(e,h)=>{hand.zone=h.zone;hand.x=h.x;hand.y=h.y;hand.wx=h.w.x;hand.wy=h.w.y};
view.addEventListener('pointerdown',e=>{const h=touch(e);drag={x:e.clientX,y:e.clientY,m:0,pet:!!h};if(h){hand.on=true;hand.spd=0;grip(e,h)}view.setPointerCapture(e.pointerId)});
view.addEventListener('pointermove',e=>{lt=at(e);if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,d=Math.hypot(dx,dy);drag.m+=d;drag.x=e.clientX;drag.y=e.clientY;
 if(drag.pet){const h=touch(e);hand.on=!!h;if(h){grip(e,h);hand.spd=Math.min(6,hand.spd+d*.035)}}
 else if(drag.m>6){yaw+=dx*.011;pitch=Math.max(-.25,Math.min(.6,pitch+dy*.006));vy=dx*.35}});
const up=e=>{if(!drag)return;const tap=drag.m<=6&&e.type==='pointerup'&&drag.pet;hand.on=false;drag=null;if(tap){if(S.pose==='sleep')twitch=0;on.tap?.()}setTimeout(()=>{if(!drag)lt=[0,0]},2500)};
view.addEventListener('pointerup',up);view.addEventListener('pointercancel',up);view.addEventListener('pointerleave',()=>{if(!drag)lt=[0,0]});
view.addEventListener('touchstart',e=>{if(e.touches.length===1&&touch(e.touches[0]))e.preventDefault()},{passive:false});
const api={fit(h,y){fitH=h;fitY=y;size()},shot(){render();return R.domElement.toDataURL()},only(h){shadow.visible=false;if(h)for(const o of[...cat.children,...head.children])if(o!==head&&o!==hats[h])o.scale.setScalar(0)},frame:render,start(){requestAnimationFrame(loop)},setCat,setPose,setHat,dance(v){S.dance=v},run:(s)=>{for(let i=0;i<s*60;i++)step(1/60)},yaw:(v,q)=>{yaw=v;if(q)pitch=q},pet:(z,x,y)=>{for(let i=0;i<150;i++){Object.assign(hand,{on:true,zone:z,x:x+Math.sin(i*.2)*.2,y,wx:x,wy:z==='head'?2.8:z==='chin'?1.4:.9,spd:2});step(1/60)}},open:()=>{blink=9},wide:()=>{const m={bread:[loaf],sushi:[salmon,rice],pudding:[jelly]}[S.cat],v=new T.Vector3();scene.updateMatrixWorld();return m.map(o=>{let a=9,b=-9;const q=o.geometry.attributes.position;for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).applyMatrix4(o.matrixWorld).project(cam);a=Math.min(a,v.x);b=Math.max(b,v.x)}return +(b-a).toFixed(3)})},get:()=>({love,pose:S.pose,zone:hand.zone})};
setCat('gray');setHat('');return api;
};
window.dispatchEvent(new Event('cat3d'));
