import os
from PIL import Image
try:
    import pytesseract
except ImportError:
    pytesseract = None

from .ai_service import analyze_image

def perform_ocr(image_path: str) -> str:
    """
    Extracts text from an image using local Tesseract OCR.
    If it fails, automatically falls back to Gemini Multimodal API for high-quality OCR.
    """
    if pytesseract:
        try:
            # Open PIL image
            img = Image.open(image_path)
            # Try to extract text
            text = pytesseract.image_to_string(img)
            if text and text.strip():
                print("OCR extracted successfully using Tesseract.")
                return text.strip()
        except Exception as e:
            print(f"Tesseract OCR failed: {e}. Trying Gemini fallback...")
    
    # Fallback to Gemini API
    print("Running Gemini Multimodal OCR...")
    prompt = (
        "Extract all readable text, notes, equations, code, diagrams, or bullet points from this image. "
        "Format it cleanly using Markdown. Do not summarize; extract the actual content as closely as possible."
    )
    return analyze_image(image_path, prompt)
