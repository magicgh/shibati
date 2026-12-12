import { M, PI, sin, cos, rng, stride, mix, clamp, min, max, abs } from './math.js'
import { scuff } from './signWear.js'
import { lettering } from './handwriting.js'

// Printed gold leaf, a brush dipped in lampblack, and a lighter running hand.
// The three outlines already live in the street's local SVG lettering sheets.
const stock=[
  ['#b72312','#9c2015','paint',249,248,true,.86],
  ['#ca3b22','#9b2517','paint',258,255,false,.96],
  ['#a12115','#7d1d17','brush',255,252,true,1.07],
  ['#b22a1c','#95251c','pen',238,236,false,1.08],
  ['#b4311f','#972018','brush',253,249,false,.79]
]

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

const papers=stock.map(([red,dark,hand,width,height,foil,age],index)=>({
  kind:'vector',label:'福',key:'new-year/paper-'+index,w:1,h:1,widthPx:304,heightPx:304,
  bg:0x992513,paint(ctx,w,h){
    const r=rng(75208+index)
    ctx.save()
    ctx.scale(w/304,h/304)
    const wash=ctx.createLinearGradient(257,0,40,304)
    wash.addColorStop(0,dark);wash.addColorStop(.36,red);wash.addColorStop(1,dark)
    ctx.fillStyle=wash
    ctx.fillRect(0,0,304,304)
    if(foil)plumBorder(ctx,r)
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
    if(!lettering(ctx,'福',hand,width,height,hand==='pen'?.012:.005,hand,1641+index)){
      ctx.textBaseline='middle';ctx.textAlign='center'
      ctx.font='212px KaiTi,serif'
      ctx.fillText('福',0,0)
    }
    ctx.restore()
    distress(ctx,r,foil)
    ctx.restore()
    scuff(ctx,w,h,41742+index,'paper',age)
  }
}))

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
const steps=[0,.045,.15,.31,.5,.69,.85,.955,1]
export function blessing(f,x,y,z,size,index=0){
  const p=f.child(x,y,z)
  const seed=(abs(Math.round(p.x*413+p.z*1163))+1149)>>>0
  const r=rng(seed),tile=papers[index===0?0:index===1?(r()<.55?1:3):(r()<.49?2:4)]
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
    const a=row[j][i],b=row[j][i+1],c=row[j+1][i+1],d=row[j+1][i]
    p.face(a.point,b.point,c.point,d.point,M.sticker,0xffffff,[a.shade,b.shade,c.shade,d.shade],
      [id+.002+.996*steps[i],.002+.996*steps[j],.996*(steps[i+1]-steps[i]),.996*(steps[j+1]-steps[j])])
  }
}
