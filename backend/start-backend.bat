@echo off
cd /d "C:\Users\krism\OneDrive\Desktop\Alphawizz\Bug Analysis AI\backend"
call venv\Scripts\activate.bat
python -m uvicorn app.main:app --port 8000