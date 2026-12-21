import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {computeBoundsTree,acceleratedRaycast} from 'three-mesh-bvh';
THREE.BufferGeometry.prototype.computeBoundsTree=computeBoundsTree;THREE.Mesh.prototype.raycast=acceleratedRaycast;

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const A=window.ANAT, PARTS=window.PARTS; // PARTS[i]=[label,group,kind,color,key,sys]
const CATN={bone:"Bone",muscle:"Muscle",artery:"Artery",vein:"Vein",nerve:"Nerve",organ:"Organ",gland:"Gland",skin:"Organ",brain:"Brain",ligament:"Ligament",tooth:"Tooth",disk:"Disc",cartilage:"Cartilage"};
const LAYERS=[["bone","Skeleton","#efe6d2"],["muscle","Muscles","#c54c43"],["vessel","Arteries & veins","#c93c2d"],["nerve","Nerves","#f6c44f"],["organ","Organs & glands","#e8a0a8"],["skin","Skin","#e0ac8c"]];
const state={tab:"anatomy",sex:"m",sel:null,isolate:true,sys:null,ghost:true,custom:null,customLabel:"",spin:false,ch:null,look:"real",tone:(()=>{try{return localStorage.getItem("anat-tone")||"medium"}catch(e){return "medium"}})(),
 layers:{bone:{on:true,op:1},muscle:{on:true,op:1},vessel:{on:true,op:1},nerve:{on:true,op:1},organ:{on:true,op:1},skin:{on:true,op:1}}};
try{const s=JSON.parse(localStorage.getItem("anat-prefs")||"null");if(s&&s.sex)state.sex=s.sex;}catch(e){}

/* ---------- part helpers ---------- */
const P=i=>PARTS[i];
const sideOf=l=>/\bleft\b/i.test(l)?"Left":/\bright\b/i.test(l)?"Right":"";
const groupName=g=>g.replace(/_(l|r)$/,"").replace(/_/g," ")+(g.endsWith("_l")?" (left)":g.endsWith("_r")?" (right)":"");
function partSys(i){const p=P(i);const s=new Set((p[5]||"").split(",").filter(Boolean));if(p[4]&&A[p[4]])A[p[4]].sys.forEach(x=>s.add(x));return s;}
const partTitle=i=>P(i)[0];

/* ---------- three.js setup ---------- */
const canvas=$("#viewer"),wrap=$("#viewerWrap");
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;}catch(e){wrap.insertAdjacentHTML("beforeend",'<p class="nogl">3D needs WebGL, which is turned off in this browser. The Systems, Enzyme lab and Terminology tabs still work.</p>');}
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x0e0f14,4.5,10);
const camera=new THREE.PerspectiveCamera(36,1,.01,50);camera.position.set(0,1.0,3.0);
const controls=renderer?new OrbitControls(camera,canvas):null;
if(controls){controls.target.set(0,.92,0);controls.enableDamping=true;controls.dampingFactor=.08;controls.minDistance=.12;controls.maxDistance=6;controls.rotateSpeed=.8;controls.autoRotateSpeed=1.2;controls.update();}
scene.add(new THREE.HemisphereLight(0xf2f0ff,0x1c1d26,1.1));
const keyL=new THREE.DirectionalLight(0xffffff,1.7);keyL.position.set(1.4,2.6,2.4);scene.add(keyL);
const fillL=new THREE.DirectionalLight(0xd2dcff,.6);fillL.position.set(-2,1.2,1);scene.add(fillL);
const rimL=new THREE.DirectionalLight(0xb3c8ff,1.0);rimL.position.set(0,1.5,-3);scene.add(rimL);
const pad=new THREE.Group();scene.add(pad);
{const r=new THREE.Mesh(new THREE.RingGeometry(.56,.565,96),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.08,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;pad.add(r);}
const disc=new THREE.Mesh(new THREE.CircleGeometry(.62,64),new THREE.MeshBasicMaterial({color:0x3b82f6,transparent:true,opacity:.06}));disc.rotation.x=-Math.PI/2;disc.position.y=-.003;pad.add(disc);
if(renderer){const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=.55;}
{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");const gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,"rgba(0,0,0,.55)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,128,128);
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(.75,.45),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(0,.001,.02);scene.add(sh);}
const tick=new THREE.Object3D();


/* ---------- models ---------- */
const BODY={m:null,f:null};let NERVES=null,EYES=null;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const loadBox=$("#loadBox");
new MutationObserver(()=>{$("#info").scrollTop=0;}).observe($("#info"),{childList:true});
function showLoad(t,p){if(!loadBox)return;loadBox.style.display=t?"flex":"none";if(t)loadBox.querySelector("span").textContent=t+(p!=null?` ${Math.round(p)}%`:"");}
const MATP={bone:{roughness:.72,clearcoat:.05,clearcoatRoughness:.6},muscle:{roughness:.5,clearcoat:.35,clearcoatRoughness:.35,sheen:.25,sheenRoughness:.6,sheenColor:new THREE.Color(0xffb0a0)},
 vessel:{roughness:.38,clearcoat:.55,clearcoatRoughness:.25},nerve:{roughness:.42,clearcoat:.3,clearcoatRoughness:.4},organ:{roughness:.42,clearcoat:.6,clearcoatRoughness:.22},
 skin:{roughness:.6,clearcoat:.06,clearcoatRoughness:.5,sheen:.45,sheenRoughness:.5,sheenColor:new THREE.Color(0xff9e80)}};
const SKINCOL=0xc98a68;
function mkMaterial(layer){const m=new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:0,transparent:true,opacity:1,side:layer==="skin"?THREE.FrontSide:THREE.DoubleSide,...(MATP[layer]||MATP.organ)});
 if(layer==="skin"){m.vertexColors=false;m.color.set(SKINCOL);}return m;}
