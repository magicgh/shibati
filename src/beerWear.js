import { M, TAU, PI, cos, sin, tint, mix, hypot } from './math.js'
import { dieLines } from './beerType.js'

const glass=M.bottle??M.glass
const shoulder=dieLines('青岛啤酒'),seal=dieLines('重')
const heelCode=[
  [[-6,-3],[-6,3],[-3,3],[-2,2],[-2,1],[-3,0],[-6,0]],
  [[-3,0],[-2,-1],[-2,-2],[-3,-3],[-6,-3]],
  [[0,-2],[0,2],[1,3],[2,3],[3,2],[3,-2],[2,-3],[1,-3],[0,-2]]
]
const cavities=[
  [[5,2],[6,3],[7,3],[8,2],[8,1],[5,-3],[8,-3]],
  [[7,-3],[7,3],[5,-1],[8,-1]],
  [[8,2],[7,3],[6,3],[5,2],[5,-2],[6,-3],[7,-3],[8,-2],[8,-1],[7,0],[5,0]],
  [[6,0],[5,1],[5,2],[6,3],[7,3],[8,2],[8,1],[7,0],[6,0],[5,-1],[5,-2],[6,-3],[7,-3],[8,-2],[8,-1],[7,0]]
]

function relief(s,ink,fill=1,empty=ink){
  const {point,facet,quad,r,h}=s
  // The ridge has two sloping sides. Lay it down in tangential coordinates,
  // keeping the stroke width constant as it climbs the sloping shoulder.
  function line(path,width,height=.014,material=glass,color=ink){
    let last
    const single=height<.008
    function section(a,y,dx,dy){
      const length=hypot(dx,dy)||1
      const u=dy*width/length,v=-dx*width/length*r/h
      const normal=(facet(a,y-.001)-facet(a,y+.001))*r/(.002*h)
      function edge(k,shade,rise){
        const t=a+k*u,j=y+k*v
        return point(t,j,facet(t,j)+rise,shade,normal+k*v*h/r/width*.41,k*u/width*.51)
      }
      const row=single?[edge(-1,.9,height),edge(1,.96,height)]:
        [edge(-1,.67,.003),edge(0,1.12,height),edge(1,.85,.003)]
      const pigment=(y>fill&&color===ink)?empty:color
      if(last)for(let i=1;i<row.length;i++)quad(last[i-1],last[i],row[i],row[i-1],material,pigment)
      last=row
    }
    for(let j=0;j<path.length;j++){
      const [x,y]=path[j],a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)]
      if(j){
        const count=Math.ceil(Math.abs(x-a[0])/.146)
        for(let i=1;i<count;i++)section(mix(a[0],x,i/count),mix(a[1],y,i/count),x-a[0],(y-a[1])*h/r)
      }
      section(x,y,b[0]-a[0],(b[1]-a[1])*h/r)
    }
  }
  function loop(t,y,rx,ry,n){
    const arc=[]
    for(let j=0;j<=n;j++)arc.push([t+rx*cos(TAU*j/n),y+ry*sin(TAU*j/n)])
    line(arc,.011)
  }
  return {line,loop}
}

function roundBends(path){
  const out=[path[0]]
  for(let i=1;i<path.length-1;i++){
    const [x,y]=path[i]
    for(const j of [i-1,i+1])out.push([mix(x,path[j][0],.227),mix(y,path[j][1],.227)])
  }
  out.push(path[path.length-1])
  return out
}

function lettering(s,brand,model,fill){
  const {line,loop}=relief(s,tint(model.drink,1.09),fill,tint(model.refill,1.09))
  if(brand==='cq'){
    for(const path of seal)line(path.map(([x,y])=>[(x-7.5)*.044,.45+(7.5-y)*.0049]),.022)
    for(const k of [-1,1]){
      const swirl=[[0,.39],[.33,.393],[.6,.406],[.78,.428],[.77,.45],
        [.62,.46],[.49,.453],[.48,.435],[.58,.431],[.66,.442]]
      const petal=[[.36,.48],[.52,.485],[.7,.475],[.87,.474],
        [.96,.492],[.86,.504],[.75,.498],[.77,.486]]
      const curl=[[.66,.395],[.89,.41],[.98,.443],[1.09,.45],[1.17,.435],[1.12,.423]]
      for(const p of [swirl,petal,curl])line(roundBends(p).map(([t,y])=>[t*k,y]),.019)
    }
    line([[-.23,.494],[-.27,.516],[-.1,.506],[0,.527],[.1,.506],[.27,.516],[.23,.494],[-.23,.494]],.017)
  }else if(brand==='cq08'){
    // Clear breast and tight concentric mould ribs, no imported brewery
    // lettering. The little dot groups identify separate return batches.
    for(const side of [-1,1]){
      const a=side*1.2
      line([[a,.535],[a*.5,.536],[0,.536]],.007,.009)
      for(let i=0;i<3;i++)loop(a+.053*i,.559,.016,.0024,6)
    }
  }else if(brand==='snow'){
    // A chain of small bubbles traces the shoulders of the recessed panel.
    for(const t of [0,PI]){
      for(const k of [-1,1]){
        const outline=[[.51,.533],[.51,.564],[.49,.577],[.42,.593],[.31,.608],[.17,.616],[0,.619]]
        line(roundBends(outline).map(([x,y])=>[t+k*x,y]),.013)
      }
      loop(t-.535,.589,.075,.009,7)
      loop(t-.429,.605,.056,.007,6)
      loop(t-.336,.618,.046,.006,6)
      loop(t+.288,.623,.092,.011,8)
    }
  }else{
    for(const path of shoulder)line(path.map(([x,y])=>[(x-33)*.034,.579+(7.5-y)*.0034]),.015)
  }
  // B-mark mould code, part of the glass rather than a printed date.
  const cavity=Math.abs(Math.round(s.f.x*931+s.f.z*3881))%cavities.length
  for(const path of [...heelCode,cavities[cavity]])line(path.map(([x,y])=>[x*.024,.075+y*.0033]),.006,.009)
  const letter=brand==='cq'||brand==='cq08'?[[-.27,.085],[-.38,.085],[-.39,.066],[-.27,.066]]:
    brand==='snow'?[[-.29,.085],[-.38,.085],[-.39,.076],[-.29,.075],[-.29,.066],[-.4,.066]]:
    [[-.39,.086],[-.27,.086]]
  line(letter,.006,.009)
  if(brand==='tsingtao')line([[-.33,.086],[-.33,.066]],.006,.009)
  for(const k of [-1,1]){
    const a=k*PI*.5
    line(s.profile.filter(([y])=>y>=.04&&y<.71).map(([y])=>[a,y]),.003,.006)
  }
}

