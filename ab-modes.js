// Extra ways to browse the alumni book: Faces wall, Stories, Cities, Guess who.
(function(){
const P=BOOK.profiles, $=id=>document.getElementById(id);
const E=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ini=p=>p.name.split(" ").map(w=>w[0]).slice(0,2).join("");
const face=(p,cls)=>p.photo?`<img class="${cls||""}" src="${SRC(p.photo)}" alt="" loading="lazy">`:`<span class="ini ${cls||""}">${E(ini(p))}</span>`;
const first=s=>{ const m=String(s||"").match(/^.{20,170}?[.!?](\s|$)/); return m?m[0].trim():String(s||"").slice(0,150)+"…"; };
const shuf=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const SRC=f=>/^data:/.test(f)?f:"img/"+f;
const open=p=>window.__ab&&window.__ab.openP(p.id);

/* ---------- mode tabs ---------- */
const MODES=[["book","📖 Book"],["faces","🧑‍🤝‍🧑 Faces"],["stories","▶ Stories"],["cities","🌍 Cities"],["quiz","🎯 Guess who"]];
const tabs=document.createElement("nav"); tabs.className="modes"; tabs.setAttribute("aria-label","Ways to browse");
tabs.innerHTML=MODES.map(([k,t])=>`<button type="button" data-m="${k}">${t}</button>`).join("");
document.querySelector(".bar .in").after(tabs);
const views={book:document.querySelector("main")};
["faces","cities","quiz"].forEach(k=>{ const s=document.createElement("section"); s.className="view"; s.id="v-"+k; s.hidden=true; document.body.insertBefore(s,$("layer")); views[k]=s; });
let mode="book";
function setMode(m){ if(m==="stories"){ stories(0,P); return; } mode=m;
  Object.entries(views).forEach(([k,v])=>v.hidden=k!==m);
  document.querySelector(".bar .styles").style.display=m==="book"?"":"none";
  $("chips").style.display=(m==="book")?"":"none";
  tabs.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.m===m));
  if(m==="faces") faces(); if(m==="cities") cities(); if(m==="quiz") quiz();
  if(m!=="book") history.replaceState(null,"","#"+m); else if(/^#(faces|cities|quiz)$/.test(location.hash)) history.replaceState(null,"",location.pathname);
  scrollTo({top:0});
}
tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>setMode(b.dataset.m));

/* ---------- Faces wall ---------- */
let fsort="branch";
function faces(){ const v=views.faces;
  const L=fsort==="shuffle"?shuf(P):fsort==="az"?P.slice().sort((a,b)=>a.name.localeCompare(b.name)):P;
  v.innerHTML=`<div class="vh"><div><h2>All ${P.length} faces</h2><p>Hover to see who it is, tap to open their story. The search box above filters the wall.</p></div>
   <div class="seg">${[["branch","By branch"],["az","A–Z"],["shuffle","🔀 Shuffle"]].map(([k,t])=>`<button type="button" data-s="${k}" class="${fsort===k?"on":""}">${t}</button>`).join("")}</div></div>
   <div class="legend">${Object.keys(COL).map(b=>`<span><i style="background:${COL[b]}"></i>${E(b)}</span>`).join("")}</div>
   <div class="wall" id="wall">${L.map((p,i)=>`<button type="button" class="fc" data-id="${p.id}" style="--c:${COL[p.branch]};animation-delay:${Math.min(i,60)*12}ms" aria-label="${E(p.name)}">${face(p)}<span class="tip"><b>${E(p.name)}</b>${E(p.city)}</span></button>`).join("")}</div>`;
  v.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{ fsort=b.dataset.s; faces(); });
  v.querySelectorAll(".fc").forEach(b=>b.onclick=()=>open(P.find(p=>p.id===b.dataset.id)));
  filterWall();
}
function filterWall(){ const w=$("wall"); if(!w) return; const v=($("q").value||"").toLowerCase().trim();
  w.querySelectorAll(".fc").forEach(b=>{ const p=P.find(x=>x.id===b.dataset.id); const hit=!v||[p.name,p.city,p.role,p.branch,p.bio,p.family,p.interests].join(" ").toLowerCase().includes(v); b.classList.toggle("dim",!hit); b.classList.toggle("lit",!!v&&hit); }); }
$("q").addEventListener("input",()=>{ if(mode==="faces"){ filterWall(); $("res").hidden=true; } if(mode==="cities"){ cities(); $("res").hidden=true; } });

