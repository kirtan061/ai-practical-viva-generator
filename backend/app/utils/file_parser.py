import os
import pypdf
import docx2txt
from pptx import Presentation
from PIL import Image

def extract_text_from_pdf(filepath: str) -> str:
    text = ""
    try:
        reader = pypdf.PdfReader(filepath)
        for page in reader.pages:
            t = page.extract_text()
            if t:
                text += t + "\n"
    except Exception as e:
        print(f"Error reading PDF {filepath}: {e}")
        text = f"Error reading PDF file: {str(e)}"
    return text

def extract_text_from_docx(filepath: str) -> str:
    try:
        return docx2txt.process(filepath)
    except Exception as e:
        print(f"Error reading DOCX {filepath}: {e}")
        return f"Error reading DOCX file: {str(e)}"

def extract_text_from_pptx(filepath: str) -> str:
    text = ""
    try:
        prs = Presentation(filepath)
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text:
                    text += shape.text + "\n"
    except Exception as e:
        print(f"Error reading PPTX {filepath}: {e}")
        text = f"Error reading PPTX file: {str(e)}"
    return text

def extract_text_from_txt(filepath: str) -> str:
    for encoding in ("utf-8", "latin-1", "cp1252"):
        try:
            with open(filepath, "r", encoding=encoding) as f:
                return f.read()
        except UnicodeDecodeError:
            continue
    return "Error: Could not decode text file."

def extract_text(filepath: str) -> str:
    ext = os.path.splitext(filepath)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(filepath)
    elif ext == ".docx":
        return extract_text_from_docx(filepath)
    elif ext == ".pptx":
        return extract_text_from_pptx(filepath)
    elif ext == ".txt":
        return extract_text_from_txt(filepath)
    elif ext in (".png", ".jpg", ".jpeg", ".webp", ".bmp"):
        # Image text extraction will use OCR service
        return ""
    else:
        return f"Unsupported file format: {ext}"
