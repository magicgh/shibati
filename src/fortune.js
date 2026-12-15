import { M, PI, sin, cos, rng, stride, mix, clamp, min, max, abs, floor } from './math.js'
import { scuff } from './signWear.js'
import { lettering } from './handwriting.js'

// Printed gold leaf and lampblack from a street calligrapher's brush, in a
// regular, a running and a kai hand. Each design is pasted up new, a year
// in the sun, or older still, faded to pink with its tips torn away.
const designs=[
  ['#c0281a','#9c2015','paint',249,248,true,true,.005],
  ['#ca3b22','#9b2517','paint',258,255,false,false,.005],
  ['#a12115','#7d1d17','brush',255,252,true,false,.005],
  ['#c22d1d','#95251c','kai',236,236,true,true,.012],
  ['#b4311f','#972018','brush',253,249,false,false,.005],
  ['#bd2b1c','#8f2419','kai',232,232,false,true,.014]
]
const steps=[0,.045,.15,.31,.5,.69,.85,.955,1]
function plumBorder(ctx,r){
  ctx.strokeStyle='#ecc067c7'
  ctx.lineWidth=1.7
  ctx.strokeRect(8,8,288,288)
  ctx.lineWidth=.7
  ctx.strokeRect(12,12,280,280)
  // A worn registration at each corner of the printed frame.
  for(let i=0;i<4;i++){
    ctx.save()
    ctx.translate(29+r(-1,1),29+r(-1,1))
    ctx.rotate(r(-.4,.4))
    ctx.fillStyle='#eab553e0'
    for(let j=0;j<5;j++){
      ctx.rotate(PI*.4)
      ctx.beginPath()
      ctx.moveTo(0,-2)
      ctx.bezierCurveTo(-13,-13,-1,-21,4,-13)
      ctx.quadraticCurveTo(8,-7,0,-2)
      ctx.fill()
    }
    ctx.restore()
    ctx.translate(304,0)
    ctx.rotate(PI/2)
  }
}

function distress(ctx,r,foil){
  // Fine worn fibres through both the ink and red dye along a folded sheet.
  ctx.save()
  ctx.translate(152,152)
  ctx.rotate(-PI*.25)
  for(let k=0;k<2;k++){
    ctx.rotate(PI/2)
    for(let i=0;i<104;i++){
      const y=r(-211,211),x=.88*sin(y*.062)+.45*sin(y*.24)+r(-.6,.6)
      ctx.fillStyle=i%3?'#ffe1ab34':'#2d100e30'
      ctx.fillRect(x+(i%3?0:1.32),y,r(.4,1.42),r(.7,7))
    }
  }
  ctx.restore()
  for(let i=0;i<260;i++){
    ctx.fillStyle=i%3?'#f7d3b139':foil?'#ffd479ad':'#42150ea6'
    ctx.fillRect(r(0,304),r(0,304),r(.32,1.4),r(.4,1.9))
  }
}

// The corner of a torn paper is lost cell by cell along the facets that
// carry it. The bottom tip, glued over the door's middle rail, stays.
function tear(index){
  const cells=new Set()
  const corner=[[1,0],[0,1],[1,1]][index%3],depth=3+(index>>1)%2
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const a=corner[0]?7-i:i,b=corner[1]?7-j:j
    if(a+b<depth)cells.add(i*8+j)
  }
  cells.corner=corner
  cells.depth=depth
  return cells
}

