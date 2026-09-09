# Domain Pitfalls & Mitigations

1. **LLM Hallucination in Tender Scoring:**
   - *Risk:* LLM inventing compliance scores or missing non-compliant clauses.
   - *Mitigation:* Deterministic rule validation layer checks mandatory thresholds (turnover, MII%) before LLM synthesis.
2. **Silent Failure & Dummy Score Fallbacks:**
   - *Risk:* Catch blocks persisting placeholder scores (e.g., 85/100), misleading officers.
   - *Mitigation:* Catch blocks re-throw; job marked FAILED; UI explicitly reports "Pipeline Pending".
3. **Schema Incompatibility between Python and Node.js:**
   - *Risk:* Field mismatches (`doc_id` vs `document_id`) causing silent HTTP 500 errors.
   - *Mitigation:* Explicit Pydantic schemas in `schemas.py` and strict TypeScript definitions in `types.ts`.
4. **Rate Limiting on AI Services:**
   - *Risk:* Groq API 429 errors stalling concurrent evaluations.
   - *Mitigation:* 4-key round-robin rotation pool with automatic cooldown tracking.
