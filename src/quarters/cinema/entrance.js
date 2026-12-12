import { M, PI, sin, cos, abs, mix, tint, cross, sub, unit } from '../../math.js'

const oak=0x604631,iron=0x55483b

// Fold amplitude falls from the gathered top to the grime-stiffened lower
// hem. The cloth panels overlap at the rod, but part slightly at boot height.
function drape(f,r){
  f.panel(0,1.195,.685,1.126,2.052,M.plain,0x191616,[.68,.62,.7,.55])
  f.bar([-.619,2.179,.354],[.619,2.179,.354],.024,M.metal,iron,6,.024,true)
  for(const s of [-1,1]){
    f.box(s*.59,2.168,.369,.059,.091,.119,M.wood,oak,.73,1)
    const start=r(-1,1),lead=s<0
    const cloth=lead?0x56535a:0x40444b
    const point=(u,t)=>{
      const p=u*21.34+start+t*(.27+.86*sin(u*12))+t*t*.64
      const x=s*(.552*u-(lead?.062:.034)*(1-u)+.021*t*sin(7*u+start)+.088*t*t*(1-u))
      const v=.013*sin(44*u+start)+.011*sin(8*u)+.094*(1-u)**4
      const y=mix(2.156,.217+v,t)-.011*(1-t)*cos(12*PI*u)
      const z=.338+.068*s*(1-u)**2+(.041+.008*(1-t))*sin(p)+.010*cos(2*p+1.4)+.036*t*t*cos(10*u)-.041*t
      return [x,y,z]
    }
    const nm=(u,t)=>f.dir(unit(cross(sub(point(u+.001,t),point(u-.001,t)),
      sub(point(u,t+.001*s),point(u,t-.001*s)))))
    const levels=[0,.026,.157,.388,.582,.781,.927,.977,1]
    const n=23
    const shade=(u,t)=>.77+.226*cos(1.22+21.34*u+start+t*.86)+.09*sin(u*11+start)-.22*abs(t-.55)
    // Distant cloth keeps the doorway dark behind the physical folds.
    f.panel(s*.283,1.171,.537,.566,1.899,M.cloth,tint(cloth,.49),[.41,.54,.65,.6])
    f.w.detail(1,()=>{
      for(let j=0;j<levels.length-1;j++)for(let i=0;i<n;i++){
        const l=i/n,h=(i+1)/n,t=levels[j],b=levels[j+1]
        const q=[[l,b],[h,b],[h,t],[l,t]]
        const hem=j===0||j===levels.length-2||i===0
        f.w.emit(...q.map(([u,v])=>f.at(...point(u,v))),M.cloth,tint(cloth,hem?1.22:j===6?.86:1),
          q.map(([u,v])=>shade(u,v)),[l*.74,1.7*(1-b),.74/n,1.7*(b-t)],q.map(([u,v])=>nm(u,v)))
      }
      for(let j=0;j<6;j++){
        const u=(j+.5)/6,[x,y,z]=point(u,0)
        const loop=[[x,y-.041,z-.003],[x,2.171,.323],[x,2.207,.334],[x,2.203,.378],[x,2.145,.383],[x,y-.041,z+.004]]
        for(let i=1;i<loop.length;i++){
          const a=loop[i-1],b=loop[i],p=(q,dx)=>[q[0]+dx,q[1],q[2]]
          f.face(p(a,-.014),p(a,.014),p(b,.014),p(b,-.014),M.cloth,0x565351,.78)
        }
      }
      f.w.detail(3,()=>{
        // The short darn and the hem stitches must follow the triangles
        // already drawn. Sampling the analytic wave here would lift the
        // thread off the straight edge between adjacent cloth vertices.
        const edge=(i,t,q)=>{
          const a=point(i/n,t),b=point((i+1)/n,t)
          return a.map((p,k)=>mix(p,b[k],q)-(k===2?.0015:0))
        }
        for(let i=0;i<n;i++){
          for(const t of [.026,.977]){
            const l=edge(i,t,.12),u=edge(i,t,.78)
            f.face(l,u,[u[0],u[1]+.002,u[2]],[l[0],l[1]+.002,l[2]],M.cloth,0x736555,.78)
          }
        }
        if(lead){
          const t=levels[6],v=levels[5]
          for(let i=5;i<=8;i++){
            f.face(edge(i,t,0),edge(i,t,1),edge(i,v,1),edge(i,v,0),M.cloth,0x454754,
              [shade(i/n,t),shade((i+1)/n,t),shade((i+1)/n,v),shade(i/n,v)])
          }
          for(const j of [5,9])for(let k=0;k<15;k++){
            const a=point(j/n,t),b=point(j/n,v)
            const p=a.map((x,i)=>mix(x,b[i],(k+.47)/15))
            f.panel(p[0],p[1],p[2]-.003,.007,.002,M.cloth,0x796e62,.71)
          }
        }
        for(let j=0;j<52;j++){
          const u=r(.007,.98),i=Math.floor(n*u),q=point((i+1)/n,1)
          const p=point(i/n,1).map((v,j)=>mix(v,q[j],u*n-i))
          f.face(p,[p[0]+.003,p[1],p[2]-.001],
            [p[0]+.005,p[1]-r(.006,.016),p[2]-.002],[p[0]+.002,p[1]-.006,p[2]-.002],M.cloth,0x77654e)
        }
      })
    })
  }
}

