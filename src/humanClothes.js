import { M, abs, clamp, cos, max, min, mix, sin, sqrt, tint, PI } from './math.js'
import { line, oval, rings, surface } from './model.js'

const seg=lod=>[14,10,8,6][lod]
const sideOf=i=>2*i-1

// Follow a crease or some piping along an existing garment profile.
function section(rows,y){
  let j=1
  while(j<rows.length-1&&rows[j][1]<y)j++
  const a=rows[j-1],b=rows[j],k=clamp((y-a[1])/(b[1]-a[1]))
  return [mix(a[0],b[0],k),y,mix(a[2],b[2],k),mix(a[3],b[3],k),mix(a[4],b[4],k)]
}
function seam(f,rows,y0,y1,c,n){
  const band=[section(rows,y0),section(rows,y1)]
  for(const row of band){row[3]+=.0043;row[4]+=.0043}
  rings(f,band,M.cloth,c,n)
}

// Break up rigid circular highlights with alternating pleats. The most
// pronounced folds are at the knees, elbows, cuffs and tucked-in waist.
function fabric(f,rows,c,n,lod,kind,seed){
  if(lod>=2)return rings(f,rows,M.cloth,c,n)
  const creaseY=kind==='leg'?-.429:kind==='arm'?-.286:.092
  const tight=kind!=='body'
  const d=tight?.079:.12
  surface(f,rows.length,n,(i,a)=>{
    const [x,y,z,w,r,ao=1]=rows[i]
    const phi=seed*6.3
    const t=i/(rows.length-1)
    const strength=sin(t*PI)**.61
    const crease=max(0,1-abs(y-creaseY)/d)
    const tension=sin(a*3.01+phi+y*18)+.68*sin(a*4-3*y+phi)
    const flow=cos(a*6-2.1*y+phi)+.42*cos(a*8+6*y)
    const ripple=sin(a*1.94+y*94+phi)*(.45+.55*abs(sin(a)))
    const tuck=(.014*flow+.007*tension+.035*crease*ripple)*strength
    const pivot=tight?.007:.004
    return [x+w*cos(a)*(1+tuck),y+pivot*strength*(tension*.43+crease*flow*.57),
      z+r*sin(a)*(1+tuck),ao*(1+1.4*tuck)]
  },M.cloth,c)
}

function shoe(f,p,lod,side){
  const casual=p.style===0||p.style===1||p.motif===2
  const upper=casual?(p.style===1?0xa3937f:0x404853):p.style===4?0x5b3429:0x322e29
  const rubber=casual?0xb1a896:0x3d362d
  const n=[16,12,8,6][lod]
  const size=p.feminine?.935:1
  // The overshoe tapers towards the toes, with a raised instep and heel.
  const layers=[
    [.001,.001,.045,.118,.51],[.005,.002,.049,.121,.7],
    [.019,.002,.049,.121,1],[.027,.001,.048,.12,.91],
    [.033,.001,.048,.119,.91],[.048,-.002,.048,.117,1],
    [.061,-.012,.047,.104,1],[.078,-.026,.045,.088,1],
    [.099,-.037,.042,.073,.92],[.112,-.047,.041,.059,.81],
    [.117,-.047,.035,.046,.64],[.116,-.044,.018,.027,.45]
  ]
  function row([y,z,w,d,shade],a){
    const k=sin(a),u=cos(a)
    const length=Math.sign(k)*abs(k)**.86
    const rise=max(0,k)**4*.006
    return [size*(w*Math.sign(u)*abs(u)**.76*(1+k*.104)-.003*side*k*k),y+rise,(z+length*d)*size,shade]
  }
  if(lod<=1)surface(f,4,n,(i,a)=>row(layers[i],a),M.plain,rubber)
  const rows=lod===0?layers.slice(3):lod===1?[3,5,7,9,11].map(i=>layers[i]):[0,5,8,11].map(i=>layers[i])
  surface(f,rows.length,n,(i,a)=>row(rows[i],a),M.plain,upper)
  if(lod===0){
    oval(f,0,.0021,0,.045*size,.0019,.118*size,M.plain,tint(rubber,.42),10)
    const lace=casual?tint(rubber,1.07):tint(upper,1.72)
    for(let i=0;i<4;i++){
      const y=.069+.0098*i,z=(.083-.015*i)*size
      line(f,[[-.026,y-.009,z],[0,y,z+.002],[.026,y-.009,z]],.0021,M.cloth,lace,4)
    }
    line(f,[[side*.043,.026,-.052],[side*.047,.046,-.012],
      [side*.049,.043,.049],[side*.042,.027,.077]],.0022,M.cloth,tint(upper,1.17),4)
    if(casual)line(f,[[side*.044,.038,-.062],[side*.05,.055,-.024],[side*.047,.054,.041]],.0041,M.cloth,rubber,4)
  }
}

