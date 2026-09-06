# ComplyGeM — Backend

ComplyGeM is an AI-powered integrated bid compliance verification platform for GeM procurement.

The backend is responsible for authentication, tender and bidder management, document processing, AI integration, verification, compliance evaluation, scoring, risk analysis, evidence tracking, and officer review.

---

# 1. Backend Tech Stack

- Node.js
- Express.js
- MongoDB
- JWT Authentication
- REST APIs
- AI Service Integration
- External Verification APIs
- Git / GitHub

The backend is developed as a separate service from the frontend and AI service.

---

# 2. High-Level Architecture

```text
                         ┌──────────────────┐
                         │     Frontend     │
                         │   React / Vite   │
                         └────────┬─────────┘
                                  │
                             REST APIs
                                  │
                                  ▼
                         ┌──────────────────┐
                         │     Backend      │
                         │ Node.js + Express│
                         └────────┬─────────┘
                                  │
              ┌───────────────────┼───────────────────┐
              │                   │                   │
              ▼                   ▼                   ▼
        ┌───────────┐       ┌───────────┐      ┌──────────────┐
        │ MongoDB   │       │ AI Service│      │ Verification │
        │ Database  │       │           │      │   Services   │
        └───────────┘       └───────────┘      └──────────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │ Compliance Engine│
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │ Score + Risk +   │
                         │ Evidence         │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │ Officer Review   │
                         └──────────────────┘