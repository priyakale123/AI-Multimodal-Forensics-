from fastapi import FastAPI

app = FastAPI(
title="AI Multimodal Forensics API",
description="API for media authenticity and digital forensic analysis",
version="0.1.0"
)

@app.get("/")
def home():
    return {
"message": "AI Multimodal Forensics API is running!"
}

@app.get("/health")
def health_check():
    return {
"status": "healthy"
}
