import { M, PI, min, max, floor, tint } from '../math.js'
import { plan, section, belt, deck, cover, condenser } from './section.js'
import { panes } from './panes.js'
import { stairLights, apartmentCrown } from './illumination.js'

// Galvanised balcony enclosures appeared over time. A dark open bay, a
// projection with a rain hood and a fully glazed one can share a slab.
function additions(p,x,y,w,h,r,wall,old){
  const pick=r()
  if(pick<.33){
    condenser(p,x-.19*w,y+.353,-.088,r)
  }else if(pick<.53){
    const q=p.child(x,y+h-.21,0)
    const t=w*.47,z=-r(.414,.648)
    const tone=r()<.6?(old?0x477174:0x565f65):0x8e533e
    q.face([-t,-.259,z],[t,-.259,z],[t,0,0],[-t,0,0],M.metal,tone,[1,.97,.82,.83])
    q.panel(0,-.322,z,2*t,.126,M.metal,tint(tone,.82))
    for(const s of [-1,1])q.face([s*t,-.259,z],[s*t,0,0],[s*t,-.252,0],[s*t,-.284,z],M.metal,tone,.8)
  }else if(pick<.78){
    const length=w*.944
    p.floor(x,y+.76,-.286,length,.574,M.concrete,wall,.94)
    p.panel(x,y+.68,-.554,length,.16,M.metal,wall,.87)
    for(const h0 of [1.07,1.457])p.panel(x,y+h0,-.536,length,.059,M.metal,0x514b41,.84)
    for(let i=-3;i<=3;i++)p.panel(x+i*length*.121,y+1.112,-.543,.043,.691,M.metal,0x756f65)
    for(const u of [-1,1])p.box(x+u*length*.48,y+1.096,-.256,.086,.718,.524,M.metal,0x81786a,.91,6)
  }else{
    p.panel(x,y+h-.533,-.47,w*.896,.037,M.metal,0x4a4540)
    for(const s of [-1,1])p.floor(x+s*w*.446,y+h-.524,-.231,.044,.482,M.metal,0x58544e)
    for(let k=0;k<3;k++){
      const t=x+w*(k-1)*.216,l=w*r(.068,.104),u=y+h-.533
      const col=[0x8c5b53,0x595f6c,0x966a61,0xc3b9a4,0x52685f,0x686d75][floor(r(0,6))]
      const d=r(.37,1.22)
      p.face([t-l,u-d,-.508],[t+l,u-d-.045,-.477],[t+l,u,-.473],[t-l,u,-.473],
        M.laundry,col,[1,.83,.86,.72],[0,0,1,1])
    }
  }
}

function shaft(e,y,n,pitch,wall,trim,r){
  const {p,length:l,visible}=e
  const h=n*pitch
  p.panel(0,y+h*.5,0,l,h,M.render,wall,[.63,.69,1.01,.92])
  if(!visible)return
  const q=l*.227
  const off=(r()<.5?1:-1)*l*.09
  stairLights(e,y,n,pitch,off,q)
  for(const s of [-1,1]){
    p.panel(off+s*q*.57,y+h*.5,-.082,q*.938,h,M.skyline,trim,.75,[.2*(s+1),.001,.2,.2*n])
    p.panel(s*l*.409,y+h*.5,-.116,.096,h,M.metal,tint(trim,.74),.83)
  }
  for(let j=0;j<n;j++){
    const yp=y+(j+.632)*pitch
    p.panel(off,yp,-.128,q*2.63,.47,M.tile,tint(wall,r(.87,.98)),[.62,.69,.94,1.07])
  }
}

function banded(e,y,n,pitch,wall,glass,r,paired){
  const {p,length:l,visible,kind}=e
  const h=pitch*n,cols=max(1,Math.round(l/1.628))
  const casing=kind==='corner'&&paired
  const tile=casing?.254:.167
  // Concealed backs are still modelled continuously, with offset window
  // runs matching the number of floors on the street elevation.
  for(let j=0;j<n;j+=5){
    const span=min(5,n-j)
    p.panel(0,y+pitch*(j+.5*span),0,l,pitch*span,M.skyline,tint(glass,r(.93,1.04)),
      [.78,.73,.92,.86],[.2*floor(r(0,5)),.2*floor(r(0,5)),cols*.2,.2*span])
  }
  if(!visible)return
  const depth=casing?.24:.116
  for(let j=0;j<n;j++){
    const low=y+j*pitch
    belt(e,low,tile*pitch,depth,M.tile,tint(wall,r(.899,1.016)),.964)
    if(casing&&j%4===1)p.panel(0,low+1.56,-.051,l*.68,1.28,M.glass,0x6f8483,.83)
  }
}

