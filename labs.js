{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

/* ================= ENZYME LAB ================= */
const P=window.PATHWAYS;let cur=P[0];const inh={A:0,B:0};
function renderLab(){
 $("#v-lab").innerHTML=`<div class="lab">
 <aside class="panel"><h2>Enzyme lab</h2><p class="muted">Pick a pathway, then block enzyme A or B and watch what happens to the body.</p>
  <div class="syslist" id="pwList">${P.map(p=>`<button data-p="${p.id}" class="${p===cur?"on":""}">${esc(p.n)}</button>`).join("")}</div>
  <h3>How to read it</h3><p class="muted">Each circled letter is an enzyme. Moving dashes show a reaction running. Slower dashes mean less product. A red ✕ marks a blocked enzyme. White ticks on the meters mark normal levels.</p></aside>
 <section class="panel"><h2 id="pwTitle"></h2><p id="pwIntro"></p><div class="fig"><svg id="pwSvg" viewBox="0 0 640 280" role="img" aria-label="Pathway diagram"></svg></div>
  <h3>What happens in the body</h3><ul class="effects" id="pwFx" aria-live="polite"></ul></section>
 <aside class="panel right"><h2>Inhibitors</h2><div id="pwSliders"></div>
  <div class="row"><button class="btn small" data-pre="0,0">Normal</button><button class="btn small" data-pre="90,0">Block A</button><button class="btn small" data-pre="0,90">Block B</button><button class="btn small" data-pre="90,90">Block both</button></div>
  <h3>Readouts</h3><div id="pwMeters"></div>
  <button class="btn hot" id="pw3d" style="width:100%;margin-top:12px">Show these organs on the 3D body</button></aside></div>`;
 document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{cur=P.find(p=>p.id===b.dataset.p);inh.A=inh.B=0;renderLab();});
 document.querySelectorAll("[data-pre]").forEach(b=>b.onclick=()=>{const [a,c]=b.dataset.pre.split(",").map(Number);inh.A=a/100;inh.B=c/100;drawSliders();update();});
 $("#pw3d").onclick=()=>window.APP.highlightKeys(cur.organs,cur.n);
 $("#pwTitle").textContent=cur.n;$("#pwIntro").textContent=cur.intro;drawSliders();update();}
function drawSliders(){$("#pwSliders").innerHTML=cur.enz.map(e=>`<div class="slider"><label for="s${e.id}"><span><b style="color:var(--hot)">Enzyme ${e.id}:</b> ${esc(e.n)}</span><span id="v${e.id}">${Math.round(inh[e.id]*100)}%</span></label>
 <input type="range" id="s${e.id}" min="0" max="100" value="${Math.round(inh[e.id]*100)}"><div class="muted">Inhibitors: ${esc(e.drug)}</div></div>`).join("");
 cur.enz.forEach(e=>{$("#s"+e.id).oninput=ev=>{inh[e.id]=ev.target.value/100;$("#v"+e.id).textContent=ev.target.value+"%";update();};});}
