import os
import requests
from dotenv import load_dotenv

load_dotenv()

HF_API_TOKEN = os.getenv('HUGGINGFACE_API_KEY')
BASE_URL = "https://api-inference.huggingface.co/models/"

def query_hf_model(model_id, payload):
    headers = {"Authorization": f"Bearer {HF_API_TOKEN}"}
    response = requests.post(f"{BASE_URL}{model_id}", headers=headers, json=payload)
    return response.json()

def query_hf_image(model_id, image_data):
    headers = {"Authorization": f"Bearer {HF_API_TOKEN}"}
    response = requests.post(f"{BASE_URL}{model_id}", headers=headers, data=image_data)
    return response.json()
