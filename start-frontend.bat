@echo off
echo ================================================
echo STARTING LONAAT FRONTEND - PORT 3000
echo ================================================

echo.
echo [1/4] Killing existing Node.js processes...
taskkill /F /IM node.exe 2>nul
if %errorlevel% equ 0 (
    echo ✓ Killed existing Node.js processes
) else (
    echo ✓ No existing Node.js processes found
)

echo.
echo [2/4] Cleaning .next folder...
if exist .next (
    rmdir /S /Q .next
    echo ✓ Removed .next folder
) else (
    echo ✓ .next folder does not exist
)

echo.
echo [3/4] Checking port 3000...
netstat -ano | findstr :3000 >nul
if %errorlevel% equ 0 (
    echo ✗ ERROR: Port 3000 is already in use!
    echo ✗ Please free port 3000 before starting frontend
    pause
    exit /b 1
) else (
    echo ✓ Port 3000 is available
)

echo.
echo [4/4] Starting Next.js dev server...
echo ================================================
echo FRONTEND WILL RUN ON: http://localhost:3000
echo ================================================
echo.

npm run dev
