// One sheet wraps the cloth goods and the three-ply lashings. It also holds a
// watertorn delivery slip. Coordinates are local to each piece of the sheet.
import { addCard, cardUV } from '../../inkAtlas.js'
import { jot } from '../../handwriting.js'
import { rng, sin, TAU } from '../../math.js'

const width=448,height=592,key='q6/tricycle/goods'
const tiles={
  rice:[2,2,444,194],blue:[2,201,444,194],
  route:[3,402,152,75],twine:[164,402,281,28],crate:[164,435,281,42],
  chain:[2,482,444,48],rubber:[2,535,444,55]
}

function line(ctx,ink,width,...pairs){
  ctx.beginPath()
  for(let i=0;i<pairs.length;i+=2)ctx.lineTo(pairs[i],pairs[i+1])
  ctx.lineWidth=width
  ctx.strokeStyle=ink
  ctx.stroke()
}

function cloth(g,w,h,random,blue){
  const ground=blue?'#4c6467':'#b6a27e'
  g.fillStyle=ground
  g.fillRect(0,0,w,h)
  if(blue){
    // Two slightly out-of-register strips of check left on a patched tarpaulin.
    for(let a=-1;a<2;a++){
      const x=202+a*158
      for(const [dx,k,c] of [[-10,34,'#3a4955a9'],[-3,2,'#b0b2a4c9'],[0,8,'#7b999b93'],[11,2,'#a46555'],[16,.8,'#282d36']]){
        line(g,c,k,x+dx,0,x+dx-2,83,x+dx+2,h)
      }
    }
    for(const y of [22,165]){
      line(g,'#293b4caf',10,0,y,w*.4,y-1,w*.7,y+1,w,y)
      line(g,'#94adab',1.5,0,y+7,w*.35,y+6,w,y+7)
      line(g,'#893d35',1.1,0,y+3,w*.7,y+4,w,y+2)
    }
    g.fillStyle='#2a41466c'
    g.fillRect(105,113,47,34)
    g.strokeStyle='#b7bbaa9f'
    g.setLineDash([2.8,1.7])
    g.lineWidth=.87
    g.strokeRect(108,116,41,28)
    g.setLineDash([])
  }else{
    // Worn two-colour impression. Leave room between the name and weight
    // for the rope. The sack can have been reused for a different shipment.
    const red='#7b3125', green='#465338'
    for(const y of [31,158]){
      line(g,green,1.1,0,y,w*.56,y+2,w,y)
      line(g,red,2,0,y-4,w,y-3)
    }
    line(g,red,1.6,124,47,124,79,304,81,304,49)
    line(g,red,1.1,122,45,303,46)
    g.globalAlpha=.76
    jot(g,'精制大米',143,47,141,32,red,'paint',17,.017,'paint')
    jot(g,'25公斤',231,124,64,19,green,'pen',331,.008,'pen')
    g.globalAlpha=.87
    for(const side of [-1,1]){
      const x=side<0?130:298
      for(let i=0;i<3;i++){
        const a=x+side*(13+i*9),b=88+i*13
        line(g,green,1.65,a-side*14,b+24,a,b+8,a+side*8,b-23,a+side*7,b-38)
        for(let j=0;j<9;j++){
          g.save()
          g.translate(a+side*(6-.1*j+(j%2?3:-3)),b-34+j*4.1)
          g.rotate(side*(j%2?.5:-.6))
          g.fillStyle=j%4?green:red
          g.beginPath();g.ellipse(0,0,1.45,4.8,0,0,TAU);g.fill()
          g.restore()
        }
      }
    }
    g.globalAlpha=1
    for(let i=0;i<1250;i++){
      g.fillStyle=i%3?'#c3b49273':'#b7a6848f'
      g.fillRect(random(70,w-64),random(22,h-22),random(.4,2.8),random(.15,1.3))
    }
  }
  // The mill weave is drawn before the broad folds and the wet corners.
  for(let i=0;i<w;i+=2){
    const x=i+random(-.4,.4)
    line(g,i%6?'#140e0b22':'#fff6cf30',random(.37,1.12),x,0,x+.8,h*.4,x-.2,h)
  }
  for(let j=0;j<h;j+=2.6){
    const v=sin(j*.39)*.4
    line(g,'#fff7e520',.81,0,j,w*.41,j+v,w,j-v)
  }
  for(let i=0;i<3600;i++){
    g.fillStyle=i%3?'#21150c1c':'#ffe9c737'
    g.fillRect(random(0,w),random(0,h),random(.5,2.4),random(.42,1.08))
  }
  for(const dir of [1,-1]){
    g.save()
    if(dir<0){g.translate(w,h);g.rotate(Math.PI)}
    for(let i=0;i<21;i++){
      const x=random(2,w-2),lean=random(-48,34),y=random(14,58)
      g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+lean*.63,13,x+lean,y)
      g.lineTo(x+4,0);g.closePath()
      g.fillStyle=i%2?'#2619092e':'#f8eab723'
      g.fill()
    }
    const edge=g.createLinearGradient(0,0,0,53)
    edge.addColorStop(0,'#21181387');edge.addColorStop(.37,'#402c1719');edge.addColorStop(1,'#30272400')
    g.fillStyle=edge
    g.fillRect(0,0,w,54)
    for(let i=0;i<42;i++){
      const x=random(0,w),y=random(0,26)
      g.fillStyle='#573f2426'
      g.beginPath();g.ellipse(x,y,random(1,5),random(1,6.2),random(-1,1),0,TAU);g.fill()
    }
    g.restore()
  }
  // Impression at the centre follows the tie-down, with light on the lifted lip.
  for(const [d,k,c] of [[1,11,'#20180823'],[-6,2,'#eee5bf33'],[6,2,'#ffe2a638']])
    line(g,c,k,0,h*.5+d+3,w*.6,h*.5+d,w,h*.5+d-2)
}

