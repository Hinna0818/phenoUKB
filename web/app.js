const $=s=>document.querySelector(s), app=$("#app"), modal=$("#modal")
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const num=x=>x.toLocaleString("en-US"), clean=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim()
const text=s=>String(s||"").replaceAll("_"," ").replace(/^./,c=>c.toUpperCase())
const group=(rows,key)=>{const m=new Map;for(const r of rows){const k=r[key];if(!m.has(k))m.set(k,[]);m.get(k).push(r)}return m}
const by=(rows,key)=>new Map(rows.map(r=>[r[key],r]))
const uniq=arr=>Array.from(new Set(arr))
const sources={ukbanalytica_curated:"Curated",pomegranate:"Pomegranate",ukb_direct_icd:"Literature"}
const systems={ICD10:"ICD-10",ICD9:"ICD-9",OPCS4:"OPCS-4",UKB_Algorithm:"UKB Algorithm","Read2|CTV3":"Read2 / CTV3"}
const systemName=k=>systems[k]||k.replace("UKB_Coding","UKB Coding ")
const dataSource={hospital:"Hospital",death_registry:"Death registry",self_report:"Self-report",cancer_registry:"Cancer registry",first_occurrence:"First Occurrence",algorithm:"Algorithm",gp_clinical:"Primary care",self_report_operation:"Self-reported operation",self_report_cancer:"Self-reported cancer",questionnaire:"Questionnaire"}
const feature=['copd','type_2_diabetes','myocardial_infarction','asthma','hypertension','ckd','alzheimers_disease','mace','depression','atrial_fibrillation','ischaemic_stroke','rheumatoid_arthritis']
const rank=p=>feature.includes(p.phenotype_id)?feature.indexOf(p.phenotype_id):feature.length
const srcIcon={pomegranate:"node",ukbanalytica_curated:"verified",ukb_direct_icd:"book"}
const badge=s=>`<span class="badge ${s}">${icon(srcIcon[s],14)}${sources[s]}</span>`
const opt=(value,label,current)=>`<option value="${esc(value)}" ${value===current?"selected":""}>${esc(label)}</option>`
const select=(id,title,items,current,ic="")=>`<label class="select">${ic?icon(ic,16):""}<select id="${id}" aria-label="${esc(title)}">${items.map(([k,v])=>opt(k,v,current)).join("")}</select>${icon("down",15)}</label>`
const fileBtn=(type,id,label,cls="btn")=>`<button class="${cls}" data-file="${type}" data-id="${esc(id)}">${icon("download",16)}${esc(label)}</button>`
const ruleKey=r=>[r.definition_id,r.branch_id,r.code_index].join("/")
const ruleCode=r=>r.code??"Field "+r.field_id
const timing=r=>r.role==="history_only"?"History only":r.role==="screening_only"?"Screening only":r.event_type==="prevalent"?"Prevalent only":"Any time"
let tables,release,T,defs,concepts,categories,refBy,byConcept,rules,refs,links,branches,aliases,gp,allSystems
let lookup,codeLookup,joined,route="",state={},context=[],lastList="#explore",restoredY=0,activeRules=[],filteredRefs=[]
const rows=(name,id)=>T[name].filter(r=>r.definition_id===id)
const record=(k,arr)=>Object.fromEntries(tables[k].columns.map((c,i)=>[c,arr[i]]))
function prepare(snapshot){
  tables=snapshot.tables;release=snapshot.release;T={}
  for(const [k,t] of Object.entries(tables)) T[k]=t.rows.map(r=>record(k,r))
  defs=by(T.definitions,"definition_id")
  concepts=by(T.phenotypes,"phenotype_id")
  categories=by(T.categories,"category_id")
  refBy=by(T.references,"reference_id")
  byConcept=group(T.definitions,"phenotype_id")
  aliases=group(T.aliases,"phenotype_id")
  branches=new Map(T.branches.map(b=>[b.definition_id+"/"+b.branch_id,b]))
  gp=new Map
  for(const r of T.gp_mappings){const k=ruleKey(r);if(!gp.has(k))gp.set(k,[]);gp.get(k).push(r.system)}
  joined=T.rules.map(r=>({...r,...branches.get(r.definition_id+"/"+r.branch_id),phenotype_id:defs.get(r.definition_id).phenotype_id}))
  rules=group(joined,"definition_id")
  refs=group(T.definition_references.map(r=>({...r,...refBy.get(r.reference_id)})),"definition_id")
  links=new Map
  for(const r of T.rule_references){const k=ruleKey(r);if(!links.has(k))links.set(k,[]);links.get(k).push(r)}
  for(const d of defs.values()) {
    const id=d.definition_id
    rules.get(id).sort((a,b)=>Object.keys(dataSource).indexOf(a.data_source)-Object.keys(dataSource).indexOf(b.data_source)||a.branch_id.localeCompare(b.branch_id)||a.code_index-b.code_index)
    refs.get(id).sort((a,b)=>(b.evidence_role==="code_definition")-(a.evidence_role==="code_definition")||a.citation.localeCompare(b.citation))
  }
  const sys=r=>gp.get(ruleKey(r))||[r.code_system]
  allSystems=uniq(joined.flatMap(sys)).sort((a,b)=>a.localeCompare(b,"en",{numeric:true}))
  lookup=new Map; codeLookup=new Map
  for(const d of defs.values()){
    const pid=d.phenotype_id,p=concepts.get(pid)
    const terms=[pid,p.preferred_name,...(aliases.get(pid)||[]).filter(a=>a.definition_id===d.definition_id).map(a=>a.alias),d.abbreviation,d.source_name,d.source_id,d.definition_id].filter(Boolean).map(clean)
    lookup.set(d.definition_id,{terms,systems:new Set(rules.get(d.definition_id).flatMap(sys))})
  }
  for(const r of joined){
    const values=[r.code,r.code_raw,r.code_normalized].filter(Boolean)
    if(r.code_raw&&["ICD10","ICD9","OPCS4"].includes(r.code_system))values.push(compactCode(r.code_raw))
    for(const v of uniq(values)){
      if(!codeLookup.has(v))codeLookup.set(v,[])
      codeLookup.get(v).push(r)
    }
  }
}
const systemsFor=r=>gp.get(ruleKey(r))||[r.code_system]
const fieldPairs=r=>Object.entries(r).filter(([k,v])=>k.endsWith("field_id")&&v!=null)
function codeHits(q,system=""){
  if(!q)return []
  const raw=codeLookup.get(q)||[]
  const upper=q.toUpperCase(),simple=compactCode(q)
  const extra=uniq([upper,simple]).filter(v=>v!==q).flatMap(v=>codeLookup.get(v)||[]).filter(r=>["ICD9","ICD10","OPCS4"].includes(r.code_system))
  return uniq([...raw,...extra]).filter(r=>!system||systemsFor(r).includes(system))
}
function labelDef(d){
  const short={curated_mace_3p:"MACE-3P",curated_mace:"MACE",pomegranate_copd_excl_bronchitis_nos:"Pomegranate · Excl. J40"}
  return short[d.definition_id]||sources[d.source]
}
function toast(s){
  const box=$("#notice");box.textContent=s;box.classList.add("show")
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>box.classList.remove("show"),2500)
}
function dialog(title,body){
  modal.innerHTML=`<div class="dialog-top"><h2 id="modalTitle">${esc(title)}</h2><button data-act="close" aria-label="Close">${icon("close",24)}</button></div><div class="dialog-body">${body}</div>`
  modal.showModal();modal.scrollTop=0
}
function infoList(pairs){
  return `<dl>${pairs.filter(([,v])=>v!==null&&v!==undefined&&v!=="").map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
}
function heroGraphic(){
  const cv=$("#art");if(!cv||!cv.clientWidth)return
  const scale=Math.min(window.devicePixelRatio||1,2)
  cv.width=720*scale;cv.height=310*scale
  const ctx=cv.getContext("2d")
  ctx.scale(scale,scale)
  ctx.fillStyle="#002FA7";ctx.strokeStyle="#002FA7"
  // Use depth to vary the size and opacity of each point.
  const pos=(u,a,r=1)=>{
    const phase=(u-52)/82+a,x=u-10*Math.cos(phase)*r
    return [x,174-(u-330)*.27+Math.sin(phase)*86*r,Math.cos(phase)]
  }
  const dot=(x,y,r,o)=>{ctx.globalAlpha=o;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  let seed=53
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<1150;i++){
    const x=rand()*760;dot(x,rand()*310,.32+rand()*.8,.05+rand()*.16)
  }
  for(let u=10;u<780;u+=12){
    const p=pos(u,0),q=pos(u,Math.PI)
    const n=30
    for(let k=1;k<n;k++){
      const t=k/n
      dot(p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t,1.16,.19+.30*Math.abs((1-2*t)*p[2]))
    }
  }
  for(let i=0;i<2;i++){
    for(let j=-7;j<=7;j++){
      for(let u=-12;u<795;u+=4.5){
        const [x,y,z]=pos(u,i*Math.PI+j*.047,1+j*.014)
        const t=(z+1)/2,w=Math.abs(j)/7
        dot(x,y+1.1*j,1.12+.62*t-.28*w, (.36+.60*t)*(1-w*.42))
      }
    }
    for(let j=0;j<1100;j++){
      const [x,y,z]=pos(rand()*775,i*Math.PI+(rand()-.5)*1.34,.65+rand()*.84)
      dot(x+rand()*22,y,.36+1.02*rand(),.06+rand()*.32)
    }
  }
  for(const [x,y] of [[214,57],[515,230],[650,108],[320,174],[372,276]]){
    ctx.globalAlpha=.36;ctx.lineWidth=1
    ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(x+6,y);ctx.moveTo(x,y-6);ctx.lineTo(x,y+6);ctx.stroke()
  }
}

function renderExplore(compare){
  const c=release.counts
  const metrics=[[c.phenotypes,"Phenotypes","node"],[c.definitions,"Definitions","source"],[c.rules,"Code rules","code"],[c.references,"References","book"]]
  app.innerHTML=`<section class="hero ${compare?"small":""}"><div class="wrap">
  <canvas width="720" height="310" aria-hidden="true" id="art"></canvas>
  <div class="intro"><h1>${compare?"Compare definitions":"Phenotype explorer"}</h1>
  <p>${compare?`Explore ${[...byConcept.values()].filter(d=>d.length>1).length} phenotypes with multiple definitions side by side.`:"Search and compare phenotype definitions for UK Biobank."}</p>
  <div class="search"><label for="q">${icon("search",23)}</label>
  <input id="q" type="text" spellcheck="false" autocomplete="off" aria-label="Search phenotypes or codes" placeholder="Disease name, abbreviation or code" value="${esc(state.q)}">
  <button id="clear" data-act="clear" aria-label="Clear search">${icon("close")}</button><kbd>/</kbd>
  <button class="primary" data-act="search">Search</button></div>
  <div class="try"><span>Try</span>${["COPD","Type 2 diabetes","E11.9","J44","MACE-3P"].map(s=>`<button data-try="${s}">${s}</button>`).join("")}</div>
  </div></div></section>
  ${compare?"":`<div class="summary"><div class="wrap">${metrics.map(([n,t,i])=>`<div><span class="stat-icon">${icon(i,22)}</span><strong>${num(n)}</strong><span>${t}</span></div>`).join("")}</div></div>`}
  <div class="wrap catalog" id="catalog"><aside><div class="bar"><h2>Categories</h2></div><div id="categories"></div></aside>
  <section class="results"><div class="bar"><h2>${compare?"Compare":"Phenotypes"} <span class="count" id="count" aria-live="polite"></span></h2>
  <div class="tools"><div class="mobilecat">${select("cat","Filter by category",[["","All categories"],...T.categories.map(c=>[c.category_id,c.category_name])],state.cat,"all")}</div>
  ${select("src","Filter by definition source",[["","All sources"],...Object.entries(sources)],state.src,"source")}
  ${select("sys","Filter by code system",[["","All code systems"],...allSystems.map(s=>[s,systemName(s)])],state.sys,"code")}
  ${select("sort","Sort phenotypes",[["default","Featured"],["az","A to Z"],["za","Z to A"],["n","Most definitions"]],state.sort,"sort")}</div></div>
  <div id="results"></div></section></div>`
  heroGraphic();populate()
}
function saveList(){
  const query=new URLSearchParams()
  for(const [k,v] of Object.entries(state))if(v!==defaults[k])query.set(k,v)
  lastList="#"+route+(query.size?"?"+query:"")
  if(location.hash!==lastList)history.replaceState(null,"",lastList)
}
function populate(){
  const {cat,src,sys,sort,mode}=state,q=state.q.trim(),needle=clean(q)
  const {all:matches,derived}=findCodes(q,sys,mode)
  const hits=group(matches,"definition_id")
  const codeOnly=mode==="code"||mode==="prefix"||(!mode&&(matches.length>0||!!sys&&findCodes(q,"",mode).all.length>0))
  $(".search").classList.toggle("has-text",!!state.q)
  const isFullID=defs.has(q.toLowerCase())
  let list=[]
  for(const p of T.phenotypes){
    const key=p.phenotype_id,ds=byConcept.get(key)
    if(route==="compare"&&ds.length<2)continue
    let score=9,match=[],target
    const alias=(aliases.get(key)||[]).find(a=>clean(a.alias)===needle)
    for(const d of ds){
      const id=d.definition_id,{terms,systems}=lookup.get(id)
      if(src&&src!==d.source||sys&&!systems.has(sys))continue
      const code=hits.get(id)
      const sc=!q?4:code?(code.some(r=>!derived.has(r))?0:1):codeOnly?9:isFullID?(id===q.toLowerCase()?0:9):!needle?9:
        alias?.definition_id===id?0:terms.includes(needle)?1:(alias&&!src&&!sys)||terms.some(s=>s.startsWith(needle))?2:terms.some(s=>s.includes(needle))?3:9
      if(sc>=9)continue
      if(code)match.push(...code)
      if(sc<score){score=sc;target=id}
    }
    if(score!==9)list.push({p,ds,score,match,target})
  }
  const counts=group(list.map(o=>o.p),"category_id")
  const cats=[["","All categories",list.length],...T.categories.map(c=>[c.category_id,c.category_name,counts.get(c.category_id)?.length||0]).sort((a,b)=>b[2]-a[2]||a[1].localeCompare(b[1]))]
  // Keep the category order stable while filtering.
  if(!context.length)context=cats.map(c=>c[0])
  cats.sort((a,b)=>context.indexOf(a[0])-context.indexOf(b[0]))
  $("#categories").innerHTML=cats.map(([k,v,n])=>`<button data-cat="${k}" class="cat ${cat===k?"chosen":""}" aria-pressed="${cat===k}">${icon(k||"all",18)}<span>${esc(v)}</span><span class="ct">${n}</span></button>`).join("")
  if(cat)list=list.filter(o=>o.p.category_id===cat)
  list.sort((a,b)=>{
    const alpha=a.p.preferred_name.localeCompare(b.p.preferred_name,"en")
    return a.score-b.score||(sort==="az"?alpha:sort==="za"?-alpha:sort==="n"?b.ds.length-a.ds.length:rank(a.p)-rank(b.p))||alpha
  })
  const n=list.length, per=15,last=Math.max(1,Math.ceil(n/per))
  state.page=Math.max(1,Math.min(state.page,last))
  const start=(state.page-1)*per
  $("#count").textContent=n
  const tags=[[cat,"cat",categories.get(cat)?.category_name],[src,"src",sources[src]],[sys,"sys",systemName(sys)],[q,"q",q]]
  const active=tags.filter(t=>t[0])
  const modePicker=q?select("mode","Search in",[["",codeOnly?"Auto · code":"Auto · name"],...searchModes,["name","Name or ID"]],mode):""
  const strip=active.length?`<div class="filters">${modePicker}${active.map(([,k,v])=>`<button data-remove="${k}">${esc(v)} ${icon("close",14)}</button>`).join("")}<button data-act="reset" class="plain">Reset</button></div>${lookupHint(derived,src,cat,route==="compare")}`:""
  const result=list.slice(start,start+per).map(({p,ds,match,target})=>{
    const pid=p.phenotype_id
    const url=route==="compare"?`#compare/${pid}`:lookupURL(target,match.length?q:"",sys,mode)
    return `<tr class="entry" data-open="${esc(url)}"><td><a class="name" href="${esc(url)}">${esc(p.preferred_name)}</a>
      <span class="subline">${esc(categories.get(p.category_id).category_name)}</span>${matchDescription(q,match,derived)}</td>
      <td><div class="badges">${uniq(ds.map(d=>d.source)).map(badge).join("")}</div></td>
      <td class="ndef">${ds.length}</td>
      <td class="action">${ds.length>1?`<a href="#compare/${pid}" class="compare-link" aria-label="Compare ${esc(p.preferred_name)}">${icon("compare",17)}Compare</a>`:""}</td>
      <td class="end">${icon("right",16)}</td></tr>`
  }).join("")
  const pages=uniq([1,state.page-1,state.page,state.page+1,last].filter(k=>k>=1&&k<=last))
  $("#results").innerHTML=strip+(n?`<div class="results-box"><table class="table mainlist"><thead><tr><th>Phenotype</th><th>Sources</th><th class="ndef">Definitions</th><th colspan="2"></th></tr></thead><tbody>${result}</tbody></table></div>
  <div class="paging"><span>${start+1}–${Math.min(start+per,n)} of ${n} phenotypes</span>${last>1?`<div><button aria-label="Previous page" data-page="${state.page-1}" ${state.page===1?"disabled":""}>${icon("left",15)}</button>${pages.map((k,i)=>(i&&k-pages[i-1]>1?"…":"")+`<button data-page="${k}" class="${state.page===k?"chosen":""}">${k}</button>`).join("")}<button aria-label="Next page" data-page="${state.page+1}" ${state.page===last?"disabled":""}>${icon("right",15)}</button></div>`:""}</div>`:
    `<div class="empty"><h2>No matching phenotypes</h2><p>Try an English name, an abbreviation or a listed code or a UKB subcode. GP codes are case-sensitive.</p><button class="btn" data-act="reset">Clear filters</button></div>`)
  saveList()
}
function rerun(change={},jump=false){
  Object.assign(state,{page:1},change)
  if(!state.q.trim())state.mode=""
  for(const id of ["cat","src","sys","sort","q"])if($("#"+id).value!==String(state[id]))$("#"+id).value=state[id]
  populate()
  if(jump)$("#catalog").scrollIntoView({block:"start"})
}
function head(title,sub="",actions="",back=lastList){
  return `<div class="page"><a class="back" href="${esc(back)}">${icon("back",16)}${back.startsWith("#compare/")?"Back to comparison":"Back to results"}</a>
  <div class="heading"><div><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:""}</div><div class="head-actions">${actions}</div></div></div>`
}

