from models import db, User, Crop, Order, Payment
from sqlalchemy import func

def get_agent_stats(agent_id):
    # Stats from Order table
    assigned = Order.query.filter_by(agent_id=agent_id, status='assigned').count()
    picked_up = Order.query.filter_by(agent_id=agent_id, status='picked_up').count()
    delivered = Order.query.filter_by(agent_id=agent_id, status='delivered').count()
    
    # Total earnings from Payment table where distributed=True
    total_earnings = db.session.query(func.sum(Payment.agent_amount)).join(
        Order, Payment.order_id == Order.id
    ).filter(Order.agent_id == agent_id, Payment.distributed == True).scalar() or 0
    
    return {
        "assigned": assigned, 
        "picked_up": picked_up, 
        "delivered": delivered, 
        "total_earnings": float(total_earnings)
    }, 200

def get_available_deliveries(agent_id):
    # Orders assigned to this agent that are not yet delivered
    rows = db.session.query(Order, Crop).join(
        Crop, Order.crop_id == Crop.id
    ).filter(
        Order.agent_id == agent_id,
        Order.status.in_(['assigned', 'picked_up'])
    ).all()

    return [{
        "id": o.id,
        "crop_name": c.name,
        "quantity": o.quantity,
        "total_price": o.total_price,
        "status": o.status,
        "date": o.created_at.strftime("%Y-%m-%d"),
    } for o, c in rows], 200

def update_delivery_status(data):
    order_id = data.get('order_id')
    new_status = data.get('status') # 'picked_up', 'delivered'
    
    if not order_id or not new_status:
        return {"error": "order_id and status are required"}, 400

    order = Order.query.get(order_id)
    if not order:
        return {"error": "Order not found"}, 404

    order.status = new_status
    db.session.commit()
    return {"msg": f"Order #{order_id} updated to {new_status}"}, 200
