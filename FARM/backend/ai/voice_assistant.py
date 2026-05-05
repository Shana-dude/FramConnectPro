import os
from gtts import gTTS
import uuid

def text_to_speech(text, lang='ta'):
    """
    Converts text to speech and returns the path to the audio file.
    'ta' for Tamil, 'en' for English.
    """
    try:
        tts = gTTS(text=text, lang=lang)
        filename = f"{uuid.uuid4()}.mp3"
        filepath = os.path.join('uploads', filename)
        tts.save(filepath)
        return filename
    except Exception as e:
        print(f"TTS Error: {e}")
        return None

def process_voice_query(text, lang='ta'):
    # In a real scenario, use FLAN-T5 or a intent classifier here
    # For now, we'll route it back to the advisory logic
    from ai.advisory_model import get_agricultural_advice
    response_text = get_agricultural_advice(text)
    
    audio_file = text_to_speech(response_text, lang)
    return {
        "text": response_text,
        "audio_url": f"/api/ai/audio/{audio_file}" if audio_file else None
    }
