import os
from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from dotenv import load_dotenv
from models import db

load_dotenv()

# Verify environment variables
print("DB:", os.getenv("DATABASE_URL"))
print("HF:", os.getenv("HUGGINGFACE_API_KEY"))

def create_app():
    app = Flask(__name__)
    
    # Configuration
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'postgresql://postgres:password@localhost:5432/agrichain_db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'smart-agrichain-secret')
    app.config['UPLOAD_FOLDER'] = 'uploads'
    
    # Initialize Extensions
    db.init_app(app)
    JWTManager(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)
    
    # Register blueprints
    from routes.auth_routes import auth_bp
    from routes.farmer_routes import farmer_bp
    from routes.agent_routes import agent_bp
    from routes.customer_routes import customer_bp
    from routes.ai_routes import ai_bp
    from routes.admin_routes import admin_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(farmer_bp, url_prefix='/api/farmer')
    app.register_blueprint(agent_bp, url_prefix='/api/agent')
    app.register_blueprint(customer_bp, url_prefix='/api/customer')
    app.register_blueprint(ai_bp, url_prefix='/api/ai')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    
    from flask import send_from_directory
    
    # Ensure Uploads Directory Exists
    UPLOAD_FOLDER = "uploads/"
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    
    @app.route('/')
    def index():
        return jsonify({"message": "Welcome to Smart AgriChain AI API"})

    @app.route('/favicon.ico')
    def favicon():
        return '', 204
        
    @app.route('/uploads/<filename>')
    def uploaded_file(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
    
    # Create tables
    with app.app_context():
        try:
            db.create_all()
            print("Database tables created successfully!")
        except Exception as e:
            print(f"Error creating database tables: {e}")
            
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host=os.getenv('APP_HOST', '127.0.0.1'), 
            port=int(os.getenv('APP_PORT', 5000)), 
            debug=True)
