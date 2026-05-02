import { useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { optimizeRoute } from "../api";

const makeIcon = (html) => L.divIcon({ html, className: "", iconAnchor: [11, 11] });

function FitBounds({ waypoints }) {
  const map = useMap();
  if (waypoints.length > 1) {
    const bounds = waypoints.map(p => [p.lat, p.lng]);
    map.fitBounds(bounds, { padding: [30, 30] });
  }
  return null;
}

export default function RouteOptimizer() {
  const [form, setForm] = useState({ warehouse:"wh1", zone:"south", stops:8, priority:"time" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleOptimize = async () => {
    setLoading(true);
    try {
      const r = await optimizeRoute(form);
      setResult(r.data);
    } catch {
      alert("Backend not running. Start it with: cd backend && python -m uvicorn main:app --reload");
    }
    setLoading(false);
  };

  const waypoints = result?.waypoints || [];
  const polyline  = waypoints.map(p => [p.lat, p.lng]);

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header"><span className="card-title">🛣️ Route Optimizer</span></div>

        <div className="form-group">
          <label>Starting Warehouse</label>
          <select data-testid="route-start-select" value={form.warehouse} onChange={e => setForm({...form,warehouse:e.target.value})}>
            <option value="wh1">Warehouse A — Peenya Industrial Area</option>
            <option value="wh2">Warehouse B — Bommasandra</option>
            <option value="wh3">Warehouse C — Doddaballapur</option>
          </select>
        </div>
        <div className="form-group">
          <label>Delivery Zone</label>
          <select data-testid="route-zone-select" value={form.zone} onChange={e => setForm({...form,zone:e.target.value})}>
            <option value="south">South Bangalore</option>
            <option value="east">East Bangalore (Whitefield)</option>
            <option value="north">North Bangalore (Hebbal)</option>
            <option value="central">Central (MG Road, Indiranagar)</option>
          </select>
        </div>
        <div className="form-group">
          <label>Number of Stops</label>
          <input type="number" data-testid="route-stops-input" value={form.stops} min={1} max={30} onChange={e => setForm({...form,stops:parseInt(e.target.value)})}/>
        </div>
        <div className="form-group">
          <label>Optimization Priority</label>
          <select data-testid="route-priority-select" value={form.priority} onChange={e => setForm({...form,priority:e.target.value})}>
            <option value="time">Fastest Time</option>
            <option value="distance">Shortest Distance</option>
            <option value="fuel">Lowest Fuel Cost</option>
          </select>
        </div>
        <button className="btn btn-primary" data-testid="optimize-route-btn" onClick={handleOptimize} disabled={loading} style={{width:"100%"}}>
          {loading ? "⏳ Optimizing..." : "⚡ Optimize Route"}
        </button>

        {result && (
          <div style={{marginTop:20,background:"#0f172a",borderRadius:10,padding:16,border:"1px solid #334155"}}>
            <div style={{fontSize:"0.9rem",fontWeight:600,color:"#4ade80",marginBottom:12}}>✅ Optimized Route Generated</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
              {[
                {val:result.distance_km+" km",  label:"Total Distance",  color:"#38bdf8"},
                {val:result.duration_str,        label:"Est. Duration",   color:"#a78bfa"},
                {val:result.savings_pct+"%",     label:"Time Saved",      color:"#4ade80"},
                {val:result.fuel_cost,           label:"Est. Fuel Cost",  color:"#fb923c"},
              ].map((s,i) => (
                <div key={i} style={{textAlign:"center",padding:10,background:"#1e293b",borderRadius:8}}>
                  <div style={{fontSize:"1.4rem",fontWeight:700,color:s.color}}>{s.val}</div>
                  <div style={{fontSize:"0.75rem",color:"#64748b"}}>{s.label}</div>
                </div>
              ))}
            </div>
            <button className="btn btn-success" data-testid="assign-route-btn" style={{width:"100%",fontSize:"0.85rem"}}
              onClick={() => alert("✅ Route assigned to next available driver!")}>
              📋 Assign to Driver
            </button>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">🗺️ Route Preview</span></div>
        {waypoints.length > 0 ? (
          <MapContainer center={[12.9716,77.5946]} zoom={11} style={{height:460,borderRadius:10}} attributionControl={false}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
            <FitBounds waypoints={waypoints}/>
            <Polyline positions={polyline} pathOptions={{color:"#4ade80",weight:4,opacity:0.85}}/>
            {waypoints.map((p,i) => (
              <Marker key={i} position={[p.lat,p.lng]}
                icon={makeIcon(`<div style="background:${i===0?"#1d4ed8":"#16a34a"};color:white;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700">${i===0?"🏭":i}</div>`)}>
              </Marker>
            ))}
          </MapContainer>
        ) : (
          <div style={{height:460,borderRadius:10,background:"#0f172a",display:"flex",alignItems:"center",justifyContent:"center",color:"#475569",fontSize:"0.9rem",border:"1px solid #334155"}}>
            Click "Optimize Route" to see the route on the map
          </div>
        )}
      </div>
    </div>
  );
}
