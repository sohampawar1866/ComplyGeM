# Phase 5 Plan — Direct File Upload Pipeline & Live Ingestion

## Goal
Enable real multipart drag-and-drop document uploads in Bidder Wizard that feed uploaded PDFs directly into the OCR background processing queue instead of falling back to sample fixtures.

## Tasks
1. Add `multer` upload router to `backend/src/routes/document.routes.js`.
2. Configure PDF storage destination and sanitize uploaded file metadata.
3. Update `ocrWorker.js` to accept absolute file paths from uploaded documents.
4. Wire Bidder Wizard Step 3 file dropzone to dispatch real upload endpoints.
