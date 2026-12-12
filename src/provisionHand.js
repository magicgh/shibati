import { jot } from './handwriting.js'

// Handwritten shelf slips and the shopkeeper's arithmetic share one pen.
// Punctuation is drawn alongside the word. The bundled pen outlines don't
// include operators, slashes or a decimal point.
const unit = ch => ch === '.' ? .28 : /[×=/0-9]/.test(ch) ? .58 : 1
const colour = c => typeof c === 'string' ? c : '#' + c.toString(16).padStart(6,'0')
export function biro(ctx, text, x, y, w, h, color, seed){
  const ink = colour(color)
  const words = text.split(/([×=./])/)
  const length = s => Array.from(s).reduce((a,ch)=>a+unit(ch),0)
  const scale = w / length(text)
  let u=x
  for(const str of words){
    if(!str)continue
    const advance=length(str)*scale
    if(str==='.' || str==='/' || str==='×' || str==='='){
      ctx.save()
      ctx.translate(u,y)
      ctx.scale(advance,h)
      ctx.fillStyle=ctx.strokeStyle=ink
      ctx.lineWidth=.057
      ctx.lineCap='round'
      ctx.beginPath()
      if(str==='.'){
        ctx.ellipse(.48,.778,.22,.05,.005,0,Math.PI*2)
        ctx.fill()
      }else{
        if(str==='/'){
          ctx.moveTo(.85,.08)
          ctx.quadraticCurveTo(.56,.45,.082,.935)
        }else if(str==='×'){
          ctx.moveTo(.11,.334);ctx.lineTo(.83,.707)
          ctx.moveTo(.771,.285);ctx.lineTo(.095,.764)
        }else{
          ctx.moveTo(.072,.448);ctx.lineTo(.82,.399)
          ctx.moveTo(.132,.613);ctx.lineTo(.905,.596)
        }
        ctx.stroke()
      }
      ctx.restore()
    }else jot(ctx,str,u,y,advance,h,ink,'pen',seed,.003)
    seed+=183
    u+=advance
  }
}

export function write(a,text,x,y,w,h,col){
  biro(a.ctx,text,x,y,w,h,col,Math.floor(a.rand(1,1e6)))
}

export function grocerNotes(art){
  const ink=0x14335a,red=0x95261c
  art('deposit','空瓶退5角',264,96,0xe1d9b0,red,a=>{
    const {curve,rect}=a
    for(let j=0;j<4;j++)rect(0,44*j+19,200,.9,0xaaa284)
    write(a,'空瓶退',11,31,105,118,ink)
    write(a,'5角',119,19,71,132,red)
    curve('M117 173Q145 160 189 164',red,3.1)
    curve('M115 175L167 166',red,1.2)
  })
  art('credit','谢绝赊账',272,89,0xe2cb8e,red,(a,t)=>{
    for(let j=0;j<6;j++)a.rect(j*34,0,.45,200,0xc3aa73)
    a.rect(0,15,200,3,0xb27542)
    a.rect(0,179,200,3,0xb27542)
    write(a,t,8,22,185,143,red)
  })
  art('iceMenu','冰糕价目',229,271,0xe9ddbb,ink,a=>{
    const {curve,rect}=a
    for(let j=0;j<5;j++)rect(4,13+43*j,192,1.1,0xbc8666)
    rect(15,4,1,186,0xc99e74);rect(119,4,1,186,0xc99e74)
    const rows=[['老冰棍','5角'],['绿豆','5角'],['奶油','1元'],['雪糕','1.5元']]
    for(let j=0;j<4;j++){
      const y=18+43*j
      write(a,rows[j][0],21,y,j?72:93,33,ink)
      write(a,rows[j][1],122,y-1,66,34,red)
    }
    curve('M7 190Q76 185 187 190',ink,1.5)
    curve('M15 192Q119 189 177 192',ink,1.12)
  })
  art('repairSlip','冰箱维修',197,119,0xdbc899,ink,a=>{
    const {text,rect,oval,curve}=a
    rect(4,7,192,186,0x376263);rect(6,10,188,180,0xe0cf9e)
    rect(8,13,184,51,0x346361)
    text('冰箱维修',101,37,135,38,0xf7e8c2)
    text('维修记录',37,87,52,19,0x3e5354)
    rect(66,114,119,1.5,0x6b6854)
    write(a,'换温控',69,67,92,47,ink)
    text('渝中区家电维修部',80,131,119,15,0x413e2c)
    text('检修人',42,165,42,17,0x413e2c)
    write(a,'李师傅',71,149,62,31,ink)
    oval(168,150,21,29,red);oval(168,150,19.5,26,0xd8bd87)
    text('合格',168,149,31,23,red)
    curve('M2 176L8 157L14 184L22 179L18 200L1 200Z',0x998564)
  })
  art('accounts','收款单',197,238,0xe4d4ac,ink,a=>{
    const {rect,curve}=a
    for(let j=0;j<6;j++)rect(0,j*32+13,200,.85,0x98957c)
    rect(14,0,1,200,0xb5876b)
    for(const [i,[name,value]] of [['汽水','3×1=3'],['糖','1×4=4'],['盐','2×1.4=2.8']].entries()){
      write(a,name,21,17+i*32,name.length*27,26,ink)
      write(a,value,i===2?57:78,16+i*32,i===2?134:101,27,ink)
    }
    curve('M22 116Q117 119 184 113',red,1.7)
    write(a,'合计',22,128,54,26,ink)
    write(a,'9.8元',97,122,86,33,red)
    curve('M110 163L175 161M119 166L169 165',red,1.6)
  })
  art('passbook','进销登记簿',173,219,0xd9c9a3,ink,a=>{
    const {rect,curve,rand,text}=a
    const brown=0x6b4634
    text('进销登记簿',100,14,99,12,brown)
    for(let i=0;i<=10;i++)rect(12,28+i*16,177,.8,0x927b53)
    for(const x of [12,82,111,147,189])rect(x,28,.82,160,0x9e5f4c)
    for(const [i,word] of ['品名','数量','单价','金额'].entries()){
      text(word,[47,96,128,168][i],35,19,8,brown)
    }
    const sales=[
      ['天友','3','2','6'],['豆奶','2','2.5','5'],
      ['白糖','1','4','4'],['井盐','2','1.4','2.8'],
      ['榨菜','2','1','2'],['汽水','3','1','3'],
      ['合计','','','22.8']
    ]
    for(const [row,values] of sales.entries()){
      const total=row===sales.length-1
      for(const [col,v] of values.entries()){
        if(!v)continue
        const w=col===0?39:Math.min(col===3?38:32,v.length*8+5)
        write(a,v,[43,96,129,167][col]-w/2+rand(-1,1),45+row*16+rand(-1,1),w,14,total?red:ink)
      }
    }
    curve('M144 156Q172 154 193 155M160 158L190 157',red,1.1)
    curve('M19 174Q29 170 37 172L39 173',ink,.95)
  })
}
