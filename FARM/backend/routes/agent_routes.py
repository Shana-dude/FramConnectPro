from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from services.agent_service import get_available_deliveries, update_delivery_status, get_agent_stats

agent_bp = Blueprint('agent', __name__)

def require_agent(claims):
    if claims.get('role') != 'agent':
        return jsonify({"error": "Unauthorized"}), 403
    return None

@agent_bp.route('/deliveries', methods=['GET'])
@jwt_required()
def deliveries():
    err = require_agent(get_jwt())
    if err: return err
    result, status = get_available_deliveries(get_jwt_identity())
    return jsonify(result), status

@agent_bp.route('/delivery/update', methods=['POST'])
@jwt_required()
def update_delivery():
    err = require_agent(get_jwt())
    if err: return err
    data = request.get_json()
    result, status = update_delivery_status(data)
    return jsonify(result), status

@agent_bp.route('/stats', methods=['GET'])
@jwt_required()
def agent_stats():
    err = require_agent(get_jwt())
    if err: return err
    result, status = get_agent_stats(get_jwt_identity())
    return jsonify(result), status
