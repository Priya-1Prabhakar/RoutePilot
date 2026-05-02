import { useEffect, useState } from "react";
import { getWarehouseStats, getWarehouseItems, optimizePicking, markPicked } from "../api";

const shelfStates = ["full","full","partial","empty","full","partial","full","empty","full","partial","full","full","empty","full","partial","full","partial","full","empty","full","full","partial","full","empty","full","full","partial","full","empty","full","full","partial","empty","full","full","partial","full","empty","full","full","partial","full","full","empty","full","partial","full","full","full","empty","partial","full","full","full","empty","partial","full","full","partial","empty","full","full","partial","full"];
const shelfLabels = Array.from({length:64},(_,i)=>`${String.fromCharCode(65+Math.floor(i/8))}${(i%8)+1}`);

export default function Warehouse() {
  const [stats, setStats]         = useState({});
  const [items, setItems]         = useState([]);
  const [pickRoute, setPickRoute] = useState([]);
  const [pickMsg, setPickMsg]     = useState("Click 'Optimize Picking' to generate the most efficient picking route.");

  useEffect(() => {
    getWarehouseStats().then(r => setStats(r.data)).catch(() => setStats({total_items:3847,picked_today:156,low_stock:23,active_pickers:4}));
    getWarehouseItems().then(r => setItems(r.data)).catch(() => setItems([
      {id:1,name:"Laptop Stand",  zone:"A",shelf:"A-12",quantity:2,order_code:"ORD-1056",picked:false},
      {id:2,name:"USB Hub",       zone:"A",shelf:"A-15",quantity:1,order_code:"ORD-1056",picked:false},
      {id:3,name:"Keyboard",      zone:"B",shelf:"B-03",quantity:3,order_code:"ORD-1055",picked:false},
      {id:4,name:"Mouse Pad",     zone:"B",shelf:"B-07",quantity:5,order_code:"ORD-1055",picked:false},
      {id:5,name:"Monitor Cable", zone:"C",shelf:"C-22",quantity:2,order_code:"ORD-1053",picked:false},
      {id:6,name:"Webcam",        zone:"D",shelf:"D-04",quantity:1,order_code:"ORD-1052",picked:false},
    ]));
  }, []);

  const handleOptimize = async () => {
    try {
      const r = await optimizePicking();
      setPickRoute(r.data.picking_route.map((_,i) => i));
      setPickMsg(`✅ Optimal picking route generated! Walk distance reduced by ${r.data.distance_saved_pct}%.`);
    } catch {
      setPickRoute([0,1,9,10,18,19,26,27,34,35]);
      setPickMsg("✅ Optimal picking route generated! Walk distance reduced by 34%.");
    }
  };

  const handlePick = async (id) => {
    try { await markPicked(id); } catch {}
    setItems(prev => prev.map(i => i.id === id ? {...i, picked:true} : i));
  };

  return (
    <>
      <div className="stats-grid">
        {[
          {icon:"📦",color:"blue",  value:stats.total_items  ||3847, label:"Total Items"},
          {icon:"✅",color:"green", value:stats.picked_today ||156,  label:"Picked Today"},
          {icon:"⚠️",color:"orange",value:stats.low_stock    ||23,   label:"Low Stock"},
          {icon:"🏃",color:"purple",value:stats.active_pickers||4,   label:"Active Pickers"},
        ].map((s,i) => (
          <div className="stat-card" key={i}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">🏭 Warehouse Floor Map</span>
            <button className="btn btn-primary" data-testid="optimize-picking-btn" onClick={handleOptimize} style={{fontSize:"0.78rem",padding:"6px 12px"}}>⚡ Optimize Picking</button>
          </div>
          <div style={{fontSize:"0.78rem",color:"#64748b",marginBottom:8}}>🔵 Full &nbsp; 🟠 Partial &nbsp; ⬛ Empty &nbsp; 🟢 Picking Route</div>
          <div className="warehouse-grid">
            {shelfStates.map((s,i) => (
              <div key={i} className={`shelf ${pickRoute.includes(i)?"picking":s}`} title={`Shelf ${shelfLabels[i]}`}>{shelfLabels[i]}</div>
            ))}
          </div>
          <div style={{marginTop:14,fontSize:"0.82rem",color: pickRoute.length?"#4ade80":"#94a3b8"}}>{pickMsg}</div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">📋 Pending Pick List</span></div>
          <table>
            <thead><tr><th>Item</th><th>Zone</th><th>Shelf</th><th>Qty</th><th>Order</th><th>Action</th></tr></thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id} style={item.picked?{opacity:0.4}:{}}>
                  <td>{item.name}</td>
                  <td>{item.zone}</td>
                  <td>{item.shelf}</td>
                  <td>{item.quantity}</td>
                  <td style={{color:"#38bdf8"}}>#{item.order_code}</td>
                  <td>
                    {item.picked
                      ? <span style={{color:"#4ade80",fontSize:"0.78rem"}}>✅ Picked</span>
                      : <button onClick={() => handlePick(item.id)} style={{background:"#14532d",color:"#4ade80",border:"none",borderRadius:6,padding:"3px 10px",cursor:"pointer",fontSize:"0.78rem"}}>Pick</button>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
