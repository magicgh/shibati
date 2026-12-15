// Four brush-written characters cut into the silkscreen of the red-oil jar.
// Vary the pressure between the lifted tip, shoulders and hooks. At this size
// the gaps inside 卑 and 瓜 need a little extra room in the red ground.
const pi=[
 'M28 2Q44 1 44 8L22 20Q29 10 28 2',
 'M8 18Q22 17 20 28L19 58Q12 62 10 47Z',
 'M14 22Q34 17 50 12Q61 14 63 21Q57 25 53 54L45 52L48 22Q28 27 14 26Z',
 'M18 35Q49 24 49 34L21 39ZM17 51Q49 41 56 46L53 52L21 56Z',
 'M30 24L41 21Q40 64 0 73Q28 51 30 24',
 'M2 72Q31 67 54 61Q64 59 65 66Q29 69 10 78Z',
 'M35 60L44 56L43 95Q35 103 35 82Z',
 'M64 16L87 7Q101 8 99 16Q85 31 80 38Q101 51 97 67Q95 74 88 76L74 62Q91 69 87 57L74 40L85 18L69 23Z',
 'M63 14L73 18Q70 52 68 93Q64 100 60 87Z'
]
const xian=[
 'M18 11Q30 10 30 20L28 63H22Z',
 'M23 12L66 4Q80 1 82 10L74 62H65L68 14L26 19Z',
 'M27 30Q51 18 63 26Q62 32 27 35ZM28 45Q53 35 60 40L62 44L27 50Z',
 'M0 64Q59 53 88 52Q104 58 97 62Q46 60 12 72Z',
 'M40 63L53 64L27 86L67 80L72 85L22 96Q11 93 14 86Q25 81 40 63Z',
 'M57 69Q97 79 90 98Q83 103 76 91Z'
]
const dou=[
 'M5 15Q41 12 78 4Q94 3 93 12Q68 10 18 21Z',
 'M17 29Q32 27 32 46L33 61Q26 64 22 52Z',
 'M23 31Q56 29 71 21Q84 18 86 28L72 51Q81 55 77 58Q52 55 32 61L29 53L61 49L68 31L29 37Z',
 'M25 65Q43 69 43 83Q37 91 33 82ZM62 58Q77 59 75 66L51 86Q64 64 62 58Z',
 'M0 91Q21 87 83 81Q100 82 100 92Q69 89 12 98Z'
]
const ban=[
 'M6 4Q22 6 19 17L12 19ZM1 22L30 16L31 22L4 28Z',
 'M4 29L12 30L14 41L9 43ZM19 25L28 26L17 46Z',
 'M0 46L29 39L31 44L3 52ZM2 63L28 54L28 61L6 70Z',
 'M14 49L21 47Q24 81 1 97Q13 74 14 49Z',
 'M31 23L56 6L64 10L41 25Q40 77 23 91Q35 56 31 23Z',
 'M44 30L50 27L48 68L54 63L54 70L43 80L41 75Z',
 'M52 22L57 17Q57 45 74 77Q58 72 52 22Z',
 'M72 1Q88 8 85 15Q79 19 72 1ZM62 21L94 13L97 19L66 27Z',
 'M66 30L74 29L76 40L71 42ZM84 23L93 25L79 42Z',
 'M62 45L98 36L100 42L67 49ZM64 60L96 53L99 59L68 66Z',
 'M76 48L84 46L82 97Q78 103 75 87Z'
]

export function doubanTitle(a,ink) {
  for(const [glyph,x,y,w,h,tilt] of [
    [pi,45,105,33,67,-.072],[xian,78,105,25,46,-.054],
    [dou,107,103,26,40,-.098],[ban,141,101,35,53,.008]
  ]){
    a.rotate(x,y,tilt,()=>{
      a.ctx.scale(w/100,h/100)
      a.ctx.transform(1,0,-.078,1,-46,-50)
      for(const part of glyph)a.curve(part,ink)
    })
  }
}

// 500 g retail pouch, drawn in millimetres on a 130 by 180 mm face. The
// heat-sealed ends carry crimp lines; the fermenting crocks under bamboo
// hats are the factory yard, not a photograph.
export function doubanBag(a){
  const g=a.ctx
  g.save()
  g.scale(200/130,200/180)
  const {rect,oval,curve}=a
  const ink=n=>'#'+n.toString(16).padStart(6,'0')
  const red=0xcd1b1f,gold=0xf4c232,cream=0xfff3d6,dark=0x5a0a0a
  const type=(s,x,y,w,h,c,edge)=>{
    g.save()
    g.font='900 100px "Kaiti SC","STKaiti","KaiTi","Noto Serif CJK SC",serif'
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
    const m=g.measureText(s)
    g.translate(x,y);g.scale(w/Math.max(1,m.width),h/100)
    if(edge){g.strokeStyle=ink(edge);g.lineWidth=14;g.strokeText(s,0,4)}
    g.fillStyle=ink(c);g.fillText(s,0,4)
    g.restore()
  }
  rect(0,0,130,180,red)
  for(const y of [0,168]){
    rect(0,y,130,12,0xa8141a)
    for(let x=1.5;x<130;x+=2.6)rect(x,y+1,.6,10,0xd8494a)
  }
  curve('M8 17H122Q126 17 126 21V33Q126 37 122 37H8Q4 37 4 33V21Q4 17 8 17Z',gold)
  a.rotate(17,27,0,()=>{
    curve('M0 -9L9 0L0 9L-9 0Z',red)
    curve('M0 -7L7 0L0 7L-7 0Z',gold)
  })
  type('鹃',17,27.5,8,8,red)
  type('鹃城牌',52,27.5,46,13,red)
  type('中华老字号',104,27.5,32,7,dark)
  type('郫县',65,60,92,38,cream,dark)
  type('豆瓣',65,99,92,38,cream,dark)
  oval(108,124,13,13,gold)
  oval(108,124,11,11,red)
  type('红油',108,124.5,16,9,gold)
  // Two crocks under conical bamboo hats and a few dried chillies.
  for(const [x,s] of [[26,1],[54,.82]]){
    a.rotate(x,146,0,()=>{
      g.scale(s,s)
      curve('M-13 -4Q-15 12 -9 18H9Q15 12 13 -4Z',0x6b3519)
      rect(-12,-6,24,4,0x8b4a22)
      curve('M-17 -6L0 -19L17 -6Z',0xd9b46a)
      curve('M-17 -6L0 -19L17 -6',0x8d6d34,.9)
    })
  }
  for(const [x,y,t] of [[80,150,.4],[90,146,-.3],[86,156,.9]]){
    a.rotate(x,y,t,()=>{
      curve('M-9 0Q0 -4 9 -1Q2 3 -9 0Z',0xa3151a)
      curve('M9 -1L12 -3',0x3f6b2a,1.2)
    })
  }
  type('净含量：500克',30,162,40,5,cream)
  type('四川省郫县豆瓣股份有限公司',86,162,64,4.2,cream)
  g.restore()
}