const metadataPairs=d=>[
  ["Logic",text(d.logic)],["Date rule",text(d.date_rule)],["Required sources",d.required_sources],["Event rule",d.event_rule],
  ["Sex (source)",d.upstream_sex],["Adult flag (source)",d.upstream_is_adult],["Cancer flag (source)",d.upstream_is_cancer],["Study phase",d.study_phase]
]
function refItem(r){
  const source=/^https:\/\//.test(r.url)?`<a href="${esc(r.url)}" rel="noopener noreferrer" target="_blank">${esc(r.citation)} ${icon("link",14)}</a>`:esc(r.citation)
  return `<article class="ref"><div>${source}<span>${esc(r.reference_id)}${r.pmid?` · PMID ${esc(r.pmid)}`:""}${r.doi?` · DOI ${esc(r.doi)}`:""}</span></div><span class="tag">${esc(text(r.evidence_role||r.link_role||r.reference_type))}</span></article>`
}
function ruleInfo(index){
  const r=activeRules[index]
  const refs=links.get(ruleKey(r))
  const more=Object.entries(r).filter(([k])=>!["definition_id","phenotype_id","definition_reference"].includes(k))
  if(gp.has(ruleKey(r)))more.push(["GP vocabularies",systemsFor(r).join(", ")])
  dialog(systemName(r.code_system)+" · "+ruleCode(r),`<p>${esc(r.definition_id)}</p>${prefixDetail(r,prefixHits($("#find-code")?.value.trim()||"").get(r))}${infoList(more.map(([k,v])=>[text(k),v]))}
  <h3>References for this rule (${refs.length})</h3>${refs.map(t=>refItem({...refBy.get(t.reference_id),...t})).join("")}`)
}
function limits(d){
  const id=d.definition_id
  const event=rows("event_rules",id)[0],windows=rows("endpoint_windows",id)
  return `${event?`<div class="note"><strong>Composite event</strong>${infoList(Object.entries(JSON.parse(event.parameters_json)).map(([k,v])=>[text(k),Array.isArray(v)?v.join(", "):v]))}</div>`:""}
  ${windows.length?`<details class="note"><summary>Study criteria · ${windows.length} windows</summary>
    ${windows.map(w=>infoList(Object.entries(w).filter(([k])=>k!=="definition_id").map(([k,v])=>[text(k),v]))).join("")}</details>`:""}`
}
function relationsFor(pid,ids){
  return T.relationships.filter(t=>[t.subject_id,t.object_id].some(k=>t.scope==="concept"?k===pid:ids.includes(k)))
}
function relationItem(t){
  const basis={clinical:"Clinical concept",hospital_icd10:"Hospital ICD-10 only",source_rules:"Source rules"}[t.basis]||text(t.basis)
  const side=k=>`<a class="textlink" href="#view/${esc(t[k+"_definition_id"])}">${esc(t[k+"_id"])}</a>`
  const evidence=uniq([t.subject_reference_id,t.object_reference_id]).map(id=>refItem(refBy.get(id))).join("")
  return `<details class="note"><summary>${esc(t.subject_id)} · ${esc(text(t.relationship))} · ${esc(t.object_id)}<span class="subline">${esc(text(t.scope))} · ${esc(basis)}</span></summary><p>${side("subject")} · ${side("object")}</p>${evidence}</details>`
}
function view(id,filter="",system="",mode="",branch=""){
  const d=defs.get(id)
  if(!d)return missing()
  const p=concepts.get(d.phenotype_id),ds=byConcept.get(p.phenotype_id)
  activeRules=rules.get(id);filteredRefs=refs.get(id)
  const names=(aliases.get(p.phenotype_id)||[]).map(a=>a.alias)
  const relation=relationsFor(p.phenotype_id,[id])
  const localSystems=uniq(activeRules.flatMap(systemsFor))
  if(system&&allSystems.includes(system)&&!localSystems.includes(system))localSystems.push(system)
  const systemPicker=select("rule-system","Filter code system",[["","All code systems"],...localSystems.map(k=>[k,systemName(k)])],system)
  const availableSources=uniq(activeRules.map(r=>r.data_source))
  if(branch&&Object.hasOwn(dataSource,branch)&&!availableSources.includes(branch))availableSources.push(branch)
  const compare=ds.length>1?`<a class="btn primary" href="#compare/${p.phenotype_id}">${icon("compare")}Compare ${ds.length} definitions</a>`:""
  const choice=ds.length>1?`<div class="choices">${ds.map(t=>`<a class="${t.definition_id===id?"chosen":""}" data-choice="${t.definition_id}" href="#view/${t.definition_id}">${esc(labelDef(t))}</a>`).join("")}</div>`:""
  const back=new URLSearchParams(location.hash.split("?")[1]).get("from")==="compare"?"#compare/"+p.phenotype_id:lastList
  app.innerHTML=`<div class="wrap section">${head(p.preferred_name,categories.get(p.category_id).category_name+" · "+p.phenotype_id+(names.length?` · Concept aliases ${names.join(", ")}`:""),compare+fileBtn("json",id,"Definition JSON"),back)}
  ${choice}<div class="definition">
  <div class="rowline">${badge(d.source)} <b>${esc(id)}</b><span class="muted">v${esc(d.definition_version)}</span><button class="mini" data-copy="${esc(id)}" aria-label="Copy definition ID">${icon("copy",16)}</button></div>
  <p>${esc(d.description)}</p>
  <div class="facts">${metadataPairs(d).filter(([,v])=>v).map(([k,v])=>`<span>${k} <b>${esc(v)}</b></span>`).join("")}</div>
  ${limits(d)}</div>
  <div class="tabs">${[["codes","Code rules",activeRules.length],["r","R code",""],["refs","References",filteredRefs.length],["details","Source details",""]].map(([key,title,n])=>`<button data-tab="${key}" class="${key==="codes"?"current":""}">${title} ${n?`<span class="count">${n}</span>`:""}</button>`).join("")}</div>
  <section id="codes"><div class="bar">
    <div class="tools"><label class="smallsearch">${icon("search",17)}<input type="search" id="find-code" value="${esc(filter)}" aria-label="Find a code or field" placeholder="Find a code or field"></label>
    ${select("branch","Filter data source",[["","All data sources"],...availableSources.map(k=>[k,dataSource[k]])],branch)}${systemPicker}
    ${select("rule-mode","Match codes",[["","All matches"],...searchModes],mode)}</div>
    ${csvPair(id,activeRules)}</div>
    <div class="caption" id="tally"></div><div class="scroll"><table class="table rules"><thead><tr><th>Code / field</th><th>System</th><th>Data source</th><th>Field ID</th><th>Match</th><th>Use</th><th>Evidence</th></tr></thead><tbody id="codebody"></tbody></table></div>
  </section>
  <section id="r" hidden>${rPane(id)}</section>
  <section id="refs" hidden><div class="bar"><label class="smallsearch">${icon("search",17)}<input type="search" id="find-ref" placeholder="Reference, PMID or DOI" aria-label="Find a reference"></label>
    <div class="tools">${fileBtn("refs",id,"References CSV")}${fileBtn("links",id,"Rule links CSV")}</div></div><div id="refbody"></div></section>
  <section id="details" hidden><h2>Definition record</h2>
  ${infoList([...Object.entries(d),...Object.entries(rows("checks",id)[0]).filter(([k])=>k!=="definition_id")].map(([k,v])=>[text(k),v]))}
  ${relation.length?`<h3>Relationships</h3>${relation.map(relationItem).join("")}`:""}
  <p class="muted">A linked source documents the definition. Clinical validation is recorded separately.</p></section></div>`
  filterRules();filterRefs()
}
function filterRules(){
  const q=$("#find-code").value.trim(),src=$("#branch").value
  const sys=$("#rule-system").value
  const eligible=r=>(!src||src===r.data_source)&&(!sys||systemsFor(r).includes(sys))
  const modeControl=$("#rule-mode")
  if(!q)modeControl.value=""
  modeControl.closest("label").hidden=!q
  const mode=modeControl.value
  const {all,derived}=findCodes(q,sys,mode),exact=new Set(all)
  updateChoices()
  if(q&&!mode)for(const r of activeRules)if(eligible(r)&&fieldPairs(r).some(([,v])=>v===q))exact.add(r)
  const useExact=activeRules.some(r=>eligible(r)&&exact.has(r))
  const match=r=>eligible(r)&&(!q||exact.has(r)||!mode&&!all.length&&!useExact&&[r.code,r.code_raw,r.code_normalized].some(s=>s?.includes(q)))
  let n=0
  $("#codebody").innerHTML=activeRules.map((r,i)=>{
    if(!match(r))return ""
    n++
    const raw=r.code_raw&&r.code_raw!==r.code?`<span class="subline">Raw ${esc(r.code_raw)}</span>`:""
    return `<tr data-rule="${i}"><td><button class="rule-token">${esc(ruleCode(r))}</button>${raw}${expansionButton(r,i)}${reverseReason(r,derived.get(r))}</td>
    <td>${systemsFor(r).map(systemName).join(" / ")}</td><td>${dataSource[r.data_source]}</td><td>${esc(r.field_id)}${r.secondary_field_id?" / "+esc(r.secondary_field_id):""}${fieldPairs(r).filter(([k,v])=>v===q&&!["field_id","secondary_field_id"].includes(k)).map(([k,v])=>`<span class="subline">${esc(text(k))} ${esc(v)}</span>`).join("")}</td>
    <td>${text(r.match_rule)}</td><td>${timing(r)}</td><td><button class="refcount" aria-label="View ${esc(ruleCode(r))} references">${icon("book",15)}${links.get(ruleKey(r)).length}${icon("right",14)}</button></td></tr>`
  }).join("")||`<tr><td colspan="7">No matching rules</td></tr>`
  $("#tally").textContent=`Showing ${num(n)} of ${num(activeRules.length)} rules.${n&&q&&!useExact?' Partial code matches.':''} Select a code for its sources. Both CSVs cover the full definition. Expanded codes inherit their source rule and references.`
  if(route==="view"&&location.hash.startsWith("#view/")){
    const [path,params]=location.hash.split("?")
    const next=new URLSearchParams(params)
    for(const [k,v] of [["code",q],["sys",sys],["mode",mode],["branch",src]])if(v)next.set(k,v);else next.delete(k)
    const hash=path+(next.size?"?"+next:"")
    if(location.hash!==hash)history.replaceState(null,"",hash)
  }
}
function filterRefs(){
  const q=$("#find-ref").value.trim().toLowerCase()
  $("#refbody").innerHTML=filteredRefs.filter(r=>Object.values(r).join(" ").toLowerCase().includes(q)).map(refItem).join("")||"<p>No matching references</p>"
}
function compare(pid){
  const p=concepts.get(pid),ds=byConcept.get(pid)
  if(!p||ds.length<2)return missing()
  const others=[...concepts.values()].filter(t=>byConcept.get(t.phenotype_id).length>1).sort((a,b)=>a.preferred_name.localeCompare(b.preferred_name))
  const ids=ds.map(d=>d.definition_id)
  const sets=ids.map(id=>rules.get(id))
  // Compare code systems, timing and match rules within each data source.
  const key=r=>[r.data_source,r.code_system,r.match_rule,r.role,r.event_type].join("/")
  const keys=uniq(sets.flat().map(key))
  const row=(heading,cells,cls="")=>`<tr class="${cls}"><th scope="row">${heading}</th>${cells.map((cell,i)=>`<td data-label="${esc(labelDef(ds[i]))}">${cell||'<span class="muted">Not listed</span>'}</td>`).join("")}</tr>`
  activeRules=sets.flat()
  const comparison=keys.map(k=>{
    const per=sets.map(s=>s.filter(r=>key(r)===k)),first=per.flat()[0]
    const signature=r=>{
      const raw=["ICD10","ICD9","OPCS4"].includes(r.code_system)&&r.code_raw?.replace(".","")===r.code?null:r.code_raw
      return JSON.stringify([r.code,raw,r.code_normalized,r.field_id,r.secondary_field_id,r.source_field_id,r.date_field_id,
        r.birth_year_field_id,r.candidate_date_field_id,r.date_type,r.date_column,r.registration_field_id,r.behaviour_field_id,
        r.behaviour_policy,r.behaviour_value,r.ukbanalytica_behaviour,r.normalization,systemsFor(r)])
    }
    const sigs=per.map(a=>a.map(signature))
    const same=sigs.map(a=>JSON.stringify([...a].sort())).every((v,_,a)=>v===a[0])
    const head=`${dataSource[first.data_source]}<span class="subline">${systemName(first.code_system)}</span><span class="subline">${text(first.match_rule)} · ${timing(first)}</span>`
    const columns=per.map(list=>{
      if(!list.length)return ""
      const tokens=list.map(r=>{
        const distinct=!sigs.every(a=>a.includes(signature(r)))
        const raw=r.code_raw&&r.code_raw!==r.code?` (${esc(r.code_raw)})`:""
        return `<button data-rule="${activeRules.indexOf(r)}" class="chip ${distinct?"different":""}">${esc(ruleCode(r))}${raw}${first.match_rule==="field"&&r.code||first.data_source==="questionnaire"?` · ${r.field_id}`:""}${byPrefix.get(r)?.children.length?`<span class="chip-count" aria-label="${byPrefix.get(r).children.length} covered codes">+${byPrefix.get(r).children.length}</span>`:""}</button>`
      })
      const r=list[0]
      const info=[...uniq(list.flatMap(z=>[z.field_id,z.secondary_field_id].filter(Boolean)))]
      const behaviour=r.behaviour_policy||r.behaviour_value
      return `<div class="subline">Field ${info.join(", ")}${behaviour?` · Behaviour ${esc(behaviour)}`:""}</div><div class="tokenlist">${tokens.slice(0,12).join("")}</div>`+(tokens.length>12?`<details><summary>Show ${tokens.length-12} more</summary><div class="tokenlist">${tokens.slice(12).join("")}</div></details>`:"")
    })
    return row(head,columns,same?"shared":"diff")
  }).join("")
  app.innerHTML=`<div class="wrap section">${head("Compare definitions",p.preferred_name,select("compareID","Phenotype to compare",others.map(t=>[t.phenotype_id,t.preferred_name]),pid)+fileBtn("json",pid,"Comparison JSON"))}
  <div class="bar"><span class="caption">Blue marks a rule missing from at least one definition. Select a code for evidence and covered subcodes.</span><label class="toggle"><input type="checkbox" id="differences"> Only differing rule groups</label></div>
  <div class="scroll comparewrap"><table class="table matrix" style="--cols:${ds.length}"><thead><tr><th>Definition</th>${ds.map(d=>`<th><a class="name" href="#view/${d.definition_id}?from=compare">${esc(labelDef(d))} ${icon("right",15)}</a><span class="subline">${esc(d.definition_id)} · v${esc(d.definition_version)}</span></th>`).join("")}</tr></thead><tbody>
  ${row("Scope",ds.map(d=>esc(d.description)))}
  ${row("Timing and eligibility",ds.map(d=>metadataPairs(d).filter(([,v])=>v).map(([k,v])=>`<div>${esc(k)} · ${esc(v)}</div>`).join("")+limits(d)))}
  ${row("Rules / references",ids.map(id=>`<b>${rules.get(id).length}</b> / ${refs.get(id).length}`))}
  ${comparison}
  ${row("References",ds.map(d=>`<a class="textlink" href="#view/${d.definition_id}?tab=refs&amp;from=compare">${esc(d.definition_reference)} ${icon("right",16)}</a>`))}
  ${row("Download",ids.map(id=>`<div class="tools">${csvPair(id,rules.get(id))}${fileBtn("refs",id,"References")}<a class="textlink" href="#view/${id}?tab=r&amp;from=compare">R code ${icon("right",14)}</a></div>`))}
  </tbody></table></div></div>`
}

