# 🧠 AI Compliance Intelligence Engine (`ai-engine/`)

The core automated evaluation subsystem of ComplyGeM. Built on **LangGraph 1.2+**, **LangChain**, and **Groq LLMs**, it executes a deterministic multi-agent state graph combining LLM reasoning with mathematical rules engines to evaluate bidder compliance against GeM tender requirements.

---

## 🏗 Subsystem Architecture

```text
ai-engine/
├── orchestrator.py             # LangGraph StateGraph pipeline runner & graph definition
├── run_profile.py              # Multi-profile test runner
├── requirements.txt            # Python dependencies (langgraph, langchain-groq, pydantic)
├── .env                        # Groq API configuration
├── venv_mac/                   # Verified Python 3.13 virtual environment
│
├── agents/                     # 5 Specialized LLM Agents
│   ├── requirement_agent.py    # Extracts structured criteria from tender text
│   ├── evidence_agent.py       # Maps bidder document chunks to required criteria
│   ├── investigator_agent.py   # Investigates discrepancies against simulated gov registries
│   ├── recommendation_agent.py # Synthesizes findings into human-readable recommendations
│   └── critic_agent.py         # Reviews and validates scoring & recommendation consistency
│
├── engine/                     # 2 Deterministic Rule & Scoring Engines
│   ├── compliance_engine.py    # Evaluates boolean & numeric criteria against thresholds
│   └── scoring_engine.py       # Computes weighted compliance scores & risk categories
│
├── models/                     # Pydantic Schemas & Data Contracts
│   ├── state.py                # AgentState passed across LangGraph nodes
│   └── report.py               # 3-Section EvaluationReport output schema
│
└── data/                       # Profiles & Statutory Data
    ├── legal_presets.json      # 14 statutory checkpoint definitions
    └── profiles/               # 4 Benchmark evaluation test profiles
        ├── profile_1_perfect_match/
        ├── profile_2_incorrect_data/
        ├── profile_3_missing_fields/
        └── profile_4_complex_scenario/
```

---

## 🔄 The Multi-Agent LangGraph Workflow

```text
[ START ]
    │
    ▼
1. node_parse_requirements   ──> RequirementAgent parses tender criteria
    │
    ▼
2. node_extract_evidence     ──> EvidenceAgent extracts key fields from bidder docs
    │
    ▼
3. node_evaluate_compliance  ──> ComplianceEngine evaluates deterministic checks
    │
    ▼
4. node_investigate          ──> InvestigatorAgent probes discrepancies against registry APIs
    │
    ▼
5. node_compute_scores       ──> ScoringEngine calculates final compliance score & risk level
    │
    ▼
6. node_recommend            ──> RecommendationAgent generates procurement officer recommendation
    │
    ▼
7. node_critic               ──> CriticAgent verifies logical consistency (reflection loop)
    │
    ▼
[ END: 3-Section EvaluationReport ]
```

---

## 📊 Benchmark Test Profiles

| Profile ID | Scenario Description | Expected Outcome |
|---|---|---|
| `profile_1_perfect_match` | Fully compliant bidder, all documents and registry checks match | **Qualified** (Score: 100/100, Low Risk) |
| `profile_2_incorrect_data` | Financial turnover discrepancy and minor mismatch | **Manual Review** (Score: ~65-75, Medium Risk) |
| `profile_3_missing_fields` | Missing mandatory statutory declarations (Rule 144(xi), MII) | **Disqualified** (Score: <50, High Risk) |
| `profile_4_complex_scenario` | Mixed edge cases, debarment flags, and exemption claims | **Manual Review** / **Disqualified** |

---

## 🚀 Execution

### Using Platform Script Runner (Recommended)

From the project root:

```bash
# Run Profile 1 (Compliant baseline)
bash scripts/run-ai.sh --profile profile_1_perfect_match

# Run Profile 2 (Discrepancy scenario)
bash scripts/run-ai.sh --profile profile_2_incorrect_data

# Run Profile 3 (Missing requirements scenario)
bash scripts/run-ai.sh --profile profile_3_missing_fields

# Run all profiles sequentially
bash scripts/run-ai.sh --all
```

### Direct Python Execution

```bash
venv_mac/bin/python run_profile.py --profile profile_1_perfect_match
```

---

## 🔐 Environment Configuration

Configure your Groq API credentials in the project root `.env`:

```ini
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
```
