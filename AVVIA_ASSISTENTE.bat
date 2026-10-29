@echo off
title Mio Assistente AI - Alberto Snidero
echo ===================================================
echo AVVIO MIO ASSISTENTE AI (app.albertosnidero.it)
echo ===================================================

cd /d "G:\Il mio Drive\MioAssistente\App-Mobile"

:: Avvia Server Python in background
start /b python server_gemini.py

:: Avvia Cloudflare Tunnel in background
start /b cloudflared.exe tunnel run --token eyJhIjoiNTlkNmU2NjhkMWE5MzBhYTVjOTQ2N2U5YzU4YTI1MzQiLCJ0IjoiNDNhMTY1ZmEtNmUyMS00Zjk3LWFkNWYtYjE1NjljNzgzNTIxIiwicyI6Ik5UVXdOMlkxTldVdE1EVmpOeTAwWTJOakxXSTVObUl0TXpNMU0yVXhNVE0yTUdZeSJ9

echo.
echo TUTTO ATTIVO!
echo Visita da qualsiasi dispositivo: https://app.albertosnidero.it
echo.
pause
