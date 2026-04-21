@echo off
echo Checking for processes using port 3001...
echo.

for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do (
    echo Found process: %%a
    taskkill /F /PID %%a
    echo.
    echo Port 3001 is now free!
    goto :done
)

echo No process found using port 3001
:done
pause
