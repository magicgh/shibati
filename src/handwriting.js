import { min, max, abs, rng, sin, cos, floor, TAU } from './math.js'

// One traced sheet per instrument and hand. Long Cang is a running ballpoint
// hand, Ma Shan Zheng the sign painter's regular brush, Zhi Mang Xing a quick
// brush, Yozai an everyday pen, Xiaolai a felt tip, WenKai a careful school
// hand and Marker Gothic the block capitals of a marker or a flat brush.
const families=['pen','paint','brush','biro','felt','kai','marker']
const hands=Object.fromEntries(families.map(k=>[k,new Map()]))
export async function loadHandwriting(base){
  const results=await Promise.allSettled(families.map(async id=>{
    const url=base+'ink/'+id+'.svg'
    const response=await fetch(globalThis.__ink?.(url)??url)
    if(!response.ok)throw new Error('Could not load '+id+' lettering')
    const text=await response.text()
    const em=Number(/data-em="(\d+)"/.exec(text)?.[1]??1000)
    const letters=hands[id]
    for(const [,code,box,outline] of text.matchAll(/<path id="u([0-9a-f]+)" data-box="([^"]+)" d="([^"]+)"/g))
      letters.set(String.fromCodePoint(parseInt(code,16)),{em,box:box.split(' ').map(Number),outline})
  }))
  // The street can still be written with fewer sheets, but never without a pen.
  const failed=results.filter(r=>r.status==='rejected')
  if(failed.length)console.warn(...failed.map(r=>r.reason))
  if(!hands.pen.size)throw new Error('Could not load pen lettering')
}

// Absolute or relative quadratic contours, parsed once into em coordinates.
// Holes and dots that sit inside a larger outline travel with it, so every
// group is one connected part of the character as a writer would make it.
function anatomy(letter){
  if(letter.groups)return letter.groups
  const parts=letter.outline.match(/[MLQHVZmlqhvz]|-?\d+/g)
  const loops=[]
  let x=0,y=0,sx=0,sy=0,op='M',loop=null
  const next=rel=>+parts[i++]+rel
  let i=0
  while(i<parts.length){
    if(isNaN(parts[i]))op=parts[i++]
    else if(!op){i++;continue}
    const relative=op>='a',o=op.toUpperCase()
    if(o==='Z'){if(loop)loops.push(loop);loop=null;x=sx;y=sy;op=null;continue}
    if(!loop&&o!=='M')loop=[[x,y]]
    if(o==='M'){
      if(loop?.length>1)loops.push(loop)
      x=sx=next(relative?x:0);y=sy=next(relative?y:0)
      loop=[[x,y]];op=relative?'l':'L'
      continue
    }
    if(o==='Q'){
      const qx=next(relative?x:0),qy=next(relative?y:0)
      const ex=next(relative?x:0),ey=next(relative?y:0)
      loop.push([qx,qy,ex,ey]);x=ex;y=ey
      continue
    }
    if(o==='H')x=next(relative?x:0)
    else if(o==='V')y=next(relative?y:0)
    else{const ex=next(relative?x:0);y=next(relative?y:0);x=ex}
    loop.push([x,y])
  }
  if(loop)loops.push(loop)
  const boxes=loops.map(l=>{
    let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity
    for(const p of l)for(let k=0;k<p.length;k+=2){a=min(a,p[k]);b=min(b,p[k+1]);c=max(c,p[k]);d=max(d,p[k+1])}
    return [a,b,c,d]
  })
  const owner=boxes.map((q,j)=>{
    let best=-1,area=Infinity
    boxes.forEach((p,k)=>{
      const size=(p[2]-p[0])*(p[3]-p[1])
      if(k!==j&&p[0]<=q[0]&&p[1]<=q[1]&&p[2]>=q[2]&&p[3]>=q[3]&&size<area&&size>(q[2]-q[0])*(q[3]-q[1])){best=k;area=size}
    })
    return best
  })
  const root=j=>{while(owner[j]>=0)j=owner[j];return j}
  const groups=new Map()
  loops.forEach((l,j)=>{
    const k=root(j)
    if(!groups.has(k))groups.set(k,{loops:[],box:boxes[k]})
    groups.get(k).loops.push(l)
  })
  return letter.groups=[...groups.values()]
}

