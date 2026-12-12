import { M, TAU, PI, cos, sin, rng, tint, mix, ink, rust } from './math.js'

const vendors=[
  // Landing, center, facing, trade, stall width, paint, canopy.
  [0, 2.95, 2.15, PI/2, 'fruit',1.58,0x47635c,0x913a27],
  [1, 2.055, 10.06, PI/2, 'bread',1.48,0x815638,0],
  [2, 4.73, 16.71, PI, 'phone',1.21,0x385454,0x3b656b],
  [5,-5.55, 48.65, 0, 'greens',1.75,0x714835,0x976039],
  [9, 4.88, 83.37, PI/2,'fruit',1.92,0x6a513d,0x47665f],
  [12,7.58,107.27, PI,'snacks',1.37,0x945035,0x9e362b],
  [16,-4.42,145.76,0,'greens',1.76,0x766247,0],
  [18,2.65,165.48,PI/2,'snacks',1.6,0x6a3426,0xaf7248],
]

// Woodwork and iron fittings remain after the last customers have gone.
export function market(w) {
  w.stalls=[]
  w.seeded(10452,()=>{
    for(const [landing,x,z,angle,trade,width,paint,canopy] of vendors) {
      const f=w.root.child(x,w.landings[landing].y+.008,z,angle)
      const height=trade==='greens'?.405:trade==='phone'?.68:.785
      const depth=trade==='bread'?.696:.76
      f.barrier(0,0,width+.04,depth+.036)
      const top=f.at(0,height,0)
      const stand={kind:'stall',trade,landing,pos:top,angle,width,depth,height,paint,canopy}
      w.timeProps.push(stand)
      w.stalls.push(stand)
      f.box(0,height-.027,0,width,.054,depth,M.wood,0x977856)
      if(trade==='bread'||trade==='snacks'){
        f.box(0,height-.01,0,width+.027,.022,depth+.013,M.metal,0x9b9a8e)
      }
      f.box(0,height-.14,0,width-.095,.173,depth-.086,M.plank,paint,.84)
      for(let a of [-1,1])for(let b of [-1,1]){
        const px=a*(width*.5-.074),pz=b*(depth*.5-.054)
        f.box(px,height*.5-.03,pz,.061,height-.045,.053,M.wood,paint,.87)
        f.box(px,.072,pz,.066,.132,.062,M.metal,rust)
        f.box(px,height-.078,pz,.067,.069,.064,M.metal,ink)
      }
      w.detail(1,()=>{
        for(const t of [-1,1]){
          f.box(t*(width*.5-.075),.135,0,.04,.079,depth-.08,M.wood,0x714e37,.67)
          f.box(0,.176,t*(depth*.5-.079),width-.086,.07,.046,M.wood,0x866440,.8)
        }
        if(trade==='greens')return
        f.box(0,.209,0,width-.14,.033,depth-.11,M.wood,0x806447,.67)
        for(let i=0;i<2;i++){
          const g=f.child(width*(-.196+.39*i),.233,0,i*.068)
          const sx=.348*width
          g.box(0,.12,0,sx,.235,.477,M.plank,0x695037,.68)
          for(let j=0;j<3;j++)g.box(0,j*.085+.036,-.241,sx+.016,.064,.033,M.wood,0x83674b,.76)
          for(let j of [-.43,.43])g.box(j*sx,.124,-.261,.038,.267,.026,M.wood,0x776143,.71)
        }
      })
      if(canopy){
        const post=f.child(-width*.24,0,.273)
        post.bar([0,0,0],[0,2.46,0],.023,M.metal,0x5b5441,8,.019)
        post.bar([0,1.41,0],[0,1.575,0],.03,M.metal,0x758683,8)
        post.bar([0,1.457,0],[.065,1.457,0],.012,M.metal,ink,5)
      }
      const label={fruit:'水果',greens:'时鲜菜',bread:'烧饼',snacks:'凉粉',phone:'手机贴膜'}[trade]
      if(trade==='bread'||trade==='phone'){
        f.sign(-.23,height-.144,-depth*.5-.006,.41,.176,label,trade==='bread'?0xbba064:0xede5c7,0x79271b,'number')
      }
      if(trade==='bread'){
        // A deep baking drum with a blackened double rim.
        const g=f.child(.376,height,.044)
        g.bar([0,0,0],[0,.33,0],.233,M.metal,0x59504a,20,.216)
        g.bar([0,.302,0],[0,.347,0],.223,M.metal,0x66574a,24,.225,1)
        g.bar([0,.346,0],[0,.35,0],.174,M.plain,0x271b17,22,.173,1)
        g.bar([0,.314,0],[0,.351,0],.175,M.metal,0x4f3827,22)
        for(let t of [-1,1])g.box(t*.232,.24,0,.053,.037,.168,M.metal,ink)
      }
      if(trade==='fruit'){
        const g=f.child(-width*.29,height,.075)
        g.bar([0,0,0],[0,.33,0],.154,M.plain,0x862b18,17,.179)
        g.bar([0,.313,0],[0,.343,0],.184,M.plain,0xa03922,17)
        g.bar([0,.274,0],[0,.278,0],.173,M.glass,0x311e18,17,.173,1)
        g.wire([-.17,.285,0],[.17,.285,0],.238,.007,0xb2afa2)
      }
      if(trade!=='phone')f.lamp(0,1.43,0,.9,.33,1.72)
    }
  })
}