const COLFIX={bone:"#eadfc8",tooth:"#f4f1e8",disk:"#9ec7d8",cartilage:"#b9dbe6",ligament:"#e6dcc4"};
function prepUnit(mesh,layer,body,keepColor){const g=mesh.geometry;if(!g.getAttribute("normal"))g.computeVertexNormals();else g.computeVertexNormals();
 const pa=g.getAttribute("_part");const n=g.getAttribute("position").count;const col=new Float32Array(n*3);const c=new THREE.Color();
 for(let v=0;v<n;v++){const p=P(pa.getX(v));c.set(COLFIX[p[2]]||p[3]);col[v*3]=c.r;col[v*3+1]=c.g;col[v*3+2]=c.b;}
 if(/^eye_[lr]__/.test(mesh.name||"")){const pos=g.getAttribute("position");g.computeBoundingBox();const ctr=g.boundingBox.getCenter(new THREE.Vector3());const sz=g.boundingBox.getSize(new THREE.Vector3());const r=Math.max(sz.x,sz.y)/2;const v3=new THREE.Vector3();
  for(let v=0;v<n;v++){v3.fromBufferAttribute(pos,v).sub(ctr);const L=v3.length()||1;const cz=v3.z/L;if(v3.z<r*.55)continue;
   if(cz>.975){col[v*3]=.03;col[v*3+1]=.03;col[v*3+2]=.035;}else if(cz>.905){const t=(cz-.905)/.07;col[v*3]=.32+.1*t;col[v*3+1]=.2+.05*t;col[v*3+2]=.1;}else if(cz>.88){col[v*3]=.15;col[v*3+1]=.1;col[v*3+2]=.07;}}}
 if(!keepColor)g.setAttribute("color",new THREE.BufferAttribute(col,3));
 const idx=g.index.array;const triPart=new Uint16Array(idx.length/3);for(let t=0;t<triPart.length;t++)triPart[t]=pa.getX(idx[t*3]);
 mesh.material=mkMaterial(layer);mesh.userData={layer,triPart,parts:new Set(triPart),overlays:new Map(),body};mesh.renderOrder=layer==="skin"?5:1;
 return mesh;}
function regPart(label,key,kind,sysg,color){let i=PARTS.findIndex(p=>p[0]===label&&p[4]===key);if(i<0){PARTS.push([label,key,kind,color,key,sysg]);i=PARTS.length-1;}return i;}
const TEXL=new THREE.TextureLoader();const TEXC={};
function tex(name){if(!TEXC[name]){const t=TEXL.load("models/tex/"+name);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;TEXC[name]=t;}return TEXC[name];}
function skinTexName(body){return body.skinTex[state.tone]||body.skinTex.medium;}
async function addHead(body,sex){const d=await (await fetch("models/skin_"+sex+".json")).json();body.skinTex=d.skinTex;
 const geo=o=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(o.v,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(o.uv,2));g.setIndex(o.f);return g;};
 const part=(g,pid)=>g.setAttribute("_part",new THREE.BufferAttribute(new Uint16Array(g.getAttribute("position").count).fill(pid),1));
 const g=geo(d.skin);part(g,regPart("Skin","skin","skin","integumentary","#e8b89a"));
 const m=new THREE.Mesh(g);m.name="skin";prepUnit(m,"skin",body,true);m.material.map=tex(skinTexName(body));m.material.color.set(0xffffff);m.userData.textured=true;body.root.add(m);body.units.push(m);
 if(d.genitals){const G=d.genitals,gg=geo(G);const pp=regPart("Penis","penis","organ","reproductive","#d9a48c"),ps=regPart("Scrotum","testes","organ","reproductive","#d9a48c");
  gg.setAttribute("_part",new THREE.BufferAttribute(Uint16Array.from(G.pen,x=>x?pp:ps),1));gg.computeVertexNormals();
  const gm=new THREE.Mesh(gg);gm.name="skin_genitals";prepUnit(gm,"skin",body,true);gm.material.map=tex(skinTexName(body));gm.material.color.set(0xffffff);gm.userData.textured=true;body.root.add(gm);body.units.push(gm);}
 if(d.eyeballs){const E=d.eyeballs,pid=regPart("Eyes","eyes","organ","nervous","#ffffff");
  for(const c of E.c){const g=new THREE.SphereGeometry(E.r,40,28);const pos=g.getAttribute("position"),uv=g.getAttribute("uv");
   const cu=.703,cv=1-.285,R=.3;
   for(let i=0;i<pos.count;i++){const x=pos.getX(i)/E.r,y=pos.getY(i)/E.r,z=pos.getZ(i)/E.r;const k=z>0?1:Math.max(.35,1+z*0.2);uv.setXY(i,cu+x*R*k*(z>0?1:.98),cv+y*R*k);}
   g.translate(c[0],c[1],c[2]-E.r*.15);part(g,pid);const mm=new THREE.Mesh(g);mm.name="mh_eyes";prepUnit(mm,"skin",body,true);
   mm.material=new THREE.MeshPhysicalMaterial({map:tex(E.tex),roughness:.15,clearcoat:1,clearcoatRoughness:.03,transparent:true});mm.userData.eyes=true;mm.renderOrder=4;body.root.add(mm);body.units.push(mm);}}
 for(const p of d.proxies){const g=geo(p);let mm;
  if(p.kind==="eyes"){part(g,regPart("Eyes","eyes","organ","nervous","#ffffff"));mm=new THREE.Mesh(g);mm.name="mh_eyes";prepUnit(mm,"skin",body,true);
   mm.material=new THREE.MeshPhysicalMaterial({map:tex(p.tex),roughness:.2,clearcoat:1,clearcoatRoughness:.05,transparent:true});mm.userData.eyes=true;mm.renderOrder=6;}
  else{part(g,regPart("Skin","skin","skin","integumentary","#e8b89a"));mm=new THREE.Mesh(g);mm.name=p.kind;prepUnit(mm,"skin",body,true);
   mm.material=new THREE.MeshStandardMaterial({map:tex(p.tex),alphaTest:p.kind==="hair"?.45:.3,side:THREE.DoubleSide,roughness:p.kind==="hair"?.55:.8,metalness:0});
   mm.userData.deco=true;mm.renderOrder=p.kind==="hair"?8:7;}
  mm.geometry.computeVertexNormals();body.root.add(mm);body.units.push(mm);}}
