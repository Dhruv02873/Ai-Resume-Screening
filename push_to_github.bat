@echo off
echo ========================================================
echo   Pushing AI Resume Screening to GitHub (FIXED)
echo ========================================================
echo.

cd /d "%~dp0"

echo [1/5] Resetting Git to remove secrets and node_modules...
if exist ".git" (
    rmdir /S /Q .git
    echo Old Git history removed.
)

echo.
echo [2/5] Initializing new Git repository...
git init

echo.
echo [3/5] Adding all files to commit (omitting ignored files)...
git add .

echo.
echo [4/5] Committing changes...
git commit -m "Initial commit with fully working application and bug fixes"

echo.
echo [5/5] Pushing to remote repository...
git branch -M main
git remote add origin https://github.com/Dhruv02873/Ai-Resume-Screening.git 2>nul
git push -u origin main --force

echo.
echo ========================================================
if %ERRORLEVEL% equ 0 (
    echo   SUCCESS! Project pushed to GitHub!
    echo   Check it out at: https://github.com/Dhruv02873/Ai-Resume-Screening
) else (
    echo   ERROR: Something went wrong during the push.
)
echo ========================================================
echo.
pause
