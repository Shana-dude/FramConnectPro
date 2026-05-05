from models import db, Crop, Order, User, Payment
import random

def calculate_distance(loc1, loc2):
    # Mock distance logic
    # In a real app, use geopy or Haversine with lat/long
    if not loc1 or not loc2: return 100 # Default far
    if loc1.lower() == loc2.lower(): return 2 # Same city
    return random.randint(1, 50)

def get_products():
    crops = Crop.query.filter_by(status='available').all()
    result = [{
        "id": c.id,
        "name": c.name,
        "price": c.price,
        "quantity": c.quantity,
        "image_url": c.image_url,
        "farmer_id": c.farmer_id,
    } for c in crops]
    return result, 200

def place_order(data):
    customer_id = data.get('customer_id')
    crop_id = data.get('crop_id')
    quantity = data.get('quantity', 1)
    
    customer = User.query.get(customer_id)
    crop = Crop.query.get(crop_id)
    if not crop:
        return {"error": "Crop not found"}, 404
    
    farmer = User.query.get(crop.farmer_id)
    if crop.quantity < quantity:
        return {"error": "Insufficient quantity"}, 400

    total = crop.price * quantity
    
    # Distance Check
    distance = calculate_distance(customer.location, farmer.location)
    is_nearby = distance < 10 # Nearby if < 10km
    
    order = Order(
        customer_id=customer_id,
        farmer_id=farmer.id,
        crop_id=crop_id,
        quantity=quantity,
        total_price=total,
        status='pending',
        delivery_type='pending',
        delivery_address=data.get('delivery_address', customer.location),
        payment_method=data.get('payment_method', 'COD')
    )
    
    if not is_nearby:
        order.delivery_type = 'agent' # Must use agent
    
    # Reduce crop quantity
    crop.quantity -= quantity
    if crop.quantity == 0:
        crop.status = 'sold'

    db.session.add(order)
    db.session.flush() # Get order ID
    
    # Create Payment record (Mocking Razorpay success)
    payment = Payment(
        order_id=order.id,
        amount=total,
        status='paid' # Mock: order only created after payment
    )
    db.session.add(payment)
    
    db.session.commit()
    return {
        "msg": "Order placed successfully", 
        "order_id": order.id, 
        "total": total,
        "is_nearby": is_nearby
    }, 201

def get_customer_orders(customer_id):
    orders = db.session.query(Order, Crop).join(
        Crop, Order.crop_id == Crop.id
    ).filter(Order.customer_id == str(customer_id)).order_by(Order.created_at.desc()).all()

    return [{
        "id": o.id,
        "crop_name": c.name,
        "quantity": o.quantity,
        "total_price": o.total_price,
        "status": o.status,
        "delivery_type": o.delivery_type,
        "date": o.created_at.strftime("%Y-%m-%d"),
        "image_url": c.image_url,
    } for o, c in orders], 200