// A shared low frequency displacement field bends the two edges of a stroke
// together. Independent noise at each path coordinate would close small holes
// and turn narrow strokes into a sawtooth. Each connected part then shifts,
// turns and swells a little on its own, as separate pen movements do.
// Guides are in units of one em.
function inkPath(letter,seed,amount,parts=0){
  const groups=anatomy(letter)
  const {em,box:[cx,cy]}=letter
  const r=rng(Math.imul(seed??0,0x2c1b3c6d)^0x6ab07f33)
  const still=seed===undefined||amount===0
  if(still&&!parts)return letter.path??=trace(groups,(x,y)=>[x,y])
  const a=r(-3,3),b=r(-3,3),c=r(-3,3),d=r(-3,3)
  const e=r(-.052,.052),f=r(-.048,.048),g=r(-.06,.06)
  const bend=(x,y)=>{
    const s=(x-cx)/em,t=(y-cy)/em
    const dx=e*t+.018*sin(t*7.83+a+s*.92)+.0073*cos(s*10.7+b+t*4.2)+g*s*t
    const dy=f*s+.014*cos(s*6.89+c+t*.94)+.0059*sin(t*11.1+d-s*5.74)-g*s*s
    return [x+em*dx*amount,y+em*dy*amount]
  }
  const moves=groups.map(({box:[l,b0,r0,t0]})=>{
    const size=Math.hypot(r0-l,t0-b0)/em
    // Small parts such as dots wander further than a whole radical.
    const k=parts*(1.25-.6*min(1,size))
    return {ox:(l+r0)/2,oy:(b0+t0)/2,dx:em*k*r(-.026,.026),dy:em*k*r(-.022,.022),
      turn:k*r(-.055,.055),grow:1+k*r(-.05,.045)}
  })
  return trace(groups,(x,y,j)=>{
    const m=moves[j]
    const u=(x-m.ox)*m.grow,v=(y-m.oy)*m.grow
    const p=m.ox+m.dx+u*cos(m.turn)-v*sin(m.turn),q=m.oy+m.dy+u*sin(m.turn)+v*cos(m.turn)
    return still?[p,q]:bend(p,q)
  })
}

function trace(groups,move){
  const path=new Path2D()
  groups.forEach((group,j)=>{
    for(const loop of group.loops){
      loop.forEach((p,k)=>{
        if(k===0)path.moveTo(...move(p[0],p[1],j))
        else if(p.length===2)path.lineTo(...move(p[0],p[1],j))
        else path.quadraticCurveTo(...move(p[0],p[1],j),...move(p[2],p[3],j))
      })
      path.closePath()
    }
  })
  return path
}

// Writers. Each board or note is written by one person with one instrument.
// The pools say which hands a kind of job finds in the lane: a sign painter's
// brush, a shopkeeper's ballpoint, chalk or a felt marker on cardboard.
const pools={
  pen:[['biro',.31],['pen',.29],['kai',.21],['felt',.19]],
  brush:[['brush',.38],['paint',.27],['kai',.2],['felt',.15]],
  paint:[['paint',.31],['brush',.21],['kai',.24],['marker',.14],['pen',.1]],
  marker:[['marker',.42],['felt',.38],['pen',.2]],
  chalk:[['felt',.31],['biro',.24],['pen',.24],['kai',.21]],
}
// Stroke weight already present in each sheet. Brush sheets need little help.
const body={pen:1,paint:.48,brush:.72,biro:1.08,felt:.62,kai:.84,marker:.38}
const scramble=seed=>{
  let h=Math.imul((seed|0)^0x5bd1e995,0x2c1b3c6d)
  h^=h>>>15;h=Math.imul(h,0x297a2d39);h^=h>>>13
  return h>>>0
}
const covers=(family,text)=>{
  const sheet=hands[family]
  if(!sheet?.size)return false
  for(const ch of text)if(ch.trim()&&/[一-鿿]/.test(ch)&&!sheet.has(ch))return false
  return true
}

