import { TAU, sin, cos, rng, mix, smooth, clamp, M, sub, unit, cross, plus, blend } from '../math.js'
import { ink } from './print.js'
import { front, back } from './huashengyuanPrint.js'

export const size = {w:.148,h:.183,d:.072}
const flatSize = {w:size.w,h:size.d,d:size.h}

// Measured as fractions of a photographed 65 g roll in its crimped pillow
// pouch. The shelf uses a bag propped up on its short end. +Z is the back.
// The baked crown, split and cream are modelled as a continuous front mesh.
// The real film is tight against this relief; milky scattering is printed
// over the relief and the glass edge fragments supply view-dependent glints.
const rows=[0,.052,.104,.137,.182,.235,.323,.391,.467,.544,.617,.702,.785,.847,.89,.924,.952,1]
const rear=[0,.144,.41,.603,.784,.939,1]
const top=[0,.061,.144,.211,.314,.41,.448,.477,.5,.522,.552,.603,.699,.784,.856,.939,1]
const farRows=[0,.065,.141,.246,.51,.733,.865,.938,1]
const farRear=[0,.144,.5,.725,1]
const farTop=[0,.144,.283,.446,.5,.554,.725,.856,1]

// Radius varies down the loaf. Both ends soften into the paper-white curls
// of the wrapper. The PET tray below it has straighter sides and a flat bed.
function profile(v,shape){
  const t=clamp((v-.116)/.774)
  const radius=.67+.33*Math.pow(4*t*(1-t),.391)
  const baked=smooth(.089,.16,v)*(1-smooth(.826,.92,v))
  const length=4*v*(1-v)
  const inner=smooth(.009,.151,v)*(1-smooth(.868,.99,v))
  const clamped=smooth(0,.04,v)*(1-smooth(.96,1,v))
  const turn=shape.phase+v*4.8
  const sway=.008*sin(turn*1.74)+(.5-v)*shape.lean
  const p=.441-.055*inner+.011*sin(turn*3.384)
  const tilt=.027*sin(turn*2.36)+shape.tip
  return {radius,baked,length,inner,clamped,turn,sway,p,tilt,v}
}
// Hand-pressed end seams on the inside and outside must meet even though
// there are fewer subdivisions on the back. Both sample one jagged cut.
function seal(u,s,shape){
  const knots=shape.knots
  const i=Math.max(1,knots.findIndex(v=>v>=u)),x=knots[i-1],y=knots[i]
  function anchor(t){
    const a=2*t-1,outer=Math.abs(a)
    const q=shape.phase+3.2*s.v
    const x=s.sway+a*s.p
    const y=s.v===0?Math.max(0,outer-.69)*(.035+.016*sin(q+19*t)):
      1-(1-outer)*(.029+.009*cos(q+14*t))
    const z=(s.v===0 ? .032 : .095)+s.tilt*a+.028*sin(q*1.9+11*t)+.04*cos(q+5.1*t)
    return [x,y,z]
  }
  return blend(anchor(x),anchor(y),(u-x)/(y-x))
}

// Sculpt the roll and the recess either side of the cream. The crown is a
// separate mould and remains visible through the window. Roll back-faces
// sealed behind the opaque printed tray are intentionally omitted.
function crown(a,s,shape){
  const {v,radius,baked,turn}=s
  const run=Math.abs(a),peak=1-run*run
  const x=.314*radius*(1+.017*sin(turn*5.7)+shape.girth)*a
  const ridge=Math.pow(Math.max(0,peak),.633)
  const crack=smooth(.012,.055,run)*(1-smooth(.062,.169,run))
  const filling=(1-smooth(.019,.071,run))*(.027+.016*cos(v*85+shape.phase))
  const skin=.007*sin(12*a+turn*4.2)+.011*cos(6*a-turn*5.6)+.004*sin(v*47+turn)
  // The film bridges the cut at the red logo and at the grey band.
  // There is less of a dip here than on the exposed part of the loaf.
  const pressing=.73-.66*smooth(.45,.536,v)
  return [x,-.113-radius*(.324*ridge+.017)+baked*(skin+(crack*.033-filling)*pressing)]
}