function galleries(e,y,n,pitch,colours,r,style){
  const {p,length:l,kind}=e
  const {paired,old,lip}=style
  const [wall,trim]=colours
  const h=n*pitch
  const ledge=paired?.222:old?.28:.187
  const cells=min(6,max(1,Math.round(l/(paired?3.05:3.44))))
  const w=l/cells
  // Solid backing at the reveal also closes the building for the indirect
  // light pass, which omits sheets of detailed casement artwork.
  p.panel(0,y+h*.5,.088,l,h,M.concrete,0x55554a,.51)
  const colWidth=paired?.197:old?.217:.325
  const gap=kind==='gallery'?max(2,Math.round(cells*.41)):2
  for(let i=0;i<=cells;i+=gap){
    const x=i*w-l*.5+(i===0?colWidth*.5:i===cells?-colWidth*.5:0)
    const t=paired&&i%4===0?trim:wall
    p.panel(x,y+h*.5,-.125,colWidth,h,M.tile,t,[.77,.74,.93,1.001])
    if(!i||i===cells)continue
    for(const s of [-1,1])p.panel(x+.5*s*colWidth,y+h*.5,-.16,.04,h,M.metal,trim,.7)
  }
  for(let j=0;j<n;j++){
    const low=y+pitch*j
    const slabH=pitch*(lip+(j===0?.045:0))
    const shade=tint(wall,r(.912,1.04))
    const type=old?(r()<.84?1:0):r()<(paired?.09:.26)?1:0
    panes(p,low+slabH,0,pitch-slabH,l,cells,type,r,.35)
    belt(e,low,slabH,ledge,M.tile,shade,1,j===n-1)
    if(old||j%3===1)p.panel(0,low+slabH-.096,-ledge-.024,l,.14,M.concrete,trim,.841)
    if(l>2.73&&j>0&&r()<(paired?.45:old?.84:.51)){
      const x=(floor(r(0,cells))+.5-cells*.5)*w
      additions(p,x,low,w,pitch,r,wall,old)
    }
    if(r()<.22){
      // The water staining below an AC bracket or cracked sill varies in
      // width and length. It is not a constant grid of black outlines.
      const x=r(-.33,.33)*l,s=min(.42,l*.093),a=low+slabH-.032,z=-ledge-.026
      p.face([x-s*.41,a-slabH*r(.45,.89),z],[x+s*.21,a-slabH*.49,z],
        [x+s,a,z],[x-s,a,z],M.render,tint(shade,.839),[.92,1,.71,.63])
    }
  }
}

function rooftop(f,w,d,y,top,c,r,style){
  const {paired,old,index}=style
  const [wall,trim]=c,h=top-y
  if(paired){
    // The two latticed crowns are fitted by horizon.js. Keep the roof level
    // at the foot of each cage, with a shallow sill instead of a second ring.
    for(const s of [-1,1]){
      f.box(s*w*.25,top-.317,0,w*.104,.6,d*.41,M.concrete,trim,.85,4)
      f.box(0,top-.19,s*d*.278,w*.46,.374,.36,M.metal,0x777466,.93,4)
    }
    return
  }
  const g=f.child(index%2?w*.083:-w*.104,y,0,index===10?PI/2:0)
  const l=(index===10?d:w)*.48,b=(index===10?w:d)*.407
  const room=h*(old?.529:.686)
  g.box(0,room*.5,0,l,room,b,M.render,tint(wall,.91),.93,4)
  g.box(0,room-.17,0,l+.41,.34,b+.42,M.concrete,trim,.96,4)
  for(const s of [-1,1]){
    const p=g.child(0,0,0,s<0?0:PI)
    p.panel(-l*.13,room*.51,-b*.5-.11,l*.47,room*.51,M.shutter,0x485453,.82)
    p.panel(l*.286,room*.51,-b*.5-.093,l*.126,room*.83,M.metal,0x665940,.76)
  }
  if(index===11||index===9){
    // Pitched service pavilion visible over the river-side blocks.
    const knee=h*.814
    for(const s of [-1,1])for(const t of [-1,1])
      g.box(l*s*.432,(knee+room)*.5,t*b*.407,.343,knee-room,.353,M.tile,trim)
    cover(g,0,0,knee,l+.88,b+1.03,h-knee,index===11?0x5a7770:0x756155)
  }else if(index===3||index===5){
    // Empty rail and diagonal braces of a former sign, with no invented ad.
    const z=-b*.431
    for(const t of [h-.12,room+.29])g.box(0,t,z,l*.96,.197,.19,M.metal,trim)
    for(let k=-2;k<=2;k++){
      const x=l*k*.224
      g.box(x,(room+h)*.5,z,.127,h-room,.159,M.metal,trim,1,6)
      g.bar([x,room,b*.23],[x,h-.182,z],.088,M.metal,0x6b5f4f,3)
    }
  }else{
    // A storage tank on a plinth above the lift motor room. Two exposed
    // pipes turn from the supply wall into the tank under the lid.
    const u=l*.198
    g.box(u,(h+room)*.5,0,l*.5,h-room,b*.82,M.concrete,0x8c8770,.92,4)
    g.box(u,h-.122,0,l*.54,.244,b*.849,M.tile,0x777461,1,4)
    for(const x of [u-.81,u+.669]){
      g.bar([x,0,-b*.603],[x,h-.621,-b*.603],.125,M.metal,0x6a5a49,5)
      g.bar([x,h-.621,-b*.603],[x,h-.621,-b*.396],.125,M.metal,0x736353,5)
    }
    for(let j=0;j<3;j++){
      const p=f.child(w*.323,0,d*(j-1)*.159)
      p.box(0,y+.57,0,1.473,1.14,1.347,M.metal,tint(wall,r(.68,.83)),.85,4)
      p.panel(0,y+.56,-.728,1.198,.856,M.grate,0x534f46,.8)
    }
  }
}