function abrasions(s,brand,model,rand){
  const {line}=relief(s,0)
  const pale=brand==='tsingtao'?0x839069:0xd9cda2
  const wear=rand(.07,1)
  for(let j=0;j<11*wear+3;j++){
    const t=rand(-PI,PI),size=rand(.13,1.27)
    const y=(j%2===0?.04:brand==='snow'?.543:brand==='cq'?.556:.529)+rand(-.004,.004)
    const noise=[]
    for(let i=0;i<=5;i++)noise.push([t+size*i/5,y+rand(-.0009,.0009)])
    line(noise,rand(.001,.006),rand(.0025,.004),M.plain,tint(pale,rand(.61,1.07)))
  }
  for(let i=0;i<5+wear*9;i++){
    const t=rand(-1.5,1.5),y=rand(.535,.585)
    line([[t,y],[t+rand(-.064,.064),y+rand(.003,.016)]],.0026,.004,M.plain,tint(pale,rand(.64,1.08)))
  }
  // Short knurled ridges are carried around the bearing surface only.
  const count=brand==='cq'?48:brand==='cq08'?44:brand==='tsingtao'?62:54
  for(let j=0;j<count;j++){
    const angle=j*TAU/count
    line([[angle,.009],[angle+.012,.02]],.013,.005,glass,tint(model.rim,.89))
  }
}

function condensation(s,brand,model,rand,fill){
  const {point,quad,facet,r,h}=s
  const sheen=brand==='tsingtao'?0x93ad88:0xd5be8b
  const count=Math.round(rand(26,54))
  for(let i=0;i<count;i++){
    const t=i%3===0?rand(-PI,PI):rand(-1.58,1.58)
    const y=i%6===0?rand(.085,.098):rand(model.body[1]+.012,model.neck[0]-.017)
    const size=.009+.03*rand()**2,hang=rand(1.04,1.32)
    const slope=(facet(t,y-.001)-facet(t,y+.001))*r/(.002*h)
    const vertex=(x,z,raise,light)=>{
      const a=t+x*size,j=y+z*size*hang*r/h
      return point(a,j,facet(a,j)+raise,light,slope+z,x*.74)
    }
    const rim=[vertex(-.95,.13,.003,.68),vertex(-.38,1.13,.003,.88),
      vertex(.64,.72,.003,.71),vertex(.95,-.27,.003,.52),vertex(.17,-.96,.003,1.14),vertex(-.67,-.81,.003,.81)]
    const middle=vertex(0,-.21,size*.49+.002,1.09)
    const wet=y>fill?model.refill:model.drink,tone=y>fill?0xabb9b4:sheen
    for(let k=0;k<6;k+=2){
      quad(middle,rim[k],rim[k+1],rim[(k+2)%6],glass,k===2?tint(wet,.79):tone)
    }
    // Condensate coalesces into an occasional narrow tail above the bead.
    // Clamp it below the neck foil and avoid extra alpha layers.
    if(size>.034&&i%3!==0&&y>.12&&y+.027<model.neck[0]){
      const p=(a,j,w)=>point(a,j,facet(a,j)+.003,w,slope)
      const j=y+size*4*r/h,k=t+size*.33*cos(i+fill*9)
      quad(p(t-size*.42,y,.73),p(t+size*.42,y,.89),p(k+.004,j,.92),p(k-.004,j,.87),glass,tone)
    }
    if(size>.011){
      const d=.007+size*.33
      quad(vertex(-.69,.22,d,.93),vertex(-.33,.62,d,1),
        vertex(-.03,.54,d,1.05),vertex(-.31,.12,d,1.04),M.plain,0xf8f5e5)
      if(size>.019)quad(vertex(-.45,-.75,d,.88),vertex(.19,-.93,d,1),
        vertex(.54,-.65,d,.82),vertex(.08,-.69,d,1),M.glass,tint(tone,1.16))
    }
  }
}

export function bottleWear(s,brand,model,rand,fill){
  lettering(s,brand,model,fill)
  abrasions(s,brand,model,rand)
  condensation(s,brand,model,rand,fill)
}
