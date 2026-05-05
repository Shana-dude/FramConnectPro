from flask import Blueprint, request, jsonify, send_from_directory
import os
from ai.price_prediction import predict_crop_price, get_recommendations
from ai.advisory_model import get_agricultural_advice
from ai.voice_assistant import process_voice_query

ai_bp = Blueprint('ai', __name__)

@ai_bp.route('/price', methods=['POST'])
def price_prediction():
    data = request.get_json()
    season = data.get('season', 1)
    demand = data.get('demand', 0.5)
    supply = data.get('supply', 0.5)
    
    price = predict_crop_price(season, demand, supply)
    return jsonify({"predicted_price": price}), 200

@ai_bp.route('/recommend', methods=['POST'])
def recommend():
    data = request.get_json()
    location = data.get('location', 'Unknown')
    season = data.get('season', 'summer')
    
    result = get_recommendations(location, season)
    return jsonify(result), 200

@ai_bp.route('/advice', methods=['POST'])
def advice():
    data = request.get_json()
    query = data.get('query', '')
    
    response = get_agricultural_advice(query)
    return jsonify({"advice": response}), 200

@ai_bp.route('/voice-query', methods=['POST'])
def voice_query():
    data = request.get_json()
    text = data.get('text', '')
    lang = data.get('lang', 'ta')
    
    result = process_voice_query(text, lang)
    return jsonify(result), 200

@ai_bp.route('/audio/<filename>')
def get_audio(filename):
    return send_from_directory('../uploads', filename)
