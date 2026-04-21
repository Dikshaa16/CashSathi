@echo off
echo 🎤 FINSATHI Voice Assistant Setup
echo ==================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    exit /b 1
)

echo ✅ Node.js is installed
node --version
echo.

REM Backend setup
echo 📦 Installing backend dependencies...
cd backend
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Backend dependency installation failed
    exit /b 1
)

echo ✅ Backend dependencies installed
echo.

REM Check if .env exists
if not exist .env (
    echo 📝 Creating .env file from .env.example...
    copy .env.example .env
    echo ⚠️  Please edit backend\.env and add your API keys:
    echo    - GROQ_API_KEY (get from https://console.groq.com/)
    echo    - ELEVENLABS_API_KEY (get from https://elevenlabs.io/)
    echo.
)

cd ..

REM Frontend setup
echo 📦 Installing frontend dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Frontend dependency installation failed
    exit /b 1
)

echo ✅ Frontend dependencies installed
echo.

echo 🎉 Setup complete!
echo.
echo Next steps:
echo 1. Edit backend\.env and add your API keys
echo 2. Start backend: cd backend ^&^& npm run dev
echo 3. Start frontend: npm run dev
echo 4. Open http://localhost:5173 in your browser
echo.
echo 📖 Read VOICE_ASSISTANT_SETUP.md for detailed instructions

pause