function legs(part,p,lod){
  const {feminine,build,pants,style,warm}=p
  const width=(feminine?1.015:1)*(.64+.36*build)
  const cut=feminine&&p.motif%2===1?.84:1
  const n=seg(lod)
  part('hip',f=>{
    rings(f,[[0,-.095,-.02,.07,.026,.46],[0,-.082,-.02,.144*width,.079,.62],
      [0,-.027,-.012,.161*width,.106*width,.95],[0,.035,-.006,.154*width,.103*width,1],
      [0,.098,0,.145*width,.097*width,.77],[0,.109,0,.137*width,.083*width,.54]],M.cloth,pants,n)
    if(lod<=1&&style===2){
      rings(f,[[0,.074,-.003,.165*width,.117*width],[0,.103,-.002,.159*width,.114*width]],M.plain,0x382b22,n)
      f.box(.003,.088,.114*width,.042,.03,.008,M.metal,0x867661)
    }
  })
  for(let i=0;i<2;i++){
    const sign=sideOf(i)
    part('thigh'+i,f=>{
      const hem=warm&&p.style===4?-.756:-.855
      const a=.089*width,b=.106*build
      const rows=[
        [hem-.006,.59*cut,.45*cut,.65],[hem,.68*cut,.56*cut,.96],
        [hem+.021,.685*cut,.564*cut,1],[hem+.046,.626*cut,.54*cut,.86],
        [hem+.072,.7*cut,.6*cut,.99],[-.665,.684*cut,.604*cut,.95],
        [-.594,.716*cut,.68*cut,1],[-.526,.687*cut,.635*cut,.97],
        [-.483,.689,.627,.88],[-.452,.737,.664,.99],
        [-.419,.724,.677,.93],[-.39,.768,.695,1],
        [-.342,.79,.734,.99],[-.264,.85,.833,.99],
        [-.178,.92,.936,1],[-.092,.965,1.025,.96],
        [-.031,.813,.876,.89],[.012,.704,.715,.76],[.045,.524,.566,.64]
      ].map(([y,r,d,ao])=>{
        const calf=clamp((y+.78)/.2)*clamp((-.426-y)/.153)
        return [.002*sign*calf,y,-.009*calf,a*r,b*d,ao]
      })
      const reduced=lod===0?rows:(lod===1?[0,1,4,6,8,10,11,13,15,17,18]:
        lod===2?[1,6,9,11,14,16,18]:[1,6,10,15,17]).map(k=>rows[k])
      fabric(f,reduced,pants,n,lod,'leg',p.variant+sign*.21)
      if(lod===0){
        seam(f,rows,hem+.015,hem+.019,tint(pants,.74),n)
        const edge=rows.slice(1,-2).map(([x,y,z,r])=>[x+sign*(r+.001),y,z])
        line(f,edge,.0018,M.cloth,tint(pants,.81),3)
        if(style===0||style===3){
          const pocket=rows.slice(-6,-2).map(([x,y,z,r,d],j)=>[x+sign*r*(.99-.043*j),y,z+d*(.14+.134*j)])
          line(f,pocket,.0035,M.cloth,tint(pants,.53),4)
        }
      }
      if(hem>-.8||lod<=1)rings(f,[[0,-.88,0,.034,.04,.64],[0,-.809,0,.042,.046,.87],
        [0,-.73,0,.046,.05,1]],M.cloth,hem>-.8?p.skin:0x48443f,8)
    },'shin'+i,-.379,-.489)
    part('shoe'+i,f=>shoe(f,p,lod,sign))
  }
}

