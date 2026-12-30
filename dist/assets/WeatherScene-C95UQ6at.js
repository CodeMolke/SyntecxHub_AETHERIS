import{a as C,j as q}from"./motion-B7nefMzS.js";import{W as j,S as R,O as E,P as F,a as U,M as W,B,b as L,L as O,c as G,d as _,e as H}from"./visuals-DDGYjfYu.js";const N="varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",V=`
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
}`,I={clear:0,clouds:1,rain:2,snow:3,storm:4,fog:5};function Q({condition:r,isDay:f}){const y=C.useRef(null);return C.useEffect(()=>{const m=y.current;if(!m)return;let n;try{n=new j({antialias:!1,alpha:!0,powerPreference:"low-power"})}catch{return}n.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),n.setClearColor(0,0),m.appendChild(n.domElement);const v=new R,u=new E(-1,1,1,-1,.1,20);u.position.z=5;const d={t:{value:0},aspect:{value:1},day:{value:f?1:0},mode:{value:I[r]}},w=new F(2,2),g=new U({uniforms:d,vertexShader:N,fragmentShader:V,depthWrite:!1}),P=new W(w,g);v.add(P);const z=r==="rain"||r==="storm"||r==="snow";let i,c,e;const p=r==="snow"?150:210;if(z){const o=r!=="snow";e=new Float32Array(p*(o?6:3));for(let s=0;s<p;s++){let a=s*(o?6:3);const l=Math.random()*2-1,t=Math.random()*2-1;e[a]=l,e[a+1]=t,e[a+2]=1+Math.random()*.5,o&&(e[a+3]=l+.035,e[a+4]=t+.13,e[a+5]=e[a+2])}i=new B,i.setAttribute("position",new L(e,3)),o?(c=new O({color:11918847,transparent:!0,opacity:.3}),v.add(new G(i,c))):(c=new _({color:15070975,size:2.4,sizeAttenuation:!1,transparent:!0,opacity:.72}),v.add(new H(i,c)))}const k=()=>{const o=m.clientWidth,s=m.clientHeight;o&&s&&(n.setSize(o,s,!1),d.aspect.value=o/s,n.render(v,u))},b=new ResizeObserver(k);b.observe(m),k();let h=0,x=performance.now(),A=x;const S=matchMedia("(prefers-reduced-motion: reduce)").matches;function M(o){const s=Math.min(.05,(o-x)/1e3);if(x=o,d.t.value=(o-A)/1e3,e&&i){const a=r!=="snow";for(let l=0;l<p;l++){const t=l*(a?6:3);e[t]-=s*(a?.18:.035),e[t+1]-=s*(a?1.35:.18),(e[t+1]<-1.18||e[t]<-1.1)&&(e[t]=Math.random()*2-1,e[t+1]=1.1),a&&(e[t+3]=e[t]+.035,e[t+4]=e[t+1]+.13)}i.attributes.position.needsUpdate=!0}n.render(v,u),h=requestAnimationFrame(M)}return S||(h=requestAnimationFrame(M)),()=>{cancelAnimationFrame(h),b.disconnect(),w.dispose(),g.dispose(),i==null||i.dispose(),c==null||c.dispose(),n.dispose(),n.domElement.remove()}},[r,f]),q.jsx("div",{ref:y,className:"weather-scene scene-"+r+(f?"":" night"),"aria-hidden":"true"})}export{Q as default};
