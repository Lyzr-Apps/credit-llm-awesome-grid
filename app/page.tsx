'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  Moon,
  Sun,
  Loader2,
  ChevronDown,
  ChevronUp,
  Download,
  Copy,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Building2,
  Zap,
  DollarSign,
  Target,
  Code,
  Database,
  Shield,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'

// Agent ID constant
const CREDIT_CALCULATOR_AGENT_ID = '694545a48c35493b7de6ecf5'

// TypeScript Interfaces based on response schema
interface CostBreakdownItem {
  item: string
  cost: number
}

interface OneTimeCosts {
  total: number
  breakdown: CostBreakdownItem[]
}

interface PerSessionCosts {
  total: number
  breakdown: CostBreakdownItem[]
}

interface MonthlyTier {
  sessions_per_month: number
  monthly_cost: number
  annual_cost: number
}

interface MonthlyProjections {
  low_tier: MonthlyTier
  medium_tier: MonthlyTier
  high_tier: MonthlyTier
}

interface KnowledgeBase {
  needed: boolean
  description: string
}

interface RAIRequired {
  needed: boolean
  level: string
}

interface ArchitectureSpecification {
  agent_count: number
  agent_types: string[]
  knowledge_bases_needed: KnowledgeBase
  tools_required: string[]
  rai_required: RAIRequired
  estimated_tokens_per_session: number
  architectural_reasoning: string
}

interface CostAnalysis {
  one_time_costs: OneTimeCosts
  per_session_costs: PerSessionCosts
  monthly_projections: MonthlyProjections
}

interface ImplementationSummary {
  total_setup_cost: number
  estimated_monthly_range: string
  cost_optimization_tips: string[]
  next_steps: string[]
}

interface CalculatorResult {
  problem_statement_summary: string
  architecture_specification: ArchitectureSpecification
  cost_analysis: CostAnalysis
  implementation_summary: ImplementationSummary
}

interface CalculatorResponse {
  status: string
  result: CalculatorResult
  metadata?: {
    agent_name: string
    timestamp: string
    sub_agents_consulted: string[]
  }
}

interface APIResponse {
  success: boolean
  response?: CalculatorResponse
  error?: string
  details?: string
}

