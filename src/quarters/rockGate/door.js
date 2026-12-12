import {M,PI,abs,cos,floor,max,min,mix,rng,sin,smooth,tint} from '../../math.js'

// The lower sheets took the splash from the paving. Paint breaks first at
// the folded edge and the two welds, then beneath individual spots of rust.
function enamel(ctx,W,H){
  const r=rng(530129)
  const field=(w,h)=>{
    const line=w+2,s=new Float32Array(line*(h+2))
    for(let i=0;i<s.length;i++)s[i]=r(-1,1)
    return (u,v)=>{
      const x=u*w,y=v*h,i=floor(x)+line*floor(y)
      const a=smooth(0,1,x-floor(x)),b=smooth(0,1,y-floor(y))
      return mix(mix(s[i],s[i+1],a),mix(s[i+line],s[i+line+1],a),b)
    }
  }
  const low=field(9,4),drip=field(148,5),scab=field(89,38),salt=field(335,154)
  const image=ctx.createImageData(W,H),data=image.data
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x/W,v=y/H,a=low(u,v),b=drip(u,v),c=scab(u,v),d=salt(u,v),grit=r(-1,1)
    const edge=min(v,1-v,abs(u-.5)*2,u*2,(1-u)*2)
    const fold=min(abs(u-.248),abs(u-.744))
    const wet=smooth(.68,1,v),rim=1-smooth(.007,.073,edge)
    const loss=.32*a+.34*c+.23*d+.14*grit+.072*b+.32*wet+.45*rim+.15*(1-smooth(.002,.015,fold))
    const rust=smooth(.384,.502,loss),iron=smooth(.61,.891,loss)
    const old=1-smooth(.055,.118,abs(loss-.42))
    const hand=1-smooth(.001,.022,((abs(u-.5)-.043)*2.45)**2+(v-.246)**2)
    const dirt=1-smooth(.068,.138,edge+.017*d)
    const light=21*a+11*b+9*c+13*d+14*grit-12*rim-11*wet+17*old+
      hand*(14+7*b)-dirt*(11+3*c)
    data[i++]=mix(94,160-67*iron,rust)+light
    data[i++]=mix(113,89-36*iron,rust)+light
    data[i++]=mix(108,53-23*iron,rust)+light
    data[i++]=255
  }
  ctx.putImageData(image,0,0)
  for(let i=0;i<145;i++){
    const x=r(0,W),y=r()<.56?r(0,10):r(0,H),len=r(7,135)
    const wet=ctx.createLinearGradient(0,y,0,y+len)
    wet.addColorStop(0,'rgba(98,47,23,.58)')
    wet.addColorStop(1,'rgba(86,47,24,0)')
    ctx.fillStyle=wet
    ctx.fillRect(x,y,r(.31,2.8),len)
  }
  // Hand-polished paint beside the handles and rust weeping from each foot.
  for(const side of [-1,1]){
    const x=W*(.5+side*.043)
    for(const v of [.188,.295]){
      const stain=ctx.createRadialGradient(x,v*H,2,x,v*H,22)
      stain.addColorStop(0,'rgba(20,17,11,.73)')
      stain.addColorStop(1,'rgba(33,23,16,0)')
      ctx.fillStyle=stain
      ctx.fillRect(x-22,v*H-22,44,44)
      for(let i=0;i<8;i++){
        ctx.fillStyle='rgba(90,46,24,.15)'
        ctx.fillRect(x+r(-5,5),v*H+2,r(.43,2.22),r(6,42))
      }
    }
  }
  for(let i=0;i<155;i++){
    const x=r(0,W),y=r(.28,1)*H
    ctx.beginPath();ctx.moveTo(x,y)
    ctx.lineTo(x+r(-4,17),y+r(-5,4))
    ctx.lineWidth=r(.26,1.3)
    ctx.strokeStyle=r()<.6?'rgba(178,151,113,.51)':'rgba(43,35,30,.48)'
    ctx.stroke()
  }
}
const sheet={
  key:'q6/rockGate/enamel',widthPx:664,heightPx:306,label:'',kind:'vector',
  w:2.51,h:1.066,paint:enamel,bg:0x526360,fg:0x72675a
}

