import os
import json
import numpy as np
import faiss
from typing import List, Dict, Any, Optional
import google.generativeai as genai
from dotenv import load_dotenv

# Try importing sentence_transformers as an optional local embedding model
try:
    from sentence_transformers import SentenceTransformer
    ST_MODEL = SentenceTransformer("all-MiniLM-L6-v2")
except Exception:
    ST_MODEL = None

env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
load_dotenv(env_path)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
VECTORSTORE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "vectorstore")
os.makedirs(VECTORSTORE_DIR, exist_ok=True)

def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
    """
    Split text into chunks with overlap.
    """
    if not text:
        return []
    
    # Simple character-based splitting with overlap
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap
        
    # Filter empty chunks
    chunks = [c.strip() for c in chunks if len(c.strip()) > 10]
    return chunks

def get_embedding(text: str) -> np.ndarray:
    """
    Generate embedding for a single text. Falls back to local SentenceTransformer if Gemini is unavailable.
    """
    if ST_MODEL is not None:
        try:
            return np.array(ST_MODEL.encode(text), dtype=np.float32)
        except Exception as e:
            print(f"SentenceTransformer encoding failed: {e}. Trying Gemini...")

    if GEMINI_API_KEY:
        try:
            genai.configure(api_key=GEMINI_API_KEY)
            response = genai.embed_content(
                model="models/gemini-embedding-2",
                content=text,
                task_type="retrieval_document"
            )
            return np.array(response["embedding"], dtype=np.float32)
        except Exception as e:
            print(f"Gemini embedding failed: {e}")
            
    # Dummy mock embedding fallback (384 dimensions)
    np.random.seed(hash(text) % (2**32))
    return np.random.randn(384).astype(np.float32)

def get_embeddings_batch(texts: List[str]) -> np.ndarray:
    """
    Generate embeddings for a list of texts in batch.
    """
    if not texts:
        return np.empty((0, 384), dtype=np.float32)

    embeddings = []
    for text in texts:
        embeddings.append(get_embedding(text))
    return np.vstack(embeddings)

def save_vector_store(upload_id: int, chunks: List[str]):
    """
    Creates a FAISS index from document chunks and saves it alongside the chunk metadata.
    """
    if not chunks:
        return
    
    # Generate embeddings
    embeddings = get_embeddings_batch(chunks)
    dimension = embeddings.shape[1]
    
    # Build FAISS index
    index = faiss.IndexFlatL2(dimension)
    index.add(embeddings)
    
    # Save paths
    index_path = os.path.join(VECTORSTORE_DIR, f"upload_{upload_id}.index")
    chunks_path = os.path.join(VECTORSTORE_DIR, f"upload_{upload_id}_chunks.json")
    
    # Write files
    faiss.write_index(index, index_path)
    with open(chunks_path, "w", encoding="utf-8") as f:
        json.dump(chunks, f, ensure_ascii=False, indent=2)
        
    print(f"Saved vector store for upload {upload_id}: {len(chunks)} chunks.")

def load_vector_store(upload_id: int) -> Optional[tuple]:
    """
    Loads FAISS index and corresponding text chunks for a given upload.
    """
    index_path = os.path.join(VECTORSTORE_DIR, f"upload_{upload_id}.index")
    chunks_path = os.path.join(VECTORSTORE_DIR, f"upload_{upload_id}_chunks.json")
    
    if not os.path.exists(index_path) or not os.path.exists(chunks_path):
        return None
        
    try:
        index = faiss.read_index(index_path)
        with open(chunks_path, "r", encoding="utf-8") as f:
            chunks = json.load(f)
        return index, chunks
    except Exception as e:
        print(f"Error loading vector store for upload {upload_id}: {e}")
        return None

def query_vector_store(upload_id: int, query: str, k: int = 5) -> List[str]:
    """
    Retrieves the k most semantically relevant chunks for a user query.
    """
    store = load_vector_store(upload_id)
    if not store:
        return []
        
    index, chunks = store
    
    # Get query embedding
    query_emb = get_embedding(query).reshape(1, -1)
    
    # Search
    distances, indices = index.search(query_emb, min(k, len(chunks)))
    
    # Retrieve matching texts
    results = []
    for idx in indices[0]:
        if 0 <= idx < len(chunks):
            results.append(chunks[idx])
            
    return results

def delete_vector_store(upload_id: int):
    """
    Deletes the FAISS index and chunks file when an upload is deleted.
    """
    index_path = os.path.join(VECTORSTORE_DIR, f"upload_{upload_id}.index")
    chunks_path = os.path.join(VECTORSTORE_DIR, f"upload_{upload_id}_chunks.json")
    
    if os.path.exists(index_path):
        try:
            os.remove(index_path)
        except Exception as e:
            print(f"Error deleting index file: {e}")
            
    if os.path.exists(chunks_path):
        try:
            os.remove(chunks_path)
        except Exception as e:
            print(f"Error deleting chunks file: {e}")
            
    print(f"Deleted vector store files for upload {upload_id}.")
