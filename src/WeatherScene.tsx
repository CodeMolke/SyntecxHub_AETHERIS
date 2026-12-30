import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import type {Condition} from './weather';
const vertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragment=`
varying vec2 vUv;
uniform float t;uniform float aspect;uniform float day;uniform float mode;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(.8,.6,-.6,.8)*p*2.05+1.7;a*=.5;}return v;}
void main(){
 vec2 uv=vUv;vec2 p=vec2(uv.x*aspect,uv.y);
 vec3 top=mix(vec3(.025,.04,.11),vec3(.035,.18,.41),day);
 vec3 horizon=mix(vec3(.08,.14,.26),vec3(.39,.64,.78),day);
 float rough=step(1.5,mode);top=mix(top,vec3(.045,.09,.16),rough*.7);horizon=mix(horizon,vec3(.19,.28,.36),rough*.65);
 vec3 sky=mix(horizon,top,smoothstep(.00,1.,uv.y));
 vec2 sun=vec2(aspect*.79,.67);float d=length(p-sun);
 float glow=exp(-d*4.8);vec3 glowColor=mix(vec3(.44,.60,.95),vec3(1.,.75,.40),day);
 sky+=glow*glowColor*.72*(1.-rough*.75);
 float circle=1.-smoothstep(.09,.097,d);
 sky=mix(sky,mix(vec3(.78,.88,1.),vec3(1.,.91,.68),day),circle*(1.-rough*.9));
 float cloudAmount=mode<.5?.25:mode<1.5?.58:.84;
 vec2 q=p*3.3+vec2(t*.022,0.);
 float f=fbm(q+vec2(fbm(q*1.3),fbm(q*.8)));
 float clouds=smoothstep(1.-cloudAmount,.91,f);
 clouds*=smoothstep(.08,.32,uv.y)*(1.-smoothstep(.88,1.,uv.y));
 float shade=fbm(q+vec2(.11,.16));vec3 cloudCol=mix(vec3(.09,.18,.30),vec3(.67,.79,.86),shade*day);
 cloudCol+=glow*.24*glowColor;
 sky=mix(sky,cloudCol,clouds*.92);
 float peak=.14+fbm(vec2(p.x*2.4,2.))* .22;
 sky=mix(sky,vec3(.065,.13,.20),1.-smoothstep(peak,peak+.012,uv.y));
 float nearPeak=.07+fbm(vec2(p.x*2.1+7.,1.))* .12;
 sky=mix(sky,vec3(.025,.065,.11),1.-smoothstep(nearPeak,nearPeak+.008,uv.y));
 if(mode>4.5)sky=mix(sky,vec3(.49,.61,.69),.33+.13*sin(uv.x*4.));
 if(mode>3.5&&mode<4.5)sky+=vec3(.30,.37,.55)*pow(max(0.,sin(t*.45)),100.);
 float vignette=1.-.20*length((uv-.5)*1.2);
 gl_FragColor=vec4(sky*vignette,1.);
}`;
const modes:Record<Condition,number>={clear:0,clouds:1,rain:2,snow:3,storm:4,fog:5};
export default function WeatherScene({condition,isDay}:{condition:Condition;isDay:boolean}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
 const host=ref.current;if(!host)return;let renderer:THREE.WebGLRenderer;
 try{renderer=new THREE.WebGLRenderer({antialias:false,alpha:true,powerPreference:'low-power'});}catch{return;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
 renderer.setClearColor(0x000000,0);host.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,20);camera.position.z=5;
 const uniforms={t:{value:0},aspect:{value:1},day:{value:isDay?1:0},mode:{value:modes[condition]}};
 const geo=new THREE.PlaneGeometry(2,2);const mat=new THREE.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,depthWrite:false});const sky=new THREE.Mesh(geo,mat);scene.add(sky);
 const precip=condition==='rain'||condition==='storm'||condition==='snow';
 let particleGeo:THREE.BufferGeometry|undefined,particleMat:THREE.PointsMaterial|THREE.LineBasicMaterial|undefined;
 let coords:Float32Array<ArrayBuffer>|undefined;const count=condition==='snow'?150:210;
 if(precip){
 const rain=condition!=='snow';coords=new Float32Array(count*(rain?6:3));
 for(let i=0;i<count;i++){let j=i*(rain?6:3);const x=Math.random()*2-1,y=Math.random()*2-1;coords[j]=x;coords[j+1]=y;coords[j+2]=1+Math.random()*.5;if(rain){coords[j+3]=x+.035;coords[j+4]=y+.13;coords[j+5]=coords[j+2];}}
 particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute('position',new THREE.BufferAttribute(coords,3));
 if(rain){particleMat=new THREE.LineBasicMaterial({color:0xb5ddff,transparent:true,opacity:.30});scene.add(new THREE.LineSegments(particleGeo,particleMat));}
 else{particleMat=new THREE.PointsMaterial({color:0xe5f6ff,size:2.4,sizeAttenuation:false,transparent:true,opacity:.72});scene.add(new THREE.Points(particleGeo,particleMat));}
 }
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h,false);uniforms.aspect.value=w/h;renderer.render(scene,camera);}};
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 let frame=0,last=performance.now(),start=last;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function animate(now:number){const dt=Math.min(.05,(now-last)/1000);last=now;uniforms.t.value=(now-start)/1000;
 if(coords&&particleGeo){const rain=condition!=='snow';for(let i=0;i<count;i++){const j=i*(rain?6:3);coords[j]-=dt*(rain?.18:.035);coords[j+1]-=dt*(rain?1.35:.18);if(coords[j+1]<-1.18||coords[j]<-1.1){coords[j]=Math.random()*2-1;coords[j+1]=1.1;}if(rain){coords[j+3]=coords[j]+.035;coords[j+4]=coords[j+1]+.13;}}particleGeo.attributes.position.needsUpdate=true;}
 renderer.render(scene,camera);frame=requestAnimationFrame(animate);}
 if(!reduced)frame=requestAnimationFrame(animate);
 return()=>{cancelAnimationFrame(frame);observer.disconnect();geo.dispose();mat.dispose();particleGeo?.dispose();particleMat?.dispose();renderer.dispose();renderer.domElement.remove();};
 },[condition,isDay]);
 return <div ref={ref} className={'weather-scene scene-'+condition+(isDay?'':' night')} aria-hidden="true"/>;
}
