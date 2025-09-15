@echo off
chcp 65001 >nul
title Graph Backend - CSV数据解析服务

echo ================================================
echo 🎯 Graph Backend - CSV数据解析服务
echo ================================================
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误: 未找到Python，请先安装Python 3.7+
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo ✅ Python已安装
echo.

REM 切换到脚本目录
cd /d "%~dp0"

REM 启动服务器
echo 🚀 正在启动Graph Backend服务器...
echo 📍 服务地址: http://localhost:5000
echo.
echo 按 Ctrl+C 停止服务器
echo.

python start_server.py

pause