// Sun and rain take the dye first. Gold turns to ochre and the black ink
// to a brown-grey. Older paper loses its printed skin in pale patches.
function weather(ctx,r,age,torn){
  if(!age)return
  ctx.save()
  const sun=ctx.createLinearGradient(304,0,0,304)
  sun.addColorStop(0,age>1?'#f6d6c4a6':'#f3c3a85e')
  sun.addColorStop(.55,age>1?'#efc4ae6b':'#eebba025')
  sun.addColorStop(1,age>1?'#e7b39f40':'#e9b09a10')
  ctx.fillStyle=sun
  ctx.fillRect(0,0,304,304)
  // Tide marks from rain running down the door.
  ctx.lineCap='round'
  for(let i=0;i<(age>1?5:2);i++){
    const x=r(20,284),y=r(30,250)
    ctx.strokeStyle=r()<.5?'#5b1d1430':'#f5d0b83a'
    ctx.lineWidth=r(1,3.4)
    ctx.beginPath();ctx.moveTo(x,y)
    ctx.bezierCurveTo(x+r(-30,30),y+r(10,40),x+r(-40,40),y+r(30,70),x+r(-50,50),y+r(50,110))
    ctx.stroke()
  }
  if(age>1){
    for(let i=0;i<9;i++){
      const cx=r()<.6?(r()<.5?r(0,70):r(234,304)):r(40,264),cy=r()<.6?(r()<.5?r(0,70):r(234,304)):r(40,264)
      const size=r(7,31),n=11
      ctx.beginPath()
      for(let k=0;k<n;k++){
        const a=k/n*PI*2,d=size*r(.45,1.1)
        ctx.lineTo(cx+cos(a)*d,cy+sin(a)*d*r(.6,1))
      }
      ctx.closePath()
      ctx.fillStyle=r()<.7?'#ead6c3e6':'#dcbfa8c0'
      ctx.fill()
      ctx.strokeStyle='#f7e7d68c';ctx.lineWidth=1.1;ctx.stroke()
    }
    for(let i=0;i<46;i++){
      ctx.fillStyle=i%2?'#3b1d1530':'#40210f24'
      ctx.beginPath();ctx.arc(r(0,304),r(0,304),r(.8,4.5),0,PI*2);ctx.fill()
    }
  }
  // The red skin tears further than the paper. A ragged band of the white
  // core runs outside the facets that were lost with the tip.
  if(torn){
    const {corner:[cu,cv],depth}=torn
    const at=(a,b)=>[304*(cu?1-a:a),304*(cv?b:1-b)]
    const ridge=[[steps[depth]+.035,0]]
    for(let a=depth-1;a>=0;a--)ridge.push([steps[a+1]+.028,steps[depth-a]+.028])
    ridge.push([0,steps[depth]+.035])
    ctx.beginPath()
    ctx.moveTo(...at(0,0))
    for(let k=0;k<ridge.length-1;k++){
      const [a0,b0]=ridge[k],[a1,b1]=ridge[k+1]
      for(let t=0;t<1;t+=.25)ctx.lineTo(...at(a0+(a1-a0)*t+r(0,.022),b0+(b1-b0)*t+r(0,.022)))
    }
    ctx.lineTo(...at(...ridge.at(-1)))
    ctx.closePath()
    ctx.fillStyle='#efe2d0'
    ctx.fill()
    ctx.strokeStyle='#d9b9a2';ctx.lineWidth=1.4
    ctx.stroke()
  }
  ctx.restore()
}

const papers=[]
for(const [index,[red,dark,hand,width,height,foil,border,weight]] of designs.entries()){
  for(let age=0;age<3;age++){
    const torn=age===2&&index%2===0?tear(index):null
    papers.push({
      kind:'vector',label:'福',key:'new-year/paper-'+index+'-'+age,w:1,h:1,widthPx:age?256:304,heightPx:age?256:304,
      bg:0x992513,torn,age,paint(ctx,w,h){
        const r=rng(75208+index*31+age*977)
        ctx.save()
        ctx.scale(w/304,h/304)
        const wash=ctx.createLinearGradient(257,0,40,304)
        wash.addColorStop(0,dark);wash.addColorStop(.36,red);wash.addColorStop(1,dark)
        ctx.fillStyle=wash
        ctx.fillRect(0,0,304,304)
        if(border)plumBorder(ctx,r)
        ctx.save()
        ctx.translate(hand==='brush'?145:153,153)
        // The diamond's rotation is cancelled in the atlas before the half turn.
        // A reflection would interchange the left and right radicals of 福.
        ctx.rotate(PI*1.25+r(-.024,.016))
        if(foil){
          const gold=ctx.createLinearGradient(-74,-122,77,104)
          for(const [stop,tint] of [[0,'#e5ac53'],[.28,'#ffe49b'],[.47,'#d89f47'],[.84,'#ffdc7c'],[1,'#ecc065']])
            gold.addColorStop(stop,tint)
          ctx.fillStyle=gold
        }else ctx.fillStyle=index===3?'#301f1b':'#211813'
        if(age)ctx.globalAlpha=age>1?.78:.9
        if(!lettering(ctx,'福',hand==='kai'?'paint':hand,width,height,weight,hand,1641+index)){
          ctx.textBaseline='middle';ctx.textAlign='center'
          ctx.font='212px KaiTi,serif'
          ctx.fillText('福',0,0)
        }
        ctx.restore()
        distress(ctx,r,foil)
        weather(ctx,r,age,torn)
        ctx.restore()
        scuff(ctx,w,h,41742+index+age*7,'paper',[.86,.96,1.07,1.08,.79,.9][index]+age*.12)
      }
    })
  }
}