/* ---------- Stories ---------- */
let st=null;
function stories(i,list){ closeStories(); const L=list||P; st={i,L,t:null,paused:false,start:0,left:0};
  const d=document.createElement("div"); d.className="story"; d.id="story"; d.innerHTML=`<div class="sbars">${L.map(()=>"<i><b></b></i>").join("")}</div><div class="sbody" id="sbody"></div>
   <div class="sbr">${["All",...Object.keys(COL)].map(b=>`<button type="button" data-b="${E(b)}">${b==="All"?"All":E(b.split(" ")[0])}</button>`).join("")}</div>
   <button class="sx" type="button" aria-label="Close stories">×</button><button class="snav p" type="button" aria-label="Previous">‹</button><button class="snav n" type="button" aria-label="Next">›</button>`;
  document.body.appendChild(d); document.body.style.overflow="hidden";
  d.querySelector(".sx").onclick=closeStories; d.querySelector(".snav.p").onclick=()=>sgo(-1); d.querySelector(".snav.n").onclick=()=>sgo(1);
  d.querySelectorAll(".sbr button").forEach(b=>b.onclick=e=>{ e.stopPropagation(); const br=b.dataset.b; stories(0,br==="All"?P:P.filter(p=>p.branch===br)); });
  const hold=on=>{ if(!st) return; st.paused=on; d.classList.toggle("held",on); if(on){ clearTimeout(st.t); st.left-=Date.now()-st.start; } else tick(st.left); };
  const bd=$("sbody"); bd.addEventListener("pointerdown",()=>hold(true)); bd.addEventListener("pointerup",()=>hold(false)); bd.addEventListener("pointerleave",()=>st&&st.paused&&hold(false));
  show(); }
function show(){ if(!st) return; const p=st.L[st.i], c=COL[p.branch];
  $("story").style.setProperty("--c",c);
  $("story").querySelectorAll(".sbars i").forEach((x,k)=>{ x.className=k<st.i?"done":k===st.i?"now":""; });
  $("sbody").innerHTML=`<div class="sbg" style="background-image:${p.photo?`url('${SRC(p.photo)}')`:"none"}"></div>
   <div class="scard"><div class="sph">${face(p)}</div><div class="sk">${E(p.branch)} · batch of 2001</div><h3>${E(p.name)}</h3><div class="sr2">${E(p.role)}</div><div class="sc">📍 ${E(p.city)}</div>
   <blockquote>${E(first(p.bio))}</blockquote>${p.interests?`<div class="sl">❤ ${E(p.interests)}</div>`:""}<button type="button" class="smore">Read full story</button></div>`;
  $("sbody").querySelector(".smore").onclick=e=>{ e.stopPropagation(); const q=p; closeStories(); open(q); };
  st.left=5500; tick(st.left); }
function tick(ms){ clearTimeout(st.t); st.start=Date.now(); const b=$("story").querySelector(".sbars i.now b"); if(b){ b.style.transition="none"; b.style.width=((1-ms/5500)*100)+"%"; requestAnimationFrame(()=>{ b.style.transition=`width ${ms}ms linear`; b.style.width="100%"; }); }
  st.t=setTimeout(()=>sgo(1),ms); }
function sgo(d){ if(!st) return; const n=st.i+d; if(n>=st.L.length){ closeStories(); return; } st.i=Math.max(0,n); show(); }
function closeStories(){ if(st) clearTimeout(st.t); st=null; const s=$("story"); if(s) s.remove(); document.body.style.overflow=""; }
addEventListener("keydown",e=>{ if(!st) return; if(e.key==="Escape") closeStories(); if(e.key==="ArrowRight"){ e.stopImmediatePropagation(); sgo(1); } if(e.key==="ArrowLeft"){ e.stopImmediatePropagation(); sgo(-1); } },true);

/* ---------- Cities ---------- */
// city name as printed -> [display city, locality]
const GROUP={"Gurgaon":["Delhi NCR","Gurugram"],"Gurugram":["Delhi NCR","Gurugram"],"Noida":["Delhi NCR","Noida"],"Greater Noida":["Delhi NCR","Greater Noida"],"Delhi":["Delhi NCR","Delhi"],
 "Fremont, California":["SF Bay Area","Fremont"],"Milpitas, California":["SF Bay Area","Milpitas"],"Pleasanton, California":["SF Bay Area","Pleasanton"],
 "Bangalore":["Bengaluru"],"Kekri, Ajmer":["Ajmer","Kekri"],"Ajmer, Rajasthan":["Ajmer"],"Kolkata / Jaipur":["Kolkata"],"Surat, Gujarat":["Surat"],"New Delhi":["Delhi NCR","Delhi"],"Delhi NCR":["Delhi NCR"],"Ghaziabad":["Delhi NCR","Ghaziabad"],"San Ramon, California, USA":["SF Bay Area","San Ramon"],"San Ramon, California":["SF Bay Area","San Ramon"],"Rajkot, Gujarat":["Rajkot"],"Alwar, Rajasthan":["Alwar"],"Sikar, Rajasthan":["Sikar"],"Jaipur, Rajasthan":["Jaipur"],"Khetri Nagar, Jhunjhunu":["Khetri Nagar"],"Gayaji, Bihar":["Gaya"],"Ahmedabad / Jodhpur":["Ahmedabad"],"Navi Mumbai":["Mumbai","Navi Mumbai"],"Dallas, Texas (USA)":["Dallas"],"Edison, New Jersey":["New Jersey","Edison"],"New Jersey, USA":["New Jersey"],"Columbus, Ohio":["Columbus"],"Bentonville, Arkansas":["Bentonville"],"Andover, USA":["Andover"],"Aarhus, Denmark":["Aarhus"],"Melbourne, Australia":["Melbourne"],"Orlando, Florida":["Orlando"]};
