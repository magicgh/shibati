// Build placement labels from the accepted source. Neither the query nor
// generated labels need to be saved in the tab. Custom code stays inert.
const names=[
  /狗|犬|\b(dogs?|pugs?|pupp(?:y|ies))\b/,/猫|\b(cats?|kittens?)\b/,
  /灯笼|\blanterns?\b/,/风扇|电扇|\bfans?\b/,/灯泡|灯具|路灯|\blamps?\b/,
  /盆栽|花盆|植物|\b(plants?|planters?|flowerpots?)\b/,/树|黄葛|\btrees?\b/,
  /椅|凳|\b(benches|bench|chairs?|seats?|stools?)\b/,/桌|\btables?\b/,
  /行人|路人|老人|老伯|大爷|婆婆|棒棒|\b(npcs?|pedestrians?|persons?|people|porters?)\b/,
  /扶梯|\bescalators?\b/,/平台|升降台|\bplatforms?\b/,/传送带|输送带|\b(conveyors?|belts?)\b/,
  /箱|盒|\b(boxes|box|crates?|cases?)\b/,/包裹|\b(parcels?|packages?)\b/,
  /招牌|标志|牌子|\b(signs?|signboards?)\b/,/推车|摊车|挑担|扁担|箩筐|\bcarts?\b/,
  /雕[像塑]|\b(statues?|sculptures?)\b/,/鸟|鸽|\b(birds?|pigeons?)\b/,
]
const materials=[
  /铁|金属|\b(metal|iron|steel)\b/,/木|\b(wood|wooden|timber)\b/,
  /石|\b(stone|rock)\b/,/玻璃|\bglass\b/,
]
const colors=[/红|\bred\b/,/橙|\borange\b/,/黄|\byellow\b/,/绿|\bgreen\b/,/蓝|青|\b(blue|cyan)\b/,
  /紫|\b(purple|violet)\b/,/粉|\bpink\b/,/黑|\bblack\b/,/白|\bwhite\b/,/灰|\bgr[ae]y\b/]
function hue(hex){
  const [r,g,b]=hex.match(/../g).map(s=>parseInt(s,16))
  const high=Math.max(r,g,b),range=high-Math.min(r,g,b)
  if(high<45)return 7
  if(range<22)return high>207?8:9
  const h=((high===r?(g-b)/range:high===g?(b-r)/range+2:(r-g)/range+4)+6)%6
  return h<.27||h>5.7?0:h<.69?1:h<1.19?2:h<2.96?3:h<4.31?4:h<5.14?5:6
}
const generic=/^(?:js|src|svg|ts|the|with|one|first|last|second|third|this|that|into|there|here|these|change|make|more|from|new|move|add|remove|different|colour|color|paint|existing|please|and|for|view|root|kind|spot|place|child|motion|const|return|import|function|export|default|after|before)$/
function terms(source){
  const text=source.normalize('NFKC').replace(/([a-z\d])([A-Z])/g,'$1 $2').replace(/_/g,' ').toLowerCase()
  const result=new Set()
  for(const [word] of text.matchAll(/[a-z][a-z0-9]{2,}|\p{Script=Han}+/gu)){
    if(generic.test(word))continue
    if(/^[a-z]/.test(word))result.add(word)
    else for(let i=1;i<word.length;i++)result.add(word.slice(i-1,i+1))
  }
  for(const [i,r] of names.entries())if(r.test(text))result.add('kind'+i)
  for(const [i,r] of materials.entries())if(r.test(text))result.add('material'+i)
  for(const [i,r] of colors.entries())if(r.test(text))result.add('tint'+i)
  for(const [,hex] of text.matchAll(/(?:0x|#)([\da-f]{6})\b/g)){
    result.add(hex)
    result.add('tint'+hue(hex))
  }
  return result
}

export function choose(subject,placements,base,files){
  if(placements.length===1)return placements[0].slot
  const query=terms(subject),lower=subject.toLowerCase()
  const original=new Set(base.split('\n').map(line=>line.trim()))
  const candidates=placements.map(({slot,items,code,paths,last})=>{
    let score=0
    for(const path of paths){
      const p=path.toLowerCase()
      if(lower.includes(p))score+=1000
      else if(lower.includes(p.slice(p.lastIndexOf('/')+1)))score+=300
    }
    // Do not infer a dog from an example in the shared placement template
    // or a wooden crate from every call to the box primitive.
    const added=items?JSON.stringify(items):code.split('\n').filter(line=>!original.has(line.trim())).join('\n')
    const identifiers=terms(added.replace(/\.\s*box\s*\(/g,'(')+' '+[...paths].join(' '))
    const body=terms([...paths].map(p=>files[p]).join('\n').replace(/\.\s*box\s*\(/g,'('))
    for(const word of query){
      const weight=word.startsWith('kind')?20:word.startsWith('material')?6:7
      if(identifiers.has(word))score+=weight
      else if(body.has(word))score+=weight*.6
    }
    return {slot,score,last}
  })
  const best=Math.max(...candidates.map(c=>c.score))
  const same=candidates.filter(c=>c.score===best)
  const order=subject.match(/第([一二三四五六七八九十]|\d+)|\b(first|second|third|fourth|fifth)\b/i)
  if(order){
    const n=order[2]?['first','second','third','fourth','fifth'].indexOf(order[2].toLowerCase()):
      Number(order[1])?Number(order[1])-1:'一二三四五六七八九十'.indexOf(order[1])
    return same[n]?.slot??same.at(-1).slot
  }
  if(/最早|最初|原来|之前|\b(earlier|original|oldest)\b/i.test(subject))return same[0].slot
  return same.reduce((a,b)=>a.last>b.last?a:b).slot
}
