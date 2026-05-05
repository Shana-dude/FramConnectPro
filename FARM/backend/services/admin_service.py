from models import db, User, Crop, Order, Delivery, Payment
from sqlalchemy import func

def get_admin_stats():
    total_farmers = User.query.filter_by(role='farmer').count()
    total_agents = User.query.filter_by(role='agent').count()
    total_customers = User.query.filter_by(role='customer').count()
    total_orders = Order.query.count()
    total_revenue = db.session.query(func.sum(Payment.amount)).scalar() or 0
    return {
        "total_farmers": total_farmers,
        "total_agents": total_agents,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "total_revenue": float(total_revenue),
    }, 200

def get_all_farmers():
    farmers = User.query.filter_by(role='farmer').all()
    result = []
    for f in farmers:
        crop_count = Crop.query.filter_by(farmer_id=f.id).count()
        result.append({
            "id": f.id,
            "username": f.username,
            "location": f.location,
            "crop_count": crop_count,
            "joined": f.created_at.strftime("%Y-%m-%d"),
        })
    return result, 200

def get_all_agents():
    agents = User.query.filter_by(role='agent').all()
    result = []
    for a in agents:
        result.append({
            "id": a.id,
            "username": a.username,
            "location": a.location or "Unknown",
            "status": a.status,
            "joined": a.created_at.strftime("%Y-%m-%d"),
        })
    return result, 200

def approve_agent(agent_id, action='approve'):
    agent = User.query.get(agent_id)
    if not agent or agent.role != 'agent':
        return {"error": "Agent not found"}, 404
    
    if action == 'approve':
        agent.status = 'approved'
    elif action == 'reject':
        agent.status = 'rejected'
    
    db.session.commit()
    return {"msg": f"Agent {agent.username} has been {action}d successfully"}, 200

def get_all_orders():
    rows = db.session.query(Order, Crop, User).join(
        Crop, Order.crop_id == Crop.id
    ).join(
        User, Order.customer_id == User.id
    ).order_by(Order.created_at.desc()).all()

    return [{
        "id": o.id,
        "customer": u.username,
        "crop_name": c.name,
        "quantity": o.quantity,
        "total_price": o.total_price,
        "status": o.status,
        "agent_id": o.agent_id,
        "delivery_type": o.delivery_type,
        "date": o.created_at.strftime("%Y-%m-%d"),
    } for o, c, u in rows], 200

def assign_agent(order_id, agent_id):
    order = Order.query.get(order_id)
    if not order:
        return {"error": "Order not found"}, 404
    
    agent = User.query.get(agent_id)
    if not agent or agent.role != 'agent' or agent.status != 'approved':
        return {"error": "Valid approved agent required"}, 400
    
    order.agent_id = agent_id
    order.status = 'assigned'
    order.delivery_type = 'agent'
    db.session.commit()
    
    return {"msg": f"Agent {agent.username} assigned to Order #{order_id}"}, 200

def get_all_payments():
    # Join Payment with Order and User
    rows = db.session.query(Payment, Order, User).join(
        Order, Payment.order_id == Order.id
    ).join(
        User, Order.customer_id == User.id
    ).order_by(Payment.created_at.desc()).all()

    return [{
        "id": p.id,
        "order_id": p.order_id,
        "customer": u.username,
        "amount": p.amount,
        "status": p.status,
        "distributed": p.distributed,
        "farmer_amount": p.farmer_amount,
        "agent_amount": p.agent_amount,
        "date": p.created_at.strftime("%Y-%m-%d"),
    } for p, o, u in rows], 200

def distribute_payment(payment_id):
    payment = Payment.query.get(payment_id)
    if not payment:
        return {"error": "Payment not found"}, 404
    
    if payment.distributed:
        return {"error": "Payment already distributed"}, 400
    
    order = Order.query.get(payment.order_id)
    
    # Split logic:
    # If farmer delivered: Farmer gets 100%
    # If agent delivered: Farmer gets crop price (total - fee), Agent gets fee
    if order.delivery_type == 'farmer':
        payment.farmer_amount = payment.amount
        payment.agent_amount = 0
    else:
        # Assuming delivery fee was added during order or set by admin
        # For simplicity, if not set, let's say 10% is delivery fee
        fee = order.delivery_fee if order.delivery_fee > 0 else (payment.amount * 0.1)
        payment.farmer_amount = payment.amount - fee
        payment.agent_amount = fee
    
    payment.status = 'distributed'
    payment.distributed = True
    db.session.commit()
    
    return {"msg": f"Payment #{payment_id} distributed successfully"}, 200