function update(){
 const W=140,H=50;const NX=x=>85+(x-70)*1.022;const lvl=cur.nodes.map(()=>0);const hasIn=cur.nodes.map(()=>false);cur.edges.forEach(e=>hasIn[e[1]]=true);
 cur.nodes.forEach((n,i)=>{if(!hasIn[i])lvl[i]=1;});
 const flux=[];for(let pass=0;pass<3;pass++){cur.edges.forEach((e,i)=>{const f=lvl[e[0]]*(e[2]?1-inh[e[2]]:1);flux[i]=f;});cur.nodes.forEach((n,i)=>{if(hasIn[i])lvl[i]=Math.min(1.5,cur.edges.reduce((s,e,j)=>s+(e[1]===i?flux[j]:0),0));});}
 const edge=(e,i)=>{const a0=cur.nodes[e[0]],b0=cur.nodes[e[1]];const a=[a0[0],NX(a0[1]),a0[2]],b=[b0[0],NX(b0[1]),b0[2]];const f=flux[i];
  const dx=b[1]-a[1],dy=b[2]-a[2];const len=Math.hypot(dx,dy)||1;const ux=dx/len,uy=dy/len;
  const pad=(n)=>Math.min(W/2/Math.abs(ux||1e-6),H/2/Math.abs(uy||1e-6))+6;
  const x1=a[1]+ux*pad(),y1=a[2]+uy*pad(),x2=b[1]-ux*pad(),y2=b[2]-uy*pad();
  const blocked=e[2]&&inh[e[2]]>.05;const dur=f>.03?(1.2/f).toFixed(2)+"s":"0s";
  let s=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${f<.1?"#f87171":"#7ea6ff"}" stroke-width="${2+3*Math.min(1,f)}" stroke-dasharray="8 8" opacity="${.35+.65*Math.min(1,f)}" marker-end="url(#ah)" style="${f>.03?`animation:flow ${dur} linear infinite`:""}"/>`;
  if(e[2]){const mx=(x1+x2)/2,my=(y1+y2)/2;const en=cur.enz.find(z=>z.id===e[2]);
   s+=`<g><circle cx="${mx}" cy="${my}" r="15" fill="#2a0f16" stroke="#f43f5e"/><text x="${mx}" y="${my+5}" fill="#ffe4e6" font-size="15" font-weight="700" text-anchor="middle">${e[2]}</text>`;
   if(blocked)s+=`<g opacity="${Math.min(1,inh[e[2]]*1.2)}" stroke="#f87171" stroke-width="4"><line x1="${mx-13}" y1="${my-13}" x2="${mx+13}" y2="${my+13}"/><line x1="${mx+13}" y1="${my-13}" x2="${mx-13}" y2="${my+13}"/></g>`;
   s+=`<title>${esc(en.n)}</title></g>`;}
  return s;};
 const node=(n0,i)=>{const n=[n0[0],NX(n0[1]),n0[2]];const lines=n[0].split("\n");const g=Math.min(1,lvl[i]);
  return `<g><rect x="${n[1]-W/2}" y="${n[2]-H/2}" width="${W}" height="${H}" rx="4" fill="rgba(6,40,62,${.5+.4*g})" stroke="#7ea6ff" stroke-opacity="${.3+.7*g}" style="filter:drop-shadow(0 0 ${6*g}px #7ea6ff)"/>${lines.map((l,k)=>`<text x="${n[1]}" y="${n[2]+5+(k-(lines.length-1)/2)*16}" fill="#ededf2" font-size="14" text-anchor="middle">${esc(l)}</text>`).join("")}</g>`;};
 $("#pwSvg").innerHTML=`<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7ea6ff"/></marker><style>@keyframes flow{to{stroke-dashoffset:-32}}@media(prefers-reduced-motion:reduce){line{animation:none!important}}</style></defs>${cur.edges.map(edge).join("")}${cur.nodes.map(node).join("")}`;
 const r=cur.calc(inh.A,inh.B);
 $("#pwMeters").innerHTML=r.m.map(([l,v,n,disp])=>{const val=Math.max(0,Math.min(1,v));const txt=disp!==undefined?disp:Math.round(v/n*100)+"% of normal";
  return `<div class="meter"><div class="row" style="justify-content:space-between"><span>${esc(l)}</span><span class="muted">${esc(txt)}</span></div><div class="bar"><div class="fill" style="width:${val*100}%"></div><div class="norm" style="left:${Math.min(99,n*100)}%"></div></div></div>`;}).join("");
 $("#pwFx").innerHTML=r.e.map(x=>`<li>${esc(x)}</li>`).join("");}

/* ================= TERMINOLOGY (all 21 tabs of the class sheet) ================= */
const DB=window.TERMDB;const E=DB.E; // E[i]=[type,term,meaning,hook,example]
const TYPEN={roots:"Combining forms",prefixes:"Prefixes",suffixes:"Suffixes",plurals:"Singular → plural",abbr:"Abbreviations",directions:"Planes & directions"};
const TYPES=Object.keys(TYPEN);
const tabNames=DB.tabs.map(t=>t.name);
const TOPIC={"Chapter 1":"Word parts basics","Chapter 2":"Body organization","Chapter 3":"Integumentary system","Ch 2-3":"Review: Ch. 2–3","Chapter 4":"Skeletal system","Chapter 5":"Muscular system","Chapter 4-5":"Review: Ch. 4–5","Chapter 6":"Cardiovascular system","Chapter 7":"Blood, lymphatic & immune","Chapter 8":"Respiratory system","Chapters 6-8":"Review: Ch. 6–8","Chapter 9":"Digestive system","Chapter 10":"Nervous system & mental health","Chapters 9-10":"Review: Ch. 9–10","Chapter 11":"Eyes & ears","Chapter 12":"Endocrine system","Chapters 11-12":"Review: Ch. 11–12","Chapter 13":"Urinary system","Chapter 14":"Male reproductive system","Chapter 15":"Female reproductive system","Chapters 13-15":"Review: Ch. 13–15"};
const deckLabel=n=>n==="__all"?"All chapters":(TOPIC[n]?(n.startsWith("Chapter ")&&!n.includes("-")?n+" · "+TOPIC[n]:TOPIC[n]):n);
const SOURCE='<details class="src"><summary>Sources</summary><p>Word lists follow the chapters of <i>Introduction to Medical Terminology</i>, 2nd edition, by Linda Stanhope and Kimberly Turnbull (Goodheart-Willcox), as compiled by Molly Jordan. Memory tricks, examples and the anatomy notes on this site were written separately and are not from the textbook.</p></details>';
let deck="Chapter 1",types=new Set(TYPES),mode="tests",known=new Set();
try{const s=JSON.parse(localStorage.getItem("anat-terms")||"null");if(s){deck=s.deck||deck;known=new Set(s.known||[]);}}catch(e){}
const save=()=>{try{localStorage.setItem("anat-terms",JSON.stringify({deck,known:[...known]}));}catch(e){}};
function deckIds(){const ids=new Set();const tabs=deck==="__all"?DB.tabs:DB.tabs.filter(t=>t.name===deck);
 for(const t of tabs)for(const [ty,list] of Object.entries(t.items))if(types.has(ty))list.forEach(i=>ids.add(i));return [...ids];}
const cardOf=i=>{const [ty,term,mean,hook,ex]=E[i];return {i,ty,q:term,a:mean,mn:hook,ex,front:ty==="plurals"?term+"  (singular ending)":term};};
const MODES=[["tests","Practice tests"],["study","Study sheet"],["flash","Flashcards"],["quiz","Quiz"],["build","Word builder"],["decode","Term decoder"],["plural","Plurals drill"]];
function renderTerms(){const ids=deckIds();const avail=new Set();for(const t of (deck==="__all"?DB.tabs:DB.tabs.filter(t=>t.name===deck)))Object.keys(t.items).forEach(k=>avail.add(k));
 $("#v-terms").innerHTML=`<div class="tgrid"><aside class="panel"><h2>Terminology</h2><p class="muted">${E.length} word parts organized by textbook chapter, each with a memory trick.</p>
 <div class="syslist">${MODES.map(([id,n])=>`<button data-m="${id}" class="${mode===id?"on":""}">${n}</button>`).join("")}</div>
 <h3>Chapter</h3><select id="deck" class="tinput" aria-label="Chapter deck"><option value="__all" ${deck==="__all"?"selected":""}>All chapters</option>${tabNames.map(n=>`<option value="${esc(n)}" ${deck===n?"selected":""}>${esc(deckLabel(n))}</option>`).join("")}</select>
 <h3>Include</h3><div class="typebox">${TYPES.filter(t=>avail.has(t)).map(t=>`<label class="chk"><input type="checkbox" data-ty="${t}" ${types.has(t)?"checked":""}> ${TYPEN[t]}</label>`).join("")}</div>
 <p class="muted" style="margin-top:10px">In this deck: <b>${ids.length}</b> · Mastered: <b>${ids.filter(i=>known.has(i)).length}</b></p>
 <div class="prog"><div style="width:${ids.length?Math.round(ids.filter(i=>known.has(i)).length/ids.length*100):0}%"></div></div>${SOURCE}</aside>
 <section class="panel" id="tMain"></section></div>`;
 document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{mode=b.dataset.m;renderTerms();});
 $("#deck").onchange=e=>{deck=e.target.value;fi=0;qz=null;save();renderTerms();};
 document.querySelectorAll("[data-ty]").forEach(c=>c.onchange=()=>{c.checked?types.add(c.dataset.ty):types.delete(c.dataset.ty);if(!types.size){types.add(c.dataset.ty);c.checked=true;}fi=0;qz=null;renderTerms();});
 ({tests,study,flash,quiz,build,decode,plural})[mode]();}