const frame=0x545953,metal=0x626c63,iron=0x644937

function brass(f){
  // Soft corners and two burnished edges on a brass-bodied padlock.
  const loop=(w,h,depth,radius)=>{
    const points=[]
    for(let j=0;j<4;j++)for(let i=0;i<=2;i++){
      const a=PI*.5*(j+i*.5)
      const x=(j===0||j===3?1:-1)*(w-radius)
      const y=(j<2?1:-1)*(h-radius)
      points.push([x+radius*cos(a),y+radius*sin(a),depth])
    }
    return points
  }
  const rings=[loop(.029,.026,-.016,.005),loop(.034,.031,-.012,.009),
    loop(.034,.031,.012,.009),loop(.03,.027,.016,.006)]
  for(let i=0;i<12;i++){
    const k=(i+1)%12
    for(let j=1;j<=3;j++){
      const l=rings[j-1],h=rings[j]
      f.face(l[i],l[k],h[k],h[i],M.metal,j===2?0xa4884c:0xc2a267,j===2?.79:1)
    }
    if(!(i%2))for(const j of [0,3]){
      const p=rings[j]
      f.face([0,0,p[0][2]],p[i],p[k],p[(k+1)%12],M.metal,0xb09251,.92)
    }
  }
  f.bar([0,-.029,0],[0,-.034,0],.009,M.metal,0x6e5738,8,.009,1)
  f.floor(0,-.0344,0,.0025,.013,M.plain,0x30241b)
  f.bar([0,.001,-.015],[0,.001,-.0177],.014,M.metal,0x886c40,12,.014,1,.88)
  f.bar([0,.001,-.0173],[0,.001,-.0181],.0115,M.metal,0xb39b61,10,.0114,1,.89)
  for(const x of [-.022,.022])f.bar([x,.014,-.015],[x,.014,-.018],.0024,M.metal,0x91794f,6,.0023,1)
  for(let i=0;i<3;i++)f.panel(0,-.004+i*.004,-.0185,.013-i*.003,.0014,M.metal,0x736341,.85)
}

function grip(g,x){
  // Bent rather than welded corners on each pull.
  const p=[[x,.811,.015],[x,.81,-.054],[x,.814,-.067],[x,.824,-.073],
    [x,.91,-.073],[x,.919,-.067],[x,.922,-.054],[x,.922,.015]]
  for(let i=1;i<p.length;i++)g.bar(p[i-1],p[i],.0102,M.metal,i===4?0x968e74:0x80775f,7)
}

function catchPlate(f,r){
  const box=(x,y,z,w,h,d,c)=>f.box(x,y,z,w,h,d,M.metal,c,.86,1)
  // A fixed hasp over the meeting stiles, with the heel of the shackle
  // threaded through a protruding eye. There is no interactive mechanism.
  box(-.153,.003,.022,.077,.092,.046,0x514536)
  box(.021,.008,.021,.095,.088,.044,0x62513e)
  box(-.062,.002,-.009,.246,.054,.018,0x82573d)
  box(-.172,.001,-.021,.038,.074,.015,0x594836)
  box(.012,.004,-.026,.014,.038,.051,iron)
  for(const x of [-.172,-.122,.041])
    f.bar([x,.002,-.016],[x,.002,-.033],.0065,M.metal,0x87745c,6,.007,1,.9)
  const lock=f.child(.017,-.053,-.062,-.18)
  brass(lock)
  let a=[-.019,.031,0]
  for(let j=0;j<=10;j++){
    const t=PI*(1-j/10),p=[.019*cos(t),.056+.018*sin(t),.013]
    lock.bar(a,p,.0046,M.metal,0x96917a,5)
    a=p
  }
  lock.bar(a,[.019,.031,0],.0046,M.metal,0x97927d,5)
  for(let i=0;i<22;i++){
    const x=(i%2?1:-1)*r(.078,.132),y=r(-.102,-.056)
    f.face([x,y,.060],[x+.009,y-.004,.060],[x+.013,y+.007,.060],[x+.008,y+.009,.060],
      M.metal,tint(iron,r(.68,1.4)),.85)
  }
}

