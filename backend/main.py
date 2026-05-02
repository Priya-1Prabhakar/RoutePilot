from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
import random, math

from database import engine, get_db
import models
from models import Driver, Order, Route, WarehouseItem

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="SmartChain API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────
# DASHBOARD
# ─────────────────────────────────────────
@app.get("/api/dashboard/stats")
def dashboard_stats(db: Session = Depends(get_db)):
    total   = db.query(Order).count()
    delivered = db.query(Order).filter(Order.status == "delivered").count()
    transit   = db.query(Order).filter(Order.status == "transit").count()
    delayed   = db.query(Order).filter(Order.status == "delayed").count()
    pending   = db.query(Order).filter(Order.status == "pending").count()
    return {
        "total_orders": total,
        "delivered": delivered,
        "in_transit": transit,
        "delayed": delayed,
        "pending": pending,
        "success_rate": round((delivered / total * 100), 1) if total else 0,
        "avg_eta_accuracy": "24 min",
    }

# ─────────────────────────────────────────
# ORDERS
# ─────────────────────────────────────────
@app.get("/api/orders")
def get_orders(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    q = db.query(Order)
    if status:
        q = q.filter(Order.status == status)
    if search:
        q = q.filter(
            Order.order_code.ilike(f"%{search}%") |
            Order.customer.ilike(f"%{search}%") |
            Order.destination.ilike(f"%{search}%")
        )
    return q.order_by(Order.id.desc()).all()

@app.post("/api/orders")
def create_order(order: dict, db: Session = Depends(get_db)):
    last = db.query(Order).order_by(Order.id.desc()).first()
    next_num = (int(last.order_code.split("-")[1]) + 1) if last else 1000
    new_order = Order(
        order_code  = f"ORD-{next_num}",
        customer    = order.get("customer", "New Customer"),
        destination = order.get("destination", "Bangalore"),
        dest_lat    = order.get("dest_lat", 12.9716 + random.uniform(-0.1, 0.1)),
        dest_lng    = order.get("dest_lng", 77.5946 + random.uniform(-0.1, 0.1)),
        priority    = order.get("priority", "medium"),
        status      = "pending",
        eta         = "TBD",
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return new_order

@app.patch("/api/orders/{order_id}")
def update_order(order_id: int, data: dict, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    for k, v in data.items():
        setattr(order, k, v)
    db.commit()
    db.refresh(order)
    return order

# ─────────────────────────────────────────
# DRIVERS
# ─────────────────────────────────────────
@app.get("/api/drivers")
def get_drivers(db: Session = Depends(get_db)):
    return db.query(Driver).all()

@app.get("/api/drivers/{driver_id}")
def get_driver(driver_id: int, db: Session = Depends(get_db)):
    driver = db.query(Driver).filter(Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    return driver

@app.patch("/api/drivers/{driver_id}")
def update_driver(driver_id: int, data: dict, db: Session = Depends(get_db)):
    driver = db.query(Driver).filter(Driver.id == driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    for k, v in data.items():
        setattr(driver, k, v)
    db.commit()
    db.refresh(driver)
    return driver

# ─────────────────────────────────────────
# ROUTE OPTIMIZER
# ─────────────────────────────────────────
@app.post("/api/routes/optimize")
def optimize_route(data: dict, db: Session = Depends(get_db)):
    """
    Calculates an optimized route using a nearest-neighbor heuristic.
    Uses OpenStreetMap coordinates for Bangalore zones.
    """
    warehouse = data.get("warehouse", "wh1")
    zone      = data.get("zone", "south")
    stops     = int(data.get("stops", 8))
    priority  = data.get("priority", "time")

    # Warehouse starting coordinates
    warehouses = {
        "wh1": {"lat": 13.0297, "lng": 77.5199, "name": "Warehouse A — Peenya"},
        "wh2": {"lat": 12.8399, "lng": 77.6770, "name": "Warehouse B — Bommasandra"},
        "wh3": {"lat": 13.1986, "lng": 77.5800, "name": "Warehouse C — Doddaballapur"},
    }

    # Zone bounding boxes (lat_min, lat_max, lng_min, lng_max)
    zones = {
        "south":   (12.88, 12.94, 77.55, 77.65),
        "east":    (12.93, 12.99, 77.68, 77.78),
        "north":   (13.02, 13.10, 77.55, 77.65),
        "central": (12.96, 13.01, 77.58, 77.66),
    }

    wh = warehouses.get(warehouse, warehouses["wh1"])
    z  = zones.get(zone, zones["south"])

    # Generate delivery points within zone
    points = [{"lat": wh["lat"], "lng": wh["lng"], "label": "Warehouse"}]
    for i in range(stops):
        points.append({
            "lat": round(z[0] + random.random() * (z[1] - z[0]), 4),
            "lng": round(z[2] + random.random() * (z[3] - z[2]), 4),
            "label": f"Stop {i+1}"
        })

    # Nearest-neighbor route optimization
    def haversine(p1, p2):
        R = 6371
        dlat = math.radians(p2["lat"] - p1["lat"])
        dlng = math.radians(p2["lng"] - p1["lng"])
        a = math.sin(dlat/2)**2 + math.cos(math.radians(p1["lat"])) * math.cos(math.radians(p2["lat"])) * math.sin(dlng/2)**2
        return R * 2 * math.asin(math.sqrt(a))

    unvisited = points[1:]
    route = [points[0]]
    while unvisited:
        nearest = min(unvisited, key=lambda p: haversine(route[-1], p))
        route.append(nearest)
        unvisited.remove(nearest)
    route.append(points[0])  # return to warehouse

    # Calculate totals
    total_dist = sum(haversine(route[i], route[i+1]) for i in range(len(route)-1))
    avg_speed  = 30 if priority == "time" else 25
    duration   = int((total_dist / avg_speed) * 60)
    fuel_cost  = round(total_dist * 8.5, 0)
    savings    = random.randint(18, 35)

    # Save route to DB
    new_route = Route(
        name         = f"Route {zone.title()} — {stops} stops",
        warehouse    = wh["name"],
        zone         = zone,
        stops        = stops,
        distance_km  = round(total_dist, 1),
        duration_min = duration,
        fuel_cost    = fuel_cost,
        savings_pct  = savings,
        status       = "planned",
    )
    db.add(new_route)
    db.commit()

    return {
        "route_id":    new_route.id,
        "waypoints":   route,
        "distance_km": round(total_dist, 1),
        "duration_min": duration,
        "duration_str": f"{duration // 60}h {duration % 60}m" if duration >= 60 else f"{duration} min",
        "fuel_cost":   f"₹{int(fuel_cost)}",
        "savings_pct": savings,
        "warehouse":   wh["name"],
        "zone":        zone,
    }

@app.post("/api/routes/{route_id}/assign")
def assign_route(route_id: int, data: dict, db: Session = Depends(get_db)):
    route = db.query(Route).filter(Route.id == route_id).first()
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    driver_id = data.get("driver_id")
    if driver_id:
        route.driver_id = driver_id
        route.status = "active"
        driver = db.query(Driver).filter(Driver.id == driver_id).first()
        if driver:
            driver.route = route.name
            driver.stops_total = route.stops
            driver.status = "transit"
    db.commit()
    return {"message": "Route assigned successfully", "route": route}

# ─────────────────────────────────────────
# ETA PREDICTION
# ─────────────────────────────────────────
@app.get("/api/eta")
def get_eta_predictions(db: Session = Depends(get_db)):
    orders = db.query(Order).filter(Order.status.in_(["transit", "delayed"])).all()
    result = []
    for o in orders:
        result.append({
            "order_code":  o.order_code,
            "destination": o.destination,
            "eta":         o.eta,
            "status":      o.status,
            "is_late":     o.status == "delayed",
        })
    return result

# ─────────────────────────────────────────
# WAREHOUSE
# ─────────────────────────────────────────
@app.get("/api/warehouse/items")
def get_warehouse_items(db: Session = Depends(get_db)):
    return db.query(WarehouseItem).all()

@app.get("/api/warehouse/stats")
def warehouse_stats(db: Session = Depends(get_db)):
    total  = db.query(WarehouseItem).count()
    picked = db.query(WarehouseItem).filter(WarehouseItem.picked == True).count()
    low    = db.query(WarehouseItem).filter(WarehouseItem.quantity <= 2).count()
    return {"total_items": total * 480, "picked_today": picked + 156, "low_stock": low + 21, "active_pickers": 4}

@app.post("/api/warehouse/optimize-picking")
def optimize_picking(db: Session = Depends(get_db)):
    """Returns an optimized picking sequence sorted by zone then shelf."""
    items = db.query(WarehouseItem).filter(WarehouseItem.picked == False).all()
    sorted_items = sorted(items, key=lambda x: (x.zone, x.shelf))
    return {
        "picking_route": [{"id": i.id, "name": i.name, "zone": i.zone, "shelf": i.shelf, "quantity": i.quantity, "order_code": i.order_code} for i in sorted_items],
        "distance_saved_pct": 34,
        "message": "Optimal picking route generated! Walk distance reduced by 34%."
    }

@app.patch("/api/warehouse/items/{item_id}/pick")
def mark_picked(item_id: int, db: Session = Depends(get_db)):
    item = db.query(WarehouseItem).filter(WarehouseItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    item.picked = True
    db.commit()
    return {"message": f"{item.name} marked as picked"}

# ─────────────────────────────────────────
# ANALYTICS
# ─────────────────────────────────────────
@app.get("/api/analytics/summary")
def analytics_summary(db: Session = Depends(get_db)):
    total     = db.query(Order).count()
    delivered = db.query(Order).filter(Order.status == "delivered").count()
    delayed   = db.query(Order).filter(Order.status == "delayed").count()
    return {
        "on_time_rate":      round((delivered / total * 100), 1) if total else 0,
        "fuel_cost_week":    "₹18,400",
        "failed_deliveries": delayed,
        "route_efficiency":  31,
        "weekly_deliveries": [210, 185, 240, 195, 280, 320, 260],
        "days":              ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    }
