export type Condition='clear'|'clouds'|'rain'|'snow'|'storm'|'fog';
export type Provider='open-meteo'|'openweather'|'demo';
export interface Place {id:string;name:string;country:string;region?:string;lat:number;lon:number}
export interface Hour {time:string;temp:number;precip:number|null;condition:Condition;description:string;isDay?:boolean}
export interface Day {date:string;min:number;max:number;condition:Condition;description:string;precip:number|null;sunrise?:string;sunset?:string}
export interface Air {index:number;scale:'US AQI'|'OWM AQI';pm25:number|null;pm10:number|null}
export interface Weather {
 provider:Provider;place:Place;localTime:string;timezone:string;isDay:boolean;temperature:number;feelsLike:number;
 humidity:number|null;wind:number|null;windDirection:number|null;pressure:number|null;visibility:number|null;
 cloud:number|null;uv:number|null;condition:Condition;description:string;hours:Hour[];days:Day[];
 air:Air|null;sunrise:string|null;sunset:string|null;fetchedAt:number;step:number;
}
export const cities:Place[]=[
 {id:'pune',name:'Pune',region:'Maharashtra',country:'IN',lat:18.5204,lon:73.8567},
 {id:'mumbai',name:'Mumbai',region:'Maharashtra',country:'IN',lat:19.076,lon:72.8777},
 {id:'bengaluru',name:'Bengaluru',region:'Karnataka',country:'IN',lat:12.9716,lon:77.5946},
 {id:'delhi',name:'New Delhi',country:'IN',lat:28.6139,lon:77.209},
 {id:'london',name:'London',country:'GB',lat:51.5072,lon:-0.1276},
 {id:'tokyo',name:'Tokyo',country:'JP',lat:35.6762,lon:139.6503},
 {id:'nyc',name:'New York',country:'US',lat:40.7128,lon:-74.006},
 {id:'sydney',name:'Sydney',country:'AU',lat:-33.8688,lon:151.2093},
 {id:'dubai',name:'Dubai',country:'AE',lat:25.2048,lon:55.2708},
 {id:'paris',name:'Paris',country:'FR',lat:48.8566,lon:2.3522},
 {id:'singapore',name:'Singapore',country:'SG',lat:1.3521,lon:103.8198},
 {id:'reykjavik',name:'Reykjavík',country:'IS',lat:64.1466,lon:-21.9426},
];
export const countryName=(code:string)=>{try{return new Intl.DisplayNames(['en'],{type:'region'}).of(code)||code}catch{return code}};
export const placeId=(lat:number,lon:number)=>lat.toFixed(3)+','+lon.toFixed(3);
export const samePlace=(a:Place,b:Place)=>a.id===b.id||Math.abs(a.lat-b.lat)<.02&&Math.abs(a.lon-b.lon)<.02;
export const temp=(n:number,unit:'C'|'F')=>Math.round(unit==='F'?n*9/5+32:n);
export const fmt=(n:number|null,unit='',digits=0)=>n==null||!Number.isFinite(n)?'—':n.toFixed(digits)+unit;
export const timeOf=(iso:string|null|undefined)=>{if(!iso)return '—';const m=iso.match(/T(\d{2}):(\d{2})/);if(!m)return '—';const h=Number(m[1]);return (h%12||12)+':'+m[2]+' '+(h>=12?'PM':'AM')};
export const dayName=(iso:string)=>new Intl.DateTimeFormat('en',{weekday:'short',timeZone:'UTC'}).format(new Date(iso.slice(0,10)+'T12:00:00Z'));
export const compass=(n:number|null)=>n==null?'—':['N','NE','E','SE','S','SW','W','NW'][Math.round(n/45)%8];
export const sourceName=(s:Provider)=>s==='openweather'?'OpenWeatherMap':s==='open-meteo'?'Open-Meteo':'Illustrative demo';
export function wmo(code:number):{condition:Condition;description:string}{
 if(code===0)return{condition:'clear',description:'Clear sky'};
 if(code<=3)return{condition:'clouds',description:code===1?'Mostly clear':code===2?'Partly cloudy':'Overcast'};
 if(code<=48)return{condition:'fog',description:'Fog'};
 if(code>=95)return{condition:'storm',description:'Thunderstorms'};
 if(code>=71&&code<=77||code===85||code===86)return{condition:'snow',description:'Snow'};
 return{condition:'rain',description:code>=80?'Rain showers':code<=57?'Drizzle':'Rain'};
}
export function owCondition(code:number,desc:string):{condition:Condition;description:string}{
 const condition:Condition=code>=200&&code<300?'storm':code>=300&&code<600?'rain':code>=600&&code<700?'snow':code>=700&&code<800?'fog':code===800?'clear':'clouds';
 return{condition,description:desc?desc[0].toUpperCase()+desc.slice(1):condition};
}
export function airLabel(air:Air|null){if(!air)return {label:'Unavailable',color:'#8c9aa9',percent:0};
 const n=air.index;
 if(air.scale==='OWM AQI')return {label:['Good','Fair','Moderate','Poor','Very poor'][Math.max(0,Math.min(4,Math.round(n)-1))],color:['#6ce8af','#a8e76d','#f3ca72','#f79264','#f075a4'][Math.max(0,Math.min(4,Math.round(n)-1))],percent:n/5*100};
 const i=n<=50?0:n<=100?1:n<=150?2:n<=200?3:n<=300?4:5;
 return {label:['Good','Moderate','Unhealthy for sensitive groups','Unhealthy','Very unhealthy','Hazardous'][i],color:['#6ce8af','#f3ca72','#f79264','#fa7777','#c78cf0','#dc6d99'][i],percent:Math.min(n/500*100,100)};
}
export function demoWeather(place:Place,condition:Condition='clouds'):Weather{
 const now='2026-06-15T13:00',base=place.id==='london'?18:place.id==='tokyo'?24:place.id==='reykjavik'?9:28;
 const descriptions:Record<Condition,string>={clear:'Clear sky',clouds:'Partly cloudy',rain:'Rain showers',snow:'Snow',storm:'Thunderstorms',fog:'Fog'};
 const hours:Hour[]=Array.from({length:24},(_,i)=>({time:new Date(Date.parse(now+'Z')+i*3600000).toISOString().slice(0,16),temp:base+Math.sin((i+2)*Math.PI/12)*4-1,precip:condition==='rain'||condition==='storm'?70:10,condition,description:descriptions[condition],isDay:(i+13)%24>=6&&(i+13)%24<19}));
 const days:Day[]=Array.from({length:5},(_,i)=>{const c:Condition=i===2?'rain':i===3?'clear':condition;return{date:'2026-06-'+String(15+i).padStart(2,'0'),min:base-6+i%2,max:base+3-i%3,condition:c,description:descriptions[c],precip:c==='rain'?75:14,sunrise:'2026-06-'+String(15+i).padStart(2,'0')+'T06:03',sunset:'2026-06-'+String(15+i).padStart(2,'0')+'T19:12'}});
 return{provider:'demo',place,localTime:now,timezone:'Illustrative local time',isDay:true,temperature:base,feelsLike:base+2,humidity:64,wind:14,windDirection:225,pressure:1013,visibility:10,cloud:48,uv:5,condition,description:descriptions[condition],hours,days,air:{index:42,scale:'US AQI',pm25:9.8,pm10:21},sunrise:days[0].sunrise!,sunset:days[0].sunset!,fetchedAt:0,step:1};
}
// Explicitly use coordinates for both providers; a city name alone can be ambiguous.
async function getJson<T>(base:string,params:Record<string,string|number>,signal?:AbortSignal):Promise<T>{
 const url=new URL(base);Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,String(v)));
 const response=await fetch(url,{signal,headers:{Accept:'application/json'}});
 if(!response.ok){if(response.status===401)throw Error('OpenWeatherMap key is invalid or not active yet. Check provider settings.');if(response.status===429)throw Error('Provider rate limit reached. Please wait and retry.');throw Error('Weather service returned '+response.status+'.');}
 return await response.json() as T;
}
type Num=number|null;
interface OMResponse{
 timezone:string;current:{time:string;temperature_2m:number;apparent_temperature:number;relative_humidity_2m:Num;is_day:number;weather_code:number;cloud_cover:Num;surface_pressure:Num;wind_speed_10m:Num;wind_direction_10m:Num};
 hourly:{time:string[];temperature_2m:number[];precipitation_probability:Num[];weather_code:number[];visibility:Num[];uv_index:Num[];is_day:number[]};
 daily:{time:string[];temperature_2m_min:number[];temperature_2m_max:number[];weather_code:number[];precipitation_probability_max:Num[];sunrise:string[];sunset:string[]};
}
interface OMAirResponse{current?:{us_aqi:Num;pm2_5:Num;pm10:Num}}
export function normalizeMeteo(raw:OMResponse,airRaw:OMAirResponse|null,place:Place):Weather{
 const {current:c,hourly:h,daily:d}=raw;
 if(!c||!h?.time||!d?.time||!Number.isFinite(c.temperature_2m))throw Error('Weather service returned incomplete temperature data.');
 const hourKey=c.time.slice(0,13);const idx=Math.max(0,h.time.findIndex(v=>v.slice(0,13)>=hourKey));
 const hours=h.time.slice(idx,idx+24).map((t,i)=>({time:t,temp:h.temperature_2m[idx+i],precip:h.precipitation_probability[idx+i],...wmo(h.weather_code[idx+i]),isDay:h.is_day[idx+i]===1}));
 const days=d.time.slice(0,5).map((date,i)=>({date,min:d.temperature_2m_min[i],max:d.temperature_2m_max[i],precip:d.precipitation_probability_max[i],sunrise:d.sunrise[i],sunset:d.sunset[i],...wmo(d.weather_code[i])}));
 const air=airRaw?.current;
 return{provider:'open-meteo',place,localTime:c.time,timezone:raw.timezone,isDay:c.is_day===1,temperature:c.temperature_2m,feelsLike:c.apparent_temperature,humidity:c.relative_humidity_2m,wind:c.wind_speed_10m,windDirection:c.wind_direction_10m,pressure:c.surface_pressure,visibility:h.visibility[idx]==null?null:h.visibility[idx]!/1000,cloud:c.cloud_cover,uv:h.uv_index[idx]??null,...wmo(c.weather_code),hours,days,air:air?.us_aqi==null?null:{index:air.us_aqi,scale:'US AQI',pm25:air.pm2_5,pm10:air.pm10},sunrise:days[0]?.sunrise??null,sunset:days[0]?.sunset??null,fetchedAt:Date.now(),step:1};
}
interface OWMain{temp:number;feels_like:number;temp_min:number;temp_max:number;pressure:number;humidity:number}
interface OWItem{dt:number;main:OWMain;weather:{id:number;description:string;icon:string}[];clouds:{all:number};wind:{speed:number;deg:number};visibility:number;pop?:number}
interface OWCurrent extends OWItem{timezone:number;sys:{sunrise:number;sunset:number;country:string}}
interface OWForecast{list:OWItem[];city:{timezone:number;sunrise:number;sunset:number}}
interface OWAir{list:{main:{aqi:number};components:{pm2_5:number;pm10:number}}[]}
export const localISO=(unix:number,offset:number)=>new Date((unix+offset)*1000).toISOString().slice(0,16);
export function normalizeOW(current:OWCurrent,forecast:OWForecast,airRaw:OWAir|null,place:Place):Weather{
 if(!current?.main||!forecast?.list||!current.weather?.length||!Number.isFinite(current.main.temp))throw Error('OpenWeatherMap returned incomplete weather data.');
 const tz=current.timezone, localTime=localISO(current.dt,tz), currentCond=owCondition(current.weather[0].id,current.weather[0].description);
 const hours=forecast.list.filter(x=>x.dt>=current.dt).slice(0,8).map(x=>({time:localISO(x.dt,tz),temp:x.main.temp,precip:x.pop==null?null:x.pop*100,...owCondition(x.weather[0].id,x.weather[0].description),isDay:x.weather[0].icon.endsWith('d')}));
 const groups=new Map<string,OWItem[]>();for(const item of forecast.list){const key=localISO(item.dt,tz).slice(0,10);groups.set(key,[...(groups.get(key)||[]),item]);}
 const sunrise=localISO(current.sys.sunrise,tz),sunset=localISO(current.sys.sunset,tz);
 const days=Array.from(groups.entries()).slice(0,5).map(([date,items])=>{
 const m=items.reduce((best,x)=>Math.abs(Number(localISO(x.dt,tz).slice(11,13))-12)<Math.abs(Number(localISO(best.dt,tz).slice(11,13))-12)?x:best,items[0]);
 const today=date===localTime.slice(0,10);const min=Math.min(...items.map(x=>x.main.temp_min),...(today?[current.main.temp]:[]));const max=Math.max(...items.map(x=>x.main.temp_max),...(today?[current.main.temp]:[]));
 return{date,min,max,...owCondition(m.weather[0].id,m.weather[0].description),precip:Math.max(...items.map(x=>(x.pop??0)*100)),sunrise:today?sunrise:undefined,sunset:today?sunset:undefined};});
 const air=airRaw?.list?.[0];
 const tzLabel='UTC'+(tz>=0?'+':'-')+String(Math.floor(Math.abs(tz)/3600)).padStart(2,'0')+':'+String(Math.floor(Math.abs(tz)%3600/60)).padStart(2,'0');
 return{provider:'openweather',place,localTime,timezone:tzLabel,isDay:current.weather[0].icon.endsWith('d'),temperature:current.main.temp,feelsLike:current.main.feels_like,humidity:current.main.humidity,wind:current.wind.speed*3.6,windDirection:current.wind.deg,pressure:current.main.pressure,visibility:current.visibility==null?null:current.visibility/1000,cloud:current.clouds.all,uv:null,...currentCond,hours,days,air:air?{index:air.main.aqi,scale:'OWM AQI',pm25:air.components.pm2_5,pm10:air.components.pm10}:null,sunrise,sunset,fetchedAt:Date.now(),step:3};
}
export async function fetchWeather(place:Place,provider:Provider,key:string,signal?:AbortSignal):Promise<Weather>{
 if(provider==='demo')return demoWeather(place);
 if(provider==='openweather'){
 if(!key.trim())throw Error('Enter your own OpenWeatherMap API key in settings.');
 const p={lat:place.lat,lon:place.lon,appid:key.trim(),units:'metric'};
 const [c,f,a]=await Promise.all([getJson<OWCurrent>('https://api.openweathermap.org/data/2.5/weather',p,signal),getJson<OWForecast>('https://api.openweathermap.org/data/2.5/forecast',p,signal),getJson<OWAir>('https://api.openweathermap.org/data/2.5/air_pollution',p,signal).catch(()=>null)]);
 return normalizeOW(c,f,a,place);
 }
 const p={latitude:place.lat,longitude:place.lon,timezone:'auto'};
 const [r,a]=await Promise.all([
 getJson<OMResponse>('https://api.open-meteo.com/v1/forecast',{...p,current:'temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m',hourly:'temperature_2m,precipitation_probability,weather_code,visibility,uv_index,is_day',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',forecast_days:6},signal),
 getJson<OMAirResponse>('https://air-quality-api.open-meteo.com/v1/air-quality',{...p,current:'us_aqi,pm2_5,pm10'},signal).catch(()=>null)]);
 return normalizeMeteo(r,a,place);
}
export async function findCities(query:string,provider:Provider,key:string,signal?:AbortSignal):Promise<Place[]>{
 const q=query.trim();if(q.length<2)return[];
 const local=cities.filter(c=>(c.name+' '+c.region+' '+countryName(c.country)).toLowerCase().includes(q.toLowerCase()));
 if(provider==='demo')return local;
 try{
 if(provider==='openweather'&&key){
 const r=await getJson<{name:string;lat:number;lon:number;country:string;state?:string}[]>('https://api.openweathermap.org/geo/1.0/direct',{q,limit:6,appid:key},signal);
 return r.map(x=>({id:placeId(x.lat,x.lon),name:x.name,country:x.country,region:x.state,lat:x.lat,lon:x.lon}));
 }
 const r=await getJson<{results?:{name:string;latitude:number;longitude:number;country_code:string;admin1?:string}[]}>('https://geocoding-api.open-meteo.com/v1/search',{name:q,count:7,language:'en',format:'json'},signal);
 return(r.results||[]).map(x=>({id:placeId(x.latitude,x.longitude),name:x.name,country:x.country_code,region:x.admin1,lat:x.latitude,lon:x.longitude}));
 }catch(e){if(signal?.aborted)throw e;if(local.length)return local;throw Error('City lookup unavailable. Try again or choose a saved city.');}
}
