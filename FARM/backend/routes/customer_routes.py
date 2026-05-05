from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from services.customer_service import get_products, place_order, get_customer_orders

customer_bp = Blueprint('customer', __name__)

def require_customer(claims):
    if claims.get('role') != 'customer':
        return jsonify({"error": "Unauthorized"}), 403
    return None

@customer_bp.route('/products', methods=['GET'])
@jwt_required()
def products():
    result, status = get_products()
    return jsonify(result), status

@customer_bp.route('/order', methods=['POST'])
@jwt_required()
def order():
    err = require_customer(get_jwt())
    if err: return err
    data = request.get_json()
    data['customer_id'] = get_jwt_identity()
    result, status = place_order(data)
    return jsonify(result), status

@customer_bp.route('/orders', methods=['GET'])
@jwt_required()
def my_orders():
    err = require_customer(get_jwt())
    if err: return err
    result, status = get_customer_orders(get_jwt_identity())
    return jsonify(result), status
