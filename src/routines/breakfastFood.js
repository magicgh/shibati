import { M, PI, TAU, cos, sin, rng, tint, min, max } from '../math.js'
import { bowl, spoon, garnish, innerRadius, lathe } from '../noodlePottery.js'

// The radius at which a level fill meets the glaze of a thrown bowl.
const brim=(r,depth,y)=>innerRadius(y/(r*.737),depth,r*.737)*r-.0004

// Chongqing breakfast: 油茶 is a rice-flour gruel ladled thick and buried
// under crisp 馓子, fried soybeans, peanuts, 芽菜, spring onion and chilli
// oil. 稀饭 is thin rice porridge eaten with pickles. 糯米团 is a fist of
// steamed glutinous rice pressed around a piece of 油条 and 榨菜.

// A level surface inside a vessel, with a darker tide mark at the wall.
export function surface(f,y,R,col,shade=.94,n=18){
  const p=(i,k)=>[R*k*cos(TAU*i/n),y,R*k*sin(TAU*i/n)]
  for(let i=0;i<n;i++){
    f.face(p(i,.62),p(i+1,.62),p(i,0),p(i,0),M.skin,col,shade)
    f.face(p(i,1),p(i+1,1),p(i+1,.62),p(i,.62),M.skin,tint(col,.9),[shade*.9,shade*.9,shade,shade])
  }
}

// Individual swollen grains lie in the top layer of porridge or rice.
export function grains(f,y,R,col,count,r,lift=.0008){
  for(let i=0;i<count;i++){
    const a=TAU*.382*i,k=.95*R*Math.sqrt((i+.5)/count)
    const x=cos(a)*k,z=sin(a)*k,l=r(.0035,.006),t=r(0,PI),c=cos(t),s=sin(t)
    const w=l*.42,h=y+lift+r(0,.0012)
    f.face([x-l*c,h,z-l*s],[x+w*s,h+.0012,z-w*c],[x+l*c,h,z+l*s],[x-w*s,h+.0012,z+w*c],M.skin,tint(col,r(.9,1.07)))
  }
}

// Thin fried dough strands in a loose tangle. Each strand is a few short
// triangular segments, golden with darker fried ends.
export function sanzi(f,x,y,z,R,height,count,r){
  for(let i=0;i<count;i++){
    const a=r(0,TAU),k=R*Math.sqrt(r(0,1)),dir=r(0,TAU),len=r(.03,.07)
    let p=[x+k*cos(a),y+height*r(.2,1)*(1-k/R*.6),z+k*sin(a)]
    const col=tint(i%5?0xe3a24a:0xc27a2c,r(.88,1.1))
    for(let j=0;j<3;j++){
      const t=dir+r(-.5,.5)
      const q=[p[0]+len/3*cos(t),p[1]+r(-.006,.006),p[2]+len/3*sin(t)]
      f.bar(p,q,.0024,M.skin,col,3)
      p=q
    }
  }
}

// A twin stick of 油条: two puffed strands pressed together lengthwise.
export function youtiao(f,x,y,z,yaw,length=.21,r){
  const g=f.child(x,y,z,yaw)
  for(const s of [-1,1]){
    const col=tint(0xc8812f,r(.9,1.08))
    g.bar([-length*.5,.011,s*.011],[-length*.3,.014,s*.012],.0105,M.skin,tint(col,.78),6,.013)
    g.bar([-length*.3,.014,s*.012],[length*.3,.014,s*.012],.013,M.skin,col,6)
    g.bar([length*.3,.014,s*.012],[length*.5,.011,s*.011],.013,M.skin,tint(col,.8),6,.0105)
  }
}

// The pressed rice roll is oval, the ends a little flattened by the cloth.
// One end shows the brown 油条 and a few yellow-green flecks of 榨菜.
export function riceBall(f,x,y,z,yaw,r,cut=false){
  const g=f.child(x,y,z,yaw)
  const L=.115,R=.034
  g.bar([-L*.5,R,0],[-L*.3,R,0],R*.72,M.skin,0xeee8da,8,R)
  g.bar([-L*.3,R,0],[L*.3,R,0],R,M.skin,0xf2ecdf,8)
  g.bar([L*.3,R,0],[L*.5,R,0],R,M.skin,0xe9e2d2,8,R*.72,true)
  grains(g.child(0,R*1.98,0),0,.03,0xfbf7ee,14,r,.0004)
  if(!cut)return
  g.bar([L*.5,R*.95,0],[L*.5+.004,R*.95,0],R*.55,M.skin,0xb9742b,6,R*.5,true)
  for(let i=0;i<5;i++)g.panel(L*.5+.0046,R*.95+r(-.014,.014),r(-.012,.012),.006,.004,M.skin,0xa09a48)
}

// A served bowl of 油茶 with its toppings, or the last smear in the bowl.
export function youchaBowl(f,x,z,r,eaten=0){
  const g=f.child(x,0,z,r(0,TAU))
  bowl(g,0,0,0,.1,'blue',.2,r(0,6))
  const y=.064-eaten*.028
  surface(g,y,brim(.1,.2,y),0xb59768,.9)
  if(eaten>.9){
    spoon(g,-.03,y+.004,.02,r(-.5,.5),.15)
    return
  }
  sanzi(g,0,y,0,.05*(1-eaten*.6),.026,eaten?14:28,r)
  garnish(g,.036,y+.004,-.022,.022,'peas',7,24)
  garnish(g,-.034,y+.004,.03,.02,'peanuts',5,18)
  garnish(g,-.026,y+.008,-.03,.024,'yaCai',3,20)
  garnish(g,.02,y+.012,.034,.02,'scallions',9,22)
  garnish(g,.046,y+.003,.03,.034,'oil',6,26)
  garnish(g,-.01,y+.006,.0,.03,'pepper',4,16)
  spoon(g,-.05,y+.006,-.01,-.4,.15)
}

// A bowl of thin porridge and the saucer of pickles that comes with it.
export function porridgeBowl(f,x,z,r,eaten=0){
  const g=f.child(x,0,z,r(0,TAU))
  bowl(g,0,0,0,.1,'blue',.2,r(0,6))
  const y=.062-eaten*.03,R=brim(.1,.2,y)
  surface(g,y,R,0xe7dfc8,.97)
  grains(g,y,R-.006,0xf4eedd,eaten>.9?12:60,r)
  spoon(g,.035,y+.005,-.015,.6,.15)
  pickles(f.child(x+.13,0,z-.05),r,eaten)
}

// A shallow saucer of diced pickled radish with chilli and 榨菜 strips. The
// foot ring and the recessed base close it underneath; the well is dished.
const well=k=>.005+.0105*(k/.05)**2
export function pickles(g,r,eaten=0){
  const biscuit=0xcdc2a8
  lathe(g,[[.003,0,.5],[.003,.029,.52,biscuit],[0,.032,.55,biscuit],[0,.036,.6],[.012,.056,.78],
    [.0165,.062,.95],[.0175,.06,1.04],[.0155,.05,.92],[well(.03),.03,.86],[well(0),0,.84]],0xece6d6,16)
  const n=Math.round(14*(1-eaten*.7))
  for(let i=0;i<n;i++){
    const a=r(0,TAU),k=r(0,.035),x=k*cos(a),z=k*sin(a),s=r(.006,.009)
    const col=i%4===0?0xb33b23:i%3===0?0xa79b4a:0xeadcc8
    g.child(x,well(k)+s*.4,z,r(0,PI)).box(0,0,0,s,s*.8,s,M.skin,col,.95)
  }
}
