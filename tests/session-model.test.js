import { strict as assert } from 'node:assert'
import test from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { applyEdits, requestEdit, protectedSettings } from '../src/session/model.js'
import { settingsRequest } from '../src/session/intent.js'

const path='src/streets.js',anchor='src/additions.js'
const before='const title = "旧街"',after='const title = "茶铺"'
const edit={path,before,after}
const marker='// Place additional street details here.'
const files=Object.freeze({
  'index.html':'<main>十八梯</main>',
  [path]:before+'\nconst speed = 2.1\n',
  [anchor]:"import { M } from './math.js'\nexport function additions(w, view) {\n  "+marker+'\n}\n'
})
const defaults={base:'https://model.invalid',key:'local-session-fixture-21',model:'user-choice',prompt:'把旧街改成茶铺',files,lang:'zh'}
const changes={patches:[edit],summary:'更新名称'}
const json=value=>new Response(JSON.stringify(value))
const chat=text=>json({choices:[{message:{content:text}}]})
const ok=()=>chat(JSON.stringify(changes))

// Use an in-process transport for every request. A test URL is never contacted.
function transport(t,produce=ok){
  const calls=[]
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    calls.push({url,options,body:JSON.parse(options.body)})
    return produce(calls.length)
  })
  return calls
}

test('one local lookup, a single chat POST and a validated patch, with no session data in the body',async t=>{
  const calls=transport(t,()=>chat('Here is the change.\n\x60\x60\x60json\n'+JSON.stringify(changes)+'\n\x60\x60\x60'))
  const events=[]
  const spot={x:2,y:-3.4,z:6.5,yaw:.9,width:.8},near={kind:'tea',x:1,y:-3.4,z:2,angle:0,width:1,depth:.7}
  const view={x:1.5,y:-1.82,z:9,pitch:-.2,yaw:.9,secret:defaults.key,
    spots:[{...spot,other:'omitted'},null],nearby:[{...near,extra:'omitted'}]}
  const snapshot={...files,'src/session.js':'HOST_ONLY','src/session/ui.js':'HOST_ONLY','src/main.js':'HOST_ONLY','src/ui.js':'HOST_ONLY','index.html':'HOST_ONLY','src/style.css':'HOST_ONLY','src/map.js':'HOST_ONLY','private.txt':'HOST_ONLY'}
  const result=await requestEdit({...defaults,view,files:snapshot,onProgress:(...args)=>events.push(args)})
  assert.deepEqual(result,changes)
  assert.equal(calls.length,1)
  const [{url,body,options}]=calls
  assert.equal(url,defaults.base+'/v1/chat/completions')
  assert.equal(options.method,'POST')
  assert.equal(options.credentials,'omit')
  assert.equal(options.referrerPolicy,'no-referrer')
  assert.equal(options.redirect,'error')
  assert.equal(options.headers.Authorization,'Bearer '+defaults.key)
  assert.equal(body.model,defaults.model)
  assert.equal(body.store,false)
  assert.deepEqual(body.messages.map(m=>m.role),['system','user'])
  const input=JSON.parse(body.messages[1].content)
  assert.equal(input.task,defaults.prompt)
  assert.deepEqual(input.view.spots,[spot])
  assert.deepEqual(input.view.nearby,[near])
  assert.ok(input.sources.some(p=>p.path===anchor&&p.source.includes(marker)))
  for(const forbidden of [defaults.key,defaults.base,'HOST_ONLY','omitted','Authorization']){
    assert.equal(options.body.includes(forbidden),false)
  }
  assert.deepEqual([...new Set(events.map(([phase])=>phase))],['search','edit','check'])
  assert.ok(events.every(([,n],i)=>n>=0&&n<=1&&(i===0||events[i-1][1]<=n)))
  assert.equal(events.at(-1)[1],.9)
  assert.equal(files[path].includes(after),false)
})

