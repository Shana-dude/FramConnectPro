from app import create_app
from models import db, User, Crop, Order, Payment
from werkzeug.security import generate_password_hash

app = create_app()

with app.app_context():
    # Force drop all tables with CASCADE using raw SQL
    from sqlalchemy import text
    tables = ['payments', 'deliveries', 'predictions', 'orders', 'crops', 'users', 'notifications']
    for table in tables:
        try:
            db.session.execute(text(f"DROP TABLE IF EXISTS {table} CASCADE"))
        except Exception as e:
            print(f"Could not drop {table}: {e}")
    db.session.commit()
    
    # Recreate tables
    db.create_all()
    
    # Create Admin
    admin = User(
        username="admin", 
        password=generate_password_hash("admin123"), 
        role="admin", 
        location="Delhi", 
        status="approved"
    )
    
    # Create Farmer
    farmer = User(
        username="farmer_john", 
        password=generate_password_hash("farmer123"), 
        role="farmer", 
        location="Nashik", 
        status="approved"
    )
    
    # Create Agent (Pending)
    agent = User(
        username="agent_speedy", 
        password=generate_password_hash("agent123"), 
        role="agent", 
        location="Mumbai", 
        status="pending"
    )

    # Create Customer
    customer = User(
        username="customer_doe", 
        password=generate_password_hash("customer123"), 
        role="customer", 
        location="Nashik", # Near farmer for proximity test
        status="approved"
    )
    
    db.session.add_all([admin, farmer, agent, customer])
    db.session.commit()
    
    # Add some crops
    crop1 = Crop(farmer_id=farmer.id, name="Organic Tomatoes", price=50.0, quantity=100.0)
    crop2 = Crop(farmer_id=farmer.id, name="Fresh Spinach", price=30.0, quantity=50.0)
    db.session.add_all([crop1, crop2])
    db.session.commit()
    
    print("Database seeded successfully!")
