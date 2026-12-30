let official
const fieldURL=id=>"https://biobank.ndph.ox.ac.uk/ukb/field.cgi?id="+id
const joinList=values=>uniq(values.filter(Boolean)).join(" | ")
function ukbTerm(r,code){
  const sys=r.code_system
  if(r.data_source==="gp_clinical"){
    const vocab=systemsFor(r),token=r.code_normalized
    const terms=vocab.map(s=>s+" · "+official.gp[s][token])
    return [terms.join(" | "),"","UKB Resource 592 v4",refBy.get("ukb_gp_592").url]
  }
  if(sys==="UKB_Algorithm")return [official.fields[r.field_id],"","UKB Field "+r.field_id,fieldURL(r.field_id)]
  if(r.match_rule==="regex")return ["","","Pattern",dictionaries[sys].url]
  const book=official.systems[sys],term=book.terms[code]||dictionaries[sys]?.entries[code]
  if(!term?.[0])throw Error("Missing UKB label for "+sys+" "+code)
  return [term[0],term[1],"UKB Coding "+book.number,"https://biobank.ndph.ox.ac.uk/ukb/coding.cgi?id="+book.number]
}
function codeEvidence(r){
  const support=links.get(ruleKey(r))
  const ids=support.filter(link=>link.link_role==="code_definition").map(l=>l.reference_id)
  const refs=ids.map(id=>refBy.get(id))
  if(!refs.length||refs.some(ref=>!ref))throw Error("Missing evidence for "+ruleKey(r))
  return {
    code_reference_ids:joinList(ids),
    code_references:joinList(refs.map(ref=>ref.citation)),
    pmid:joinList(refs.map(ref=>ref.pmid)),doi:joinList(refs.map(ref=>ref.doi)),
    code_reference_urls:joinList(refs.map(ref=>ref.url)),
    code_references_json:JSON.stringify(refs.map(({reference_id,citation,pmid,doi,url})=>({reference_id,citation,pmid,doi,url}))),
    all_reference_ids:joinList(support.map(link=>link.reference_id)),
    reference_roles:joinList(support.map(link=>link.reference_id+"="+link.link_role))
  }
}
function expandedCount(rs){
  return rs.reduce((n,r)=>{
    const root=byPrefix.get(r)
    return n+(root?root.children.length+Number(root.selectable):1)
  },0)
}
function* codeRows(rs,expanded){
  for(const r of rs){
    const d=defs.get(r.definition_id),p=concepts.get(r.phenotype_id)
    const {code:ruleCode,...record}=r
    const root=byPrefix.get(r),evidence=codeEvidence(r),original=ukbTerm(r,r.code)
    const row=(code,kind)=>{
      const [meaning,selectable,book,url]=code===r.code?original:ukbTerm(r,code)
      // Keep the original rule and its citations alongside each dictionary match.
      return {phenotype_id:p.phenotype_id,phenotype_name:p.preferred_name,definition_id:d.definition_id,
        source:d.source,source_id:d.source_id,branch_id:r.branch_id,code_index:r.code_index,
        data_source:r.data_source,code_system:r.code_system,code,ukb_meaning:meaning,
        code_raw:r.code_raw,rule_code:ruleCode,rule_ukb_meaning:original[0],row_type:kind,
        ukb_selectable:selectable,dictionary:book,dictionary_url:url,
        match_rule:r.match_rule,export_match:expanded&&root?"exact":r.match_rule,
        role:r.role,event_type:r.event_type,field_id:r.field_id,field_name:official.fields[r.field_id],
        ...evidence,definition_version:d.definition_version,database_version:release.database_version,
        ...record}
    }
    if(!expanded||!root||root.selectable)yield row(r.code,r.match_rule==="regex"?"pattern":r.match_rule==="field"?"field":"original")
    if(expanded&&root)for(const item of root.children)yield row(item.child,item.kind)
  }
}
function saveFile(body,fileName,mime){
  const a=document.createElement("a")
  a.download=fileName
  a.href=URL.createObjectURL(new Blob([body],{type:mime}))
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),15000)
  toast(`Prepared ${fileName}`)
}
function exportCodes(rs,expanded,key){
  const lines=[],quote=v=>`"${String(v??"").replaceAll('"','""')}"`
  let fields
  for(const row of codeRows(rs,expanded)){
    if(!fields){fields=Object.keys(row);lines.push(fields.join(","))}
    lines.push(fields.map(k=>quote(row[k])).join(","))
  }
  if(!fields)throw Error("No rules for "+key)
  const name=[key||"phenoUKB",expanded?"expanded":"codes","v"+release.database_version].join("_")+".csv"
  saveFile("\ufeff"+lines.join("\r\n")+"\r\n",name,"text/csv;charset=utf-8")
}
function csvPair(id,rs){
  return `<div class="export-pair">${fileBtn("codes",id,`Original CSV · ${num(rs.length)}`)}${fileBtn("expanded",id,`Expanded CSV · ${num(expandedCount(rs))}`)}</div>`
}