function torso(part,p,lod){
  const {feminine,jacket,coat,style,build,shirt,skin,motif,age}=p
  const n=[20,14,10,8][lod]
  const mass=.56+.44*build
  const fill=coat?.018:jacket?.01:0
  const hip=(feminine?.187:.184)*mass+fill
  const waist=(feminine?.145:.155)*mass+fill+.009*age
  const chest=(feminine?.164:.182)*mass+fill
  const depth=(feminine?.116:.119)*mass+fill
  const tucked=!jacket&&style===2
  const hem=coat&&feminine?-.097:tucked?.067:style===5?-.049:-.012
  const puff=coat&&(style===0||style===1)
  const rows=[
    [0,hem-.009,-.012,hip*.73,depth*.73,.54],[0,hem,-.011,hip,depth*1.068,.9],
    [0,hem+.012,-.011,hip*1.012,depth*1.081,1],
    [0,max(.042,hem+.03),-.006,hip*.98,depth*1.02,.92],
    [0,max(.082,hem+.045),.001,waist+.011,depth,.98],
    [0,.133,.004,waist+.003,depth*.975,.94],[0,.161,.005,waist,depth*.969,1],
    [0,.218,.004,waist+.005,depth,1],
    [0,.265,.007,chest*.944,depth*1.023,.99],
    [0,.314,feminine?.011:0,chest,depth*(feminine?1.094:1.022),.98],
    [0,.358,.001,chest*1.008,depth,.99],[0,.391,-.004,chest*1.003,depth*.941,.96],
    [0,.42,-.006,chest,depth*.822,.95],[0,.442,-.005,chest*.86,depth*.689,.95],
    [0,.46,-.002,chest*.567,depth*.612,.86],
    [0,.467,.003,.071,.063,.72],[0,.472,.003,.047,.046,.56]
  ]
  if(puff){
    for(let j=8;j>0;j--){
      const y=.004+j*.043
      const row=section(rows,y)
      row[3]-=.004;row[4]-=.003;row[5]=.816
      const next=rows.findIndex(v=>v[1]>=y)
      const a=section(rows,y-.018),b=section(rows,y+.018)
      for(const r of [a,b]){r[3]+=.003;r[4]+=.003}
      rows.splice(next,0,a,row,b)
      rows.sort((a,b)=>a[1]-b[1])
    }
  }
  function front(x,y,offset=.002){
    const [cx,,z,a,b]=section(rows,y)
    return [x,y,z+b*sqrt(max(0,1-((x-cx)/a)**2))+offset]
  }
  part('body',f=>{
    const profile=lod===0?rows:lod===1?rows.filter((v,j)=>j<3||j%2===0||j>=rows.length-5):
      [hem-.009,hem,.074,.159,.31,.408,.448,.47].map(y=>section(rows,y))
    fabric(f,profile,shirt,n,lod,'body',p.variant)
    if(lod<=1){
      seam(f,rows,hem+.004,hem+.013,tint(shirt,.76),n)
      if(jacket||style===2||style===3){
        const strip=profile.filter(r=>r[1]>=hem&&r[1]<=.462).map(r=>front(0,r[1],.004))
        line(f,strip,jacket?.0067:.0043,M.cloth,tint(shirt,.7),4)
        if(jacket&&lod===0){
          const zip=strip.map(([x,y,z])=>[x+.003,y,z+.003])
          line(f,zip,.0018,M.plain,0x958b79,4)
          f.box(...front(.002,.375,.011),.008,.028,.004,M.metal,0x9e8b6d)
        }else if(!jacket){
          for(let i=0;i<6;i++)oval(f,...front(.003,.103+i*.061,.007),.005,.005,.002,M.plain,0xc1b8a4,5)
        }
      }
      if(!jacket&&motif===2){
        for(let j=0;j<6;j++){
          const y=.122+j*.044
          seam(f,rows,y,y+.01,tint(shirt,.62),n)
          if(lod===0)seam(f,rows,y+.014,y+.017,tint(shirt,1.13),n)
        }
      }
      if(lod===0){
        const yoke=[]
        for(let j=-6;j<=6;j++){
          const t=j/6,y=.343+.021*t*t
          const [, ,z,a,b]=section(rows,y)
          yoke.push([.88*a*t,y,z-b*sqrt(1-(.88*t)**2)-.003])
        }
        if(jacket||style===2||style===3)
          line(f,yoke,.0018,M.cloth,tint(shirt,.8),4)
      }
      for(const sign of [-1,1]){
        if(jacket){
          line(f,[front(sign*.134,.157,.001),front(sign*.091,.054,.005)],.0065,M.cloth,tint(shirt,.6),4)
          if(lod===0)line(f,[front(sign*.139,.159,.003),front(sign*.096,.054,.007)],.0032,M.cloth,tint(shirt,1.06),4)
        }
        if((style===2||style===3)&&(!jacket||p.gear===4)){
          const at=(t,k)=>front(sign*(.052+.073*t),.344-.074*k-.009*k*(1-abs(t*2-1)),.006)
          for(let ii=0;ii<3;ii++){
            const a=ii/3,b=(ii+1)/3
            f.face(at(a,0),at(b,0),at(b,1),at(a,1),M.cloth,tint(shirt,.942))
            f.bar(at(a,0),at(b,0),.0033,M.cloth,tint(shirt,.79),4)
            f.bar(at(a,1),at(b,1),.0017,M.cloth,tint(shirt,.823),3)
          }
          if(lod===0)oval(f,...front(sign*.087,.325,.009),.005,.005,.003,M.plain,0xb4a38c,6)
        }
      }
    }
  },'hip',.22,.012)
  part('body',f=>{
    const neck=feminine?.049:.058
    rings(f,[[0,.416,0,.072,.064,.59],[0,.458,.001,.064,.061,.86],
      [0,.49,.006,neck,.052,.93],[0,.532,.011,neck,.054,.8],
      [0,.561,.016,neck+.006,.059,.62],[0,.588,.018,.057,.057,.56]],M.plain,skin,seg(lod))
    if(coat&&p.motif!==0){
      const wool=p.trim
      rings(f,[[0,.407,-.001,.086,.076,.63],[0,.431,.005,.123,.103,.89],
        [.002,.456,.002,.109,.097,.96],[-.005,.478,.006,.099,.087,.83],
        [.003,.49,.006,.097,.083,1],[.006,.507,.004,.085,.078,.91],
        [0,.514,.006,.057,.06,.67]],M.cloth,wool,n,true)
      const s=p.sling??1
      rings(f,[[.068*s,.209,.131,.026,.007,.8],[.065*s,.218,.137,.038,.012,.98],
        [.068*s,.31,.143,.037,.018],[.071*s,.398,.099,.039,.021],
        [.036*s,.463,.086,.04,.027]],M.cloth,wool,seg(lod),true)
      if(lod===0)for(let i=-4;i<=4;i++){
        const x=.067*s+.0061*i
        f.bar([x,.215,.131],[x+.002*sin(i),.191+.004*cos(i),.133],.0022,M.cloth,wool,3)
      }
    }else{
      const high=jacket?.498:.476
      rings(f,[[0,.446,-.002,.092,.08,.7],[0,.461,.003,.082,.078,.96],
        [0,high,.006,.07,.066,1],[0,high+.001,.006,.054,.054,.64]],
        M.cloth,tint(shirt,.83),n)
      if(lod<2&&(style===2||style===3||p.motif===4)){
        for(const sign of [-1,1]){
          f.face([.065*sign,.485,.018],[.092*sign,.444,.047],
            [.059*sign,.399,.101],[.009*sign,.443,.086],M.cloth,tint(shirt,1.08))
        }
      }
    }
  })
  return tucked?null:{hem,rx:.158*mass+fill,rz:.107*mass+fill}
}