const cityOf=c=>{ const g=GROUP[c]; return g?g[0]:c.replace(/, (Texas|Indiana|USA|UK|Netherlands|Australia)$/,""); };
const locOf=c=>{ const g=GROUP[c]; return g&&g[1]?g[1]:null; };
const RAJ=["Jaipur","Jodhpur","Udaipur","Bhilwara","Sri Ganganagar","Dholpur","Sikar","Ajmer","Bikaner","Kota","Alwar","Khetri Nagar","Suratgarh","Barmer","Pali","Nagaur","Jhunjhunu","Chittorgarh","Banswara"];
const ABROAD={"SF Bay Area":"United States","Houston":"United States","Dallas":"United States","The Woodlands":"United States","Philadelphia":"United States","New Jersey":"United States","New York":"United States","Carmel":"United States",
 "Bourne":"United Kingdom","Cheltenham":"United Kingdom","Wokingham":"United Kingdom","Veldhoven":"Europe","Amsterdam":"Europe","Melbourne":"Asia-Pacific","Columbus":"United States","Bentonville":"United States","Andover":"United States","San Ramon":"United States","Aarhus":"Europe","Singapore":"Asia-Pacific","Michigan":"United States","Orlando":"United States","Reading":"United Kingdom"};
const region=c=>RAJ.includes(c)?"Rajasthan":ABROAD[c]||"Rest of India";
const TAG={"Jaipur":"The Pink City","Jodhpur":"Home ground · The Blue City","Udaipur":"City of Lakes","Bikaner":"Junagarh & bhujia","Ajmer":"Dargah city","Kota":"Coaching capital","Mumbai":"Gateway of India","Bengaluru":"Garden City","Pune":"Oxford of the East","Hyderabad":"Charminar & biryani","Delhi NCR":"India Gate & beyond","Kolkata":"City of Joy","Ahmedabad":"Sabarmati riverfront","Surat":"Diamond city","Prayagraj":"Sangam city","Belagavi":"Gateway to Goa","SF Bay Area":"Golden Gate & Silicon Valley","New York":"The Big Apple","Houston":"Space City","Dallas":"Big D","Philadelphia":"City of Brotherly Love","Amsterdam":"Canals & bikes","Melbourne":"Trams & coffee","Cheltenham":"Regency spa town","Wokingham":"Berkshire market town","Bourne":"Lincolnshire town","Veldhoven":"Brainport Eindhoven","New Jersey":"The Garden State","The Woodlands":"Forest city, Texas","Carmel":"Roundabout capital, Indiana"};
// ---- illustrated scenes (SVG, viewBox 0 0 400 220) ----
const SKY={Rajasthan:["#FFB36B","#FFE3B3","#E9B26A"],"Rest of India":["#7CC6F2","#DDF1FF","#8DBF6A"],"United States":["#5B8DEF","#CFE0FF","#6E8FA8"],"United Kingdom":["#9FB6CE","#E6EEF6","#86A36B"],Europe:["#6FA8DC","#E3F0FB","#7FA0B8"],"Asia-Pacific":["#4FB3E8","#D6F0FF","#C9A86B"]};
const rnd=s=>{ let x=0; for(const ch of s) x=(x*31+ch.charCodeAt(0))>>>0; return ()=>((x=(x*16807)%2147483647)/2147483647); };
function skyline(r,col,base,hmin,hmax){ let s="",x=0; while(x<400){ const w=18+r()*30,h=hmin+r()*(hmax-hmin); s+=`<rect x="${x.toFixed(0)}" y="${(base-h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${col}"/>`;
  for(let wy=base-h+8;wy<base-6;wy+=12) for(let wx=x+5;wx<x+w-6;wx+=9) if(r()>.45) s+=`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="4" height="5" fill="#FFF3C4" opacity=".55"/>`; x+=w+2; } return s; }
