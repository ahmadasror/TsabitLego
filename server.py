#!/usr/bin/env python3
"""TsabitLego server — FastAPI + uvicorn on port 8082."""
from dotenv import load_dotenv
load_dotenv()

import uvicorn

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8082)
