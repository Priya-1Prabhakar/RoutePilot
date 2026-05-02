@echo off
echo ========================================
echo   SmartChain - Supply Chain Platform
echo ========================================
echo.

echo [1/3] Installing Python dependencies...
cd backend
pip install -r requirements.txt -q
echo Done!

echo.
echo [2/3] Setting up database with sample data...
python seed.py
echo.

echo [3/3] Starting Python backend server...
start "SmartChain Backend" cmd /k "python -m uvicorn main:app --reload --port 8000"

echo.
echo Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo.
echo Starting React frontend...
cd ..\frontend
start "SmartChain Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo  Both servers are starting!
echo  Open your browser and go to:
echo  http://localhost:5173
echo ========================================
echo.
pause
