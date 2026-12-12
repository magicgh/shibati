import { rng, floor, clamp, max, sqrt, abs, smooth, mix } from "./math.js"

function develop(w,h,color,dist,water,fast,sp,cp,focal,sunHeight=1){
  const daylight=smooth(-.188,-.062,sunHeight)
  const toe=[.021,.034,.041].map(value=>mix(-.006,value,daylight))
  const rgb=new Uint8ClampedArray(w*h*4)
  const lw=Math.ceil(w/6),lh=Math.ceil(h/6),glow=new Float32Array(lw*lh*3),work=new Float32Array(glow.length)
  const rnd=rng(991)
  for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
    const j=k*3,i=(floor(y/6)*lw+floor(x/6))*3
    const luma=(color[j]*.27+color[j+1]*.65+color[j+2]*.08)
    const t=clamp(luma*.68)*.02777
    glow[i]+=t*color[j];glow[i+1]+=t*color[j+1];glow[i+2]+=t*color[j+2]
  }
  for(let n=0;n<3;n++){
    for(let y=0,p=0;y<lh;y++)for(let x=0;x<lw;x++)for(let j=0;j<3;j++,p++){
      let sum=0
      for(let d=-3;d<=3;d++)sum+=glow[3*(y*lw+clamp(x+d,0,lw-1))+j]
      work[p]=sum*.142857
    }
    for(let y=0,p=0;y<lh;y++)for(let x=0;x<lw;x++)for(let j=0;j<3;j++,p++){
      let sum=0
      for(let d=-3;d<=3;d++)sum+=work[3*(clamp(y+d,0,lh-1)*lw+x)+j]
      glow[p]=sum*.142857
    }
  }
  function film(x){
    x=max(.0001,x)
    return sqrt(clamp(x*(1.84*x+.16)/(x*(1.82*x+.76)+.19)))
  }
  for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p++){
    const i=p*3,d=dist[p],rx=(x-w*.5)/focal,ry=(h*.5-y)/focal
    const j=3*(floor(y/6)*lw+floor(x/6))
    let ao=1,hit=0,amount=0
    if(d<35&&!fast){
      const radius=clamp(floor(focal*.21/d),2,21)
      for(let k=0;k<4;k++){
        const u=[1,0,1,1][k],v=[0,1,1,-1][k]
        for(let r=2;r<=radius;r*=3){
          if(x<r||x>=w-r||y<r||y>=h-r)continue
          const a=d-dist[p-(u+v*w)*r],b=d-dist[p+(u+v*w)*r]
          const reach=2.7*r*d/focal
          if(max(abs(a),abs(b))>reach*4)continue
          ao-=.072*clamp((a+b)/reach-.03)
        }
      }
      if(water[p]>.005){
        const fy=ry*cp+sp,fz=cp-ry*sp,ny=-fy*cp-sp*fz,nz=fz*cp-fy*sp
        const base=d/sqrt(1+rx*rx+ry*ry)
        for(let t=.14;t<12;t*=1.21){
          const z=base+nz*t,tx=base*rx+t*rx,ty=base*ry+t*ny
          const U=floor(w*.5+focal*tx/z+rnd(-.74,.74)),V=floor(h*.5-focal*ty/z+rnd(-1.31,1.31))
          if(U<0||U>=w||V<0||V>=h)break
          const diff=sqrt(tx*tx+ty*ty+z*z)-dist[U+V*w]
          if(diff>0&&diff<.07+.22*t&&t>.18){
            hit=3*(U+V*w);amount=water[p]*smooth(0,.72,t);break
          }
        }
      }
    }
    const r=rx*rx+ry*ry
    const a=clamp(ao,.55,1)*(1-.14*r/(.73+r))
    const exposure=1.03
    let R=film((color[i]*a+color[hit]*amount+glow[j]*.122)*exposure)
    let G=film((color[i+1]*a+color[hit+1]*amount+glow[j+1]*.1)*exposure)
    let B=film((color[i+2]*a+color[hit+2]*amount+glow[j+2]*.086)*exposure)
    const lum=(R*.25+G*.64+B*.11)
    const grain=(rnd(-.012,.012)+rnd(-.007,.007))*(.31+.69*daylight)
    const v=1-smooth(.15,1.7,r)*.16
    rgb[p*4]=255*(grain+toe[0]+v*mix(lum,R,.94)*1.012)
    rgb[p*4+1]=255*(grain+toe[1]+v*mix(lum,G,.94)*.991)
    rgb[p*4+2]=255*(grain+toe[2]+v*mix(lum,B,.94)*.943);rgb[p*4+3]=255
  }
  return {rgb,dist}
}

export { develop }
