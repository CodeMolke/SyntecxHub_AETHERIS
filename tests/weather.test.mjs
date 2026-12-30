import test from 'node:test';
import assert from 'node:assert/strict';
import {cities,airLabel,temp,timeOf,wmo,owCondition,localISO,demoWeather,normalizeMeteo,normalizeOW,samePlace,fetchWeather,findCities} from '../src/weather.ts';
const place=cities[0];
const date='2026-06-15';
const t=i=>date+'T'+String(i).padStart(2,'0')+':00';
const mockMeteo={
 timezone:'Asia/Kolkata',
 current:{time:t(13),temperature_2m:29,apparent_temperature:31,relative_humidity_2m:65,is_day:1,weather_code:2,cloud_cover:46,surface_pressure:970,wind_speed_10m:15,wind_direction_10m:225},
 hourly:{time:Array.from({length:24},(_,i)=>t(i)),temperature_2m:Array(24).fill(29),precipitation_probability:Array(24).fill(24),weather_code:Array(24).fill(2),visibility:Array(24).fill(10000),uv_index:Array(24).fill(6),is_day:Array(24).fill(1)},
 daily:{time:[date,'2026-06-16','2026-06-17','2026-06-18','2026-06-19','2026-06-20'],temperature_2m_min:[20,21,22,21,20,19],temperature_2m_max:[32,33,31,30,31,30],weather_code:[2,3,61,0,2,3],precipitation_probability_max:[25,30,70,0,10,20],sunrise:Array(6).fill(t(6)),sunset:Array(6).fill(t(19))}
};
const unix=Date.parse('2026-06-15T07:30:00Z')/1000;
const current={dt:unix,timezone:19800,main:{temp:29,feels_like:31,temp_min:27,temp_max:31,pressure:1010,humidity:65},weather:[{id:803,description:'broken clouds',icon:'04d'}],clouds:{all:75},wind:{speed:4,deg:180},visibility:10000,sys:{sunrise:unix-25000,sunset:unix+22000,country:'IN'}};
const forecast={city:{timezone:19800},list:Array.from({length:40},(_,i)=>({...current,dt:unix+(i+1)*10800,pop:.4}))};
test('temperature conversion and time labels',()=>{assert.equal(temp(0,'F'),32);assert.equal(temp(25,'F'),77);assert.equal(timeOf(t(0)),'12:00 AM');assert.equal(timeOf(t(13)),'1:00 PM');assert.equal(localISO(unix,19800),t(13))});
test('weather code mappings',()=>{assert.equal(wmo(95).condition,'storm');assert.equal(wmo(73).condition,'snow');assert.equal(wmo(45).condition,'fog');assert.equal(owCondition(501,'moderate rain').description,'Moderate rain');assert.equal(owCondition(800,'clear sky').condition,'clear')});
test('AQI scales remain separate',()=>{assert.equal(airLabel({index:3,scale:'OWM AQI',pm25:null,pm10:null}).label,'Moderate');assert.equal(airLabel({index:42,scale:'US AQI',pm25:null,pm10:null}).label,'Good');assert.equal(airLabel(null).label,'Unavailable')});
test('Open-Meteo normalizer handles forecasts and AQI',()=>{const w=normalizeMeteo(mockMeteo,{current:{us_aqi:42,pm2_5:10,pm10:20}},place);assert.equal(w.provider,'open-meteo');assert.equal(w.hours[0].time,t(13));assert.equal(w.visibility,10);assert.equal(w.days.length,5);assert.equal(w.air.index,42);assert.equal(w.uv,6)});
test('OpenWeather normalizer uses local timezone, km/h and 3-hour sampling',()=>{const w=normalizeOW(current,forecast,{list:[{main:{aqi:2},components:{pm2_5:10,pm10:20}}]},place);assert.equal(w.timezone,'UTC+05:30');assert.equal(w.localTime,t(13));assert.equal(w.wind,14.4);assert.equal(w.step,3);assert.equal(w.hours.length,8);assert.equal(w.days.length,5);assert.equal(w.air.scale,'OWM AQI');assert.equal(w.uv,null)});
test('demo is explicitly marked and works without network',async()=>{const w=await fetchWeather(place,'demo','');assert.equal(w.provider,'demo');assert.equal(w.days.length,5);assert.equal(w.hours.length,24);assert.equal(demoWeather(place,'rain').condition,'rain');assert.equal((await findCities('Mumbai','demo',''))[0].name,'Mumbai');assert.equal(samePlace(place,{...place,id:'x'}),true)});
test('missing OpenWeather API key rejects',async()=>{await assert.rejects(()=>fetchWeather(place,'openweather',''),/key/)});
