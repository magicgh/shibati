import { rng } from './math.js'
import { inkPaths } from './glyphs.js'

// Centre lines drawn by hand in a 16 x 16 square. The strokes branch at the
// edges for the broken point of the chalk. The ballpoint uses a finer line.
const strokes={
  今:'81460a 73a6e8 6587 39a9795e',
  日:'233c 22a1c2bc 37a6 4bbb',
  菜:'12e1 4154 a193 b47434 2557 6587 c597 19d8 787e 785a1d 88abdd',
  价:'6128 454e 91572a 83a6e8 797c5f b8bd',
  毛:'b18344 36b5 19d8 727a8caccce9',
  肚:'22291f 21515d3c 2554 2858 76e5 a1ac 6cfc',
  鸭:'1219 125259 1619 1656 1959 313f 9173 7379c9d9decd 72c2b796 9495 6cbb',
  肠:'222a0e 22515d4e 2555 2858 72c186d6dceb 96895c b7987d',
  牛:'423416 35c4 19e8 818e',
  肉:'142d 14d2ddbf 816639 74a8 878a4d 88ac',
  黄:'23c2 5055 a094 15d4 273b 27b6cb 807a 39b8 3bba 5c2e 9cdd',
  喉:'1329 13434828 81655d 92c1b5 76e5 977a 99e8 6ceb a9ac7e acde',
  豆:'23d1 3548 35b4a8 4898 4a5c ba9d 1dec',
  皮:'35392c0f 34d2c5 8177 57b6997b3e 599bddee',
  藕:'12e1 4154 a193 1554 1756 1958 442f 293a0d 396c 6468 64b3b8 66b6 68b8 696d 69d8debd 939cacca b9bc',
  片:'322a0f 35c4 9194 29787e',
  青:'33c2 25d4 17f6 8076 394e 39c8be9d 4baa 4cac',
  '1':'4664827d',
  '2':'35345282a397695b3dcb',
  '3':'344282a4876797a99d7e5e2c',
  '0':'827353364a5d7d9cb8a482',
  '8':'5272939567493b4d7d9b9967454352',
  '4':'919e 92463aa9',
  '5':'c242365596b8ab8d5e3c',
  '6':'b264384c5d8eab966638',
  '7':'32b2765d',
  '9':'a78856544372a3b6a98c4e',
  '=':'35b4 39b8',
  '+':'38c7 717d',
  十:'17f6 717e',
  一:'18e7',
  二:'35c4 1cec',
  三:'33c2 47b6 1ded',
  六:'5274 15d4 687a2e 9acc',
  元:'33c2 16d5 564b2e 978cbdedeb',
  瓶:'1224 5444 1564 1868 363b1e 565e 72e1 94776d 9686c5bcedec 89ab 8dbe',
  冰:'1234 1b47 918d7e 4676483c 97d4 97dd',
  陈:'121d 125234565a39 66d4 a173c8 99ad8f 7a5d bcde',
  温:'1234 1547 1c48 6277 62c1b7 65c4 67b7 5d5a 59d8cc 89ad b9bc 3ede',
  度:'5273 24e3 241a0e 46d5 5558ca b4b8 59c9ac6e3f 6bcedf',
  月:'323b1f 33d2cdaecb 36b6 39b9',
  灯:'1427 6346 41493c1e 497c 72d2 b3bd8f',
  换:'1565 313e1d 0866 9165 73b395 676b 67d6c9 58e8 989c5e 99cd',
  管:'4105 24a3 3345 a174 84e3 b3c5 7587 2787d6d7 383e 49b8aa4b 4cccbe4e',
  桌:'7276 74d3 3539 35c4c9 37b6 39c8 1be9 7a7f 7b3d1e 8bde',
  油:'1234 1547 1c48 656e 65e4dd 919d 69d9 6ddd',
  配:'1262 3452 141d 14656d 343728 444654 1959 1d6c 92d2c797 979badcefa',
  单:'3345 b295 252a 25d4c9 27c7 29b9 737f 1ced',
  合:'714509 73a4e8 47b6 393e 39c8be 4dbd',
  格:'1574 424e 46391c 4658 9255 84c3a76a 8697ec 7a7e 7ad9de 7ddd',
  证:'1325 15544b79 72d2 887e b2bc b7d7 5ded',
  空:'6273 2416 25e3d6 7338 94d8 49c8 7a7d 2ded',
  汽:'1234 1547 1c48 9265 74e2 96d5 68b7cbedfa',
  水:'719d6e 2676391c 87d3 88de',
  酱:'0213 0524 2126 7264 636493b2885a 55c8 1776e6 484e 49cacd 595b6a 898baaba 4cbd 4ece',
  醋:'1262 3452 141d 14656d 343728 444654 1959 1d6c 74d3 8286 b1b6 67e6 888e 88d8cd 8aca 8ece',
}

export function chalk(text,center,y,height,step,color,seed,ink=false){
  const r=rng(seed)
  let svg='<g stroke="#'+color.toString(16)+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'
  for(let i=0;i<text.length;i++){
    const digit=Number.isInteger(+text[i])
    const left=center+step*(i-(text.length-1)*.5)
    const skew=r(.003,.071)+(digit?.19:.056), slope=r(-.038,.066)
    const size=height*r(.942,1.052), width=r(.05,.072)*size*(ink?.69:1)
    const base=y+r(-.049,.051)*size
    const point=(u,v)=>[(left+size*(u-v*skew)).toFixed(1),(base+size*(v-u*slope)).toFixed(1)].join(' ')
    const fromBoard=strokes[text[i]]
    const paths=fromBoard||inkPaths[text[i]],scale=fromBoard?15:12
    if(!paths)throw new TypeError('Missing hotpot lettering for '+text[i])
    for(const path of paths.split(' ')){
      let svgPath='',a,b
      for(let j=0;j+1<path.length;j+=2){
        const x=parseInt(path[j],16),t=parseInt(path[j+1],16)
        const u=(x+r(-.2,.2))/scale-.5,v=(t+r(-.22,.22))/scale-.5
        if(j===0)svgPath='M'+point(u,v)
        else{
          const curve=r(-.11,.091)
          const ctrl=point(.5*(u+a)+curve*(v-b),.5*(v+b)-curve*(u-a))
          svgPath+='Q'+ctrl+' '+point(u,v)
        }
        a=u;b=v
      }
      const pen=width*(digit?1.19:1)*r(.78,1.19)
      const brush='<path d="'+svgPath+'" stroke-width="'
      svg+=brush+pen.toFixed(2)+'" opacity=".89"/>'
      if(!ink)svg+=brush+(pen*.27).toFixed(2)+'" transform="translate(-1.8 1.9)" opacity=".65"/>'
    }
  }
  return svg+'</g>'
}