// Crooked pushpins, pencil-thin creases and a lifted lower corner. All
// control points at the top edge refer to the plane of the backing board.
function paste(f,print,id,x,y,z,w,h,tilt,r){
  const p=(u,v)=>[x+(u-.5)*w-(v-.5)*h*tilt,y+(v-.5)*h+(u-.5)*w*tilt,
    z-.002-.016*(1-v)**5*(id==='ferry'?1-u:u)**4-.001*cos(15*u)*sin(PI*v)]
  const cols=[0,.071,.424,.472,.829,.947,1],rows=[0,.058,.498,.931,1]
  for(let i=1;i<cols.length;i++)for(let j=1;j<rows.length;j++){
    const l=cols[i-1],b=rows[j-1],a=cols[i],t=rows[j]
    f.face(p(l,b),p(a,b),p(a,t),p(l,t),M.sticker,0xffffff,
      [j===1?.65:.87,.87,i===3?.79:.96,.9],print(id,l,b,a-l,t-b))
  }
  f.w.detail(2,()=>{
    for(const u of [.07,.9]){
      const [a,b,d]=p(u,.939)
      const backing=z<-.05?-.055:.003
      f.bar([a,b,backing],[a,b,d-.004],.006,M.metal,0x645441,5,.006,1)
    }
    for(let i=0;i<6;i++){
      const u=r(.07,.86),d=r(.014,.053),[a,b,t]=p(u,.003)
      f.face([a,b,t-.002],[a+w*d,b,t-.001],[a+w*d,b+h*r(.006,.035),t-.003],
        [a+.003,b+h*.008,t-.003],M.cloth,0xb9a581)
    }
  })
}
function handbills(f,print,r){
  // Set the two posters on unpainted, uneven boards instead of a lit header.
  f.box(1.116,1.389,-.026,.914,1.483,.069,M.plank,0x77533c,.82,1)
  f.panel(1.123,1.37,-.063,.865,1.408,M.peel,0x854c37,.88)
  f.panel(1.27,.851,-.066,.554,.389,M.cloth,0x69302a,.82)
  f.panel(.946,1.812,-.066,.49,.555,M.cloth,0x495b66,.82)
  f.panel(1.371,1.697,-.065,.314,.522,M.cloth,0xb19a6b,.88)
  f.w.detail(1,()=>{
    paste(f,print,'ferry',.945,1.713,-.068,.499,.746,.036,r)
    paste(f,print,'chase',1.278,1.058,-.072,.498,.739,-.036,r)
    paste(f,print,'study',-2.095,1.601,-.002,.29,.494,-.023,r)
    paste(f,print,'list',1.372,1.736,-.068,.292,.454,-.027,r)
    paste(f,print,'drains',1.78,.81,-.002,.322,.235,.079,r)
    paste(f,print,'rent',-2.101,1.191,-.002,.257,.198,.091,r)
    f.w.detail(2,()=>{
      // A pasted sheet was ripped off across the grain. Only the dark
      // border, old glue and a few pin holes remain under the new bill.
      const rim=u=>[.724+.39*u,1.209+.054*cos(5*u)+.021*sin(59*u)+.022*sin(18*u),-.065]
      for(let i=0;i<16;i++){
        const a=rim(i/16),b=rim((i+1)/16)
        f.face(a,b,[b[0],1.456,-.065],[a[0],1.456,-.065],M.cloth,0xafa180,[.79,.74,.94,.87])
      }
      f.panel(.868,.781,-.0645,.241,.187,M.cloth,0x504338,.76)
      f.panel(.852,.784,-.0655,.198,.145,M.cloth,0x9e835d,.71)
      for(const y of [.754,.773,.792,.831]){
        const l=r(.758,.807),h=r(.875,.939)
        f.panel((l+h)*.5,y,-.0665,h-l,.005,M.cloth,0x745444,.8)
      }
      for(const x of [.691,1.549])for(const y of [.68,2.099]){
        f.bar([x,y,-.054],[x,y,-.069],.009,M.metal,0x755639,5,.009,1)
      }
      for(let i=0;i<38;i++){
        const x=r(.713,1.492),y=r(.704,2.082),h=r(.012,.066)
        const z=-.0669-(i%3)*.00035
        f.face([x,y,z],[x+.04,y+.004,z],[x+.03,y+h*.83,z],[x-.006,y+h,z],
          M.cloth,i%5===0?0x93493c:0xb8a37e,.86)
      }
    })
  })
}