export function steel(f,rx,ry,spring,seed){
  const r=rng(seed^0x324104e),z=.378
  const g=f.child(0,0,z)
  let id=f.w.labels.indexOf(sheet)
  if(id<0)id=f.w.labels.push(sheet)-1
  const rim=(x,y,w,h,d=.056,c=frame)=>g.box(x,y,0,w,h,d,M.metal,c,.82,1)
  const foot=.083,kick=1.116
  // The black backing closes the view through the bars at all distances.
  f.panel(0,1.497,2.085,2*rx+.18,3.175,M.concrete,0x25241e,[.22,.19,.09,.08])
  for(const side of [-1,1]){
    const mid=side*rx/2
    g.panel(mid,(foot+kick)/2,.014,rx,kick-foot,M.sticker,0xffffff,
      [.54,.57,.87,.8],[id+(side<0?.001:.5),.002,.498,.996])
    rim(mid,kick,rx,.068)
    rim(mid,foot,rx,.053,.06,iron)
    rim(mid,spring-.037,rx,.068,.066)
    rim(side*.032,(spring+foot)/2,.058,spring-foot,.068)
    rim(side*(rx-.033),(spring+foot)/2,.068,spring-foot,.071)
  }
  const head=x=>spring+ry*Math.sqrt(max(0,1-(x/rx)**2))
  f.w.detail(1,()=>{
    for(let i=-9;i<=9;i++){
      const x=rx*i/10
      const u=head(x)
      const bottom=i===0?spring-.015:kick
      const w=i===0?.044:r(.024,.034)
      const c=tint(metal,r(.85,1.03))
      g.box(x,(u+bottom)/2,.011,w,u-bottom,.031,M.metal,c,[.77,.76,.54,.48],3)
    }
    for(let j=0;j<24;j++){
      const pos=t=>[rx*.989*cos(t*PI/24),spring+ry*.99*sin(t*PI/24),0]
      g.bar(pos(j),pos(j+1),.025,M.metal,frame,4)
    }
    for(const side of [-1,1]){
      rim(side*rx*.5,(kick+foot)*.5,.024,kick-foot-.036,.022,metal)
      // Folded seams on the face of each of the two sheets.
      g.panel(side*rx*.5+.011,(kick+foot)*.5,-.012,.004,kick-foot-.072,M.metal,iron,.74)
      for(const y of [.358,1.491]){
        const x=side*(rx-.106)
        g.box(x,y,-.042,.206,.073,.019,M.metal,iron,.82,1)
        g.bar([side*(rx-.018),y-.094,-.041],[side*(rx-.018),y+.094,-.041],
          .023,M.metal,0x805a42,7,.022,true,.89)
        f.w.detail(3,()=>{
          for(const u of [-.064,.027]){
            const p=x+side*u
            g.bar([p,y,-.05],[p,y,-.061],.011,M.metal,0x927054,7,.01,1,.84)
          }
          for(const d of [-.075,.057]){
            g.bar([side*(rx-.018),y+d,-.041],[side*(rx-.018),y+d+.017,-.041],
              .027,M.metal,frame,8,.027,false,.88)
          }
        })
      }
    }
  })
  f.w.detail(2,()=>{
    catchPlate(g.child(0,1.076,-.049),r)
    for(const side of [-1,1]){
      for(let i=0;i<8;i++){
        const u=side*(.091+i*.145)
        g.bar([u,1.12,-.023],[u,1.12,-.035],.008,M.metal,0x95755a,5,.007,1)
      }
      const eye=side*.109
      for(const y of [.811,.922]){
        g.box(eye,y,.007,.048,.051,.016,M.metal,0x665645,.86,1)
        for(const x of [-.017,.017])g.bar([eye+x,y,.003],[eye+x,y,-.005],.0045,M.metal,0x847261,5,.004,1)
      }
      grip(g,eye)
    }
    for(let i=0;i<47;i++){
      const x=r(-rx+.04,rx-.04),y=r()<.6?1.088:.06
      const l=r(.017,.087)
      g.face([x,y,-.031],[x+l,y+.004,-.031],[x+.71*l,y+.012,-.032],[x+.009,y+.009,-.032],
        M.metal,tint(iron,r(.75,1.32)),.86)
    }
  })
}
