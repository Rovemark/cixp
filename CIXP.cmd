@echo off
cd /d "%~dp0"
node panel\start.js
if errorlevel 1 pause
