import { M, PI, TAU, sin, cos, rng } from './math.js'
import { aluminium, cylinder, pipe, turned } from './interiorProps.js'
import { grid } from './humanMesh.js'
import { cartInk } from './doufunaoPrint.js'
import { top, vat, vatShell, bentPipe } from './doufunaoVat.js'

export { doufunaoStock } from './doufunaoStock.js'

// A small, welded breakfast trolley. The seller stands at +z. The push
// handle and towel are on the left so the right end can sit by a wall.
const iron=0x4c453b,steel=0x999c92,paint=0x386660,weld=0x784c34
const left=-.611,right=.694,depth=.401,low=.206

function caster(f,fixed){
  // The fork is offset from the axis on the two steering wheels.
  const n=16,trail=fixed?0:.022
  const profile=[[.041,-.012],[.054,-.019,0x3e3933],[.069,-.017,0x292624],
    [.074,-.011,0x433e36],[.074,.011,0x37332e],[.069,.017,0x302d28],
    [.054,.019,0x2a2622],[.04,.012,iron]]
  const point=(i,r,z)=>[r*cos(i*TAU/n),r*sin(i*TAU/n),z]
  for(let i=0;i<n;i++)for(let k=1;k<profile.length;k++){
    const [a,z]=profile[k-1],[b,u,c]=profile[k]
    f.face(point(i,a,z),point(i+1,a,z),point(i+1,b,u),point(i,b,u),M.plain,c,[.74,.86,.93,.78])
  }
  f.bar([0,0,-.013],[0,0,.013],.045,M.metal,steel,12,.045,true)
  for(const s of [-1,1]){
    const z=.022*s
    f.face([-.017,-.013,z],[.018,-.013,z],[trail+.028,.092,z],[trail-.027,.092,z],M.metal,0x7e7c70)
    f.bar([0,0,z],[0,0,z+.007*s],.012,M.metal,iron,6,.011,1)
    f.w.detail(3,()=>{
      for(let i=0;i<5;i++){
        const a=i*TAU/5,x=.03*cos(a),y=.03*sin(a)
        f.bar([x,y,.012*s],[x,y,.014*s],.006,M.plain,0x453529,6,.006,1)
      }
      f.bar([trail-.027,.092,z],[-.017,-.01,z],.0023,M.metal,weld,4)
    })
  }
  f.box(trail,.092,0,.058,.009,.052,M.metal,steel)
  cylinder(f,trail,.094,0,.029,.013,iron,M.metal,10)
  f.box(trail,.114,0,.088,.015,.071,M.metal,0x73685a)
  if(!fixed)f.bar([-.035,.021,0],[-.085,.035,0],.012,M.metal,0x763427,5,.014,true)
}

function cleaningPail(f){
  aluminium(f,[[0,.109,.42],[.008,.118,.78],[.023,.117,.86],[.201,.148,.92],
    [.223,.151,1.16],[.23,.149,.96],[.229,.143,.78],[.009,.11,.46]],0xa6a79d,20)
  cylinder(f,0,.029,0,.115,.003,0x454737,M.glass,20)
  f.w.detail(2,()=>{
    turned(f,0,0,0,[[.062,.126,.81],[.066,.128,1.08],[.071,.126,.9]],steel,M.metal,20)
    const path=[]
    for(let i=0;i<=19;i++){
      const t=PI*i/19
      path.push([.149*cos(t),.19-.108*sin(t),.134*sin(t)])
    }
    pipe(f,path,.0026,0x514839,M.metal,4)
    for(const s of [-1,1])f.bar([s*.14,.19,0],[s*.153,.19,0],.011,M.metal,weld,9,.01,1)
  })
}

