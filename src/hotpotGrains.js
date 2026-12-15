import { rng, sin, cos, TAU } from './math.js'

// The top surfaces of the three station bowls, painted once into one strip.
// The geometry carries the heap and a few loose pieces; this layer carries
// the fine grain, so the bowls still read on phones where loose pieces are
// dropped. The bowl edge (75 mm) lies 0.4515 of a field from its centre.
const S=192,C=S/2,E=S*.4515

function field(c,index){
  const r=rng(77314+index*777)
  const at=()=>[r(2,S-2),r(2,S-2)]
  const pick=n=>Math.min(n-1,Math.floor(r(0,n)))
  // An irregular grain: k corners on a jittered ellipse.
  const grain=(x,y,rx,ry,rot,k)=>{
    for(let i=0;i<k;i++){
      const a=TAU*i/k+r(-.35,.35),s=r(.72,1.12),u=cos(a)*rx*s,v=sin(a)*ry*s
      const px=x+u*cos(rot)-v*sin(rot),py=y+u*sin(rot)+v*cos(rot)
      i?c.lineTo(px,py):c.moveTo(px,py)
    }
    c.closePath()
  }
  const oval=(x,y,rx,ry,rot)=>{
    c.moveTo(x+rx*cos(rot),y+rx*sin(rot))
    c.ellipse(x,y,rx,ry,rot,0,TAU)
  }
  // Shapes are queued per colour and filled together, layer by layer.
  const layer=(colors,alpha,count,make)=>{
    const queued=colors.map(()=>[])
    for(let i=0;i<count;i++){
      const shape=make(i)
      if(shape)queued[shape.color??pick(colors.length)].push(shape)
    }
    c.globalAlpha=alpha
    colors.forEach((color,k)=>{
      c.fillStyle=color
      c.beginPath()
      for(const s of queued[k])s.oval?oval(s.x,s.y,s.rx,s.ry,s.rot):grain(s.x,s.y,s.rx,s.ry,s.rot,s.k||5)
      c.fill()
    })
    c.globalAlpha=1
  }
  const blob=(lo,hi,k=5,flat=[.6,1])=>()=>{
    const [x,y]=at(),q=r(lo,hi)
    return {x,y,rx:q,ry:q*r(...flat),rot:r(0,TAU),k}
  }
  const rim=(color,stops)=>{
    const g=c.createRadialGradient(C,C,0,C,C,E)
    for(const [offset,alpha] of stops){
      const [cr,cg,cb]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16))
      g.addColorStop(offset,'rgba('+cr+','+cg+','+cb+','+alpha+')')
    }
    c.fillStyle=g
    c.fillRect(0,0,S,S)
  }
  const glints=(color,alpha,count,lo,hi)=>layer([color],alpha,count,()=>{
    const a=r(0,TAU),d=E*r(lo,hi)
    return {x:C+d*cos(a),y:C+d*sin(a),rx:r(1.2,3.6),ry:r(.3,.6),rot:a+TAU/4,oval:true}
  })
  const base=color=>{c.fillStyle=color;c.fillRect(0,0,S,S)}
  if(index===0){
    // Coarse-ground dried chilli: dull powder, glossy torn skins with a
    // lit edge, a few toasted bits and pale seeds. Oil seeps at the steel.
    base('#5e150a')
    layer(['#3a0b05'],.25,7,blob(9,24,7))
    layer(['#a3351a'],.16,7,blob(9,24,7))
    layer(['#7a200e','#8a2a12','#651a0b','#94321a','#72200f'],1,2600,blob(.6,1.5,4))
    const flakes=[]
    for(let i=0;i<1100;i++){
      const [x,y]=at(),rx=r(1.2,3.4)
      flakes.push({x,y,rx,ry:rx*r(.35,.75),rot:r(0,TAU),k:6})
    }
    layer(['#2e0904'],.6,flakes.length,i=>i%3?null:{...flakes[i],x:flakes[i].x+.6,y:flakes[i].y+.7,color:0})
    layer(['#a01d0c','#b3260f','#871a0a','#c0361a','#9a2310','#7a160a'],1,flakes.length,i=>flakes[i])
    layer(['#e86a44'],.75,flakes.length,i=>{
      if(i%10>2)return null
      const {x,y,rx,ry,rot}=flakes[i]
      return {x:x-rx*.3*cos(rot),y:y-rx*.3*sin(rot),rx:rx*.55,ry:ry*.28,rot,k:4,color:0}
    })
    layer(['#330a05'],1,160,blob(.6,1.6,4))
    const seeds=[]
    for(let i=0;i<230;i++){
      const [x,y]=at(),q=r(1,1.6)
      seeds.push({x,y,rx:q,ry:q*.72,rot:r(0,TAU),oval:true})
    }
    layer(['#7d5527'],.7,seeds.length,i=>({...seeds[i],x:seeds[i].x+.45,y:seeds[i].y+.45,color:0}))
    layer(['#e0bb70','#d2a759'],1,seeds.length,i=>seeds[i])
    rim('#2a0502',[[.8,0],[.94,.45],[1,.6]])
    glints('#ff9466',.45,40,.86,.99)
  }else if(index===1){
    // Wet minced garlic: cream granules over darker gaps, a few yellow
    // germ bits and bright beads of juice. The juice pools at the edge.
    base('#bfa86e')
    layer(['#a58d52'],.2,7,blob(9,24,7))
    layer(['#fff3d2'],.14,7,blob(9,24,7))
    layer(['#e6d7a6','#eee2bb','#dccb96','#e2cf9b','#f2e8ca','#d6c38c'],1,3200,blob(1.1,2.5,5))
    layer(['#cdb67a'],.25,8,blob(4,9,7))
    layer(['#cba552'],1,90,blob(.5,1.1,4))
    layer(['#fffbee'],.85,700,blob(.3,.8,4,[.5,.8]))
    rim('#9c7f3c',[[.8,0],[.93,.35],[1,.5]])
    glints('#fffdf3',.6,34,.88,.99)
  }else{
    // Chopped scallion: green rings over dark hollows, paler rings from the
    // root end and torn leaf between them. Later rings lie on earlier ones.
    base('#17361a')
    layer(['#3b7628','#4b8b30','#2f6122','#5e9d38'],1,700,blob(1,2.6,5))
    for(let pass=0;pass<3;pass++){
      const rings=[]
      for(let i=0;i<300;i++){
        const [x,y]=at(),q=r(1.6,3.6),squash=r(.5,1)
        rings.push({x,y,rx:q,ry:q*squash,rot:r(0,TAU),oval:true,pale:r()<.1,hole:r(.58,.68),open:r()<.65})
      }
      layer(['#5aa035','#4a9130','#6cb540','#3f8229','#78bd48'],1,rings.length,i=>rings[i].pale?null:rings[i])
      layer(['#c2d68c'],1,rings.length,i=>rings[i].pale?{...rings[i],color:0}:null)
      layer(['#1c4219','#9cc760','#dce7b2','#b7cd84'],1,rings.length,i=>{
        const s=rings[i]
        return {...s,rx:s.rx*s.hole,ry:s.ry*s.hole,color:s.pale?(s.open?2:3):(s.open?0:1)}
      })
    }
    layer(['#e8f1c0'],.5,200,blob(.3,.8,4,[.5,.8]))
    rim('#0d200b',[[.8,0],[.93,.3],[1,.45]])
  }
}

function paint(c,W,H){
  c.save()
  c.scale(W/(S*3),H/S)
  for(let i=0;i<3;i++){
    // One strip holds all three materials. Clipping isolates each field.
    c.save()
    c.beginPath()
    c.rect(S*i,0,S,S)
    c.clip()
    c.translate(S*i,0)
    field(c,i)
    c.restore()
  }
  c.restore()
}

const page={key:'hotpot/mince',label:'火锅小料',kind:'vector',w:1,h:1,paint,
  widthPx:S*3,heightPx:S,bg:0x89562d,fg:0xc79a5c}
export function scatter(f,id){
  let n=f.w.labels.indexOf(page)
  if(n<0)n=f.w.labels.push(page)-1
  const [u,v,w,h]=[n+.001,.001,.998,.998]
  return point=>[u+w*(id+.5+point[0]*6.02)/3,v+h*(.5+point[2]*6.02)]
}
