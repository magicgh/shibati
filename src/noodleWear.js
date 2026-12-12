import { M, PI, TAU, sin, cos, rng, smooth, max, min, scales, tint } from './math.js'

const tile=scales[M.tile]/14

// The soot follows the heat of the stove, the wet cooking station and the
// splashback behind the sink. The glaze still meets the original grout lines.
function backsplash(f,width,heat,seed){
  const r=rng(seed)
  const mineral=(x,y)=>{
    const hot=Math.exp(-4*(x-heat)**2)
    const shade=.948-.079*y-.371*(1-smooth(0,.841,y))
    const drip=.061*cos(x*25)+.044*sin(x*33.7+1.61)
    const corner=.314*(1-smooth(.013,.543,width*.5-Math.abs(x)))
    return shade-corner-hot*(.18+drip)*(.76+.26*sin(y*4.7))
  }
  const ceiling=1.556,half=.5*width
  const cells=Math.floor(half/tile)
  for(let j=1;j<16;j++){
    const y=tile*j,top=j===15?ceiling:y+tile
    for(let i=-cells-1;i<=cells;){
      const step=r()>.35?2:1
      const l=max(-half+.009,i*tile),u=min(half-.009,(i+step)*tile)
      const c=r()>.975?0xa6b5ac:r()>.87?0xb2bca9:0xc0c3ae
      if(u>l){
        f.panel((l+u)*.5,(y+top)*.5,-.018,u-l,top-y,M.tile,tint(c,r(.934,1.067)),
          [mineral(l,y),mineral(u,y),mineral(u,top),mineral(l,top)],
          [l/scales[M.tile],j/14,(u-l)/scales[M.tile],(top-y)/scales[M.tile]])
      }
      i+=step
    }
  }
  f.w.detail(3,()=>{
    for(let k=0;k<29;k++){
      const u=Math.floor(r(-cells+1,cells-1))*tile,v=Math.floor(r(7,15))*tile
      const s=k%2?1:-1,w=r(.004,.034),h=r(.002,.039)
      f.face([u,v,-.02],[u+s*w,v,-.02],[u+s*w*.41,v+h*.68,-.02],[u,v+h,-.02],
        M.concrete,k%3?0x796455:0x997d60,.857)
      if(k%4)continue
      let a=[u,v,-.021]
      for(let j=0;j<5;j++){
        const b=[a[0]+s*r(-.005,.019),a[1]+r(.015,.031),-.021]
        f.face(a,b,[b[0]+.0015,b[1],-.021],[a[0]+.0014,a[1],-.021],M.plain,0x574d41)
        a=b
      }
    }
    splatter(f,heat,1.195,-.021,.605,.352,0x8a6038,seed+7,223)
    splatter(f,heat-.157,1.003,-.022,.413,.099,0x815836,seed+13,96)
  })
}

export function splatter(f,x,y,z,width,height,c,seed,count){
  const rand=rng(seed)
  for(let i=0;i<count;i++){
    const a=rand(0,TAU),s=rand(.023,.95)
    const u=x+s*width*cos(a),v=y+s*height*sin(a)
    const w=rand(.0007,.0048),h=w*(i%13?1.27:rand(4,17)),k=rand(.73,1.21)
    f.face([u-w,v,z],[u,v+w,z],[u+w,v-w*.27,z],[u+w*.186,v-h,z],M.plain,tint(c,k),[.714,.923,.941,.781])
  }
}

function wetEdge(f,x,z,w,d,c,seed){
  // Keep the grout visible through damp patches. Align the UVs to the room
  // floor instead of painting a solid disk on top of each spill.
  const step=tile*.5,rand=rng(seed)
  const shape=(u,v)=>{
    const a=(u-x)/w,b=(v-z)/d
    const n=.086*sin(7*a+3*b)+.12*sin(9*b-5*a)
    return .57+.335*smooth(.45,1.074,Math.hypot(a,b)+n)
  }
  for(let u=x-w;u<x+w;u+=step)for(let v=z-d;v<z+d;v+=step){
    const shade=[shape(u,v),shape(u+step,v),shape(u+step,v+step),shape(u,v+step)]
    if(min(...shade)>.886)continue
    f.floor(u+step*.5,.0126+(seed%19)*.0001,v+step*.5,step,step,M.tile,c,shade)
  }
  for(let k=0;k<17;k++){
    const u=x+rand(-.94,.94)*w,v=z+rand(-.761,.86)*d,r=rand(.003,.024)
    f.face([u-r,.015,v],[u,.015,v-.004],[u+r,.015,v+.001],[u+r*.36,.015,v+.006],
      M.glass,k%3?0x797162:0x938974,.685)
  }
}

export function kitchenTiles(f,a,d){
  backsplash(f.child(0,0,d),2*a,-a+.817,49913)
  backsplash(f.child(-a,0,d*.5,-PI/2),d,.853-d*.5,19347)
  const seating=f.child(a,0,d*.5,PI/2)
  f.w.detail(2,()=>{
    splatter(seating,.792,.852,-.019,.343,.128,0x784924,14165,72)
    splatter(seating,-.382,.838,-.019,.273,.097,0x634127,14739,53)
    wetEdge(f,-.816,.765,.467,.354,0x8e856d,34295)
    wetEdge(f,-.572,1.061,.23,.124,0x998c77,8960)
    wetEdge(f,-.563,.584,.086,.069,0x9c9082,7649)
    wetEdge(f,-.518,2.814,.297,.087,0x9e9381,3234)
    wetEdge(f,.653,3.235,.355,.207,0x918378,6651)
  })
}