function study(){const ids=deckIds();
 $("#tMain").innerHTML=`<div class="row" style="justify-content:space-between"><h2>${esc(deckLabel(deck))}</h2><span class="muted">${ids.length} word parts</span></div>
 <input class="tinput" id="tq" placeholder="Filter, e.g. heart, -itis, oste" aria-label="Filter word parts" style="margin-top:8px"><div id="tTables"></div>`;
 const draw=()=>{const f=$("#tq").value.trim().toLowerCase();
  $("#tTables").innerHTML=TYPES.map(ty=>{const rows=ids.filter(i=>E[i][0]===ty).map(i=>E[i]).filter(r=>!f||r.join(" ").toLowerCase().includes(f));if(!rows.length)return "";
   const h=ty==="plurals"?["Singular","Plural","Memory trick"]:ty==="directions"?["Term","Meaning","Memory trick"]:["Word part","Meaning","Memory trick"];
   return `<h3>${TYPEN[ty]} (${rows.length})</h3><table class="stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr><td><b class="wp">${esc(r[1])}</b></td><td>${esc(r[2])}</td><td class="muted">💡 ${esc(r[3])}${r[4]?` <i>(e.g. ${esc(r[4])})</i>`:""}</td></tr>`).join("")}</tbody></table>`;}).join("")||'<p class="muted">Nothing matches that filter.</p>';};
 $("#tq").oninput=draw;draw();}
let fi=0,fset=[],onlyNew=false;
function flash(){fset=deckIds().map(cardOf).filter(c=>!onlyNew||!known.has(c.i));if(fi>=fset.length)fi=0;
 if(!fset.length){$("#tMain").innerHTML=`<h2>All mastered!</h2><p>You marked every card in this deck as known.</p><button class="btn" id="resetK">Reset this deck</button>`;$("#resetK").onclick=()=>{deckIds().forEach(i=>known.delete(i));save();renderTerms();};return;}
 const c=fset[fi];
 $("#tMain").innerHTML=`<div class="row" style="justify-content:space-between"><span class="score">Card ${fi+1} / ${fset.length}</span><label class="chk"><input type="checkbox" id="onlyNew" ${onlyNew?"checked":""}> Hide mastered</label></div>
 <div class="card3d"><div class="flip" id="fc" tabindex="0" role="button" aria-label="Flip card"><div class="face"><div class="muted">${TYPEN[c.ty]}</div><div class="big">${esc(c.front)}</div><div class="muted" style="margin-top:12px">Click or press Space to flip</div></div>
 <div class="face back"><div class="big" style="font-size:clamp(20px,4vw,30px)">${esc(c.a)}</div>${c.ex?`<p>Example: <b>${esc(c.ex)}</b></p>`:""}<p class="hook">💡 ${esc(c.mn)}</p></div></div></div>
 <div class="row" style="justify-content:center"><button class="btn" id="prev">← Prev</button><button class="btn" id="again">Still learning</button><button class="btn hot" id="got">I know it ✓</button><button class="btn" id="next">Next →</button><button class="btn" id="shuf">Shuffle</button></div>`;
 const fc=$("#fc");fc.onclick=()=>fc.classList.toggle("flipped");fc.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();fc.classList.toggle("flipped");}};
 $("#prev").onclick=()=>{fi=(fi-1+fset.length)%fset.length;flash();};$("#next").onclick=()=>{fi=(fi+1)%fset.length;flash();};
 $("#got").onclick=()=>{known.add(c.i);save();if(!onlyNew)fi=(fi+1)%fset.length;renderTerms();};
 $("#again").onclick=()=>{known.delete(c.i);save();fi=(fi+1)%fset.length;renderTerms();};
 $("#shuf").onclick=()=>{const s=shuffle(fset);fset=s;fi=0;flash();};
 $("#onlyNew").onchange=e=>{onlyNew=e.target.checked;fi=0;flash();};}
let qz=null;
function newQuiz(){const pool=deckIds().map(cardOf);const qs=shuffle(pool).slice(0,Math.min(10,pool.length)).map(c=>{const rev=Math.random()<.4;
 const same=pool.filter(x=>x.ty===c.ty&&x!==c&&x.a.toLowerCase()!==c.a.toLowerCase());
 const allSame=E.map((r,i)=>r[0]===c.ty&&i!==c.i&&r[2].toLowerCase()!==c.a.toLowerCase()?cardOf(i):null).filter(Boolean);
 const src=same.length>=3?same:allSame;const wrong=[];for(const w of shuffle(src)){if(wrong.length>=3)break;if(!wrong.some(x=>(rev?x.q:x.a.toLowerCase())===(rev?w.q:w.a.toLowerCase())))wrong.push(w);}
 const opts=shuffle([c,...wrong]);
 return {c,rev,opts,prompt:rev?`Which ${c.ty==="abbr"?"abbreviation":c.ty==="directions"?"term":"word part"} means “${c.a}”?`:c.ty==="plurals"?`What is the plural ending of ${c.q}?`:`What does ${c.q} mean?`};});
 qz={qs,i:0,score:0,ans:null,deck,types:[...types].join()};}
function quiz(){if(!qz||qz.deck!==deck||qz.types!==[...types].join())newQuiz();
 if(!qz.qs.length){$("#tMain").innerHTML='<p class="muted">This deck has no cards with the current filters.</p>';return;}
 if(qz.i>=qz.qs.length){const pct=Math.round(qz.score/qz.qs.length*100);$("#tMain").innerHTML=`<h2>Round complete</h2><p class="result">${qz.score} / ${qz.qs.length} (${pct}%)</p><p>${pct>=90?"Excellent, you're test-ready.":pct>=70?"Solid. Review the misses in Flashcards.":"Keep going. Try the Study sheet and its memory tricks first."}</p><button class="btn hot" id="again">New round</button>`;$("#again").onclick=()=>{newQuiz();quiz();};return;}
 const q=qz.qs[qz.i];const lab=o=>q.rev?o.q:o.a;
 $("#tMain").innerHTML=`<div class="row" style="justify-content:space-between"><span class="score">Question ${qz.i+1} / ${qz.qs.length}</span><span class="score">Score ${qz.score}</span></div>
 <h2 class="qprompt">${esc(q.prompt)}</h2>
 <div class="opts">${q.opts.map((o,k)=>`<button data-o="${k}">${esc(lab(o))}</button>`).join("")}</div><div id="fb" aria-live="polite" style="margin-top:12px"></div>`;
 document.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{if(qz.ans!==null)return;const o=q.opts[+b.dataset.o];qz.ans=o;const ok=o===q.c;if(ok)qz.score++;
  document.querySelectorAll("[data-o]").forEach(x=>{const oo=q.opts[+x.dataset.o];if(oo===q.c)x.classList.add("right");else if(x===b)x.classList.add("wrong");});
  $("#fb").innerHTML=`<p><b style="color:${ok?"var(--ok)":"var(--bad)"}">${ok?"Correct!":"Not quite."}</b> ${esc(q.c.q)} = ${esc(q.c.a)}.</p><p class="hook">💡 ${esc(q.c.mn)}</p><button class="btn hot" id="nq">Next →</button>`;
  $("#nq").onclick=()=>{qz.i++;qz.ans=null;quiz();};$("#nq").focus();});}

/* ---------- practice tests (clinical scenarios) ---------- */
const PQ=window.PRACTICE||{};
function testChapters(){if(deck==="__all")return Object.keys(PQ);if(PQ[deck])return [deck];
 const m=deck.match(/(\d+)\s*-\s*(\d+)/);if(m){const out=[];for(let i=+m[1];i<=+m[2];i++)if(PQ["Chapter "+i])out.push("Chapter "+i);return out;}return [];}
let tst=null,tOpts={n:10,instant:false};
let best={};try{best=JSON.parse(localStorage.getItem("anat-tests")||"{}");}catch(e){}
function tests(){const chs=testChapters();const pool=chs.flatMap(c=>PQ[c].map((q,i)=>({c,i,q})));
 if(tst&&tst.deck===deck&&!tst.done&&tst.started)return testQ();
 if(tst&&tst.deck===deck&&tst.done)return testResults();
 if(!pool.length){$("#tMain").innerHTML=`<h2>Practice tests</h2><p class="muted">No practice questions for this deck yet.</p>`;return;}
 const b=best[deck];
 $("#tMain").innerHTML=`<h2>Practice test · ${esc(deckLabel(deck))}</h2>
 <p>Each question describes a short clinical situation. Choose the medical term that fits. ${pool.length} questions are available for this deck.</p>
 ${b!=null?`<p class="score">Best score: ${b}%</p>`:""}
 <h3>Number of questions</h3><div class="seg" role="group" aria-label="Number of questions">${[10,20,pool.length].filter((v,i,a)=>v<=pool.length&&a.indexOf(v)===i).map(v=>`<button data-n="${v}" aria-pressed="${Math.min(tOpts.n,pool.length)===v}">${v===pool.length?"All "+v:v}</button>`).join("")}</div>
 <label class="chk"><input type="checkbox" id="instant" ${tOpts.instant?"checked":""}> Show the answer after each question (practice mode)</label>
 <p class="muted">Leave it unchecked to take it like a real test and see your score at the end.</p>
 <button class="btn hot" id="startT" style="margin-top:10px">Start test</button>`;
 document.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{tOpts.n=+b.dataset.n;tests();});
 $("#instant").onchange=e=>tOpts.instant=e.target.checked;
 $("#startT").onclick=()=>startTest(shuffle(pool).slice(0,Math.min(tOpts.n,pool.length)));}
function startTest(items){tst={deck,started:true,done:false,i:0,items:items.map(x=>({...x,opts:shuffle(x.q.slice(1,5)),pick:null}))};testQ();}
function testQ(){const t=tst,it=t.items[t.i],q=it.q;const L="ABCD";
 $("#tMain").innerHTML=`<div class="row" style="justify-content:space-between"><span class="score">Question ${t.i+1} of ${t.items.length}</span><span class="muted">${esc(deckLabel(it.c))}</span></div>
 <div class="prog" style="margin:8px 0 4px"><div style="width:${t.i/t.items.length*100}%"></div></div>
 <p class="scenario">${esc(q[0])}</p>
 <div class="opts tests">${it.opts.map((o,k)=>`<button data-o="${k}" aria-pressed="${it.pick===o}"><b>${L[k]}.</b> ${esc(o)}</button>`).join("")}</div>
 <div id="tfb" aria-live="polite"></div>
 <div class="row" style="margin-top:14px;justify-content:space-between"><button class="btn" id="tPrev" ${t.i===0?"disabled":""}>← Back</button><button class="btn" id="tQuit">End test</button><button class="btn hot" id="tNext" ${it.pick==null?"disabled":""}>${t.i===t.items.length-1?"Finish":"Next →"}</button></div>`;
 const reveal=()=>{if(!tOpts.instant||it.pick==null)return;document.querySelectorAll("[data-o]").forEach(x=>{const o=it.opts[+x.dataset.o];if(o===q[1])x.classList.add("right");else if(o===it.pick)x.classList.add("wrong");x.disabled=true;});
  $("#tfb").innerHTML=`<p><b style="color:${it.pick===q[1]?"var(--ok)":"var(--bad)"}">${it.pick===q[1]?"Correct!":"Not quite. The answer is "+esc(q[1])+"."}</b> ${esc(q[5])}</p>`;};
 document.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{if(tOpts.instant&&it.pick!=null)return;it.pick=it.opts[+b.dataset.o];testQ();});
 reveal();
 $("#tPrev").onclick=()=>{if(t.i>0){t.i--;testQ();}};
 $("#tNext").onclick=()=>{if(t.i<t.items.length-1){t.i++;testQ();}else{t.done=true;testResults();}};
 $("#tQuit").onclick=()=>{t.done=true;testResults();};}
function testResults(){const t=tst;const answered=t.items.filter(x=>x.pick!=null);const right=t.items.filter(x=>x.pick===x.q[1]).length;const pct=Math.round(right/t.items.length*100);
 if(best[t.deck]==null||pct>best[t.deck]){best[t.deck]=pct;try{localStorage.setItem("anat-tests",JSON.stringify(best));}catch(e){}}
 const missed=t.items.filter(x=>x.pick!==x.q[1]);
 $("#tMain").innerHTML=`<h2>Test results · ${esc(deckLabel(t.deck))}</h2><p class="result">${right} / ${t.items.length} (${pct}%)</p>
 <p>${pct>=90?"Excellent, you're test-ready.":pct>=80?"Strong work. Review the few you missed below.":pct>=70?"Passing, but review the explanations below and retake the missed questions.":"Keep practicing. Study the word parts for this chapter, then retake the test."}${answered.length<t.items.length?` You left ${t.items.length-answered.length} unanswered.`:""}</p>
 <div class="row"><button class="btn hot" id="tNew">New test</button>${missed.length?`<button class="btn" id="tMiss">Retake the ${missed.length} missed</button>`:""}</div>
 <h3>Review</h3><ol class="review">${t.items.map(x=>{const ok=x.pick===x.q[1];return `<li class="${ok?"ok":"no"}"><p>${esc(x.q[0])}</p><p><b style="color:${ok?"var(--ok)":"var(--bad)"}">${ok?"✓":"✗"} Your answer: ${esc(x.pick??"(none)")}</b>${ok?"":` · Correct: <b>${esc(x.q[1])}</b>`}</p><p class="muted">${esc(x.q[5])}</p></li>`;}).join("")}</ol>`;
 $("#tNew").onclick=()=>{tst=null;tests();};const m=$("#tMiss");if(m)m.onclick=()=>startTest(missed.map(x=>({c:x.c,i:x.i,q:x.q})));}
/* word builder + decoder use every chapter */
const stem=r=>r.split("/")[0];
const ALL=ty=>E.filter(r=>r[0]===ty);
const SUFS=ALL("suffixes").map(r=>[r[1],r[2]]);const PRE=ALL("prefixes").map(r=>[r[1],r[2]]);const ROOTS=ALL("roots").map(r=>[r[1],r[2]]);
const REAL=new Set("cardiology cardiologist cardiomegaly carditis pericarditis endocarditis tachycardia bradycardia pericardium endocardium epicardium cardiac gastritis gastrectomy gastrostomy gastric hepatitis hepatomegaly hepatoma hepatocyte hepatic arthritis arthroplasty arthralgia arthroscopy arthrocentesis neuralgia neuritis neurology neurologist neuropathy neural neuroma nephritis nephrectomy nephrology nephrologist nephropathy nephrostomy nephrolithiasis osteoma osteitis osteopathy osteocyte osteomalacia osteoporosis osteoblast myalgia myopathy myoma myasthenia lipoma lipocyte hyperglycemia hypoglycemia glycogen rhinoplasty rhinitis rhinorrhea colitis colectomy colostomy colonoscopy enteritis pathology pathologist biology biopsy intercostal subcostal subcutaneous intradermal epidermis nasal oral pulmonary pulmonology thoracic thoracotomy thoracentesis cervical cephalic cephalgia uterine sarcoma alveolar caudal costal anemia intrauterine pericardial endocardial epigastric hypogastric hematoma hematology leukemia leukocyte erythrocyte thrombocyte cytology dermatitis dermatology dermatologist hysterectomy mastectomy mammogram mammography appendectomy appendicitis tonsillectomy tonsillitis laryngitis pharyngitis tracheostomy tracheotomy bronchitis bronchoscopy pneumonia pneumothorax cystitis cystoscopy encephalitis meningitis otitis ophthalmology ophthalmoscope dysphagia dyspepsia dyspnea apnea bradypnea tachypnea hematuria oliguria polyuria polydipsia angioplasty phlebitis arteriosclerosis atherosclerosis thrombosis carcinoma oncology hepatitis splenomegaly lymphoma adenoma gingivitis glossitis stomatitis cholecystectomy cholelithiasis pancreatitis esophagitis gastroenteritis gastroscopy laparoscopy proctology urology urologist orchitis prostatitis vasectomy oophorectomy salpingitis colposcopy menorrhea amenorrhea dysmenorrhea".split(" "));
let bsel={p:"",r:"cardi/o",s:"-itis"};
function assemble(p,r,s){let st=stem(r);let sf=s.replace(/^-/,"");if(st.slice(-1)===sf[0]&&/[aeiou]/.test(sf[0]))sf=sf.slice(1);let w=st+(/^[aeiouy]/.test(sf)?"":"o")+sf;
 if(p){let pf=p.replace(/-$/,"");if(pf==="a"&&/^[aeiou]/.test(w))pf="an";w=pf+w;}return w;}
const uniq=a=>{const s=new Set();return a.filter(x=>{if(s.has(x[0]))return false;s.add(x[0]);return true;});};
function build(){const opt=(arr,v,none)=>(none?`<option value="">(none)</option>`:"")+uniq(arr).sort((a,b)=>a[0].replace(/^-/,"").localeCompare(b[0].replace(/^-/,""))).map(([k,m])=>`<option value="${esc(k)}" ${k===v?"selected":""}>${esc(k)}: ${esc(m)}</option>`).join("");
 $("#tMain").innerHTML=`<h2>Word builder</h2><p class="muted">Combine a prefix, a combining form and a suffix from any chapter to build a medical term.</p>
 <div class="builder"><label>Prefix<select id="bp">${opt(PRE,bsel.p,true)}</select></label><label>Combining form<select id="br">${opt(ROOTS,bsel.r)}</select></label><label>Suffix<select id="bs">${opt(SUFS,bsel.s)}</select></label></div>
 <div id="bout"></div><h3>Try these</h3><div class="row">${[["","hepat/o","-itis"],["tachy-","cardi/o","-ia"],["hyper-","glyc/o","-emia"],["","oste/o","-malacia"],["peri-","cardi/o","-itis"],["","rhin/o","-plasty"],["","arthr/o","-centesis"],["","col/o","-stomy"],["dys-","phag/o","-ia"],["","nephr/o","-lithiasis"]].map(x=>`<button class="btn small" data-b="${x.join("|")}">${assemble(...x)}</button>`).join("")}</div>`;
 const draw=()=>{bsel={p:$("#bp").value,r:$("#br").value,s:$("#bs").value};const w=assemble(bsel.p,bsel.r,bsel.s);
  const pm=PRE.find(x=>x[0]===bsel.p),rm=ROOTS.find(x=>x[0]===bsel.r),sm=SUFS.find(x=>x[0]===bsel.s);
  $("#bout").innerHTML=`<div class="result">${esc(w)}</div><div class="parts">${pm?`<span class="p">${esc(pm[0])} = ${esc(pm[1])}</span>`:""}<span>${esc(rm[0])} = ${esc(rm[1])}</span><span class="s">${esc(sm[0])} = ${esc(sm[1])}</span></div>
  <p>Reads as: <b>${esc(sm[1].split(";")[0])}</b> (${pm?esc(pm[1].split(";")[0])+" ":""}${esc(rm[1].split(";")[0])})</p>
  <p class="${REAL.has(w)?"":"muted"}">${REAL.has(w)?"✓ This is a real medical term you'll see in class.":"Built correctly from the parts, though it may not be a commonly used term."}</p>`;};
 ["#bp","#br","#bs"].forEach(id=>$(id).onchange=draw);
 document.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{const [p,r,s]=b.dataset.b.split("|");$("#bp").value=p;$("#br").value=r;$("#bs").value=s;draw();});draw();}
const PRES=uniq(PRE).map(x=>[x[0].replace(/-$/,""),x]).sort((a,b)=>b[0].length-a[0].length);
const SUFF=uniq(SUFS).map(x=>[x[0].replace(/^-/,""),x]).sort((a,b)=>b[0].length-a[0].length);
const ROOTL=uniq(ROOTS).map(x=>[stem(x[0]),x]).sort((a,b)=>b[0].length-a[0].length);
function decodeTerm(w0){const w=w0.toLowerCase().replace(/[^a-z]/g,"");if(!w)return [];
 const core=t=>{const out=[];let unk=0;while(t.length){let f=null;for(const [r,x] of ROOTL){if(r.length<2)continue;if(t.startsWith(r)){f=[r.length,x];break;}if(t===r.slice(0,-1)&&/[aeiou]$/.test(r)){f=[t.length,x];break;}}
   if(f){out.push(["r",f[1]]);t=t.slice(f[0]);if(/^[oi]/.test(t)&&!ROOTL.some(([r])=>r.length>=3&&t.startsWith(r)))t=t.slice(1);}else{out.push(["?",[t,"not on your sheet"]]);unk+=t.length;break;}}return {out,unk};};
 const sufs=[[null,w]];for(const [s,x] of SUFF)if(s.length>=2&&w.endsWith(s)&&w.length>s.length)sufs.push([x,w.slice(0,-s.length)]);
 let best=null;
 for(const [sx,rest] of sufs){const pres=[[null,rest]];for(const [p,x] of PRES)if(rest.startsWith(p)&&rest.length>=p.length)pres.push([x,rest.slice(p.length)]);
  for(const [px,mid] of pres){const c=core(px?mid.replace(/^o(?=[^aeiou])/,""):mid);const parts=[...(px?[["p",px]]:[]),...c.out,...(sx?[["s",sx]]:[])];
   const score=c.unk*10+parts.length+(sx?0:3);if(!best||score<best.score)best={score,parts};}}
 return best.parts;}
window.decodeTerm=decodeTerm;
let dq="gastroenteritis";
function decode(){$("#tMain").innerHTML=`<h2>Term decoder</h2><p class="muted">Type any medical term and it gets split into the word parts from the word lists (all chapters).</p>
 <input class="tinput" id="dq" value="${esc(dq)}" aria-label="Medical term"><div id="dout"></div>
 <h3>Examples</h3><div class="row">${["gastroenteritis","hepatomegaly","bradycardia","osteomalacia","nephrolithiasis","pericarditis","hypoglycemia","rhinoplasty","cholecystectomy","polydipsia","dysphagia","encephalitis"].map(x=>`<button class="btn small" data-d="${x}">${x}</button>`).join("")}</div>`;
 const draw=()=>{dq=$("#dq").value;const ps=decodeTerm(dq);if(!dq.trim()){$("#dout").innerHTML="";return;}
  const order=[...ps.filter(p=>p[0]==="s"),...ps.filter(p=>p[0]==="p"),...ps.filter(p=>p[0]==="r"||p[0]==="?")];
  $("#dout").innerHTML=`<div class="parts" style="margin-top:12px">${ps.map(([t,x])=>`<span class="${t==="p"?"p":t==="s"?"s":""}" ${t==="?"?'style="border-color:var(--bad)"':""}>${esc(x[0])} = ${esc(x[1])}</span>`).join("")}</div>
  <p>Read it suffix-first: <b>${order.map(p=>esc(p[1][1].split(";")[0])).join(" → ")}</b></p>`;};
 $("#dq").oninput=draw;document.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{$("#dq").value=b.dataset.d;draw();});draw();}
const PW={"-a":["vertebra","bursa","pleura","sclera"],"-ax":["thorax"],"-ex":["cortex","apex","index"],"-is":["diagnosis","prognosis","testis","metastasis"],"-ix":["appendix","cervix","matrix"],"-yx":["calyx"],"-ma":["carcinoma","stoma","sarcoma"],"-on":["ganglion","spermatozoon"],"-um":["bacterium","ovum","atrium","septum"],"-us":["bronchus","alveolus","fungus","nucleus"],"-y":["biopsy","therapy","artery"],"-nx":["phalanx","larynx","pharynx"],"-itis":["arthritis","hepatitis"]};
const PL=E.filter(r=>r[0]==="plurals");
let pd=null;
function newPd(){const r=PL[Math.floor(Math.random()*PL.length)];const ws=PW[r[1]]||["vertebra"];const w=ws[Math.floor(Math.random()*ws.length)];const s=r[1].slice(1),p=r[2].replace(/^-/,"");pd={w,ans:w.slice(0,w.length-s.length)+p,rule:r,score:pd?pd.score:0,n:pd?pd.n:0,done:false};}
function plural(){if(!pd)newPd();
 $("#tMain").innerHTML=`<h2>Plurals drill</h2><p class="score">Score ${pd.score} / ${pd.n}</p><p class="muted">Type the plural form (rules from Chapter 1).</p><div class="result">${esc(pd.w)}</div>
 <form id="pf" class="row"><input class="tinput" id="pa" style="max-width:320px" autocomplete="off" aria-label="Plural"><button class="btn hot">Check</button><button class="btn" type="button" id="pskip">Skip</button></form><div id="pfb" aria-live="polite"></div>`;
 $("#pa").focus();
 $("#pf").onsubmit=e=>{e.preventDefault();if(pd.done){newPd();plural();return;}const v=$("#pa").value.trim().toLowerCase();pd.n++;const ok=v===pd.ans;if(ok)pd.score++;pd.done=true;
  $("#pfb").innerHTML=`<p><b style="color:${ok?"var(--ok)":"var(--bad)"}">${ok?"Correct!":"The answer is "+esc(pd.ans)}</b>. Rule: ${esc(pd.rule[1])} → ${esc(pd.rule[2])}.</p><p class="hook">💡 ${esc(pd.rule[3])}</p><p class="muted">Press Enter for the next word.</p>`;$(".score").textContent=`Score ${pd.score} / ${pd.n}`;};
 $("#pskip").onclick=()=>{newPd();plural();};}

let labDone=false,termsDone=false;
addEventListener("tabchange",e=>{if(e.detail==="lab"&&!labDone){labDone=true;renderLab();}if(e.detail==="terms"&&!termsDone){termsDone=true;renderTerms();}});
if(location.hash==="#lab"){labDone=true;renderLab();}if(location.hash==="#terms"){termsDone=true;renderTerms();}
}
