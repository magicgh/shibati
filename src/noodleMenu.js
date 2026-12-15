import { rng } from './math.js'
import { art, chalk, chalkGrain, chalkHand, chalkLine, sticker } from './noodleInk.js'

// One blackboard, written by the owner with a single stick of chalk. When
// prices went up, the old figures were wiped off with a finger or a rag and
// the new ones written over the smear. Neither the board nor the figures
// depend on a browser's installed Chinese fonts.
const widthPx = 768
const heightPx = 636
const white = '#eee8ce', pink = '#f4ae8d', gold = '#f7cd74'
const rows=[['小面','3','4'],['豌杂','5','6'],['牛肉面','7','9']]
// Row and column of each raised price, and how the old figure was removed.
const raised=new Map([['0:0','finger'],['1:1','rag'],['2:0','half']])
const dec=n=>Number(n.toFixed(1))

// A finger leaves short level streaks. A rag leaves an oval cloud.
function wipe(r,way,x,y,size){
  let s=''
  if(way==='rag')for(let k=0;k<3;k++){
    const cx=x+r(-14,14),cy=y+r(-12,12),rx=size*r(.38,.5),ry=size*r(.3,.42)
    s+='<path d="M'+dec(cx-rx)+' '+dec(cy)+'a'+dec(rx)+' '+dec(ry)+' 0 1 0 '+dec(2*rx)+' 0a'+dec(rx)+' '+dec(ry)+' 0 1 0 '+dec(-2*rx)+' 0" stroke-width="'+dec(size*r(.22,.3))+'" opacity="'+r(.07,.11).toFixed(2)+'"/>'
  }
  else for(let k=0;k<5;k++){
    const v=y-size*.38+k*size*.19+r(-4,4),u=x-size*r(.42,.55)
    s+='<path d="M'+dec(u)+' '+dec(v)+'q'+dec(size*.5)+' '+dec(r(-6,6))+' '+dec(size*r(.9,1.1))+' '+dec(r(-4,4))+'" stroke-width="'+dec(r(9,15))+'" opacity="'+r(.08,.14).toFixed(2)+'"/>'
  }
  return s
}

function menuArt(){
  const r = rng(745493)
  const hand = chalkHand(30517)
  const between = (a,b) => r(a,b).toFixed(2)
  let svg = '<defs><radialGradient id="slate"><stop stop-color="#364c40"/><stop offset=".77" stop-color="#253930"/><stop offset="1" stop-color="#162b24"/></radialGradient><filter id="dust"><feGaussianBlur stdDeviation="6"/></filter>'
  // Wiped chalk stays as a streaky cloud along the direction of the wipe.
  svg += '<filter id="smear" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="4.5 1.8" result="soft"/><feTurbulence type="fractalNoise" baseFrequency=".03 .11" numOctaves="3" seed="21" result="cloud"/><feColorMatrix in="cloud" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 2.6 0 0 0 -.75" result="streaks"/><feComposite in="soft" in2="streaks" operator="in"/></filter>'
  svg += '<filter id="powder" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="4" seed="31" result="noise"/><feColorMatrix in="noise" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 2.2 0 0 0 -.55" result="grain"/><feComposite in="SourceGraphic" in2="grain" operator="in"/></filter>'
  svg += '<linearGradient id="ledge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4dfc9" stop-opacity="0"/><stop offset=".6" stop-color="#e4dfc9" stop-opacity=".05"/><stop offset="1" stop-color="#e4dfc9" stop-opacity=".2"/></linearGradient>'
  svg += chalkGrain+'</defs>'
  svg += '<rect width="768" height="636" fill="url(#slate)"/>'
  svg += '<g fill="none" stroke="#d4cead" opacity=".095" filter="url(#dust)">'
  for(let j=0;j<21;j++){
    const x=between(-40,572),y=between(30,628)
    svg += '<path d="M'+x+' '+y+'q78 '+between(-142,84)+' 213 '+between(-126,92)+'" stroke-width="'+between(9,32)+'"/>'
  }
  svg += '</g>'
  let ghost='',smear='',faint='',lines=''
  let chalkWhite=chalk(hand,'二两',429,77,83,87,{width:8.5})+chalk(hand,'三两',605,71,81,89,{width:8.5})
  const chalkPink=chalk(hand,'价目',109,78,81,93,{width:8.5})
  let chalkGold=chalkLine(hand,[[23,151],[371,144],[739,135]],5.5,.86)+chalkLine(hand,[[42,155],[372,146]],3.6,.5,true)
  for(const [i,[food,small,large]] of rows.entries()){
    const y=228+i*156
    chalkWhite += chalk(hand,food,91+r(-6,6),y,111,114,{width:10.5})
    for(const [j,price,x,v,size] of [[0,small,471,y-4,106],[1,large,646,y-8,104]]){
      const way=raised.get(i+':'+j)
      if(way){
        const old=String(+price-1),ox=x+r(-9,-3)-(way==='half'?8:0),oy=v+r(-2,5)
        if(way==='half')faint+=chalk(hand,old,ox,oy,size*.97,0,{width:9.5,alpha:.26,part:(u,w)=>w>58})
        ghost+=chalk(hand,old,ox,oy,size*.97,0,{width:9.5,alpha:.6,part:way==='half'?(u,w)=>w<=58:undefined})
        smear+=wipe(r,way,ox,oy,size)
      }
      chalkGold+=chalk(hand,price,x+(way?r(2,8):0),v+(way?r(-5,1):0),size*(way?1.04:1),0,{width:9.5,alpha:1})
    }
    if(i<2)lines+=chalkLine(hand,[[52+r(-6,6),y+77],[250,y+67],[728+r(-8,4),y+68]],3,.5,true)
  }
  svg += '<g filter="url(#smear)" fill="none" stroke-linejoin="round"><g stroke="'+gold+'">'+ghost+'</g><g stroke="#e6e1cb" stroke-linecap="round">'+smear+'</g></g>'
  svg += '<g filter="url(#chalk)" fill="none" stroke-linejoin="round">'
  svg += '<g stroke="#a1ab91">'+lines+'</g><g stroke="'+white+'">'+chalkWhite+'</g>'
  svg += '<g stroke="'+gold+'">'+faint+chalkGold+'</g><g stroke="'+pink+'">'+chalkPink+'</g></g>'
  // Dust settles towards the ledge, with crumbs from a broken stick.
  svg += '<rect y="560" width="768" height="76" fill="url(#ledge)" filter="url(#powder)"/>'
  let crumbs='',grit=''
  for(let k=0;k<70;k++){
    const low=k<45,x=dec(r(18,750)),y=dec(low?r(596,632):r(170,600))
    if(r()<.4)crumbs+='M'+x+' '+y+'h.1'
    else grit+='M'+x+' '+y+'h.1'
  }
  svg += '<path d="'+crumbs+'" stroke="#ece6cf" stroke-linecap="round" stroke-width="2.6" opacity=".38" fill="none"/>'
  svg += '<path d="'+grit+'" stroke="#ece6cf" stroke-linecap="round" stroke-width="1.4" opacity=".5" fill="none"/>'
  let scratches=''
  for(let k=0;k<1320;k++){
    scratches+='M'+Math.floor(r(1,767))+' '+Math.floor(r(1,635))+'l'+Math.floor(r(1,5))+' -1'
  }
  return svg+'<path d="'+scratches+'" stroke="#25372f" stroke-width="1.4" opacity=".74"/>'
}

const card=art('prices',widthPx,heightPx,'小面 豌杂 牛肉面',0x243631,menuArt())

export function noodlePrices(f){
  sticker(f,card,0,0,-.052,1.118,.923)
}
