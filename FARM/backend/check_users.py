from app import create_app
from models import db, User

app = create_app()
with app.app_context():
    users = User.query.all()
    print("Total users:", len(users))
    for user in users:
        print(f"Username: {user.username}, Role: {user.role}, Status: {user.status}")
