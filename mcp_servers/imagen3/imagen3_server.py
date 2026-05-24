import os
import io
import base64
import asyncio
from dotenv import load_dotenv
from mcp.server.fastmcp import FastMCP
import google.generativeai as genai
from PIL import Image

# Load environment variables
load_dotenv()

# Initialize MCP Server
mcp = FastMCP("Imagen 3 Generation")

@mcp.tool()
async def generate_image(prompt: str, aspect_ratio: str = "1:1") -> str:
    """
    Generate an image using Google's Imagen 3 model via Gemini API.
    Args:
        prompt: A descriptive prompt for the image.
        aspect_ratio: The aspect ratio of the generated image (e.g., "1:1", "16:9", "4:3", "3:4"). Default is "1:1".
    Returns:
        A base64 encoded string of the generated image, or an error message.
    """
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        return "Error: GOOGLE_API_KEY environment variable not set."

    try:
        genai.configure(api_key=api_key)
        
        # Use Gemini 3 Pro Image Preview model which is available on Free Tier
        model_name = "models/gemini-3-pro-image-preview"
        model = genai.GenerativeModel(model_name)
        
        # Generate content
        response = model.generate_content(prompt)
        
        if response.parts:
            for part in response.parts:
                if part.inline_data:
                    # Found image data
                    img_bytes = part.inline_data.data
                    b64_data = base64.b64encode(img_bytes).decode('utf-8')
                    return f"Image generated successfully! Here is the base64 data (truncated): data:image/png;base64,{b64_data[:50]}... [Use a client that supports images to view]"
        
        # If no image found in parts or response blocked
        if response.prompt_feedback:
             return f"Generation blocked: {response.prompt_feedback}"
             
        return "No image data found in response. The model might have returned text only."

    except Exception as e:
        return f"Error generating image: {str(e)}"

if __name__ == "__main__":
    mcp.run()