function setTone(t){state.tone=t;try{localStorage.setItem("anat-tone",t);}catch(e){}for(const b of Object.values(BODY))if(b&&b.skinTex)for(const u of b.units)if(u.userData.textured){u.material.map=tex(skinTexName(b));u.material.needsUpdate=true;}}
async function addNerves(body,sex){if(!NERVES)NERVES=await (await fetch("models/nerves.json")).json();
 const d=NERVES[sex];
 const addMesh=(geo,pid,layer)=>{const n=geo.getAttribute("position").count;geo.setAttribute("_part",new THREE.BufferAttribute(new Uint16Array(n).fill(pid),1));
  const m=new THREE.Mesh(geo);prepUnit(m,layer,body);body.root.add(m);body.units.push(m);};
 const lc=s=>s.charAt(0).toLowerCase()+s.slice(1);
 for(const nv of d.nerves){const x=nv.pts[nv.pts.length-1][0];const side=x>0.006?"Left ":x<-0.006?"Right ":"";const nm=(A[nv.key]?A[nv.key].n:nv.key).replace(/\s*\(.*\)/,"");
  const pid=regPart(side?side+lc(nm):nm,nv.key,"nerve","nervous","#f6c44f");
  addMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nv.pts.map(p=>new THREE.Vector3(...p))),48,nv.r,8,false),pid,"nerve");}
 try{await addHead(body,sex);}catch(err){console.warn(err);}
 for(const b of d.blobs){const side=b.p[0]>0.004?"Left ":b.p[0]<-0.004?"Right ":"";const nm=A[b.key].n;
  const label=b.key==="thyroid"?(side?side+"lobe of thyroid gland":"Isthmus of thyroid gland"):(side?side+lc(nm):nm);
  const pid=regPart(label,b.key,b.key==="lymph_nodes"?"organ":"gland",b.key==="lymph_nodes"?"lymphatic":"endocrine",b.key==="lymph_nodes"?"#7dffb6":b.key==="thyroid"?"#b07be0":"#d6a6ff");
  const g=new THREE.SphereGeometry(1,20,14);g.scale(...b.s);g.translate(...b.p);addMesh(g,pid,"organ");}}
function loadBody(sex){if(BODY[sex])return BODY[sex].ready;
 const body={root:new THREE.Group(),units:[],sex};BODY[sex]=body;scene.add(body.root);body.root.visible=false;
 const nm=sex==="m"?"male":"female";
 body.ready=new Promise((res,rej)=>{showLoad(`Loading ${nm} body…`,0);
  const onGltf=async gltf=>{
   const ms=[];gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(o.isMesh)ms.push(o);});
   for(const m of ms){const layer=(m.userData&&m.userData.layer)||(m.parent&&m.parent.userData&&m.parent.userData.layer)||"organ";
    const pa=m.geometry.getAttribute('position');if(!(pa.array instanceof Float32Array)||pa.normalized){const f=new Float32Array(pa.count*3);for(let i=0;i<pa.count;i++){f[i*3]=pa.getX(i);f[i*3+1]=pa.getY(i);f[i*3+2]=pa.getZ(i);}m.geometry.setAttribute('position',new THREE.BufferAttribute(f,3));}
    m.geometry.deleteAttribute('normal');m.geometry.applyMatrix4(m.matrixWorld);m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);m.updateMatrix();
    prepUnit(m,layer,body);body.root.add(m);body.units.push(m);}
   await addNerves(body,sex);
   showLoad("Building click map…",null);await new Promise(r=>setTimeout(r,30));
   for(const u of body.units){u.geometry.computeBoundsTree();const pa=u.geometry.getAttribute('_part'),idx=u.geometry.index.array,tp=u.userData.triPart;for(let t=0;t<tp.length;t++)tp[t]=pa.getX(idx[t*3]);}
   showLoad(null);body.loaded=true;res(body);};
  const fail=e=>{showLoad(null);wrap.insertAdjacentHTML("beforeend",'<p class="nogl">The 3D model could not load. Check your connection and reload.</p>');rej(e);};
  const x=new XMLHttpRequest();x.open("GET",`models/${nm}.js`);
  x.onprogress=ev=>showLoad(`Loading ${nm} body…`,ev.total?ev.loaded/ev.total*100:null);
  x.onerror=fail;
  x.onload=()=>{try{if(x.status>=400)throw new Error("HTTP "+x.status);const t=x.responseText;const a=t.indexOf('="')+2,b=t.lastIndexOf('"');const bin=atob(t.slice(a,b));const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
   loader.parse(u8.buffer,"",onGltf,fail);}catch(e){fail(e);}};
  x.send();});
 return body.ready;}
const cur=()=>BODY[state.sex];

/* ---------- overlays: highlight a subset of parts inside a unit ---------- */
function overlayFor(u,set,tag,matFn){const ud=u.userData;if(ud.overlays.has(tag))return ud.overlays.get(tag);
 const idx=u.geometry.index.array,tp=ud.triPart;const out=[];for(let t=0;t<tp.length;t++)if(set.has(tp[t]))out.push(idx[t*3],idx[t*3+1],idx[t*3+2]);
 if(!out.length){ud.overlays.set(tag,null);return null;}
 const g=new THREE.BufferGeometry();for(const a of ["position","normal","color","_part"])g.setAttribute(a,u.geometry.getAttribute(a));
 g.setIndex(new THREE.BufferAttribute(new Uint32Array(out),1));
 const m=new THREE.Mesh(g,matFn());m.userData={overlay:true,unit:u};m.renderOrder=3;u.parent.add(m);ud.overlays.set(tag,m);
 if(ud.overlays.size>40){for(const [k,o] of ud.overlays){if(k===tag)continue;if(o){o.parent.remove(o);o.geometry.dispose();o.material.dispose();}ud.overlays.delete(k);break;}}
 return m;}
const ovMat=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.05,emissive:0x3b82f6,emissiveIntensity:.3,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,side:THREE.DoubleSide,transparent:true});
function hideOverlays(body){for(const u of body.units)for(const o of u.userData.overlays.values())if(o)o.visible=false;}

/* ---------- membership ---------- */
function allParts(){const b=cur();const s=new Set();if(b&&b.loaded)for(const u of b.units)for(const p of u.userData.parts)s.add(p);return s;}
function partsForKey(k){const out=[];for(const p of allParts())if(P(p)[4]===k)out.push(p);return out;}
function selectionSet(){if(!state.sel)return null;return state.sel.type==="part"?new Set([state.sel.pid]):new Set(partsForKey(state.sel.key));}
let SYSCACHE={k:null,set:null};
function getSys(){const k=state.custom?"c:"+state.customLabel+state.sex:state.tab==="systems"&&state.sys?state.sys+state.sex:null;
 if(k!==SYSCACHE.k){let set=null;if(k){set=new Set();for(const p of allParts()){if(state.custom?state.custom.has(P(p)[4]):partSys(p).has(state.sys))set.add(p);}}SYSCACHE={k,set};}return SYSCACHE.set;}