function awning(f,r){
  // Sag between the round front rail and wall battens varies from one span
  // to the next. The cream cover has a broad old red binding on the right.
  const l=-2.253,h=.864,xs=[l,-.652,h]
  for(const x of xs){
    f.bar([x,2.23,-.019],[x,2.453,-.726],.015,M.metal,iron,5)
    f.bar([x,2.688,.014],[x,2.454,-.731],.017,M.metal,iron,5)
    f.box(x,2.232,-.014,.056,.112,.062,M.metal,iron,.92,1)
  }
  f.bar([l-.025,2.454,-.723],[h+.019,2.454,-.723],.024,M.metal,0x958169,7,.024,true)
  f.box((l+h)*.5,2.692,-.015,h-l+.021,.064,.064,M.wood,oak,.87)
  const n=16,rows=[0,.131,.557,.956,1]
  const p=(i,t)=>{
    const q=i/n,s=sin(PI*(q*2%1))
    return [mix(l,h,q),2.723-.261*t-.033*s*sin(PI*t)+.009*sin(47*q+2*t)*s+.002*cos(11*t),-.779*t]
  }
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
    const t=rows[j],u=rows[j-1],c=i===n-1?0x994432:t===1?0x9e8460:0xc2b391
    f.face(p(i,t),p(i+1,t),p(i+1,u),p(i,u),M.cloth,tint(c,r(.949,1.052)),[.99,.95,.84,.87],
      [i*.19,1-t,.19,t-u])
  }
  const tail=i=>{
    const [x,y,z]=p(i,1)
    return [x,y-.091-.018*sin(.99*i)-.009*cos(5*i),z+.011+.007*sin(2.1*i)]
  }
  for(let i=0;i<n;i++){
    f.face(tail(i),tail(i+1),p(i+1,1),p(i,1),M.cloth,i>14?0x9a4131:0xb89e73,[.75,.78,.91,.93])
  }
  f.w.detail(2,()=>{
    const hem=(i,d)=>{
      const a=tail(i),b=p(i,1)
      return [a[0],mix(a[1],b[1],d),mix(a[2],b[2],d)-.002]
    }
    for(let i=0;i<n;i++){
      f.face(hem(i,.025),hem(i+1,.025),hem(i+1,.12),hem(i,.12),M.cloth,i>14?0x7e3828:0xa1865e,.88)
      const left=hem(i,0),right=hem(i+1,0)
      for(let j=0;j<3;j++){
        const t=r(.05,.94),[x,y,z]=left.map((q,k)=>mix(q,right[k],t))
        const size=r(.002,.016)
        f.face([x,y,z-.001],[x+.005,y,z-.001],[x+.006,y-size,z-.003],[x+.001,y-.004,z-.001],
          M.cloth,0x8d764e,.83)
      }
    }
    for(let i of [0,3,7,11,15]){
      const [x,y,z]=p(i,1)
      f.bar([x,y-.059,z+.006],[x,y+.001,z-.005],.006,M.cloth,0x736142,4)
      f.bar([x,y+.001,z-.005],[x,y+.018,z+.065],.006,M.cloth,0x736142,4)
    }
  })
}

