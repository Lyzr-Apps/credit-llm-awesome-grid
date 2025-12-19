# Lyzr Credit Calculator Application - Agent Configuration

## Project Overview
Transform problem statements into Lyzr agent architectures and calculate implementation costs using a manager-subagent orchestration pattern.

## Workflow Structure
**File Location:** React Flow diagram stored in workflow state

### Workflow Architecture
```
User Input (Problem Statement)
    ↓
Credit Calculator Manager (Orchestrator)
    ├→ Architecture Designer Agent (Analyzer)
    │   └→ Architecture Specification Output
    ├→ Cost Estimator Agent (Calculator)
    │   └→ Cost Analysis Output
    ↓
Final Output (Architecture & Cost Results)
```

### Nodes
1. **user_input** (Input): Problem Statement
2. **manager_agent** (Agent): Credit Calculator Manager
3. **architect_agent** (Agent): Architecture Designer Agent
4. **cost_agent** (Agent): Cost Estimator Agent
5. **output_node** (Output): Architecture & Cost Results

### Edges
- user_input → manager_agent
- manager_agent → architect_agent
- manager_agent → cost_agent
- architect_agent → output_node
- cost_agent → output_node

---

## Agent Specifications

### 1. Credit Calculator Manager
**Type:** Manager/Orchestrator
**Agent ID:** `694545a48c35493b7de6ecf5`

**Configuration:**
- Provider: OpenAI
- Model: gpt-4.1
- Temperature: 0.3
- Top-p: 1.0
- Tool Configs: None

**Role:** Workflow Orchestrator
**Goal:** Coordinate architecture design and cost estimation

**Description:**
Coordinates architecture design and cost estimation workflow, aggregates architecture specifications with calculated costs into unified output.

**Managed Sub-Agents:**
1. Architecture Designer Agent (ID: `6945458f78787390cded8129`)
2. Cost Estimator Agent (ID: `69454599d9c1eef9bdbd3d78`)

**Responsibilities:**
- Accept user's problem statement
- Delegate to Architecture Designer Agent for system analysis
- Delegate to Cost Estimator Agent for financial planning
- Aggregate both outputs into comprehensive response
- Provide implementation summary with recommendations

**Response Schema:** `/app/project/response_schemas/credit_calculator_manager_response.json`

---

### 2. Architecture Designer Agent
**Type:** Sub-Agent (Analyzer)
**Agent ID:** `6945458f78787390cded8129`

**Configuration:**
- Provider: OpenAI
- Model: gpt-4.1
- Temperature: 0.4
- Top-p: 1.0
- Tool Configs: None

**Role:** System Architect
**Goal:** Design optimal Lyzr agent configurations

**Description:**
Analyzes problem statements to determine optimal Lyzr agent configuration including agent count, types (single/manager-subagent/independent), knowledge bases, tools, RAI requirements, and estimated token usage.

**Analysis Framework:**
1. **Agent Count & Types**
   - Single Agent: Simple, single-purpose tasks
   - Manager-Subagent: Complex workflows with specialized agents
   - Independent Agents: Parallel task execution

2. **Knowledge Base Requirements**
   - Identify data sources needed
   - Assess KB creation necessity

3. **Tool Requirements**
   - Gmail/Email integration
   - Slack messaging
   - Google Calendar scheduling
   - Google Sheets data management
   - Specialized tools based on use case

4. **RAI Requirements**
   - Basic: Standard safety filtering
   - Advanced: Enhanced compliance and moderation

5. **Token Usage Estimation**
   - Simple tasks: 1K-5K tokens/session
   - Medium complexity: 5K-20K tokens/session
   - Complex multi-step: 20K-100K tokens/session

**Output Fields:**
- agent_count: number
- agent_types: array
- knowledge_bases_needed: object {needed, description}
- tools_required: array
- rai_required: object {needed, level}
- estimated_tokens_per_session: number
- reasoning: string

**Response Schema:** `/app/project/response_schemas/architecture_designer_agent_response.json`

---

### 3. Cost Estimator Agent
**Type:** Sub-Agent (Calculator)
**Agent ID:** `69454599d9c1eef9bdbd3d78`

**Configuration:**
- Provider: OpenAI
- Model: gpt-4.1
- Temperature: 0.2
- Top-p: 1.0
- Tool Configs: None

**Role:** Financial Analyst
**Goal:** Calculate detailed costs based on architecture specifications

**Description:**
Calculates itemized and total costs based on architecture specifications using Lyzr pricing: KB creation ($1), Agent creation ($0.05), Session ($0.05), Tools ($0.10), Retrieval costs, RAI ($0.10/$1), Memory ($0.005), and model token pricing (GPT-5: $1.25/$10, Mini: $0.25/$2, Nano: $0.05/$0.40 per 1M tokens).

**Lyzr Pricing Model:**

#### One-Time Setup Costs:
- Knowledge Base Creation: $1.00 per KB
- Agent Creation: $0.05 per agent
- RAI Basic Setup: $0.10
- RAI Advanced Setup: $1.00

#### Per-Session Costs:
- Session Base Cost: $0.05
- Tools: $0.10 per tool per session
- Retrieval (if KB exists): $0.01 per retrieval
- Memory: $0.005 per MB stored per month

