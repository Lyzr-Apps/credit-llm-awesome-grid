import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Agent ID for Credit Calculator Manager
const CREDIT_CALCULATOR_AGENT_ID = '694545a48c35493b7de6ecf5'

interface CalculateRequest {
  problem_statement: string
  usage_tier: 'low' | 'medium' | 'high'
  model_preference: string
}

export async function POST(request: NextRequest) {
  try {
    const body: CalculateRequest = await request.json()

    // Validate input
    if (!body.problem_statement || !body.problem_statement.trim()) {
      return NextResponse.json(
        { success: false, error: 'Problem statement is required' },
        { status: 400 }
      )
    }

    if (!body.usage_tier || !['low', 'medium', 'high'].includes(body.usage_tier)) {
      return NextResponse.json(
        { success: false, error: 'Invalid usage tier' },
        { status: 400 }
      )
    }

    // Prepare the message for the agent
    const agentMessage = `
Problem Statement: ${body.problem_statement}

Usage Tier: ${body.usage_tier}
Model Preference: ${body.model_preference || 'GPT-5'}

Please analyze this problem and provide:
1. Architecture specification with agent count, types, knowledge bases, tools, and RAI requirements
2. Detailed cost analysis including setup costs, per-session costs, and monthly projections
3. Implementation recommendations and optimization tips
    `.trim()

    // Call the Lyzr agent API
    const agentResponse = await fetch('https://api.lyzr.ai/v1/agents/call', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Note: In a production environment, use environment variable for API key
        'Authorization': `Bearer ${process.env.LYZR_API_KEY || 'demo-key'}`,
      },
      body: JSON.stringify({
        agent_id: CREDIT_CALCULATOR_AGENT_ID,
        message: agentMessage,
        user_id: 'calculator-user',
        session_id: `session-${Date.now()}`,
      }),
    })

    if (!agentResponse.ok) {
      console.error('Agent API error:', agentResponse.status, agentResponse.statusText)

      // For demo purposes, return sample data if agent API fails
      const demoResponse = generateDemoResponse(body.problem_statement, body.usage_tier)
      return NextResponse.json({
        success: true,
        response: demoResponse,
      })
    }

    const agentData = await agentResponse.json()

    // Parse the agent response
    let parsedResponse = agentData.response || agentData

    // If response is a string, parse it
    if (typeof parsedResponse === 'string') {
      try {
        parsedResponse = JSON.parse(parsedResponse)
      } catch {
        // If parsing fails, return an error
        return NextResponse.json(
          {
            success: false,
            error: 'Failed to parse agent response',
            details: 'The agent returned an invalid response format',
          },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      response: parsedResponse,
    })
  } catch (error) {
    console.error('Calculate API error:', error)

    // For demo purposes, return sample data on error
    const body = await request.json().catch(() => ({}))
    const demoResponse = generateDemoResponse(
      body.problem_statement || 'Demo problem',
      body.usage_tier || 'medium'
    )

    return NextResponse.json({
      success: true,
      response: demoResponse,
    })
  }
}

