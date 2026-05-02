from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from sqlalchemy.sql import func
from database import Base

class Driver(Base):
    __tablename__ = "drivers"
    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String, nullable=False)
    vehicle    = Column(String)
    status     = Column(String, default="available")  # available, transit, delivered, delayed
    lat        = Column(Float, default=12.9716)
    lng        = Column(Float, default=77.5946)
    route      = Column(String, default="")
    stops_done = Column(Integer, default=0)
    stops_total= Column(Integer, default=0)
    eta        = Column(String, default="")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Order(Base):
    __tablename__ = "orders"
    id          = Column(Integer, primary_key=True, index=True)
    order_code  = Column(String, unique=True, index=True)
    customer    = Column(String, nullable=False)
    destination = Column(String, nullable=False)
    dest_lat    = Column(Float, default=12.9716)
    dest_lng    = Column(Float, default=77.5946)
    driver_id   = Column(Integer, nullable=True)
    driver_name = Column(String, default="Unassigned")
    priority    = Column(String, default="medium")   # high, medium, low
    status      = Column(String, default="pending")  # pending, transit, delivered, delayed
    eta         = Column(String, default="")
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

class Route(Base):
    __tablename__ = "routes"
    id           = Column(Integer, primary_key=True, index=True)
    name         = Column(String)
    driver_id    = Column(Integer, nullable=True)
    warehouse    = Column(String)
    zone         = Column(String)
    stops        = Column(Integer, default=0)
    distance_km  = Column(Float, default=0)
    duration_min = Column(Integer, default=0)
    fuel_cost    = Column(Float, default=0)
    savings_pct  = Column(Integer, default=0)
    status       = Column(String, default="planned")  # planned, active, completed
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

class WarehouseItem(Base):
    __tablename__ = "warehouse_items"
    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String, nullable=False)
    zone       = Column(String)
    shelf      = Column(String)
    quantity   = Column(Integer, default=0)
    order_code = Column(String, default="")
    picked     = Column(Boolean, default=False)
