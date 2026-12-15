const COL={"Civil":"#7F2A3A","Computer Science":"#2F6FA8","Electronics & Communication":"#6B5BA8","Electrical":"#B8860B","Mechanical":"#2B5A43","Mining":"#9C7A4A","Production & Industrial":"#B0603F"};
const NUM={"Civil":"01","Computer Science":"02","Electronics & Communication":"03","Electrical":"04","Mechanical":"05","Mining":"06","Production & Industrial":"07"};
const esc=s=>(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;");
let S=1;
const ALB=n=>n.replace(/ Engineering$/,"").replace("Electronics and Communication","Electronics & Communication").replace("Computer Science and","Computer Science").replace("Production and Industrial","Production & Industrial").replace(/ Engineering$/,"");
function foot(pg,br){ return `<div class="ft"><span><b>MBM '01</b> · Silver Jubilee Alumni Book</span><span>${esc(br)} · ${pg}</span></div>`; }
function ph(p){ return p.photo?`<img src="img/${p.photo}">`:`<div style="width:100%;height:100%;display:grid;place-items:center;font:800 54px Inter;color:#bbb">${p.name.split(" ").map(w=>w[0]).slice(0,2).join("")}</div>`; }
function profilePage(list,pg){
  const br=list[0].branch, c=COL[br];
  if(S===1) return `<section class="pg s1" style="--c:${c}"><div class="tab">${esc(br)}</div><div class="hd"><b>${esc(br)}</b><span>${esc(br)} Engineering · Batch 2001</span></div><div class="list">${list.map(p=>`
   <article class="pr"><div class="ph">${ph(p)}${p.phones[0]?`<i>📞 ${esc(p.phones.join(" · "))}</i>`:""}</div><div>
   <h2>${esc(p.name)}</h2><div class="role">${esc(p.role)}</div><div class="meta"><span>📍 ${esc(p.city)}</span><span>🎓 ${esc(br)}</span></div>
   <p>${esc(p.bio)}</p>${p.family?`<div class="row"><b>Family</b><span>${esc(p.family)}</span></div>`:""}${p.interests?`<div class="row"><b>Loves</b><span>${esc(p.interests)}</span></div>`:""}</div></article>`).join("")}</div>${foot(pg,br)}</section>`;
  if(S===2) return `<section class="pg s2" style="--c:${c}"><div class="hd"><b>${esc(br)}</b><span>batch of 2001 ✎</span></div><div class="list">${list.map((p,i)=>`
   <article class="pr ${i%2?"rev":""}"><div class="pol" style="--r:${i%2?2.5:-2.5}deg">${ph(p)}<i>${esc(p.name.split(" ")[0])}</i></div><div class="card">
   <h2>${esc(p.name)}</h2><div class="role">${esc(p.role)}</div><span class="city">📍 ${esc(p.city)}</span>
   <p>${esc(p.bio)}</p><div class="note">${p.family?`<div><b>Family</b>${esc(p.family)}</div>`:""}${p.interests?`<div><b>Interests</b>${esc(p.interests)}</div>`:""}</div>${p.phones[0]?`<div class="phn">📞 ${esc(p.phones.join(" · "))}</div>`:""}</div></article>`).join("")}</div>${foot(pg,br)}</section>`;
  if(S===4){ const [a,...r]=list; const art=(p,lead)=>`<article class="${lead?"lead":""}"><div class="ph">${ph(p)}</div><div><h2>${esc(p.name)}</h2><div class="dk">${esc(p.role)}</div><div class="by">${esc(p.city)} · ${esc(br)} '01</div><p>${esc(p.bio)}</p>${p.family?`<div class="box"><b>Family · </b>${esc(p.family)}</div>`:""}${p.interests?`<div class="box"><b>Off duty · </b>${esc(p.interests)}</div>`:""}${p.phones[0]?`<div class="ph2">☎ ${esc(p.phones.join(" · "))}</div>`:""}</div></article>`;
    return `<section class="pg s4" style="--c:${c}"><div class="mast"><b>The MBM '01 Times</b><small><span>Vol. XXV · Silver Jubilee Edition</span><span>Jodhpur · December 2026</span><span>Page ${pg}</span></small></div><div class="sec">${esc(br)} Desk</div><div class="cols">${art(a,true)}${r.map(p=>art(p,false)).join("")}</div>${foot(pg,br)}</section>`; }
  if(S===5) return `<section class="pg s5" style="--c:${c}"><div class="hd"><span class="pl">✈︎</span><b>${esc(br)}</b><span>Boarding · MBM → Jodhpur 2026</span></div><div class="list">${list.map((p,i)=>`
   <div class="tk"><div class="main"><div class="band"><span>Silver Jubilee Express</span><span>${esc(br)}</span></div><div class="body"><div class="ph">${ph(p)}</div><div>
   <div class="lbl">Passenger</div><h2>${esc(p.name)}</h2><div class="grid"><div><div class="lbl">From</div>${esc(p.city)}</div><div><div class="lbl">To</div>Jodhpur</div><div style="grid-column:1/-1"><div class="lbl">Now</div>${esc(p.role)}</div></div></div></div>
   <p>${esc(p.bio)}</p></div><div class="stub"><div><div class="lbl">Seat</div><div class="big">${String(pg).padStart(2,"0")}${"ABC"[i]}</div></div>${p.family?`<div class="t"><div class="lbl">Travelling with</div>${esc(p.family)}</div>`:""}${p.interests?`<div class="t"><div class="lbl">In-flight</div>${esc(p.interests)}</div>`:""}${p.phones[0]?`<div class="t"><b>☎ ${esc(p.phones[0])}</b></div>`:""}</div></div>`).join("")}</div>${foot(pg,br)}</section>`;
  if(S===6) return `<section class="pg s6" style="--c:${c}"><div class="hd"><div class="dot">${NUM[br]}</div><b>${esc(br)}</b><span>${list.length} batchmates on this page</span></div><div class="list">${list.map(p=>`
   <div class="cd"><div class="top"><div class="av">${p.photo?`<img src="img/${p.photo}">`:`<div style="display:grid;place-items:center;background:#eee;font:800 26px Inter">${p.name.split(" ").map(w=>w[0]).slice(0,2).join("")}</div>`}</div><div><h2>${esc(p.name)}</h2><div class="h">${esc(p.role)}</div><div class="h">📍 ${esc(p.city)}</div></div>
   <div class="st"><div><b>25</b><span>years</span></div><div><b>'01</b><span>batch</span></div></div></div>
   <p>${esc(p.bio)}</p><div class="hl">${p.family?`<div><b>Family</b>${esc(p.family)}</div>`:""}${p.interests?`<div><b>Loves</b>${esc(p.interests)}</div>`:""}</div>
   <div class="tag">#MBM01 #${br.replace(/[^A-Za-z]/g,"")} ${p.phones[0]?" · 📞 "+esc(p.phones.join(" · ")):""}</div></div>`).join("")}</div>${foot(pg,br)}</section>`;
  return `<section class="pg s3" style="--c:${c}"><div class="hd"><div class="n">${NUM[br]}</div><div><span>Branch ${NUM[br]} · Batch of 2001</span><b>${esc(br)}</b></div></div><div class="list">${list.map(p=>`
   <article class="pr"><div class="ph">${ph(p)}<span class="c">📍 ${esc(p.city)}</span></div><div class="tx">
   <h2>${esc(p.name)}</h2><div class="role">${esc(p.role)}</div><p>${esc(p.bio)}</p>
   <div class="chips">${p.family?`<span><b>Family · </b>${esc(p.family)}</span>`:""}${p.interests?`<span><b>Loves · </b>${esc(p.interests)}</span>`:""}</div>
   ${p.phones[0]?`<span class="phn">📞 ${esc(p.phones.join(" · "))}</span>`:""}</div></article>`).join("")}</div>${foot(pg,br)}</section>`;
}
function albumPage(a){
  const br=ALB(a.branch), c=COL[br]||"#555", P=a.photos, n=P.length;
  const rows=Math.ceil((n+1)/3), rh=Math.floor((900-14*(rows-1))/rows);
  const rem=3*rows-(n+1); const cells=P.map((x,i)=>`<figure class="${i===0?"w":""}" style="${i===n-1&&rem?"grid-column:span "+(1+rem):""}"><img src="img/${x.img}"><figcaption>${esc(x.name)}</figcaption></figure>`).join("");
  if(S===1) return `<section class="pg s1" style="--c:${c}"><div class="tab">Family</div><div class="hd"><b>Family Album</b><span>${esc(br)}</span></div><div class="gal" style="grid-auto-rows:${rh}px">${cells}</div>${foot(a.page,"Family Album")}</section>`;
  if(S===2){ const r2=Math.ceil(n/3), RH=Math.floor(930/r2), IH=RH-80;
    return `<section class="pg s2" style="--c:${c}"><div class="hd"><b>Family Album</b><span>${esc(br)} ♥</span></div><div class="gal">${P.map((x,i)=>{ const col=i%3,row=Math.floor(i/3);
      return `<div class="pol" style="--w:210px;--h:${IH}px;--r:${[-4,3,-2,4,-3,2,-5,3,-1,4][i%10]}deg;left:${col*240+(row%2?12:0)}px;top:${row*RH+10}px"><img src="img/${x.img}"><i>${esc(x.name)}</i></div>`; }).join("")}</div>${foot(a.page,"Family Album")}</section>`; }
  if(S===4) return `<section class="pg s4" style="--c:${c}"><div class="mast"><b>The MBM '01 Times</b><small><span>Family Album Supplement</span><span>${esc(br)}</span><span>Page ${a.page}</span></small></div><div class="gal">${P.map(x=>`<figure><img src="img/${x.img}"><figcaption>${esc(x.name)} &amp; family</figcaption></figure>`).join("")}</div>${foot(a.page,"Family Album")}</section>`;
  if(S===5||S===6){ const rr=Math.ceil(n/3), hh=Math.floor((S===5?880:900)/rr)-(S===5?42:4);
    if(S===5) return `<section class="pg s5" style="--c:${c}"><div class="hd"><span class="pl">🎞</span><b>Family Album</b><span>${esc(br)}</span></div><div class="gal">${P.map(x=>`<figure><div style="height:${hh}px"><img src="img/${x.img}"></div><figcaption>${esc(x.name)}</figcaption></figure>`).join("")}</div>${foot(a.page,"Family Album")}</section>`;
    return `<section class="pg s6" style="--c:${c}"><div class="hd"><div class="dot">♥</div><b>Family Album</b><span>${esc(br)} · ${n} posts</span></div><div class="gal">${P.map(x=>`<figure style="height:${hh}px"><img src="img/${x.img}"><figcaption>${esc(x.name)}</figcaption></figure>`).join("")}</div>${foot(a.page,"Family Album")}</section>`; }
  const rows3=Math.ceil((n+1)/3), rh3=Math.floor((905-10*(rows3-1))/rows3);
  return `<section class="pg s3" style="--c:${c}"><div class="hd"><div class="n">♥</div><div><span>${esc(br)}</span><b>Family Album</b></div></div><div class="gal" style="grid-template-columns:repeat(3,1fr);grid-auto-rows:${rh3}px">${P.map((x,i)=>`<figure style="${i===0?"grid-column:span 2":(i===n-1&&(3*rows3-n-1)?"grid-column:span "+(1+3*rows3-n-1):"")}"><img src="img/${x.img}"><figcaption>${esc(x.name)}</figcaption></figure>`).join("")}</div>${foot(a.page,"Family Album")}</section>`;
}
