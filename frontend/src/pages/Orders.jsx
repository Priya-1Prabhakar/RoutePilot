import { useEffect, useState } from "react";
import { getOrders, createOrder } from "../api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const load = () => getOrders({ search, status: statusFilter }).then(r => setOrders(r.data)).catch(() => {});

  useEffect(() => { load(); }, [search, statusFilter]);

  const handleAdd = async () => {
    const customer    = prompt("Customer name:");
    const destination = prompt("Destination:");
    if (!customer || !destination) return;
    await createOrder({ customer, destination, priority: "medium" });
    load();
  };

  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">📦 All Delivery Orders</span>
        <button className="btn btn-primary" data-testid="add-order-btn" onClick={handleAdd} style={{fontSize:"0.82rem",padding:"7px 14px"}}>+ New Order</button>
      </div>
      <div style={{display:"flex",gap:12,marginBottom:16,flexWrap:"wrap"}}>
        <input
          data-testid="order-search-input"
          placeholder="🔍 Search orders..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{background:"#0f172a",border:"1px solid #334155",borderRadius:8,padding:"8px 14px",color:"#e2e8f0",fontSize:"0.88rem",outline:"none",flex:1,minWidth:200}}
        />
        <select
          data-testid="status-filter-select"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{background:"#0f172a",border:"1px solid #334155",borderRadius:8,padding:"8px 14px",color:"#e2e8f0",fontSize:"0.88rem",outline:"none"}}
        >
          <option value="">All Status</option>
          <option value="delivered">Delivered</option>
          <option value="transit">In Transit</option>
          <option value="pending">Pending</option>
          <option value="delayed">Delayed</option>
        </select>
      </div>
      <table>
        <thead>
          <tr><th>Order ID</th><th>Customer</th><th>Destination</th><th>Driver</th><th>Priority</th><th>Status</th><th>ETA</th></tr>
        </thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td style={{fontWeight:600,color:"#f1f5f9"}}>#{o.order_code}</td>
              <td>{o.customer}</td>
              <td>📍 {o.destination}</td>
              <td>{o.driver_name}</td>
              <td><span className={`priority ${o.priority}`}>{o.priority?.toUpperCase()}</span></td>
              <td><span className={`status ${o.status}`}>{o.status==="transit"?"In Transit":o.status?.charAt(0).toUpperCase()+o.status?.slice(1)}</span></td>
              <td style={{color:"#38bdf8",fontWeight:600}}>{o.eta}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
