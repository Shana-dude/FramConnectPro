from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # admin, farmer, agent, customer
    location = db.Column(db.String(100))
    status = db.Column(db.String(20), default='approved')  # 'pending', 'approved', 'rejected'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Crop(db.Model):
    __tablename__ = 'crops'
    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    quantity = db.Column(db.Float, nullable=False)
    price = db.Column(db.Float, nullable=False)
    image_url = db.Column(db.String(255))
    status = db.Column(db.String(20), default='available')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Order(db.Model):
    __tablename__ = 'orders'
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    farmer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True) # Added
    agent_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True) # Added
    crop_id = db.Column(db.Integer, db.ForeignKey('crops.id'), nullable=False)
    quantity = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    delivery_fee = db.Column(db.Float, default=0.0) # Added
    status = db.Column(db.String(20), default='pending')  # pending, assigned, picked_up, delivered
    delivery_type = db.Column(db.String(20)) # 'farmer' or 'agent'
    delivery_address = db.Column(db.String(255)) # Added
    payment_method = db.Column(db.String(20), default='COD') # Added
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Payment(db.Model): # NEW
    __tablename__ = 'payments'
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='paid') # paid, pending, distributed
    farmer_amount = db.Column(db.Float, default=0.0)
    agent_amount = db.Column(db.Float, default=0.0)
    admin_amount = db.Column(db.Float, default=0.0)
    distributed = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Delivery(db.Model):
    __tablename__ = 'deliveries'
    id = db.Column(db.Integer, primary_key=True)
    agent_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    route = db.Column(db.String(255))
    status = db.Column(db.String(20), default='assigned')
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Prediction(db.Model):
    __tablename__ = 'predictions'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    input_data = db.Column(db.JSON)
    output_data = db.Column(db.JSON)
    prediction_type = db.Column(db.String(50)) # disease, price, recommendation
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
