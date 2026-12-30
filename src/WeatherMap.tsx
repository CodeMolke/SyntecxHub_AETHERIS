import {useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type {Place} from './weather';
import {Layers,MapPin} from 'lucide-react';
export default function WeatherMap({place,apiKey}:{place:Place,apiKey:string}){
 const box=useRef<HTMLDivElement>(null);const map=useRef<L.Map|null>(null);const marker=useRef<L.CircleMarker|null>(null);const overlay=useRef<L.TileLayer|null>(null);
 const [layer,setLayer]=useState('base'),[tileError,setTileError]=useState(false);
 useEffect(()=>{
 if(!box.current)return;
 const m=L.map(box.current,{zoomControl:true,scrollWheelZoom:false,attributionControl:true}).setView([place.lat,place.lon],8);map.current=m;
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).on('tileerror',()=>setTileError(true)).addTo(m);
 marker.current=L.circleMarker([place.lat,place.lon],{color:'#fff',weight:3,fillColor:'#69d4ef',fillOpacity:1,radius:8}).addTo(m);
 const ro=new ResizeObserver(()=>m.invalidateSize());ro.observe(box.current);
 return()=>{ro.disconnect();m.remove();map.current=null;marker.current=null;overlay.current=null};
 },[]);
 useEffect(()=>{if(map.current){map.current.setView([place.lat,place.lon],8);marker.current?.setLatLng([place.lat,place.lon]);}},[place.lat,place.lon]);
 useEffect(()=>{
 const m=map.current;if(!m)return;
 if(overlay.current){m.removeLayer(overlay.current);overlay.current=null;}
 if(apiKey&&layer!=='base'){const url='https://tile.openweathermap.org/map/'+layer+'/{z}/{x}/{y}.png?appid='+encodeURIComponent(apiKey);
 overlay.current=L.tileLayer(url,{opacity:.75,attribution:'&copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'}).on('tileerror',()=>setTileError(true)).addTo(m);}
 },[layer,apiKey]);
 return <div className="map-wrap"><div ref={box} className="map-container" aria-label={'Interactive map centered on '+place.name}/><div className="map-label"><MapPin size={13}/>{place.name}</div><label className="map-layer"><Layers size={13}/><select value={layer} onChange={e=>{setLayer(e.target.value);setTileError(false)}} aria-label="Map layer"><option value="base">Base map</option><option value="clouds_new" disabled={!apiKey}>Cloud cover</option><option value="precipitation_new" disabled={!apiKey}>Precipitation</option><option value="temp_new" disabled={!apiKey}>Temperature</option><option value="wind_new" disabled={!apiKey}>Wind speed</option></select></label>{tileError&&<div className="map-error">Some map tiles could not load. Check connectivity or API access.</div>}</div>;
}
