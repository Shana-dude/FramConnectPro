import os
import requests
from dotenv import load_dotenv

load_dotenv()

def detect_disease(image_path):
    HF_API_KEY = os.getenv('HUGGINGFACE_API_KEY')
    headers = {
        "Authorization": f"Bearer {HF_API_KEY}"
    }

    with open(image_path, "rb") as f:
        data = f.read()

    print("File received:", image_path)

    response = requests.post(
        "https://api-inference.huggingface.co/models/google/vit-base-patch16-224",
        headers=headers,
        data=data
    )

    if response.status_code != 200:
        print("HF error:", response.text)
        return {"error": "AI model failed"}

    result = response.json()
    print("HF response:", result)

    if isinstance(result, list) and len(result) > 0:
        return {
            "prediction": result[0]["label"],
            "confidence": result[0]["score"]
        }
    
    return {"prediction": "Unknown", "confidence": 0.0}
