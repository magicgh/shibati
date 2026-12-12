import { clamp, cos, floor, mix, rng, sin, TAU } from './math.js'

// Tileable 90 mm coat swatch. Draw clumps before guard hairs so fibres share
// a flow direction but never form the long, continuous grooves of human hair.
// Generate only at loading time, in the same worker as the stone and timber.
export function coatTexture(pixels,n,layer) {
  const random=rng(736819)
  const area=n*n,luma=new Float32Array(area),slope=new Float32Array(area)
  const scale=n/256
  for(let i=0;i<area;i++)luma[i]=random(.79,.99)
  const pixel=(x,y)=>((x+n)%n)+((y+n)%n)*n
  function touch(i,weight,tone,relief){
    luma[i]=mix(luma[i],tone,weight)
    slope[i]=mix(slope[i],relief,weight)
  }
  for(let j=0;j<3800;j++){
    const a=random(0,n),b=random(0,n)
    const bend=.215*cos(TAU*(a+2*b)/n)+.097*sin(TAU*(3*a-b)/n)
    const len=random(10,31)*scale
    const hue=random(.82,1.04)
    const tip=random(-2.5,2.5)*scale
    for(let strand=0;strand<5;strand++){
      const x0=a+random(-2.8,2.8)*scale,y0=b+random(-4,4)*scale
      const gloss=random(-.071,.127)
      const length=len*random(.65,1.18)
      const slant=bend+random(-.106,.106)
      const curve=tip+random(-.87,.87)*scale
      const bright=hue+gloss,opacity=random(.53,.92)
      for(let k=0;k<length;k++){
        const v=k/length
        const x=x0+k*slant+curve*v*(1.78-v)
        const ix=floor(x),iy=floor(y0+k),f=x-ix
        const alpha=opacity*(1-v**4)
        const tone=bright*(.762+.63*v-.329*v*v)
        const relief=.083*(v+.37)+gloss*.147
        touch(pixel(ix,iy),alpha*(1-f),tone,relief)
        touch(pixel(ix+1,iy),alpha*f,tone,relief)
      }
    }
  }
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){
    const k=(area*layer+i)*4
    pixels[k]=clamp(201*luma[i]+random(-11,11),0,255)
    pixels[k+1]=clamp(255*(luma[i]-.42),0,255)
    pixels[k+2]=clamp(128+220*scale*(slope[pixel(x-1,y)]-slope[pixel(x+1,y)]),0,255)
    pixels[k+3]=clamp(128+220*scale*(slope[pixel(x,y-1)]-slope[pixel(x,y+1)]),0,255)
  }
}
