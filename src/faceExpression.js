import { keyNames } from './faceKeys.js'
import { abs, clamp, floor, max, min, mix, sin, smooth, PI, TAU } from './math.js'

// Continuous expression weights for the facial shape keys. Every term is a
// smooth function of the visitor's seed and the walking clock, so the same
// person and time always give the same face, on either skinning path.
const slot=Object.fromEntries(keyNames.map((name,i)=>[name,i]))
const count=keyNames.length

function hash(n,seed){
  let x=Math.imul(n^seed,0x9e3779b1)
  x=Math.imul(x^x>>>16,0x85ebca6b)
  x=Math.imul(x^x>>>13,0xc2b2ae35)
  return ((x^x>>>16)>>>0)/4294967296
}
// One event in each cell of a jittered timeline. The envelope rises and
// falls smoothly. The previous cell is checked for an event that overruns.
function episodes(t,period,seed,length,amount=1){
  const cell=floor(t/period)
  let value=0
  for(const c of [cell-1,cell]){
    if(hash(c,seed^0x2b)>amount)continue
    const start=(c+hash(c,seed)*.62)*period
    const span=length*(.62+.76*hash(c,seed^0x51))
    const u=t-start
    if(u<0||u>span)continue
    value=max(value,smooth(0,.28,u)*(1-smooth(span-.55,span,u)))
  }
  return value
}

// Syllables open and close the jaw at roughly four or five a second, with
// a vowel for each. Rounded and spread vowels shape the lips, and labial
// consonants close them at the start of some syllables.
function speech(t,seed,out,level,loud){
  if(level<=0)return
  const rate=4.1+.8*hash(1,seed)
  const phase=rate*t+.2*sin(TAU*.67*t+seed%97)
  const n=floor(phase),s=phase-n
  const shape=sin(PI*s)
  const vowel=hash(n,seed^0x6d)
  const open=(.3+.62*hash(n,seed^0x1f))*shape**1.4
  const round=vowel<.27?1:vowel<.42?.45:0
  const spread=vowel>.8?1:vowel>.66?.45:0
  // A closure starts in the previous syllable and releases into the vowel.
  const lips=i=>hash(i,seed^0x77)<.2
  const labial=(lips(n)?1-smooth(0,.3,s):0)+(lips(n+1)?smooth(.7,1,s):0)
  const jaw=open*(1-.42*round-.3*spread)*(1-.85*labial)
  out[slot.jawOpen]+=level*mix(.62,1,loud)*jaw
  out[slot.pucker]+=level*.62*round*shape
  out[slot.stretch]+=level*.48*spread*shape
  out[slot.lipsPress]+=level*.5*labial
  // Emphasis lifts the brows over a stressed group of three syllables,
  // higher when calling out.
  const group=floor(phase/3),u=phase/3-group
  out[slot.browRaise]+=level*(.1+.32*loud)*smooth(.5,.95,hash(group,seed^0x3a))*sin(PI*u)**.7
}

// Mood and talking parameters per visitor and walking clock.
export function expression(person,pose,out=new Float32Array(count)){
  out.fill(0)
  const t=pose?.seconds??0
  const v=person.variant??.5
  const seed=floor(v*0x7fffffff)^0x5ea1
  const age=person.age??.5
  const old=smooth(.55,.95,age)
  const slope=pose?.slope??0
  const rest=pose?.rest??0
  // Slow drift of mood, different for every visitor.
  const drift=.55*sin(TAU*t/47+6.1*v*TAU)+.45*sin(TAU*t/83+17.3*v)
  const concern=.6*sin(TAU*t/61+11.7*v)+.4*sin(TAU*t/29+3.9*v*TAU)
  const cheer=hash(3,seed)-.42
  // Effort of the climb, of a carrying pole and of age on the stairs.
  const load=person.gear===4?(person.porter?1:.62):0
  const climb=smooth(.02,.5,slope)
  const effort=clamp(load*(.38+.62*climb)+(1-load)*climb*(.18+.5*old))
  const calm=1-.8*effort
  out[slot.smile]+=max(0,.1+.14*cheer+.1*drift)*calm
  out[slot.mouthDown]+=max(0,-.05-.08*drift+.1*old)*calm
  out[slot.browKnit]+=max(0,.14*concern-.02)+.46*effort
  out[slot.browRaise]+=max(0,.07*concern-.03*old)
  out[slot.squint]+=.3*effort
  out[slot.stretch]+=.16*effort
  // Breathing: the lips part on the in-breath after a climb, or stay
  // pressed for the nose breathers. Two fixed rates cross-fade with effort.
  const breath=mix(sin(TAU*.27*t+4*v),sin(TAU*.53*t+9*v),effort)
  const mouthBreather=hash(5,seed)<.6
  const inhale=max(0,breath)
  if(mouthBreather)out[slot.jawOpen]+=effort*(.07+.17*inhale)+.025*inhale
  else out[slot.lipsPress]+=effort*(.2+.12*(1-inhale))
  // Social smiles, more often for traders and people stopped at a door.
  const trader=person.role==='produce'||!!person.vendor
  // The mirror image of the viewer has no route and keeps a quiet face.
  const social=person.path||person.vendor?1:0
  const smiles=episodes(t,trader?14:rest>0?11:34,seed^0x911,trader?2.6:2.1,social)
  out[slot.smile]+=(.42+.32*hash(7,seed))*smiles*calm
  out[slot.squint]+=.22*smiles*calm
  // Hawkers call their wares at intervals. Anyone else stopped at a door
  // or a stall talks in turns, but the viewer's reflection has no one to
  // talk to. Elderly people speak a little more slowly.
  const calling=trader?episodes(t,11+6*hash(8,seed),seed^0x4c1,1.9):0
  const chatting=social*rest*episodes(t,5.5,seed^0x2f3,3.6,.78)
  speech(t*(1-.12*old),seed,out,max(calling,chatting)*calm,calling)
  const override=person.expression
  if(override)for(const name in override)if(name in slot)out[slot[name]]=override[name]
  for(let i=0;i<count;i++)out[i]=clamp(out[i],0,1.2)
  return out
}

// Hold full expression across the two keyed detail levels. Fade it out
// before the third, which keeps the baked resting face only. Phones key
// only the closest level, so there it fades before the second.
export function faceFade(distance,phone=false){
  return phone?1-smooth(3.3,4.4,distance):1-smooth(8.3,10.4,distance)
}
// A weight this small moves the skin by a few microns, far under a pixel
// in a close-up. Weights fade to zero below `still`, so a resting face can
// skip its keys without a visible step where a weight crosses over.
const still=.004
export function visible(w){
  const a=abs(w)
  return a>=2*still?w:a<=still?0:w*smooth(still,2*still,a)
}
export function scaled(keys,amount,out=new Float32Array(keys.length)){
  for(let i=0;i<keys.length;i++)out[i]=keys[i]*amount
  return out
}
export { slot as keySlot }
