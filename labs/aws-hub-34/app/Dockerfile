FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
ADD --chmod=0444 https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem /rds-ca.pem
COPY app.py query.sql ./
USER 65532:65532
CMD ["gunicorn", "-b", "0.0.0.0:8080", "app:app"]
