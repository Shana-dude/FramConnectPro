import os
import requests
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from services.farmer_service import (
    add_crop, get_farmer_crops, update_crop, delete_crop,
    get_farmer_orders, get_farmer_analytics, get_farmer_notifications,
    confirm_delivery_decision
)

farmer_bp = Blueprint('farmer', __name__)

def require_farmer(claims):
    if claims.get('role') != 'farmer':
        return jsonify({"error": "Unauthorized"}), 403
    return None

@farmer_bp.route('/confirm-delivery', methods=['POST'])
@jwt_required()
def confirm_delivery():
    current_user_id = get_jwt_identity()
    err = require_farmer(get_jwt())
    if err: return err

    data = request.get_json()
    order_id = data.get('order_id')
    decision = data.get('decision') # 'yes' or 'no'
    
    if not order_id or not decision:
        return jsonify({"error": "order_id and decision are required"}), 400

    result, status = confirm_delivery_decision(current_user_id, order_id, decision)
    return jsonify(result), status


# ─── CROP CRUD ────────────────────────────────────────────────────────────────

@farmer_bp.route('/add-crop', methods=['POST'])
@jwt_required()
def add_new_crop():
    current_user_id = get_jwt_identity()
    err = require_farmer(get_jwt())
    if err: return err

    data = request.form
    print("USER:", current_user_id, "| DATA:", dict(data))

    required_fields = ["crop_name", "price", "quantity"]
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"'{field}' is required"}), 422

    mapped_data = {
        "name": data['crop_name'].strip(),
        "price": float(data['price']),
        "quantity": float(data['quantity']),
        "image_file": request.files.get('image')
    }

    result, status = add_crop(current_user_id, mapped_data)
    return jsonify(result), status


@farmer_bp.route('/my-crops', methods=['GET'])
@jwt_required()
def get_my_crops():
    current_user_id = get_jwt_identity()
    err = require_farmer(get_jwt())
    if err: return err

    result, status = get_farmer_crops(current_user_id)
    return jsonify(result), status


@farmer_bp.route('/update-crop/<int:crop_id>', methods=['PUT'])
@jwt_required()
def update_existing_crop(crop_id):
    current_user_id = get_jwt_identity()
    err = require_farmer(get_jwt())
    if err: return err

    # Accept both JSON and form data
    data = request.get_json(silent=True) or request.form.to_dict()
    print("USER:", current_user_id, "| UPDATE DATA:", data)

    result, status = update_crop(current_user_id, crop_id, data)
    return jsonify(result), status


@farmer_bp.route('/delete-crop/<int:crop_id>', methods=['DELETE'])
@jwt_required()
def delete_existing_crop(crop_id):
    current_user_id = get_jwt_identity()
    err = require_farmer(get_jwt())
    if err: return err

    result, status = delete_crop(current_user_id, crop_id)
    return jsonify(result), status


# ─── DISEASE DETECTION ────────────────────────────────────────────────────────

@farmer_bp.route('/detect-disease', methods=['POST'])
@jwt_required()
def detect_disease():
    try:
        print("USER:", get_jwt_identity())
        file = request.files.get("image")

        if not file:
            return jsonify({"error": "No file uploaded"}), 400

        img_bytes = file.read()

        HF_API_KEY = os.getenv('HUGGINGFACE_API_KEY')
        HF_URL = "https://api-inference.huggingface.co/models/google/vit-base-patch16-224"

        response = requests.post(
            HF_URL,
            headers={"Authorization": f"Bearer {HF_API_KEY}"},
            data=img_bytes
        )

        if response.status_code != 200:
            print("HF ERROR:", response.text)
            return jsonify({"error": "Model failed"}), 500

        result = response.json()
        print("HF RESULT:", result)

        if isinstance(result, list) and len(result) > 0:
            return jsonify({
                "result": {
                    "prediction": result[0]["label"],
                    "confidence": result[0]["score"]
                }
            })

        return jsonify({"result": {"prediction": "Unknown", "confidence": 0.0}})

    except Exception as e:
        print("ERROR:", str(e))
        return jsonify({"error": "Server crash"}), 500


# ─── ORDERS ───────────────────────────────────────────────────────────────────

@farmer_bp.route('/orders', methods=['GET'])
@jwt_required()
def get_orders():
    current_user_id = get_jwt_identity()
    err = require_farmer(get_jwt())
    if err: return err

    result, status = get_farmer_orders(current_user_id)
    return jsonify(result), status


# ─── ANALYTICS ────────────────────────────────────────────────────────────────

@farmer_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    current_user_id = get_jwt_identity()
    err = require_farmer(get_jwt())
    if err: return err

    result, status = get_farmer_analytics(current_user_id)
    return jsonify(result), status


# ─── NOTIFICATIONS ────────────────────────────────────────────────────────────

@farmer_bp.route('/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    current_user_id = get_jwt_identity()
    err = require_farmer(get_jwt())
    if err: return err

    result, status = get_farmer_notifications(current_user_id)
    return jsonify(result), status