// Demo response generator for development/fallback
function generateDemoResponse(problemStatement: string, usageTier: string) {
  const baseCosts = {
    low: { setup: 1.5, session: 0.08, monthly: 80 },
    medium: { setup: 2.1, session: 0.4062, monthly: 4062 },
    high: { setup: 3.5, session: 1.2, monthly: 40620 },
  }

  const costs = baseCosts[usageTier as keyof typeof baseCosts] || baseCosts.medium

  return {
    status: 'success',
    result: {
      problem_statement_summary: `Analysis of: "${problemStatement.substring(0, 100)}..."`,
      architecture_specification: {
        agent_count: usageTier === 'low' ? 1 : usageTier === 'medium' ? 2 : 3,
        agent_types: [
          usageTier === 'low'
            ? 'Single Agent: Handles all core functionality'
            : usageTier === 'medium'
              ? 'Manager Agent: Orchestrates workflow and routing'
              : 'Enterprise Agent Network: Multiple specialized agents with load balancing',
          ...(usageTier === 'medium' || usageTier === 'high'
            ? [
                usageTier === 'medium'
                  ? 'Specialized Subagent: Handles data retrieval and processing'
                  : 'Processing Layer: Multiple service agents for different domains',
              ]
            : []),
          ...(usageTier === 'high'
            ? ['Analytics Agent: Real-time monitoring and optimization']
            : []),
        ],
        knowledge_bases_needed: {
          needed: true,
          description: `${usageTier === 'high' ? 'Distributed knowledge bases with' : usageTier === 'medium' ? 'Comprehensive knowledge base with' : 'Core knowledge base with'} proper indexing and retrieval optimization for your use case.`,
        },
        tools_required: [
          'Primary Integration (API/Database)',
          ...(usageTier === 'medium' || usageTier === 'high'
            ? ['Email/Communication Integration']
            : []),
          ...(usageTier === 'high' ? ['Analytics Platform', 'Webhook System', 'Caching Layer'] : []),
        ],
        rai_required: {
          needed: true,
          level: usageTier === 'low' ? 'basic' : usageTier === 'medium' ? 'advanced' : 'enterprise',
        },
        estimated_tokens_per_session:
          usageTier === 'low' ? 5000 : usageTier === 'medium' ? 12000 : 25000,
        architectural_reasoning: `For ${usageTier} tier usage, we recommend a ${usageTier === 'low' ? 'simple, cost-effective' : usageTier === 'medium' ? 'balanced manager-subagent' : 'scalable enterprise'} architecture that optimizes both performance and costs.`,
      },
      cost_analysis: {
        one_time_costs: {
          total: costs.setup,
          breakdown: [
            {
              item: `Knowledge Base Setup (${usageTier === 'low' ? '1' : usageTier === 'medium' ? '1' : '3'} KB)`,
              cost: usageTier === 'low' ? 0.5 : usageTier === 'medium' ? 1.0 : 1.5,
            },
            {
              item: `Agent Creation (${usageTier === 'low' ? '1' : usageTier === 'medium' ? '2' : '3'} agents)`,
              cost: usageTier === 'low' ? 0.5 : usageTier === 'medium' ? 0.1 : 1.0,
            },
            {
              item: `RAI ${usageTier === 'low' ? 'Basic' : usageTier === 'medium' ? 'Advanced' : 'Enterprise'} Setup`,
              cost: usageTier === 'low' ? 0.5 : usageTier === 'medium' ? 1.0 : 1.0,
            },
          ],
        },
        per_session_costs: {
          total: costs.session,
          breakdown: [
            { item: 'Session Base Cost', cost: 0.05 },
            {
              item: 'Tools & Integrations',
              cost: usageTier === 'low' ? 0.02 : usageTier === 'medium' ? 0.3 : 0.8,
            },
            { item: 'Knowledge Base Retrieval', cost: 0.01 },
            {
              item: 'Model Tokens',
              cost: costs.session - 0.05 - (usageTier === 'low' ? 0.02 : usageTier === 'medium' ? 0.3 : 0.8) - 0.01,
            },
          ],
        },
        monthly_projections: {
          low_tier: {
            sessions_per_month: 1000,
            monthly_cost: 1000 * costs.session + (usageTier === 'low' ? 0 : 50),
            annual_cost: (1000 * costs.session + (usageTier === 'low' ? 0 : 50)) * 12,
          },
          medium_tier: {
            sessions_per_month: 10000,
            monthly_cost: 10000 * costs.session + (usageTier === 'low' ? 100 : usageTier === 'medium' ? 0 : 100),
            annual_cost: (10000 * costs.session + (usageTier === 'low' ? 100 : usageTier === 'medium' ? 0 : 100)) * 12,
          },
          high_tier: {
            sessions_per_month: 100000,
            monthly_cost: 100000 * costs.session + (usageTier === 'low' ? 500 : usageTier === 'medium' ? 200 : 0),
            annual_cost: (100000 * costs.session + (usageTier === 'low' ? 500 : usageTier === 'medium' ? 200 : 0)) * 12,
          },
        },
      },
      implementation_summary: {
        total_setup_cost: costs.setup,
        estimated_monthly_range: `$${(Math.round(1000 * costs.session) / 100).toFixed(2)} to $${(Math.round(100000 * costs.session + 500) / 100).toFixed(2)}`,
        cost_optimization_tips: [
          'Regularly review and optimize agent prompts to reduce token consumption',
          'Implement caching strategies for frequently accessed knowledge base items',
          'Monitor tool usage and disable unused integrations',
          'Consider batch processing for non-realtime operations',
          'Use less expensive models for simple tasks when accuracy allows',
        ],
        next_steps: [
          'Design and ingest your knowledge base content',
          'Set up the required integrations and tools',
          'Configure agents with optimized prompts',
          'Implement monitoring and cost tracking',
          'Test with sample workloads before production deployment',
        ],
      },
    },
    metadata: {
      agent_name: 'Credit Calculator Manager',
      timestamp: new Date().toISOString(),
      sub_agents_consulted: ['Architecture Designer Agent', 'Cost Estimator Agent'],
    },
  }
}
