import { type, letters, citrus, cream, white, rule, batch } from './press.js'

export function orange(a){
  const {curve,oval}=a
  rule(a,0,0,200,200,[0xc55409,0xee8310,0xff9611,0xe86405])
  for(let k=0;k<12;k++)a.rotate(93,110,k*.53,()=>{
    curve('M0 0L11 -161L36 -150Z',0xf9921d)
  })
  citrus(a,77,112,44,1.61,0xf9b143,0xff9011,.17)
  curve('M92 56Q88 2 133 8Q132 49 92 56ZM89 57Q79 13 54 21Q57 51 89 57Z',0x2f793b)
  curve('M22 79L172 52L157 132L27 159Z',0x176632)
  type(a,'美年达',96,101,129,49,white,{slant:.2,turn:-.123,edge:0x194c26,stroke:10})
  type(a,'MIRINDA',114,145,85,19,white,{slant:.15,turn:-.122,edge:0x2a6d38})
  type(a,'橙味汽水',132,176,63,12,0x684415)
  for(let i=0;i<33;i++)oval(a.rand(168,201),a.rand(0,200),a.rand(.3,2),a.rand(.8,4.2),0xf7be3a)
}
export function orangeCollar(a){
  a.rect(0,0,200,200,0xee8114)
  citrus(a,100,99,59,1.44,0xffcf7e,0xfb8a06,-.4)
  type(a,'Mirinda',100,95,156,46,0x236836,{slant:.17,turn:-.098,edge:white,stroke:11})
}

export function lemonade(a){
  rule(a,0,0,200,200,[0x126b31,0x48a32a,0x107734,0x105d34])
  for(let i=0;i<32;i++){
    const x=a.rand(1,199),y=a.rand(0,200),r=a.rand(.6,4)
    a.oval(x,y,r,r*1.32,0xc7e78b)
    a.oval(x+.2,y+.7,r*.72,r*1.05,0x519f37)
  }
  a.oval(104,86,45,63,0xaf1d24)
  a.oval(101,79,41,59,0xdb2831)
  type(a,'7',67,100,55,130,white,{slant:.15,edge:0x205a25,stroke:4})
  type(a,'UP',132,99,78,63,white,{slant:.15,turn:-.059,edge:0x1e5b32,stroke:4})
  type(a,'七喜',116,158,49,23,white)
  type(a,'柠檬味汽水',114,186,76,12,cream)
}
export function lemonCollar(a){
  a.rect(0,0,200,200,0x407a34)
  a.oval(102,100,56,85,0xd92b28)
  type(a,'7UP',102,101,136,74,white,{slant:.16,turn:-.1})
}

export function clear(a){
  const {curve,rect,oval}=a
  rule(a,0,0,200,200,[0x316636,0x699745,0x3e7929])
  rect(0,11,200,3,cream);rect(0,182,200,5,cream)
  curve('M-2 162Q72 152 110 84Q143 21 202 24V64Q156 77 137 113Q103 175 -2 172Z',0xf0e396)
  oval(113,107,48,67,0x306630)
  type(a,'天 府',58,40,56,23,cream,{serif:true,turn:-.083})
  type(a,'百柠',103,102,97,62,white,{serif:true,slant:.21,turn:-.09,edge:0x34602f})
  type(a,'Lemon',108,155,93,21,cream,{slant:.31,serif:true,turn:-.09,edge:0x215421,stroke:9})
  type(a,'柠檬味汽水',159,193,53,8,white)
}
export function drinkCollar(a){
  a.rect(0,0,200,200,0x458039)
  a.curve('M1 122Q100 0 199 61V101Q122 48 1 164Z',0xf1d345)
  type(a,'天府',106,101,117,61,white,{edge:0x236121,stroke:9,slant:.16,turn:-.136})
}

export function water(a){
  const {curve,rect,oval}=a
  rule(a,0,0,200,200,[0x88b6c5,0xc6eaf3,0x88c7e3],true)
  curve('M23 153L26 70Q27 30 60 28L153 25Q175 24 187 4L182 85Q181 130 143 127L55 129Q36 130 23 153',white,8)
  curve('M23 153L26 70Q27 30 60 28L153 25Q175 24 187 4L182 85Q181 130 143 127L55 129Q36 130 23 153',0xc52e21)
  curve('M23 153L27 82Q29 40 65 38L141 35Q175 33 187 4L181 67Q180 116 146 117L56 121Q35 124 23 153',0x11549f)
  letters(a,'康师傅',104,79,94,53,white,[[-5,1.13,-.1],[5,.81,-.08],[0,1.04,-.018]],{slant:.125})
  oval(16,39,11,21,0xa62c23);type(a,'2元',16,41,16,15,white)
  type(a,'饮用矿物质水',102,148,92,16,0xcf2921)
  batch(a,6,164,45,23,0x3b718f,5);batch(a,150,164,44,23,0x396a85,5)
  type(a,'净含量 550ml',101,177,70,14,0x224f7d)
  rect(0,194,200,5,0xd3452f)
}
