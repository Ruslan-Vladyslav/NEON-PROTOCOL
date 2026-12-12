@echo off
cd /d "%~dp0"
echo Starting NEON PROTOCOL server...
node server.js --open
pause
