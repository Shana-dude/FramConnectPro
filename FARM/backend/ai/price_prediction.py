import random
import pandas as pd
from sklearn.ensemble import RandomForestRegressor

# Mock historical data for Random Forest
# In a production app, this would be loaded from a CSV or DB
data = {
    'season': [1, 2, 3, 4, 1, 2, 3, 4], # 1: Spring, 2: Summer, 3: Fall, 4: Winter
    'demand_level': [0.8, 0.6, 0.9, 0.7, 0.85, 0.65, 0.95, 0.75],
    'supply_level': [0.5, 0.7, 0.4, 0.6, 0.55, 0.75, 0.45, 0.65],
    'price': [200, 150, 250, 180, 210, 160, 260, 190]
}

df = pd.DataFrame(data)
model = RandomForestRegressor(n_estimators=100)
model.fit(df[['season', 'demand_level', 'supply_level']], df['price'])

def predict_crop_price(season_code, demand, supply):
    # Map season name to code if necessary
    prediction = model.predict([[season_code, demand, supply]])
    return round(float(prediction[0]), 2)

def get_recommendations(location, current_season):
    # Logic based on location and season
    recommendations = {
        "summer": ["Tomato", "Okra", "Chilli"],
        "winter": ["Carrot", "Cabbage", "Potato"],
        "monsoon": ["Rice", "Sugar Cane", "Maize"]
    }
    suggested = recommendations.get(current_season.lower(), ["Tomato", "Onion"])
    
    return {
        "suggested_crops": suggested,
        "market_trend": "Increasing demand for organic produce in " + location,
        "best_time_to_sell": "Next 2 weeks for maximum profit"
    }