test('local base URL forms and a complete Responses URL use the requested provider exactly once',async t=>{
  const calls=transport(t,n=>n===6?
    json({output:[
      {type:'reasoning',content:[{text:'[hidden]'}]},
      {type:'message',content:[{type:'output_text',text:JSON.stringify(changes)}]}
    ]}):ok())
  const forms=[
    ['http://localhost:3030/v1/','http://localhost:3030/v1/chat/completions'],
    ['http://127.0.0.1:11434','http://127.0.0.1:11434/v1/chat/completions'],
    ['http://[::1]:9000/gateway','http://[::1]:9000/gateway/v1/chat/completions'],
    ['https://model.invalid/api/v3/','https://model.invalid/api/v3/chat/completions'],
    ['https://model.invalid/custom/chat/completions/','https://model.invalid/custom/chat/completions'],
    ['https://model.invalid/v1/responses/','https://model.invalid/v1/responses']
  ]
  for(const [base,expected] of forms){
    assert.deepEqual(await requestEdit({...defaults,base}),changes)
    assert.equal(calls.at(-1).url,expected)
  }
  assert.equal(calls.length,forms.length)
  const {body}=calls.at(-1)
  assert.equal(body.messages,undefined)
  assert.equal(body.model,defaults.model)
  assert.ok(body.instructions.includes('additions'))
  assert.equal(JSON.parse(body.input).task,defaults.prompt)
})

test('no credentials, an unsafe endpoint or a secret copied into content never starts a request',async t=>{
  const calls=transport(t)
  const invalid=['http://model.invalid','http://localhost.other.invalid','http://127.0.0.1.evil.invalid',
    'ftp://localhost','javascript:alert(1)','data:text/html,hello','//model.invalid','https://a:b@example.invalid',
    'https://example.invalid?key=test','https://example.invalid/#fragment','https://example.invalid\\@other.invalid']
  for(const base of invalid)await assert.rejects(requestEdit({...defaults,base}),/HTTPS/)
  for(const name of ['key','model','base','prompt']){
    for(const empty of [undefined,null,'   '])await assert.rejects(requestEdit({...defaults,[name]:empty}))
  }
  for(const fields of [{prompt:'test '+defaults.key},{model:defaults.key},{files:{[path]:defaults.key}}]){
    await assert.rejects(requestEdit({...defaults,...fields}),/密钥/)
  }
  await assert.rejects(requestEdit({...defaults,files:{'src/session.js':'editor'}}),/源码/)
  await assert.rejects(requestEdit({...defaults,key:'\tbad\r\nvalue'}))
  assert.equal(calls.length,0)
})

test('local selection finds a Chinese request in a multi-megabyte project and a long source line',async t=>{
  const calls=transport(t,()=>chat(JSON.stringify({patches:[{path:'src/window.js',before:'青石巷门牌',after:'山城巷门牌'}]})))
  const text='const names="'+'甲'.repeat(18000)+'青石巷门牌'+'巷'.repeat(18000)+'"'
  const sources={...files,'src/window.js':text,'src/interiorTea.js':'export function pourTea(){}'}
  for(let i=0;i<310;i++)sources['src/lane'+i+'.js']='// '+('paving '.repeat(1600))+'\n'
  const result=await requestEdit({...defaults,lang:'en',files:sources,prompt:'茶馆的“青石巷门牌”换字'})
  const {body,options}=calls[0]
  const {sources:sent}=JSON.parse(body.messages[1].content)
  assert.equal(calls.length,1)
  assert.ok(Buffer.byteLength(options.body)<45000)
  assert.ok(sent.some(p=>p.path==='src/window.js'&&p.source.includes('青石巷门牌')))
  assert.ok(sent.some(p=>p.path==='src/interiorTea.js'))
  assert.ok(sent.every(p=>sources[p.path].includes(p.source)))
  assert.ok(applyEdits(sources,result.patches)['src/window.js'].includes('山城巷门牌'))
})

test('a second independent request starts with the original sources and no prior messages',async t=>{
  const calls=transport(t,()=>chat([{type:'text',text:JSON.stringify(changes)}]))
  await requestEdit({...defaults,prompt:'FIRST_REQUEST'})
  await requestEdit({...defaults,prompt:'SECOND_REQUEST'})
  assert.equal(calls.length,2)
  assert.ok(!calls[1].options.body.includes('FIRST_REQUEST'))
  assert.equal(calls[1].body.messages.length,2)
  assert.ok(!calls[1].options.body.includes('更新名称'))
  assert.ok(!calls[1].options.body.includes(after))
})

test('existing edits use the original offsets, preserve CRLFs and literal replacement symbols',()=>{
  const original=Object.freeze({...files,[path]:'abc\r\ndef\r\nxyz\r\n'})
  const output=applyEdits(original,[
    {path,before:'xyz',after:'$& $1 $$'},
    {path,before:'abc',after:'def'},
    {path,before:'def',after:'ghi'}
  ])
  assert.equal(output[path],'def\r\nghi\r\n$& $1 $$\r\n')
  assert.equal(output['index.html'],files['index.html'])
  assert.equal(output[anchor],files[anchor])
  assert.notEqual(output,original)
  assert.equal(original[path],'abc\r\ndef\r\nxyz\r\n')
})