export function writer(seed,tool='pen',text=''){
  const pool=pools[tool]??pools[families.includes(tool)?'pen':tool]??pools.pen
  const r=rng(scramble(seed))
  let roll=r(),family=pool.at(-1)[0]
  for(const [id,p] of pool){if(roll<p){family=id;break}roll-=p}
  if(families.includes(tool)&&!pools[tool]&&r()<.5)family=tool
  if(text&&!covers(family,text))family=pool.map(p=>p[0]).find(id=>covers(id,text))??'pen'
  const painter=tool==='paint'
  // A sign painter works slowly with a straight edge. A note is not ruled.
  return {
    family,tool,
    slant:painter?r(-.04,.07):r(-.07,.21),
    wide:r(.88,1.1),
    size:painter?r(.015,.04):r(.03,.09),
    tilt:painter?r(.008,.028):r(.018,.072),
    drift:painter?r(.006,.02):r(.018,.07),
    slope:painter?r(-.012,.012):r(-.055,.05),
    space:painter?r(.01,.04):r(.03,.13),
    crowd:painter||r()<.62?0:r(.06,.2),
    weight:r(.62,1.48),
    mess:painter?r(.35,.7):r(.6,1.15),
    parts:painter?r(.2,.5):r(.5,1.15),
    press:r(.4,1.6),
    fade:painter?r(.92,.99):r(.78,.97),
  }
}

export function handFor(style,seed){
  return writer(seed,style).family
}

// One sign, ticket or notice is written by one person. While the atlas
// paints a tile, the first writer of each tool is kept for the rest of it.
let page=null
export function turnPage(){page=new Map()}
export function closePage(){page=null}
function penFor(seed,tool,text){
  let who=page?.get(tool)
  if(!who){
    who=writer(seed,tool,text)
    page?.set(tool,who)
  }else if(text&&!covers(who.family,text)){
    const pool=pools[tool]??pools.pen
    who={...who,family:pool.map(p=>p[0]).find(id=>covers(id,text))??'pen'}
  }
  return who
}

// Ink that soaked into paper, chalky slate or a dry brush on timber. The tile
// lives in device pixels, so scaled glyphs keep the same fine grain.
const grain=new Map()
function texture(ctx,tool){
  const colour=ctx.fillStyle
  if(typeof colour!=='string'||typeof document!=='object'||!ctx.createPattern)return null
  const key=colour+tool
  let tile=grain.get(key)
  if(tile===undefined){
    tile=null
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=96
    const g=canvas.getContext('2d')
    if(g){
      const r=rng(tool.length*7919+colour.length)
      g.fillStyle=colour
      g.fillRect(0,0,96,96)
      g.globalCompositeOperation='destination-out'
      // Tapered hairs and round specks: no straight edges that could read
      // as cut rectangles when a sign is seen up close.
      const dry=tool==='brush'||tool==='paint',chalk=tool==='chalk'
      for(let i=0;i<(dry?150:chalk?1500:340);i++){
        const x=r(0,96),y=r(0,96)
        g.fillStyle=`rgba(0,0,0,${dry?r(.05,.42):chalk?r(.12,.78):r(.03,.17)})`
        g.beginPath()
        if(dry)g.ellipse(x,y,r(2.5,13),r(.25,.8),r(-.12,.12),0,TAU)
        else if(chalk)g.ellipse(x,y,r(.25,1.7),r(.25,.75),r(-.5,.5),0,TAU)
        else g.ellipse(x,y,r(.3,1.1),r(.3,1.1),0,0,TAU)
        g.fill()
      }
      tile=ctx.createPattern(canvas,'repeat')
    }
    grain.set(key,tile)
  }
  if(tile&&ctx.getTransform){
    try{tile.setTransform(ctx.getTransform().inverse())}catch{return null}
  }
  return tile
}