function slate(f,print,r){
  // A small hanging slate as in the Shibati street photograph: no moulded
  // surround, the chipped black face goes right to the red plywood edge.
  f.box(2.079,1.382,.006,.142,2.522,.189,M.wood,0x443126,.91,4)
  f.box(2.079,.147,.005,.168,.358,.234,M.stone,0x7d705b,.92)
  const b=f.child(1.832,0,-.423,-.196),h=1.151,w=.676,Y=1.323,T=Y+h/2
  const bracket=f.child(1.832,0,-.423,-.982)
  bracket.box(.082,2.056,0,.812,.083,.084,M.metal,iron,.86)
  bracket.box(.006,2.111,0,.754,.036,.151,M.metal,0x806d57,.89)
  b.box(0,Y,0,w,h,.031,M.wood,0x7b4230,.91)
  b.barrier(0,0,w,.042)
  for(let i=0;i<2;i++){
    const g=i?b.child(0,0,0,PI):b
    g.panel(0,Y,-.0175,w-.004,h-.006,M.sign,0xffffff,.96,print('chalk'))
    const s=i?1:-1
    b.bar([s*.103,T-.011,0],[0,2.038,0],.006,M.metal,0x9d814f,4)
    f.w.detail(2,()=>{
      for(let j=0;j<16;j++){
        const x=j%2?w*.5-.007:.006-w*.5,y=r(T-h+.038,T-.044)
        g.panel(x,y,-.019,.008,r(.006,.041),M.wood,j%3===0?0xa58e6b:0x8f4331)
      }
      for(const x of [-.304,.304])for(const y of [T-.028,T-h+.029]){
        g.bar([x,y,-.016],[x,y,-.021],.005,M.metal,0x897461,4,.005,1)
      }
    })
  }
  f.w.detail(1,()=>{
    bracket.bar([.456,1.874,0],[.241,2.046,0],.018,M.metal,iron,4)
    for(let j=0;j<3;j++){
      const x=-.017+.013*j
      bracket.bar([x,2.064,.045],[x,2.007,.034],.004,M.metal,0xbb985e,4)
      bracket.bar([x,2.007,.034],[x,2.011,-.043],.004,M.metal,0xbb985e,4)
      bracket.bar([x,2.011,-.043],[x,2.06,-.043],.004,M.metal,0xbb985e,4)
    }
  })
}

export function entrance(f,print,r){
  const left=-1.923,right=.609
  f.panel(-.657,1.213,.765,right-left,2.185,M.tile,0xbca985,[.58,.54,.77,.64])
  for(const x of [left,right]){
    const g=f.child(x,0,.382,x<0?-PI/2:PI/2)
    g.panel(0,1.216,-.006,.762,2.165,M.tile,0xcabe9e,[.65,.71,.78,.65])
    f.box(x,1.245,-.005,.076,2.252,.177,M.wood,oak,.82,1)
    f.box(x,.07,-.007,.098,.187,.201,M.stone,0x847464,.89,1)
  }
  f.box(-.657,2.299,-.009,2.623,.104,.177,M.wood,oak,.91,1)
  f.box(-.118,1.201,.707,1.161,2.154,.032,M.wood,oak,.84,1)
  for(const x of [-.717,.489])f.box(x,1.205,.405,.093,2.18,.608,M.wood,oak,.82,1)
  f.box(-.12,2.22,.42,1.156,.145,.651,M.wood,oak,.84,1)
  f.box(-.107,.078,.214,1.473,.196,.657,M.stone,0x817969,.88)
  f.w.detail(2,()=>{
    for(let j=0;j<22;j++){
      const x=r(-.739,.53),z=r(-.102,.172),a=r(.009,.064),d=r(.004,.027)
      f.face([x-a,.177,z],[x,.177,z-.003],[x+a,.177,z+d],[x-a*.44,.177,z+d*.78],
        M.stone,tint(0x897f6f,r(.75,1.21)),.88)
    }
    for(let j=0;j<29;j++){
      const x=r(-.771,.535),y=r(.135,.171),d=r(.003,.021)
      f.face([x,y,-.116],[x+.031,y-.003,-.116],[x+.036,.175,-.116],[x-d,.175,-.116],
        M.stone,tint(0x685f4b,r(.74,1.12)),.85)
    }
  })
  drape(f.child(-.119,0,0),r)
  handbills(f,print,r)
  awning(f,r)
  slate(f,print,r)
}
