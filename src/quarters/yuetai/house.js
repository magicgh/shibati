import { M, PI, max, min, scales, sin, tint } from '../../math.js'
import { sash } from './sash.js'
import { basementSill } from '../../east/footing.js'
import { courseHeights, legacyUpperWidth, northRow } from './north.js'

// One stock of small grey brick, two different firings of red repairs,
// pale coarse blocks and the narrow levelling courses between them.
const grey=0x726c62, fired=0xab684d, clay=0xa16a51, buff=0xa39275
const eave=11.17, low=-3.58
const [red,firstLintel,block,secondLintel,upperBlock,upperRed,thirdLintel,attic]=courseHeights
const belt=[
  [low,red,M.brick,grey],[red,firstLintel,M.brick,fired],
  [firstLintel,block,M.brick,0x70695b],[block,secondLintel,M.block,buff],
  [secondLintel,upperBlock,M.brick,0x74695e],[upperBlock,upperRed,M.block,0xa89b81],
  [upperRed,thirdLintel,M.brick,clay],[thirdLintel,attic,M.brick,0x74695e],
  [attic,eave,M.brick,0x9d634b]
]
// Only the older photographs of the north, east and west faces show this
// banding. Leave the obscured south return in its previous condition.
const other=[[low,4.02,M.brick,grey],[4.02,5.31,M.brick,fired],
  [5.31,5.62,M.brick,0x70695b],[5.62,6.53,M.block,buff],[6.53,8.07,M.brick,clay],
  [8.07,8.38,M.brick,0x74695e],[8.38,eave,M.brick,0x9d634b]]

export function elevation(f,l,u,columns,name,r) {
  const south=name.startsWith('south'), north=name==='north'
  const courses=south?other:belt
  // All cutouts use the same bond. Only the occupancy varies from bay
  // to bay, so a streak runs vertically through separate masonry panels.
  function fill(a,b,y,t){
    for(const [y0,y1,mat,col] of courses){
      const lo=max(y0,y),hi=min(y1,t)
      if(hi-lo<.001||b-a<.001)continue
      const scale=scales[mat],sy=mat===M.block?3.66:2.45
      const tone=(x,v)=>.896+.062*sin(x*.87+v*1.23)+.055*sin(x*2.6-v*.52)
        -.11*(v===eave)-.132*(v<.02)
      f.panel((a+b)/2,(lo+hi)/2,0,b-a,hi-lo,mat,col,
        [tone(a,lo),tone(b,lo),tone(b,hi),tone(a,hi)],
        [a/scale,(lo-y0)/sy,(b-a)/scale,(hi-lo)/sy])
    }
  }
  const first=(south||name==='east')?-1:0
  const nw=name==='west'||name==='southWest'
  // The dark inner wall keeps the deep openings opaque even outside the
  // range of the jambs and fine window carpentry.
  f.panel((l+u)/2,(low+eave)/2,.27,u-l,eave-low,M.render,0x302b25,.42)
  let bottom=low
  for(let j=first;j<4;j++){
    const row=north?northRow(u-l,j):null
    const sill=row?.sill??j*2.78+(j<0?.865:.904), head=row?.head??sill+1.491
    fill(l,u,bottom,sill)
    let start=l
    for(const [i,axis] of columns.entries()){
      const cell=row?.cells[i],x=cell?.x??axis
      const w=north?(cell?.w??legacyUpperWidth):(j<0?1.18:1.312)+r(-.022,.022)
      const a=x-w/2,b=x+w/2
      const actual=j<0?basementSill(f,x,w,name,sill):sill
      if(head-actual<.53)continue
      fill(start,a,sill,head)
      if(actual>sill)fill(a,b,sill,actual)
      if(head-actual<1.04)airlight(f.child(x,actual,0),w,head-actual,r)
      else sash(f.child(x,actual,0),w,head-actual,j,i,name,r)
      start=b
    }
    fill(start,u,sill,head)
    bottom=head
  }
  fill(l,u,bottom,eave)
  if(nw||north){
    f.w.detail(2,()=>{
      // Older brick shows through the patches in the block courses.
      for(let i=0;i<(north?14:7);i++){
        const x=r(l+.36,u-.36),y=north||name==='west'?
          (r()<.5?block+.17:upperBlock+.151):(r()<.5?5.78:8.57)
        const w=r(.13,.4),h=r(.09,.18)
        f.panel(x,y,-.0037-i*.00025,w,h,M.brick,tint(fired,r(.77,1.14)),.87)
      }
    })
  }
}