const sun=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".9"/>`;
const LM={
 "Jaipur":()=>{ let s=`<rect x="120" y="70" width="160" height="150" fill="#E8826B"/>`; for(let row=0;row<6;row++){ const y=78+row*23, inset=row<2?(2-row)*0:0; for(let c=0;c<7;c++) s+=`<path d="M${130+c*21} ${y+18} v-10 a6 6 0 0 1 12 0 v10z" fill="#B54B3A"/>`; }
   for(let k=0;k<5;k++) s+=`<path d="M${128+k*36} 70 l14 -26 l14 26z" fill="#D9705A"/><circle cx="${142+k*36}" cy="42" r="4" fill="#F2C766"/>`; return s+`<rect x="0" y="205" width="400" height="15" fill="#C98A5A"/>`; },
 "Jodhpur":()=>{ let s=`<path d="M0 150 Q80 95 170 110 T400 120 V220 H0z" fill="#B07A4A"/><path d="M95 112 h170 v-22 h-14 v-10 h-12 v10 h-20 v-14 h-12 v14 h-30 v-10 h-12 v10 h-20 v-16 h-12 v16 h-16 v-6 h-12 z" fill="#8C5634"/>`;
   const r=rnd("jod"); for(let i=0;i<26;i++){ const x=(i*16)%400, y=165+(i%3)*14; s+=`<rect x="${x}" y="${y}" width="${14+r()*10}" height="${18+r()*10}" fill="${["#4A86C8","#6FA3DC","#3B6FB0","#8DB8E8"][i%4]}"/>`; } return s; },
 "Udaipur":()=>`<rect x="0" y="160" width="400" height="60" fill="#5FA8C9"/><rect x="80" y="95" width="240" height="65" fill="#F4EDE1"/>${[0,1,2,3,4,5].map(k=>`<path d="M${95+k*38} 95 a14 14 0 0 1 28 0z" fill="#E6D8C3"/><rect x="${100+k*38}" y="112" width="18" height="26" rx="9" fill="#C9B79C"/>`).join("")}<rect x="80" y="162" width="240" height="40" fill="#F4EDE1" opacity=".25"/>`,
 "Mumbai":()=>`<rect x="0" y="165" width="400" height="55" fill="#3E7FB0"/><rect x="130" y="70" width="140" height="100" fill="#D9C09A"/><path d="M175 170 v-48 a25 25 0 0 1 50 0 v48z" fill="#8D6E4E"/><rect x="122" y="60" width="156" height="14" fill="#C9AE86"/>${[0,1,2,3].map(k=>`<rect x="${128+k*44}" y="40" width="12" height="22" fill="#C9AE86"/><circle cx="${134+k*44}" cy="38" r="7" fill="#C9AE86"/>`).join("")}<path d="M0 185 q50 -8 100 0 t100 0 t100 0 t100 0" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/>`,
 "Bengaluru":()=>`<rect x="40" y="110" width="320" height="95" fill="#E9E1D2"/>${Array.from({length:12},(_,k)=>`<rect x="${58+k*25}" y="122" width="9" height="70" fill="#CFC3AE"/>`).join("")}<rect x="40" y="104" width="320" height="10" fill="#D6CBB6"/><rect x="170" y="70" width="60" height="38" fill="#E9E1D2"/><path d="M168 72 a32 32 0 0 1 64 0z" fill="#D6CBB6"/><circle cx="200" cy="36" r="4" fill="#F2C766"/><rect x="0" y="205" width="400" height="15" fill="#6FAE5A"/>${[20,370].map(x=>`<circle cx="${x}" cy="180" r="26" fill="#4E9445"/>`).join("")}`,
 "Delhi NCR":()=>`${skyline(rnd("ncr"),"#9AA9C2",205,30,90)}<path d="M150 205 V90 h100 v115 h-26 v-60 a24 24 0 0 0 -48 0 v60z" fill="#C98A5A"/><rect x="142" y="78" width="116" height="14" fill="#B57A4D"/><rect x="170" y="62" width="60" height="18" fill="#B57A4D"/><path d="M188 62 a12 8 0 0 1 24 0z" fill="#A86E44"/>`,
 "SF Bay Area":()=>`<rect x="0" y="165" width="400" height="55" fill="#3D7FB3"/><rect x="0" y="150" width="400" height="8" fill="#C0462E"/>${[95,285].map(x=>`<rect x="${x}" y="40" width="14" height="135" fill="#C0462E"/><rect x="${x-4}" y="70" width="22" height="6" fill="#A83B26"/><rect x="${x-4}" y="105" width="22" height="6" fill="#A83B26"/>`).join("")}<path d="M0 60 Q50 145 102 42 Q195 140 292 42 Q345 145 400 60" stroke="#C0462E" stroke-width="4" fill="none"/>${Array.from({length:30},(_,k)=>{const x=6+k*13.3;return `<line x1="${x}" y1="150" x2="${x}" y2="${x<102?60+(x/102)*-18+ (102-x)*0.85:x<292?140-Math.sin((x-102)/190*Math.PI)*98:60+(400-x)*.85}" stroke="#C0462E" stroke-width="1.2"/>`;}).join("")}<path d="M0 120 q60 -30 120 -6" fill="#8FA7A0" opacity=".6"/>`,
 "Hyderabad":()=>`<rect x="140" y="95" width="120" height="110" fill="#E3D3B6"/><path d="M178 205 v-50 a22 22 0 0 1 44 0 v50z" fill="#B49A72"/>${[130,256].map(x=>`<rect x="${x}" y="40" width="14" height="165" fill="#D8C5A3"/><circle cx="${x+7}" cy="36" r="9" fill="#D8C5A3"/>`).join("")}<rect x="140" y="88" width="120" height="10" fill="#CBB48D"/>`,
 "Kolkata":()=>`<rect x="0" y="170" width="400" height="50" fill="#5C8FA8"/><rect x="0" y="150" width="400" height="8" fill="#6B7A86"/>${[80,320].map(x=>`<path d="M${x-30} 155 L${x} 50 L${x+30} 155" stroke="#6B7A86" stroke-width="7" fill="none"/>`).join("")}<path d="M50 155 L80 50 L200 120 L320 50 L350 155" stroke="#6B7A86" stroke-width="5" fill="none"/>${Array.from({length:18},(_,k)=>`<line x1="${50+k*17}" y1="155" x2="${50+k*17+8}" y2="${110}" stroke="#7C8B96" stroke-width="2"/>`).join("")}`,
 "New York":()=>`${skyline(rnd("nyc"),"#6C7FA6",205,50,150)}<rect x="185" y="20" width="30" height="185" fill="#56688F"/><path d="M190 20 l10 -16 l10 16z" fill="#56688F"/><rect x="198" y="0" width="4" height="8" fill="#56688F"/>`,
 "Amsterdam":()=>`<rect x="0" y="180" width="400" height="40" fill="#4C86B3"/>${Array.from({length:8},(_,k)=>{const x=k*50,c=["#B5523B","#7A4E3A","#D9A05B","#5E6F80"][k%4];return `<path d="M${x+4} 180 V90 l8 -8 v-10 h8 v-8 h14 v8 h8 v10 l8 8 V180z" fill="${c}"/>${[0,1,2,3].map(r=>`<rect x="${x+14}" y="${100+r*20}" width="8" height="12" fill="#F4E9D8"/><rect x="${x+28}" y="${100+r*20}" width="8" height="12" fill="#F4E9D8"/>`).join("")}`;}).join("")}`,
 "Melbourne":()=>`${skyline(rnd("mel"),"#6F8FAF",190,40,120)}<rect x="0" y="190" width="400" height="30" fill="#5C6B73"/><rect x="120" y="160" width="150" height="30" rx="8" fill="#3E8E5C"/>${[0,1,2,3,4].map(k=>`<rect x="${130+k*27}" y="166" width="18" height="12" fill="#DDEFE4"/>`).join("")}<line x1="0" y1="152" x2="400" y2="152" stroke="#333" stroke-width="1.5"/>`
};
LM["Veldhoven"]=LM["Amsterdam"];
LM["Pune"]=()=>`<path d="M0 150 Q100 120 200 140 T400 130 V220 H0z" fill="#7FAE6A"/><rect x="90" y="95" width="220" height="110" fill="#B9855A"/>${Array.from({length:12},(_,k)=>`<rect x="${90+k*19}" y="85" width="11" height="12" fill="#B9855A"/>`).join("")}<path d="M170 205 v-60 a30 30 0 0 1 60 0 v60z" fill="#5E3B22"/>${[78,300].map(x=>`<rect x="${x}" y="80" width="22" height="125" fill="#A87449"/><path d="M${x-2} 80 h26 l-13 -14z" fill="#A87449"/>`).join("")}`;
function genericScene(c,reg){ const r=rnd(c), s=SKY[reg]||SKY["Rest of India"];
  if(reg==="Rajasthan") return `<path d="M0 175 Q100 140 200 170 T400 160 V220 H0z" fill="#E2B479"/><path d="M0 195 Q120 170 230 190 T400 185 V220 H0z" fill="#D49F62"/><g fill="#C27E52"><rect x="${150+r()*60}" y="128" width="70" height="8"/>${[0,1,2,3].map(k=>`<rect x="${155+k*20}" y="136" width="6" height="34"/>`).join("")}<path d="M${150+0} 128 a35 30 0 0 1 70 0z" transform="translate(${(r()*60).toFixed(0)},0)"/></g>`;
  if(reg==="United Kingdom") return `<rect x="0" y="190" width="400" height="30" fill="#7FA05E"/>${Array.from({length:6},(_,k)=>{const x=k*68+8,c=["#B5523B","#C9B79C","#8C5A3C"][k%3];return `<rect x="${x}" y="130" width="56" height="62" fill="${c}"/><path d="M${x-4} 132 l32 -30 l32 30z" fill="#4E4A52"/><rect x="${x+22}" y="165" width="12" height="27" fill="#3B3A40"/><rect x="${x+8}" y="142" width="10" height="12" fill="#F4E9D8"/><rect x="${x+38}" y="142" width="10" height="12" fill="#F4E9D8"/>`;}).join("")}`;
  return skyline(r,reg==="United States"?"#6D80A3":"#8FA0B5",205,25,reg==="Rest of India"?80:110)+`<rect x="0" y="205" width="400" height="15" fill="${s[2]}"/>`; }