test('new scene modules, raw SVG and WGSL are connected to a modified original',async t=>{
  const patchList=[
    {path:anchor,before:marker,after:'paint(w,view)'},
    {path:anchor,before:'export function additions',after:"import { paint } from './extra/paint.js'\nexport function additions"},
    {path:'src/extra/paint.js',before:'',after:[
      "import art from './art.svg?raw'","import shader from '../shader.wgsl?raw'",
      "export function paint(w,view){return [art,shader]}"].join('\n')},
    {path:'src/extra/art.svg',before:'',after:'<svg/>'},
    {path:'src/shader.wgsl',before:'',after:'fn main() {}'}
  ]
  const calls=transport(t,()=>json({output_text:JSON.stringify({edits:patchList})}))
  const res=await requestEdit({...defaults,base:defaults.base+'/v1/responses',prompt:'加一个路边物件'})
  assert.equal(calls.length,1)
  assert.deepEqual(res.patches,patchList)
  const output=applyEdits(files,res.patches)
  assert.ok(output[anchor].includes('paint(w,view)'))
  assert.ok(output['src/extra/paint.js'].includes('./art.svg?raw'))
  assert.equal(output['src/shader.wgsl'],'fn main() {}')
  assert.equal(files['src/extra/paint.js'],undefined)
  assert.throws(()=>applyEdits(files,patchList.slice(2)),/引入/)
  assert.throws(()=>applyEdits(files,[...patchList,patchList.at(-1)]),/新增/)
})

test('paths cannot leave the source tree, shadow host files or use prototype properties',()=>{
  const denied=['../index.html','/src/main.js','src/../src/main.js','src/a//b.js','src/a\\b.js','src/%2e%2e/a.js',
    'src/session.js','src/session/editor.js','src/SESSION/model.js','src/a/../session/model.js','tests/test.js',
    'src/constructor/run.js','src/__proto__.js','src/prototype.js','__proto__','src/main.js\0','src/.env.js',
    'src/main.html','src/new.bin','src/icon.png','package.json','index.html','src/main.js','src/UI.js',
    'src/controls.js','src/map.js','src/nav.js','src/calendar.js','src/audio.js','src/settings.js',
    'src/preview.js','src/style.css','src/extra/extra.css','src/create.js','src/session/scope.js']
  for(const path of denied){
    assert.throws(()=>applyEdits({...files,[path]:'old'},[{path,before:'old',after:'new'}],'en'),/3D scene files/,path)
  }
  assert.throws(()=>applyEdits(files,[Object.create(edit)]),/格式/)
})

test('the clock, weather, device tier and renderer choice are settings, not scene files',()=>{
  for(const path of ['src/solar.js','src/climate.js','src/lunar.js','src/device.js','src/render/index.js','src/render/fallback.js']){
    assert.throws(()=>applyEdits({...files,[path]:'old'},[{path,before:'old',after:'new'}],'en'),/3D scene files/,path)
  }
  for(const path of ['src/render/shading.js','src/solarPanel.js','src/placed/climateTree.js']){
    assert.equal(applyEdits({...files,[path]:'old'},[{path,before:'old',after:'new'}],'en')[path],'new',path)
  }
})

test('the isolated renderer receives every lettering sheet, since it cannot fetch one',()=>{
  const list=(file,name)=>JSON.parse(new RegExp('const '+name+'=(\\[[^\\]]*\\])').exec(readFileSync(new URL('../'+file,import.meta.url),'utf8'))[1].replaceAll("'",'"'))
  const sheets=list('src/session/harness.js','sheets')
  for(const family of list('src/handwriting.js','families'))assert.ok(sheets.includes(family),family)
  for(const sheet of sheets)assert.ok(existsSync(new URL('../public/ink/'+sheet+'.svg',import.meta.url)),sheet)
})

test('requests to change the interface or the clock are answered without a model call',()=>{
  for(const prompt of ['把界面改成英文','隐藏按钮','关掉声音','把时间调到晚上','调成晚上','让天黑下来','修改API密钥',
    'change the UI language to English','hide the HUD','turn off the sound','set the time to midnight','make it night'])
    assert.ok(settingsRequest(prompt),prompt)
  for(const prompt of ['加一个挂钟','在墙上挂一张地图','给面馆加一块菜单','add a menu board','change the clock tower color to red',
    'add a wall clock showing the time','把灯笼改成晚上会亮的','把招牌字体改成楷书','修改排水系统','在这里设置一个路障','给电梯加一个按钮'])
    assert.ok(!settingsRequest(prompt),prompt)
  assert.match(protectedSettings('zh'),/时钟/)
  assert.match(protectedSettings('en'),/clock/)
})

