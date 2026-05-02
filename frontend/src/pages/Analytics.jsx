import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { getAnalytics } from "../api";

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getAnalytics().then(r => setData(r.data)).catch(() => setData({
      on_time_rate:94.2, fuel_cost_week:"₹18,400", failed_deliveries:47, route_efficiency:31,
      weekly_deliveries:[210,185,240,195,280,320,260],
      days:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
    }));
  }, []);

  if (!data) return <div style={{color:"#64748b",padding:40}}>Loading analytics...</div>;

  const chartData = data.days.map((d,i) => ({ day:d, deliveries:data.weekly_deliveries[i] }));

  return (
    <>
      <div className="stats-grid">
        {[
          {icon:"📈",color:"green",  value:`${data.on_time_rate}%`,    label:"On-Time Rate (Week)",      change:"▲ 2.1%", up:true},
          {icon:"💰",color:"blue",   value:data.fuel_cost_week,         label:"Fuel Cost (Week)",         change:"▼ 8% saved", up:false},
          {icon:"🔄",color:"orange", value:data.failed_deliveries,      label:"Failed Deliveries",        change:"▼ 12 less", up:false},
          {icon:"⚡",color:"purple", value:`${data.route_efficiency}%`, label:"Route Efficiency Gain",    change:"▲ vs manual", up:true},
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

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><span className="card-title">📊 Deliveries This Week</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{top:10,right:10,left:-20,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155"/>
              <XAxis dataKey="day" tick={{fill:"#64748b",fontSize:12}}/>
              <YAxis tick={{fill:"#64748b",fontSize:12}}/>
              <Tooltip contentStyle={{background:"#1e293b",border:"1px solid #334155",borderRadius:8,color:"#e2e8f0"}}/>
              <Bar dataKey="deliveries" fill="#38bdf8" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">📦 Delivery Status Breakdown</span></div>
          <div style={{display:"flex",flexDirection:"column",gap:14,marginTop:8}}>
            {[
              {label:"✅ Delivered",  pct:73.7, color1:"#22c55e", color2:"#4ade80"},
              {label:"🚚 In Transit", pct:22.4, color1:"#3b82f6", color2:"#60a5fa"},
              {label:"❌ Failed/Delayed",pct:3.9,color1:"#ef4444",color2:"#f87171"},
            ].map((s,i) => (
              <div key={i}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.82rem",marginBottom:4}}>
                  <span style={{color:s.color2}}>{s.label}</span>
                  <span style={{color:"#94a3b8"}}>{s.pct}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{width:`${s.pct}%`,background:`linear-gradient(90deg,${s.color1},${s.color2})`}}></div>
                </div>
              </div>
            ))}
          </div>

          <div style={{marginTop:24}}>
            <div style={{fontWeight:600,color:"#f1f5f9",marginBottom:12,fontSize:"0.9rem"}}>Top Performing Routes</div>
            {[
              {route:"Route R-07 (South Zone)", info:"Avg 98% on-time", color:"#22c55e", badge:"⭐ Best"},
              {route:"Route R-03 (Central)",    info:"Avg 96% on-time", color:"#38bdf8", badge:"2nd"},
              {route:"Route R-12 (Whitefield)", info:"Avg 81% on-time", color:"#f87171", badge:"⚠️ Fix"},
            ].map((r,i) => (
              <div className={`eta-item ${i===2?"late":"ontime"}`} key={i}>
                <div><div className="eta-order">{r.route}</div><div className="eta-dest">{r.info}</div></div>
                <div style={{color:r.color,fontWeight:700}}>{r.badge}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