function download(type,id){
  const ids=id?(defs.has(id)?[id]:byConcept.get(id).map(d=>d.definition_id)):[]
  const select=rows=>id?rows.filter(r=>ids.includes(r.definition_id)):rows
  if(type==="r")return saveFile(rDefinition(id).source,id+"_v"+release.database_version+".R","text/plain;charset=utf-8")
  if(type==="codes"||type==="expanded")return exportCodes(select(joined),type==="expanded",id)
  const json=type==="json"
  let body
  if(json){
    if(!id)body=JSON.stringify({release,tables})
    else{
      const pid=defs.get(ids[0]).phenotype_id
      const local=select(T.definition_references)
      const related=relationsFor(pid,ids)
      const references=new Set(local.map(t=>t.reference_id))
      for(const rel of related){references.add(rel.subject_reference_id);references.add(rel.object_reference_id)}
      const scope=["definitions","branches","rules","checks","gp_mappings","ontologies","event_rules","event_references","endpoint_windows","rule_references"]
      body=JSON.stringify({database_version:release.database_version,schema_version:release.database_schema_version,public_sha256:release.public_sha256,
        phenotype:concepts.get(pid),aliases:aliases.get(pid)||[],...Object.fromEntries(scope.map(k=>[k,select(T[k])])),
        definition_references:local,references:T.references.filter(r=>references.has(r.reference_id)),relationships:related},null,2)
    }
  }else{
    const records=type==="links"?select(T.rule_references):type==="refs"?(id?refs.get(id):T.references):type==="defs"?T.definitions:T.definition_references
    const quote=v=>`"${String(v??"").replaceAll('"','""')}"`
    const fields=Object.keys(records[0])
    body="\ufeff"+[fields.join(","),...records.map(row=>fields.map(k=>quote(row[k])).join(","))].join("\r\n")+"\r\n"
  }
  const fileName=[id||"phenoUKB",json?"snapshot":type,"v"+release.database_version].join("_")+(json?".json":".csv")
  saveFile(body,fileName,json?"application/json":"text/csv;charset=utf-8")
}
function downloads(){
  const files=[["defs","Definitions","definitions","Definition IDs, versions, source names, descriptions and study criteria."],["codes","Original codes","rules","One row per source rule, with raw values, UKB terms and references."],["expanded","Expanded codes","expanded","All selectable prefix matches and unchanged non-prefix rules, with UKB terms and source references."],["refs","References","references","Unique reference IDs, citations, PMIDs, DOIs and source URLs."],["defrefs","Definition references","definition_references","Links between definitions and supporting sources, including evidence roles."],["links","Rule references","rule_references","Links from each definition, branch and rule number to the relevant references."],["json","Complete catalog",null,"All 18 public tables as column names and rows, plus the release manifest."]]
  app.innerHTML=`<div class="wrap section">${head("Downloads",`phenoUKB v${release.database_version} · All definitions and sources`)}
  <div class="notice">Import identifiers and codes as text to preserve leading zeros and case. A definition page also offers individual downloads.</div>
  <div class="download-list">${files.map(([k,t,n,s])=>`<article>${icon(k==="json"?"source":"docs",24)}<div><h3>${t} ${n?`<span class="count">${num(n==="expanded"?expandedCount(joined):release.counts[n])}</span>`:""}</h3><p>${s}</p></div>${fileBtn(k,"",k==="json"?"JSON":"CSV")}</article>`).join("")}</div></div>`
}
function guide(){
  app.innerHTML=`<div class="wrap section">${head("Query guide","UK Biobank phenotype definitions · v"+release.database_version)}
  <div class="guide">
  <h2>Find a phenotype</h2><p>Search English names, aliases, abbreviations and definition IDs. Type <a href="#explore?q=COPD">COPD</a> or <a href="#explore?q=T2DM">T2DM</a>, or select a category. The slash key focuses the search box. Featured entries are examples, followed by alphabetical results.</p>
  <p>Search a stored code or a selectable UKB subcode. For example, <a href="#explore?q=E119&amp;sys=ICD10">E119</a> and <a href="#explore?q=E11.9&amp;sys=ICD10">E11.9</a> find rules that cover the same code. Choose Listed codes only for original, raw or normalised values, Prefix matches only for coverage by shorter rules, or Name or ID to search text. GP codes are case-sensitive. Filter by system for ambiguous codes. Search UKB fields within a definition.</p>
  <h2>Inspect a prefix</h2><p>Select the subcode count under a rule or open a comparison code. The list contains longer, selectable entries from the same UKB dictionary. UKB grouping nodes and matches outside the parent branch are labelled separately. A prefix match inherits the source rule and its timing. It does not add a code to the original definition or its Original CSV.</p>
  <p>UK Biobank dictionaries · ${Object.entries(dictionaries).map(([sys,b])=>`<a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${systemName(sys)} (Coding ${b.coding})</a>`).join(" · ")}. ICD terms are from the WHO classifications. OPCS-4 codes and terms © Crown copyright 2016, NHS Digital, under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" target="_blank" rel="noopener noreferrer">Open Government Licence</a>.</p>
  <h2>Choose a definition</h2><p>Each row represents one phenotype. Filters identify matching phenotypes and the row shows all their definitions for comparison. The three source families are UKBAnalytica curated definitions, Pomegranate and directly reported literature codes. Select a source tab to view a single definition. Keep its ID, version and database version with your analysis.</p>
  <p><a href="#compare/copd">Compare COPD definitions</a> to see why J40 is absent from the narrower version. The comparison uses codes, fields, timing and matching criteria. It ignores decimal formatting differences in ICD and OPCS codes. Original codes remain visible. Definitions are never automatically merged.</p>
  <h2>Read rules and references</h2><p>A prefix rule can match longer diagnoses when applied to records. An exact rule requires the full code. A field rule uses a UKB field, and a regex rule uses its stored expression. History and screening evidence have separate uses. Prevalent-only rules cannot establish incident events. Review sex, study windows, registry behaviour and composite events for each definition.</p>
  <p>Select any code to inspect raw values, field pairs and linked sources. GP codes may share a five-character key. Repeated source rows retain separate indices. Reference roles distinguish definition evidence from coding or field documentation. Traceability does not establish clinical validity.</p>
  <h2>Download codes</h2><p>Original CSV keeps each source rule. Expanded CSV lists selectable prefixes and their selectable matches. Exact, regex and field rules stay intact. The same code may occur in different branches. Read code_raw for the source value, rule_code for the stored rule and code for the exported code. Check export_match when using the expanded list. Field rules use field names and a regular expression has no single official term.</p>
  <p>UKB meanings come from the dictionary linked on each row. Use code_references_json to pair each citation with its PMID, DOI and URL. The code references support the original rule. A derived row (descendant or prefix_only) inherits that evidence. It does not imply that a paper listed the subcode.</p>
  <h2>Define a phenotype in R</h2><p>Choose a definition and open <a href="#view/curated_t2dm?tab=r">R code</a>. Copy or save the code to create a UKBAnalytica definition using the original matching rules. Review any separate steps for GP queries, history, study windows or other restrictions. The extraction example assumes your input table contains the corresponding fields.</p>
  <h2>Reuse the data</h2><p>Use the <a href="#downloads">downloads</a> to join rules and their reference links on definition_id, branch_id and code_index. Join the results with references on reference_id. The JSON file preserves the underlying types. The catalog contains no UK Biobank participant records.</p></div></div>`
}
function missing(){app.innerHTML='<div class="wrap section"><h1>Record not found</h1><a href="#explore" class="btn">Return to explorer</a></div>'}
function updateChoices(){
  const fromCompare=new URLSearchParams(location.hash.split("?")[1]).get("from")==="compare"
  const selected=$(".tabs .current")?.dataset.tab
  for(const a of document.querySelectorAll(".choices [data-choice]")){
    const url=lookupURL(a.dataset.choice,$("#find-code").value.trim(),$("#rule-system").value,$("#rule-mode").value,$("#branch").value)
    const [path,query]=url.split("?"),params=new URLSearchParams(query)
    if(selected&&selected!=="codes")params.set("tab",selected)
    if(fromCompare)params.set("from","compare")
    a.href=path+(params.size?"?"+params:"")
  }
}
function tab(key){
  for(const b of document.querySelectorAll("[data-tab]")){
    const visible=b.dataset.tab===key
    b.classList.toggle("current",visible);b.setAttribute("aria-pressed",visible)
    $("#"+b.dataset.tab).hidden=!visible
  }
  updateChoices()
}
const defaults={q:"",mode:"",cat:"",src:"",sys:"",page:1,sort:"default"}
function navigate(){
  if(modal.open)modal.close()
  const [path,query]=location.hash.slice(1).split("?")
  const [page,id]=path.split("/")
  const params=new URLSearchParams(query)
  route=page||"explore"
  let y=0
  if(route==="explore"||route==="compare"&&!id){
    const restore=lastList===location.hash
    state={...defaults}
    for(const k in state)if(params.has(k))state[k]=params.get(k)
    if(!categories.has(state.cat))state.cat=""
    if(!Object.hasOwn(sources,state.src))state.src=""
    if(!allSystems.includes(state.sys))state.sys=""
    if(!["default","az","za","n"].includes(state.sort))state.sort="default"
    if(!["","code","prefix","name"].includes(state.mode)||!state.q.trim())state.mode=""
    state.page=Math.max(1,parseInt(state.page,10)||1)
    if(restore)y=restoredY
    restoredY=0
    renderExplore(route==="compare")
  }else if(route==="view"){
    view(id,params.get("code")||"",params.get("sys")||"",params.get("mode")||"",params.get("branch")||"")
    if(["r","refs","details"].includes(params.get("tab")))tab(params.get("tab"))
  }else if(route==="compare")compare(id)
  else if(route==="downloads")downloads()
  else if(route==="guide")guide()
  else missing()
  for(const item of document.querySelectorAll("header a:not(.brand)")){
    if(item.hash==="#"+(route==="view"?"explore":route))item.setAttribute("aria-current","page")
    else item.removeAttribute("aria-current")
  }
  document.title=($("h1")?.textContent||"Explore")+" · phenoUKB"
  window.scrollTo(0,y)
}
function init(){
  $("#version").textContent="v"+release.database_version
  $("#guide-link").innerHTML=icon("book",18)+"Guide"
  context=["",...T.categories.map(c=>c.category_id).sort((a,b)=>T.phenotypes.filter(p=>p.category_id===b).length-T.phenotypes.filter(p=>p.category_id===a).length||a.localeCompare(b))]
  history.scrollRestoration="manual"
  window.addEventListener("hashchange",navigate)
  window.addEventListener("resize",heroGraphic)
  document.addEventListener("input",e=>{
    const el=e.target
    if(el.id==="q")rerun({q:el.value})
    if(el.id==="find-code")filterRules()
    if(el.id==="find-ref")filterRefs()
  })
  document.addEventListener("change",e=>{
    const {id,value}=e.target
    if(["mode","cat","src","sys","sort"].includes(id))rerun({[id]:value})
    if(id==="compareID")location.hash="#compare/"+value
    if(id==="branch"||id==="rule-system"||id==="rule-mode")filterRules()
    if(id==="differences")$(".matrix").classList.toggle("onlydiff",e.target.checked)
  })
  document.addEventListener("keydown",e=>{
    if(modal.open||e.metaKey||e.altKey||e.ctrlKey)return
    if(e.key==="/"&&$("#q")&&!e.target.matches("input,select")){e.preventDefault();$("#q").focus()}
    if(e.target.id==="q"&&e.key==="Enter"){e.preventDefault();rerun({},true);e.target.blur()}
    if(e.target.id==="q"&&e.key==="Escape"){rerun({q:""});e.target.blur()}
  })
  document.addEventListener("click",async e=>{
    const el=e.target.closest("a,[data-file],[data-act],[data-cat],[data-try],[data-remove],[data-page],[data-tab],[data-expand],[data-rule],[data-copy],[data-open]")
    if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
    if(!el)return
    const v=el.dataset
    if(el.closest("#results")&&(el.tagName==="A"||v.open))restoredY=scrollY
    if(v.file)download(v.file,v.id)
    if(v.open)location.hash=v.open
    if(v.tab){
      tab(v.tab)
      const [path,query]=location.hash.split("?"),params=new URLSearchParams(query)
      if(v.tab==="codes")params.delete("tab")
      else params.set("tab",v.tab)
      history.replaceState(null,"",path+(params.size?"?"+params:""))
    }
    if(v.expand!==undefined)togglePrefix(el)
    if(v.rule!==undefined)ruleInfo(+v.rule)
    if(v.copy){
      try{await navigator.clipboard.writeText(v.copy);toast("Definition ID copied")}
      catch{dialog("Copy definition ID",`<input aria-label="Definition ID" readonly value="${esc(v.copy)}">`);modal.querySelector("input").select()}
    }
    if(v.try)rerun({...defaults,q:v.try})
    if(v.cat!==undefined)rerun({cat:v.cat},true)
    if(v.page)rerun({page:+v.page},true)
    if(v.remove)rerun({[v.remove]:""})
    if(v.act==="clear"){rerun({q:""});$("#q").focus()}
    if(v.act==="search")rerun({},true)
    if(v.act==="reset")rerun(defaults)
    if(v.act==="copy-r")await copyDefinition()
    if(v.act==="save-prefix"){
      const r=activeRules[Number(v.index)]
      exportCodes([r],true,[r.definition_id,r.branch_id,r.code_index].join("_"))
    }
    if(v.act==="close")modal.close()
  })
  navigate()
}
async function unpack(selector){
  const bytes=Uint8Array.from(atob($(selector).textContent),c=>c.charCodeAt(0))
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).json()
}
async function openCatalog(){
  const [json,books,labels]=await Promise.all([unpack("#snapshot"),unpack("#dictionaries"),unpack("#labels")])
  official=labels
  prepare(json)
  indexPrefixes(books)
  init()
}
openCatalog().catch(err=>{
  app.innerHTML='<div class="wrap section"><h2>Cannot open the catalog</h2><p>Use a current version of Chrome, Safari, Firefox or Edge.</p></div>'
  console.error(err)
})
