// Small industrial lettering on bottle labels. Centre lines are in a
// 16-unit square so that the same artwork prints on hosts without CJK fonts.
const strokes={
  山:'151d 1ded e5ed 717d',
  城:'1555 313b 1d5b 646a5e 64e4 67878b7c a1a6baccddeb d79e c1d2',
  啤:'131b 13434a1a 9173 6369 63e3e969 66e6 a3a6886a 5beb b9be',
  酒:'1133 1537 1e39 51e1 8184 b1b4 545e 54e4ee 5ded 848769 b4b8d8 5aea',
  国:'111e 11e1ee 1ded 34c4 37b7 747b 3bcb 99aa',
  宾:'7182 1315 13e3e5 b546 464a 48d8 b8ba 1aea 6c2e 9cde',
  重:'c123 14e4 363a 36c6ca3a 38c8 828e 2cdc 1eee',
  庆:'6182 33392c1e 33e3 57e7 9196775b3e 98bbde',
  股:'222a1e 22525d4e 2555 2858 818567 81c1c5e5 77d7bc7e 88bbde',
  份:'5117 333e 927558 b1c4e7 78d8cdbe 989b6e',
  有:'13e3 7157381a 565e 56c6cede 59c9 5bcb',
  限:'121e 125237595b3c 727e 72d2d878 75d5 7eac d999 98bcde',
  公:'512615 b1d5e6 765b3dcd b8de',
  司:'21d1ddbe 24a4 373c 37a7ab3b',
  青:'22d2 34c4 16e6 7076 383e 38c8ceae 3aca 3ccc',
  岛:'7153 4349 43c3c7a7 6576 49e9edce 1a1d 1cbc 797c babc',
  雪:'21d1 1417 14e4e7 7178 3656 3858 96c6 98c8 29d9de 3bcb 2ddd',
  花:'13e3 5155 a1a5 561b 373e 969cadedeb d798',
  华:'4116 3439 9197a8d8e6 d295 1aea 797e',
  润:'1132 1536 1d39 6263 555e 82e2eecd 75c5 78c8 7bcb 959b',
  勇:'22c285 5365 252a 25d5da 28d8 2ada 757a 1bdbcdbe 797c4d2e',
  闯:'2132 141e 52e2eecd 45a5a8 5658b8bdae 3a9a',
  天:'22d2 16e6 7278674b1e 78abde',
  涯:'1133 1537 1e39 5259382e 52e2 75d5 a3a7 67e7 7ada a8ae 6eee',
  经:'512555 641969 1d6b 72d29568 95d8 79d9 a9ae 6eee',
  典:'343b 34c4cb 616b 919b 37c7 1aea 5c2e acde',
  净:'1134 1d39 8256 73c396 66d6da 48e8 6ada 969e8e',
  含:'715314 71b4e5 6576 37c789 3a3e 3acace3e',
  量:'3235 32c2c535 33c3 16e6 383b 38c8cb3b 39c9 787d 2cdc 1eee',
  原:'3239 32e2 383b1e 9175 555a 55d5da5a 57d7 9a9e7e 6c4e bcde',
  麦:'22d2 34c4 16e6 7176 762a 58c89b5d1e 599cde',
  汁:'1133 1537 1e39 56e6 919e',
  浓:'1133 1536 1d39 5456 54e4e6 9196744a 787eac d9aa 989acdde',
  度:'8192 232a1e 23e3 45e5 6468b8b4 49d9ac7d3e 6acdde',
  配:'1171 3134 5154 141e 14747e 1d7d 343725 545767 1a7a 92e2e7 97d7 979dbdedea',
  料:'1235 6554 414e 1767 471b 486a 8294 8799 c1ce 7bea',
  水:'717e5e 1666492c1d 75aaed d386',
  芽:'12e2 4144 a1a4 25d5 373919 39e9 959e7e 994d1e',
  大:'15e5 7178685b3d1e 77abde',
  米:'2134 d1a4 16e6 717e 764b1d 76acde',
  产:'7182 23d3 4557 b597 37e7 373a1e',
  品:'3337 33c3c737 191e 19696e1e 999e 99e9ee9e',
  生:'413615 35d5 39c9 717d 1ded',
  日:'232e 23d3de2e 28d8',
  期:'1282 313a 616a 3454 3757 1a8a 3b1e 6c7e a2aa9d8e a2e2eecd a5e5 a9e9',
  见:'323b 32c2cb 75795b3d1e 979daedeeeeb',
  瓶:'1234 7154 1575 1979 353a2d1e 656e 91e1 b1a69e a7d7ddedeb a9ba',
  盖:'3153 b193 24d4 36c6 18e8 7478 3a3d 3acacd 6a6d 9a9d 1ded',
}

// Normalize once. The diagonals are a little heavier than the cross bars,
// following the steel dies on returnable bottles.
const words=new Map()
function glyph(ch){
  if(words.has(ch))return words.get(ch)
  let upright='',flat=''
  for(const line of strokes[ch].split(' ')){
    let path='',x0,y0,x,y
    for(let i=0;i+1<line.length;i+=2){
      x=parseInt(line[i],16);y=parseInt(line[i+1],16)
      if(i===0){x0=x;y0=y}
      path+=(i?'L':'M')+x+' '+y
    }
    if(path.length<6)continue
    if(y===y0&&Math.abs(x-x0)>2&&line.length===4)flat+=path
    else upright+=path
  }
  words.set(ch,[upright,flat])
  return [upright,flat]
}

export function printCN(str,x,y,w,h,color,weight=1.43,outline=0,trim='#fff7db',vertical=false){
  const sx=w/(vertical?1:str.length)/16,sy=h/(vertical?str.length:1)/16
  let upright='',flat=''
  for(let i=0;i<str.length;i++){
    const [a,b]=glyph(str[i])
    const shift=vertical?'0 '+i*16:i*16+' 0'
    upright+='<path transform="translate('+shift+')" d="'+a+'"/>'
    flat+='<path transform="translate('+shift+')" d="'+b+'"/>'
  }
  const press=(ink,add)=>'<g stroke="'+ink+'" stroke-width="'+(weight+add)+'">'+upright+
    '<g stroke-width="'+(weight*.8+add)+'">'+flat+'</g></g>'
  return '<g transform="translate('+x+' '+y+') scale('+sx+' '+sy+')" fill="none" stroke-linejoin="bevel" stroke-linecap="square">'+
    (outline?press(trim,outline):'')+press(color,0)+'</g>'
}

export function roman(text,x,y,w,h,ink,weight='bold',family='Arial,sans-serif',edge='none',line=0){
  return '<text x="'+x+'" y="'+y+'" textLength="'+w+'" lengthAdjust="spacingAndGlyphs" fill="'+ink+
    '" font-family="'+family+'" font-size="'+h+'" font-weight="'+weight+'" paint-order="stroke" stroke="'+edge+
    '" stroke-width="'+line+'">'+text+'</text>'
}

// Reuse the same punches as shallow relief on the Tsingtao shoulder.
export function dieLines(str){
  const strokesOut=[]
  for(let j=0;j<str.length;j++){
    for(const line of strokes[str[j]].split(' ')){
      const points=[]
      for(let i=0;i<line.length;i+=2)
        points.push([parseInt(line[i],16)+j*17,parseInt(line[i+1],16)])
      strokesOut.push(points)
    }
  }
  return strokesOut
}
