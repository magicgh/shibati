import { raster } from '../cpu.js'

export function software(state) {
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d',{alpha:false})
  canvas.dataset.backend='software'
  return {
    canvas,backend:'software',
    resize(){
      const scale=Math.min(1,750/Math.max(innerWidth,innerHeight))
      canvas.width=Math.ceil(innerWidth*scale)
      canvas.height=Math.ceil(innerHeight*scale)
    },
    draw(eye){
      const {width,height}=canvas
      state.world.groups.push(...state.stock.groups,...state.stock.edges)
      const {rgb}=raster(state,eye,width,height,true)
      ctx.putImageData(new ImageData(rgb,width,height),0,0)
    },
    dispose(){}
  }
}
