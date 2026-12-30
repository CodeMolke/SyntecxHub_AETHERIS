import React,{Suspense,lazy,useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {motion,AnimatePresence} from 'framer-motion';
import {Activity,ArrowDown,ArrowDownRight,ArrowRight,ArrowUp,ArrowUpRight,Bookmark,Check,ChevronDown,ChevronRight,Cloud,CloudDrizzle,CloudFog,CloudLightning,CloudRain,Compass,Droplets,Eye,Gauge,Globe2,LocateFixed,MapPin,Moon,Navigation,RefreshCw,Search,Settings2,Snowflake,Star,Sun,Sunrise,Sunset,Thermometer,Wind,X} from 'lucide-react';
import {airLabel,cities,compass,countryName,dayName,demoWeather,fetchWeather,findCities,fmt,placeId,samePlace,sourceName,temp,timeOf,type Condition,type Place,type Provider,type Weather} from './weather';
import './styles.css';
const WeatherScene=lazy(()=>import('./WeatherScene'));
const WeatherMap=lazy(()=>import('./WeatherMap'));
const WeatherChart=lazy(()=>import('./WeatherChart'));
type Unit='C'|'F';
type Theme='dark'|'light';
function storageGet<T,>(key:string,fallback:T):T{try{return JSON.parse(localStorage.getItem('aetheris:'+key)||'null')??fallback}catch{return fallback}}
function storageSet(key:string,value:unknown){try{localStorage.setItem('aetheris:'+key,JSON.stringify(value))}catch{}}
function getKey(){try{return sessionStorage.getItem('aetheris:apiKey')||''}catch{return ''}}
function setKey(key:string){try{sessionStorage.setItem('aetheris:apiKey',key)}catch{}}
function WeatherIcon({condition,day=true,size=25,className=''}:{condition:Condition;day?:boolean;size?:number;className?:string}){
 const Icon=condition==='clear'?day?Sun:Moon:condition==='clouds'?Cloud:condition==='rain'?CloudRain:condition==='snow'?Snowflake:condition==='storm'?CloudLightning:CloudFog;
 return <Icon size={size} className={'weather-icon '+condition+' '+className} strokeWidth={1.65} aria-hidden="true"/>;
}
function dateText(iso:string){try{return new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(iso.slice(0,10)+'T12:00:00Z'))}catch{return '—'}}
function localClock(iso:string){return timeOf(iso)}
function PlaceSearch({provider,apiKey,onSelect,query,setQuery}:{provider:Provider;apiKey:string;onSelect:(p:Place)=>void;query:string;setQuery:(s:string)=>void}){
 const [open,setOpen]=useState(false),[results,setResults]=useState<Place[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState('');const wrap=useRef<HTMLDivElement>(null);
 useEffect(()=>{const handler=(e:PointerEvent)=>{if(!wrap.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('pointerdown',handler);return()=>document.removeEventListener('pointerdown',handler)},[]);
 useEffect(()=>{if(query.trim().length<2){setResults([]);setLoading(false);setError('');return}
 const abort=new AbortController();setLoading(true);setError('');setResults([]);
 const timer=setTimeout(()=>findCities(query,provider,apiKey,abort.signal).then(r=>{if(!abort.signal.aborted)setResults(r)}).catch(e=>{if(!abort.signal.aborted)setError(e.message)}).finally(()=>{if(!abort.signal.aborted)setLoading(false)}),280);
 return()=>{clearTimeout(timer);abort.abort()};
 },[query,provider,apiKey]);
 const select=(p:Place)=>{setOpen(false);setQuery('');onSelect(p)};
 const list=query.trim().length<2?cities.slice(0,5):results;
 return <div className="search-wrap" ref={wrap}>
 <form className="search-box" onSubmit={e=>{e.preventDefault();if(list.length&&!loading)select(list[0]);else setOpen(true)}}>
 <Search size={18}/><input aria-label="Search city" autoComplete="off" placeholder="Search any city..." value={query} onFocus={()=>setOpen(true)} onChange={e=>{setQuery(e.target.value);setOpen(true)}} onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}} aria-expanded={open} aria-controls="city-results"/>{query?<button type="button" className="icon-button plain" aria-label="Clear city search" onClick={()=>setQuery('')}><X size={15}/></button>:<span className="search-hint">CITY</span>}
 </form>
 <AnimatePresence>{open&&<motion.div className="search-dropdown" id="city-results" initial={{opacity:0,y:-6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}}>
 <div className="dropdown-label">{query.trim().length<2?'Popular cities':'Search results'}</div>
 {loading?<div className="dropdown-empty">Finding cities…</div>:error?<div className="dropdown-empty">{error}</div>:list.length?list.map(p=><button className="city-result" onClick={()=>select(p)} key={p.id}><MapPin size={17}/><span><strong>{p.name}</strong><small>{[p.region,countryName(p.country)].filter(Boolean).join(' · ')}</small></span><ChevronRight size={15}/></button>):<div className="dropdown-empty">No matching cities.</div>}
 </motion.div>}</AnimatePresence>
 </div>;
}
function Panel({title,sub,action,children,className=''}:{title:string;sub?:string;action?:React.ReactNode;children:React.ReactNode;className?:string}){return <section className={'panel '+className}><div className="panel-heading"><div><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>{action}</div>{children}</section>}
function Metric({label,value,note,icon:Icon,children}:{label:string;value:React.ReactNode;note:string;icon:React.ElementType;children?:React.ReactNode}){return <article className="metric"><div className="metric-head"><span>{label}</span><Icon size={19} strokeWidth={1.6}/></div><div className="metric-value">{value}</div><div className="metric-note">{note}</div>{children}</article>}
function Settings({provider,apiKey,theme,unit,onSave,onClose}:{provider:Provider;apiKey:string;theme:Theme;unit:Unit;onSave:(p:Provider,key:string,t:Theme,u:Unit)=>void;onClose:()=>void}){
 const [p,setP]=useState(provider),[k,setK]=useState(apiKey),[t,setT]=useState(theme),[u,setU]=useState(unit);const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{dialog.current?.showModal();return()=>{dialog.current?.close()}},[]);
 return <dialog ref={dialog} className="settings-dialog" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===dialog.current)onClose()}}>
 <div className="settings-inner"><div className="panel-heading"><div><h2>Settings</h2><p>Customize your weather experience.</p></div><button className="icon-button" onClick={onClose} aria-label="Close settings"><X size={20}/></button></div>
 <form onSubmit={e=>{e.preventDefault();onSave(p,k.trim(),t,u)}}><label className="field-label" htmlFor="provider">Weather provider</label><select id="provider" value={p} onChange={e=>setP(e.target.value as Provider)}><option value="open-meteo">Open-Meteo · No key</option><option value="openweather">OpenWeatherMap · API key</option><option value="demo">Illustrative demo · Offline</option></select>
 {p==='openweather'&&<div className="key-box"><label className="field-label" htmlFor="api-key">Your OpenWeatherMap API key</label><input required id="api-key" type="password" value={k} onChange={e=>setK(e.target.value)} placeholder="Paste your API key" autoComplete="off"/><p className="fine">Key stays in this tab session. A production deployment should proxy API calls through a server. <a href="https://home.openweathermap.org/api_keys" target="_blank" rel="noreferrer">Get a key.</a></p></div>}
 <label className="field-label">Temperature</label><div className="segmented"><button type="button" className={u==='C'?'selected':''} onClick={()=>setU('C')} aria-pressed={u==='C'}>°C Celsius</button><button type="button" className={u==='F'?'selected':''} onClick={()=>setU('F')} aria-pressed={u==='F'}>°F Fahrenheit</button></div>
 <label className="field-label">Appearance</label><div className="segmented"><button type="button" className={t==='dark'?'selected':''} onClick={()=>setT('dark')} aria-pressed={t==='dark'}><Moon size={15}/> Dark</button><button type="button" className={t==='light'?'selected':''} onClick={()=>setT('light')} aria-pressed={t==='light'}><Sun size={15}/> Light</button></div>
 <div className="settings-actions"><button className="button secondary" type="button" onClick={onClose}>Cancel</button><button className="button primary" type="submit">Save settings <Check size={16}/></button></div></form></div>
 </dialog>;
}
function SunPanel({weather}:{weather:Weather}){
 const mins=(v:string|null)=>{if(!v||!v.includes('T'))return null;const [h,m]=v.split('T')[1].split(':').map(Number);return h*60+m};
 const start=mins(weather.sunrise),end=mins(weather.sunset),now=mins(weather.localTime);const valid=start!==null&&end!==null&&now!==null&&end>start;const fraction=valid?Math.max(0,Math.min(1,(now!-start!)/(end!-start!))):.5;const duration=valid?(end!-start!):null;
 return <Panel title="Sun cycle" sub={duration===null?'Local sunrise & sunset':Math.floor(duration/60)+'h '+duration%60+'m of daylight'}>
 <div className="sun-visual"><div className="sun-arc"/><div className="sun-horizon"/>{valid&&now!>=start!&&now!<=end!&&<div className="sun-position" style={{left:`${8+fraction*84}%`,top:`${84-Math.sin(fraction*Math.PI)*62}%`}}><Sun size={22}/></div>}</div>
 <div className="sun-values"><div><Sunrise size={20}/><span>Sunrise<strong>{timeOf(weather.sunrise)}</strong></span></div><div><Sunset size={20}/><span>Sunset<strong>{timeOf(weather.sunset)}</strong></span></div></div>
 </Panel>
}
function App(){
 const [place,setPlace]=useState<Place>(()=>storageGet('place',cities[0]));
 const [saved,setSaved]=useState<Place[]>(()=>storageGet('saved',cities.slice(0,3)));
 const [unit,setUnit]=useState<Unit>(()=>storageGet('unit','C'));
 const [theme,setTheme]=useState<Theme>(()=>storageGet('theme','dark'));
 const [provider,setProvider]=useState<Provider>(()=>{const p=storageGet<Provider>('provider','open-meteo');return p==='openweather'&&!getKey()?'open-meteo':p});
 const [apiKey,setApiKey]=useState(getKey);
 const [weather,setWeather]=useState<Weather>(()=>demoWeather(place));
 const [query,setQuery]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[toast,setToast]=useState(''),[settings,setSettings]=useState(false),[refresh,setRefresh]=useState(0),[locating,setLocating]=useState(false),[demoCondition,setDemoCondition]=useState<Condition>('clouds');
 const [section,setSection]=useState<'overview'|'forecast'|'map'>('overview');
 const latest=useRef(0);
 useEffect(()=>{document.documentElement.dataset.theme=theme;storageSet('theme',theme)},[theme]);
 useEffect(()=>{storageSet('place',place)},[place]);useEffect(()=>storageSet('saved',saved),[saved]);useEffect(()=>storageSet('unit',unit),[unit]);useEffect(()=>storageSet('provider',provider),[provider]);
 useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(timer)},[toast]);
 useEffect(()=>{
 const request=++latest.current;
 if(provider==='demo'){setWeather(demoWeather(place,demoCondition));setError('');setBusy(false);return}
 const controller=new AbortController();let timeout=false;const timer=setTimeout(()=>{timeout=true;controller.abort()},14000);
 setBusy(true);setError('');
 setWeather(old=>samePlace(old.place,place)&&old.provider===provider?old:demoWeather(place));
 fetchWeather(place,provider,apiKey,controller.signal).then(data=>{if(latest.current===request&&!controller.signal.aborted)setWeather(data)}).catch(err=>{if(latest.current===request&&(!controller.signal.aborted||timeout)){setError(timeout?'Connection timed out. Try again or switch providers.':err.message||'Unable to connect to the weather service.');}}).finally(()=>{clearTimeout(timer);if(latest.current===request)setBusy(false)});
 return()=>{clearTimeout(timer);controller.abort();latest.current++;};
 },[place,provider,apiKey,refresh,demoCondition]);
 const toggleSaved=()=>{if(saved.some(c=>samePlace(c,place))){setSaved(s=>s.filter(c=>!samePlace(c,place)));setToast('Removed from saved cities')}else{setSaved(s=>[...s,place]);setToast('City saved')}};
 const locate=()=>{if(!navigator.geolocation){setToast('Geolocation is unavailable in this browser.');return}setLocating(true);
 navigator.geolocation.getCurrentPosition(pos=>{setLocating(false);const {latitude:lat,longitude:lon}=pos.coords;setPlace({id:placeId(lat,lon),name:'Current location',country:'',lat,lon});setToast('Location selected');},err=>{setLocating(false);setToast(err.code===1?'Location permission denied. Search for your city instead.':'Could not get your location. Search for your city instead.');},{enableHighAccuracy:false,timeout:12000,maximumAge:600000});};
 const select=(p:Place)=>{setPlace(p);setQuery('');if(samePlace(p,place))setRefresh(x=>x+1)};
 const go=(s:typeof section)=>{setSection(s);document.getElementById(s)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})};
 const activeSaved=saved.some(c=>samePlace(c,place));
 const w=weather,air=airLabel(w.air),display=(n:number)=>temp(n,unit)+'°';
 const firstDay=w.days.find(d=>d.date===w.localTime.slice(0,10));
 const minAll=Math.min(...w.days.map(d=>d.min)),maxAll=Math.max(...w.days.map(d=>d.max));const span=Math.max(1,maxAll-minAll);
 const actualSource=sourceName(w.provider),placeSubtitle=[place.region,place.country?countryName(place.country):''].filter(Boolean).join(', ')||w.timezone;
 const status=w.provider==='demo'?(busy?'Connecting · demo preview':'Demo · not live'):busy?'Refreshing…':error?'Last retrieved data':'Live weather';
 const metricCards=useMemo(()=>[
 {label:'Humidity',value:fmt(w.humidity,'%'),note:'Relative humidity',icon:Droplets},
 {label:'Wind',value:<>{fmt(w.wind)} <small>km/h</small></>,note:compass(w.windDirection)+' · wind direction',icon:Wind},
 {label:'Visibility',value:<>{fmt(w.visibility,'',1)} <small>km</small></>,note:'Horizontal visibility',icon:Eye},
 {label:'Pressure',value:<>{fmt(w.pressure)} <small>hPa</small></>,note:w.provider==='open-meteo'?'Surface pressure':'Atmospheric pressure',icon:Gauge},
 {label:'UV index',value:w.uv===null?'—':fmt(w.uv,'',1),note:w.uv===null?'Not provided by this API':w.uv<3?'Low':w.uv<6?'Moderate':w.uv<8?'High':w.uv<11?'Very high':'Extreme',icon:Sun},
 {label:'Cloud cover',value:fmt(w.cloud,'%'),note:'Sky coverage',icon:Cloud}
 ],[w]);
 return <div className="app">
 <a href="#main" className="skip">Skip to weather dashboard</a>
 <header className="topbar"><div className="top-inner"><a href="#overview" className="brand" onClick={e=>{e.preventDefault();go('overview')}} aria-label="Aetheris overview"><span className="brand-mark"><Globe2 size={24} strokeWidth={1.5}/></span><span className="brand-text">AETHERIS<small>WEATHER INTELLIGENCE</small></span></a>
 <PlaceSearch provider={provider} apiKey={apiKey} onSelect={select} query={query} setQuery={setQuery}/>
 <div className="toolbar"><button className="button locate" onClick={locate} disabled={locating}><LocateFixed size={17}/><span>{locating?'Locating…':'My location'}</span></button><div className="unit-switch" aria-label="Temperature unit"><button className={unit==='C'?'active':''} aria-pressed={unit==='C'} onClick={()=>setUnit('C')}>°C</button><button className={unit==='F'?'active':''} aria-pressed={unit==='F'} onClick={()=>setUnit('F')}>°F</button></div><button className="icon-button theme-toggle" aria-label={theme==='dark'?'Switch to light theme':'Switch to dark theme'} onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button><button className="icon-button" aria-label="Settings" onClick={()=>setSettings(true)}><Settings2 size={19}/></button></div>
 </div></header>
 <div className="layout"><aside className="sidebar"><div className="sidebar-nav"><div className="nav-caption">Workspace</div><button className={'nav-entry '+(section==='overview'?'selected':'')} onClick={()=>go('overview')}><Activity size={18}/> Overview</button><button className={'nav-entry '+(section==='forecast'?'selected':'')} onClick={()=>go('forecast')}><CloudDrizzle size={18}/> Forecast</button><button className={'nav-entry '+(section==='map'?'selected':'')} onClick={()=>go('map')}><Globe2 size={18}/> Weather map</button></div>
 <div className="saved-head"><span className="nav-caption">Saved cities</span><Bookmark size={15}/></div>
 <div className="saved-list">{saved.length?saved.map(c=><button key={c.id} onClick={()=>select(c)} className={'saved-city '+(samePlace(c,place)?'selected':'')}><span className="city-dot"><MapPin size={15}/></span><span><strong>{c.name}</strong><small>{c.country?countryName(c.country):'Location'}</small></span>{samePlace(c,place)?<span className="active-indicator"/>:<ChevronRight size={14}/>}</button>):<p className="fine">Save a city to see it here.</p>}</div>
 <div className="sidebar-bottom"><div className="source-card"><div className="source-status"><span className={'status-dot '+(w.provider==='demo'?'demo':'')}/>{actualSource}</div><p>{w.provider==='demo'?'Illustrative values for preview.':w.step===3?'Current conditions + 3-hour forecast.':'Current conditions + hourly forecast.'}</p><button onClick={()=>setSettings(true)}>Data settings <ArrowRight size={13}/></button></div><div className="fine">AETHERIS · Weather dashboard</div></div></aside>
 <main id="main" className="main"><section id="overview" className="scroll-target"><div className="location-heading"><div><div className="location-eyebrow"><MapPin size={15}/>{placeSubtitle}</div><h1>{place.name}<span> weather</span></h1><div className="location-date">{dateText(w.localTime)} <span>·</span> {localClock(w.localTime)} <span>local</span></div></div><div className="heading-actions"><span className={'status-pill '+(w.provider==='demo'?'demo-pill':'')}><span className={'status-dot '+(w.provider==='demo'?'demo':'')}/>{status}</span><button className="icon-button" onClick={()=>setRefresh(x=>x+1)} disabled={busy} aria-label="Refresh weather"><RefreshCw size={17} className={busy?'spin':''}/></button><button className={'icon-button '+(activeSaved?'starred':'')} onClick={toggleSaved} aria-label={activeSaved?'Remove saved city':'Save city'} aria-pressed={activeSaved}><Star size={19} fill={activeSaved?'currentColor':'none'}/></button></div></div>
 {error&&<div className="error-banner" role="alert"><span>{error} {w.provider==='demo'?'Showing clearly labelled sample values.':'Showing the last retrieved conditions.'}</span><button onClick={()=>setRefresh(x=>x+1)}>Retry</button><button onClick={()=>setSettings(true)}>Settings</button></div>}
 {provider==='demo'&&<div className="demo-controls"><span>Demo weather:</span>{(['clear','clouds','rain','snow','storm','fog'] as Condition[]).map(c=><button className={demoCondition===c?'active':''} key={c} onClick={()=>setDemoCondition(c)}>{c}</button>)}</div>}
 <motion.section className={'hero hero-'+w.condition+(!w.isDay?' night':'')} key={place.id+w.condition} initial={{opacity:.65,y:4}} animate={{opacity:1,y:0}} transition={{duration:.28}} aria-label="Current conditions">
 <Suspense fallback={<div className={'weather-scene scene-'+w.condition}/> }><WeatherScene condition={w.condition} isDay={w.isDay}/></Suspense><div className="hero-shade"/>
 <div className="hero-content"><div className="hero-top"><div className="hero-label"><span className="tiny-ring"/> {w.provider==='demo'?'DEMO CONDITIONS':'CURRENT CONDITIONS'}</div><span className="hero-source">{w.provider==='demo'?'Sample data':actualSource}</span></div><div className="hero-main"><div><div className="hero-temp">{temp(w.temperature,unit)}<sup>°{unit}</sup></div><div className="hero-description"><WeatherIcon condition={w.condition} day={w.isDay} size={29}/><span>{w.description}</span></div><p>Feels like {display(w.feelsLike)}</p></div><div className="hero-detail"><div><ArrowUp size={17}/> High <strong>{firstDay?display(firstDay.max):'—'}</strong></div><div><ArrowDown size={17}/> Low <strong>{firstDay?display(firstDay.min):'—'}</strong></div><div><Wind size={17}/> Wind <strong>{fmt(w.wind,' km/h')}</strong></div></div></div><div className="hero-bottom"><span><Compass size={15}/>{place.lat.toFixed(2)}° {place.lon.toFixed(2)}°</span><span>{w.provider==='demo'?'Illustrative only':w.timezone}</span></div></div></motion.section>
 <div className="section-heading"><h2>Today's highlights</h2><span>Atmospheric conditions</span></div><div className="metric-grid">{metricCards.map(m=><Metric key={m.label} {...m}/>)}</div>
 </section>
 <section id="forecast" className="scroll-target forecast-grid">
 <Panel title={w.step===3?'3-hour forecast':'Hourly forecast'} sub="Next 24 hours · temperature trend" action={<span className="chart-legend"><span/> Temperature</span>} className="hour-panel">
 <Suspense fallback={<div className="chart empty">Loading chart…</div>}><WeatherChart hours={w.hours} unit={unit}/></Suspense>
 <div className="hour-strip" aria-label="Upcoming weather">{w.hours.filter((_,i)=>i%(w.step===1?3:1)===0).slice(0,8).map(h=><div className="hour-cell" key={h.time}><span>{timeOf(h.time).replace(':00','')}</span><WeatherIcon condition={h.condition} day={h.isDay} size={25}/><strong>{display(h.temp)}</strong><small>{h.precip===null?'—':Math.round(h.precip)+'%'}</small></div>)}</div></Panel>
 <Panel title="5-day forecast" sub={w.step===3?'Daily ranges from 3-hour samples':'Daily temperature range'}><div className="forecast-list">{w.days.map((d,i)=><div className="forecast-row" key={d.date}><span className="day-label">{d.date===w.localTime.slice(0,10)?'Today':dayName(d.date)}</span><WeatherIcon condition={d.condition} size={23}/><span className="pop">{d.precip===null?'—':Math.round(d.precip)+'%'}</span><strong className="low">{display(d.min)}</strong><div className="range-track" aria-hidden="true"><div style={{left:(d.min-minAll)/span*100+'%',width:Math.max(3,(d.max-d.min)/span*100)+'%'}}/></div><strong>{display(d.max)}</strong></div>)}</div></Panel>
 </section>
 <div className="lower-grid"><Panel title="Air quality" sub={w.air?.scale||'Air quality data unavailable'} action={<span className="air-label" style={{color:air.color}}>{air.label}</span>}><div className="air-number" style={{color:air.color}}>{w.air?.index??'—'}<small>{w.air?.scale||'AQI'}</small></div><div className={'aqi-scale '+(w.air?.scale==='OWM AQI'?'owm-scale':'')}>{w.air&&<span style={{left:Math.max(1,Math.min(99,air.percent))+'%'}}/>}</div><div className="scale-labels"><span>Good</span><span>Higher pollution</span></div><div className="air-particles"><div><span>PM2.5</span><strong>{fmt(w.air?.pm25??null,' µg/m³',1)}</strong></div><div><span>PM10</span><strong>{fmt(w.air?.pm10??null,' µg/m³',1)}</strong></div></div></Panel>
 <SunPanel weather={w}/></div>
 <section id="map" className="scroll-target"><Panel title="Weather map" sub={apiKey?'Explore the location and OpenWeatherMap layers':'Explore location · add an OpenWeatherMap key for weather overlays'} action={<button className="button secondary small" onClick={()=>setSettings(true)}><Settings2 size={14}/> Layers setup</button>}><Suspense fallback={<div className="map-container empty">Loading map…</div>}><WeatherMap place={place} apiKey={apiKey}/></Suspense></Panel></section>
 <footer className="footer"><span>Weather: {w.provider==='demo'?'Illustrative demo values (not live)':actualSource} · Air quality: {w.air?w.air.scale:'Unavailable'}</span><span>Map © OpenStreetMap contributors</span></footer>
 </main></div>
 {settings&&<Settings provider={provider} apiKey={apiKey} theme={theme} unit={unit} onClose={()=>setSettings(false)} onSave={(p,k,t,u)=>{setProvider(p);setApiKey(k);setKey(k);setTheme(t);setUnit(u);setSettings(false);setRefresh(n=>n+1);setToast('Settings saved')}}/>}
 <AnimatePresence>{toast&&<motion.div className="toast" role="status" initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} exit={{opacity:0,y:15}}>{toast}</motion.div>}</AnimatePresence>
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>);
