import {M, PI, TAU, sin, cos, rng, tint, unit} from '../../math.js'
import {slip,printUV} from './ink.js'

const wood=0x82543c,tile=0xddd5c1,dark=0x49362a
function vessel(f,rows,n){
  for(let i=1;i<rows.length;i++){
    const [y,r]=rows[i-1],[h,b,c,m=M.plain]=rows[i]
    for(let j=0;j<n;j++){
      const a=j*TAU/n,k=(j+1)*TAU/n
      const normal=t=>f.dir(unit([(h-y)*cos(t),r-b,(h-y)*sin(t)]))
      const uv=m===M.bottle?[j/n,y/.229,1/n,(h-y)/.229]:[j/n,y*1.6,1/n,(h-y)*1.6]
      f.w.emit(f.at(r*cos(a),y,r*sin(a)),f.at(r*cos(k),y,r*sin(k)),f.at(b*cos(k),h,b*sin(k)),f.at(b*cos(a),h,b*sin(a)),
        m,c,[.77,.79,.94,.91],uv,[normal(a),normal(k),normal(k),normal(a)])
    }
  }
}

function bowls(f,count){
  const white=0xe8e2cd
  for(let j=0;j<count;j++){
    const g=f.child(.004*sin(j*4),.024*j,0)
    const profile=j?[[.039,.0694]]:[[0,.038],[.013,.038,white],[.017,.046,white],[.04,.069,white]]
    profile.push([.055,.076,white],[.058,.077,0x235580],[.065,.078,white])
    if(j===count-1)profile.push([.065,.073,white],[.03,.057,0xd3ccb3],[.02,.039,0xc3bda7],[.021,0,0xc3bca8])
    else profile.push([.065,.071,white],[.059,.067,0xc0bba9])
    vessel(g,profile,12)
  }
}
function bottle(f){
  vessel(f,[[0,.03],[.012,.036,0x37200d,M.bottle],[.13,.035,0x4d2815,M.bottle],[.153,.031,0x623117,M.bottle],
    [.17,.014,0x764423,M.bottle],[.206,.013,0x764624,M.bottle],[.228,.016,0xa2371f],[.229,0,0xaa4324]],10)
  const [u,v,w,h]=printUV(f.w,'jar')
  const p=(i,y)=>[.0365*sin(i*.238),y,-.0365*cos(i*.238)]
  for(let i=-3;i<3;i++){
    f.face(p(i,.042),p(i+1,.042),p(i+1,.122),p(i,.122),M.sticker,0xffffff,.92,
      [u+(i+3)*w/6,v,w/6,h])
  }
}
function chopsticks(f,r){
  vessel(f,[[0,.043],[.015,.045,0x4c514c,M.metal],[.135,.048,0x9b998a,M.metal],
    [.14,.052,0xafaa94,M.metal],[.14,0,0x443329,M.plain]],9)
  for(let i=0;i<18;i++){
    const x=r(-.029,.026),z=r(-.022,.026)
    f.bar([x,.139,z],[x*r(1.2,2),r(.216,.284),z*r(1.1,2)],.0037,M.wood,tint(0xab7850,r(.78,1.16)),4,.0047,'end')
  }
}

