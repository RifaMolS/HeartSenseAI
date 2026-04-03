@echo off
title HeartSense AI - ML Prediction Service
echo ==========================================
echo  HeartSense AI - ML Prediction Service
echo  Running on http://localhost:5001
echo ==========================================

cd /d "%~dp0"

:: Check if virtual environment exists
if not exist "venv" (
    echo [SETUP] Creating Python virtual environment...
    python -m venv venv
)

:: Activate virtual environment
call venv\Scripts\activate.bat

:: Install dependencies
echo [SETUP] Installing dependencies...
pip install -r requirements.txt --quiet

echo.
echo [START] Launching Flask ML Service on port 5001...
echo.
python app.py

pause