function look(m,op,layer,glow){const mat=m.material;const holo=state.look==="holo";
 if(m.userData.deco)return;
 if(m.userData.eyes){mat.opacity=holo?Math.min(op,.35):op;mat.depthWrite=mat.opacity>.95;return;}
 if(layer==="skin"){mat.opacity=holo?Math.min(op,.35):op;mat.depthWrite=mat.opacity>.95;mat.transparent=true;const tx=m.userData.textured;const want=holo||!tx?null:tex(skinTexName(m.userData.body));if(mat.map!==want){mat.map=want;mat.needsUpdate=true;}mat.color.set(holo?0x7ea6ff:tx?0xffffff:SKINCOL);mat.emissive.set(holo?0x173a7a:0x000000);mat.sheen=holo?0:.6;return;}
 mat.transparent=true;
 mat.opacity=holo?Math.min(op,.8):op;mat.depthWrite=mat.opacity>.6;
 mat.color.set(holo?0xb9d0ff:0xffffff);
 if(glow){mat.emissive.set(glow);mat.emissiveIntensity=holo?.6:.3;}else{mat.emissive.set(holo?0x1e4bb8:0x000000);mat.emissiveIntensity=holo?.5:0;}}
function refresh(){const b=cur();for(const sx of ["m","f"])if(BODY[sx])BODY[sx].root.visible=sx===state.sex&&!!BODY[sx].loaded;
 if(!b||!b.loaded){hudTR();return;}
 hideOverlays(b);const sel=selectionSet();const sys=getSys();const selTag=sel?"sel:"+[...sel].sort().join(","):"";
 for(const u of b.units){const ud=u.userData;const L=state.layers[ud.layer];let vis=L.on,op=L.op;
  if(sys){let all=true,any=false;for(const p of ud.parts){if(sys.has(p))any=true;else all=false;}
   if(any&&all){vis=true;op=ud.layer==="skin"?.45:1;}
   else{vis=state.ghost&&(L.on||ud.layer!=="skin");op=ud.layer==="skin"?.05:.06;
    if(any){const o=overlayFor(u,sys,"s:"+SYSCACHE.k,ovMat);if(o){o.visible=true;look(o,1,ud.layer,0xef4444);}}}}
  const skinSolid=!sys&&!sel&&state.layers.skin.on&&state.layers.skin.op>=.95&&state.look!=="holo";
  if(skinSolid&&ud.layer!=="skin")vis=false;
  if(sel){let has=false;for(const p of sel)if(ud.parts.has(p)){has=true;break;}
   op=state.isolate?Math.min(op,ud.layer==="skin"?.04:.03):(ud.layer==="skin"?Math.min(op,.15):op*.5);if(state.isolate&&!has)vis=vis||ud.layer==="bone";
   if(has){const o=overlayFor(u,sel,selTag,ovMat);if(o){o.visible=true;look(o,1,ud.layer,0x3b82f6);}}}
  if(ud.deco){vis=!sys&&!sel&&state.layers.skin.on&&state.layers.skin.op>=.6&&state.look!=="holo";op=1;}
  u.visible=vis&&op>.004;look(u,op,ud.layer,null);ud.pick=!ud.deco&&u.visible&&(ud.layer==="skin"?op>.3&&!state.ch:op>.15);}
 hudTR();}
function countParts(b){if(b._n)return b._n;return b._n=allParts().size;}
function selTitle(){return state.sel.type==="part"?partTitle(state.sel.pid):(A[state.sel.key]?A[state.sel.key].n:state.sel.key);}
function hudTR(){const on=LAYERS.filter(l=>state.layers[l[0]].on).length;const b=cur();
 const now=state.sel?esc(selTitle()):state.tab==="systems"&&state.sys?esc(sysName(state.sys)):"";
 $("#hudTR").innerHTML=`<span class="pill">${state.sex==="m"?"Male":"Female"}</span><span class="pill">${on} of 6 layers</span><span class="pill">${b&&b.loaded?countParts(b).toLocaleString():"…"} parts</span>${now?`<br><span class="pill" style="color:#fff;border-color:rgba(244,63,94,.5)">${now}</span>`:""}`;}

/* ---------- render loop & camera ---------- */
function resize(){if(!renderer)return;const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(wrap);
let fly=null;
function flyTo(target,dist,dir){if(!controls)return;const d=(dir||camera.position.clone().sub(controls.target)).clone().normalize();fly={t:0,p0:camera.position.clone(),t0:controls.target.clone(),t1:target.clone(),p1:target.clone().add(d.multiplyScalar(dist))};}
function frameBox(box,k=1.35,min=.22){if(box.isEmpty())return frameBody();const c=box.getCenter(new THREE.Vector3()),r=box.getSize(new THREE.Vector3()).length()/2;flyTo(c,Math.max(min,r/Math.tan(camera.fov*Math.PI/360)*k));}
function boxOfSet(set){const b=cur();const box=new THREE.Box3();if(!b||!b.loaded)return box;const v=new THREE.Vector3();
 for(const u of b.units){const ud=u.userData;let has=false;for(const p of set)if(ud.parts.has(p)){has=true;break;}if(!has)continue;
  const pos=u.geometry.getAttribute("position"),idx=u.geometry.index.array;for(let t=0;t<ud.triPart.length;t++)if(set.has(ud.triPart[t])){v.fromBufferAttribute(pos,idx[t*3]);box.expandByPoint(v);}}
 return box;}
function frameBody(){const b=cur();let cy=.92;if(b&&b.loaded){const h=new THREE.Box3();for(const u of b.units)if(u.userData.layer==="bone")h.expandByObject(u);if(!h.isEmpty())cy=(h.min.y+h.max.y)/2;}flyTo(new THREE.Vector3(0,cy,0),3.0);}
const clock=new THREE.Clock();
function loop(){requestAnimationFrame(loop);if(!renderer)return;const dt=Math.min(.05,clock.getDelta());
 if(fly){fly.t=Math.min(1,fly.t+dt*1.8);const e=1-Math.pow(1-fly.t,3);camera.position.lerpVectors(fly.p0,fly.p1,e);controls.target.lerpVectors(fly.t0,fly.t1,e);if(fly.t>=1)fly=null;}
 pad.rotation.y+=dt*.15;tick.rotation.z-=dt*.4;controls.autoRotate=state.spin;controls.update();renderer.render(scene,camera);}
resize();loop();

/* ---------- picking ---------- */
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
function hits(ev){const b=cur();if(!b||!b.loaded)return [];const r=canvas.getBoundingClientRect();ptr.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,camera);
 const objs=[];for(const u of b.units){if(u.userData.pick)objs.push(u);for(const o of u.userData.overlays.values())if(o&&o.visible)objs.push(o);}
 const out=[];for(const h of ray.intersectObjects(objs,false)){const pid=h.object.geometry.getAttribute("_part").getX(h.face.a);if(!out.includes(pid))out.push(pid);if(out.length>4)break;}return out;}
