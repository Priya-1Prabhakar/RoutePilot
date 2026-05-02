"""Run this once to populate the database with sample data."""
from database import SessionLocal, engine
import models

models.Base.metadata.create_all(bind=engine)
db = SessionLocal()

# --- Drivers ---
drivers = [
    {"name":"Arjun Sharma",  "vehicle":"KA-01-AB-1234","status":"transit",   "lat":12.9352,"lng":77.6245,"route":"R-07 South Zone",  "stops_done":6,"stops_total":9, "eta":"51 min"},
    {"name":"Meena Patel",   "vehicle":"KA-02-CD-5678","status":"transit",   "lat":12.9784,"lng":77.6408,"route":"R-03 Central",     "stops_done":8,"stops_total":11,"eta":"22 min"},
    {"name":"Kiran Kumar",   "vehicle":"KA-03-EF-9012","status":"delivered", "lat":12.9279,"lng":77.5937,"route":"R-05 West Zone",   "stops_done":10,"stops_total":10,"eta":"Done"},
    {"name":"Sunil Reddy",   "vehicle":"KA-04-GH-3456","status":"delayed",   "lat":12.9698,"lng":77.7499,"route":"R-12 Whitefield",  "stops_done":4,"stops_total":8, "eta":"+18 min"},
    {"name":"Deepa Nair",    "vehicle":"KA-05-IJ-7890","status":"delivered", "lat":12.9165,"lng":77.6101,"route":"R-02 Koramangala", "stops_done":9,"stops_total":9, "eta":"Done"},
    {"name":"Raj Verma",     "vehicle":"KA-06-KL-2345","status":"transit",   "lat":13.0358,"lng":77.5970,"route":"R-08 South",       "stops_done":7,"stops_total":10,"eta":"38 min"},
    {"name":"Sita Devi",     "vehicle":"KA-07-MN-6789","status":"pending",   "lat":13.0624,"lng":77.5946,"route":"R-11 North",       "stops_done":3,"stops_total":8, "eta":"1h 20m"},
    {"name":"Arun Menon",    "vehicle":"KA-08-OP-0123","status":"pending",   "lat":13.0297,"lng":77.5199,"route":"R-09 Hebbal",      "stops_done":2,"stops_total":7, "eta":"1h 45m"},
]
for d in drivers:
    db.add(models.Driver(**d))

# --- Orders ---
orders = [
    {"order_code":"ORD-1056","customer":"Ravi Kumar",    "destination":"Electronic City", "dest_lat":12.8399,"dest_lng":77.6770,"driver_id":1,"driver_name":"Arjun Sharma", "priority":"high",  "status":"transit",   "eta":"51 min"},
    {"order_code":"ORD-1055","customer":"Priya Sharma",  "destination":"HSR Layout",      "dest_lat":12.9116,"dest_lng":77.6389,"driver_id":2,"driver_name":"Meena Patel",  "priority":"medium","status":"transit",   "eta":"37 min"},
    {"order_code":"ORD-1054","customer":"Suresh Nair",   "destination":"Jayanagar",       "dest_lat":12.9279,"dest_lng":77.5937,"driver_id":3,"driver_name":"Kiran Kumar",  "priority":"low",   "status":"delivered", "eta":"Done"},
    {"order_code":"ORD-1053","customer":"Anita Rao",     "destination":"Indiranagar",     "dest_lat":12.9784,"dest_lng":77.6408,"driver_id":2,"driver_name":"Meena Patel",  "priority":"medium","status":"transit",   "eta":"22 min"},
    {"order_code":"ORD-1052","customer":"Vikram Singh",  "destination":"Koramangala",     "dest_lat":12.9352,"dest_lng":77.6245,"driver_id":5,"driver_name":"Deepa Nair",   "priority":"high",  "status":"delivered", "eta":"Done"},
    {"order_code":"ORD-1051","customer":"Lakshmi Devi",  "destination":"Banashankari",    "dest_lat":12.9165,"dest_lng":77.6101,"driver_id":6,"driver_name":"Raj Verma",    "priority":"low",   "status":"delivered", "eta":"Done"},
    {"order_code":"ORD-1050","customer":"Mohan Das",     "destination":"Marathahalli",    "dest_lat":12.9591,"dest_lng":77.6974,"driver_id":7,"driver_name":"Sita Devi",    "priority":"medium","status":"pending",   "eta":"1h 20m"},
    {"order_code":"ORD-1049","customer":"Kavitha Reddy", "destination":"Hebbal",          "dest_lat":13.0358,"dest_lng":77.5970,"driver_id":8,"driver_name":"Arun Menon",   "priority":"low",   "status":"pending",   "eta":"1h 45m"},
    {"order_code":"ORD-1048","customer":"Ramesh Babu",   "destination":"Whitefield",      "dest_lat":12.9698,"dest_lng":77.7499,"driver_id":4,"driver_name":"Sunil Reddy",  "priority":"high",  "status":"delayed",   "eta":"+18 min"},
    {"order_code":"ORD-1047","customer":"Geetha Menon",  "destination":"Whitefield",      "dest_lat":12.9698,"dest_lng":77.7499,"driver_id":4,"driver_name":"Sunil Reddy",  "priority":"medium","status":"delayed",   "eta":"+25 min"},
]
for o in orders:
    db.add(models.Order(**o))

# --- Warehouse Items ---
items = [
    {"name":"Laptop Stand",   "zone":"A","shelf":"A-12","quantity":2,"order_code":"ORD-1056","picked":False},
    {"name":"USB Hub",        "zone":"A","shelf":"A-15","quantity":1,"order_code":"ORD-1056","picked":False},
    {"name":"Keyboard",       "zone":"B","shelf":"B-03","quantity":3,"order_code":"ORD-1055","picked":False},
    {"name":"Mouse Pad",      "zone":"B","shelf":"B-07","quantity":5,"order_code":"ORD-1055","picked":False},
    {"name":"Monitor Cable",  "zone":"C","shelf":"C-22","quantity":2,"order_code":"ORD-1053","picked":False},
    {"name":"Webcam",         "zone":"D","shelf":"D-04","quantity":1,"order_code":"ORD-1052","picked":False},
    {"name":"Headphones",     "zone":"A","shelf":"A-08","quantity":2,"order_code":"ORD-1050","picked":False},
    {"name":"Phone Charger",  "zone":"C","shelf":"C-11","quantity":4,"order_code":"ORD-1049","picked":False},
]
for item in items:
    db.add(models.WarehouseItem(**item))

db.commit()
db.close()
print("✅ Database seeded successfully!")
