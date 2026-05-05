import os
import uuid
from sqlalchemy import func
from models import db, Crop, Order
from werkzeug.utils import secure_filename

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ─── HELPERS ─────────────────────────────────────────────────────────────────

def _save_image(image_file):
    """Save uploaded image to disk, return filename or None."""
    if not image_file or not image_file.filename:
        return None
    filename = secure_filename(image_file.filename)
    filename = f"{uuid.uuid4()}_{filename}"
    image_file.save(os.path.join(UPLOAD_DIR, filename))
    return filename


def _crop_to_dict(c):
    return {
        "id": c.id,
        "name": c.name,
        "quantity": c.quantity,
        "price": c.price,
        "status": c.status,
        "image_url": c.image_url,
    }


# ─── CROP CRUD ────────────────────────────────────────────────────────────────

def add_crop(farmer_id, data):
    name = data.get('name', '').strip()
    quantity = data.get('quantity')
    price = data.get('price')
    image_file = data.get('image_file')

    if not name or quantity is None or price is None:
        return {"error": "Name, quantity and price are required"}, 400

    image_url = _save_image(image_file)

    crop = Crop(
        farmer_id=farmer_id,
        name=name,
        quantity=float(quantity),
        price=float(price),
        image_url=image_url
    )
    db.session.add(crop)
    db.session.commit()

    return {"msg": "Crop added successfully", "crop": _crop_to_dict(crop)}, 201


def get_farmer_crops(farmer_id):
    crops = Crop.query.filter_by(farmer_id=farmer_id).order_by(Crop.created_at.desc()).all()
    return [_crop_to_dict(c) for c in crops], 200


def update_crop(farmer_id, crop_id, data):
    crop = Crop.query.filter_by(id=crop_id, farmer_id=farmer_id).first()
    if not crop:
        return {"error": "Crop not found or access denied"}, 404

    if 'name' in data and data['name']:
        crop.name = data['name'].strip()
    if 'price' in data and data['price'] != '':
        crop.price = float(data['price'])
    if 'quantity' in data and data['quantity'] != '':
        crop.quantity = float(data['quantity'])
    if 'status' in data and data['status']:
        crop.status = data['status']

    db.session.commit()
    return {"msg": "Crop updated successfully", "crop": _crop_to_dict(crop)}, 200


def delete_crop(farmer_id, crop_id):
    crop = Crop.query.filter_by(id=crop_id, farmer_id=farmer_id).first()
    if not crop:
        return {"error": "Crop not found or access denied"}, 404

    # Delete image file if it exists
    if crop.image_url:
        img_path = os.path.join(UPLOAD_DIR, crop.image_url)
        if os.path.exists(img_path):
            os.remove(img_path)

    db.session.delete(crop)
    db.session.commit()
    return {"msg": "Crop deleted successfully"}, 200


# ─── ORDERS ───────────────────────────────────────────────────────────────────

def get_farmer_orders(farmer_id):
    # Now that Order has farmer_id, we can filter directly
    rows = (
        db.session.query(Order, Crop)
        .join(Crop, Order.crop_id == Crop.id)
        .filter(Order.farmer_id == farmer_id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return [
        {
            "id": o.id,
            "crop_name": c.name,
            "quantity": o.quantity,
            "total_price": o.total_price,
            "status": o.status,
            "delivery_type": o.delivery_type,
            "date": o.created_at.strftime("%Y-%m-%d"),
        }
        for o, c in rows
    ], 200

def confirm_delivery_decision(farmer_id, order_id, decision):
    order = Order.query.get(order_id)
    if not order or order.farmer_id != farmer_id:
        return {"error": "Order not found or access denied"}, 404
    
    if decision == 'yes':
        order.delivery_type = 'farmer'
        order.status = 'assigned' # Farmer is the "agent"
    else:
        order.delivery_type = 'agent' # Admin needs to assign an agent
        # order.status stays 'pending' until admin assigns agent
    
    db.session.commit()
    return {"msg": f"Delivery decision '{decision}' recorded successfully"}, 200


# ─── ANALYTICS ────────────────────────────────────────────────────────────────

def get_farmer_analytics(farmer_id):
    # Total crops owned
    total_crops = Crop.query.filter_by(farmer_id=farmer_id).count()

    # All orders for this farmer
    orders = Order.query.filter_by(farmer_id=farmer_id).all()
    total_orders = len(orders)
    total_earnings = sum(
        o.total_price for o in orders if o.status != 'cancelled'
    )

    # Crop distribution by quantity sold
    crops_data = (
        db.session.query(Crop.name, func.sum(Order.quantity))
        .join(Order, Order.crop_id == Crop.id)
        .filter(Order.farmer_id == farmer_id)
        .group_by(Crop.name)
        .all()
    )
    crop_distribution = {name: float(qty) for name, qty in crops_data}
    top_crop = (
        max(crop_distribution, key=crop_distribution.get)
        if crop_distribution else "N/A"
    )

    # Earnings trend: last 6 months bucketed in Python
    from datetime import datetime, timedelta
    now = datetime.utcnow()
    trend = {}
    month_dates = []
    for i in range(5, -1, -1):
        month_date = now - timedelta(days=30 * i)
        label = month_date.strftime("%b")
        trend[label] = 0.0
        month_dates.append((label, month_date.year, month_date.month))

    # Fetch all non-cancelled orders for farmer
    all_orders = (
        db.session.query(Order.total_price, Order.created_at)
        .filter(Order.farmer_id == farmer_id, Order.status != 'cancelled')
        .all()
    )
    for price, created_at in all_orders:
        label = created_at.strftime("%b")
        if label in trend:
            trend[label] += float(price)

    return {
        "total_crops": total_crops,
        "total_orders": total_orders,
        "total_earnings": total_earnings,
        "top_crop": top_crop,
        "crop_distribution": crop_distribution,
        "earnings_trend": trend,
    }, 200


# ─── NOTIFICATIONS ────────────────────────────────────────────────────────────

def get_farmer_notifications(farmer_id):
    # Build dynamic notifications based on real data
    recent_orders = (
        db.session.query(Order, Crop)
        .join(Crop, Order.crop_id == Crop.id)
        .filter(Order.farmer_id == farmer_id)
        .order_by(Order.created_at.desc())
        .limit(5)
        .all()
    )
    notes = []
    for i, (o, c) in enumerate(recent_orders):
        notes.append({
            "id": i + 1,
            "text": f"New order for {c.name} – {o.quantity}kg",
            "time": o.created_at.strftime("%d %b, %H:%M")
        })
    if not notes:
        notes = [
            {"id": 1, "text": "Welcome to AgriChain! Add your first crop.", "time": "now"}
        ]
    return notes, 200