let down=null,hoverT=0;const tip=$("#tip");
canvas.addEventListener("pointerdown",e=>{down={x:e.clientX,y:e.clientY};if(state.spin)setSpin(false);});
canvas.addEventListener("pointermove",e=>{if(e.pointerType==="touch"||e.buttons)return;const now=performance.now();if(now-hoverT<70)return;hoverT=now;
 const h=hits(e);const pid=h[0];
 if(pid!=null&&!state.ch){tip.style.display="block";tip.textContent=partTitle(pid);const r=wrap.getBoundingClientRect();tip.style.left=(e.clientX-r.left)+"px";tip.style.top=(e.clientY-r.top)+"px";}else tip.style.display="none";
 canvas.style.cursor=pid!=null?"pointer":"grab";});
canvas.addEventListener("pointerleave",()=>{tip.style.display="none";});
canvas.addEventListener("pointerup",e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)return;down=null;const h=hits(e);
 if(state.ch){if(h.length)answerChallenge(h[0]);return;}
 if(!h.length)return;let pid=h[0];if(state.sel&&state.sel.type==="part"&&pid===state.sel.pid&&h.length>1)pid=h[1];selectPart(pid);});
canvas.addEventListener("dblclick",e=>{if(!hits(e).length&&!state.ch)clearSel();});
addEventListener("keydown",e=>{if(e.key==="Escape"&&state.sel)clearSel();});

/* ---------- view controls ---------- */
function zoom(f){if(!controls)return;const off=camera.position.clone().sub(controls.target).multiplyScalar(f);const L=off.length();if(L<controls.minDistance||L>controls.maxDistance)return;camera.position.copy(controls.target).add(off);}
$("#zin").onclick=()=>zoom(.8);$("#zout").onclick=()=>zoom(1.25);
const view=(x,z)=>{if(!controls)return;const d=camera.position.distanceTo(controls.target);flyTo(controls.target.clone(),d,new THREE.Vector3(x,.03,z));};
$("#vFront").onclick=()=>view(0,1);$("#vSide").onclick=()=>view(1,0);$("#vBack").onclick=()=>view(0,-1);
function setSpin(v){state.spin=v;$("#spin").setAttribute("aria-pressed",v);$("#spin").classList.toggle("lit",v);}
$("#spin").onclick=()=>setSpin(!state.spin);
$("#reset").onclick=()=>{clearSel();frameBody();};

/* ---------- selection & info cards ---------- */
const SEXONLY={prostate:"m",testes:"m",vas:"m",penis:"m",uterus:"f",ovaries:"f",fallopian:"f",vagina:"f",breasts:"f"};
function selectPart(pid,opts={}){state.sel={type:"part",pid};if(opts.isolate!==undefined)state.isolate=opts.isolate;refresh();frameBox(boxOfSet(new Set([pid])));renderPartInfo(pid);}
async function selectKey(k,opts={}){if(!A[k])return;const need=SEXONLY[k];if(need&&need!==state.sex)await setSex(need);
 state.sel={type:"key",key:k};if(opts.isolate!==undefined)state.isolate=opts.isolate;refresh();frameBox(boxOfSet(new Set(partsForKey(k))));renderKeyInfo(k);}