export default function CreditCalculatorPage() {
  const [darkMode, setDarkMode] = useState(true)
  const [problemStatement, setProblemStatement] = useState('')
  const [usageTier, setUsageTier] = useState<'low' | 'medium' | 'high'>('medium')
  const [modelPreference, setModelPreference] = useState('gpt5')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<CalculatorResponse | null>(null)
  const [copyFeedback, setCopyFeedback] = useState(false)

  const characterCount = problemStatement.length
  const maxCharacters = 2000
  const estimatedComplexity = getComplexity(characterCount)

  function getComplexity(count: number): 'Low' | 'Medium' | 'High' {
    if (count < 300) return 'Low'
    if (count < 800) return 'Medium'
    return 'High'
  }

  async function handleCalculate() {
    if (!problemStatement.trim()) {
      setError('Please enter a problem statement')
      return
    }

    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      const res = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem_statement: problemStatement,
          usage_tier: usageTier,
          model_preference: modelPreference,
        }),
      })

      const data: APIResponse = await res.json()

      if (data.success && data.response) {
        setResponse(data.response)
      } else {
        setError(data.error || 'Failed to calculate credits')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleRecalculate() {
    setResponse(null)
    handleCalculate()
  }

  function handleCopyEstimate() {
    if (response?.result) {
      const estimate = `
Setup Cost: $${response.result.implementation_summary.total_setup_cost}
Monthly Range: ${response.result.implementation_summary.estimated_monthly_range}
Per-Session Cost: $${response.result.cost_analysis.per_session_costs.total.toFixed(4)}
      `.trim()
      navigator.clipboard.writeText(estimate)
      setCopyFeedback(true)
      setTimeout(() => setCopyFeedback(false), 2000)
    }
  }

  function handleExportPDF() {
    if (response?.result) {
      const content = generatePDFContent(response.result)
      const element = document.createElement('a')
      element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`)
      element.setAttribute('download', 'lyzr-credit-estimate.txt')
      element.style.display = 'none'
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    }
  }

  function generatePDFContent(result: CalculatorResult): string {
    return `LYZR CREDIT CALCULATOR ESTIMATE
Generated: ${new Date().toLocaleString()}

PROBLEM SUMMARY
${result.problem_statement_summary}

ARCHITECTURE SPECIFICATION
- Agent Count: ${result.architecture_specification.agent_count}
- Token Per Session: ${result.architecture_specification.estimated_tokens_per_session}
- Knowledge Bases Needed: ${result.architecture_specification.knowledge_bases_needed.needed ? 'Yes' : 'No'}
- RAI Required: ${result.architecture_specification.rai_required.needed ? `Yes (${result.architecture_specification.rai_required.level})` : 'No'}

COST ANALYSIS
Setup Cost: $${result.cost_analysis.one_time_costs.total}
Per-Session Cost: $${result.cost_analysis.per_session_costs.total.toFixed(4)}

Monthly Projections:
- Low Tier: $${result.cost_analysis.monthly_projections.low_tier.monthly_cost} (${result.cost_analysis.monthly_projections.low_tier.sessions_per_month} sessions)
- Medium Tier: $${result.cost_analysis.monthly_projections.medium_tier.monthly_cost} (${result.cost_analysis.monthly_projections.medium_tier.sessions_per_month} sessions)
- High Tier: $${result.cost_analysis.monthly_projections.high_tier.monthly_cost} (${result.cost_analysis.monthly_projections.high_tier.sessions_per_month} sessions)

IMPLEMENTATION SUMMARY
${result.implementation_summary.cost_optimization_tips.map((tip) => `- ${tip}`).join('\n')}

NEXT STEPS
${result.implementation_summary.next_steps.map((step) => `- ${step}`).join('\n')}
    `
  }

  const bgColor = darkMode ? 'bg-[#1a1f36]' : 'bg-white'
  const textColor = darkMode ? 'text-white' : 'text-gray-900'
  const cardBg = darkMode ? 'bg-[#2d3748]' : 'bg-white'
  const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200'

  return (
    <div className={`${bgColor} ${textColor} min-h-screen transition-colors`}>
      {/* Header */}
      <header className={`border-b ${borderColor} sticky top-0 z-50 ${darkMode ? 'bg-[#1a1f36]' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#4F46E5] to-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Lyzr Credit Calculator</h1>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Estimate your AI agent infrastructure costs
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDarkMode(!darkMode)}
            className={darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-5 space-y-6">
            <Card className={cardBg}>
              <CardHeader>
                <CardTitle>Describe Your Problem</CardTitle>
                <CardDescription>
                  Provide details about your AI solution requirements
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Problem Statement */}
                <div className="space-y-2">
                  <Label htmlFor="problem">Problem Statement</Label>
                  <Textarea
                    id="problem"
                    placeholder="Describe what you're trying to build with Lyzr agents. Include details about required capabilities, integrations, and scale..."
                    value={problemStatement}
                    onChange={(e) => setProblemStatement(e.target.slice(0, maxCharacters))}
                    className={`min-h-[180px] ${darkMode ? 'bg-[#1a1f36] border-gray-600' : 'bg-gray-50'}`}
                  />
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{characterCount} / {maxCharacters} characters</span>
                    <Badge
                      variant={
                        estimatedComplexity === 'High'
                          ? 'destructive'
                          : estimatedComplexity === 'Medium'
                            ? 'default'
                            : 'secondary'
                      }
                    >
                      {estimatedComplexity} Complexity
                    </Badge>
                  </div>
                </div>

                <Separator />

                {/* Usage Tier */}
                <div className="space-y-2">
                  <Label htmlFor="tier">Usage Tier</Label>
                  <Select value={usageTier} onValueChange={(v: any) => setUsageTier(v)}>
                    <SelectTrigger
                      id="tier"
                      className={darkMode ? 'bg-[#1a1f36] border-gray-600' : 'bg-white'}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className={darkMode ? 'bg-[#2d3748]' : 'bg-white'}>
                      <SelectItem value="low">Low (1K sessions/month)</SelectItem>
                      <SelectItem value="medium">Medium (10K sessions/month)</SelectItem>
                      <SelectItem value="high">High (100K sessions/month)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Model Preference */}
                <div className="space-y-2">
                  <Label htmlFor="model">Model Preference</Label>
                  <Select value={modelPreference} onValueChange={setModelPreference}>
                    <SelectTrigger
                      id="model"
                      className={darkMode ? 'bg-[#1a1f36] border-gray-600' : 'bg-white'}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className={darkMode ? 'bg-[#2d3748]' : 'bg-white'}>
                      <SelectItem value="gpt5">GPT-5 (Recommended)</SelectItem>
                      <SelectItem value="mini">Mini (Faster)</SelectItem>
                      <SelectItem value="nano">Nano (Most Affordable)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Error Message */}
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Calculate Button */}
                <Button
                  onClick={handleCalculate}
                  disabled={loading || !problemStatement.trim()}
                  className="w-full bg-[#4F46E5] hover:bg-indigo-700 text-white h-11 font-semibold"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing Your Problem...
                    </>
                  ) : (
                    <>
                      <Target className="w-4 h-4 mr-2" />
                      Calculate Credits
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-7">
            {response ? (
              <div className="space-y-6">
                {/* Summary Card */}
                <Card className={`${cardBg} border-l-4 border-l-[#4F46E5]`}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      Cost Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <p className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Setup Cost
                        </p>
                        <p className="text-2xl font-bold text-[#4F46E5]">
                          ${response.result.implementation_summary.total_setup_cost}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Per Session
                        </p>
                        <p className="text-2xl font-bold">
                          ${response.result.cost_analysis.per_session_costs.total.toFixed(4)}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Monthly Range
                        </p>
                        <p className="text-sm font-bold">
                          {response.result.implementation_summary.estimated_monthly_range}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Architecture Diagram */}
                <Card className={cardBg}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-[#4F46E5]" />
                      Architecture Specification
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div>
                        <p className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Agents Required
                        </p>
                        <p className="text-lg font-bold">
                          {response.result.architecture_specification.agent_count}
                        </p>
                      </div>

                      <div>
                        <p className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
                          Agent Types
                        </p>
                        <ul className="space-y-2">
                          {response.result.architecture_specification.agent_types.map((type, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Badge variant="outline" className="mt-0.5">
                                {idx + 1}
                              </Badge>
                              <span className="text-sm">{type}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Knowledge Bases */}
                      {response.result.architecture_specification.knowledge_bases_needed.needed && (
                        <div className={`p-3 rounded-lg ${darkMode ? 'bg-blue-900/20' : 'bg-blue-50'} border ${darkMode ? 'border-blue-700' : 'border-blue-200'}`}>
                          <div className="flex items-start gap-2">
                            <Database className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <div className="text-sm">
                              <p className="font-semibold text-blue-600">Knowledge Base Required</p>
                              <p className={darkMode ? 'text-blue-300' : 'text-blue-700'}>
                                {response.result.architecture_specification.knowledge_bases_needed.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* RAI Required */}
                      {response.result.architecture_specification.rai_required.needed && (
                        <div className={`p-3 rounded-lg ${darkMode ? 'bg-purple-900/20' : 'bg-purple-50'} border ${darkMode ? 'border-purple-700' : 'border-purple-200'}`}>
                          <div className="flex items-start gap-2">
                            <Shield className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                            <div className="text-sm">
                              <p className="font-semibold text-purple-600">
                                RAI ({response.result.architecture_specification.rai_required.level})
                              </p>
                              <p className={darkMode ? 'text-purple-300' : 'text-purple-700'}>
                                Responsible AI measures are required for this solution
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Tools Required */}
                      <div>
                        <p className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
                          Tools Required
                        </p>
                        <ul className="space-y-1">
                          {response.result.architecture_specification.tools_required.map((tool, idx) => (
                            <li key={idx} className="flex items-center gap-2 text-sm">
                              <Code className="w-3 h-3 text-[#4F46E5]" />
                              {tool}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Token Usage */}
                      <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                        <p className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>
                          Estimated Tokens Per Session
                        </p>
                        <p className="text-lg font-bold">
                          {response.result.architecture_specification.estimated_tokens_per_session.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Cost Breakdown Accordion */}
                <Card className={cardBg}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-[#4F46E5]" />
                      Cost Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible defaultValue="setup">
                      {/* Setup Costs */}
                      <AccordionItem value="setup">
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center justify-between w-full mr-2">
                            <span>Setup Costs (One-Time)</span>
                            <Badge variant="secondary">
                              ${response.result.cost_analysis.one_time_costs.total.toFixed(2)}
                            </Badge>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3 pt-2">
                            {response.result.cost_analysis.one_time_costs.breakdown.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between text-sm">
                                <span>{item.item}</span>
                                <span className="font-semibold text-[#4F46E5]">${item.cost.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* Per-Session Costs */}
                      <AccordionItem value="session">
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center justify-between w-full mr-2">
                            <span>Per-Session Costs</span>
                            <Badge variant="secondary">
                              ${response.result.cost_analysis.per_session_costs.total.toFixed(4)}
                            </Badge>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3 pt-2">
                            {response.result.cost_analysis.per_session_costs.breakdown.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between text-sm">
                                <span>{item.item}</span>
                                <span className="font-semibold text-[#4F46E5]">${item.cost.toFixed(4)}</span>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* Monthly Projections */}
                      <AccordionItem value="monthly">
                        <AccordionTrigger className="hover:no-underline">
                          <span>Monthly Projections</span>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4 pt-2">
                            {Object.entries({
                              low_tier: 'Low Tier',
                              medium_tier: 'Medium Tier',
                              high_tier: 'High Tier',
                            }).map(([key, label]) => {
                              const tier = response.result.cost_analysis.monthly_projections[key as keyof MonthlyProjections]
                              return (
                                <div key={key} className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                                  <p className="font-semibold mb-2">{label}</p>
                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div>
                                      <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Sessions/month</p>
                                      <p className="font-bold">{tier.sessions_per_month.toLocaleString()}</p>
                                    </div>
                                    <div>
                                      <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Monthly</p>
                                      <p className="font-bold text-[#4F46E5]">${tier.monthly_cost.toFixed(2)}</p>
                                    </div>
                                    <div className="col-span-2">
                                      <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Annual</p>
                                      <p className="font-bold">${tier.annual_cost.toFixed(2)}</p>
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </CardContent>
                </Card>

                {/* Implementation Summary */}
                <Card className={cardBg}>
                  <CardHeader>
                    <CardTitle>Implementation Guide</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Cost Optimization Tips */}
                    <div>
                      <p className="font-semibold mb-2">Cost Optimization Tips</p>
                      <ul className="space-y-2">
                        {response.result.implementation_summary.cost_optimization_tips.map((tip, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <span className="font-bold text-[#4F46E5] mt-1">•</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Separator />

                    {/* Next Steps */}
                    <div>
                      <p className="font-semibold mb-2">Next Steps</p>
                      <ol className="space-y-2">
                        {response.result.implementation_summary.next_steps.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm">
                            <span className="font-bold text-[#4F46E5] min-w-fit">{idx + 1}.</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button
                    onClick={handleCopyEstimate}
                    variant="outline"
                    className={`flex-1 ${darkMode ? 'border-gray-600 hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {copyFeedback ? 'Copied!' : 'Copy Estimate'}
                  </Button>
                  <Button
                    onClick={handleExportPDF}
                    variant="outline"
                    className={`flex-1 ${darkMode ? 'border-gray-600 hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <Button
                    onClick={handleRecalculate}
                    variant="outline"
                    className={`flex-1 ${darkMode ? 'border-gray-600 hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Recalculate
                  </Button>
                </div>
              </div>
            ) : (
              <div className={`${cardBg} rounded-lg p-12 flex flex-col items-center justify-center text-center`}>
                <div className="w-16 h-16 bg-gradient-to-br from-[#4F46E5] to-blue-600 rounded-lg flex items-center justify-center mb-4 opacity-20">
                  <DollarSign className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Ready to Calculate?</h3>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Describe your problem and we'll estimate your infrastructure costs
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
