@echo off
setlocal EnableExtensions

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
set "SKILLS_DIR=%ROOT_DIR%\skills"
set "FAILED=0"

if not exist "%SKILLS_DIR%" (
  echo [ERROR] Shared skills directory not found: "%SKILLS_DIR%"
  exit /b 1
)

call :ensure_dir "%ROOT_DIR%\.github"
call :ensure_dir "%ROOT_DIR%\.trae"
call :ensure_dir "%ROOT_DIR%\.codebuddy"

call :link_skills "%ROOT_DIR%\.github\skills"
call :link_skills "%ROOT_DIR%\.trae\skills"
call :link_skills "%ROOT_DIR%\.codebuddy\skills"

if "%FAILED%"=="1" (
  echo.
  echo Completed with errors.
  exit /b 1
)

echo.
echo IDE skill links are ready.
exit /b 0

:ensure_dir
if not exist "%~1" (
  mkdir "%~1"
  echo [OK] Created directory: "%~1"
)
goto :eof

:link_skills
if exist "%~1" (
  echo [SKIP] Link target already exists: "%~1"
  goto :eof
)

cmd /c mklink /D "%~1" "%SKILLS_DIR%" >nul 2>nul
if not errorlevel 1 (
  echo [OK] Created symbolic link: "%~1" -> "%SKILLS_DIR%"
  goto :eof
)

cmd /c mklink /J "%~1" "%SKILLS_DIR%" >nul 2>nul
if not errorlevel 1 (
  echo [OK] Created directory junction: "%~1" -> "%SKILLS_DIR%"
  goto :eof
)

echo [ERROR] Failed to create link: "%~1"
echo         Try running this script as Administrator or enable Developer Mode.
set "FAILED=1"
goto :eof