function twine(g,w,h,random){
  g.fillStyle='#997043';g.fillRect(0,0,w,h)
  for(let i=-34;i<w+25;i+=16){
    for(const [dx,c,k] of [[0,'#5c432e',6],[3,'#a88550',5],[6,'#c2a269',4],[9,'#d6b97f',2],[11,'#b38d5b',3]]){
      line(g,c,k,i+dx,0,i+dx+13,h/2,i+dx+26,h)
    }
    for(let j=0;j<18;j++){
      const y=random(0,h),x=i+random(0,16)+y*.91
      line(g,j%2?'#26170574':'#fff1b592',.61,x,y,x+random(2,5),y+random(2,5))
    }
  }
}

function paper(g,w,h,random){
  g.fillStyle='#cdb78c';g.fillRect(0,0,w,h)
  for(const y of [10,39,66])line(g,'#a36a5f9a',.9,0,y,w,y)
  line(g,'#98604599',1.45,14,0,13,h)
  line(g,'#edd9a9',1.7,72,0,75,h)
  line(g,'#4f301738',1.2,70,0,73,h)
  jot(g,'厚慈街',24,4,102,34,'#21394e','pen',821,.01,'pen')
  jot(g,'王师傅收',48,40,92,25,'#26364a','pen',258,.003,'pen')
  for(let i=0;i<361;i++){
    g.fillStyle=i%2?'#60432230':'#f2e6c833'
    g.fillRect(random(0,w),random(0,h),random(.6,2.4),random(.3,1.2))
  }
}
function stencil(g,w,h,random){
  g.fillStyle='#896448';g.fillRect(0,0,w,h)
  for(let i=0;i<74;i++){
    const x=random(-81,w),y=random(0,h)
    line(g,i%4?'#28190828':'#efce904f',random(.4,2.3),x,y,x+53,y+random(-2,2),x+109,y+random(-1,1))
  }
  for(const x of [13,31]){
    line(g,'#3f2b1b',3.5,x,32,x,10)
    line(g,'#3f2b1b',3,x-6,16,x,8,x+6,16)
  }
  line(g,'#3f2b1b',2,5,33,40,33)
  jot(g,'小心轻放',56,5,137,33,'#392a1b','paint',743,.01,'paint')
  for(let i=0;i<530;i++){
    g.fillStyle=i%2?'#c2a16a54':'#6643285a'
    g.fillRect(random(2,w-1),random(0,h),random(.5,4.1),random(.2,1.5))
  }
}
// Ten half-inch pitches. A polished pin and its ring of grease are painted
// into the plate so we do not need hundreds of tiny cylinders for the rivets.
function rollers(g,w,h,random){
  g.fillStyle='#27241f';g.fillRect(0,0,w,h)
  const step=(w-2)/10
  for(let i=-1;i<=10;i++){
    const x=1+i*step,y=h*.5
    const light=i%2===0
    g.beginPath()
    g.moveTo(x,y-20);g.quadraticCurveTo(x+step*.5,y-11,x+step,y-20)
    g.arc(x+step,y,20,-Math.PI/2,Math.PI/2)
    g.quadraticCurveTo(x+step*.5,y+11,x,y+20)
    g.arc(x,y,20,Math.PI/2,Math.PI*1.5)
    const patina=g.createLinearGradient(x,y-20,x,y+22)
    patina.addColorStop(0,light?'#8e8773':'#675d4e')
    patina.addColorStop(.45,light?'#62594b':'#413d33')
    patina.addColorStop(.88,light?'#493e31':'#302d22')
    patina.addColorStop(1,'#201a16')
    g.fillStyle=patina;g.fill()
    g.strokeStyle='#241e18';g.lineWidth=2;g.stroke()
  }
  for(let i=0;i<=10;i++){
    const x=1+i*step,y=h*.5
    for(const [r,col,dy] of [[10,'#221c16',0],[7.5,'#81715b',0],[5,'#483c31',1],[3.5,'#ae9b82',-2]]){
      g.fillStyle=col;g.beginPath();g.arc(x,y+dy,r,0,TAU);g.fill()
    }
  }
  for(let j=0;j<710;j++){
    g.fillStyle=j%2?'#deca972a':'#211d1666'
    g.fillRect(random(0,w),random(0,h),random(.5,3.2),random(.3,2.6))
  }
}