test('ambiguous, overlapping, absent, oversized, empty and destructive edits fail atomically',()=>{
  const snapshot=Object.freeze({...files,[path]:'ababa'})
  for(const patches of [
    [],null,[null],[{path,before:1,after:'x'}],[{path,before:'aba',after:'one'}],
    [{path,before:'ababa',after:'ababa'}],[{path,before:'wrong',after:'abc'}],
    [{path,before:'abab',after:'abc'},{path,before:'bab',after:'abc'}],
    [{path,before:'ababa',after:'  '}],[{path,before:'',after:'extra'}],
    [{path,before:'ababa',after:'x'.repeat(200000)}],
    [{path,before:'ababa',after:'重'.repeat(96000)}],
    Array.from({length:49},()=>({path,before:'ababa',after:'x'}))
  ]){
    assert.throws(()=>applyEdits(snapshot,patches))
    assert.equal(snapshot[path],'ababa')
  }
  assert.throws(()=>applyEdits(files,[edit,{path:'src/missing.js',before:'x',after:'y'}]))
  assert.ok(files[path].includes(before))
})

test('cancellation works before lookup, during selection and during a pending provider reply',async t=>{
  const controller=new AbortController(),calls=transport(t,()=>new Promise(()=>{}))
  controller.abort(defaults.key)
  await assert.rejects(requestEdit({...defaults,signal:controller.signal}),{name:'AbortError',message:'已取消修改。'})
  const early=new AbortController()
  await assert.rejects(requestEdit({...defaults,signal:early.signal,onProgress:()=>early.abort()}),{name:'AbortError'})
  assert.equal(calls.length,0)
  const late=new AbortController()
  const pending=requestEdit({...defaults,signal:late.signal,lang:'en'})
  while(!calls.length)await new Promise(done=>setTimeout(done,1))
  late.abort(defaults.key)
  await assert.rejects(pending,{name:'AbortError',message:'Edit cancelled.'})
  assert.equal(calls.length,1)
  assert.equal(calls[0].options.signal,late.signal)
})

test('provider failures, malformed output and invalid patches never leak payloads or trigger a retry',async t=>{
  const secret='private-provider-response-'+defaults.key
  const replies=[
    ()=>{throw new Error(secret)},
    ...[400,401,403,404,413,429,500].map(status=>()=>new Response(secret,{status})),
    ()=>new Response(secret),()=>chat('partial { '+secret),()=>chat('[]'),
    ()=>chat(JSON.stringify({patches:[{...edit,before:'missing'}]})),
    ()=>chat(JSON.stringify({...changes,summary:secret})),
    ()=>chat('x'.repeat(800000))
  ]
  const calls=transport(t,n=>replies[n-1]())
  for(let i=0;i<replies.length;i++){
    await assert.rejects(requestEdit({...defaults,lang:'en'}),error=>{
      assert.doesNotMatch(error.message,/[\p{Script=Han}]/u)
      assert.ok(!error.message.includes(defaults.key)&&!error.message.includes('private-provider-response'))
      return true
    })
    assert.equal(calls.length,i+1)
  }
})

test('scene imports are accepted while linked HTML and CSS patches are rejected',()=>{
  const added={path:'src/tag.svg',before:'',after:'<svg></svg>'}
  const html={path:'index.html',before:'<main>',after:'<main><img src="src/tag.svg">'}
  const css={path:'src/style.css',before:'red',after:'url(tag.svg)'}
  const js={...edit,after:'const url=new URL("./tag.svg",import.meta.url)'}
  for(const patch of [html,css]){
    assert.throws(()=>applyEdits({...files,'src/style.css':'body{background:red}'},[patch,added]),/三维场景/)
  }
  assert.equal(applyEdits(files,[js,added])[added.path],added.after)
  const chunk={path:'src/bench.js',before:'',after:'export default 1'}
  const main={...edit,after:'const bench=import("./bench.js")'}
  assert.equal(applyEdits(files,[main,chunk])[chunk.path],chunk.after)
  for(const after of ["// import './bench.js'","/* import './bench.js' */",'const unused="import \'./bench.js\'"']){
    assert.throws(()=>applyEdits(files,[{...edit,after},chunk]),/引入/)
  }
})