function stool(f,col){
  const a=.169,h=.428
  f.box(0,h-.029,0,2*a,.058,2*a,M.plain,col,.87,0)
  f.box(0,h-.007,0,2*a+.01,.011,2*a+.01,M.plain,tint(col,1.15),.88,4)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const leg=(u,q,k)=>[s*(a-.018-.017*u)+q*(.022+.012*u),u*(h-.055),t*(a-.018-.017*u)+k*(.022+.012*u)]
      for(const k of [-1,1]){
        f.face(leg(0,-1,k),leg(0,1,k),leg(1,1,k),leg(1,-1,k),M.plain,col,[.51,.61,.84,.8])
        f.face(leg(0,k,-1),leg(0,k,1),leg(1,k,1),leg(1,k,-1),M.plain,col,[.48,.57,.85,.81])
      }
    }
    f.box(0,.121,s*.149,.287,.027,.015,M.plain,col,.73,8)
    f.box(0,.351,s*.138,.291,.049,.018,M.plain,col,.82,8)
    f.box(s*.145,.126,0,.018,.027,.281,M.plain,col,.76,8)
    f.floor(.042*s,h+.001,.001,.053,.009,M.plain,0x211e20)
  }
}
function table(f,w,d,r,rear=false){
  // One continuous grain-mapped top serves both the skirt and the crockery.
  f.box(0,.72775,0,w,.0625,d,M.wood,0x8e5036,.91,2)
  const a=w/2,b=d/2
  f.face([-a,.759,b],[-a,.759,-b],[a,.759,-b],[a,.759,b],
    M.wood,rear?0xad8056:0xb5754c,[.76,.96,.95,.85],[.11,.045,d*.68,w*.83])
  f.panel(0,.735,-d/2-.002,w-.006,.017,M.wood,0xb9926a,.84)
  for(const a of [-1,1]){
    const x=a*(w/2-.089)
    f.box(x,.647,0,.049,.112,d-.175,M.wood,wood,.73,6)
    f.box(x,.221,0,.047,.053,d-.166,M.wood,wood,.71,6)
    for(const b of [-1,1])f.box(x,.355,b*(d/2-.077),.059,.71,.057,M.wood,wood,[.44,.39,.75,.78],6)
    f.box(0,.648,a*(d/2-.074),w-.128,.093,.044,M.wood,dark,.68,6)
  }
  f.w.detail(2,()=>{
    if(rear){
      bowls(f.child(.19,.759,-.028),5)
      bowls(f.child(.039,.759,.117),3)
    }else{
      bowls(f.child(-w*.294,.759,.115),2)
      bottle(f.child(w*.298,.759,.121,-.101))
      chopsticks(f.child(w*.181,.759,.168),r)
      f.bar([-.482,.763,-.152],[-.257,.7615,-.17],.005,M.wood,0xac8257,5,.003,true)
      f.bar([-.48,.763,-.172],[-.258,.7615,-.179],.005,M.wood,0x835027,5,.003,true)
    }
    for(let i=0;i<21;i++){
      const x=r(-w*.41,w*.41),z=r(-d*.389,d*.39)
      f.floor(x,.7604,z,r(.008,.062),r(.002,.013),M.wood,i%5?0x876747:0xcbb078,.78)
    }
  })
}
function pot(f){
  vessel(f,[[0,.139],[.021,.188,0x473e34,M.metal],[.078,.192,0x615343,M.metal],
    [.229,.191,0x948572,M.metal],[.24,.201,0xb4aa98,M.metal],[.258,.199,0x6f6356,M.metal],
    [.276,.059,0xaaa697,M.metal],[.277,0,0x80735c,M.metal]],14)
  for(const s of [-1,1]){
    f.bar([s*.163,.171,0],[s*.232,.209,0],.013,M.metal,dark,5)
    f.bar([s*.225,.209,-.045],[s*.225,.209,.045],.014,M.wood,0x533628,6,.014,true)
    f.box(s*.029,.286,0,.012,.035,.017,M.metal,0x534c3d)
  }
  f.box(0,.307,0,.079,.019,.026,M.wood,0x42352b)
}
function pail(f){
  // The neighbouring food stall in the 2009–10 series has a pink pail
  // with a thick turned lip on top of a low blue plastic stool.
  const pink=0xd68370
  vessel(f,[[0,.126],[.014,.136,0xa45443],[.218,.162,pink],[.255,.165,0xd88a75],
    [.256,.177,pink],[.273,.177,0xdb8a74],[.275,.156,0xe49d80],[.244,.155,0x974c40],[.242,0,0x6e5040,M.glass]],13)
  const p=t=>[.174*cos(t),.234-.189*sin(t),-.161*sin(t)]
  for(let i=0;i<12;i++)f.bar(p(i*PI/12),p((i+1)*PI/12),.004,M.metal,0x8d7862,4)
  for(const side of [-1,1])f.box(side*.169,.235,0,.022,.046,.048,M.plain,pink,.83,1)
}
// The alley serving shelf shows a low pile of golden fried food. Model
// each split strand with its own twist so the silhouettes do not align.
function fritters(f,r){
  f.box(0,.011,0,.414,.022,.261,M.metal,0x735e4f,.84,4)
  for(const s of [-1,1]){
    f.box(0,.029,s*.128,.412,.035,.009,M.metal,0x8c7e6e,.98,4)
    f.box(s*.203,.029,0,.009,.035,.243,M.metal,0x8c7e6e,.91,4)
  }
  for(let j=0;j<9;j++){
    const x=(j%5-2)*.069+(j<5?0:.028),z=j<5?.053:-.035
    const tilt=r(-.045,.061),phase=r(0,TAU),rise=r(.106,.201)
    const g=f.child(x,.02,z,r(-.25,.32))
    for(const side of [-1,1]){
      const p=(t,k)=>{
        const a=k*TAU/5
        const width=.016+.006*sin(t*PI)+.003*cos(phase+3*a+6*t)
        const b=width*(t===1?.56:1)
        return [t*tilt+.021*cos(phase+t*4)*side+b*cos(a),rise*t+.007*sin(a+phase),
          t*.036+.016*sin(phase+t*4)*side+b*sin(a)]
      }
      for(let k=0;k<5;k++){
        for(let i=0;i<4;i++){
          const a=i*.25,b=(i+1)*.25
          g.face(p(a,k),p(a,k+1),p(b,k+1),p(b,k),M.detail,tint(0xeda542,r(.87,1.13)),
            [.68+.23*a,.68+.19*a,.69+.27*b,.71+.3*b])
        }
        const end=[tilt+.021*cos(phase+4)*side,rise+.006,.036+.016*sin(phase+4)*side]
        g.face(p(1,k),p(1,k+1),end,end,M.detail,0xe7a348)
      }
    }
  }
}
// A damp rag trapped under the rim and draped over the section of worn
// timber which projects a little way out of the opening.
function cloth(f){
  const p=(i,j)=>{
    const u=i/12,k=.012*sin(u*20)+.008*cos(29*u)
    const y=[-.003,.004,.003,-.074,-.192+k][j]
    const z=[.145,.08,-.003,-.016+.56*k,-.031+1.17*k][j]
    return [.173*u+.01*sin(j*.75),y+k*(j<3?.082:.214),z]
  }
  for(let i=0;i<12;i++){
    for(let j=0;j<4;j++)f.face(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),
      M.cloth,i===2||i===9?0x658389:0xc6bda7,[.73,.84,.85,.93],[i/12,1-(j+1)/4,1/12,.25])
  }
}

