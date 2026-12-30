const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const path=require("node:path")
const {pathToFileURL}=require("node:url")

async function check(){
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
  try{
    const p=await browser.newPage({acceptDownloads:true})
    const url=pathToFileURL(path.join(__dirname,"../site/index.html")).href
    const errors=[]
    p.on("pageerror",error=>errors.push(error.message))
    await p.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()})
    await p.goto(url)
    await p.waitForSelector("#q")
    const totals=await p.evaluate(()=>{
      // Compare rendered pages with the original public tables.
      const count=sel=>document.querySelectorAll(sel).length
      const check=(v,id)=>{if(!v)throw new Error(id)}
      const total={definitions:0,comparisons:0,rules:0,categories:0,prefixRules:0,expanded:0,covered:0}
      // Recompute matches independently for each vocabulary, case and decimal format.
      const expectedByRule=new Map
      for(const [system,book] of Object.entries(dictionaries)){
        const roots=group(joined.filter(r=>r.match_rule==="prefix"&&r.code_system===system),"code")
        for(const [code,[meaning,selectable]] of Object.entries(book.entries)){
          const expected=[]
          if(selectable==="Y")for(let n=1;n<code.length;n++)expected.push(...(roots.get(code.slice(0,n))||[]))
          for(const q of [code,code.toLowerCase().replace(/^(.{3})(.+)$/,"$1.$2")]){
            const hits=prefixHits(q,system)
            check(hits.size===expected.length&&expected.every(r=>hits.get(r)?.meaning===meaning),system+" "+q)
          }
          for(const rule of expected){
            if(!expectedByRule.has(rule))expectedByRule.set(rule,[])
            expectedByRule.get(rule).push(code)
          }
        }
      }
      const groups=group(T.rules,"definition_id")
      const references=group(T.definition_references,"definition_id")
      const support=group(T.rule_references,"definition_id")
      for(const c of T.categories){
        rerun({cat:c.category_id})
        check(Number($("#count").textContent)===T.phenotypes.filter(r=>r.category_id===c.category_id).length,c.category_id)
        total.categories++
      }
      rerun({cat:""})
      for(const d of T.definitions){
        const id=d.definition_id
        view(id)
        const n=count("#codebody [data-rule]")
        check(n===groups.get(id).length,id+" rules")
        const snippet=$("#r-snippet").textContent
        check(snippet.startsWith("library(UKBAnalytica)\n\n")&&!snippet.includes("::"),id+" R package loading")
        check(snippet.includes(" = create_disease_definition(")&&snippet.includes("cases <- extract_cases_by_source("),id+" R definition")
        check(snippet.includes("| "+id+" v"+d.definition_version),id+" R version")
        const original=[...codeRows(activeRules,false)],expanded=[...codeRows(activeRules,true)]
        check(original.length===n&&expanded.length===expandedCount(activeRules),id+" CSV counts")
        check(new Set(expanded.map(ruleKey)).size===n,id+" source rule coverage")
        for(const row of [...original,...expanded]){
          const evidence=JSON.parse(row.code_references_json)
          check(evidence.length&&evidence.every(x=>x.reference_id&&x.citation&&x.url),id+" references")
          check(row.ukb_meaning||row.match_rule==="regex",id+" dictionary label")
          check(row.match_rule!=="prefix"||row.export_match!=="exact"||row.ukb_selectable==="Y",id+" selectable codes")
        }
        for(const tr of document.querySelectorAll("#codebody [data-rule]")){
          const rule=activeRules[+tr.dataset.rule],expected=expectedByRule.get(rule)||[]
          const button=tr.querySelector("[data-expand]")
          check(!!button===!!expected.length,id+" expand control "+rule.code)
          if(rule.match_rule==="prefix")total.prefixRules++
          if(!button)continue
          button.click()
          const children=[...tr.nextElementSibling.querySelectorAll(".subitem")]
          const actual=children.map(a=>a.dataset.child)
          check(actual.length===expected.length&&actual.every(c=>expected.includes(c))&&new Set(actual).size===actual.length,id+" subcodes")
          for(const a of children){
            const original=dictionaries[rule.code_system].entries[a.dataset.child][0]
            check(a.querySelector("span").textContent===original,id+" UKB label "+a.dataset.child)
          }
          button.click()
          total.expanded++
          total.covered+=actual.length
        }
        check(count("#refbody .ref")===references.get(id).length,id+" references")
        const evidence=Array.from(document.querySelectorAll("#codebody .refcount"),el=>Number(el.textContent))
        check(evidence.reduce((a,b)=>a+b,0)===support.get(id).length,id+" rule links")
        check(!$("#app").textContent.includes("undefined"),id+" missing label")
        total.definitions++;total.rules+=n
      }
      for(const [pid,defs] of group(T.definitions,"phenotype_id")){
        if(defs.length<2)continue
        compare(pid)
        const expected=defs.reduce((n,d)=>n+groups.get(d.definition_id).length,0)
        const ids=Array.from(document.querySelectorAll(".matrix .chip"),el=>el.dataset.rule)
        check(count(".matrix thead a")===defs.length&&ids.length===expected&&new Set(ids).size===expected,pid+" comparison")
        total.comparisons++
      }
      return total
    })
    await p.reload()
    await p.fill("#q","MACE-3P")
    assert.equal(await p.locator("#results .name").first().getAttribute("href"),"#view/curated_mace_3p")
    await p.fill("#q","J44")
    await p.click("#results .name")
    await p.waitForSelector("#codebody")
    assert.equal(await p.locator("#codebody [data-rule]").count(),3)
    await p.locator(".refcount").first().click()
    await p.waitForSelector("dialog[open] .ref")
    await p.keyboard.press("Escape")
    await p.click(".head-actions a")
    await p.waitForSelector(".matrix")
    await p.setViewportSize({width:375,height:820})
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    async function download(selector){
      const pending=p.waitForEvent("download")
      await p.click(selector)
      const stream=await (await pending).createReadStream()
      const chunks=[]
      for await(const chunk of stream)chunks.push(chunk)
      return Buffer.concat(chunks).toString()
    }
    const data=JSON.parse(await download('[data-file="json"]'))
    assert.equal(data.phenotype.phenotype_id,"copd")
    assert.equal(data.rules.length,await p.locator(".matrix .chip").count())
    await p.click('nav a[href="#explore"]')
    await p.fill("#q","E11.9")
    await p.selectOption("#sys","ICD10")
    await p.selectOption("#mode","prefix")
    await p.click('a.hit-reason[href*="curated_t2dm"]')
    await p.waitForSelector(".expand-code")
    assert.equal(await p.locator("#codebody [data-rule]").count(),2)
    await p.locator(".expand-code").first().click()
    assert.equal(await p.locator("#codebody .subitem").count(),10)
    assert.equal(await p.locator("#codebody .subitem.matched").getAttribute("data-child"),"E119")
    const prefix=await download('#codebody [data-act="save-prefix"]')
    assert.equal(prefix.trimEnd().split("\r\n").length,12)
    assert(prefix.includes("E11.9")&&prefix.includes("ukb_meaning")&&prefix.includes("code_references_json"))
    const original=await download('#codes [data-file="codes"]')
    const expanded=await download('#codes [data-file="expanded"]')
    assert.equal(original.trimEnd().split("\r\n").length,5)
    assert.equal(expanded.trimEnd().split("\r\n").length,25)
    assert(!original.includes('"E119"')&&expanded.includes('"E119"'))
    await p.selectOption("#branch","hospital")
    assert.equal(await p.locator("#codebody [data-rule]").count(),1)
    await p.click('[data-choice="pomegranate_diabetes_t2"]')
    await p.waitForSelector('[data-choice="pomegranate_diabetes_t2"].chosen')
    assert.equal(await p.inputValue("#rule-mode"),"prefix")
    assert.equal(await p.inputValue("#rule-system"),"ICD10")
    assert.equal(await p.inputValue("#find-code"),"E11.9")
    assert.equal(await p.inputValue("#branch"),"hospital")
    assert.equal(await p.locator("#codebody [data-rule]").count(),1)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await p.click('[data-tab="r"]')
    assert((await p.textContent("#r-snippet")).includes(" = parse_gp_query(data.frame("))
    await p.click('[data-choice="curated_t2dm"]')
    await p.waitForSelector('[data-choice="curated_t2dm"].chosen')
    assert(await p.isVisible("#r-snippet"))
    const r=await download('#r [data-file="r"]')
    assert.equal(r,await p.textContent("#r-snippet"))
    assert(r.includes('icd10_pattern = "^E11"')&&r.includes("sr_codes = 1223")&&r.includes("130708L"))
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await p.setViewportSize({width:1200,height:720})
    await p.click(".head-actions a")
    await p.waitForSelector(".matrix")
    assert.equal(await p.locator(".comparewrap").evaluate(el=>getComputedStyle(el).overflowY),"auto")
    assert.equal(expanded,await download('.matrix [data-file="expanded"][data-id="curated_t2dm"]'))
    await p.click('.matrix a[href="#view/curated_t2dm?tab=refs&from=compare"]')
    await p.waitForSelector("#refs")
    await p.click(".back")
    await p.waitForSelector(".matrix")
    await p.click('.matrix a[href="#view/curated_t2dm?tab=r&from=compare"]')
    await p.waitForSelector("#r-snippet")
    assert.equal(await p.getAttribute(".back","href"),"#compare/type_2_diabetes")
    await p.click('nav a[href="#downloads"]')
    await p.waitForSelector(".download-list")
    assert.equal(await p.locator('.download-list [data-file="expanded"]').count(),1)
    assert.deepEqual(errors,[])
    console.log("Verified",totals)
  }finally{await browser.close()}
}
check().catch(error=>{console.error(error);process.exitCode=1})
