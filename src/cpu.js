import { unpack } from './packed.js'
import { develop } from "./develop.js"
import { shadowAt } from "./lighting.js"
import { mix, smooth, PI, sin, cos, max, min, floor, abs, M, stride, clamp, sqrt, pow, exp } from "./math.js"
import { skyTime } from "./solar.js"

// The software path follows the GPU night look: walls away from the lit
// lanes get only the dim, warm city glow, lit skyline cells show a room,
// and a distant lamp keeps a forward-scattered glow in the mist.
function cityShade(x,z,dayMix){
  const box=(cx,cz,w,d)=>Math.hypot(max(0,abs(x-cx)-w),max(0,abs(z-cz)-d))
  const outside=smooth(8,70,min(box(2,123,30,145),box(-103,100,75,88)))*(1-smooth(.05,.6,dayMix))
  return [1-.58*outside,1-.73*outside,1-.81*outside]
}
const hash=(p,k)=>{const s=Math.sin(p+k)*43758.5453;return s-floor(s)}
function roomTint(u,v,r,g,b){
  const seed=floor(u*5)*12.9898+floor(v*5)*78.233+r*311.7+g*127.1+b*74.7
  const pick=hash(seed,0),level=hash(seed,17.3)*.62+.5
  const c=pick<.36?[.66,.79,.86]:pick<.62?[.95,.6,.29]:pick<.78?[.9,.74,.5]:pick<.86?[.34,.45,.78]:pick>.93?[.84,.52,.5]:[.9,.42,.24]
  return [c[0]*level,c[1]*level,c[2]*level]
}