// The umbrella has individually faded gores, scalloped edges and metal stretchers.
// This layer is rebuilt only when the shop schedule or weather changes.
export function sunshade(f,stand,open) {
  const {width,canopy:color,height}=stand
  if(!color)return
  const g=f.child(-width*.24,2.46-height,.273)
  const n=12,rngSeed=rng(640+stand.landing),R=1.072*width**.51
  const point=(a,d,drop=0)=>[d*R*cos(a),-d*d*.31-.096*d+.049*d*sin(a)-drop,d*R*sin(a)]
  if(!open){
    g.bar([0,-1.136,0],[0,0,0],.113,M.cloth,color,14,.036,true)
    for(let i=0;i<n;i++){
      const a=i*TAU/n
      g.bar([.109*cos(a),-1.13+rngSeed(-.03,.04),.109*sin(a)],[0,-.02,0],.037,M.cloth,tint(color,rngSeed(.79,1.23)),5,.028,true)
    }
    g.bar([0,-.69,0],[0,-.62,0],.117,M.cloth,0xb59268,11)
    return
  }
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n,mid=(a+b)/2
    const pale=i%3===1
    const col=tint(pale?0xb7a77a:color,rngSeed(.92,1.12))
    for(const [lo,hi] of [[0,.42],[.42,.78],[.78,1]]){
      const l=.043*lo,q=.043*hi
      g.face(point(a,lo),point(mid,lo,l),point(mid,hi,q),point(a,hi),M.cloth,col,[.84,.8,1,.96])
      g.face(point(mid,lo,l),point(b,lo),point(b,hi),point(mid,hi,q),M.cloth,col,[.87,.85,.97,1])
    }
    g.face(point(a,1,.08),point(mid,1,.16),point(mid,1,.042),point(a,1),M.cloth,tint(col,.78))
    g.face(point(mid,1,.16),point(b,1,.08),point(b,1),point(mid,1,.042),M.cloth,tint(col,.82))
    g.bar([0,-.027,0],point(a,.43,.02),.008,M.metal,0xa39883,4)
    g.bar(point(a,.43,.02),point(a,1,.022),.008,M.metal,0x8d8877,4)
    g.bar([0,-.53,0],point(a,.43,.02),.007,M.metal,0x8a8271,4)
  }
  g.bar([0,-.59,0],[0,-.48,0],.044,M.metal,ink,10,.042,true)
  g.bar([0,-.022,0],[0,.076,0],.047,M.metal,0x524c41,9,.024,true)
}