function hand(f,p,lod,i){
  const sign=sideOf(i)
  const {skin,gear}=p
  const handle=!i&&(gear===1||gear===3)
  const grip=handle||i&&(gear===2||gear===4)||gear===5&&p.sling===sign
  // The inside of each palm turns towards the thumb and the carried object.
  const a=-sign
  if(lod>=2){
    oval(f,0,grip?-.036:-.06,.006,.029,grip?.053:.079,.039,M.plain,skin,6)
    return
  }
  const rows=[[0,-.095,0,.014,.033,.83],[0,-.078,.001,.022,.042,.95],
    [0,-.053,.003,.025,.042,.99],[.002*a,-.025,.001,.026,.036,.96],
    [0,0,0,.025,.031,.92],[0,.016,0,.026,.03,.78]]
  if(grip)for(const row of rows){
    row[1]*=.72;row[2]+=.009
  }
  rings(f,rows,M.plain,skin,lod===0?10:7)
  if(lod===0){
    const lengths=[.057,.076,.081,.073]
    for(let j=0;j<4;j++){
      const z=(j-1.5)*.0183+.001
      const len=lengths[j]
      const b=grip?[[0,-.039,z+.01],[-.002*a,-.06,z+.014],
        [.023*a,-.074,z+.016],[.04*a,-.057,z+.014],[.032*a,-.04,z+.013]]:
        [[0,-.071,z],[.001*a,-.091,z],[.009*a,-.074-len*.6,z],
          [.017*a,-.074-len*.85,z-.001],[.026*a,-.074-len,z-.001]]
      line(f,b,.0103,M.plain,skin,6,.0074)
      oval(f,...b.at(-1),.007,.0074,.007,M.plain,skin,5)
    }
  }else{
    oval(f,.008*a,grip?-.059:-.109,.005,.021,grip?.028:.044,.036,M.plain,skin,6)
  }
  const thumb=grip?[[.013*a,-.007,.027],[.029*a,-.019,.04],
    [.041*a,-.033,.033],[.043*a,-.044,.018]]:
    [[.014*a,-.018,.02],[.026*a,-.044,.038],[.031*a,-.067,.044],[.036*a,-.086,.039]]
  line(f,thumb,.016,M.plain,skin,6,.01)
  if(lod===0)oval(f,...thumb.at(-1),.009,.01,.009,M.plain,skin,6)
}
function arms(part,p,lod){
  const {feminine,build,skin,jacket,coat,warm,shirt,style}=p
  const short=!jacket&&(warm||style===1||style===0)
  const rolled=!jacket&&!short&&p.motif%2===0
  const n=seg(lod)
  const r=(feminine?.05:.056)*(.67+.33*build)+(coat?.011:jacket?.006:0)
  const cuff=short?-.186:rolled?-.346:-.523
  for(let i=0;i<2;i++){
    part('upper'+i,f=>{
      if(!jacket){
        const outline=[
          [0,-.555,0,.024,.027,.76],[0,-.527,0,.027,.031,.95],
          [0,-.488,0,.03,.633*r,.99],[0,-.433,0,.037,.041,1],
          [0,-.37,0,.042,.047,1],[0,-.337,0,.043,.047,.95],
          [0,-.29,0,.039,.042,.93],[0,-.24,0,.044,.046,.97],
          [0,-.162,0,.048,.053,.91],[0,-.091,0,.047,.056,.73]
        ]
        rings(f,outline.filter((row,j)=>row[1]<cuff+.093&&(lod<=1||j%2===0||j===9)),M.plain,skin,n)
      }
      const fit=short?1.08:rolled?1:.79
      const rows=[
        [cuff-.003,fit*.76,.69],[cuff,fit,.9],[cuff+.014,fit,1],
        [cuff+.021,fit*.967,.91],[cuff+.027,fit*1.062,1],
        [-.459,.884,.98],[-.394,.911,.98],[-.341,.953,1],
        [-.315,.89,.84],[-.288,.958,.99],[-.266,.93,.91],
        [-.247,.97,.98],[-.213,1,1],[-.151,1.049,1],
        [-.087,1.132,.968],[-.029,1.14,.976],[0,1.061,1],
        [.021,.882,1],[.038,.646,.97],[.05,.39,.95],[.055,.05,.88]
      ].filter(([y],j)=>j<5||y>cuff+.034)
      const profile=rows.filter((_,j)=>lod===0||j===1||j===rows.length-1||j%(lod===1?2:3)===0)
        .map(([y,size,shade])=>[0,y,0,r*size,r*size*1.102,shade])
      fabric(f,profile,tint(shirt,.977),n,lod,'arm',p.variant+i*.26)
      if(lod<=1)seam(f,profile,cuff+.008,cuff+.015,tint(shirt,.75),n)
      if(lod===0&&style===0)seam(f,profile,-.119,-.098,tint(shirt,1.19),n)
    },'lower'+i,-.248,-.33)
    part('hand'+i,f=>hand(f,p,lod,i))
  }
}

export { legs, torso, arms }
