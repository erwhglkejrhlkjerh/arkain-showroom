@echo off
rem ARKAIN 쇼룸 v0.1 - 이 PC 에서 보기 (인터넷 필요: 3D 라이브러리)
cd /d "%~dp0"
start http://localhost:8790
python -m http.server 8790
