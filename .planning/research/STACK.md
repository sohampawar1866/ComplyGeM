# Technology Stack Analysis

## Core Ecosystem
- **Frontend:** React 18 with TypeScript, Vite build tool, Tailwind CSS, Lucide Icons, Recharts for visual analytics.
- **Backend:** Node.js Express 5 with async error wrappers, BullMQ queue adapter backed by ioredis, Socket.io for bidirectional communication.
- **Database:** MongoDB 7.0 via Mongoose ODM.
- **OCR Pipeline:** Python 3.13, Tesseract 5.x, PyMuPDF (fitz) for PDF rasterization and text bounding box extraction.
- **AI & Reasoning:** LangGraph 1.2+ state graph architecture, LangChain core, Groq Cloud API (`openai/gpt-oss-20b`) with multi-key round-robin rotation.

## Confidence Level
- **Overall Stack Confidence:** HIGH (verified in running codebase with passing builds).