function cityArt(c){ const reg=region(c), s=SKY[reg]||SKY["Rest of India"], id="g"+c.replace(/[^a-z]/gi,"");
  return `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient></defs>
   <rect width="400" height="220" fill="url(#${id})"/>${sun(58,48,22,reg==="Rajasthan"?"#FFF1C9":"#FFFFFF")}${(LM[c]||(()=>genericScene(c,reg)))()}</svg>`; }
let pickCity=null;
function cities(){ const v=views.cities, q=($("q").value||"").toLowerCase().trim();
  const by={}; P.forEach(p=>{ const c=cityOf(p.city); (by[c]=by[c]||[]).push(p); });
  const R={}; Object.entries(by).forEach(([c,L])=>{ (R[region(c)]=R[region(c)]||[]).push([c,L]); });
  const order=["Rajasthan","Rest of India","United States","United Kingdom","Europe","Asia-Pacific"];
  const abroad=P.filter(p=>ABROAD[cityOf(p.city)]).length, jod=(by["Jodhpur"]||[]).length;
  const locs=L=>{ const m={}; L.forEach(p=>{ const l=locOf(p.city); if(l) m[l]=(m[l]||0)+1; }); const e=Object.entries(m).sort((a,b)=>b[1]-a[1]); return e.length>1?e.map(([k,n])=>`${E(k)} ${n}`).join(" · "):""; };
  v.innerHTML=`<div class="cwrap"><div class="vh"><div><h2>Where the batch lives now</h2><p>${Object.keys(by).length} cities, ${abroad} batchmates abroad, ${jod} still in Jodhpur. Tap a city to see who's there.</p></div>
   <div class="cstats"><span><b>${P.length-abroad}</b>in India</span><span><b>${abroad}</b>abroad</span><span><b>${order.filter(r=>R[r]).length}</b>regions</span></div></div>
   ${order.filter(r=>R[r]).map(r=>{ const L=R[r].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0])), n=L.reduce((s,x)=>s+x[1].length,0);
    return `<section class="reg2"><div class="rh2"><h3>${r}</h3><span>${n} batchmate${n>1?"s":""}</span></div><div class="cgrid">${L.map(([c,ps])=>{ const hit=!q||c.toLowerCase().includes(q)||ps.some(p=>(p.name+" "+p.city).toLowerCase().includes(q)), big=ps.length>=6, lc=locs(ps);
      return `<button type="button" class="cc ${big?"big":""} ${pickCity===c?"on":""} ${hit?"":"dim"}" data-c="${E(c)}"><span class="art">${cityArt(c)}<i class="cnt">${ps.length}</i></span>
       <span class="ct"><b>${E(c)}</b><small>${E(TAG[c]||r)}</small>${lc?`<em>${lc}</em>`:""}<span class="ff">${ps.slice(0,big?6:3).map(p=>face(p)).join("")}${ps.length>(big?6:3)?`<span class="more">+${ps.length-(big?6:3)}</span>`:""}</span></span></button>`; }).join("")}</div></section>`; }).join("")}
   <div class="who" id="who"></div><p class="ccred">City scenes are illustrations.</p></div>`;
  v.querySelectorAll(".cc").forEach(b=>b.onclick=()=>{ pickCity=pickCity===b.dataset.c?null:b.dataset.c; cities(); if(pickCity) $("who").scrollIntoView({behavior:"smooth",block:"nearest"}); });
  if(pickCity&&by[pickCity]) $("who").innerHTML=`<h3>${E(pickCity)} · ${by[pickCity].length}</h3><div class="ppl">${by[pickCity].map(p=>`<button type="button" class="pp" data-id="${p.id}" style="--c:${COL[p.branch]}">${face(p)}<span><b>${E(p.name)}</b>${E(p.role)}${locOf(p.city)?`<br><i>📍 ${E(locOf(p.city))}</i>`:""}</span></button>`).join("")}</div>`;
  v.querySelectorAll(".pp").forEach(b=>b.onclick=()=>open(P.find(p=>p.id===b.dataset.id)));
}

