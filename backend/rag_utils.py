import os
import chromadb
import uuid
import google.generativeai as genai

try:
    from dotenv import load_dotenv
except ImportError:
    def load_dotenv(*args, **kwargs): pass

BASE_DIR = os.path.dirname(__file__)
load_dotenv(os.path.join(BASE_DIR, '.env'))

DB_PATH = os.path.join(BASE_DIR, "chroma_db")
os.makedirs(DB_PATH, exist_ok=True)
client = chromadb.PersistentClient(path=DB_PATH)

def ensure_genai_configured():
    api_key = os.environ.get('GEMINI_API_KEY')
    if api_key:
        genai.configure(api_key=api_key)
    else:
        print("WARNING: GEMINI_API_KEY not found in environment. RAG utils may fail.")

def get_embedding(text):
    ensure_genai_configured()
    try:
        result = genai.embed_content(
            model="models/gemini-embedding-001",
            content=text,
            task_type="retrieval_document"
        )
        return result['embedding']
    except Exception as e:
        print(f"Error embedding content: {e}")
        return None

def get_query_embedding(text):
    ensure_genai_configured()
    try:
        result = genai.embed_content(
            model="models/gemini-embedding-001",
            content=text,
            task_type="retrieval_query"
        )
        return result['embedding']
    except Exception as e:
        print(f"Error embedding query: {e}")
        return None

def get_or_create_collection():
    return client.get_or_create_collection(name="agriculture_knowledge")

def add_documents(texts, metadatas=None):
    collection = get_or_create_collection()
    embeddings = []
    ids = []
    valid_texts = []
    valid_metadatas = []
    for i, text in enumerate(texts):
        emb = get_embedding(text)
        if emb:
            embeddings.append(emb)
            ids.append(str(uuid.uuid4()))
            valid_texts.append(text)
            if metadatas:
                valid_metadatas.append(metadatas[i])
    
    if embeddings:
        if metadatas:
            collection.add(
                embeddings=embeddings,
                documents=valid_texts,
                metadatas=valid_metadatas,
                ids=ids
            )
        else:
            collection.add(
                embeddings=embeddings,
                documents=valid_texts,
                ids=ids
            )
        return True
    return False

def query_documents(query_text, n_results=3):
    collection = get_or_create_collection()
    if collection.count() == 0:
        return []

    query_emb = get_query_embedding(query_text)
    if not query_emb:
        return []

    results = collection.query(
        query_embeddings=[query_emb],
        n_results=min(n_results, collection.count())
    )
    
    if results and results.get('documents') and len(results['documents']) > 0:
        return results['documents'][0]
    return []