function bulb(f){
  f.bar([0,0,0],[0,-.619,0],.007,M.plain,0x332923,4)
  f.bar([0,-.613,0],[0,-.69,0],.023,M.plain,0xcecab2,7,.027,true)
  f.bar([0,-.687,0],[0,-.703,0],.026,M.metal,0x807864,7,.024,'end')
  vessel(f,[[-.7,.018],[-.728,.038,0xfff8dd,M.light],[-.762,.039,0xfff3d5,M.light],[-.776,.029,0xffecd0,M.light],[-.783,0,0xffebcb,M.light]],8)
  f.lamp(0,-.739,-.003,.5,.833,2.47)
}

// Shallow blocked recess, backed by two tile-clad returns. Both the
// serving shelf on the alley and the main entrance look into this room.
export function canteen(f,l,seed){
  const r=rng(seed^72193)
  const d=2.776,b=1.491,w=b-l,x=(b+l)/2
  const back=f.child(x,.081,d)
  const side=f.child(b,.081,0,-PI/2)
  for(const [g,m,u] of [[back,0,w],[side,d/2,d]]){
    g.panel(m,.662,0,u,1.324,M.tile,tile,[.4,.34,.67,.71])
    g.panel(m,2.057,0,u,1.466,M.peel,0xb2a992,[.68,.7,.49,.43])
    g.panel(m,1.329,-.006,u,.039,M.tile,0x657167,.68)
    g.panel(m,.083,-.008,u,.165,M.block,0x574c3c,.83)
  }
  f.floor(x,2.863,d*.5,w,d,M.peel,0xafa48e,.67)
  f.box(.413,.813,1.052,.061,1.478,1.58,M.tile,0xb7b09a,.64,6)
  f.box(1.018,.464,1.389,.907,.766,2.27,M.tile,0xa9a899,.61,6)
  f.box(1.011,.885,1.389,.935,.082,2.27,M.metal,0x847d70,.72,5)
  f.box(.469,2.167,1.273,.078,1.406,2.013,M.peel,0xb4ada3,.63,6)
  // Upright fridge, shelf, and the framed permit in the original recess.
  f.box(-.426,.879,d-.342,.648,1.551,.635,M.metal,0xa3a497,[.43,.42,.66,.67],4)
  f.box(-.426,.101,d-.34,.568,.042,.574,M.plain,0x4b4941,.63,6)
  f.panel(-.426,1.24,d-.6617,.644,.026,M.plain,0x504639)
  f.box(-.697,.995,d-.676,.03,.22,.038,M.metal,0x655c4f,.81,1)
  f.box(-1.129,1.946,d-.035,.482,.348,.073,M.wood,0x442f23,.8,1)
  f.panel(-1.129,1.946,d-.074,.43,.294,M.cloth,0xd8c29e,.75)
  f.w.detail(1,()=>{
    bulb(f.child(-1.031,2.863,.233))
    table(f.child(-.838,.081,.713,-.027),1.319,.631,r)
    stool(f.child(-1.755,.081,.603,-.209),0x425b8a)
    stool(f.child(-.842,.081,1.215,.163),0xbcb4a6)
    table(f.child(-1.539,.081,2.237,-.029),1.054,.61,r,true)
    stool(f.child(-1.399,.081,1.648,.016),0xa2957f)
    const wash=f.child(.056,.081,1.29,.049)
    stool(wash,0x6a7b94)
    pail(wash.child(0,.428,0))
    pot(f.child(.971,.926,.636))
    f.box(-.404,1.684,d-.219,.579,.061,.438,M.wood,0x776452,.81)
    f.box(-.558,1.729,d-.261,.198,.03,.207,M.wood,0x917047,.86)
    slip(f,'menu',.356,1.708,-.019,.245,.174)
  })
  f.w.detail(2,()=>{
    const sill=f.child(l,.8165,1.302,PI/2)
    pot(sill.child(.527,0,.124))
    bowls(sill.child(-.524,0,.047),5)
    bowls(sill.child(-.709,0,.131),3)
    bottle(sill.child(-.263,0,.162))
    bowls(f.child(.682,.849,.103),3)
    bottle(f.child(1.157,.849,.074))
    for(let i=0;i<5;i++){
      f.panel(-1.126,2.016-i*.034,d-.076,r(.189,.335),.006,M.plain,0x706450)
    }
    f.panel(-1.003,1.867,d-.076,.047,.041,M.plain,0x9d3c2d)
    fritters(sill.child(.011,0,.089),r)
    cloth(sill.child(-.47,.001,-.103))
    f.box(-.695,1.433,d-.676,.031,.182,.039,M.metal,0x604e37,.86,1)
    f.panel(-.218,1.576,d-.6625,.108,.028,M.plain,0x784b34)
    for(let i=0;i<12;i++)
      f.panel(-.432,.163+.012*i,d-.6617,.456,.005,M.plain,0x524e44,.78)
    // A pair of tins stored on the board above the unlit compressor.
    for(const dx of [-.36,-.214]){
      const g=f.child(dx,1.7145,d-.25)
      vessel(g,[[0,.048],[.123,.053,0x9d815f,M.metal],[.142,.055,0x856851],[.143,0,0x9f8160]],8)
    }
  })
}
