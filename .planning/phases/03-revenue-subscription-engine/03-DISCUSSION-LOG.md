# Phase 3: Revenue & Subscription Engine - Discussion Log

**Date:** 2026-09-09
**Phase:** 03-revenue-subscription-engine

## Discussion Summary

### 1. Subscription Tiers & Plan Limits Structure
- **Option Chosen:** 3-Tier Model
- **Details:**
  - `FREE_GOV`: 3 bids/month, basic OCR validation, standard support (₹0/mo).
  - `BUSINESS`: 25 bids/month, full AI OCR extraction, priority evaluation, advanced GFR discrepancy alerts (₹4,999/mo).
  - `ENTERPRISE`: Unlimited bids, dedicated API key access, custom GFR 151 rule engine, dedicated CPCL account manager (₹14,999/mo).

### 2. Payment Gateway & Integration Workflow
- **Option Chosen:** Direct Razorpay Checkout Modal + Express Webhook Listener
- **Details:**
  - Frontend Razorpay Checkout Modal integration in `bidder-portal`.
  - Backend endpoints at `/api/v1/payments`: `/create-order`, `/verify-payment` (HMAC SHA256 signature verification), and `/webhook` for async events (`payment.captured`, `subscription.charged`).

### 3. Subscription UI & Management Console Location
- **Option Chosen:** Dedicated `/subscription` page in `bidder-portal` + Revenue Analytics Widget in Admin Dashboard
- **Details:**
  - `/subscription` page featuring usage meters, plan upgrade options, and downloadable GST invoices.
  - Revenue analytics in `officer-dashboard` showing MRR, subscriber distribution, and transaction audit logs.

## Outcome
All key implementation decisions locked in `.planning/phases/03-revenue-subscription-engine/03-CONTEXT.md`.