function crate(f){
  f.box(0,.013,0,.42,.026,.324,M.plain,paint)
  f.box(0,.07,.02,.34,.11,.26,M.cloth,0xb09d79)
  for(const s of [-1,1]){
    f.box(0,.142,s*.16,.432,.026,.016,M.plain,0x41635a)
    f.box(.211*s,.142,0,.014,.026,.322,M.plain,0x487269)
    f.box(0,.072,.16*s,.415,.012,.009,M.plain,0x46665a)
    for(let j=-4;j<=4;j++){
      f.box(j*.05,.076,s*.16,.012,.133,.009,M.plain,0x4f7568)
      if(Math.abs(j)<4)f.box(.21*s,.078,j*.049,.008,.13,.012,M.plain,0x416155)
    }
    for(let j=-1;j<=1;j++)f.box(s*.208,.064+j*.042,0,.011,.01,.32,M.plain,paint)
  }
  f.w.detail(3,()=>{
    for(let i=0;i<4;i++){
      const p=f.child(-.143+i*.088,.112,.022,.07*sin(i*6))
      p.box(0,.032,0,.087,.077,.198,M.cloth,i%2?0xb3b299:0xc1ae86)
      p.box(0,.069,0,.076,.018,.201,M.cloth,0xd6c9a3)
    }
  })
}

function chassis(f){
  const random=rng(41319)
  f.box(.044,low-.012,0,1.227,.024,.7,M.metal,0x766d5e)
  f.box(.043,top-.031,0,1.305,.058,.799,M.metal,steel)
  for(const s of [-1,1]){
    const z=s*.324
    f.box(.044,low+.012,.342*s,1.23,.035,.012,M.metal,iron)
    f.box(.044,top-.076,z,1.227,.039,.031,M.metal,paint)
    f.box(.042,top-.014,depth*s,1.313,.035,.009,M.glass,steel)
    for(const x of [-.521,.603]){
      caster(f.child(x,.074,z*.91,x<0?-.417*s:.056*s),x>0)
      f.box(x,.489,z,.038,.62,.032,M.metal,paint)
      for(const y of [.235,.712]){
        f.box(x,y,z,.042,.03,.036,M.metal,0x7f7e6e)
        f.bar([x,y,z],[x,y,z+.023*s],.008,M.metal,0x95998b,6,.008,1)
      }
      f.w.detail(2,()=>{
        for(let j=0;j<12;j++){
          const y=random(.251,.717),d=random(.004,.044)
          f.box(x+.011,y-d*.5,z+.0161*s,random(.004,.014),d,.001,M.plain,j%2?weld:0xa49074)
        }
      })
    }
    f.bar([-.56,.203,z],[.609,.73,z],.009,M.metal,0x64665b,5)
  }
  for(const x of [-.521,.603]){
    for(const y of [.212,.747])f.box(x,y,0,.031,.031,.681,M.metal,iron)
    f.bar([x,.223,-.324],[x,.704,.324],.016,M.metal,paint,4)
    f.bar([x,.223,.324],[x,.704,-.324],.016,M.metal,0x6d5943,4)
  }
  f.w.detail(2,()=>{
    cleaningPail(f.child(-.28,low,-.047))
    crate(f.child(.236,low+.0002,.028,.056))
  })
  // Rolled, folded edges around a patched sheet of stainless steel.
  for(const x of [left,right])f.box(x,top-.015,0,.012,.032,.81,M.glass,0xabada6)
  for(let i=0;i<20;i++){
    const x=left+(right-left)*i/20,q=x+(right-left)/20
    const light=(j)=>.944+.079*cos(j*.87)+.072*sin(j*1.06)
    f.face([x,top,-depth],[q,top,-depth],[q,top,depth],[x,top,depth],M.metal,0xa7a79a,
      [light(i),light(i+1),light(i+1)*.95,light(i)*.95],[.511+i*.021,.331,.021,.142])
  }
  f.w.detail(2,()=>{
    for(let i=0;i<104;i++){
      const x=random(left+.017,right-.083),z=random(-.391,.384),k=random(.011,.076)
      const y=top+.00026
      f.face([x,y,z],[x+k,y,z+.007],[x+k,y,z+.0076],[x,y,z+.0012],M.plain,
        i%2?0xc0bca6:0x7a7667)
    }
  })
}

function rubberGrip(f,side){
  const rings=[[.128,.014,.62],[.129,.018,.8],[.131,.0193,1],[.134,.0189,1.03]]
  for(let i=0;i<8;i++){
    const z=.136+i*.0124
    rings.push([z,.01796,.71],[z+.002,.0195,1.08],[z+.009,.0194,.98])
  }
  rings.push([.234,.018,.78],[.235,.0192,1.16],[.239,.0184,.96],[.241,.014,.67])
  grid(f,10,rings.length-1,M.plain,0x342a22,(u,v,i,j)=>{
    const [z,r,shade]=rings[j],x=cos(TAU*u),y=sin(TAU*u)
    const worn=sin(i*2.32+j*.45+side)>.73&&y>.08
    const c=j>=rings.length-3?0x89745c:worn?0x493b2e:0x372a23
    return [-.754+r*x,.824+r*y,side*z,shade*(.91+.094*y),c,[x,y,0]]
  },true)
}

