import {windowCircuit} from './circuits.js'
import { grade, lightRect } from './geography.js'
import { abs, stride, M, max, min, floor, clamp, sqrt, cos, sin, smooth, pow, mix } from "./math.js"
import { skyTime } from "./solar.js"

// Orthographic light projection onto the average hillside, keeping texel size steady downhill.
function lightMap(w,tex,A,B,W,sky=false){
  const H=4*W
  W=Math.round(W*(sky?2.6:2.5))
  const sx=W/lightRect.w, sz=H/lightRect.h
  const map=new Float32Array(W*H)
  map.fill(-100)
  const {pixels,N,D}=tex
  for(let g of w.groups){
    if(g.lod<0||g.x>47||g.x< -222||g.z>287||g.z<-28||(sky&&g.lod>1))continue
    const d=g.buffer,step=g.compact?6:stride,coord=g.compact?3:6
    for(let p=0;p<d.length;p+=4*step){
      const m=d[p+coord+2], alpha=m===M.leaf||m===M.ivy||m===M.creeper
      if(m>=M.wallFlake&&m<=M.wallSkirt)continue
      if(d[p+1]+grade*d[p+2]<-4.45||m===M.light||m===M.sticker||m===M.skyline||(sky&&m===M.leaf))continue
      for(let part=0;part<2;part++){
        const l=p+step*(part+1),j=l+step
        const a=d[p+1]+grade*d[p+2],b=d[l+1]+grade*d[l+2],c=d[j+1]+grade*d[j+2]
        const x=(d[p]-A*a-lightRect.x0)*sx,y=(d[p+2]-B*a-lightRect.z0)*sz
        const X=(d[l]-A*b-lightRect.x0)*sx,Y=(d[l+2]-B*b-lightRect.z0)*sz
        const q=(d[j]-A*c-lightRect.x0)*sx,r=(d[j+2]-B*c-lightRect.z0)*sz
        const y0=max(0,Math.ceil(min(y,Y,r))),y1=min(H-1,floor(max(y,Y,r)))
        const x0=max(0,Math.ceil(min(x,X,q))),x1=min(W-1,floor(max(x,X,q)))
        if(x0>x1||y0>y1)continue
        const det=(X-x)*(r-y)-(q-x)*(Y-y)
        if(abs(det)<.00001)continue
        const ux=(r-y)/det,uy=(x-q)/det,vx=(y-Y)/det,vy=(X-x)/det
        for(let yy=y0;yy<=y1;yy++){
          let first=x0,last=x1
          if(x1-x0>12){
            let a=W,b=-1
            if((y<=yy&&Y>=yy||Y<=yy&&y>=yy)&&Y!==y){
              const v=x+(X-x)*(yy-y)/(Y-y);a=min(a,v);b=max(b,v)
            }
            if((Y<=yy&&r>=yy||r<=yy&&Y>=yy)&&r!==Y){
              const v=X+(q-X)*(yy-Y)/(r-Y);a=min(a,v);b=max(b,v)
            }
            if((y<=yy&&r>=yy||r<=yy&&y>=yy)&&r!==y){
              const v=x+(q-x)*(yy-y)/(r-y);a=min(a,v);b=max(b,v)
            }
            first=max(x0,floor(a));last=min(x1,Math.ceil(b))
          }
          let u=(first-x)*ux+(yy-y)*uy,v=(first-x)*vx+(yy-y)*vy
          for(let xx=first,k=yy*W+first;xx<=last;xx++,k++,u+=ux,v+=vx){
            if(u<0||v<0||u+v>1)continue
            const depth=a+(b-a)*u+(c-a)*v
            if(depth<=map[k])continue
            if(alpha){
              const U=d[p+coord+0]+(d[l+coord+0]-d[p+coord+0])*u+(d[j+coord+0]-d[p+coord+0])*v
              const V=d[p+coord+1]+(d[l+coord+1]-d[p+coord+1])*u+(d[j+coord+1]-d[p+coord+1])*v
              if(pixels[4*(D*m+floor(N*clamp(U,0,.99999))+N*floor(N*clamp(V,0,.99999)))]<51)continue
            }
            map[k]=depth
          }
        }
      }
    }
  }
  return {W,H,sx,sz,map,A,B}
}
function bake(w,tex,size=1536,samples=9,sky=skyTime()){
  for(const group of w.groups){
    const buf=group.buffer
    for(let k=13;k<buf.length;k+=stride)buf[k]=buf[k+1]=buf[k+2]=0
  }
  for(let i=0;i<samples;i++){
    const angle=i*2.39996,reach=i?sqrt(i/(samples-1))*2.33:0
    const {A,B,W,H,map,sx,sz}=lightMap(w,tex,cos(angle)*reach,sin(angle)*reach,320,true)
    for(const g of w.groups){
      if(g.lod===-1)continue
      const d=g.buffer
      for(let k=0;k<d.length;k+=stride){
        const h=d[k+1]+grade*d[k+2]
        const x=floor((d[k]-A*h-lightRect.x0)*sx+.5),y=floor((d[k+2]-B*h-lightRect.z0)*sz+.5)
        if(x<0||x>=W||y<0||y>=H){d[k+13]+=1/samples;continue}
        const diff=map[y*W+x]-h
        const visible=1-smooth(.09,.42,diff)*(.77+.23/(1+.33*diff))
        d[k+13]+=visible/samples
      }
    }
  }
  for(const g of w.groups){
    const d=g.buffer
    const channel=g.channels=new Uint8Array(d.length/stride)
    for(let k=0;k<(g.windows?.length??0);k+=2){
      const start=g.windows[k]
      channel.fill(g.windows[k+1],start,start+4)
    }
    const nearby=w.lamps.filter(l=>abs(l.p[0]-g.x)<l.r+8&&abs(l.p[2]-g.z)<l.r+8)
    for(let k=0;k<d.length;k+=stride){
      const id=k/stride
      const mat=d[k+8]
      if((id&3)===0&&!channel[id]&&(mat===M.night||mat===M.skyline)){
        const key=windowCircuit(d[k],d[k+1],d[k+2])
        channel.fill(key,id,id+4)
      }
      if(g.lod===-1||!samples){d[k+13]=1;continue}
      let best=0,main=0
      for(let l of nearby){
        let dx=l.p[0]-d[k],dy=l.p[1]-d[k+1],dz=l.p[2]-d[k+2],s=dx*dx+dy*dy+dz*dz
        if(s>=l.r*l.r)continue
        let angle=abs(dx*d[k+3]+dy*d[k+4]+dz*d[k+5])/sqrt(.01+s)
        let power=l.strength*pow(1-s/(l.r*l.r),2)*(.34+.66*angle)/(.48+s)
        if(power>best){best=power;main=l.channel??0}
        d[k+14]+=l.warm*power;d[k+15]+=(1-l.warm)*power
      }
      if(main&&(!channel[id]||mat===M.night&&best>.081&&main<18))channel[id]=main
      if(!channel[id]&&mat===M.light)channel[id]=1
    }
  }
  return lightMap(w,tex,sky.A,sky.B,size)
}
function shadowAt(S,x,y,z,n=1){
  const h=y+grade*z
  const u=(x-S.A*h-lightRect.x0)*S.sx,v=(z-S.B*h-lightRect.z0)*S.sz
  const i=floor(u),j=floor(v)
  if(i<0||j<0||i>=S.W-1||j>=S.H-1)return 1
  const t=h+.016+(1-clamp(n))*200/S.W,p=i+j*S.W,d=S.map
  return mix(mix(+(t>=d[p]),+(t>=d[p+1]),u-i),mix(+(t>=d[p+S.W]),+(t>=d[p+S.W+1]),u-i),v-j)
}

export { lightMap, bake, shadowAt }
