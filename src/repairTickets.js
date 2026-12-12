import { rng, sin, cos } from './math.js'
import { addCard, cardUV } from './inkAtlas.js'

// Paper slips, calibration markings and stamped brass share a single card.
// Hand-drawn in a 100-unit box. No system font needed for the small type.
const paths={
 调:'M10 7L23 18 M4 35L20 32L19 78L33 64 M41 11Q43 71 27 95 M42 12L89 8L89 91L77 86 M49 28L79 26 M64 18L64 43 M47 46L82 42 M51 55L51 78 M53 55L78 53L76 75 M53 76L76 72',
 频:'M13 18L13 39 M29 6L28 36 M29 23L44 20 M4 42L48 38 M15 49L5 65 M29 45L27 68L20 63 M44 53Q39 82 4 92 M52 13L95 10 M76 13L68 29 M54 29L54 71 M55 29L89 26L89 71 M72 38Q76 80 45 93 M77 78L94 91',
 立:'M43 6L54 17 M14 32L88 27 M26 43Q36 57 38 76 M74 37L57 85 M5 90L94 85',
 体:'M26 6L3 43 M18 24L16 93 M32 33L91 28 M62 6L60 94 M54 33L27 76 M68 32Q78 58 96 67 M43 73L79 69',
 条:'M39 4Q32 17 12 28 M35 14L76 11Q59 37 6 49 M30 23Q58 40 95 43 M15 63L86 57 M49 47L48 90L35 86 M34 69Q25 81 9 88 M65 68Q75 80 90 83',
 王:'M16 18L82 13 M49 17L47 84 M23 51Q47 45 77 45 M8 89L92 82',
 师:'M12 23L11 65 M30 6Q36 70 11 92 M41 16L94 11 M44 39L43 81 M46 40L88 36L87 79L79 75 M66 16L64 94',
 傅:'M28 5L6 40 M18 24L16 91 M32 19L93 15 M40 29L39 56 M41 30L87 26L86 55L79 50 M62 5L61 54 M77 6L84 11 M44 39L84 37 M41 49L84 46 M27 66L96 62 M74 55L73 93L61 88 M40 72L49 82',
 一:'M8 57Q51 50 94 48',
 台:'M46 5Q29 34 10 42L81 36 M65 19Q84 34 91 45 M22 58L21 93 M24 57L79 55L76 91 M23 89L76 86',
 押:'M5 32L36 27 M21 7L20 92L9 86 M6 65L35 48 M42 19L42 65 M44 20L91 16L89 63 M43 43L89 39 M44 62L88 59 M67 20L65 95',
 金:'M50 5Q34 30 4 43 M48 12Q67 31 96 37 M30 40L72 38 M13 56L86 53 M51 40L49 90 M24 65L33 78 M77 62L65 78 M8 91L91 86',
 五:'M14 16L85 12 M45 16L30 88 M20 48L74 44L70 86 M6 91Q49 85 95 85',
 元:'M24 16L76 12 M8 41L92 36 M38 41Q37 79 6 91 M61 40L60 82Q60 91 89 85L94 70',
 李:'M12 25L90 20 M49 6L48 46 M40 25Q26 42 5 50 M58 24Q73 39 96 42 M26 54L76 49L50 67L50 94L37 89 M8 74L92 69',
 无:'M15 16L84 12 M7 46L94 42 M46 16Q43 72 6 94 M55 47L55 82Q55 94 89 87L94 71',
 声:'M12 19L88 14 M51 5L50 32 M19 36L84 31 M23 47Q25 79 7 94 M25 48L81 43L78 69 M23 69L79 65 M51 46L50 66',
 已:'M18 14L78 9L77 48 M19 48L77 44 M17 35L16 83Q18 95 84 86L92 67',
 彩:'M48 7L7 16 M9 25L17 36 M25 21L31 33 M47 19L38 34 M4 48L53 43 M28 39L28 94 M25 50L5 78 M33 55L49 70 M84 6Q78 19 55 30 M91 33Q80 47 56 58 M95 60Q80 82 49 93',
 色:'M38 4L8 35 M33 12L70 10L52 34 M20 34L81 31L79 58 M20 60L80 56 M49 34L48 58 M18 35L19 85Q28 95 89 86L94 72',
 视:'M14 5L25 15 M4 27L37 23Q25 44 4 60 M21 43L20 94 M26 45L39 60 M47 14L46 65 M47 14L85 10L84 64 M66 24Q68 79 35 93 M70 56L70 87Q95 95 95 74',
 交:'M42 5L55 16 M8 27L92 21 M33 34L10 55 M66 32L90 49 M30 48Q47 79 94 89 M73 46Q57 82 6 95',
 流:'M10 9L24 19 M5 36L18 46 M8 85L25 58 M54 5L64 15 M30 25L93 20 M55 25L35 50L82 46 M72 34L89 52 M44 57Q45 81 25 94 M60 57L59 88 M77 55L76 88Q92 96 95 78',
 伏:'M25 5L3 42 M17 24L17 93 M31 42L94 37 M60 6Q64 68 28 91 M62 41Q74 77 96 86 M75 12L87 24',
 功:'M6 24L41 20 M23 23L22 68 M3 76L42 62 M42 39L89 33Q91 67 80 89L67 81 M62 6Q65 70 32 93',
 率:'M43 4L54 12 M10 21L91 16 M14 29L26 37 M26 44L10 56 M52 20L35 39L53 36 M64 27L34 56L61 51 M56 43L68 57 M87 27L73 38 M73 45L90 55 M6 72L94 67 M50 57L50 95',
 瓦:'M9 15L92 10 M36 14L19 90L48 81 M33 40L68 37L71 82Q94 99 95 71 M41 54L56 68',
 接:'M4 31L34 27 M19 5L18 92L7 86 M4 62L33 48 M56 4L66 13 M40 23L89 18 M47 31L52 41 M79 27L71 42 M34 47L96 42 M34 64L96 60 M61 47L46 73L90 92 M81 63Q69 87 35 96',
 线:'M26 7L7 35L27 31 M35 23L6 60L33 55 M7 84L36 74 M40 34L86 24 M36 54L94 42 M55 5Q60 82 89 90L95 72 M76 8L85 15 M84 55Q66 79 36 91',
 盒:'M50 4L6 34 M49 8L94 29 M32 29L69 25 M26 38L27 59 M28 39L75 35L74 56 M28 57L74 54 M18 69L19 89 M19 69L84 65L83 86 M40 69L40 88 M61 68L61 87 M5 92L95 88',
 中:'M14 27L14 68 M16 28L86 23L85 64 M16 64L85 61 M50 6L49 94',
 波:'M8 8L20 19 M5 34L18 43 M7 87L24 56 M37 27Q39 76 22 93 M39 27L92 22L86 34 M62 5L61 46 M40 49L85 45Q70 81 37 94 M45 50Q57 77 96 87',
 录:'M23 13L77 9L76 43 M27 29L74 25 M9 46L92 41 M49 46L49 93L35 87 M17 54L31 66 M8 85L42 65 M82 51L64 65 M52 56Q67 76 94 83',
 山:'M13 28L13 84L85 79 M48 6L48 82 M86 23L85 89',
 城:'M5 36L33 32 M19 9L18 68 M4 78L32 62 M41 26Q42 78 27 93 M42 27L94 21 M41 50L57 48L54 75L45 71 M66 6Q68 75 89 92L95 74 M78 8L86 15 M90 41L51 93',
 0:'M51 9Q23 5 21 50Q17 94 48 92Q80 93 79 45Q78 8 51 9',
 1:'M28 32L54 9L50 90 M27 91L73 90',
 2:'M18 28Q43 -3 66 12Q88 27 64 50L18 89L80 87',
 3:'M17 20Q79 -7 71 22Q71 40 43 47Q86 42 76 72Q64 99 16 82',
 4:'M66 92L65 7L13 67L87 63',
 5:'M79 10L27 12L22 47Q77 29 77 63Q72 103 17 82',
 6:'M74 12Q24 -2 19 59Q18 91 50 91Q82 90 79 61Q76 29 21 54',
 7:'M12 15L84 9L36 93',
 8:'M49 48Q4 19 39 9Q78 2 76 28Q70 44 49 48Q9 56 21 78Q35 99 69 86Q98 67 49 48',
 9:'M26 87Q76 107 81 41Q79 2 45 9Q12 17 22 44Q32 67 77 44'
}

