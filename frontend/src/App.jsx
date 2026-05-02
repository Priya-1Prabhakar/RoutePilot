import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout    from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import LiveMap   from "./pages/LiveMap";
import Orders    from "./pages/Orders";
import RouteOptimizer from "./pages/RouteOptimizer";
import Warehouse from "./pages/Warehouse";
import Drivers   from "./pages/Drivers";
import Analytics from "./pages/Analytics";
import "./index.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index        element={<Dashboard />} />
          <Route path="map"       element={<LiveMap />} />
          <Route path="orders"    element={<Orders />} />
          <Route path="routes"    element={<RouteOptimizer />} />
          <Route path="warehouse" element={<Warehouse />} />
          <Route path="drivers"   element={<Drivers />} />
          <Route path="analytics" element={<Analytics />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