function clearSel(){state.sel=null;refresh();if(state.tab==="systems"&&state.sys)renderSystem(state.sys);else if(state.custom)renderCustom();else if(state.ch)renderChallenge();else renderWelcome();frameBody();}
function chips(list){return [...list].map(s=>{const S=window.SYSTEMS.find(x=>x.id===s);return S?`<button class="chip" data-sys="${s}"><span class="dot" style="background:${S.col}"></span>${esc(S.n)}</button>`:"";}).join("");}
function backBtn(){const back=(state.tab==="systems"&&state.sys)||state.custom;return back?'<button class="btn small" id="backSys">← Back to '+esc(state.custom?state.customLabel:sysName(state.sys))+'</button>':"";}
function infoBody(a){return `<h3>Function</h3><p>${esc(a.f)}</p>
 <h3>Components & landmarks</h3><ul>${a.c.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
 <h3>Medical terminology</h3><div class="term">${esc(a.t)}</div>
 <h3>Things you should know</h3><ul>${a.k.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;}
function wordParts(label){const dec=window.decodeTerm;if(!dec)return "";const seen=new Set();const rows=[];
 for(const w of label.toLowerCase().split(/[^a-z]+/).filter(w=>w.length>=5)){const ps=dec(w).filter(p=>p[0]!=="?");if(!ps.length)continue;
  for(const [t,x] of ps){if(seen.has(x[0]))continue;seen.add(x[0]);rows.push(`<span class="${t==="p"?"p":t==="s"?"s":""}">${esc(x[0])} = ${esc(x[1])}</span>`);}}
 return rows.length?`<h3>Word parts from the terminology lists</h3><div class="parts">${rows.join("")}</div>`:"";}
const KINDF={muscle:r=>`A skeletal muscle of the ${r}. When it contracts it pulls on its tendons to move or steady a joint.`,artery:r=>`An artery carrying oxygen-rich blood away from the heart to tissues of the ${r}.`,vein:r=>`A vein returning blood toward the heart from the ${r}.`,nerve:r=>`A nerve carrying signals between the brain or spinal cord and the ${r}.`,ligament:r=>`Tough fibrous tissue that links and steadies structures of the ${r}.`,bone:r=>`A bone of the ${r}.`,brain:()=>`A region of the brain. Different areas handle jobs such as movement, sensation, memory, language and emotion.`,organ:r=>`A structure belonging to the ${r}.`,cartilage:r=>`Flexible cartilage supporting the ${r}.`};
function renderPartInfo(pid){const p=P(pid);const k=p[4];const a=k&&A[k];const sd=sideOf(p[0]);
 const head=`${backBtn()}<div style="margin-top:8px"><span class="cat">${CATN[p[2]]||"Structure"}</span>${sd?`<span class="cat cy">${sd} side</span>`:""}</div>
 <h2>${esc(p[0])}</h2>${a&&a.n.toLowerCase()!==p[0].toLowerCase()?`<p class="muted sub">Part of: <b>${esc(a.n)}</b></p>`:""}<div class="sysrow">${chips(partSys(pid))}</div>`;
 const body=a?infoBody(a):`<h3>What it is</h3><p>${esc((KINDF[p[2]]||KINDF.organ)(groupName(p[1])))}</p><p class="muted">Region: ${esc(groupName(p[1]))}</p>`;
 const many=k&&partsForKey(k).length>1;
 $("#info").innerHTML=head+body+wordParts(p[0])+`<div class="row" style="margin-top:12px"><button class="btn small" id="isoBtn">${state.isolate?"Show in context":"Isolate it"}</button>${many?`<button class="btn small" id="allBtn">Show every part of it</button>`:""}<button class="btn small" id="clearBtn">Show full body</button></div>`;
 $("#isoBtn").onclick=()=>{state.isolate=!state.isolate;refresh();renderPartInfo(pid);};
 $("#clearBtn").onclick=clearSel;const ab=$("#allBtn");if(ab)ab.onclick=()=>selectKey(k);
 const b=$("#backSys");if(b)b.onclick=clearSel;bindChips($("#info"));}
function renderKeyInfo(k){const a=A[k];const n=partsForKey(k).length;
 $("#info").innerHTML=`${backBtn()}<div style="margin-top:8px"><span class="cat">${CATN[a.cat]}</span>${SEXONLY[k]?`<span class="cat cy">${SEXONLY[k]==="m"?"Male":"Female"}</span>`:""}</div>
 <h2>${esc(a.n)}</h2><p class="muted sub">${n} highlighted part${n===1?"":"s"}</p><div class="sysrow">${chips(a.sys)}</div>${infoBody(a)}
 <div class="row" style="margin-top:12px"><button class="btn small" id="isoBtn">${state.isolate?"Show in context":"Isolate it"}</button><button class="btn small" id="clearBtn">Show full body</button></div>`;
 $("#isoBtn").onclick=()=>{state.isolate=!state.isolate;refresh();renderKeyInfo(k);};$("#clearBtn").onclick=clearSel;
 const b=$("#backSys");if(b)b.onclick=clearSel;bindChips($("#info"));}
function bindChips(el){el.querySelectorAll("[data-sys]").forEach(b=>b.onclick=()=>{go("systems");showSystem(b.dataset.sys);});}
function renderWelcome(){$("#info").innerHTML=`<h2 class="h2s">Explore the body</h2>
 <p>This is a real anatomical model built from the BodyParts3D reference body, with more than 1,600 separate structures in both the male and female bodies.</p>
 <h3>Move it</h3><p>Drag to rotate. Scroll or pinch to zoom. Right-drag or use two fingers to slide.</p>
 <h3>Inspect anything</h3><p>Click any bone, muscle, vessel, nerve or organ to isolate it and read its function, parts, medical terms and key facts. Click the same spot again to reach what's underneath.</p>
 <h3>Peel back layers</h3><p>The body starts with its skin on. Use the view buttons on the left (See-through skin, Muscles, Organs, Skeleton) or the layer sliders to look inside.</p>
 <h3>Quick start</h3><div class="row">${["ulna","heart","femur","sciatic","pituitary","biceps","brain","kidneys"].filter(k=>A[k]).map(k=>`<button class="btn small" data-q="${k}">${esc(A[k].n.split(" (")[0])}</button>`).join("")}</div>`;
 $("#info").querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>selectKey(b.dataset.q,{isolate:true}));}

/* ---------- left panel ---------- */
async function setSex(sx){state.sex=sx;try{localStorage.setItem("anat-prefs",JSON.stringify({sex:sx}));}catch(e){}
 document.querySelectorAll("[data-sex]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.sex===sx));SYSCACHE={k:null};
 if(state.sel&&state.sel.type==="part")state.sel=null;
 refresh();await loadBody(sx);refresh();
 if(state.tab==="anatomy"){renderAnatomyLeft();if(!state.sel&&!state.ch)renderWelcome();}
 if(state.tab==="systems"){if(state.sys){renderSystem(state.sys);const s=getSys();if(s)frameBox(boxOfSet(s),1.1,.4);}else if(state.custom)renderCustom();}}
function sexSeg(){return `<div class="seg" role="group" aria-label="Body"><button data-sex="m" aria-pressed="${state.sex==="m"}">Male</button><button data-sex="f" aria-pressed="${state.sex==="f"}">Female</button></div>`;}
function lookSeg(){return `<div class="seg" role="group" aria-label="Look"><button data-look="real" aria-pressed="${state.look==="real"}">Realistic</button><button data-look="holo" aria-pressed="${state.look==="holo"}">Glow</button></div>`;}
function bindSeg(){document.querySelectorAll("[data-sex]").forEach(b=>b.onclick=()=>setSex(b.dataset.sex));document.querySelectorAll("[data-look]").forEach(b=>b.onclick=()=>{state.look=b.dataset.look;document.querySelectorAll("[data-look]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.look===state.look));refresh();});}
const GROUPS=[["bone","Bones"],["muscle","Muscles"],["artery","Arteries"],["vein","Veins"],["nerve","Nerves"],["organ","Organs"],["gland","Glands"]];
function availKeys(){const s=new Set();for(const p of allParts()){const k=P(p)[4];if(k&&A[k])s.add(k);}return [...s];}
function renderAnatomyLeft(){const ks=availKeys();
 $("#leftPanel").innerHTML=`<h2>Controls</h2>${sexSeg()}${lookSeg()}
 <div class="search"><input class="tinput" id="q" placeholder="Search 1,600+ structures…" autocomplete="off" aria-label="Search structures"><div id="results"></div></div>
 <h3>Layers</h3>${LAYERS.map(([id,n,c])=>`<div class="layer"><input type="checkbox" id="L-${id}" ${state.layers[id].on?"checked":""}><label for="L-${id}"><span class="dot" style="background:${c}"></span>${n}</label><input type="range" min="5" max="100" value="${Math.round(state.layers[id].op*100)}" data-op="${id}" aria-label="${n} opacity"></div>`).join("")}
 <div class="row" style="margin:6px 0"><button class="btn small" data-preset="full">Full body</button><button class="btn small" data-preset="xray">See-through skin</button><button class="btn small" data-preset="all">Muscles</button><button class="btn small" data-preset="deep">Organs</button><button class="btn small" data-preset="bones">Skeleton</button></div>
 <h3>Skin tone</h3><div class="row" style="gap:6px">${["light","medium","deep"].map(t=>`<button class="btn small${state.tone===t?" hot":""}" data-tone="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join("")}</div>
 <h3>Challenge</h3><button class="btn hot small" id="chBtn">${state.ch?"Stop challenge":"Start find-it challenge"}</button>
 <h3>Main structures</h3><div class="list">${ks.length?GROUPS.map(([c,n])=>{const g=ks.filter(k=>A[k].cat===c).sort((a,b)=>A[a].n.localeCompare(A[b].n));return g.length?`<details class="grp"><summary>${n} (${g.length})</summary>${g.map(k=>`<button data-k="${k}">${esc(A[k].n)}</button>`).join("")}</details>`:"";}).join(""):'<p class="muted">Loading the body…</p>'}</div>`;
 bindSeg();
 LAYERS.forEach(([id])=>{$("#L-"+id).onchange=e=>{state.layers[id].on=e.target.checked;refresh();};});
 document.querySelectorAll("[data-op]").forEach(r=>r.oninput=()=>{state.layers[r.dataset.op].op=r.value/100;state.layers[r.dataset.op].on=true;$("#L-"+r.dataset.op).checked=true;refresh();});
 document.querySelectorAll("[data-tone]").forEach(b=>b.onclick=()=>{setTone(b.dataset.tone);renderAnatomyLeft();});
 document.querySelectorAll("[data-preset]").forEach(b=>b.onclick=()=>{const p=b.dataset.preset;const on={bones:["bone"],deep:["organ","vessel","nerve","bone"],all:["bone","muscle","vessel","nerve","organ"],full:["bone","muscle","vessel","nerve","organ","skin"],xray:["bone","muscle","vessel","nerve","organ","skin"]}[p];
  for(const [id] of LAYERS)state.layers[id].on=on.includes(id);state.layers.bone.op=p==="deep"?.3:1;state.layers.skin.op=p==="xray"?.3:1;renderAnatomyLeft();refresh();});
 document.querySelectorAll(".list [data-k]").forEach(b=>b.onclick=()=>selectKey(b.dataset.k,{isolate:true}));
 const q=$("#q"),res=$("#results");
 q.oninput=()=>{const t=q.value.trim().toLowerCase();if(t.length<2){res.style.display="none";return;}
  const keyHits=ks.filter(k=>A[k].n.toLowerCase().includes(t)).slice(0,6).map(k=>`<button data-k="${k}">${esc(A[k].n)} <span class="muted">${CATN[A[k].cat]} · all parts</span></button>`);
  const partHits=[];for(const p of allParts()){if(P(p)[0].toLowerCase().includes(t)){partHits.push(p);if(partHits.length>=14)break;}}
  res.innerHTML=(keyHits.join("")+partHits.map(p=>`<button data-p="${p}">${esc(P(p)[0])} <span class="muted">${CATN[P(p)[2]]||""}</span></button>`).join(""))||'<p class="muted" style="padding:8px">No match. Try "femur", "artery" or "brachii".</p>';res.style.display="block";
  res.querySelectorAll("[data-k]").forEach(x=>x.onclick=()=>{selectKey(x.dataset.k,{isolate:true});res.style.display="none";q.value="";});
  res.querySelectorAll("[data-p]").forEach(x=>x.onclick=()=>{selectPart(+x.dataset.p,{isolate:true});res.style.display="none";q.value="";});};
 q.onkeydown=e=>{if(e.key==="Enter"){const x=res.querySelector("button");x&&x.click();}};
 $("#chBtn").onclick=()=>{state.ch?stopChallenge():startChallenge();};}

/* ---------- challenge ---------- */
function pickTarget(){const b=cur();const pool=availKeys().filter(k=>k!=="skin"&&b.units.some(u=>state.layers[u.userData.layer].on&&[...u.userData.parts].some(p=>P(p)[4]===k)));return pool[Math.floor(Math.random()*pool.length)];}
function startChallenge(){if(!cur()||!cur().loaded)return;if(state.layers.skin.on&&state.layers.skin.op>.5)state.layers.skin.on=false;state.sel=null;state.ch={target:pickTarget(),score:0,tries:0,streak:0,msg:""};refresh();frameBody();renderAnatomyLeft();renderChallenge();}
function stopChallenge(){state.ch=null;state.sel=null;refresh();renderAnatomyLeft();renderWelcome();}
function renderChallenge(){const c=state.ch,a=A[c.target];
 $("#info").innerHTML=`<h2 class="h2s">Find-it challenge</h2><p class="score">Score ${c.score} / ${c.tries} · Streak ${c.streak}</p>
 <p class="muted">Click this structure on the body:</p><h2>${esc(a.n)}</h2><p class="muted">Hint: ${CATN[a.cat]} · ${esc(a.sys.map(sysName).join(", "))}</p>
 <p aria-live="assertive">${c.msg}</p><div class="row"><button class="btn small" id="chSkip">Reveal & skip</button><button class="btn small" id="chStop">Stop</button></div>
 <p class="muted">Tip: hide layers on the left if your target is buried.</p>`;
 $("#chSkip").onclick=()=>{c.tries++;c.streak=0;c.msg=`It was the ${esc(a.n)} (glowing now). Next one!`;flashKey(c.target);c.target=pickTarget();renderChallenge();};
 $("#chStop").onclick=stopChallenge;}
let flashT=0;
function flashKey(k){state.sel={type:"key",key:k};state.isolate=false;refresh();clearTimeout(flashT);flashT=setTimeout(()=>{if(state.ch){state.sel=null;refresh();}},1500);}
function answerChallenge(pid){const c=state.ch;c.tries++;const k=P(pid)[4];
 if(k===c.target){c.score++;c.streak++;c.msg=`Correct, that's the ${esc(P(pid)[0])}!`;flashKey(k);c.target=pickTarget();}
 else{c.streak=0;c.msg=`That's the ${esc(P(pid)[0])}. Try again.`;}
 renderChallenge();}

/* ---------- systems ---------- */
const sysName=id=>{const s=window.SYSTEMS.find(x=>x.id===id);return s?s.n:id;};
function renderSystemsLeft(){$("#leftPanel").innerHTML=`<h2>Body systems</h2>${sexSeg()}${lookSeg()}
 <div class="syslist">${window.SYSTEMS.map(s=>`<button data-s="${s.id}" class="${state.sys===s.id?"on":""}"><span class="dot" style="background:${s.col}"></span>${esc(s.n)}</button>`).join("")}</div>
 <h3>Display</h3><div class="layer"><input type="checkbox" id="ghost" ${state.ghost?"checked":""}><label for="ghost">Ghost the rest of the body</label><span></span></div>`;
 bindSeg();document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>showSystem(b.dataset.s));$("#ghost").onchange=e=>{state.ghost=e.target.checked;refresh();};}
function showSystem(id){state.custom=null;state.sys=id;state.sel=null;refresh();renderSystemsLeft();renderSystem(id);const s=getSys();if(s&&s.size)frameBox(boxOfSet(s),1.1,.4);}
function memberChips(list){return `<div class="row">${list.map(k=>`<button class="btn small" data-k="${k}">${esc(A[k].n)}</button>`).join("")}</div>`;}
function renderSystem(id){const s=window.SYSTEMS.find(x=>x.id===id);const set=getSys()||new Set();
 const keys=[...new Set([...set].map(p=>P(p)[4]).filter(k=>k&&A[k]))].sort((a,b)=>A[a].n.localeCompare(A[b].n));
 $("#info").innerHTML=`<span class="cat" style="border-color:${s.col};color:${s.col}">System</span><h2>${esc(s.n)} system</h2><p>${esc(s.ov)}</p>
 <h3>How it works</h3><ol style="padding-left:20px;margin:4px 0">${s.how.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>
 ${s.hormones?`<h3>Glands & hormones</h3><table class="stack"><thead><tr><th>Gland</th><th>Hormones</th><th>Main job</th></tr></thead><tbody>${s.hormones.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`:""}
 <h3>Highlighted: ${set.size} parts${keys.length?`, ${keys.length} main structures`:""}</h3>${set.size?'<p class="muted">Click one to zoom in on it.</p>':'<p class="muted">The body is still loading…</p>'}${memberChips(keys)}
 <h3>Key terms</h3><ul>${s.terms.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
 <h3>Common disorders</h3><ul>${s.dis.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
 ${id==="reproductive"?`<p class="muted">Showing ${state.sex==="m"?"male":"female"} organs. Use the switch on the left to compare.</p>`:""}`;
 $("#info").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>selectKey(b.dataset.k,{isolate:false}));}
function renderSystemsHome(){$("#info").innerHTML=`<h2 class="h2s">Learn the body systems</h2><p>Pick a system on the left. The model pulls out every organ, bone, vessel and nerve that belongs to it and ghosts the rest.</p><div class="row">${window.SYSTEMS.map(s=>`<button class="btn small" data-sys="${s.id}"><span class="dot" style="background:${s.col}"></span>${esc(s.n)}</button>`).join("")}</div>`;bindChips($("#info"));}
function highlightKeys(keys,label){go("systems",true);state.sys=null;state.custom=new Set(keys);state.customLabel=label;state.sel=null;SYSCACHE={k:null};refresh();renderSystemsLeft();renderCustom();const s=getSys();if(s&&s.size)frameBox(boxOfSet(s),1.1,.4);}
function renderCustom(){$("#info").innerHTML=`<span class="cat">Enzyme lab</span><h2>${esc(state.customLabel)}</h2><p>These are the organs involved in this pathway. Click one to inspect it.</p>${memberChips([...state.custom].filter(k=>A[k]))}<div class="row" style="margin-top:12px"><button class="btn small" id="backLab">← Back to enzyme lab</button></div>`;
 $("#info").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>selectKey(b.dataset.k,{isolate:false}));$("#backLab").onclick=()=>go("lab");}

