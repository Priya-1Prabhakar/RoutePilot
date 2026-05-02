import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getDrivers } from "../api";

const makeIcon = (html) => L.divIcon({ html, className: "", iconAnchor: [11, 11] });

const colors = ["#38bdf8","#a78bfa","#4ade80","#f87171","#fb923c","#fbbf24","#34d399","#60a5fa"];

export default function LiveMap() {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    getDrivers().then(r => setDrivers(r.data)).catch(() => {
      setDrivers([
        {id:1,name:"Arjun Sharma", lat:12.9352,lng:77.6245,status:"transit", route:"R-07 South",  stops_done:6,stops_total:9,  eta:"51 min"},
        {id:2,name:"Meena Patel",  lat:12.9784,lng:77.6408,status:"transit", route:"R-03 Central",stops_done:8,stops_total:11, eta:"22 min"},
        {id:4,name:"Sunil Reddy",  lat:12.9698,lng:77.7499,status:"delayed", route:"R-12 Whitefield",stops_done:4,stops_total:8,eta:"+18 min"},
        {id:6,name:"Raj Verma",    lat:13.0358,lng:77.5970,status:"transit", route:"R-08 South",  stops_done:7,stops_total:10, eta:"38 min"},
      ]);
    });
  }, []);

  const routeCoords = [[13.0297,77.5199],[12.9784,77.6408],[12.9698,77.7499],[12.9352,77.6245],[12.9279,77.5937],[12.9165,77.6101]];

  return (
    <>
      <div className="card" style={{marginBottom:20}}>
        <div className="card-header">
          <span className="card-title">🗺️ Live Delivery Map — All Drivers</span>
          <span style={{fontSize:"0.82rem",color:"#64748b"}}>🟢 On Time &nbsp; 🔴 Delayed &nbsp; 🏭 Warehouse &nbsp; 📦 Stop</span>
        </div>
        <MapContainer center={[12.9716,77.5946]} zoom={11} style={{height:480,borderRadius:10}} attributionControl={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
          <Polyline positions={routeCoords} pathOptions={{color:"#38bdf8",weight:3,dashArray:"8,4",opacity:0.7}}/>
          <Marker position={[13.0297,77.5199]} icon={makeIcon('<div style="background:#1d4ed8;color:white;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;white-space:nowrap">🏭 WH-A</div>')}>
            <Popup>Warehouse A — Peenya</Popup>
          </Marker>
          {drivers.map((d,i) => (
            <Marker key={d.id} position={[d.lat,d.lng]}
              icon={makeIcon(`<div style="background:${d.status==="delayed"?"#ef4444":colors[i%colors.length]};color:${d.status==="delayed"?"white":"#0f172a"};padding:3px 7px;border-radius:20px;font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.4)">🚚 ${d.name.split(" ")[0]}</div>`)}>
              <Popup>
                <strong>{d.name}</strong><br/>
                Route: {d.route}<br/>
                Stops: {d.stops_done}/{d.stops_total}<br/>
                ETA: {d.eta}<br/>
                Status: {d.status}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><span className="card-title">Active Drivers</span></div>
          {drivers.filter(d => d.status !== "delivered").map((d,i) => (
            <div className="driver-card" key={d.id}>
              <div className="driver-avatar" style={{background:colors[i%colors.length]+"22",color:colors[i%colors.length],border:`2px solid ${colors[i%colors.length]}`}}>
                {d.name.split(" ").map(n=>n[0]).join("")}
              </div>
              <div style={{flex:1}}>
                <div className="driver-name">{d.name}</div>
                <div className="driver-route">{d.route}</div>
                <div style={{fontSize:"0.78rem",color:"#38bdf8"}}>{d.stops_done}/{d.stops_total} stops • ETA: {d.eta}</div>
              </div>
              <span className={`status ${d.status==="delayed"?"delayed":d.status==="pending"?"pending":"transit"}`} style={{fontSize:"0.7rem"}}>{d.status}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Traffic Conditions</span></div>
          {[
            {road:"Outer Ring Road",   info:"Heavy traffic — 25 min delay", color:"#f59e0b", label:"🟡 Slow"},
            {road:"Hosur Road",        info:"Clear — normal speed",          color:"#22c55e", label:"🟢 Clear"},
            {road:"Whitefield Main Rd",info:"Accident reported — avoid",     color:"#ef4444", label:"🔴 Block"},
            {road:"Bannerghatta Road", info:"Light traffic",                  color:"#22c55e", label:"🟢 Clear"},
          ].map((t,i) => (
            <div className="eta-item" key={i} style={{borderLeftColor:t.color}}>
              <div><div className="eta-order">{t.road}</div><div className="eta-dest">{t.info}</div></div>
              <div style={{color:t.color,fontWeight:700}}>{t.label}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
