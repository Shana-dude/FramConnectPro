from models import db, User
from flask_jwt_extended import create_access_token
from werkzeug.security import generate_password_hash, check_password_hash

def register_user(data):
    username = data.get('username')
    password = data.get('password')
    role = data.get('role')
    location = data.get('location')
    
    if not username or not password or not role:
        return {"msg": "Username, password and role are required"}, 400
    
    if User.query.filter_by(username=username).first():
        return {"msg": "Username already exists"}, 400
    
    hashed_password = generate_password_hash(password)
    status = 'pending' if role == 'agent' else 'approved'
    new_user = User(username=username, password=hashed_password, role=role, location=location, status=status)
    
    db.session.add(new_user)
    db.session.commit()
    
    return {"msg": "User registered successfully"}, 201

def login_user(data):
    username = data.get('username')
    password = data.get('password')
    
    user = User.query.filter_by(username=username).first()
    
    if not user or not check_password_hash(user.password, password):
        return {"msg": "Invalid username or password"}, 401
    
    if user.role == 'agent' and user.status != 'approved':
        return {"msg": "Waiting for admin approval"}, 403
    
    access_token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
    return {
        "access_token": access_token,
        "user": {
            "id": user.id,
            "username": user.username,
            "role": user.role,
            "location": user.location
        }
    }, 200
    
def get_user_by_id(user_id):
    return User.query.get(user_id)
