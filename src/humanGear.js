import { max, min, PI, TAU, cos, sin, tint, ink, M, steel } from './math.js'
import { carryBag, line, oval, rings } from './model.js'
import { lamp } from './props.js'

// Double-curved fabric panels, scalloped edges, ribs and runner.
function umbrella(f,x,y,z,R,color,light=false,lod=1){
  const n=10,k=lod<=1?3:1
  const p=(a,t,s=0,lift=0)=>{
    const r=R*t*(1-.047*s*t)
    return [x+r*cos(a),y-R*(.395*t*t+.083*t)+.022*s*t+lift,z+r*sin(a)]
  }
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    const c=tint(color,1-.049*(i%2))
    for(let m=0;m<k;m++){
      const u=a+(b-a)*m/k,v=a+(b-a)*(m+1)/k
      const h=sin(PI*m/k),g=sin(PI*(m+1)/k)
      const rows=lod<=1?4:2
      for(let j=0;j<rows;j++){
        const t=j/rows,t1=(j+1)/rows
        f.face(p(u,t,h),p(v,t,g),p(v,t1,g),p(u,t1,h),M.cloth,c,.97+.03*g)
      }
      if(lod===0)f.bar(p(u,1,h),p(v,1,g),.003,M.cloth,tint(c,.77),4)
    }
    if(lod<=1){
      const path=[0,.28,.54,.78,1].map(t=>p(a,t,0,-.008))
      line(f,path,.0048,M.metal,0x423e36,4,.003)
      f.bar([x,y-.32*R,z],path[2],.0039,M.metal,steel,4)
      if(lod===0)oval(f,...path.at(-1),.005,.007,.005,M.plain,ink,4)
    }
  }
  f.bar([x,y-.021,z],[x,y+.049,z],.013,M.plain,ink,6,.008,true)
  if(light)lamp(f,x,y-.11,z,.22)
}
function shoulderBag(f,p,lod){
  const c=p.bag,strap=tint(c,.68)
  const side=p.sling
  const n=lod===0?14:8
  const x=-side*.19
  // Leather or canvas shoulder satchel with a turned flap and buckle.
  const g=f.child(x,-.015,-.116,side*.96)
  rings(g,[[0,-.12,0,.088,.04,.58],[0,-.112,0,.157,.071,.9],
    [0,-.061,0,.17,.077,1],[0,.082,0,.168,.074,.98],
    [0,.118,0,.159,.066,.85],[0,.123,0,.097,.043,.77]],M.cloth,c,n,true)
  g.box(0,.066,-.065,.27,.098,.026,M.cloth,tint(c,1.16))
  if(lod<=1)g.box(0,.011,-.086,.036,.054,.011,M.metal,0xa7895a)
  line(f,[[x*.69,.079,-.215],[x*.49,.213,-.158],[.093*side,.403,-.113],
    [.128*side,.456,-.056],[.134*side,.457,.043],[.131*side,.392,.104],
    [.105*side,.33,.137],[-.042*side,.202,.154],[x*1.237,.083,.003]],.016,M.cloth,strap,5)
}
function backpack(f,p,lod){
  const c=p.bag,n=lod===0?16:9
  const strap=tint(c,.62)
  rings(f,[[0,.021,-.163,.074,.04,.63],[0,.051,-.166,.138,.081,.92],
    [0,.104,-.161,.161,.103],[0,.296,-.16,.167,.091],
    [0,.376,-.151,.146,.084],[0,.432,-.131,.108,.07],
    [0,.447,-.128,.061,.048],[0,.45,-.127,.006,.01,.83]],M.cloth,c,n,true)
  rings(f,[[0,.067,-.239,.083,.037,.62],[0,.093,-.239,.129,.061],
    [0,.195,-.229,.122,.059],[0,.229,-.222,.096,.051],
    [0,.232,-.215,.082,.027]],M.cloth,tint(c,.855),n)
  if(lod<=1){
    f.box(0,.313,-.254,.059,.031,.007,M.cloth,0xb69c73)
    line(f,[[-.096,.208,-.26],[0,.214,-.286],[.095,.207,-.26]],.0043,M.cloth,strap,4)
    line(f,[[-.043,.435,-.124],[-.038,.468,-.109],[.038,.468,-.109],[.043,.435,-.124]],.01,M.cloth,strap,5)
    f.box(.086,.197,-.27,.009,.035,.006,M.metal,0xa38463)
  }
  for(const sign of [-1,1]){
    line(f,[[.094*sign,.391,-.169],[.115*sign,.437,-.101],
      [.129*sign,.459,-.033],[.131*sign,.455,.041],[.129*sign,.386,.101],
      [.131*sign,.288,.112],[.147*sign,.207,.096],
      [.185*sign,.145,.025],[.173*sign,.116,-.054],[.127*sign,.104,-.13]],
      .023,M.cloth,strap,6,.014)
    if(lod===0){
      f.box(.137*sign,.239,.127,.034,.02,.012,M.plain,ink)
      line(f,[[.157*sign,.242,.123],[.193*sign,.102,.043]],.006,M.cloth,tint(c,.49),4)
    }
  }
}
function produce(f,p,lod,y,i){
  // Adjust the colour and shape of the load as market stock changes.
  const month=p.produce
  const leafy=i===1&&(month<4||month>8)
  const citrus=month<3||month>9
  const color=citrus?0xdb882d:month<6?0xaa4230:month<9?0x638142:0xb48a42
  if(lod>=2){
    oval(f,0,y,0,.18,.055,.18,M.cloth,leafy?0x77964c:color,8)
    return
  }
  const count=leafy?11:citrus?17:14
  for(let j=0;j<count;j++){
    const a=j*2.4,d=.152*Math.sqrt(j/count)
    const x=d*cos(a),z=d*sin(a)
    if(leafy){
      const g=f.child(x,y-.046,z,1.47-a)
      for(let k=-1;k<=1;k++){
        const end=.16+.044*sin(4.72*j+k)-.16*d
        g.bar([0,0,0],[k*.015,.081,.034],.011,M.plain,0xb7b676,4,.008)
        const c=tint(0x739145,.9+.211*cos(j*3+k))
        const leaf=(t,side)=>{
          const b=.008+.026*sin(PI*t)-.007*t
          return [k*.038*t+side*b,.044+t*end-.012*side*side*sin(PI*t),.022+.065*t]
        }
        const steps=lod===0?4:2
        for(let m=0;m<steps;m++)for(let side of [-1,1]){
          const u=m/steps,v=(m+1)/steps
          g.face(leaf(u,0),leaf(u,side),leaf(v,side),leaf(v,0),M.cloth,c,.71+.28*v)
        }
        if(lod===0)g.bar(leaf(0,0),leaf(.83,0),.003,M.plain,0x8ca659,3,.0007)
      }
    }else{
      const r=(citrus?.041:.047)*(.99+.052*sin(j*8.1))
      const h=y+.046-.43*d+.009*cos(j*4.4)
      oval(f,x,h,z,r,r*.94,r,M.plain,tint(color,.92+.14*cos(a*2)),lod===0?8:5)
      if(lod===0){
        f.bar([x,h+r*.88,z],[x+.005,h+r*1.07,z],.0031,M.plain,0x53572c,4)
        if(j%3===0)f.face([x,h+r,z],[x+.028,h+r*.93,z+.009],
          [x+.048,h+r*.71,z+.007],[x+.021,h+r*.85,z-.008],M.cloth,0x55743b)
      }
    }
  }
}
function basket(f,p,lod,i){
  const c=i?0xad8654:0xb68d53
  const n=lod===0?20:lod===1?12:8
  const h=-.471
  const plait=tint(c,.74)
  rings(f,[[0,h-.219,0,.01,.01,.51],[0,h-.216,0,.137,.138,.74],
    [0,h-.196,0,.151,.158,.88],[0,h-.048,0,.191,.193,1],
    [0,h-.011,0,.203,.202,.95],[0,h+.006,0,.196,.198,.97],
    [0,h+.0065,0,.185,.184,.75]],M.cloth,c,n)
  rings(f,[[0,h-.109,0,.003,.003,.22],[0,h-.101,0,.16,.162,.31],
    [0,h+.0065,0,.185,.184,.67]],M.cloth,plait,n)
  if(lod<=1){
    const strands=lod===0?22:9
    for(let j=0;j<strands;j++){
      const a=TAU*j/strands
      f.bar([.143*cos(a),h-.213,.15*sin(a)],[.205*cos(a),h,.203*sin(a)],.0035,M.wood,plait,4)
    }
    const weave=lod===0?13:4
    for(let j=0;j<weave;j++){
      const t=j/(weave-1),y=h-.205+t*.199,r=.153+.053*t
      rings(f,[[0,y,0,r,r,.84],[0,y+.005,0,r+.003,r+.003]],M.wood,j%3?c:plait,n)
    }
  }
  for(let j=0;j<4;j++){
    const a=(j+.5)*PI*.5
    line(f,[[0,.004,0],[.114*cos(a),h*.56,.114*sin(a)],[.204*cos(a),h,.204*sin(a)]],.0054,M.cloth,0x695840,4)
  }
  produce(f,p,lod,h,i)
}
function carryingPole(part,p,lod){
  part('pole',f=>{
    const color=0xae844c
    const pt=z=>[0,-.043*(z/.829)**2,z]
    // Bend the bamboo slightly under the two loads.
    const r=.021
    for(let i=-6;i<6;i++){
      const z=i*.153
      f.bar(pt(z),pt(z+.153),r,M.wood,tint(color,1-.007*i),lod===0?10:6,r-.0006,i===-6||i===5)
    }
    for(const z of [-.831,-.61,-.317,-.036,.265,.57,.831]){
      const tie=Math.abs(z)>.8
      f.bar(pt(z-.012),pt(z+.012),.0235,tie?M.cloth:M.wood,tie?0x69432d:0x906831,7)
    }
    if(lod<=1)f.bar(pt(-.129),pt(.099),.027,M.cloth,0x4c4438,8)
  })
  for(let i=0;i<2;i++)part('basket'+i,f=>basket(f,p,lod,i))
}
function luggage(part,p,lod){
  switch(p.gear){
    case 1:
      part('shopping',f=>{
        carryBag(f,0,-.153,0,p.bag,lod)
        if(lod<2&&(p.produce<4||p.produce>9)){
          for(let i=-1;i<=1;i++){
            const g=f.child(.024*i,-.156,.091,i*.52)
            g.bar([0,0,0],[0,.069,.045],.017,M.plain,0xd2c58a,5,.011)
            g.face([-.01,.037,.029],[.01,.037,.029],[.029,.126,.097],[-.024,.109,.084],M.cloth,0x6f8748)
          }
        }
      })
      break
    case 2:part('body',f=>backpack(f,p,lod));break
    case 3:
      part('umbrella',f=>{
        f.bar([0,-.094,0],[0,.942,0],.007,M.metal,steel,6)
        f.bar([0,-.113,0],[0,.017,0],.014,M.plain,ink,6,.013,true)
        f.bar([0,.721,0],[0,.786,0],.014,M.plain,ink,6)
        umbrella(f,0,.944,0,.552,p.bag,false,lod)
      })
      break
    case 4:carryingPole(part,p,lod);break
    case 5:part('body',f=>shoulderBag(f,p,lod));break
  }
}
export { umbrella, luggage }
