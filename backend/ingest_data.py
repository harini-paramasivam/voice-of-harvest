import os
import sys
try:
    import PyPDF2
except ImportError:
    PyPDF2 = None

from rag_utils import add_documents

def extract_text_from_pdf(pdf_path):
    text = ""
    if not PyPDF2:
        print("ERROR: PyPDF2 is not installed. Run 'pip install PyPDF2'")
        return text
    try:
        with open(pdf_path, "rb") as file:
            reader = PyPDF2.PdfReader(file)
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
    except Exception as e:
        print(f"Error reading {pdf_path}: {e}")
    return text

def chunk_text(text, chunk_size=1000, overlap=100):
    chunks = []
    start = 0
    text_len = len(text)
    while start < text_len:
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap
    return chunks

def ingest_file(file_path):
    print(f"Processing {file_path}...")
    if file_path.lower().endswith('.pdf'):
        text = extract_text_from_pdf(file_path)
    elif file_path.lower().endswith('.txt'):
        with open(file_path, 'r', encoding='utf-8') as f:
            text = f.read()
    else:
        print("Unsupported file format. Use PDF or TXT.")
        return

    if not text.strip():
        print("No text found in file.")
        return

    print("Chunking text...")
    chunks = chunk_text(text)
    print(f"Created {len(chunks)} chunks. Embedding and storing in ChromaDB via Gemini API...")
    
    # Adding in batches to manage payload sizes and API latency
    batch_size = 5
    total_added = 0
    for i in range(0, len(chunks), batch_size):
        batch = chunks[i:i+batch_size]
        metadatas = [{"source": os.path.basename(file_path)} for _ in batch]
        success = add_documents(batch, metadatas=metadatas)
        if success:
            total_added += len(batch)
        print(f"Processed chunk batch up to {min(i+batch_size, len(chunks))}/{len(chunks)}...")
        
    print(f"Successfully added {total_added} text chunks from {os.path.basename(file_path)} to the vector database.")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python ingest_data.py <path_to_pdf_or_txt>")
        print("Example: python ingest_data.py C:\\data\\agriculture_guide.pdf")
        sys.exit(1)
        
    for fpath in sys.argv[1:]:
        if os.path.exists(fpath):
            ingest_file(fpath)
        else:
            print(f"File not found: {fpath}")
