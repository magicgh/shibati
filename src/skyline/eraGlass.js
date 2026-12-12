import { M, floor, min, rng, tint } from '../math.js'
import { windowLight } from './illumination.js'

// A pane on the opposite hillside can be a dozen pixels wide in a 4K view.
// Keep the planes of the balconies, stair towers, piers and fascia in the
// depth buffer. Paint the smaller parts of the windows onto one atlas tile.
// Each treatment occupies eight bays by five floors. No light is baked in.
const dx=44,dy=44,cols=8,levels=5
const W=2*cols*dx,H=3*levels*dy,cache=new WeakMap()
const colours=[
  ['#8c604c','#543e37','#7a644f','#b49476'],
  ['#a29984','#574c3c','#69604d','#b7a88c'],
  ['#c5c0a9','#a69783','#939687','#d1cbb6'],
  ['#6a7977','#6c7977','#afb5ae','#aaa996'],
  ['#9ca296','#7b796c','#9da497','#b4b198'],
  ['#ab876d','#704e41','#91826c','#c4ac90']
]
const reflections=['#4b5351','#344644','#546164','#464e4d','#5a6260','#394340','#6d7a7a','#393832']
const fabric=['#68554c','#737772','#aeb3a4','#948678','#957260','#9a998a','#b2aa94']
const tintGlass=['#566e72','#617b81','#3b5056','#455d61','#46555a','#485554','#728283']
const laundry=['#748680','#a9a697','#864a40','#606873','#915f51','#665c59','#546e79']
const choose=(r,list)=>list[floor(r(0,list.length))]

function paint(ctx,w,h){
  const r=rng(0x012a67)
  ctx.save()
  ctx.scale(w/W,h/H)
  function box(x,y,width,height,c){
    ctx.fillStyle=c
    ctx.fillRect(x,y,width,height)
  }
  function fade(x,y,width,height,top,bottom){
    const shade=ctx.createLinearGradient(x,y,x,y+height)
    shade.addColorStop(0,top)
    shade.addColorStop(1,bottom)
    box(x,y,width,height,shade)
  }
  for(let family=0;family<6;family++){
    const [wall,frame,casing,lip]=colours[family]
    const brick=family===0||family===5,tile=family===2||family===4,office=family===3
    const startX=family%2*cols*dx,startY=floor(family/2)*levels*dy
    box(startX,startY,cols*dx,levels*dy,wall)
    for(let n=0;n<cols;n++)for(let j=0;j<levels;j++){
      ctx.save()
      ctx.translate(startX+n*dx,startY+j*dy)
      ctx.beginPath();ctx.rect(0,0,dx,dy);ctx.clip()
      if(!office){
        if(brick){
          // A mix of dark headers and longer, paler stretchers.
          for(let k=0;k<22;k++){
            box(0,k*2,dx,.27,'#d8c6a648')
            for(let m=k%2?-1:0;m<6;m+=2){
              const x=m*4.42
              box(x,k*2,.3,1.98,'#d2bcae39')
              if(r()<.37)box(x+.32,k*2+.21,8.53,1.75,r()<.5?'#2b16151b':'#e4c99917')
            }
          }
        }else if(tile){
          for(let k=0;k<11;k++){
            box(0,k*4,dx,.27,'#4b443729')
            box(k*4,0,.33,dy,'#5146382b')
          }
        }
        for(let k=0;k<7;k++){
          fade(r(0,dx),r(-8,22),r(1,7),r(7,29),'#43382d2b','#77644500')
        }
      }
      const sliding=tile&&r()<.362
      const blocked=!office&&!tile&&r()<.077
      const casement=office?40:family===4?37:family===2?34:family===0?21:26
      const x=(dx-casement)*.5,y=office?5:7,h=office?28:24
      const open=!blocked&&r()<(office?.087:.353)
      const bars=!office&&r()<(tile?.285:.413)
      const count=office?4:tile?3:r()<.38?3:2,bay=(casement-1)/count
      const edge=r()<.326?casing:frame
      const transom=office?4:6
      box(x-1,y-1,casement+2,h+1.75,'#352e28')
      box(x,y,casement,h,edge)
      box(x-.51,y-.51,casement+1,.72,'#1b1e1c')
      if(blocked){
        for(let m=0;m<7;m++)box(x+.37+casement*m/7,y+.04,casement/7-.42,h-1.042,
          choose(r,['#77634b','#716250','#4e463d','#7d684b','#69513b']))
      }else for(let i=0;i<count;i++){
        const a=x+.47+bay*i,b=bay-.93
        const top=y+transom+.66,span=h-transom-1.55
        const glass=choose(r,office?tintGlass:reflections)
        const left=open&&i===0
        fade(a,y+.5,b,transom-1.23,'#242523',glass)
        fade(a,top,b,span,left?'#1d1b18':glass,left?'#3b352e':choose(r,office?tintGlass:reflections))
        if(!left&&r()<(office?.398:.571)){
          const drop=r(8,span),width=sliding?b*.64:b
          const c=choose(r,fabric)
          box(a,top,width,drop,c)
          if(office)for(let q=1;q<drop;q+=2)box(a,top+q,width,.61,'#38302d7a')
          else for(let q=.91;q<width;q+=1.67)box(a+q,top,.689,drop,'#312c2469')
        }
        if(sliding)box(a+.43,top,1.21,span,casing)
        if(!office&&r()<.29)box(a,top+span*.619,b,.79,edge)
        box(a,y+.49,.534,h-1,'#100c0c7c')
      }
      if(!office){
        box(x-1.81,y+h,casement+3.64,1.71,lip)
        fade(x-1.39,y+h+1.711,casement+2.78,4.27,'#211e196c','#57463000')
        for(const s of [-1,1])fade(dx*.5+s*casement*.444,y+h+1.71,r(.72,1.74),11.47,'#30262161','#352b2200')
        if(bars){
          for(let i=0;i<casement;i+=2.117)box(x+i,y+7,.61,h-7,'#322d2ae5')
          for(const j of [y+7,y+h-3])box(x-1,j,casement+2,.87,'#3e3934')
        }
        if(r()<.233){
          // Steel hood with a corrugated slope, shadow cast on the head.
          const c=choose(r,['#526563','#6c7d83','#81483c','#746553','#8b918e'])
          box(x-3,y-2.49,casement+6,2.74,c)
          fade(x-2,y+.21,casement+4,4.87,'#141410ab','#1c181500')
          for(let b=0;b<casement+6;b+=1.73)box(x-3+b,y-2.49,.63,2.74,'#e8e6c63a')
        }
        if(r()<.214){
          const u=r()<.5?1.9:31.3
          box(u+.52,32.6,11.27,8.79,'#453a3268')
          box(u,32.16,10.87,7.851,choose(r,['#aca490','#c3b999','#a99f89']))
          box(u+1,33.03,6.04,5.83,'#4f5147')
          for(let y=0;y<5;y++)box(u+1,33.64+y,6.01,.391,'#b4b8a2')
          box(u+7.93,33.092,2.27,.847,'#9b6255')
        }else if(r()<.17){
          const a=r(1,20),v=r(18,28)
          box(0,v,dx,.634,'#3b322c')
          box(a,v,5.16,8.7,choose(r,laundry))
          box(a+7,v,6.12,10.6,choose(r,laundry))
        }
        if(n%3===2){
          box(dx-2.21,0,1.64,dy,'#65564b')
          box(dx-2,0,.62,dy,'#b1a38c')
        }
      }else{
        box(0,0,dx,2.9,lip)
        box(0,dy-1.92,dx,1.92,casing)
        box(dx-1.037,0,1.037,dy,'#bac4c1')
      }
      fade(0,0,dx,8,'#221e1e39','#29262300')
      box(0,0,dx,dy,r()<.38?'#21191313':'#d6b98809')
      ctx.restore()
    }
  }
  ctx.restore()
}