function tread(g,w,h,random){
  g.fillStyle='#343331';g.fillRect(0,0,w,h)
  const pitch=(w-2)/24
  for(let i=-1;i<=24;i++){
    const x=1+i*pitch
    for(const s of [-1,1]){
      const y=h/2+s*6,c=h/2+s*29
      line(g,'#22211d',3,x,y,x+11,c)
      line(g,'#514f46',1.2,x-2,y,x+8,c)
      line(g,'#403e38',3,x+6,y,x+16,c)
    }
  }
  for(const y of [18.5,36.5]){
    line(g,'#292821',2,0,y,w,y)
    line(g,'#504c43',1,0,y-1,w,y-1)
  }
  for(let i=0;i<2100;i++){
    g.fillStyle=i%3?'#9383694d':'#1413116d'
    g.fillRect(random(0,w),random(0,h),random(.2,2.6),random(.15,2))
  }
}

function paint(g){
  const random=rng(67081)
  for(const [name,[x,y,w,h]] of Object.entries(tiles)){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    if(name==='rice'||name==='blue')cloth(g,w,h,random,name==='blue')
    else if(name==='twine')twine(g,w,h,random)
    else if(name==='route')paper(g,w,h,random)
    else if(name==='chain')rollers(g,w,h,random)
    else if(name==='rubber')tread(g,w,h,random)
    else stencil(g,w,h,random)
    g.restore()
  }
}

const card={key,widthPx:width,heightPx:height,w:1,h:1,kind:'vector',label:'厚慈街',bg:0x987848,fg:0x35231c,paint}
addCard(key,width,height,paint)
export function fabric(f){
  let uv=cardUV(f.w.printed,key)
  if(!uv){
    const i=f.w.labels.indexOf(card)
    uv=[i<0?f.w.labels.push(card)-1:i,0,1,1]
  }
  return (name,u=0,v=0,du=1,dv=1)=>{
    const [x,y,a,b]=tiles[name],px=(a-2)*uv[2]/width,py=(b-2)*uv[3]/height
    return [uv[0]+(x+1)*uv[2]/width+u*px,uv[1]+(height-y-b+1)*uv[3]/height+v*py,du*px,dv*py]
  }
}
