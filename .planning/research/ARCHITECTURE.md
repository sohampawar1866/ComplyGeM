# System Architecture

## Distributed Component Layout
```
[ Bidder Portal (:5173) ]     [ Officer Dashboard (:5174) ]
             │                              │
             └──────────────┬───────────────┘
                            ▼
               [ Express Backend (:8000) ]
              /             │             \
   [ MongoDB Store ]  [ Redis Queue ]  [ Mock Gov APIs ]
                            │
               ┌────────────┴────────────┐
               ▼                         ▼
      [ OCR Worker ]             [ AI Verification Worker ]
               │                         │
      [ Tesseract / PyMuPDF ]    [ Python Bridge (:8001) ]
                                         │
                                 [ LangGraph Multi-Agent ]
                                         │
                                 [ Groq Key Rotator ]
```

## Resilience & Redundancy
- **Queues:** Redis BullMQ with automatic fallback to async in-memory queue adapter if Redis is offline.
- **AI Engine:** Python bridge FastAPI endpoint with subprocess CLI fallback (`bridge_cli.py`).
- **Database:** Automatic environment selector choosing Docker MongoDB in development and MongoDB Atlas in production.