function index(f){
  const list=f.w.labels
  let id=cache.get(list)
  if(id===undefined){
    id=list.push({key:'skyline/hillside',kind:'vector',label:'沿坡窗',widthPx:W,heightPx:H,
      w:W,h:H,bg:0x867561,fg:0x3f403c,paint})-1
    cache.set(list,id)
  }
  return id
}

export function cladding(p,l,h,rows,bays,kind,seed,z=0){
  const r=rng(seed)
  const id=index(p),pitch=h/rows,bay=l/bays
  for(let a=0;a<bays;a+=cols)for(let i=0;i<rows;i+=levels){
    const n=min(cols,bays-a),s=min(levels,rows-i)
    const b=floor(r(0,cols-n+1)),t=floor(r(0,levels-s+1))
    const start=cols*(kind%2)+b,top=levels*floor(kind/2)+t
    const uv=[id+(start*dx+.61)/W,1-((top+s)*dy-.69)/H,(n*dx-1.22)/W,(s*dy-1.38)/H]
    if(r()<.5){uv[0]+=uv[2];uv[2]*=-1}
    const v=r(.864,.991)
    const shade=y=>v*(.736+.264*y/rows)
    p.panel(bay*(a+(n-bays)*.5),pitch*(i+s*.5),z,bay*n,pitch*s,M.sign,0xffffff,
      [shade(i),shade(i)*.971,shade(i+s),shade(i+s)*.984],uv)
  }
}

// Light is mounted slightly behind the projecting jambs. At longer ranges
// adjacent panes read together, so a few broad lit pairs survive downsampling.
const lamps=[0xe1b479,0xc18f5e,0x91a3a7,0xe7bf89,0xa6997c,0x9babb0]
export function scatteredWindows(p,l,h,rows,cols,seed){
  const r=rng(seed),pitch=h/rows,w=l/cols
  for(let j=0;j<rows;j++){
    if(r()>.517)continue
    const k=floor(r(0,cols)),x=(k+.5-cols*.5)*w,y=(j+.51)*pitch
    windowLight(p,x,y,-.087,w*r(.323,.537),pitch*r(.316,.464),tint(choose(r,lamps),r(.641,.925)))
  }
}
