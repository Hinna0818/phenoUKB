// Reverse lookup uses verified dictionary entries in the prefix's coding system.
let dictionaries,byPrefix,reversePrefix
const compactCode=s=>s.toUpperCase().replace(/^([A-Z]\d\d|\d{3})\.([0-9A-Z]+)$/,"$1$2")
const searchModes=[["code","Listed codes only"],["prefix","Prefix matches only"]]
function indexPrefixes(books){
  dictionaries=books
  byPrefix=new Map
  reversePrefix=new Map
  const cached=new Map
  for(const rule of joined){
    if(rule.match_rule!=="prefix")continue
    const {code,code_system:system}=rule,book=books[system],key=system+"/"+code
    if(!book?.entries[code]||!book.coverage[code])throw Error("Missing UKB prefix "+key)
    if(!cached.has(key)){
      const entries=book.coverage[code].map(([child,kind])=>({child,kind,meaning:book.entries[child][0]}))
      cached.set(key,{book,code,system,meaning:book.entries[code][0],selectable:book.entries[code][1]==="Y",
        children:entries.filter(x=>x.kind!=="group"),groups:entries.filter(x=>x.kind==="group")})
    }
    const root=cached.get(key)
    byPrefix.set(rule,root)
    for(const item of root.children){
      if(!reversePrefix.has(item.child))reversePrefix.set(item.child,new Map)
      reversePrefix.get(item.child).set(rule,item)
    }
  }
}
function prefixHits(q,sys="",mode=""){
  const result=new Map
  if(!q||mode==="code"||mode==="name")return result
  for(const [rule,match] of reversePrefix.get(compactCode(q))||[]){
    if(!sys||rule.code_system===sys)result.set(rule,match)
  }
  return result
}
function findCodes(q,sys,mode){
  const direct=mode==="prefix"||mode==="name"?[]:codeHits(q,sys)
  const derived=prefixHits(q,sys,mode)
  return {all:uniq([...direct,...derived.keys()]),derived}
}
function lookupURL(id,q,system,mode,branch=""){
  const params=new URLSearchParams()
  if(q)params.set("code",q)
  if(system)params.set("sys",system)
  if(branch)params.set("branch",branch)
  if(q&&mode)params.set("mode",mode)
  return `#view/${id}`+(params.size?"?"+params:"")
}
function matchDescription(q,matched,derived){
  if(!matched.length)return ""
  const grouped=group(matched,"definition_id")
  const lines=[...grouped].map(([id,rows])=>{
    const listed=uniq(rows.filter(r=>!derived.has(r)).map(r=>{
      const original=r.code_raw&&compactCode(r.code_raw)!==r.code&&compactCode(r.code_raw)===compactCode(q)?" · raw "+r.code_raw:""
      return systemsFor(r).map(systemName).join(" / ")+original
    }))
    const parents=uniq(rows.filter(r=>derived.has(r)).map(r=>systemName(r.code_system)+" "+r.code))
    const why=[listed.length?"Listed · "+listed.join(", "):"",parents.length?"Prefix match via "+parents.join(", "):""].filter(Boolean).join(" · ")
    return `<a class="hit-reason" href="${esc(lookupURL(id,q,state.sys,state.mode))}"><b>${esc(labelDef(defs.get(id)))}</b> · ${esc(why)} ${icon("right",12)}</a>`
  })
  return `<span class="hit-description">${esc(q)} in ${grouped.size} ${grouped.size>1?"definitions":"definition"}</span>${lines.join("")}`
}
function lookupHint(derived,src,cat,compare){
  const options=new Map
  for(const [r,item] of derived){
    if(src&&defs.get(r.definition_id).source!==src||cat&&concepts.get(r.phenotype_id).category_id!==cat)continue
    if(compare&&byConcept.get(r.phenotype_id).length<2)continue
    options.set(r.code_system,item)
  }
  return [...options].map(([sys,item])=>`<div class="dictionary-hit"><b>${systemName(sys)}</b> ${esc(item.meaning)}<span>UKB Coding ${dictionaries[sys].coding}</span></div>`).join("")
}
function codeLink(system,code){
  return "#explore?"+new URLSearchParams({q:code,sys:system})
}
function expansionButton(r,i){
  const root=byPrefix.get(r)
  if(!root)return ""
  const n=root.children.length
  if(!n)return `<span class="leaf">No subcodes</span>`
  const label=root.children.every(x=>x.kind==="prefix_only")?"prefix matches":n===1?"subcode":"subcodes"
  return `<button type="button" class="expand-code" data-expand="${i}" aria-expanded="false" aria-label="Expand ${esc(r.code)} · ${n} ${label}">${icon("down",14)}${n} ${label}</button>`
}
function prefixPanel(r,query=""){
  const root=byPrefix.get(r)
  if(!root)return ""
  const {book,system,meaning,children,groups,selectable}=root
  const heading=`<div class="subhead"><strong>${esc(meaning)}</strong><a target="_blank" rel="noopener noreferrer" href="${esc(book.url)}">UKB Coding ${book.coding} ${icon("link",13)}</a></div>`
  const raw=r.code_raw||r.code
  const origin=`<p class="origin">Source code <b>${esc(raw)}</b> · ${systemName(system)} · ${selectable?"Selectable code":"Grouping code"} · ${dataSource[r.data_source]}</p>`
  if(!children.length)return `<section class="subpanel">${heading}${origin}<p>No longer selectable codes in this UKB dictionary.</p></section>`
  const item=({child,kind,meaning})=>`<a class="subitem ${child===compactCode(query)?"matched":""}" data-child="${esc(child)}" href="${esc(codeLink(system,child))}"><b>${esc(child)}</b><span>${esc(meaning)}</span>${icon("right",15)}</a>`
  const section=(list,title)=>list.length?`<h4>${esc(title)} · ${list.length}</h4><div class="subitems">${list.map(item).join("")}</div>`:""
  const tree=children.filter(t=>t.kind==="descendant"),literal=children.filter(t=>t.kind==="prefix_only")
  return `<section class="subpanel">${heading}${origin}
  <p>These codes match the source prefix. Select a code to find other definitions that cover it.</p>
  <button class="btn" data-act="save-prefix" data-index="${activeRules.indexOf(r)}">${icon("download",15)}Expanded CSV · ${num(expandedCount([r]))}${selectable?" including "+esc(r.code):""}</button>
  ${section(tree,"Selectable UKB subcodes")}
  ${literal.length?`<p class="literal">These codes share the prefix but sit outside its branch in the UKB hierarchy.</p>`:""}
  ${section(literal,"Prefix matches outside this branch")}
  ${groups.length?`<details class="groups"><summary>Non-selectable UKB groups (${groups.length})</summary>${groups.map(t=>`<p>${esc(t.meaning)}</p>`).join("")}</details>`:""}
  </section>`
}
function togglePrefix(button){
  const i=+button.dataset.expand,rule=activeRules[i],row=button.closest("tr")
  const open=button.getAttribute("aria-expanded")==="true"
  if(open){
    row.nextElementSibling.remove()
    button.removeAttribute("aria-controls")
  }else{
    row.insertAdjacentHTML("afterend",`<tr class="subrow" id="sub-${i}"><td colspan="7">${prefixPanel(rule,$("#find-code").value.trim())}</td></tr>`)
    button.setAttribute("aria-controls","sub-"+i)
    const list=row.nextElementSibling.querySelector(".subitems")
    const hit=list?.querySelector(".matched")
    if(hit)list.scrollTop=hit.offsetTop-list.clientHeight/2
  }
  button.setAttribute("aria-expanded",String(!open))
  button.setAttribute("aria-label",`${open?"Expand":"Collapse"} ${rule.code} · ${button.textContent.trim()}`)
}
function prefixDetail(r,match){
  const root=byPrefix.get(r)
  if(!root)return ""
  if(!root.children.length)return prefixPanel(r)
  return `<details class="modal-codes" ${match?"open":""}><summary>${root.children.length} codes covered by ${esc(r.code)} · UKB Coding ${root.book.coding}</summary>${prefixPanel(r,match?.child||"")}</details>`
}
function reverseReason(r,match){
  if(!match)return ""
  return `<div class="via"><b>Prefix match</b> · ${esc(r.code)} → ${esc(match.child)}<span>${esc(match.meaning)}</span>${match.kind==="prefix_only"?"<span>Outside the UKB parent branch</span>":""}</div>`
}