/* ---------- Guess who ---------- */
let Z={score:0,streak:0,best:0,n:0,cur:null};
try{ Z.best=+localStorage.getItem("abBest")||0; }catch(e){}
function quiz(){ const v=views.quiz, pool=P.filter(p=>p.photo), p=pool[Math.floor(Math.random()*pool.length)];
  const same=shuf(P.filter(x=>x!==p&&x.branch===p.branch)), other=shuf(P.filter(x=>x!==p&&x.branch!==p.branch));
  const opts=shuf([p,...same.concat(other).slice(0,3)]); Z.cur=p; Z.n++;
  v.innerHTML=`<div class="vh"><div><h2>Guess who?</h2><p>25 years changes a face. Pick the right name. Hints get clearer the longer you wait.</p></div>
   <div class="score"><span>Score <b>${Z.score}</b></span><span>Streak <b>${Z.streak}🔥</b></span><span>Best <b>${Z.best}</b></span></div></div>
   <div class="qz"><div class="qph" id="qph">${face(p)}<div class="hint" id="hint">Hint: ${E(p.branch)}</div></div>
   <div class="qo">${opts.map(o=>`<button type="button" data-id="${o.id}">${E(o.name)}</button>`).join("")}<div class="qm" id="qm" role="status" aria-live="polite"></div></div></div>`;
  const img=$("qph").querySelector("img"); let blur=14; if(img){ img.style.filter=`blur(${blur}px)`; Z.timer=setInterval(()=>{ blur=Math.max(0,blur-2); img.style.filter=`blur(${blur}px)`; if(blur===6) $("hint").textContent="Hint: lives in "+p.city; if(blur<=0) clearInterval(Z.timer); },900); }
  v.querySelectorAll(".qo button").forEach(b=>b.onclick=()=>{ clearInterval(Z.timer); if(img) img.style.filter="none";
    const ok=b.dataset.id===p.id; v.querySelectorAll(".qo button").forEach(x=>{ x.disabled=true; if(x.dataset.id===p.id) x.classList.add("ok"); }); if(!ok) b.classList.add("bad");
    if(ok){ Z.score+=10+Math.round(blur*2); Z.streak++; if(Z.score>Z.best){ Z.best=Z.score; try{localStorage.setItem("abBest",Z.best);}catch(e){} } confetti(); } else Z.streak=0;
    $("qm").innerHTML=`${ok?"✅ Correct!":"❌ That's "+E(p.name)+"."} <button type="button" id="qn">Next face →</button> <button type="button" id="qr">Read their story</button>`;
    $("qn").onclick=quiz; $("qr").onclick=()=>open(p); $("qn").focus(); });
}
function confetti(){ if(matchMedia("(prefers-reduced-motion: reduce)").matches) return; const box=document.createElement("div"); box.className="conf"; const cs=Object.values(COL).concat(["#F2B84B","#fff"]);
  box.innerHTML=Array.from({length:60},(_,i)=>`<i style="left:${Math.random()*100}%;background:${cs[i%cs.length]};animation-delay:${Math.random()*.3}s;transform:rotate(${Math.random()*360}deg)"></i>`).join(""); document.body.appendChild(box); setTimeout(()=>box.remove(),1800); }

