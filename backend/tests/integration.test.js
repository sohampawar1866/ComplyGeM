import { test, describe, before } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import dotenv from 'dotenv'
import {
  User,
  Tender,
  Bid,
  ComplianceReport,
  AuditLog,
} from '../src/models/index.js'

describe('ComplyGeM Backend Integration & Contract Test Suite', () => {
  before(() => {
    dotenv.config({ path: '../.env' })
    if (!process.env.ACCESS_TOKEN_SECRET) {
      process.env.ACCESS_TOKEN_SECRET = '86190a797367346bcdc34c558b5d8864a0e71e9220f6d6bc760a2c224bbc905c0177ee700921a52c90707e8c966bc9f86aa29e9fa86fc00d39b4311f73c0c71e'
    }
    if (!process.env.ACCESS_TOKEN_EXPIRY) {
      process.env.ACCESS_TOKEN_EXPIRY = '15m'
    }
    if (!process.env.REFRESH_TOKEN_SECRET) {
      process.env.REFRESH_TOKEN_SECRET = 'e81bd6edf10c80c56f03b0f41dd3427f65193110b0c284490d9292cb939f74c84ba422c60c53cb52d51acaa79eba4adaebc72350badf807df2d488cc149bc279'
    }
    if (!process.env.REFRESH_TOKEN_EXPIRY) {
      process.env.REFRESH_TOKEN_EXPIRY = '7d'
    }
  })

  test('1. User Schema, Password Verification & JWT Token Generation', async () => {
    const rawPassword = 'SecureOfficerPassword123!'
    const hashedPassword = await bcrypt.hash(rawPassword, 10)

    const user = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Ashutosh Porwal',
      email: 'ashutosh.porwal@cpcl.gov.in',
      password: hashedPassword,
      role: 'PROCUREMENT_OFFICER',
      officer_department: 'Procurement Directorate',
      officer_designation: 'Chief Procurement Manager',
      is_verified: true,
    })

    // Validate against Mongoose schema
    await user.validate()
    assert.ok(user._id, 'User must have a valid ObjectId')
    assert.equal(user.role, 'PROCUREMENT_OFFICER')

    // Password comparison
    const isMatch = await user.isPasswordCorrect(rawPassword)
    assert.equal(isMatch, true, 'Valid password must match bcrypt hash')

    const isWrong = await user.isPasswordCorrect('WrongPassword!')
    assert.equal(isWrong, false, 'Invalid password must not match')

    // JWT Access Token Generation and Verification
    const accessToken = user.generateAccessToken()
    assert.ok(accessToken, 'Access token must be generated')
    const decodedAccess = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET)
    assert.equal(decodedAccess.email, 'ashutosh.porwal@cpcl.gov.in')
    assert.equal(decodedAccess.role, 'PROCUREMENT_OFFICER')

    // JWT Refresh Token Generation and Verification
    const refreshToken = user.generateRefreshToken()
    assert.ok(refreshToken, 'Refresh token must be generated')
    const decodedRefresh = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET)
    assert.equal(String(decodedRefresh._id), String(user._id))
  })

  test('2. Tender Schema & Criteria Preservation Contract', async () => {
    const tenderId = `CPCL/MR/2026/PROC/${Date.now()}`
    const tender = new Tender({
      _id: new mongoose.Types.ObjectId(),
      tender_id: tenderId,
      tender_number: tenderId,
      title: 'Supply of High Pressure Catalytic Valves',
      description: 'Procurement of critical API-6D valves for Manali Refinery HCU-III.',
      organization: 'Chennai Petroleum Corporation Limited (CPCL)',
      department: 'Hydrocracker Unit (HCU-III)',
      location: 'Manali, Chennai',
      refinery_unit: 'HCU-III',
      category: 'Mechanical',
      estimated_value: 125000000,
      emdAmount: 2500000,
      min_turnover: 50000000,
      min_make_in_india_pct: 50,
      mse_preference: true,
      land_border_compliance: true,
      selected_legal_preset_ids: ['LEG_GST', 'LEG_PAN', 'LEG_LAND_BORDER', 'MII_LOCAL_CONTENT'],
      eligibility_criteria: [
        {
          criterion_id: 'CRIT_FIN_TURNOVER',
          field: 'annual_turnover_inr',
          operator: '>=',
          value: 50000000,
          mandatory: true,
          note: 'Minimum turnover INR 5 Cr',
        },
        {
          criterion_id: 'CRIT_LAND_BORDER',
          field: 'land_border_declaration',
          operator: '==',
          value: true,
          mandatory: true,
          note: 'Rule 144(xi) compliance',
        },
      ],
      required_documents: ['GST Certificate', 'Audited Financials', 'Land Border Undertaking'],
      tender_document_url: '/uploads/tenders/nit-CPCL-2026.pdf',
      tender_document_name: 'nit-CPCL-2026.pdf',
      tender_document_size: 1048576,
      tender_document_pages: 14,
      full_text: 'TENDER SPECIFICATIONS AND GENERAL CONDITIONS FOR CPCL REFINERY HCU-III',
      status: 'published',
    })

    await tender.validate()
    assert.equal(tender.estimated_value, 125000000)
    assert.equal(tender.min_turnover, 50000000)
    assert.equal(tender.min_make_in_india_pct, 50)
    assert.equal(tender.land_border_compliance, true)
    assert.equal(tender.tender_document_url, '/uploads/tenders/nit-CPCL-2026.pdf')
    assert.equal(tender.tender_document_name, 'nit-CPCL-2026.pdf')
    assert.equal(tender.tender_document_pages, 14)
    assert.equal(tender.selected_legal_preset_ids.length, 4)
    assert.equal(tender.eligibility_criteria.length, 2)
    assert.equal(tender.eligibility_criteria[0].operator, '>=')
  })

  test('3. Bid Schema & Declared Attributes Preservation ({ strict: false })', async () => {
    const tenderId = `CPCL/MR/2026/PROC/${Date.now()}`
    const bid = new Bid({
      _id: new mongoose.Types.ObjectId(),
      tender_id: tenderId,
      bidder_id: 'BIDDER_SOVEREIGN_001',
      company_name: 'Bharat Heavy Valves Private Limited',
      gstin: '33AABCB1234E1Z5',
      pan: 'AABCB1234E',
      status: 'submitted',
      total_bid_amount: 118000000,
      declared_attributes: {
        gstin: '33AABCB1234E1Z5',
        pan: 'AABCB1234E',
        udyam_registration: 'UDYAM-TN-02-0045812',
        annual_turnover_inr: 85000000,
        local_content_percent_claimed: 65,
        land_border_declaration: true,
        custom_refinery_experience_years: 12, // tests { strict: false } preservation
      },
      documents: [
        new mongoose.Types.ObjectId(),
        new mongoose.Types.ObjectId(),
      ],
    })

    await bid.validate()
    assert.equal(bid.declared_attributes.gstin, '33AABCB1234E1Z5')
    assert.equal(bid.declared_attributes.annual_turnover_inr, 85000000)
    assert.equal(bid.declared_attributes.local_content_percent_claimed, 65)
    assert.equal(bid.declared_attributes.land_border_declaration, true)
    assert.equal(bid.declared_attributes.custom_refinery_experience_years, 12, 'Custom attribute must not be stripped')
    assert.equal(bid.documents.length, 2)
  })

  test('4. Compliance Report Lifecycle & Officer Determination Contract', async () => {
    const report = new ComplianceReport({
      _id: new mongoose.Types.ObjectId(),
      bid: new mongoose.Types.ObjectId(),
      bidder_id: 'BIDDER_SOVEREIGN_001',
      tender_id: 'CPCL/MR/2026/PROC/101',
      overallScore: 92,
      riskLevel: 'LOW',
      systemRecommendation: 'Qualify',
      status: 'COMPLIANT',
      finalDecision: 'Pending',
      verifications: [
        {
          api: 'GST_API',
          identifier: '33AABCB1234E1Z5',
          type: 'GST_REGISTRATION',
          status: 'VERIFIED',
          confidence: 0.98,
        },
      ],
      documentChecks: [
        {
          docType: 'GST_CERTIFICATE',
          status: 'verified',
          confidence: 0.98,
        },
      ],
      discrepancies: [],
      officer_decision: {
        decision: 'QUALIFIED',
        officer_id: new mongoose.Types.ObjectId(),
        officer_name: 'Ashutosh Porwal',
        timestamp: new Date(),
        comments: 'Verified against sovereign GSTN and CBDT registers.',
      },
    })

    await report.validate()
    assert.equal(report.overallScore, 92)
    assert.equal(report.officer_decision.decision, 'QUALIFIED')
    assert.equal(report.officer_decision.officer_name, 'Ashutosh Porwal')
  })

  test('5. Audit Log Model Validation', async () => {
    const audit = new AuditLog({
      _id: new mongoose.Types.ObjectId(),
      action: 'TENDER_CREATED',
      actor: new mongoose.Types.ObjectId(),
      targetType: 'Tender',
      targetId: new mongoose.Types.ObjectId(),
      details: {
        tender_number: 'CPCL/MR/2026/PROC/101',
        title: 'High Pressure Valves',
      },
    })

    await audit.validate()
    assert.equal(audit.action, 'TENDER_CREATED')
    assert.equal(audit.targetType, 'Tender')
  })
})
