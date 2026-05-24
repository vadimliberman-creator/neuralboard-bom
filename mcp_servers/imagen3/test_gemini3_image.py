import os
import google.generativeai as genai
from dotenv import load_dotenv
import PIL.Image
import io
import time

load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=api_key)

print("Generating Terminator AI Image...")

prompt = "Metallic terminator-style robotic face with glowing red eye, text 'AI' on forehead, surrounded by glowing multicolored fiber optic nerves flowing in background, dark cybernetic atmosphere, high contrast, 8k resolution, cinematic lighting"

# Path to save
save_path = r"c:\Users\Marina Liberman\OneDrive - BSI\שולחן העבודה\VADIM_NEW\frontend\public\terminator_ai_nerves.png"

try:
    model = genai.GenerativeModel('models/gemini-3-pro-image-preview')
    
    # Retry logic for rate limits
    max_retries = 5
    response = None
    
    for i in range(max_retries):
        try:
            response = model.generate_content(prompt)
            break
        except Exception as e:
            if "429" in str(e) or "Resource has been exhausted" in str(e):
                print(f"Rate limited. Waiting 45s... ({i+1}/{max_retries})")
                time.sleep(45)
            else:
                raise e
    
    if response and response.parts:
        for part in response.parts:
            if part.inline_data:
                print("Image data found!")
                img = PIL.Image.open(io.BytesIO(part.inline_data.data))
                
                # Ensure directory exists (it should)
                os.makedirs(os.path.dirname(save_path), exist_ok=True)
                
                img.save(save_path)
                print(f"Saved to {save_path}")
            else:
                print("Text content received instead:", part.text)
    else:
        print("No parts in response. Feedback:", response.prompt_feedback)

except Exception as e:
    print(f"Error: {e}")
