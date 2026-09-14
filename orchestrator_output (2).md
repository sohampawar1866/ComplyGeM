# PS-100 Agentic Compliance Pipeline Output

```text
============================================================
PS-100 AGENTIC COMPLIANCE PIPELINE
============================================================

Tender ID : TENDER-2025-INFRA-001
Bidder    : ABC Infrastructure Pvt Ltd
Run ID    : RUN-4DF31EBA28

Documents
------------------------------------------------------------
Tender documents        : 1
Bidder documents        : 13
Total pages             : 48

Requirement extraction
------------------------------------------------------------
Requirements detected   : 8
Mandatory               : 7
Optional                : 1

[REQUIREMENT AGENT] >> Processing tender...
[REQUIREMENT AGENT] OK Requirements extracted: 8

------------------------------------------------------------
[R01] Minimum Average Annual Turnover
------------------------------------------------------------
Type       : FINANCIAL
Mandatory  : YES

Requirement:
Bidder must have an average annual turnover of at least Rs 10 crore during FY2023, FY2024, FY2025.

Required Documents:
  - audited_financial_statements

Required Fields:
  - turnover_fy2023
  - turnover_fy2024
  - turnover_fy2025

------------------------------------------------------------
[R02] Similar Project Experience
------------------------------------------------------------
Type       : EXPERIENCE
Mandatory  : YES

Requirement:
Bidder shall have successfully completed at least 3 similar infrastructure projects of value Rs 2 crore or more each during the preceding 5 years.

Required Documents:
  - work_order
  - completion_certificate

Required Fields:
  - project_name
  - client
  - project_value
  - start_date
  - completion_date
  - project_type

------------------------------------------------------------
[R03] Valid GST Registration
------------------------------------------------------------
Type       : LEGAL
Mandatory  : YES

Requirement:
Bidder must possess a valid active GST registration certificate.

Required Documents:
  - gst_certificate

Required Fields:
  - gstin
  - legal_name
  - registration_date
  - status

------------------------------------------------------------
[R04] Udyam (MSME) Registration
------------------------------------------------------------
Type       : LEGAL
Mandatory  : YES

Requirement:
Bidder must possess a valid Udyam (MSME) registration.

Required Documents:
  - udyam_certificate

Required Fields:
  - udyam_number
  - enterprise_name
  - enterprise_category
  - validity_date

------------------------------------------------------------
[R05] ISO 9001:2015 Certification
------------------------------------------------------------
Type       : TECHNICAL
Mandatory  : NO

Requirement:
The bidder ISO 9001:2015 certification must be valid as of the bid submission date.

Required Documents:
  - iso_certificate

Required Fields:
  - certificate_number
  - issuing_body
  - issue_date
  - expiry_date
  - scope

------------------------------------------------------------
[R06] PAN Registration
------------------------------------------------------------
Type       : LEGAL
Mandatory  : YES

Requirement:
Bidder must possess a valid PAN.

Required Documents:
  - pan_card

Required Fields:
  - pan_number
  - entity_name

------------------------------------------------------------
[R07] EPFO Registration
------------------------------------------------------------
Type       : LEGAL
Mandatory  : YES

Requirement:
Bidder must possess a valid EPFO registration.

Required Documents:
  - epfo_certificate

Required Fields:
  - epfo_number
  - establishment_name

------------------------------------------------------------
[R08] ESIC Registration
------------------------------------------------------------
Type       : LEGAL
Mandatory  : YES

Requirement:
Bidder must possess a valid ESIC registration.

Required Documents:
  - esic_certificate

Required Fields:
  - esic_number
  - employer_name

============================================================
BACKGROUND VERIFICATION
============================================================
Requirement   Service       Input                Result         
------------------------------------------------------------
R03           GST           27AABCA1234R1Z5      VERIFIED       
R04           UDYAM         UDYAM-MH-01-001234   MISMATCH       
R06           PAN           AABCA1234R           VERIFIED       
UNKNOWN       MCA           U45200MH2010PTC123   VERIFIED       
R05           ISO           ISO-MH-2022-9001-4   MANUAL_REVIEW  
R07           EPFO          PU/PUN/1234567/000   MISMATCH       
R08           ESIC          33000123450001001    API_UNAVAILABLE

[EVIDENCE AGENT] >> Processing R01
Requirement:
  Minimum Average Annual Turnover

Candidate documents found : 1
Relevant evidence         : 3
Rejected evidence         : 0

Evidence:
  [OK] DOC-001       Page 5
    Value: 124000000
  [OK] DOC-001       Page 11
    Value: 148000000
  [OK] DOC-001       Page 18
    Value: 165000000

[EVIDENCE AGENT] >> Processing R02
Requirement:
  Similar Project Experience

Candidate documents found : 2
Relevant evidence         : 2
Rejected evidence         : 4

Evidence:
  [OK] DOC-004       Page 1
    Value: {'project_name': 'Construction of ROB (Road Over Bridge) at Nashik', 'client': 'Public Works Department, Maharashtra', 'project_value': 28500000, 'start_date': '2022-06-01', 'completion_date': '2023-11-30', 'project_type': 'Infrastructure'}
  [OK] DOC-006       Page 1
    Value: {'project_name': 'Storm Water Drainage Infrastructure, Kothrud Zone', 'client': 'Pune Municipal Corporation', 'project_value': 19000000, 'start_date': '2023-03-01', 'completion_date': '2023-12-31', 'project_type': 'Infrastructure'}
  [REJ] DOC-002       Page 2
    Rejected because: Client not explicitly mentioned in the chunk
  [REJ] DOC-003       Page 1
    Rejected because: Start date not provided
  [REJ] DOC-005       Page 1
    Rejected because: Client and start date not explicitly mentioned
  [REJ] DOC-007       Page 1
    Rejected because: Client and start date not explicitly mentioned

[EVIDENCE AGENT] >> Processing R03
Requirement:
  Valid GST Registration

Candidate documents found : 1
Relevant evidence         : 1
Rejected evidence         : 0

Evidence:
  [OK] DOC-008       Page 1
    Value: {'gstin': '27AABCA1234R1Z5', 'legal_name': 'ABC Infrastructure Private Limited', 'registration_date': '2017-07-01', 'status': 'ACTIVE'}

[EVIDENCE AGENT] >> Processing R04
Requirement:
  Udyam (MSME) Registration

Candidate documents found : 1
Relevant evidence         : 3
Rejected evidence         : 0

Evidence:
  [OK] DOC-009       Page 1
    Value: UDYAM-MH-01-0012345
  [OK] DOC-009       Page 1
    Value: ABC Infra Pvt Ltd
  [OK] DOC-009       Page 1
    Value: Small Enterprise

[EVIDENCE AGENT] >> Processing R05
Requirement:
  ISO 9001:2015 Certification

Candidate documents found : 1
Relevant evidence         : 1
Rejected evidence         : 0

Evidence:
  [OK] DOC-010       Page 1
    Value: {'certificate_number': 'ISO-MH-2022-9001-4567', 'issuing_body': 'Bureau Veritas Certification India Pvt Ltd', 'issue_date': '2022-11-10', 'expiry_date': '2025-11-09', 'scope': 'Design, construction and project management of civil infrastructure works'}

[EVIDENCE AGENT] >> Processing R06
Requirement:
  PAN Registration

Candidate documents found : 0
Relevant evidence         : 0
Rejected evidence         : 0

[EVIDENCE AGENT] >> Processing R07
Requirement:
  EPFO Registration

Candidate documents found : 0
Relevant evidence         : 0
Rejected evidence         : 0

[EVIDENCE AGENT] >> Processing R08
Requirement:
  ESIC Registration

Candidate documents found : 0
Relevant evidence         : 0
Rejected evidence         : 0

[COMPLIANCE ENGINE] >> Evaluating rules against evidence...

[R01] PASS
Source: DETERMINISTIC
Rule: Minimum Average Annual Turnover

[R02] PARTIAL
Source: DETERMINISTIC
Rule: Similar Project Experience

[R03] PASS
Source: DETERMINISTIC
Rule: Valid GST Registration

[R04] CONTRADICTION
Source: DETERMINISTIC
Rule: Udyam (MSME) Registration

[R05] VERIFICATION_UNAVAILABLE
Source: DETERMINISTIC
Rule: ISO 9001:2015 Certification

[R06] PASS
Source: DETERMINISTIC
Rule: PAN Registration

[R07] CONTRADICTION
Source: DETERMINISTIC
Rule: EPFO Registration

[R08] VERIFICATION_UNAVAILABLE
Source: DETERMINISTIC
Rule: ESIC Registration

[INVESTIGATOR] >> R04
Trigger:
  NAME_MISMATCH

------------------------------------------------------------
IDENTITY CROSS-CHECK
------------------------------------------------------------
Field                Bidder               Official            
------------------------------------------------------------
Enterprise Name      ABC Infrastructure   ABC Infra Pvt Ltd   

------------------------------------------------------------
INVESTIGATION RESULT
------------------------------------------------------------
Issue:
NAME_MISMATCH

Potential explanation:
All other official records (GST, PAN, MCA) confirm the full legal name, while Udyam and EPFO use the abbreviated form "ABC Infra Pvt Ltd". The discrepancy is attributable to a common abbreviation rather than a different entity.

Status:
RESOLVED

Source: INVESTIGATOR AGENT

Recommended action:
No further action required; retain the current verification outcomes and note the abbreviation explanation in the audit trail.

[INVESTIGATOR] >> R07
Trigger:
  NAME_MISMATCH

------------------------------------------------------------
IDENTITY CROSS-CHECK
------------------------------------------------------------
Field                Bidder               Official            
------------------------------------------------------------
establishment_name   ABC INFRASTRUCTURE   ABC INFRA           

------------------------------------------------------------
INVESTIGATION RESULT
------------------------------------------------------------
Issue:
NAME_MISMATCH

Potential explanation:
The mismatch appears to be due to EPFO using an abbreviated version of the legal name ('INFRA' vs 'INFRASTRUCTURE'), consistent with other government records. However, no direct documentary evidence (e.g., EPFO registration certificate or official name change letter) is available to conclusively confirm that both refer to the same legal entity.

Status:
UNRESOLVED

Source: INVESTIGATOR AGENT

Recommended action:
Request the EPFO registration certificate or an official affidavit/letter confirming that 'ABC INFRA' is the same entity as 'ABC INFRASTRUCTURE'. If available, obtain a trade name or abbreviation declaration from the company.

[SCORING ENGINE] >> Calculating final score...

[RECOMMENDATION AGENT] >> Generating narrative summary...

[CRITIC AGENT] >> Validating narrative against rules...

============================================================
PERFORMANCE
============================================================
Node                           Time
------------------------------------------------------------
Evidence Retrieval             12.10 s
Compliance Engine              0.00 s
Investigator Agent             24.74 s
Scoring                        0.00 s
Recommendation LLM             16.14 s
Critic                         13.01 s
Report Assembly                0.00 s
------------------------------------------------------------
Total                          65.99 s

============================================================
DECISION AUDIT
============================================================
Total Requirements        : 8
PASS                      : 3
FAIL                      : 0
PARTIAL                   : 1
CONTRADICTION             : 2
VERIFICATION_UNAVAILABLE  : 2

Mandatory Requirements:
  PASS                     : 0
  NOT PASSED / REVIEW      : 3

Background Checks:
  Verified                 : 3
  Mismatch                 : 2
  Contradiction            : 0
  Api_Unavailable          : 1
  Manual_Review            : 1

Agent Investigations:
  Triggered                : 2
  Resolved                 : 1
  Unresolved               : 1

Human Review Required:
  R02 (Similar Project Experience): PARTIAL ? 1 of 3 required qualifying...
  R04 (Udyam (MSME) Registration): CONTRADICTION ? Enterprise name in Ud...
  R07 (EPFO Registration): CONTRADICTION ? Establishment name in EPFO po...
  R07: The mismatch appears to be due to EPFO using an abbreviated versi...
  R05: Manual verification required -- Document expiry 2025-11-09 ? bid ...
  R08: Manual verification required -- Verification API unavailable: ESI...
```