test('nearby shops, literal signs and street names select the local implementation',async t=>{
  const calls=transport(t)
  const modules=['tenants','noodleLabels','interiorNoodles','ground','geography','interiorTea','interiorTeaLabels','interiorHotpot']
  const fixtures={...files}
  for(const name of modules)fixtures['src/'+name+'.js']='export function '+name+'(){}'
  const cases=[
    ['把石梯加宽一点',['ground','geography']],
    ['小面馆招牌换成老杨小面',['tenants','noodleLabels']],
    ['Add a seat to this shop',['interiorTea']]
  ]
  const view={nearby:[{kind:'tea',x:0,y:1,z:0}]}
  for(const [prompt,names] of cases){
    await requestEdit({...defaults,files:fixtures,prompt,view})
    const {sources}=JSON.parse(calls.at(-1).body.messages[1].content)
    for(const name of names)assert.ok(sources.some(p=>p.path==='src/'+name+'.js'),name)
  }
})

test('split UTF-8 chunks, JSON fences and provider commentary are parsed without evaluating text',async t=>{
  const payload='[result]\n\x60\x60\x60json\n'+JSON.stringify(changes)+'\n\x60\x60\x60\n(done)'
  const input=Buffer.from(JSON.stringify({output_text:payload}))
  const split=input.indexOf(Buffer.from('更新'))+1
  const calls=transport(t,()=>new Response(new ReadableStream({
    start(controller){
      controller.enqueue(input.subarray(0,split))
      controller.enqueue(input.subarray(split))
      controller.close()
    }
  })))
  assert.deepEqual(await requestEdit({...defaults,base:defaults.base+'/responses'}),changes)
  assert.equal(calls.length,1)
})

test('refusals, truncated output, bad edits and oversized replies abort the whole operation',async t=>{
  const returns=[
    ()=>json({choices:[{message:{refusal:'not available',content:JSON.stringify(changes)}}]}),
    ()=>json({choices:[{finish_reason:'length',message:{content:JSON.stringify(changes)}}]}),
    ()=>json({status:'incomplete',output_text:JSON.stringify(changes)}),
    ()=>chat(JSON.stringify({patches:[edit,{path:'src/session/model.js',before:'',after:'void 0'}]})),
    ()=>new Response(null,{headers:{'Content-Length':'960000'}})
  ]
  const requests=transport(t,i=>returns[i-1]())
  for(let i=0;i<returns.length;i++){
    await assert.rejects(requestEdit(defaults),err=>/[\p{Script=Han}]/u.test(err.message))
    assert.equal(requests.length,i+1)
    assert.equal(files[path].includes(after),false)
  }
})

test('Five explicit providers use a single selected protocol and keep keys in request headers',async t=>{
  const text=JSON.stringify(changes)
  const calls=transport(t,n=>[
    json({output:[{type:'message',content:[{type:'output_text',text}]}]}),
    json({content:[{type:'thinking',thinking:'skip'},{type:'text',text}],stop_reason:'end_turn'}),
    json({candidates:[{finishReason:'STOP',content:{parts:[{text:'omit',thought:true},{text}]}}]}),
    ok(),ok()
  ][n-1])
  const settings=[
    ['openai','https://api.openai.com/v1','/responses'],
    ['claude','https://api.anthropic.com','/v1/messages'],
    ['gemini','https://generativelanguage.googleapis.com/v1beta','/models/user-choice:generateContent'],
    ['openrouter','https://openrouter.ai/api/v1','/chat/completions'],
    ['compatible','https://another.invalid/v1','/chat/completions']
  ]
  for(const [provider,base,path] of settings){
    assert.deepEqual(await requestEdit({...defaults,provider,base}),changes)
    const {url,body,options}=calls.at(-1)
    assert.equal(url,base+path)
    assert.equal(options.body.includes(defaults.key),false)
    const headers=options.headers
    if(provider==='claude'){
      assert.equal(headers['x-api-key'],defaults.key)
      assert.ok(headers['anthropic-version'])
      assert.equal(body.messages[0].role,'user')
      assert.ok(body.max_tokens>0&&body.system)
    }else if(provider==='gemini'){
      assert.equal(headers['x-goog-api-key'],defaults.key)
      assert.equal(body.contents[0].role,'user')
      assert.ok(body.systemInstruction.parts[0].text.includes('patches'))
    }else assert.equal(headers.Authorization,'Bearer '+defaults.key)
  }
  await assert.rejects(requestEdit({...defaults,provider:'unknown'}))
  await assert.rejects(requestEdit({...defaults,provider:'gemini',model:'../wrong'}))
  assert.equal(calls.length,5)
})