/* ---------- tabs ---------- */
function go(tab,keepCustom){state.tab=tab;tip.style.display="none";document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===tab));
 const stage=tab==="anatomy"||tab==="systems";$("#v-stage").classList.toggle("on",stage);$("#v-lab").classList.toggle("on",tab==="lab");$("#v-terms").classList.toggle("on",tab==="terms");$("#v-home").classList.toggle("on",tab==="home");if(tab==="home")scrollTo(0,0);
 if(location.hash!=="#"+tab)history.replaceState(null,"","#"+tab);
 if(!keepCustom){state.custom=null;SYSCACHE={k:null};}
 if(tab==="anatomy"){state.sys=null;state.sel=null;state.ch=null;renderAnatomyLeft();renderWelcome();refresh();frameBody();}
 if(tab==="systems"&&!keepCustom){state.sel=null;state.ch=null;renderSystemsLeft();state.sys?renderSystem(state.sys):renderSystemsHome();refresh();}
 if(stage)requestAnimationFrame(resize);
 window.dispatchEvent(new CustomEvent("tabchange",{detail:tab}));}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>go(b.dataset.tab));
addEventListener("hashchange",()=>{const t=location.hash.slice(1);if(["home","anatomy","systems","lab","terms"].includes(t)&&t!==state.tab)go(t);});
window.__setView=(dx,dz,dist=.6,dy=0)=>{const b=cur();let top=0;for(const u of b.units)if(u.userData.layer==='skin'){u.geometry.computeBoundingBox();top=Math.max(top,u.geometry.boundingBox.max.y);}const t=new THREE.Vector3(0,top-.11+dy,0.02);fly=null;controls.target.copy(t);camera.position.copy(t).add(new THREE.Vector3(dx,.03,dz).normalize().multiplyScalar(dist));controls.update();};
window.APP={select:selectKey,selectPart,showSystem,highlightKeys,go,setSex,state,BODY};
const start=location.hash.slice(1);go(["home","anatomy","systems","lab","terms"].includes(start)?start:"home");
if(renderer)loadBody(state.sex).then(()=>{refresh();frameBody();if(state.tab==="anatomy")renderAnatomyLeft();if(state.tab==="systems"&&state.sys)renderSystem(state.sys);window.__ready=true;window.dispatchEvent(new Event("bodyready"));});
