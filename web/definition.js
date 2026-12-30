const rString=x=>x==null?"NA_character_":JSON.stringify(String(x))
const rInt=x=>x==null?"NA_integer_":String(x)+"L"
function rVector(values,format=rString){
  const v=values.map(format)
  if(v.length===1)return v[0]
  const lines=[]
  for(let j=0;j<v.length;j+=7)lines.push(v.slice(j,j+7).join(", "))
  return "c("+lines.join(",\n      ")+")"
}
function rFrame(records,keys){
  return "data.frame(\n  "+keys.map(key=>key+" = "+rVector(records.map(r=>r[key]))).join(",\n  ")+",\n  stringsAsFactors = FALSE\n)"
}
function rPattern(items,pom){
  const kind=items[0].match_rule,codes=items.map(r=>r.code)
  if(kind==="regex"&&items.length===1)return codes[0]
  if(!["prefix","exact"].includes(kind)||items.some(r=>r.match_rule!==kind||!/^[A-Z0-9]+$/.test(r.code)))throw Error("Unsupported pattern in "+items[0].definition_id)
  return "^"+(pom||codes.length>1?"("+codes.join("|")+")":codes[0])+(kind==="exact"?"$":"")
}
function rDefinition(id){
  const d=defs.get(id),rs=rules.get(id),pom=d.source==="pomegranate",key=rString(d.source_id)
  const args=[["name",rString(d.source_name)]],sources=[],post=[],extras=[],notes=[]
  const wide=new Set(["hospital","self_report","death_registry","first_occurrence","algorithm","cancer_registry"])
  // Keep screening and history outside the case criteria.
  const keep=r=>wide.has(r.data_source)&&r.role==="include"&&r.event_type==="any"
  const pick=(stream,sys)=>rs.filter(r=>keep(r)&&r.data_source===stream&&(!sys||r.code_system===sys))
  const add=(slot,value,source)=>{args.push([slot,value]);if(source)sources.push(source)}
  const patterns=[
    ["hospital","ICD10","icd10_pattern","ICD10"],["hospital","ICD9","icd9_pattern","ICD9"],
    ["hospital","OPCS4","opcs4_pattern","OPCS4"],["death_registry","ICD10","death_icd10","Death"],
    ["cancer_registry","ICD10","cancer_icd10_pattern","CancerRegistry"]]
  for(const [stream,sys,slot,source] of patterns){
    const rr=pick(stream,sys)
    if(rr.length)add(slot,rString(rPattern(rr,pom)),source)
  }
  const ca=pick("cancer_registry")[0]
  if(ca?.behaviour_value!=null)add("cancer_behaviour",rInt(ca.behaviour_value))
  const sr=pick("self_report")
  if(sr.length)add("sr_codes",rVector(sr.map(r=>r.code),pom||d.source_id==="Fracture"?rInt:Number),"Self-report")
  const fo=pick("first_occurrence"),alg=pick("algorithm")
  if(fo.length){
    add("first_occurrence_fields",rVector(fo.map(r=>r.field_id),rInt),"FirstOccurrence")
    if(d.required_sources==="first_occurrence"||fo.some(r=>Number(r.source_field_id)!==Number(r.field_id)+1)){
      add("first_occurrence_source_fields",rVector(fo.map(r=>r.source_field_id),rInt))
    }
  }
  if(alg.length){
    add("algo_date_field",rVector(alg.map(r=>r.field_id),rInt),"Algorithm")
    add("algo_source_field",rVector(alg.map(r=>r.source_field_id),rInt))
  }
  const obj=`disease_definitions[[${key}]]`
  if(sources.includes("ICD10")&&!sources.includes("Death")){
    post.push('# Prevent the default ICD-10 fallback to death records.',obj+'["death_icd10"] <- list(NULL)',obj+'$exclude_death <- TRUE')
  }
  if(d.required_sources==="first_occurrence")post.push(obj+'$first_occurrence_only <- TRUE')
  if(d.event_rule)post.push(obj+'$event_rule <- '+rString(d.event_rule))
  if(!sources.length)throw Error("Missing UKBAnalytica criteria for "+id)
  const gpRows=rs.filter(r=>r.data_source==="gp_clinical")
  if(gpRows.length){
    notes.push("GP queries are separate. Apply registration and timing criteria before combining events.")
    const queries=[]
    for(const when of ["any","prevalent"]){
      // Preserve the source order and vocabulary of each GP mapping.
      const selected=gpRows.filter(r=>r.event_type===when)
      if(!selected.length)continue
      const pairs=new Map()
      for(const r of selected){
        const vocab=systemsFor(r)
        for(const system of r.code_system.split("|")){
          if(!vocab.includes(system))throw Error("Missing GP mapping for "+ruleKey(r))
          pairs.set(system+"/"+r.code,{system,code:r.code})
        }
      }
      const terms=Array.from(pairs.values())
      queries.push(`  ${when} = parse_gp_query(data.frame(
    disease = ${key},
    code_system = ${rVector(terms.map(t=>t.system))},
    code = ${rVector(terms.map(t=>t.code))},
    stringsAsFactors = FALSE
  ))`)
    }
    extras.push("gp_queries <- list(\n"+queries.join(",\n")+"\n)")
  }
  const deferred=rs.filter(r=>!keep(r)&&r.data_source!=="gp_clinical")
  if(deferred.length){
    const pending=uniq(deferred.map(r=>dataSource[r.data_source]+(r.role==="include"?"":" ("+text(r.role).toLowerCase()+")")))
    notes.push("Additional rules for separate processing include "+pending.join(", ")+".")
    extras.push("supplementary_rules <- "+rFrame(deferred,["branch_id","data_source","field_id","date_field_id","date_type","birth_year_field_id","candidate_date_field_id","code_system","code","code_raw","match_rule","role","event_type"]))
  }
  const windows=rows("endpoint_windows",id)
  if(windows.length){
    const primary=windows.find(w=>w.role==="primary")
    if(!primary)throw Error("Missing primary window for "+id)
    notes.push("Use only the primary window ("+primary.timing.replaceAll("_"," ")+"). Treat missing dates and events on the baseline date as unknown. Apply exclusions separately.")
    extras.push("study_windows <- "+rFrame(windows,Object.keys(windows[0]).filter(k=>k!=="definition_id")))
  }
  if(d.study_phase&&!windows.length)notes.push("Study phase is "+d.study_phase+". Classify events relative to baseline.")
  if(d.upstream_sex&&d.upstream_sex!=="all")notes.push("Apply the source sex restriction separately ("+d.upstream_sex+").")
  if(d.upstream_is_adult==="FALSE")notes.push("The source marks this phenotype as non-adult.")
  if(d.upstream_sex)extras.push(`source_flags <- list(sex = ${rString(d.upstream_sex)}, adult = ${rString(d.upstream_is_adult)}, cancer = ${rString(d.upstream_is_cancer)})`)
  const checks=[]
  if(sources.length===1&&(alg.length||fo.length)){
    const suffix=alg.length?["","_i0"]:["","_i0","_i0_a0"]
    for(const r of [...alg,...fo]){
      const fields=suffix.map(s=>"p"+r.field_id+s)
      checks.push(`# if (!any(${rVector(fields)} %in% names(dt))) stop("Missing date field p${r.field_id}")`)
    }
    notes.push("Check all required date fields before extraction. Missing fields cannot establish absence of disease.")
  }
  const source=[
    "library(UKBAnalytica)","",
    `# phenoUKB v${release.database_version} | ${id} v${d.definition_version}`,
    ...notes.map(t=>"# "+t),
    "disease_definitions <- list(",
    `  ${key} = create_disease_definition(`,
    args.map(([k,v])=>"    "+k+" = "+v).join(",\n"),
    "  )",")",...post,
    "sources <- "+rVector(sources),
    ...extras.map(t=>"\n"+t),
    "\n# Example for the wide-table fields in dt",...checks,
    "# cases <- extract_cases_by_source(dt, disease_definitions, sources = sources)"
  ].join("\n")+"\n"
  return {source,notes}
}
function rPane(id){
  const {source,notes}=rDefinition(id)
  return `<div class="r-bar"><div><h2>UKBAnalytica definition</h2><p>Creates the wide-table definition using catalog rules. Check the fields in your data before extraction.</p></div>
    <div class="tools">${fileBtn("r",id,"Save .R")}<button data-act="copy-r" class="btn primary">${icon("copy",15)}Copy R code</button></div></div>
    ${notes.length?`<div class="r-note"><strong>Separate steps</strong><ul>${notes.map(n=>`<li>${esc(n)}</li>`).join("")}</ul></div>`:""}
    <pre tabindex="0"><code id="r-snippet">${esc(source)}</code></pre>`
}
async function copyDefinition(){
  const code=$("#r-snippet")
  try{
    await navigator.clipboard.writeText(code.textContent)
    toast("R code copied")
  }catch{
    const selection=window.getSelection(),range=document.createRange()
    range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range)
    toast("Code selected. Use ⌘C or Ctrl+C to copy.")
  }
}
