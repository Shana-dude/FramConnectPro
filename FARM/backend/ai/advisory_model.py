from ai.hf_helper import query_hf_model

MODEL_ID = "google/flan-t5-base"

def get_agricultural_advice(query):
    # Prompt engineering for better agricultural context
    prompt = f"As an expert agricultural assistant, answer this: {query}"
    payload = {"inputs": prompt}
    response = query_hf_model(MODEL_ID, payload)
    
    if isinstance(response, list) and len(response) > 0:
        return response[0].get('generated_text', "Sorry, I couldn't generate advice at this time.")
    return "Error connecting to Advisory AI."