// The door frames have different rebates. On a timber shutter each supporting
// board can even lean independently. Find only the near full-height front
// faces once at construction time, in the paper's local coordinate system.
function support(p,size){
  const boards=[],splinters=[]
  for(const g of p.w.cells.values()){
    if(abs(g.x-p.x)>7||abs(g.z-p.z)>7||g.minY>p.y||g.maxY<p.y)continue
    const v=g.buffer
    for(let k=0;k<g.n;k+=stride*4){
      if(v[k+8]!==M.plank&&v[k+8]!==M.wood)continue
      if(v[k+3]*p.s+v[k+5]*p.c>-.97)continue
      const low=v[k+1]-p.y,high=v[k+2*stride+1]-p.y
      if(low>size*.5||high<-size*.5)continue
      const x=i=>(v[k+i*stride]-p.x)*p.c-(v[k+i*stride+2]-p.z)*p.s
      const z=i=>(v[k+i*stride]-p.x)*p.s+(v[k+i*stride+2]-p.z)*p.c
      if(z(0)<-.008||z(0)>.076||x(1)<-size*.5||x(0)>size*.5)continue
      if(low>-size*.45||high<size*.45||x(1)-x(0)<.09){
        // Slim scars on the shutter stand a few millimetres proud of the slats.
        if(z(0)>.02&&v[k+8]===M.wood&&x(1)-x(0)<.02){
          const ys=[0,1,2,3].map(i=>v[k+i*stride+1]-p.y)
          splinters.push([min(x(0),x(3)),max(x(1),x(2)),min(...ys),max(...ys),z(0)])
        }
        continue
      }
      boards.push({low,high,left:x(0),right:x(1),lean:x(3)-x(0),a:z(0),b:z(1),c:z(2),d:z(3)})
    }
  }
  return (x,y)=>{
    let front=Infinity
    for(const {low,high,left,right,lean,a,b,c,d} of boards){
      const t=clamp((y-low)/(high-low)),u=x-lean*t
      const s=clamp((u-left)/(right-left))
      // Carry the paper across a seam, then settle onto the lower board.
      const overhang=max(0,max(left-u,u-right)-size*.085)
      front=min(front,mix(mix(a,b,s),mix(d,c,s),t)+overhang*.22)
    }
    for(const [left,right,low,high,z] of splinters){
      const offset=max(left-x,x-right,low-y,y-high)
      front=min(front,z+max(0,offset-size*.072)*.095)
    }
    return front===Infinity?0:front
  }
}

// Smaller facets at the edges let the four tips lift by different amounts.
// Share the vertices and their shades so the folds cannot split the print.
// The index says how long the household has left the paper up: 0 for a
// family that renews it each Spring Festival, 2 or more for an old door.
export function blessing(f,x,y,z,size,index=0){
  const p=f.child(x,y,z)
  const seed=(abs(Math.round(p.x*413+p.z*1163))+1149)>>>0
  const r=rng(seed),design=floor(r(0,designs.length)),roll=r()
  const age=index===0?(roll<.7?0:1):index===1?(roll<.35?0:roll<.85?1:2):index===2?(roll<.45?1:2):(roll<.3?1:2)
  const tile=papers[design*3+age]
  let id=f.w.labels.indexOf(tile)
  if(id<0)id=f.w.labels.push(tile)-1
  const angle=PI*.25+r(-.054,.047),u=cos(angle)*size/Math.SQRT2,v=sin(angle)*size/Math.SQRT2
  const surface=support(p,size),lift=r(.003,.009),side=r()<.5?-1:1
  const row=steps.map(b=>steps.map(a=>{
    const s=a-.5+(a===0||a===1?r(-.004,.004):0)
    const t=b-.5+(b===0||b===1?r(-.004,.004):0)
    const dx=s*u-t*v,dy=s*v+t*u
    const curl=lift*(max(0,-s-t)**10+.5*max(0,(s-t)*side)**11)
    const ripple=.00042*sin(s*15+t*7)*sin(t*17)
    const dz=surface(dx,dy)-.0018-curl-ripple
    return {point:[dx,dy,dz],shade:.948+dy*.17+curl*3}
  }))
  for(let j=0;j<steps.length-1;j++)for(let i=0;i<steps.length-1;i++){
    if(tile.torn?.has(i*8+j))continue
    const a=row[j][i],b=row[j][i+1],c=row[j+1][i+1],d=row[j+1][i]
    p.face(a.point,b.point,c.point,d.point,M.sticker,0xffffff,[a.shade,b.shade,c.shade,d.shade],
      [id+.002+.996*steps[i],.002+.996*steps[j],.996*(steps[i+1]-steps[i]),.996*(steps[j+1]-steps[j])])
  }
}

