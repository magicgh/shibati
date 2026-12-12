import {M,rng,tint} from '../../math.js'
import {jot} from '../../handwriting.js'
import {ashlar} from './rock.js'

// The 2006 photograph shows white sheets with a fine dark-blue rule on
// the ashlar return. Only the format is legible. The notice text is new.
function notice(c,w,h){
  const r=rng(817968)
  const wash=c.createLinearGradient(0,0,w*.44,h)
  wash.addColorStop(0,'#d9d6b8')
  wash.addColorStop(.49,'#e7e0c5')
  wash.addColorStop(1,'#b2a988')
  c.fillStyle=wash;c.fillRect(0,0,w,h)
  c.strokeStyle='#406c77'
  c.lineWidth=3.8;c.strokeRect(6,6,w-12,h-12)
  c.lineWidth=1.1;c.strokeRect(12,12,w-24,h-24)
  jot(c,'文明乘凉',23,23,w-46,32,'#1c5060','paint',82911,.009,'paint')
  c.fillStyle='#4b6c73';c.fillRect(23,66,w-46,1.7)
  const lines=['一、爱护公物','二、请勿吸烟','三、请将垃圾入桶','四、请勿占用通道','五、保管好个人物品']
  for(const [i,text] of lines.entries()){
    jot(c,text,19,83+i*31,text.length*17.65,17,'#333c33','pen',1491+i*145,.0094,'pen')
  }
  for(let i=0;i<1779;i++){
    c.fillStyle=i%3?'rgba(56,44,36,.17)':'rgba(255,244,203,.27)'
    c.fillRect(r(0,w),r(0,h),r(.32,1.94),r(.51,2.11))
  }
  for(const x of [7,w-8]){
    for(const y of [8,h-8]){
      const bleed=c.createRadialGradient(x,y,1,x,y,18)
      bleed.addColorStop(0,'rgba(68,37,17,.85)');bleed.addColorStop(1,'rgba(122,79,54,0)')
      c.fillStyle=bleed;c.fillRect(x-18,y-18,36,36)
      for(let i=0;i<6;i++){
        c.fillStyle='rgba(122,70,37,.19)'
        c.fillRect(x+r(-2.8,3.2),y,r(.44,2.4),r(4,33))
      }
    }
  }
}
const card={key:'q6/rockGate/notice',widthPx:208,heightPx:279,label:'',kind:'vector',
  w:.533,h:.724,paint:notice,bg:0xcac5ab,fg:0x33525c}

function noticeBoard(f){
  const {w,h}=card
  let id=f.w.labels.indexOf(card)
  if(id<0)id=f.w.labels.push(card)-1
  f.box(0,0,0,w+.009,h+.011,.017,M.wood,0x6b5e45,.8)
  f.panel(0,0,-.01,w,h,M.sticker,0xffffff,[.79,.72,.92,.88],[id+.001,.001,.998,.998])
  f.w.detail(3,()=>{
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const x=(w/2-.019)*s,y=(h/2-.022)*t
        f.bar([x,y,.143],[x,y,-.014],.005,M.metal,0x705947,5)
        f.bar([x,y,-.012],[x,y,-.017],.009,M.metal,0x755236,6,.008,1,.86)
      }
    }
  })
}

export function retainingWall(f,width,offset,seed){
  const r=rng(seed^0x38c712)
  const a=offset+2.172,b=width/2-.003,w=b-a,x=(a+b)/2
  const g=f.child(0,0,-.099)
  g.box(x,-.475,.461,w,4.026,.716,M.block,0x897a62,[.55,.56,.84,.8])
  const rows=[-.066,.301,.609,.917,1.216,1.529]
  f.w.detail(1,()=>{
    for(let i=1;i<rows.length;i++){
      let pos=a
      while(pos<b-.01){
        let end=pos+(pos===a&&i%2?r(.38,.48):r(.54,.87))
        if(end>b-.29)end=b
        const base=tint(i===1?0x786f55:0x867b68,r(.86,1.14))
        ashlar(g,r,pos,end,rows[i-1],rows[i]-.001,base,u=>u)
        pos=end
      }
    }
  })
  g.box(x,1.553,.285,w,.086,.545,M.stone,0x847965,.93,1)
  const rail=.114,step=(w-.166)/8
  for(let i=0;i<=8;i++){
    const pos=a+.083+i*step
    const k=i===0||i===8?.127:r(.082,.103)
    const stone=tint(0x807460,r(.88,1.06)),ao=[.68,.72,.79,.83]
    g.panel(pos,1.807,rail-.0795,k,.451,M.concrete,stone,ao)
    f.w.detail(1,()=>{
      g.panel(pos,1.807,rail+.0795,k,.451,M.concrete,stone,ao)
      for(const side of [-1,1]){
        const x=pos+k*side*.5
        g.face([x,1.5815,rail-.0795],[x,1.5815,rail+.0795],[x,2.0325,rail+.0795],[x,2.0325,rail-.0795],M.concrete,stone,ao)
      }
    })
    f.w.detail(2,()=>{
      const y=r(1.905,1.956)
      g.box(pos,y,rail,k+.016,.06,.181,M.stone,0x7a705d,.8,1)
      g.box(pos,1.62,rail,k+.031,.064,.194,M.stone,0x78705c,.76,5)
    })
  }
  g.box(x,2.057,rail,w,.128,.214,M.concrete,0x988c76,.93)
  f.w.detail(1,()=>{
    // Two unequal lengths of coping, separated by a small broken joint.
    const split=a+.441*w
    for(const [l,h] of [[a,split-.008],[split,b]]){
      g.box((l+h)*.5,2.121,rail,h-l,.036,.243,M.stone,0x95866e,.89,5)
    }
    noticeBoard(f.child(a+.874,1.098,-.101,.017))
  })
}
