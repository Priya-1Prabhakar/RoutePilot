import { useEffect, useState } from "react";
import { getDrivers } from "../api";

const colors = ["#38bdf8","#a78bfa","#4ade80","#f87171","#fb923c","#fbbf24","#34d399","#60a5fa"];

const fallback = [
  {id:1,name:"Arjun Sharma", vehicle:"KA-01-AB-1234",route:"R-07 South Zone",  stops_done:6, stops_total:9,  status:"transit",   eta:"51 min"},
  {id:2,name:"Meena Patel",  vehicle:"KA-02-CD-5678",route:"R-03 Central",     stops_done:8, stops_total:11, status:"transit",   eta:"22 min"},
  {id:3,name:"Kiran Kumar",  vehicle:"KA-03-EF-9012",route:"R-05 West Zone",   stops_done:10,stops_total:10, status:"delivered", eta:"Done"},
  {id:4,name:"Sunil Reddy",  vehicle:"KA-04-GH-3456",route:"R-12 Whitefield",  stops_done:4, stops_total:8,  status:"delayed",   eta:"+18 min"},
  {id:5,name:"Deepa Nair",   vehicle:"KA-05-IJ-7890",route:"R-02 Koramangala", stops_done:9, stops_total:9,  status:"delivered", eta:"Done"},
  {id:6,name:"Raj Verma",    vehicle:"KA-06-KL-2345",route:"R-08 South",       stops_done:7, stops_total:10, status:"transit",   eta:"38 min"},
  {id:7,name:"Sita Devi",    vehicle:"KA-07-MN-6789",route:"R-11 North",       stops_done:3, stops_total:8,  status:"pending",   eta:"1h 20m"},
  {id:8,name:"Arun Menon",   vehicle:"KA-08-OP-0123",route:"R-09 Hebbal",      stops_done:2, stops_total:7,  status:"pending",   eta:"1h 45m"},
];

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    getDrivers().then(r => setDrivers(r.data)).catch(() => setDrivers(fallback));
  }, []);

  return (
    <>
      <div className="card" style={{marginBottom:20}}>
        <div className="card-header">
          <span className="card-title">🧑‍✈️ Driver Fleet</span>
          <span style={{fontSize:"0.82rem",color:"#64748b"}}>{drivers.length} drivers active today</span>
        </div>
        <table>
          <thead><tr><th>Driver</th><th>Vehicle</th><th>Current Route</th><th>Stops Done</th><th>Status</th><th>ETA Next</th></tr></thead>
          <tbody>
            {drivers.map((d,i) => (
              <tr key={d.id}>
                <td>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:32,height:32,borderRadius:"50%",background:colors[i%colors.length]+"22",border:`2px solid ${colors[i%colors.length]}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.75rem",fontWeight:700,color:colors[i%colors.length]}}>
                      D-0{d.id}
                    </div>
                    <span style={{color:"#f1f5f9",fontWeight:600}}>{d.name}</span>
                  </div>
                </td>
                <td style={{color:"#64748b",fontSize:"0.82rem"}}>{d.vehicle}</td>
                <td>{d.route}</td>
                <td><span style={{color:"#38bdf8",fontWeight:600}}>{d.stops_done}/{d.stops_total}</span></td>
                <td><span className={`status ${d.status==="delivered"?"delivered":d.status==="delayed"?"delayed":d.status==="pending"?"pending":"transit"}`}>{d.status==="transit"?"In Transit":d.status?.charAt(0).toUpperCase()+d.status?.slice(1)}</span></td>
                <td style={{color:"#38bdf8",fontWeight:600}}>{d.eta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">📊 Driver Performance Today</span></div>
        {drivers.map((d,i) => {
          const pct = Math.round((d.stops_done / (d.stops_total||1)) * 100);
          return (
            <div className="driver-card" key={d.id}>
              <div className="driver-avatar" style={{background:colors[i%colors.length]+"22",color:colors[i%colors.length],border:`2px solid ${colors[i%colors.length]}`}}>
                {d.name.split(" ").map(n=>n[0]).join("")}
              </div>
              <div style={{flex:1}}>
                <div className="driver-name">{d.name}</div>
                <div className="driver-route">{d.route}</div>
                <div className="progress-bar"><div className="progress-fill" style={{width:`${pct}%`,background:`linear-gradient(90deg,${colors[i%colors.length]},${colors[i%colors.length]}88)`}}></div></div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:"1rem",fontWeight:700,color:colors[i%colors.length]}}>{pct}%</div>
                <div style={{fontSize:"0.72rem",color:"#64748b"}}>{d.stops_done}/{d.stops_total} stops</div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