// Spring couplets on narrow strips beside a residential gate. The first line
// ends on a falling tone and hangs on the right as one faces the door. Most
// have been up since the last Spring Festival, and old ones are torn short.
const verses=[
  ['天增岁月人增寿','春满乾坤福满门'],
  ['一帆风顺年年好','万事如意步步高'],
  ['和顺一门有百福','平安二字值千金'],
  ['春回大地千山秀','日暖神州万木荣'],
  ['门迎百福福星照','户纳千祥祥云开'],
  ['年年顺景财源广','岁岁平安福寿多']
]
const strips=new Map()
function strip(verse,side,age){
  const key='new-year/couplet-'+verse+'-'+side+'-'+age
  if(strips.has(key))return strips.get(key)
  const text=verses[verse][side],hand=['paint','kai','brush','kai','paint','brush'][verse]
  const foil=verse%2===0,keep=age===2?[.62,.74,.55,.81,.68,.58][verse]-side*.07:1
  const card={kind:'vector',label:text,key,w:1,h:1,widthPx:44,heightPx:512,bg:0x992513,keep,
    paint(ctx,w,h){
      const r=rng(9147+verse*389+side*71+age*1201)
      ctx.save()
      ctx.scale(w/44,h/512)
      const wash=ctx.createLinearGradient(0,0,44,512)
      wash.addColorStop(0,'#b8291b');wash.addColorStop(.5,'#c9381f');wash.addColorStop(1,'#a42318')
      ctx.fillStyle=wash
      ctx.fillRect(0,0,44,512)
      if(foil){
        ctx.strokeStyle='#e9bc62a8';ctx.lineWidth=1
        ctx.strokeRect(3.5,4.5,37,503)
      }
      const gold=ctx.createLinearGradient(0,0,44,512)
      for(const [stop,tint] of [[0,'#e8b058'],[.3,'#ffe297'],[.55,'#d39a45'],[.8,'#fdd97a'],[1,'#e2b15c']])
        gold.addColorStop(stop,tint)
      ctx.fillStyle=foil?gold:'#1d1512'
      if(age)ctx.globalAlpha=age>1?.74:.88
      for(let i=0;i<7;i++){
        ctx.save()
        ctx.translate(22+r(-.8,.8),40+i*72.2+r(-1.5,1.5))
        ctx.rotate(r(-.03,.03))
        if(!lettering(ctx,text[i],'paint',37,40,hand==='kai'?.012:.005,hand,4021+verse*97+side*13+i)){
          ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='34px KaiTi,serif'
          ctx.fillText(text[i],0,0)
        }
        ctx.restore()
      }
      ctx.globalAlpha=1
      if(age){
        const sun=ctx.createLinearGradient(0,0,0,512)
        sun.addColorStop(0,age>1?'#f4d2bea0':'#f0c0a65a')
        sun.addColorStop(1,age>1?'#e8b4a050':'#e9b09a18')
        ctx.fillStyle=sun
        ctx.fillRect(0,0,44,512)
        for(let i=0;i<(age>1?14:4);i++){
          const cx=r(-4,48),cy=r(0,512),size=r(3,age>1?16:7)
          ctx.beginPath()
          for(let k=0;k<9;k++){
            const a=k/9*PI*2,d=size*r(.45,1.1)
            ctx.lineTo(cx+cos(a)*d*.7,cy+sin(a)*d)
          }
          ctx.closePath()
          ctx.fillStyle=r()<.7?'#ecd8c6e0':'#d9b9a2b8'
          ctx.fill()
        }
      }
      if(keep<1){
        // The lower part has gone, leaving a ragged white edge.
        const y=512*keep
        ctx.fillStyle='#f1e4d3'
        ctx.beginPath();ctx.moveTo(0,y)
        for(let x=0;x<=44;x+=2.5)ctx.lineTo(x,y-r(1,9))
        ctx.lineTo(44,y);ctx.closePath();ctx.fill()
      }
      ctx.restore()
      scuff(ctx,w,h,52817+verse*7+side+age*31,'paper',.84+age*.14)
    }}
  strips.set(key,card)
  return card
}

export function couplets(f,x,gap,y,z,width,height){
  const p=f.child(x,y,z)
  const seed=(abs(Math.round(p.x*389+p.z*1307))+2203)>>>0
  const r=rng(seed),verse=floor(r(0,verses.length)),roll=r()
  const age=roll<.22?0:roll<.66?1:2
  for(const side of [0,1]){
    const card=strip(verse,side,age)
    let id=f.w.labels.indexOf(card)
    if(id<0)id=f.w.labels.push(card)-1
    const cx=(side?-1:1)*gap,top=height*.5,span=height*card.keep
    const lean=r(-.006,.006),lift=r(.0005,.002)
    const at=(u,v)=>[cx+(u-.5)*width+lean*(v-.5),top-span*(1-v),-lift*(1-v)*(1-v)]
    const rows=[0,.5,1]
    for(let j=0;j<2;j++){
      const a=rows[j],b=rows[j+1]
      p.face(at(0,a),at(1,a),at(1,b),at(0,b),M.sticker,0xffffff,[.97,.97,1,1],
        [id+.002,.002+.996*(1-card.keep+card.keep*a),.996,.996*card.keep*(b-a)])
    }
  }
}