export function lettering(ctx,ch,style,width,height,weight=0,hand='pen',seed,who){
  const letter=hands[hand]?.get(ch)??hands.pen.get(ch)
  if(!letter)return false
  const family=hands[hand]?.has(ch)?hand:'pen'
  const {em,box:[cx,cy,w,h]}=letter
  const digit=/[0-9]/.test(ch)
  const advance=max(w,em*(digit?.53:.81)),bodyHeight=max(h,em*.82)
  const nib=style==='paint'?.013:style==='brush'?.01:0
  const bold=(weight+nib)*(body[family]??1)
  ctx.save()
  ctx.scale(width*.942/advance,-height*.941/bodyHeight)
  ctx.translate(-cx,-cy)
  const amount=(digit?.72:style==='paint'?.85:1.16)*(who?.mess??1)
  const shape=inkPath(letter,seed,amount,who&&seed!==undefined?who.parts:0)
  const grained=who&&texture(ctx,who.tool)
  if(grained)ctx.fillStyle=grained
  ctx.fill(shape)
  if(bold>0){
    ctx.lineJoin='round'
    ctx.strokeStyle=ctx.fillStyle
    ctx.lineWidth=em*bold
    ctx.stroke(shape)
    // A fine second pass along the dry side of pen and paint strokes.
    if(seed!==undefined&&height>46&&bold>.009){
      ctx.globalAlpha*=.20
      ctx.translate(em*.0041,em*.0037)
      ctx.lineWidth=em*bold*.70
      ctx.stroke(shape)
      ctx.translate(-em*.0041,-em*.0037)
      ctx.globalAlpha/=.2
    }
  }
  // Where a pen or chalk bore down, the line swells. One or two patches per
  // character, never a uniform outline. A sign painter reloads the brush.
  if(who&&who.tool!=='paint'&&seed!==undefined&&ch.trim()){
    const r=rng(Math.imul(seed,0x3c6ef372)^0x1b873593)
    const n=r()<.55?1:2
    ctx.lineJoin='round'
    ctx.strokeStyle=ctx.fillStyle
    for(let i=0;i<n;i++){
      ctx.save()
      ctx.beginPath()
      ctx.ellipse(cx+r(-.32,.32)*w,cy+r(-.32,.32)*h,em*r(.12,.3),em*r(.1,.26),r(0,TAU),0,TAU)
      ctx.clip()
      ctx.lineWidth=em*who.press*r(.006,.018)*(body[family]??1)
      ctx.stroke(shape)
      ctx.restore()
    }
  }
  ctx.restore()
  return true
}

export function jot(ctx,text,x,y,w,h,ink,style='pen',seed=17,weight=.0027,hand){
  const who=typeof hand==='object'&&hand?hand:penFor(seed,hand??style,text)
  const r=rng(seed)
  const chars=Array.from(text),n=chars.length
  const units=chars.map((ch,i)=>{
    const unit=ch===' '?.47:/[0-9]/.test(ch)?.58:/[A-Za-z.:/-]/.test(ch)?.55:1
    // Some writers run out of room and squeeze the last few characters.
    const squeeze=1-who.crowd*max(0,(i+1)/n-.45)/.55
    return unit*squeeze*r(1-who.space,1+who.space)
  })
  // A wide space does not stretch the characters. The writer keeps their
  // proportions, spaces out a little and leaves the rest of the line empty.
  const total=units.reduce((a,v)=>a+v,0)
  const step=min(w/total,h*who.wide*1.16)
  const spare=w-step*total
  const slant=who.slant+r(-.025,.025),slope=who.slope+r(-.018,.018)
  const gap=n>1?min(spare*.5,h*.32*total)/(n-1):0
  let start=x+(spare-gap*(n-1))*(who.tool==='paint'?.5:r(.04,.3)),drift=0
  ctx.save()
  ctx.fillStyle=ink
  ctx.textBaseline='middle';ctx.textAlign='center'
  for(let i=0;i<n;i++){
    const c=chars[i],advance=step*units[i]
    ctx.save()
    drift=drift*.53+r(-who.drift,who.drift)
    const scale=r(1-who.size,1+who.size)
    ctx.translate(start+advance*.49,y+h*(.5+drift+slope*((i+.5)/n-.5)))
    ctx.transform(1,r(-.04,.04)*who.mess,slant+r(-.03,.03)*who.mess,1,0,0)
    ctx.rotate(r(-who.tilt,who.tilt))
    ctx.globalAlpha*=r(who.fade,1)
    // A wide hand is also a little flatter.
    const width=advance*min(1.08,who.wide*scale),height=h*min(1.07,scale/(.5+.5*who.wide))
    if(c!==' '&&!lettering(ctx,c,who.tool==='paint'?'paint':style,width,height,weight*who.weight*r(.62,1.45),who.family,seed+13717*i,who)){
      ctx.font=min(height,step)+'px KaiTi,serif'
      ctx.fillText(c,0,0,width)
    }
    ctx.restore()
    start+=advance+gap
  }
  ctx.restore()
}