function contour(u,s,shape,reverse){
  const {v,length,inner,clamped,turn,sway,p,tilt}=s
  if(v===0||v===1)return seal(u,s,shape)
  const side=u*2-1
  const edge=Math.abs(side)
  const wing=Math.pow(edge,3)
  const base=sway+side*p
  const clampY=v<.5?v:1-v
  // The sealing jaws have squeezed the centre; the free tips rise a little.
  const edgeRise=.014*(1-wing)+.004*sin(17*u+turn)*(1-edge)
  const jaw=.003*(sin(60*u+shape.phase)+1)
  // Pleats turn inward at the bottom and make a flat foot rather than
  // leaving the bag balancing on a perfectly straight cut.
  const foot=v<.06?.038*(1-smooth(.66,.99,edge)):0
  const seamY=v-foot+Math.sign(.5-v)*edgeRise*(1-smooth(.024,.118,clampY))+
    clamped*(tilt*side*.117+.0038*sin(9*u+turn*2.4)+.0035*wing*cos(18*v+turn))
  const seamZ=.104+tilt*side+.028*cos(6.5*v+shape.phase)*side+
    .023*sin(turn*3.11)*wing+.024*cos(10*u+shape.phase)*(1-wing)
  // Shared point along both lateral creases and along each cut edge.
  if(u===0||u===1)return [clamp(base,-.495,.495),seamY,seamZ]
  const wrinkled=clamped*(.008*cos(17*v+shape.phase)+.011*sin(13*u+turn*1.4))
  if(reverse){
    const corner=1-smooth(.515,1,edge)
    const joint=smooth(.604,.718,u)*(1-smooth(.816,.934,u))
    const slab=.427+.019*cos(turn*2.73)+wrinkled
    const insert=mix(mix(seamZ,slab,corner),.503,joint)
    const z=mix(seamZ,insert,smooth(.045,.236,v)*(1-smooth(.843,.973,v)))
    return [base,seamY,Math.min(.5,z+.016*clamped*(1-inner))]
  }
  const a=clamp(side/.712,-1,1)
  const [mould,roll]=crown(a,s,shape)
  const shoulder=clamp((edge-.712)/.288)
  const peak=1-a*a
  const xBun=mix(mould,Math.sign(a)*p,shoulder)
  const x=mix(side*p,xBun,inner)+sway+
     (1-shoulder)*inner*(.009*sin(turn*3.23)+.007*peak*sin(turn*5.06))
  const y=seamY+.003*length*(1-shoulder)*cos(9*a+turn*3)
  const rim=mix(roll,seamZ,shoulder)+shoulder*(1-shoulder)*(.084*cos(turn*5.6)-.146)
  const crease=wrinkled*(.43+shoulder)
  const z=mix(seamZ,rim+crease,inner)-clamped*(1-inner)*(.012+jaw)
  return [x,y,Math.max(-.493,z)]
}

function faceGrid(f,profileRows,cols,shape,toWorld,reverse){
  return profileRows.map(row=>cols.map(u=>{
    const local=contour(u,row,shape,reverse)
    const p=f.at(...toWorld(local))
    const tray=smooth(.1,.141,row.v)*(1-smooth(.84,.896,row.v))
    const e=Math.abs(u-.5)*2
    const shine=.017*cos(27*u+row.turn*4.13)+.018*sin(39*row.v+u*16)
    const baking=1-.128*smooth(.51,.764,e)
    const stain=.034*sin(29*row.v+u*21+shape.phase)+.021*sin(15*row.v+shape.phase)
    const toast=mix(1,shape.toasted,tray*(1-smooth(.54,.84,e)))
    const fold=(1-smooth(0,.109,row.v))*.245
    const value=reverse ? .921+shine-fold :
      (.944+.061*tray)*baking*toast+stain+shine-fold
    const register=sin(Math.PI*u)*Math.cos((u-.46)*5)
    return {p,u:reverse?u:u+register*shape.offset,v:row.v,shade:value}
  }))
}

function printSkin(f,grid,reverse){
  const end=grid.length-1,right=grid[0].length-1
  for(let j=0;j<=end;j++)for(let i=0;i<=right;i++){
    const horizontal=sub(grid[j][Math.min(right,i+1)].p,grid[j][Math.max(0,i-1)].p)
    const vertical=sub(grid[Math.min(end,j+1)][i].p,grid[Math.max(0,j-1)][i].p)
    grid[j][i].normal=unit(reverse?cross(horizontal,vertical):cross(vertical,horizontal))
  }
  for(let j=1;j<=end;j++)for(let i=1;i<=right;i++){
    const a=grid[j-1][i-1],b=grid[j-1][i],c=grid[j][i],d=grid[j][i-1]
    const points=reverse?[b,a,d,c]:[a,b,c,d]
    const [mat,col,uv]=ink(f,reverse?back:front,reverse?1-b.u:a.u,a.v,b.u-a.u,d.v-a.v)
    const [A,B,,D]=points.map(v=>v.p)
    const facet=unit(cross(sub(D,A),sub(B,A)))
    const bend=(Math.abs(a.u-.5)>.348||j<3||j>end-2) ? .53 : .16
    const normals=points.map(v=>unit(blend(v.normal,facet,bend)))
    f.w.emit(...points.map(v=>v.p),mat,col,points.map(v=>v.shade),uv,normals)
  }
}

