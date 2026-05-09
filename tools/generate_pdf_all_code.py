"""
Generate a single PDF containing all text source files in the repo.
Writes output to: code_for_plagiarism.pdf

Usage:
  python tools/generate_pdf_all_code.py

This script excludes large binary files and common folders with built artifacts or model weights.
"""
from fpdf import FPDF
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUTPUT = os.path.join(ROOT, 'code_for_plagiarism.pdf')

EXCLUDE_DIRS = {
    '.git', 'node_modules', 'build', 'dist', '__pycache__', 'Models', 'Models/', 'static', 'images', 'thumbs'
}
MAX_FILE_SIZE = 2 * 1024 * 1024  # 2 MB

TEXT_EXTS = {'.py', '.js', '.jsx', '.ts', '.tsx', '.json', '.md', '.txt', '.html', '.css', '.csv', '.bat', '.sh'}


def is_text_file(path):
    try:
        with open(path, 'rb') as f:
            chunk = f.read(4096)
            if b"\0" in chunk:
                return False
            return True
    except Exception:
        return False


def collect_files(root):
    files = []
    for dirpath, dirnames, filenames in os.walk(root):
        parts = set(part for part in dirpath.replace('\\', '/').split('/') if part)
        if parts & EXCLUDE_DIRS:
            continue
        for fn in filenames:
            fp = os.path.join(dirpath, fn)
            rel = os.path.relpath(fp, root)
            if any(seg.startswith('.') for seg in rel.split(os.sep)):
                # skip hidden files and folders
                continue
            if os.path.islink(fp):
                continue
            try:
                if os.path.getsize(fp) > MAX_FILE_SIZE:
                    continue
            except Exception:
                continue
            ext = os.path.splitext(fn)[1].lower()
            if ext in TEXT_EXTS or is_text_file(fp):
                files.append(fp)
    files.sort()
    return files


class PDFWriter(FPDF):
    pass


def make_pdf(file_list, out_path):
    pdf = PDFWriter()
    pdf.set_auto_page_break(auto=True, margin=12)
    pdf.add_page()
    pdf.set_font('Courier', 'B', 12)
    pdf.cell(0, 8, 'Repository code export', ln=1)
    pdf.set_font('Courier', '', 9)
    pdf.cell(0, 6, f'Total files: {len(file_list)}', ln=1)
    pdf.ln(4)

    for fp in file_list:
        rel = os.path.relpath(fp, ROOT).replace('\\', '/')
        pdf.add_page()
        pdf.set_font('Courier', 'B', 11)
        pdf.cell(0, 6, rel, ln=1)
        pdf.ln(2)
        pdf.set_font('Courier', '', 8)
        try:
            with open(fp, 'r', encoding='utf-8', errors='replace') as f:
                for raw_line in f:
                    line = raw_line.rstrip('\n').replace('\t', '    ')
                    # protect very long lines or unbroken tokens by splitting into chunks
                    chunk_size = 240
                    while line:
                        part = line[:chunk_size]
                        try:
                            pdf.multi_cell(0, 4, part)
                            line = line[len(part):]
                        except Exception:
                            # retry with smaller chunk to avoid "Not enough horizontal space" errors
                            chunk_size = max(8, chunk_size // 2)
                            if chunk_size <= 8:
                                # as a last resort, replace problematic chars and continue
                                safe_part = part.replace('\u200b', '')
                                try:
                                    pdf.multi_cell(0, 4, safe_part)
                                except Exception:
                                    pass
                                line = line[len(part):]
        except Exception as e:
            pdf.set_font('Courier', 'I', 8)
            pdf.multi_cell(0, 4, f'<<failed to read file: {e}>>')

    pdf.output(out_path)


if __name__ == '__main__':
    print('Collecting files...')
    files = collect_files(ROOT)
    print(f'Found {len(files)} files, generating PDF...')
    make_pdf(files, OUTPUT)
    print('PDF written to', OUTPUT)
