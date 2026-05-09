@echo off
REM Activate venv and run the Flask backend (Windows cmd)
pushd %~dp0
if exist venv\Scripts\activate.bat (
  call venv\Scripts\activate.bat
) else (
  echo Virtual environment not found at venv\Scripts\activate.bat
  echo Create one with: python -m venv venv
  popd
  exit /b 1
)
python app.py
popd