// The surface pass has no translucent material. Narrow glass triangles are
// laid along a few actual folds, never as an opaque box over the product.
function flashes(f,grid,r){
  const end=grid.length-1,right=grid[0].length-1
  function glint(i,j,w,h,bright){
    const a=grid[j][i],b=grid[j+1][i]
    const edge=grid[j][i+1],rim=grid[j+1][i+1]
    const lift=v=>plus(v.p,v.normal.map(t=>t*.00028))
    const A=lift(a),D=lift(b)
    const B=blend(A,lift(edge),w),C=blend(D,lift(rim),h)
    f.w.emit(A,B,C,D,M.glass,0xf8f2e4,[.86,bright,1.18,.99])
  }
  for(const side of [1,right-2]){
    for(let j=2;j<end-2;j++)if(r()<.55)glint(side,j,r(.025,.115),r(.018,.064),r(1.1,1.34))
  }
  // Taper against the actual triangles of a bag corner. A fragment cannot
  // jump from one facet to the next and hover above a crease.
  for(const j of [1,2,end-3,end-2]){
    for(const i of [1,right-3]){
      const a=grid[j][i],b=grid[j][i+1],d=grid[j+1][i+1]
      const lift=v=>plus(v.p,v.normal.map(t=>t*.00027))
      const A=lift(a),D=lift(d)
      const B=blend(A,lift(b),r(.09,.215)),C=blend(D,lift(b),.013)
      f.w.emit(A,B,C,D,M.glass,0xf7f2e8,[.79,1.17,.92,1.035])
    }
  }
}

// Some coconut fragments sit beneath the smooth film but cast a tiny edge
// of their own against the crown. Sample the exact local triangle to keep
// each angled flake in contact with it at every seed and stock scale.
function flakes(f,grid,r){
  for(let k=0;k<21;k++){
    const i=k%2===0?3+(k%3):10+(k%3),j=3+Math.floor(r()*10)
    if(j===10||j===11)continue
    const a=grid[j][i].p,b=grid[j][i+1].p,d=grid[j+1][i+1].p
    const x=sub(b,a),y=sub(d,a),n=unit(cross(y,x))
    const lift=n.map(t=>t*.00022)
    const u=r(.083,.445),v=r(.093,.36),p=blend(blend(a,b,u),d,v)
    const tangent=unit(blend(x,y,r(-.63,.78)))
    const crosswise=unit(cross(n,tangent))
    const scale=Math.min(Math.hypot(...x),Math.hypot(...y))
    const l=scale*r(.106,.194),w=scale*r(.035,.086)
    const at=(s,t,h)=>p.map((val,axis)=>val+l*s*tangent[axis]+w*t*crosswise[axis]+h*lift[axis])
    f.w.emit(at(-.65,.35,.5),at(1,.19,1.38),at(.63,-.26,2),at(-1,-.33,.93),M.plain,
      k%4===2?0xe5b977:0xfbe9c6,[.84,1.1,1,.94])
  }
}

export default function huashengyuan(f,options={}){
  const {lite=false,seed=1,variant}=options
  const flat=variant==='flat'
  const {w,h,d}={...(flat?flatSize:size),...options}
  const toWorld=flat?
    ([x,y,z])=>[w*x,h*(.5-z),d*(y-.5)]:
    ([x,y,z])=>[w*x,h*y,d*z]
  const r=rng(seed^0x21e62c)
  const shape={phase:r(0,TAU),girth:r(-.018,.018),lean:r(-.038,.038),tip:r(-.062,.063),
    toasted:r(.874,1.03),offset:r(-.019,.021),knots:lite?farRear:rear}
  const line=(lite?farRows:rows).map(v=>profile(v,shape))
  const loaf=faceGrid(f,line,lite?farTop:top,shape,toWorld,false)
  const heel=faceGrid(f,line,lite?farRear:rear,shape,toWorld,true)
  printSkin(f,loaf,false)
  printSkin(f,heel,true)
  if(!lite){
    flashes(f,loaf,r)
    flakes(f,loaf,r)
  }
}
