from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt
from services.admin_service import (
    get_admin_stats, get_all_farmers, get_all_agents,
    approve_agent, get_all_orders, get_all_payments, distribute_payment,
    assign_agent
)

admin_bp = Blueprint('admin', __name__)

def require_admin(claims):
    if claims.get('role') != 'admin':
        return jsonify({"error": "Unauthorized — Admin only"}), 403
    return None

@admin_bp.route('/orders/<int:order_id>/assign', methods=['POST'])
@jwt_required()
def assign(order_id):
    err = require_admin(get_jwt())
    if err: return err
    data = request.get_json()
    agent_id = data.get('agent_id')
    if not agent_id:
        return jsonify({"error": "agent_id is required"}), 400
    result, status = assign_agent(order_id, agent_id)
    return jsonify(result), status

@admin_bp.route('/stats', methods=['GET'])
@jwt_required()
def stats():
    err = require_admin(get_jwt())
    if err: return err
    result, status = get_admin_stats()
    return jsonify(result), status

@admin_bp.route('/farmers', methods=['GET'])
@jwt_required()
def farmers():
    err = require_admin(get_jwt())
    if err: return err
    result, status = get_all_farmers()
    return jsonify(result), status

@admin_bp.route('/agents', methods=['GET'])
@jwt_required()
def agents():
    err = require_admin(get_jwt())
    if err: return err
    result, status = get_all_agents()
    return jsonify(result), status

@admin_bp.route('/agents/<int:agent_id>/approve', methods=['POST'])
@jwt_required()
def approve(agent_id):
    err = require_admin(get_jwt())
    if err: return err
    data = request.get_json() or {}
    result, status = approve_agent(agent_id, data.get('action', 'approve'))
    return jsonify(result), status

@admin_bp.route('/orders', methods=['GET'])
@jwt_required()
def orders():
    err = require_admin(get_jwt())
    if err: return err
    result, status = get_all_orders()
    return jsonify(result), status

@admin_bp.route('/payments', methods=['GET'])
@jwt_required()
def payments():
    err = require_admin(get_jwt())
    if err: return err
    result, status = get_all_payments()
    return jsonify(result), status

@admin_bp.route('/payments/<int:order_id>/distribute', methods=['POST'])
@jwt_required()
def distribute(order_id):
    err = require_admin(get_jwt())
    if err: return err
    result, status = distribute_payment(order_id)
    return jsonify(result), status