function airlight(f,w,h,r){
  const iron=tint(0x625041,r(.68,1.16))
  f.panel(0,h/2,.16,w,h,M.glass,0x39403f,[.46,.42,.71,.62])
  for(const i of [-1,1]){
    const x=i*w/2
    f.face([x,0,0],[x,0,.16],[x,h,.16],[x,h,0],M.brick,grey,.61)
    f.box(x-i*.023,h/2,.105,.046,h,.048,M.wood,0x614e3c)
  }
  f.box(0,-.056,.019,w+.176,.112,.295,M.stone,0x857766)
  f.box(0,h+.061,.066,w+.21,.123,.201,M.block,0x726550)
  f.box(0,h/2,.093,.047,h,.05,M.wood,0x524136)
  for(const y of [.052,h-.053])f.box(0,y,.036,w,.035,.034,M.metal,iron)
  for(let i=-4;i<=4;i++){
    f.bar([i*w*.11,.052,.031],[i*w*.11,h-.053,.031],.012,M.metal,iron,5)
  }
}

function roofSheet(f,a,b,z1,z2,y0,y1,c){
  // Ribs run from the ridge towards the eaves, not along the ridge.
  const length=Math.hypot(b-a,y1-y0), span=z2-z1
  f.face([a,y0,z1],[a,y0,z2],[b,y1,z2],[b,y1,z1],
    M.roof,c,[.91,.82,.89,.96],[0,0,span/1.58,length/1.58])
  const fascia=0x574639
  f.face([a,y0-.17,z1],[a,y0-.17,z2],[a,y0,z2],[a,y0,z1],M.wood,fascia,.7)
  for(const z of [z1,z2]){
    f.face([a,y0-.17,z],[b,y1-.17,z],[b,y1,z],[a,y0,z],M.wood,fascia,.78)
  }
  f.w.detail(1,()=>{
    f.face([a,y0-.17,z1],[a,y0-.17,z2],[b,y1-.17,z2],[b,y1-.17,z1],
      M.plank,0x4d3b2d,.56)
    for(const z of [z1,z2]){
      f.bar([a,y0+.023,z],[b,y1+.023,z],.058,M.roof,0x575348,5)
    }
  })
}
function endWall(g,l,c,u,peak){
  for(const x of [l,u]){
    const lowY=eave
    g.face([x,lowY,0],[c,lowY,0],[c,peak-.07,0],[x,eave+.105,0],
      M.brick,0x995b45,[.78,.88,.57,.56],
      [x/2.45,0,c/2.45,0,c/2.45,(peak-.07-lowY)/2.45,x/2.45,.109/2.45])
  }
}
export function roof(f,h,d,n,joint,r){
  const west=joint-1.32,east=joint+1.32,base=eave+.075
  for(const [l,u,back,rise] of [[-h,west,n,1.365],[east,h,d,1.61]]){
    const peak=eave+rise, c=(l+u)*.5
    endWall(f,l,c,u,peak)
    for(const edge of (l<0?[u]:[l,u])){
      const cap=base-.093+(peak-base)*.327/(c-l+.327)
      f.face([edge,eave,0],[edge,eave,back],[edge,cap,back],[edge,cap,0],M.wood,0x4b3628,.73)
    }
    endWall(f.child(0,0,back,PI),-u,-c,-l,peak)
    const runs=l<0?[[-.408,1.194],[back-1.033,back+.318]]:[[-.408,back+.318]]
    for(const [a,b] of runs){
      roofSheet(f,l-.327,c,a,b,base,peak,0x545149)
      roofSheet(f,u+.327,c,a,b,base,peak,0x5b5750)
      f.bar([c,peak,a-.012],[c,peak,b+.012],.12,M.roof,0x514d48,5)
    }
    if(l<0){
      loft(f,l,u,n,r)
      for(const [a,b] of [[0,1.058],[n-.921,n]])
        f.face([l,eave,a],[l,eave,b],[l,eave+.108,b],[l,eave+.108,a],M.wood,0x4a3629,.74)
    }
    f.w.detail(2,()=>{
      for(let i=0;i<11;i++){
        const x=l+.094+(u-l-.188)*i/10
        const y=base+(peak-base)*(1-Math.abs(x-c)/(c-l+.327))
        f.box(x,y-.19,-.185,.082,.12,.421,M.wood,tint(0x624b35,r(.68,1)),.72,9)
      }
    })
  }
  // Roofs across the two short wings lap into the inner slopes.
  for(const [za,zb] of [[-.386,5.78],[n-5.19,n+.21]]){
    const g=f.child(west-.256,0,0,-PI/2)
    const c=(za+zb)*.5
    roofSheet(g,za,c,-3.148,0,base,base+.994,0x57524a)
    roofSheet(g,zb,c,-3.148,0,base,base+.994,0x4e504d)
    g.bar([c,base+.99,-3.151],[c,base+.99,0],.093,M.roof,0x524f4b,5)
    for(const z of [-3.122,-.019])endWall(g.child(0,0,z),za,c,zb,base+.99)
  }
  // The section of the east return which continues to the south wing.
  f.floor((joint+east)*.5,eave+.062,(n+d)*.5,east-joint+.03,d-n+.16,M.roof,0x504f4a)
  f.panel((joint+east)*.5,eave+.012,d+.071,east-joint+.03,.1,M.wood,0x5e4836,.75)
  f.face([joint-.013,eave-.04,n],[joint-.013,eave-.04,d+.08],
    [joint-.013,eave+.062,d+.08],[joint-.013,eave+.062,n],M.wood,0x594738,.71)
}
export function court(f,n,joint){
  const left=joint-1.32,right=joint+1.32
  const front=5.5,back=n-4.91,w=right-left
  f.floor(joint,-.048,(front+back)/2,w,back-front,M.stone,0x5c5b4f,.35)
  f.w.detail(2,()=>{
    // Service rooms projected into the gallery. The upright pipe tucks
    // back against the pier, with two branch waste lines under the floor.
    const g=f.child(right,0,(front+back)/2,PI/2)
    for(const [x,y,d,col] of [[-2.091,8.34,.657,0x8d4c35],[1.816,5.56,.54,0x79543d]]){
      const a=g.child(x,y,0)
      a.box(0,.043,-d*.5,1.653,.144,d,M.concrete,0x73614f,.73,1)
      a.box(0,.596,-d*.49,1.534,1.014,d,M.brick,col,.74,1)
      a.box(0,1.573,-d*.5,1.472,.955,d-.008,M.wood,0x4d382c,.76,1)
      a.panel(.083,1.57,-d,.948,.665,M.glass,0x424741,.59)
      a.panel(.081,1.57,-d-.006,.048,.677,M.wood,0x5c4936,.81)
      a.face([-.975,2.069,-d-.201],[.975,2.022,-d-.203],[.935,2.233,.004],[-.944,2.21,.004],
        M.roof,0x776952,.86,[0,0,1.62,.146])
      for(const s of [-1,1]){
        a.bar([s*.716,1.412,-d+.084],[s*.72,2.117,-d-.033],.021,M.wood,0x594837,4)
      }
      g.bar([x,y-.075,-.297],[.17,y-.22,-.27],.035,M.metal,0x88785d,5)
    }
    g.bar([.17,-.06,-.27],[.17,11.208,-.27],.048,M.metal,0x776c5c,6)
    for(const y of [.36,2.78,5.56,8.34,10.565])g.box(.17,y,-.154,.069,.076,.288,M.metal,0x615240,.83,5)
    g.wire([-1.018,10.108,.008],[3.45,9.93,-2.65],.546,.012,0x2e2921,8)
    g.wire([.521,10.325,.006],[-3.029,10.572,-2.65],.238,.009,0x36312a,7)
  })
  for(const [g,a,b] of [
    [f.child(left,0,0,-PI/2),front,back],
    [f.child(right,0,0,PI/2),-back,-front],
    [f.child(0,0,front,PI),-right,-left],
    [f.child(0,0,back),left,right]
  ]){
    g.panel((a+b)/2,eave*.5,0,b-a,eave,M.brick,0x5d5246,.46)
    g.w.detail(1,()=>{
      for(let j=1;j<4;j++){
        const y=j*2.78
        g.panel((a+b)/2,y+1.3,-.012,b-a,2.6,M.render,0x372d25,.51)
        g.box((a+b)/2,y+.459,-.071,b-a,.912,.126,M.brick,0x954b31,.66,15)
        g.box((a+b)/2,y+.934,-.098,b-a,.084,.209,M.concrete,0x8d816c,.68,15)
        g.floor((a+b)/2,y+.976,-.101,b-a-(b-a>3?.398:0),.196,M.concrete,0x8d816c,.68)
      }
      for(let j=0;j<3;j++)g.box(a+(b-a)*(j+.5)/3,eave/2,-.11,.232,eave,.211,M.brick,0x786655,.75,5)
    })
  }
}

