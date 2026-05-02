import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getDashboardStats, getETA, getOrders } from "../api";

const makeIcon = (html) => L.divIcon({ html, className: "", iconAnchor: [11, 11] });

export default function Dashboard() {
  const [stats, setStats]   = useState({});
  const [etas, setEtas]     = useState([]);
  const [orders, setOrders] = useState([]);
  const [alerts, setAlerts] = useState([
    { type:"warning", icon:"⚠️", text:"Driver D-04 is 18 min behind schedule on Route R-12", time:"2 minutes ago" },
    { type:"error",   icon:"🚨", text:"Order #ORD-1047 delivery failed — customer not home",  time:"11 minutes ago" },
    { type:"info",    icon:"ℹ️", text:"Warehouse Zone B picking route optimized — saved 14 min", time:"34 minutes ago" },
  ]);

  useEffect(() => {
    getDashboardStats().then(r => setStats(r.data)).catch(() => {});
    getETA().then(r => setEtas(r.data)).catch(() => {});
    getOrders().then(r => setOrders(r.data.slice(0, 6))).catch(() => {});
  }, []);

  const routeCoords = [[13.0297,77.5199],[12.9784,77.6408],[12.9698,77.7499],[12.9352,77.6245],[12.9279,77.5937],[12.9165,77.6101]];

  return (
    <>
      {/* Stats */}
      <div className="stats-grid">
        {[
          { icon:"📦", color:"blue",   value: stats.total_orders || 1284, label:"Total Orders Today",   change:"▲ 12% vs yesterday",   up:true },
          { icon:"✅", color:"green",  value: stats.delivered    || 947,  label:"Delivered",             change:`▲ ${stats.success_rate||73.7}% success rate`, up:true },
          { icon:"🚚", color:"orange", value: stats.in_transit   || 287,  label:"In Transit",            change:`▼ ${stats.delayed||4} delayed`, up:false },
          { icon:"⏱️", color:"purple", value: "24 min",                   label:"Avg ETA Accuracy",      change:"▲ 3 min better",        up:true },
        ].map((s,i) => (
          <div className="stat-card" key={i}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div className={`stat-change ${s.up?"up":"down"}`}>{s.change}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-3">
        {/* Mini Map */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🗺️ Live Delivery Map</span>
          </div>
          <MapContainer center={[12.9716,77.5946]} zoom={11} style={{height:340,borderRadius:10}} attributionControl={false}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
            <Polyline positions={routeCoords} pathOptions={{color:"#38bdf8",weight:3,dashArray:"8,4"}}/>
            <Marker position={[13.0297,77.5199]} icon={makeIcon('<div style="background:#1d4ed8;color:white;padding:3px 7px;border-radius:6px;font-size:11px;font-weight:700">🏭 WH-A</div>')}>
              <Popup>Warehouse A</Popup>
            </Marker>
            {[[12.9352,77.6245,"D-01"],[12.9784,77.6408,"D-02"],[12.9698,77.7499,"D-04"],[12.9165,77.6101,"D-06"]].map(([lat,lng,id]) => (
              <Marker key={id} position={[lat,lng]} icon={makeIcon(`<div style="background:#38bdf8;color:#0f172a;padding:2px 6px;border-radius:20px;font-size:10px;font-weight:700">🚚 ${id}</div>`)}>
                <Popup>Driver {id}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Alerts */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🔔 Live Alerts</span>
            <button className="card-action" data-testid="clear-alerts-btn" onClick={() => setAlerts([])}>Clear All</button>
          </div>
          {alerts.length === 0
            ? <div style={{color:"#475569",textAlign:"center",padding:"20px"}}>No active alerts 🎉</div>
            : alerts.map((a,i) => (
              <div className={`alert-item ${a.type}`} key={i}>
                <span style={{fontSize:"1.1rem"}}>{a.icon}</span>
                <div><div className="alert-text">{a.text}</div><div className="alert-time">{a.time}</div></div>
              </div>
            ))
          }
        </div>
      </div>

      <div className="grid-2">
        {/* ETA */}
        <div className="card">
          <div className="card-header"><span className="card-title">⏱️ ETA Predictions</span></div>
          {(etas.length ? etas : [
            {order_code:"ORD-1052",destination:"Koramangala",  eta:"14 min", is_late:false},
            {order_code:"ORD-1053",destination:"Indiranagar",  eta:"22 min", is_late:false},
            {order_code:"ORD-1048",destination:"Whitefield",   eta:"+18 min late", is_late:true},
            {order_code:"ORD-1055",destination:"HSR Layout",   eta:"37 min", is_late:false},
            {order_code:"ORD-1056",destination:"Electronic City",eta:"51 min",is_late:false},
          ]).map((e,i) => (
            <div className={`eta-item ${e.is_late?"late":"ontime"}`} key={i}>
              <div>
                <div className="eta-order">#{e.order_code}</div>
                <div className="eta-dest">📍 {e.destination}</div>
              </div>
              <div className="eta-time" style={e.is_late?{color:"#ef4444"}:{}}>{e.eta}</div>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div className="card-header"><span className="card-title">📦 Recent Orders</span></div>
          <table>
            <thead><tr><th>Order ID</th><th>Destination</th><th>Status</th></tr></thead>
            <tbody>
              {(orders.length ? orders : [
                {order_code:"ORD-1056",destination:"Electronic City",status:"transit"},
                {order_code:"ORD-1055",destination:"HSR Layout",     status:"transit"},
                {order_code:"ORD-1054",destination:"Jayanagar",      status:"delivered"},
                {order_code:"ORD-1053",destination:"Indiranagar",    status:"transit"},
                {order_code:"ORD-1052",destination:"Koramangala",    status:"delivered"},
                {order_code:"ORD-1047",destination:"Whitefield",     status:"delayed"},
              ]).map((o,i) => (
                <tr key={i}>
                  <td style={{fontWeight:600,color:"#f1f5f9"}}>#{o.order_code}</td>
                  <td>{o.destination}</td>
                  <td><span className={`status ${o.status}`}>{o.status==="transit"?"In Transit":o.status.charAt(0).toUpperCase()+o.status.slice(1)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
