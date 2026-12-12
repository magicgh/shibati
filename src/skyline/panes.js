import { M, TAU, min, max, floor, rng } from '../math.js'
import { windowLight } from './illumination.js'
import { windowCircuit } from '../circuits.js'

// Only what is behind the concrete — transoms, casements, curtains and
// individual panes — goes on this plate. Slabs, balconies, wall returns,
// appliance boxes, and lit rooms are separate surfaces in the scene.
const width=600,height=504,dx=100,dy=56,cache=new WeakMap()
const curtains=['#a58975','#a68a76','#908c84','#82775f','#aaa58f','#79838c','#837d83']
const glazing=['#344443','#435754','#596668','#707977','#3b4444','#474b50','#607074','#53524a']
const screens=['#869798','#749092','#455d63','#677f82','#425559','#557276','#566064']
function paint(ctx,w,h){
  ctx.save()
  ctx.scale(w/width,h/height)
  const r=rng(823401)
  const choose=a=>a[floor(r(0,a.length))]
  function box(x,y,w,h,c){
    ctx.fillStyle=c
    ctx.fillRect(x,y,w,h)
  }
  function fan(x,y){
    box(x+2,y+2,21,14,'#2219129f')
    box(x,y,21,14,choose(['#cdc6b0','#9b9583','#b9b6aa']))
    box(x+15,y+2,4,1.6,'#805948')
    for(let j=0;j<5;j++){
      ctx.beginPath()
      ctx.arc(x+7,y+7,5-j,.1,TAU)
      ctx.lineWidth=1
      ctx.strokeStyle=j%2?'#726d5d':'#373b36'
      ctx.stroke()
    }
  }
  for(let j=0;j<9;j++)for(let i=0;i<6;i++){
    ctx.save()
    ctx.translate(dx*i,dy*j)
    ctx.beginPath();ctx.rect(0,0,dx,dy);ctx.clip()
    const old=j>=3&&j<6,office=j>=6
    const dark=old?'#433f34':'#334340'
    const frame=old?choose(['#807766','#887e6d','#584f42']):office?'#89928c':choose(['#bdbeb6','#a7a69c','#8c9492'])
    const count=office?4:old?3:4,span=92/count,transom=office?12:r(9,16)
    box(0,0,100,56,dark)
    box(2,1,96,54,frame)
    for(let k=0;k<count;k++){
      const x=4+k*span,y=transom+1
      const sliding=!office&&r()<.24
      const tint=choose(office?screens:glazing)
      const pane=ctx.createLinearGradient(x,0,x+5,54)
      pane.addColorStop(0,'#161e22')
      pane.addColorStop(.36,sliding?'#242021':tint)
      pane.addColorStop(1,sliding?'#494139':choose(office?screens:glazing))
      box(x,2.4,span-1.7,transom-3.4,tint)
      box(x,y,span-1.7,52-y,pane)
      if(!sliding&&r()<(office?.39:.58)){
        const cloth=choose(curtains)
        const drop=r(8,37)
        box(x,y,span-1.7,drop,cloth)
        if(office){
          for(let m=1;m<drop;m+=2.3)box(x,m+y,span-2,.7,'#39423c77')
        }else{
          for(let m=1;m<span-3;m+=r(1.8,5.1))box(x+m,y,r(.6,2.1),drop,r()<.63?'#4a3a2f33':'#f8efd81f')
        }
      }
      if(sliding)box(x+6,y,1.95,52-y,frame)
      box(x,2,.97,50,'#121c2282')
    }
    if(old&&r()<.54){
      box(0,33,100,1.7,'#454335')
      for(let x=2;x<100;x+=4.7)box(x,23,1,31,'#2e29238c')
    }
    if(!office&&r()<.44)fan(i%2?4:73,35)
    if(!office&&r()<.57){
      const x=r(20,69)
      box(x,44,10,8,'#754638')
      for(let k=0;k<10;k++)box(x+r(-4,12),r(32,43),r(1,5),r(2,8),choose(['#3f4d2f','#3a4a36','#58664a']))
    }
    if(!office&&r()<.175){
      const x=r(12,48)
      box(0,20,100,.6,'#2e2b24')
      box(x,19,12,26,choose(['#745246','#723f34','#816a78','#bdac93']))
      box(x+14,20,19,17,choose(curtains))
    }
    box(0,0,100,4,'#1c1d1d54')
    box(0,53,100,3,frame)
    box(0,55,100,1,'#d8dcc8aa')
    ctx.restore()
  }
  ctx.restore()
}

function sheet(f){
  const list=f.w.labels
  let index=cache.get(list)
  if(index===undefined){
    index=list.push({key:'skyline/casements',kind:'vector',label:'门窗',widthPx:width,heightPx:height,
      w:width,h:height,bg:0x696e66,fg:0x42433e,paint})-1
    cache.set(list,index)
  }
  return index
}

export function panes(f,y,z,h,length,count,row,r,lit=.17){
  const n=max(1,min(6,count)),bay=length/n
  const start=floor(r(0,7-n)),run=row*3+floor(r(0,3))
  const uv=[sheet(f)+(start*dx+.65)/width,1-((run+1)*dy-.74)/height,
    (n*dx-1.3)/width,(dy-1.48)/height]
  const a=r(.84,1),flip=r()<.5
  if(flip){uv[0]+=uv[2];uv[2]*=-1}
  f.panel(0,y+h*.5,z,length,h,M.sign,0xffffff,[a,a*.96,a*.74,a*.7],uv)
  // The last mullion and a short transom stay dark when a lamp comes on.
  if(r()<lit&&bay>.84){
    const third=row===1,units=third?3:4,index=floor(r(0,n)),k=floor(r(0,units))
    const x=bay*(index-n*.5+.04+.92*(k+.5)/units)
    const warm=r()<.77
    f.panel(flip?-x:x,y+.417*h,z-.054,bay*(.92/units-.025),h*.607,M.night,
      warm?0xc99e6b:0x87a3a7,[.71,.74,.91,.98])
  }
  // Share a switch across the lit part of a room. Use a private stream
  // so a change in occupancy cannot move a balcony or a rooftop tank.
  const hSeed=floor(7173*f.x+18319*f.z+24834*y)
  const light=rng(hSeed^0xf7d26)
  const units=row===1?3:4
  for(let i=0;i<n;i++){
    if(light()>(row===2?.31:.192))continue
    const first=floor(light(0,units-1))
    const col=light()<.68?(light()<.43?0xbb8856:0xc89b68):(light()<.56?0x748fa2:0xa4a896)
    const cy=y+.424*h
    const channel=windowCircuit(...f.at((i+.5-n*.5)*bay,cy,z))
    for(const k of [first,first+1]){
      const x=bay*(i-n*.5+.04+.92*(k+.5)/units)
      windowLight(f,flip?-x:x,cy,z-.074,bay*(.92/units-.038),h*.613,col,channel)
    }
  }
}