// The red top course and sheet roof were a light addition. Leave the two
// older gable ends standing out, and return the gallery over the light well.
function loft(f,l,u,n,r){
  const a=1.058,b=n-.921,c=(l+u)/2,y=13.16,z=(a+b)/2
  const g=f.child(l,0,n/2,PI/2)
  const sill=11.894,head=12.939
  const lo=n/2-b,hi=n/2-a
  g.panel((lo+hi)/2,(eave+sill)/2,0,hi-lo,sill-eave,M.brick,0xa7654e,.86)
  g.panel((lo+hi)/2,(head+y)/2,0,hi-lo,y-head,M.brick,0x925942,.68)
  g.panel((lo+hi)/2,(sill+head)/2,.146,hi-lo,head-sill,M.wood,0x292522,.63)
  let start=lo
  for(const [i,t] of [.147,.368,.569,.786].entries()){
    const x=n*(t-.5),w=1.583
    const end=x-w/2
    g.panel((end+start)/2,(sill+head)/2,0,end-start,head-sill,M.brick,0xac6547,.86)
    start=x+w/2
    g.w.detail(1,()=>{
      g.panel(x,sill-.057,-.006,w+.061,.114,M.brick,0x855241,.91)
      g.floor(x,sill,.037,w,.22,M.concrete,0x786650,.85)
      for(const s of [-1,1]){
        const p=x+s*w*.5
        g.face([p,sill,0],[p,sill,.15],[p,head,.15],[p,head,0],M.brick,0x8e5643,.58)
      }
      if(i===1||i===3){
        g.panel(x,(sill+head)/2,.12,w,head-sill,M.glass,0x3f494a,.49)
        for(const s of [-1,1])g.panel(x+s*w*.18,(sill+head)/2,.106,.059,head-sill,M.wood,0x473933)
      }
      if(i===1){
        g.face([x-.31,head+.031,-.003],[x-.062,head+.031,-.002],[x-.235,sill,-.176],[x-.54,sill+.069,-.188],M.laundry,0x80766d,.82,[0,1,1,-.265])
      }
    })
  }
  g.panel((hi+start)/2,(sill+head)/2,0,hi-start,head-sill,M.brick,0xa55a43,.86)
  for(const q of [a,b]){
    f.panel(c,(y+eave)/2,q,u-l,y-eave,M.brick,q===a?0x975e48:0x9e6449,.83)
    for(const end of [l,u]){
      f.face([end,y,q],[c,y,q],[c,y+.467,q],[end,y+.071,q],M.brick,0x8f6049,.68)
    }
  }
  const k=f.child(u,0,z,-PI/2),len=b-a
  k.panel(0,12.147,.796,len,2.032,M.render,0x3b3028,.68)
  k.panel(0,11.335,-.002,len,.33,M.peel,0x827566,.74)
  k.panel(0,12.231,.047,len,1.46,M.wood,0x372f29,.68)
  k.panel(0,13.02,0,len,.24,M.plank,0x65584a,.73)
  k.w.detail(1,()=>{
    for(let i=0;i<7;i++)k.box((i-3)*len/7,12.16,-.02,.24,1.995,.183,M.peel,0xb4a790,.77,5)
    k.box(0,11.936,-.103,len,.077,.109,M.wood,0x884434,.8,1)
    k.box(0,11.485,-.069,len-.036,.071,.155,M.wood,0x754132,.78,1)
    for(let i=0;i<55;i++)k.panel((i-27)*len/55,11.692,-.09,.07,.497,M.wood,0x783e31)
  })
  for(const edge of [l-.346,u+.378]){
    const y1=y+.04,peak=y+.538
    f.face([edge,y1,a-.27],[edge,y1,b+.24],[c,peak,b+.24],[c,peak,a-.27],
      M.roof,0x65645e,[.83,.96,.93,.84],[0,0,len/.969,.226])
    f.face([edge,y1-.107,a-.27],[edge,y1-.107,b+.24],[edge,y1,b+.24],[edge,y1,a-.27],
      M.metal,0x605a4d,.76)
    for(const q of [a-.27,b+.24]){
      f.face([edge,y1-.104,q],[c,peak-.08,q],[c,peak,q],[edge,y1,q],M.wood,0x534134,.76)
    }
    f.w.detail(2,()=>{
      const roofHeight=x=>y1+(peak-y1)*(x-edge)/(c-edge)
      // A pair of offset replacement sheets and a strip of flashing.
      const patch=(x0,x1,z0,z1,col)=>{
        f.face([x0,roofHeight(x0)+.018,z0],[x0,roofHeight(x0)+.018,z1],
          [x1,roofHeight(x1)+.018,z1+.016],[x1,roofHeight(x1)+.018,z0+.011],M.roof,col,.83,
          [0,0,(z1-z0)/.969,.153])
      }
      if(edge<l){
        patch(edge+.151,edge+1.876,a+3.13,a+4.087,0x827A69)
        patch(edge+.041,edge+2.12,b-3.41,b-2.12,0x5d564e)
      }else patch(edge-.046,edge-1.584,a+4.348,a+5.418,0x8a7d6c)
      for(let i=0;i<15;i++){
        const z=a-.154+i*len/14,ox=r(-.014,.014)
        f.face([edge,y1+.014,z],[edge,y1+.012,z+.024],[c,peak+.014,z+.03+ox],
          [c,peak+.013,z+ox],M.metal,0x6e6656,r(.66,1.06))
      }
    })
  }
  f.bar([c,y+.513,a-.292],[c,y+.513,b+.264],.081,M.metal,0x696156,5)
}