const palettes={
  0:[0xc9c8b5,0x888e86,0x889595],1:[0xc0c2b4,0x838783,0x7d8e94],
  3:[0xbba382,0x847154,0x948979],5:[0xb7977e,0x725f53,0x88877a],
  6:[0x9d9680,0x756c60,0x838074],9:[0xbeb29f,0x867964,0x8d928a],
  10:[0xa79278,0x736351,0x77847d],11:[0xd0b7a2,0x8b7f71,0x848c8f],
  16:[0xb98c73,0x866357,0x938b7b],18:[0x9b937b,0x5e5c56,0x77837d]
}

export function apartments(f,w,d,y,h,index,r){
  const paired=index===0||index===1
  const old=[5,6,10,16,18].includes(index)
  const style={index,paired,old,lip:paired?.228:old?.289:.257}
  const c=palettes[index]
  const roofY=paired?h-.42:h-(index===11?8.72:index===5?5.63:6.481)
  const storeys=Math.round((roofY-y)/(paired?3.07:old?2.92:3.094))
  const pitch=(roofY-y)/storeys
  const radius=paired?2.81:index===11?1.97:old?.51:1.125
  const edges=section(f,plan(w,d,radius,paired?3:index===11?2:1,(point,a,side)=>{
    if(paired){
      if(side%2){
        point(-a,0,'windows')
        point(-a*.199,.023,'shaft')
        point(a*.199,.023,'windows')
      }else{
        point(-a,0,'gallery')
        point(-a*.228,0,'return')
        point(-a*.171,.926,'shaft')
        point(a*.171,.926,'return')
        point(a*.228,0,'gallery')
      }
    }else if(side%2){
      const shift=(index%3-1)*.219
      point(-a,0,index===11?'gallery':'gable')
      point(a*(shift-.273),0,'shaft')
      point(a*(shift+.273),0,index===9?'windows':'gable')
    }else{
      const shift=index===6?.276:index===10?-.31:index%2?0:-.157
      const inset=index===9?.58:old?1.06:.849
      point(-a,0,'gallery')
      point(a*(shift-.239),0,'return')
      point(a*(shift-.202),inset,'shaft')
      point(a*(shift+.202),inset,'return')
      point(a*(shift+.239),0,'gallery')
    }
  }))
  for(const e of edges){
    const {p,length:l,visible,kind}=e
    if(kind==='return'||kind==='gable'){
      const blank=kind==='gable'
      p.panel(0,(roofY+y)*.5,0,l,roofY-y,M.render,blank?c[0]:c[1],[.55,.76,.93,.89])
      if(blank&&l>2){
        p.panel(l*.19,(roofY+y)*.5,-.088,l*.31,roofY-y,M.skyline,c[2],.72,[.6,0,.2,storeys*.2])
        if(visible)for(let j=1;j<storeys;j+=3)p.panel(0,y+j*pitch,-.134,l,.23,M.concrete,c[1],.82)
      }
    }else if(kind==='shaft')shaft(e,y,storeys,pitch,c[0],c[1],r)
    else if(visible&&kind!=='corner')galleries(e,y,storeys,pitch,c,r,style)
    else banded(e,y,storeys,pitch,c[0],c[2],r,paired)
    belt(e,roofY-.117,paired?.537:.619,paired?.533:.398,M.concrete,c[0],1,true)
    apartmentCrown(e,roofY,index)
  }
  deck(edges,paired?h:roofY+.502,0x817f71)
  rooftop(f,w,d,paired?h-.42:roofY+.502,h,c,r,style)
}