/* ---------- filter by location ---------- */
(function(){
  const st=document.createElement("style");
  st.textContent=`.locf{position:relative;flex:0 1 auto}
.locf select{appearance:none;-webkit-appearance:none;font:700 14px Inter;color:var(--ink);background:var(--p);border:1px solid var(--line);border-radius:12px;padding:11px 34px 11px 36px;cursor:pointer;max-width:220px}
.locf select:focus{outline:2px solid var(--acc);outline-offset:1px}
.locf:before{content:"📍";position:absolute;left:12px;top:10px;pointer-events:none}
.locf:after{content:"▾";position:absolute;right:13px;top:10px;color:var(--ink2);pointer-events:none}
.locf.on select{border-color:var(--acc);color:var(--acc)}
.lp{position:fixed;inset:0;z-index:35;background:rgba(8,6,4,.72);backdrop-filter:blur(6px);display:flex;justify-content:center;align-items:flex-start;overflow:auto;padding:24px 16px;animation:fade .2s}
.lp .in{width:min(980px,100%);background:var(--g);border:1px solid var(--line);border-radius:20px;padding:20px;box-shadow:0 30px 80px rgba(0,0,0,.6)}
.lp .hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}
.lp h2{font:900 clamp(24px,4vw,34px)/1.1 "Playfair Display",serif;margin:0}.lp h2 em{color:var(--acc);font-style:normal}
.lp .sub{color:var(--ink2);font:500 14px Inter;margin:4px 0 0}
.lp .x{flex:none;width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:var(--p);color:var(--ink);font-size:20px;cursor:pointer}
.lp .loc{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}
.lp .loc button{font:700 12.5px Inter;color:var(--ink2);background:var(--p);border:1px solid var(--line);border-radius:999px;padding:6px 11px;cursor:pointer}
.lp .loc button.on{color:var(--g);background:var(--acc);border-color:var(--acc)}
.lp .grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr))}
.lp .pc{display:flex;gap:10px;align-items:center;text-align:left;background:var(--p);border:1px solid var(--line);border-left:4px solid var(--c);border-radius:14px;padding:10px;color:var(--ink);cursor:pointer;transition:transform .15s}
.lp .pc:hover{transform:translateY(-2px);border-color:var(--c)}
.lp .pc img,.lp .pc .ini{width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:50% 20%;flex:none;background:#3a3129;display:grid;place-items:center;font-weight:800}
.lp .pc b{display:block;font:800 15px/1.2 Inter}.lp .pc small{display:block;color:var(--ink2);font:500 12.5px/1.35 Inter;margin-top:2px}
.lp .pc i{display:block;font:700 11px Inter;font-style:normal;color:var(--c);margin-top:3px;filter:brightness(1.15)}
@media(max-width:600px){.locf{flex:1 1 100%}.locf select{max-width:none;width:100%}}`;
  document.head.appendChild(st);
  const by={}; P.forEach(p=>{ const c=cityOf(p.city); (by[c]=by[c]||[]).push(p); });
  const order=["Rajasthan","Rest of India","United States","United Kingdom","Europe","Asia-Pacific"];
  const R={}; Object.keys(by).forEach(c=>{ (R[region(c)]=R[region(c)]||[]).push(c); });
  const abroad=P.filter(p=>ABROAD[cityOf(p.city)]);
  const wrap=document.createElement("label"); wrap.className="locf"; wrap.title="Filter by location";
  wrap.innerHTML=`<span class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Filter by location</span><select id="locsel"><option value="">All locations</option>`+
    order.filter(r=>R[r]).map(r=>{ const cs=R[r].sort((a,b)=>by[b].length-by[a].length||a.localeCompare(b)), n=cs.reduce((s,c)=>s+by[c].length,0);
      return `<optgroup label="${E(r)}">`+(cs.length>1?`<option value="r:${E(r)}">All of ${E(r)} (${n})</option>`:"")+cs.map(c=>`<option value="c:${E(c)}">${E(c)} (${by[c].length})</option>`).join("")+`</optgroup>`; }).join("")+
    `<optgroup label="Abroad"><option value="a:">Everyone abroad (${abroad.length})</option></optgroup></select>`;
  document.querySelector(".bar .sr").after(wrap);
  const sel=$("locsel");
  const pick=v=>{ if(!v) return null; const [k,x]=[v.slice(0,1),v.slice(2)];
    if(k==="c"&&by[x]) return {t:x,L:by[x]}; if(k==="r"&&R[x]) return {t:x,L:P.filter(p=>region(cityOf(p.city))===x)}; if(k==="a") return {t:"abroad",L:abroad}; return null; };
  function close(){ const o=$("lp"); if(o) o.remove(); sel.value=""; wrap.classList.remove("on"); document.body.style.overflow=""; if(/^#loc=/.test(location.hash)) history.replaceState(null,"",location.pathname); }
  function show(v){ const r=pick(v); if(!r){ close(); return; } sel.value=v; wrap.classList.add("on");
    const L=r.L.slice().sort((a,b)=>a.name.localeCompare(b.name)), sub={};
    L.forEach(p=>{ const l=locOf(p.city)||(r.t===cityOf(p.city)?null:cityOf(p.city)); if(l) sub[l]=(sub[l]||0)+1; });
    let o=$("lp"); if(!o){ o=document.createElement("div"); o.id="lp"; o.className="lp"; document.body.appendChild(o); }
    document.body.style.overflow="hidden";
    const where=r.t==="abroad"?"abroad":"in <em>"+E(r.t)+"</em>";
    o.innerHTML=`<div class="in" role="dialog" aria-label="Batchmates by location"><div class="hd"><div><h2>${L.length} batchmate${L.length===1?"":"s"} ${where}</h2><p class="sub">Tap anyone to read their story.</p></div><button type="button" class="x" aria-label="Close">✕</button></div>
      ${Object.keys(sub).length>1?`<div class="loc"><button type="button" class="on" data-l="">All (${L.length})</button>${Object.entries(sub).sort((a,b)=>b[1]-a[1]).map(([l,n])=>`<button type="button" data-l="${E(l)}">${E(l)} (${n})</button>`).join("")}</div>`:""}
      <div class="grid">${L.map(p=>`<button type="button" class="pc" style="--c:${COL[p.branch]}" data-id="${p.id}" data-l="${E(locOf(p.city)||cityOf(p.city))}">${face(p)}<span><b>${E(p.name)}</b><small>${E(p.role)}</small><i>${E(p.city)} · ${E(p.branch)}</i></span></button>`).join("")}</div></div>`;
    o.querySelector(".x").onclick=close; o.onclick=e=>{ if(e.target===o) close(); };
    o.querySelectorAll(".pc").forEach(b=>b.onclick=()=>open(P.find(p=>p.id===b.dataset.id)));
    o.querySelectorAll(".loc button").forEach(b=>b.onclick=()=>{ o.querySelectorAll(".loc button").forEach(x=>x.classList.toggle("on",x===b)); const l=b.dataset.l; o.querySelectorAll(".pc").forEach(c=>c.hidden=!!l&&c.dataset.l!==l); });
    history.replaceState(null,"","#loc="+encodeURIComponent(v));
  }
  sel.onchange=()=>show(sel.value);
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&$("lp")&&!document.querySelector(".mod")) close(); });
  const m=location.hash.match(/^#loc=(.+)$/); if(m) setTimeout(()=>show(decodeURIComponent(m[1])),300);
})();

/* ---------- start ---------- */
const h=location.hash.slice(1); setMode(["faces","cities","quiz"].includes(h)?h:"book");
})();