function pushRail(f){
  const handle=[[-.519,.744,-.274],[-.698,.756,-.274],[-.754,.824,-.274],
    [-.754,.824,.274],[-.698,.756,.274],[-.519,.744,.274]]
  bentPipe(f,handle,.014,0x968f7b,M.glass,12)
  for(const s of [-1,1]){
    f.w.detail(2,()=>rubberGrip(f,s))
    f.bar([-.523,.731,.329*s],[-.691,.752,.267*s],.009,M.metal,iron,5)
  }
  // A rough cotton wipe folded over the curved handle.
  const rim=[[-.023,-.277],[-.022,-.243],[-.019,-.236],[-.017,-.071],[-.016,0],
    [-.012,.011],[0,.0146],[.011,.012],[.016,.001],[.022,-.089],[.02,-.184],[.021,-.19],[.022,-.205]]
  function point(i,j){
    const u=i/12,t=sin(21*u+.035*j)
    const [x,y]=rim[j]
    const loose=Math.max(0,-y)*3.81
    return [-.754+x+.012*t*loose,.824+y+loose*(.007*sin(8*u)+.018*(u-.5)),-.082+u*.193+.009*loose*cos(u*8)]
  }
  for(let i=0;i<12;i++)for(let j=0;j<rim.length-1;j++){
    const edge=j===1||j===10
    f.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),M.cloth,
      edge||i===2?0x6b7171:i===8?0x8d6551:0xc5b092,[.75,.91,.93,.81])
  }
}

function banner(f){
  const ink=cartInk(f)
  const w=.658,h=.279,g=f.child(.122,.577,-.413)
  const cols=18,rows=9
  function point(i,j){
    const u=i/cols,v=j/rows,d=1-v
    const fold=sin(20*u+.86*d)
    return [w*(u-.5)+d*.008*sin(8*u),h*(v-.5)+.014*(.5-u)+d*.008*cos(12*u),
      -.008-d*(.018+.013*fold)-.0025*cos(45*u)]
  }
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    g.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),M.sticker,0xffffff,
      [.967,.949,.974,.985],ink('banner',i/cols,j/rows,1/cols,1/rows))
  }
  // The reverse is unpainted sackcloth. It also casts the flag's shadow
  // because lettering is omitted from the shadow mesh.
  g.w.detail(1,()=>{
    const back=(i,j)=>{
      const [x,y,z]=point(i,j)
      return [x,y,z+.0015]
    }
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      g.face(back(i,j),back(i+1,j),back(i+1,j+1),back(i,j+1),M.cloth,0xc0b494,.76)
    }
  })
  for(const i of [1,17]){
    const [x,y,z]=point(i,rows)
    g.bar([x,y-.009,z+.001],[x,y-.009,z-.003],.009,M.metal,0x877036,10,.008,true)
    g.bar([x,y-.009,z-.003],[x,y-.009,z-.004],.004,M.plain,0x30241c,7,.004,1)
    pipe(g,[[x,y-.009,z-.006],[x-.013,.205,-.013],[x-.01,.247,.007],
      [x+.009,.201,.019],[x,y-.009,z]],.0029,0xc5b796,M.cloth,4)
    g.bar([x-.015,.232,-.004],[x+.013,.231,-.004],.005,M.cloth,0xa59878,6)
  }
  g.w.detail(3,()=>{
    for(let k=0;k<32;k++){
      const p=point(k*cols/32,0)
      g.bar(p,[p[0]+.003*sin(k*17),p[1]-.007-.004*cos(k),p[2]-.003],.0008,M.cloth,0xb1a780,3)
    }
  })
}

export function doufunao(f){
  f.barrier(0,0,1.58,.96)
  chassis(f)
  f.w.detail(1,()=>pushRail(f))
  banner(f)
  vatShell(vat(f))
}
