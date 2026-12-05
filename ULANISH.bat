@echo off
chcp 65001 >nul
title Zulmatdagi Qalqon - o'yinga ulanish
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0ULANISH.ps1" %*
if errorlevel 1 pause