// A second, deterministic rasterizer for devices without WebGL. It draws the same triangles.
function fovFor(aspect){
  return mix(79,63,smooth(.55,1.76,aspect))*PI/180
}
const drawRange=[78,38,20,11]
function visible(g,view,limit=1){
  if(g.lod===-1)return true
  return (g.x-view.x)**2+(g.z-view.z)**2<(drawRange[g.lod]*limit+(g.radius??7.5))**2
}
function raster(scene,eye,w,h,fast=false){
  const {world,tex,signs,shadow}=scene
  const len=w*h,inv=new Float32Array(len),gid=new Uint16Array(len),index=new Int32Array(len)
  const baryU=new Float32Array(len),baryV=new Float32Array(len)
  const sy=sin(eye.yaw),cy=cos(eye.yaw),sp=sin(eye.pitch),cp=cos(eye.pitch)
  const focal=.5*h/Math.tan(fovFor(w/h)*.5),near=.045,ex=eye.x,ey=eye.y,ez=eye.z
  const H=.5*h,W=.5*w
  const {N,D,pixels}=tex
  let group,buf,off,mat,extra
  function fill(x,y,z,u,v,X,Y,Z,U,V,q,r,s,t,l){
    const iz=1/z,iZ=1/Z,is=1/s
    x=W+focal*x*iz;y=H-focal*y*iz;X=W+focal*X*iZ;Y=H-focal*Y*iZ;q=W+focal*q*is;r=H-focal*r*is
    let lft=max(0,Math.ceil(min(x,X,q))),rgt=min(w-1,floor(max(x,X,q)))
    let bot=max(0,Math.ceil(min(y,Y,r))),top=min(h-1,floor(max(y,Y,r)))
    if(lft>rgt||bot>top)return
    const det=(X-x)*(r-y)-(q-x)*(Y-y)
    if(abs(det)<.00001)return
    const ax=(r-y)/det,ay=(x-q)/det,bx=(y-Y)/det,by=(X-x)/det
    u*=iz;v*=iz;U*=iZ;V*=iZ;t*=is;l*=is
    const weathered=mat>=M.wallFlake&&mat<=M.wallSkirt
    const alpha=weathered||mat===M.leaf||mat===M.ivy||mat===M.creeper
    for(let j=bot;j<=top;j++){
      let a=(lft-x)*ax+(j-y)*ay,b=(lft-x)*bx+(j-y)*by
      for(let k=lft,p=j*w+lft;k<=rgt;k++,p++,a+=ax,b+=bx){
        if(a<-.000001||b<-.000001||a+b>1.000001)continue
        const e=1-a-b,depth=e*iz+a*iZ+b*is
        if(depth<=inv[p])continue
        const m=(e*u+a*U+b*t)/depth,n=(e*v+a*V+b*l)/depth
        if(alpha){
          let m0=off+6,m1=off+(1+extra)*stride+6,m2=m1+stride
          const tx=buf[m0]*(1-m-n)+buf[m1]*m+buf[m2]*n
          const ty=buf[m0+1]*(1-m-n)+buf[m1+1]*m+buf[m2+1]*n
          const dx=weathered?tx-floor(tx):clamp(tx,0,.99999)
          const dy=weathered?ty-floor(ty):clamp(ty,0,.99999)
          const texel=(mat*D+floor(dy*N)*N+floor(dx*N))*4
          if(weathered?pixels[texel+1]<128:pixels[texel]<62)continue
        }
        inv[p]=depth;gid[p]=group;index[p]=off+extra;baryU[p]=m;baryV[p]=n
      }
    }
  }
  function clipped(a,b,c){
    let points=[a,b,c],out=[]
    for(let i=0;i<3;i++){
      const p=points[i],q=points[(i+1)%3]
      if(p[2]>=near)out.push(p)
      if((p[2]>=near)!==(q[2]>=near)){
        const s=(near-p[2])/(q[2]-p[2]);out.push(p.map((v,i)=>mix(v,q[i],s)))
      }
    }
    for(let i=1;i<out.length-1;i++)fill(...out[0],...out[i],...out[i+1])
  }
  const xx=new Float64Array(4),yy=new Float64Array(4),zz=new Float64Array(4)
  for(group=0;group<world.groups.length;group++){
    const g=world.groups[group]
    if(!visible(g,eye,fast?.6:1))continue
    buf=unpack(g)
    for(off=0;off<buf.length;off+=stride*4){
      let out=31
      for(let i=0,k=off;i<4;i++,k+=stride){
        const dx=buf[k]-ex,dy=buf[k+1]-ey,dz=buf[k+2]-ez
        const z=sy*dx+cy*dz
        xx[i]=cy*dx-sy*dz;yy[i]=cp*dy-sp*z;zz[i]=sp*dy+cp*z
        const left=xx[i]*focal,up=yy[i]*focal
        let mask=zz[i]<near?1:0
        if(left<-W*zz[i])mask|=2
        if(left>W*zz[i])mask|=4
        if(up<-H*zz[i])mask|=8
        if(up>H*zz[i])mask|=16
        out&=mask
      }
      if(out)continue
      mat=floor(buf[off+8])
      for(extra=0;extra<2;extra++){
        const j=1+extra,k=j+1
        if(zz[0]<near||zz[j]<near||zz[k]<near)
          clipped([xx[0],yy[0],zz[0],0,0],[xx[j],yy[j],zz[j],1,0],[xx[k],yy[k],zz[k],0,1])
        else fill(xx[0],yy[0],zz[0],0,0,xx[j],yy[j],zz[j],1,0,xx[k],yy[k],zz[k],0,1)
      }
    }
  }
  const linear=new Float32Array(len*3),dist=new Float32Array(len),water=new Float32Array(len)
  const skyColor=scene.sky||skyTime(),{sun,ambient:env,sunPower,zenith,horizon:rim,haze,lampGain,amber,dayMix,flux}=skyColor
  const size=signs?.width||1
  function sample(offset){return buf[off+offset]*f0+buf[f1+offset]*m1+buf[f2+offset]*m2}
  let f0,f1,f2,m1,m2
  for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p++){
    const rx=(x-W)/focal,ry=(H-y)/focal
    const rz=cp-sp*ry,dx=rx*cy+sy*rz,dy=ry*cp+sp,dz=cy*rz-sy*rx
    const mag=sqrt(1+rx*rx+ry*ry),vx=dx/mag,vy=dy/mag,vz=dz/mag
    const forward=max(0,sun[0]*vx+sun[1]*vy+sun[2]*vz)
    let R,G,B
    if(!inv[p]){
      const horizon=1-smooth(-.19,.62,vy)
      const skyGlow=mix(.65-.571*smooth(-.044,.43,vy),1,smooth(-.206,-.063,sun[1]))
      const u=vx/(.6+abs(vy)),v=vz/(.6+abs(vy))
      const cloud=pixels[(floor((u-floor(u))*N)+floor((v-floor(v))*N)*N)*4]/255
      let corona=(pow(forward,20)*.85+pow(forward,300)*1.4+pow(forward,2410)*4)*flux
      R=mix(zenith[0],rim[0],horizon)*skyGlow+.23*cloud*dayMix+corona
      G=mix(zenith[1],rim[1],horizon)*skyGlow+.19*cloud*dayMix+(.82-amber*.23)*corona
      B=mix(zenith[2],rim[2],horizon)*skyGlow+.17*cloud*dayMix+(.65-amber*.42)*corona
      dist[p]=300
    }else{
      buf=world.groups[gid[p]].buffer
      off=index[p]&~1;f1=off+(1+(index[p]&1))*stride;f2=f1+stride
      m1=baryU[p];m2=baryV[p];f0=1-m1-m2
      const z=1/inv[p],range=dist[p]=z*mag
      const X=ex+dx*z,Y=ey+dy*z,Z=ez+dz*z
      const u=sample(6),v=sample(7),mat=floor(buf[off+8])
      const loc=4*(mat*D+floor((u-floor(u))*N)+floor((v-floor(v))*N)*N)
      let r=buf[off+9],g=buf[off+10],b=buf[off+11],tone=pixels[loc]/191,stain=pixels[loc+1]/255
      const letter=mat===M.sign||mat===M.sticker
      let shade=sample(12),sky=sample(13),orange=sample(14),mint=sample(15)
      if(letter){
        if(signs){
          const j=4*(floor(u*size)+floor(v*signs.height)*size)
          r=signs.pixels[j]/255;g=signs.pixels[j+1]/255;b=signs.pixels[j+2]/255
        }else {r=.65;g=.14;b=.09}
        tone=1;stain=.5
      }else if(mat===M.plain)tone=.99
      else if(mat===M.stone||mat===M.block||mat===M.concrete){
        r*=.91+.17*stain;g*=1.06-.1*stain;b*=1.1-.22*stain
      }else if(mat===M.peel||mat===M.render||mat===M.wallBrick){
        const cut=mat===M.wallBrick,bare=cut?1:smooth(.647,.758,stain)
        const x=abs(sample(3))>abs(sample(5))?Z:X
        const bed=Y*32/2.45,row=floor(bed)
        const col=x*10/2.45+row*.5+.101*sin(row*8.969)
        const joint=min(abs(col-Math.round(col))*3.2,abs(bed-Math.round(bed)))
        const seam=1-smooth(.023,.096,joint),q=seam*.784
        const brick=.92+.126*sin(floor(col)*4.79+row*19.117)-.383*seam
        tone*=mix(1,brick,bare)
        r=mix(r,mix(cut?r:.556,.387,q),bare)
        g=mix(g,mix(cut?g:.357,.359,q),bare)
        b=mix(b,mix(cut?b:.254,.305,q),bare)
      }else if(mat===M.brick){
        const q=1-smooth(.08,.49,stain)
        g=mix(g,r*.97,q);b=mix(b,r*.87,q)
      }else if(mat===M.metal||mat===M.shutter){
        r=mix(r,.62,stain);g=mix(g,.31,stain);b=mix(b,.13,stain)
      }else if(mat===M.ivy){
        r*=.68+.46*stain;g*=.54+.73*stain;b*=.67+.37*stain
      }
      let nx=sample(3),ny=sample(4),nz=sample(5)
      if(nx*vx+ny*vy+nz*vz>0){nx=-nx;ny=-ny;nz=-nz}
      const k=(letter||mat===M.plain?0:(mat===M.stone?.68:1.25))/(1+.084*range)
      const U=k*(pixels[loc+2]-128)/255,V=k*(pixels[loc+3]-128)/255
      const flat=abs(ny)>.72
      if(flat){nx+=U;nz+=V}else if(abs(nx)>abs(nz)){nz+=U;ny+=V}else{nx+=U;ny+=V}
      const ln=1/sqrt(.00001+nx*nx+ny*ny+nz*nz);nx*=ln;ny*=ln;nz*=ln
      const nd=clamp(-nx*vx-ny*vy-nz*vz)
      const nl=nx*sun[0]+ny*sun[1]+nz*sun[2]
      const lit=flux>0?shadowAt(shadow,X,Y,Z,abs(nl)):0
      const cosL=mat===M.ivy||mat===M.leaf?.52+.44*abs(nl):max(0,nl)
      const sunlight=lit*cosL,ao=shade*(.79+.21*shade)
      const ambient=.073+sky*(.32+.14*ny)+.049*ny
      const power=skyColor.power?.[Math.round((buf[off+8]-mat)*1024)]??1
      const base=tone*tone*ao;orange*=lampGain*power;mint*=lampGain*power
      const town=cityShade(X,Z,dayMix)
      R=r*r*base*(env[0]*ambient*town[0]+sunPower[0]*sunlight+1.85*orange+.54*mint)
      G=g*g*base*(env[1]*ambient*town[1]+sunPower[1]*sunlight+.74*orange+1.05*mint)
      B=b*b*base*(env[2]*ambient*town[2]+sunPower[2]*sunlight+.29*orange+.94*mint)
      const wet=flat&&mat===M.stone
      if(mat===M.stoneware){
        const peak=pow(max(0,2*nd*nl+vx*sun[0]+vy*sun[1]+vz*sun[2]),72)*lit*flux
        const gleam=.014*pow(1-nd,4)*sky*dayMix+.64*peak
        R+=gleam;G+=gleam*.89;B+=gleam*.73
      }
      if(wet||mat===M.glass||mat===M.metal||mat===M.tile||mat===M.shutter){
        const smoothness=wet?(.24+.76*smooth(.28,.77,stain))*clamp(.18+skyColor.climate.wetness*1.48,.19,1.26):mat===M.glass?1:.18
        const spec=pow(max(0,2*nd*nl+vx*sun[0]+vy*sun[1]+vz*sun[2]),wet?62:22)*lit*flux
        const fresnel=.034+.8*pow(1-nd,4)
        let s=smoothness*(.1+.61*sky)*fresnel
        if(mat===M.glass)s+=.07*(.32+sky)*(.44+stain)
        s*=.17+.83*dayMix;R+=.78*s+1.2*spec*smoothness
        G+=.94*s+.92*spec*smoothness
        B+=1.07*s+.63*spec*smoothness
        if(wet)water[p]=smoothness*(.12+.5*pow(1-nd,3))
      }
      if(wet&&scene.feet){
        let shade=0
        for(const [x,y,z,s] of scene.feet)shade+=.36*max(0,1-((X-x)**2*1.81+(Y-y)**2*3.22+(Z-z)**2*1.43)/s**2)**2
        if(scene.feet.length&&scene.soles)for(const [x,y,z,s] of scene.soles)shade+=.54*max(0,1-((X-x)**2*55+(Y-y)**2*130+(Z-z)**2*23)/s**2)**2
        const visibility=max(.14,1-shade)
        R*=visibility;G*=visibility;B*=visibility
      }
      const fog=1-exp(-range*skyColor.climate.mist-.0018*min(43,range))
      let glow=mat===M.light?max(.1,shade)*2.5:mat===M.night?.72*clamp(pow(max(1-fog,.00001),-.55),1,60):letter?max(0,shade-1):0
      let lr=r*r,lg=g*g,lb=b*b
      if(mat===M.skyline&&stain>.85){glow=(1-dayMix)*.62;[lr,lg,lb]=roomTint(u,v,r,g,b)}
      if(glow){glow*=sqrt(lampGain)*power;R+=glow*lr*tone;G+=glow*lg*tone;B+=glow*lb*tone}
      const warmth=forward**4,scat=(warmth*(.41+.006*range)+lit*.052)*flux
      const veil=mix(.65-.571*smooth(-.044,.43,vy),1,smooth(-.206,-.063,sun[1]))
      R=mix(R,haze[0]*veil+scat,fog);G=mix(G,haze[1]*veil+scat*(.72-.23*amber),fog);B=mix(B,haze[2]*veil+scat*(.47-.34*amber),fog)
    }
    linear[p*3]=R;linear[p*3+1]=G;linear[p*3+2]=B
  }
  return develop(w,h,linear,dist,water,fast,sp,cp,focal,sun[1])
}

export { fovFor, drawRange, visible, raster }