#### Model Token Pricing (per 1M tokens):
- GPT-5: $1.25 input / $10.00 output
- GPT-4.1: $0.30 input / $0.60 output
- GPT-4o-Mini: $0.25 input / $2.00 output
- Nano: $0.05 input / $0.40 output
- Claude-3.5-Sonnet: $0.80 input / $2.40 output

#### Usage Tiers:
- Low: 1,000 sessions/month
- Medium: 10,000 sessions/month
- High: 100,000 sessions/month

**Calculation Methodology:**
1. Sum all one-time setup costs
2. Calculate per-session cost breakdown (base + tools + retrieval + tokens)
3. Project monthly costs for each usage tier
4. Generate annual projections and cost optimization recommendations

**Output Fields:**
- one_time_costs: object {knowledge_bases, agent_creation, rai_setup, total, breakdown}
- per_session_costs: object {session_base, tools, retrieval, model_tokens, total, breakdown}
- monthly_projection: object {usage_tier, sessions_per_month, monthly_cost, calculation_details}
- cost_summary: object {setup_cost, monthly_cost, annual_cost, cost_per_session, recommendations}

**Response Schema:** `/app/project/response_schemas/cost_estimator_agent_response.json`

---

## Integration Points

### Manager-Subagent Communication
1. Manager receives problem statement from user
2. Manager sends problem statement to Architecture Designer
3. Architecture Designer returns architectural specs
4. Manager forwards specs to Cost Estimator
5. Cost Estimator returns cost breakdown
6. Manager aggregates both responses
7. Manager outputs unified result to user

### Response Schema Files
All agent response schemas are stored in `/app/project/response_schemas/`:
- `architecture_designer_agent_response.json`
- `cost_estimator_agent_response.json`
- `credit_calculator_manager_response.json`

These files define the expected JSON structure for each agent's response, enabling proper UI rendering.

---

## Usage Instructions

### Triggering the Calculator
1. User enters problem statement on Calculator Screen
2. Click "Calculate Credits" button
3. Manager agent receives the problem statement
4. System orchestrates the workflow:
   - Architecture Designer analyzes and provides specifications
   - Cost Estimator calculates costs based on specifications
   - Manager aggregates and returns combined results

### Expected Output
The manager agent returns a comprehensive JSON response containing:
- Problem statement summary
- Detailed architecture specification
- Itemized cost analysis
- Monthly projections across all usage tiers
- Implementation recommendations
- Next steps for deployment

---

## Agent IDs for UI Integration

**Critical for React component integration:**

```json
{
  "manager_agent_id": "694545a48c35493b7de6ecf5",
  "sub_agents": {
    "architect_agent_id": "6945458f78787390cded8129",
    "cost_estimator_agent_id": "69454599d9c1eef9bdbd3d78"
  }
}
```

---

## System Architecture Notes

### Design Decisions
1. **Manager-Subagent Pattern**: Chosen for clear separation of concerns
   - Manager handles workflow orchestration
   - Specialists handle domain-specific analysis

2. **Temperature Settings**
   - Manager (0.3): Low temperature for consistent orchestration
   - Architect (0.4): Moderate for creative design options
   - Cost Estimator (0.2): Very low for accurate financial calculations

3. **Model Selection**
   - All agents use gpt-4.1 for consistency and quality
   - No external tool integrations (static pricing model)

### Data Flow
```
Problem Statement
    ↓ (Manager)
Architecture Analysis
    ↓ (Manager delegates to Architect)
Agent Specifications {count, types, tools, KBs, RAI, tokens}
    ↓ (Manager delegates to Cost Estimator)
Cost Calculations {setup, per-session, monthly}
    ↓ (Manager aggregates)
Unified Response {architecture + costs + recommendations}
```

---

## Testing & Validation

Each agent has a pre-configured response schema saved for validation:
- Architecture Designer: Returns structured architecture analysis
- Cost Estimator: Returns itemized financial breakdown
- Manager: Returns aggregated results with recommendations

Response schemas enable:
- UI rendering of proper JSON structure
- Input validation
- Error handling
- Response formatting

---

## Deployment Checklist

- [x] Workflow structure created
- [x] Architecture Designer Agent created (ID: `6945458f78787390cded8129`)
- [x] Cost Estimator Agent created (ID: `69454599d9c1eef9bdbd3d78`)
- [x] Credit Calculator Manager created (ID: `694545a48c35493b7de6ecf5`)
- [x] Manager linked to sub-agents
- [x] Response schemas saved for all agents
- [ ] UI components implemented
- [ ] Integration testing
- [ ] Production deployment

---

## Next Steps

1. **UI Development**: Create React components for:
   - Problem statement input form
   - Results display for architecture specifications
   - Cost breakdown visualization
   - Monthly projection charts

2. **Integration Testing**: Validate end-to-end workflow with test problem statements

3. **Performance Optimization**: Monitor response times and adjust model temperatures if needed

4. **Documentation**: Create user guide for the calculator interface

---

**Last Updated:** 2025-12-19
**Status:** Agent Configuration Complete - Ready for UI Development