const tiles={
 receipt:[3,3,187,221],spec:[196,3,187,113],tag:[390,3,118,106],
 meter:[196,122,161,101],junction:[363,122,145,89],band:[4,232,504,41],
 badge:[4,280,130,34],tape:[142,280,220,34],stamp:[370,280,138,34]
}
const key='radio-stand-slips',widthPx=512,heightPx=320

export function makeTickets(brush,letters){
  const paint=c=>{
    const r=rng(2093)
    const ink='#342c21',red='#92351b',blue='#1a3655'
    function pen(text,x,y,size,color=ink,hand=false,step=size){
      for(const ch of text){
        c.save()
        c.translate(x,y+(hand?r(-2,2):0))
        if(hand){c.rotate(r(-.062,.057));c.transform(1,0,r(-.175,-.061),1,0,0)}
        c.scale(size/100,size/100)
        c.strokeStyle=c.fillStyle=color
        c.lineCap='round'
        c.lineJoin='round'
        for(const line of (paths[ch]||letters[ch]).slice(1).split('M')){
          if(hand)brush(c,'M'+line,r,r(6.8,10))
          else{c.lineWidth=size<16?9:6.8;c.stroke(new Path2D('M'+line))}
        }
        c.restore()
        x+=step
      }
    }
    function ticket(name,base,draw){
      const [x,y,w,h]=tiles[name]
      c.save()
      c.translate(x,y)
      c.fillStyle=base
      c.fillRect(-2,-2,w+4,h+4)
      const wash=c.createLinearGradient(0,0,w*.18,h)
      wash.addColorStop(0,'#562c1b4b')
      wash.addColorStop(.24,'#ffedbf21')
      wash.addColorStop(1,'#843e191e')
      c.fillStyle=wash
      c.fillRect(0,0,w,h)
      draw(w,h)
      const patina=rng(7717+x*738+y)
      if(name==='receipt'||name==='tag'){
        // Dry-ring tide mark at the corner, faint ink transferred by folding.
        c.save()
        c.beginPath();c.rect(0,0,w,h);c.clip()
        const wash=c.createRadialGradient(8,h-7,0,8,h-7,42)
        wash.addColorStop(0,'#87432226')
        wash.addColorStop(.82,'#87432210')
        wash.addColorStop(.86,'#a35f222f')
        wash.addColorStop(.92,'#a05d2618')
        wash.addColorStop(1,'#bb8c6d00')
        c.fillStyle=wash
        c.fillRect(0,h-50,52,50)
        for(let i=0;i<15;i++){
          c.fillStyle='#133b6417'
          c.fillRect(patina(23,56),h-patina(30,49),patina(1,7),patina(1,3))
        }
        c.restore()
      }else if(name==='band'||name==='meter'){
        c.fillStyle='#fef3cd30'
        c.fill(new Path2D('M0 0H72L31 41H0ZM82 0H95L55 40H42Z'))
      }else{
        for(let i=0;i<56;i++){
          const x=patina(0,w-1),y=i%2?patina(0,5):h-patina(0,6)
          c.fillStyle=i%3?'#77411e40':'#efdbb941'
          c.fillRect(x,y,patina(1,5),patina(.4,2))
        }
      }
      for(let i=0;i<w*h*.018;i++){
        c.fillStyle=i%5?'#67321725':'#ffedbc79'
        c.fillRect(r(0,w),r(0,h),r(.2,2.4),r(.3,1.4))
      }
      c.restore()
    }
    ticket('receipt','#e5d4ab',(w,h)=>{
      c.fillStyle='#b769445e'
      for(let i=0;i<5;i++)c.fillRect(9,52+i*36,w-18,1)
      c.fillRect(20,0,1,h)
      c.fillRect(0,126,w,1)
      c.fillStyle='#fff3c85f'
      c.fillRect(0,125,w,1)
      pen('收条',58,13,35,red,true,43)
      pen('王师傅',32,56,29,blue,true,35)
      pen('收音机一台',26,92,28,blue,true,30)
      pen('押金五元',29,131,29,blue,true,32)
      c.save()
      c.translate(116,173)
      c.rotate(-.15)
      c.strokeStyle='#91361fbc'
      c.lineWidth=2.5
      c.strokeRect(0,0,51,30)
      pen('已收',3,4,22,red)
      c.restore()
      c.fillStyle='#86512044'
      for(let j=0;j<9;j++)c.fillRect(0,5+j*25,r(3,10),r(4,9))
    })
    ticket('tag','#e5c990',()=>{
      pen('李家',30,5,27,blue,true)
      pen('无声',20,33,33,blue,true)
      pen('已修',39,70,27,red,true)
      c.fillStyle='#a345347d'
      c.fillRect(8,67,99,1)
    })
    ticket('spec','#bdbba6',()=>{
      c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(4,4,179,105)
      c.fillStyle=ink;c.fillRect(4,33,179,2)
      pen('彩色电视机',32,8,21,ink,false,25)
      pen('交流220伏',16,40,22,ink,false,26)
      pen('功率65瓦',19,73,22,ink,false,30)
    })
    ticket('junction','#cdc4a3',()=>{
      c.strokeStyle=red;c.lineWidth=2;c.strokeRect(4,4,137,81)
      pen('接线盒',25,10,29,red,false,33)
      pen('交流220伏',9,51,20)
    })
    ticket('meter','#ede1bc',()=>{
      for(let j=0;j<3;j++){
        const radius=77-j*12
        c.strokeStyle=j===1?red:ink;c.lineWidth=1
        c.beginPath();c.arc(80,90,radius,-2.344,-.797);c.stroke()
        for(let k=0;k<=40;k++){
          const a=-2.344+k*.03867
          const b=k%5?radius-4:radius-8
          c.beginPath();c.moveTo(80+radius*cos(a),90+radius*sin(a))
          c.lineTo(80+b*cos(a),90+b*sin(a));c.stroke()
        }
      }
      pen('0',10,24,12)
      pen('5',74,1,12)
      pen('10',130,25,12)
      pen('交流',19,60,14,red)
      pen('伏',106,60,14)
      c.fillStyle=ink;c.fillRect(69,89,23,5)
    })
    ticket('band','#d5cca8',()=>{
      pen('中波',5,3,14,ink)
      pen('调频',5,23,14,red)
      const values=['530','600','700','900','1200','1600']
      for(let i=0;i<6;i++){
        pen(values[i],49+78*i,1,13,ink,false,11)
        pen(String(88+4*i),54+78*i,26,13,red,false,11)
      }
      for(let i=0;i<=100;i++){
        c.fillStyle=i%2?ink:red;c.fillRect(43+i*4.44,15,1,i%5?5:10)
      }
      c.fillStyle=red;c.fillRect(161,1,3,39)
    })
    ticket('badge','#b9985c',()=>pen('山城',26,2,30,ink,false,47))
    ticket('tape','#342d23',()=>pen('立体声录音',27,3,27,'#e3c995',false,35))
    ticket('stamp','#e2ca91',()=>pen('收音机',20,4,25,blue,true,34))
  }
  addCard(key,widthPx,heightPx,paint)
  const card={key,label:'修理收条',kind:'repair',w:.512,h:.32,bg:0xe7d8b8,fg:0x363029,widthPx,heightPx,paint}
  return function uv(world,name){
    const [x,y,w,h]=tiles[name]
    const b=heightPx-y-h
    if(!world.printed){
      let i=world.labels.indexOf(card)
      if(i<0)i=world.labels.push(card)-1
      return [i+(x+.5)/widthPx,(b+.5)/heightPx,(w-1)/widthPx,(h-1)/heightPx]
    }
    // cardUV already insets both ends to texel centres. Reuse exactly the
    // same pixels when a neighbourhood is assembled after the main atlas.
    const frame=cardUV(world.printed,key)
    if(!frame)return null
    const [u,v,s,t]=frame,du=s/(widthPx-1),dv=t/(heightPx-1)
    return [u+x*du,v+b*dv,(w-1)*du,(h-1)*dv]
  }
}
