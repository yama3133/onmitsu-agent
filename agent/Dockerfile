# AgentCore Runtime 用コンテナ。
# AgentCore Browser Tool（マネージドブラウザ）にCDP接続するだけなので、
# ローカルChromiumバイナリは同梱しない（軽量化のため）。
FROM --platform=linux/arm64 python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY onmitsu/ ./onmitsu/
COPY runtime_app.py .

EXPOSE 8080

CMD ["python", "runtime_app.py"]
