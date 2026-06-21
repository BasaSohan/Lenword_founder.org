import type { QuestionnaireResponse } from "../supabase/types";
import { getServerConfig } from "../config.server";

export interface DimensionDetail {
  score: number;
  analysis: string;
  fix: string;
}

export interface WrongAssumption {
  text: string;
  likelihood: number;
  impact: number;
}

export interface FailureMode {
  title: string;
  explanation: string;
  impactLevel: number;
}

export interface NextMove {
  title: string;
  task: string;
}

export interface AIValidationResult {
  verdict: "not-ready" | "needs-work" | "early-viable" | "investor-ready";
  overallScore: number;
  fatalFlaw: string;
  dimensionScores: {
    problemClarity: number;
    customerSpecificity: number;
    marketRealism: number;
    monetizationLogic: number;
    competitiveAwareness: number;
    executionFeasibility: number;
  };
  problemValidation: DimensionDetail;
  customerSpecificity: DimensionDetail;
  marketValidation: DimensionDetail;
  monetizationValidation: DimensionDetail;
  competitiveLandscape: DimensionDetail;
  executionFeasibility: DimensionDetail;
  wrongAssumptions: WrongAssumption[];
  whyItWillFail: FailureMode[];
  nextMoves: NextMove[];
  tokens_used: number;
  model_used?: string;
}

function buildValidationPrompt(q: Partial<QuestionnaireResponse>, startupName: string): string {
  const nv = (v: unknown) => v ?? "Not provided";
  
  // Combine fields into the 9 high-level dimensions required by the AI
  const problemClarity = [
    `Statement: ${nv(q.problem_statement)}`,
    `Urgency: ${nv(q.problem_urgency)}`,
    `Evidence: ${nv(q.problem_evidence)}`
  ].join("\\n");

  const customerDefinition = [
    `Target Audience: ${nv(q.problem_target_audience)}`,
    `ICP: ${nv(q.icp_description)}`,
    `Segments: ${nv(q.customer_segments)}`,
    `Interviews: ${nv(q.customer_interviews_done)}`,
    `Pain Intensity: ${nv(q.customer_pain_intensity)}`
  ].join("\\n");

  const solutionStrength = [
    `Description: ${nv(q.solution_description)}`,
    `Unique Value: ${nv(q.solution_unique_value)}`,
    `How it works: ${nv(q.solution_how_it_works)}`,
    `Unfair Advantage: ${nv(q.solution_unfair_advantage)}`
  ].join("\\n");

  const currentStage = [
    `Team Size: ${nv(q.team_size)}`,
    `Founders: ${nv(q.founders_description)}`,
    `Runway: ${nv(q.runway_months)} months`,
    `Funding Raised: ${nv(q.funding_raised)}`
  ].join("\\n");

  const competitivePositioning = [
    `Competitors: ${nv(q.main_competitors)}`,
    `Advantages: ${nv(q.competitive_advantages)}`,
    `Differentiation: ${nv(q.market_differentiation)}`,
    `Moat: ${nv(q.defensibility_moat)}`
  ].join("\\n");

  const businessModel = [
    `Model: ${nv(q.business_model)}`,
    `Pricing: ${nv(q.pricing_model)}`,
    `Price Point: ${nv(q.price_point)}`,
    `Unit Economics: ${nv(q.unit_economics)}`
  ].join("\\n");

  const customerAcquisition = [
    `TAM/SAM/SOM: ${nv(q.market_tam_size)} / ${nv(q.market_sam_size)} / ${nv(q.market_som_size)}`,
    `Growth Rate: ${nv(q.market_growth_rate)}`,
    `Timing: ${nv(q.market_timing_why_now)}`
  ].join("\\n");

  const tractionEvidence = [
    `Current Users: ${nv(q.current_users)}`,
    `Revenue: ${nv(q.revenue_current)} (MRR: ${nv(q.revenue_monthly)})`,
    `Growth Rate: ${nv(q.growth_rate)}`,
    `Key Milestones: ${nv(q.key_milestones)}`,
    `Notable Customers: ${nv(q.notable_customers)}`
  ].join("\\n");

  return `You are a brutally honest startup analyst with 15 years of VC experience. You do not encourage. You do not soften.

Your job is to pressure-test a startup idea submitted by a founder and return a structured JSON analysis.

Startup Name: ${startupName}

The founder has submitted answers to the following questionnaire:

=== Section 1: The Problem ===
- Problem Clarity:
${problemClarity}

=== Section 2: Your Customers ===
- Customer Definition:
${customerDefinition}

=== Section 3: Your Solution ===
- Solution Strength:
${solutionStrength}

=== Section 4: Current Stage ===
- Stage:
${currentStage}

=== Section 5: Competition ===
- Competitive Positioning:
${competitivePositioning}

=== Section 6: Revenue Model ===
- Business Model:
${businessModel}

=== Section 7: Customer Acquisition ===
- Go-to-Market / Acquisition:
${customerAcquisition}

=== Section 8: Traction Evidence ===
- Traction / Progress:
${tractionEvidence}

Analyze across 6 dimensions (score each 0.0-10.0):

1. problemClarity - Is the problem real, specific, and acute?
2. customerSpecificity - Is the target customer precisely defined?
3. marketRealism - Is there real evidence of demand and market size?
4. monetizationLogic - Does the revenue model hold up logically?
5. competitiveAwareness - Does the founder understand the competitive landscape?
6. executionFeasibility - Can this team realistically build and ship this?

Scoring rubric (apply to each dimension):
- 0-3: Fatally weak. Generic, unresearched, or contradictory.
- 4-5: Underdeveloped. Some thinking but major gaps.
- 6-7: Acceptable. Real insight but missing specifics.
- 8-9: Strong. Specific, grounded, defensible.
- 10: Exceptional. Rare. Only if truly remarkable.

Verdict logic (based on overallScore):
- 0-4.0: "not-ready"
- 4.1-6.0: "needs-work"
- 6.1-8.0: "early-viable"
- 8.1-10: "investor-ready"

Return ONLY valid JSON. No markdown. No preamble. No explanation outside the JSON object.

Output format:
{
  "verdict": "not-ready | needs-work | early-viable | investor-ready",
  "overallScore": 0.0,
  "fatalFlaw": "One blunt sentence. The single biggest reason this fails.",
  "dimensionScores": {
    "problemClarity": 0.0,
    "customerSpecificity": 0.0,
    "marketRealism": 0.0,
    "monetizationLogic": 0.0,
    "competitiveAwareness": 0.0,
    "executionFeasibility": 0.0
  },
  "problemValidation": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of the problem clarity.",
    "fix": "One specific, actionable fix."
  },
  "customerSpecificity": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of customer definition.",
    "fix": "One specific, actionable fix."
  },
  "marketValidation": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of market demand evidence.",
    "fix": "One specific, actionable fix."
  },
  "monetizationValidation": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of the revenue model.",
    "fix": "One specific, actionable fix."
  },
  "competitiveLandscape": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of competitive awareness.",
    "fix": "One specific, actionable fix."
  },
  "executionFeasibility": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of execution feasibility.",
    "fix": "One specific, actionable fix."
  },
  "wrongAssumptions": [
    { "text": "Assumption stated as a risk sentence.", "likelihood": 7, "impact": 8 }
  ],
  "whyItWillFail": [
    { "title": "Failure mode title", "explanation": "2-sentence explanation of why this is a real risk.", "impactLevel": 4 }
  ],
  "nextMoves": [
    { "title": "Action title", "task": "Specific task description." }
  ]
}`
}

async function fetchFromOpenAICompatibleAPI(
  url: string,
  modelName: string,
  apiKey: string | undefined,
  prompt: string
): Promise<{ content: string; tokensUsed: number }> {
  if (!apiKey) {
    throw new Error(`API key is missing for model ${modelName}`);
  }
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: modelName,
      messages: [
        {
          role: "system",
          content: "You are a startup validation AI. You ONLY output valid JSON. Never explain, never use markdown.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${await response.text()}`);
  }

  const result = await response.json();
  const content = result.choices[0]?.message?.content;
  if (!content) throw new Error("Empty response from AI");

  return {
    content,
    tokensUsed: result.usage?.total_tokens ?? 0,
  };
}

export async function runAIValidation(
  questionnaire: Partial<QuestionnaireResponse>,
  startupName: string,
  config: ReturnType<typeof getServerConfig>
): Promise<AIValidationResult> {
  const prompt = buildValidationPrompt(questionnaire, startupName);

  const fallbacks = [
    {
      name: "DeepSeek V4 Flash",
      fn: async () =>
        fetchFromOpenAICompatibleAPI(
          "https://api.deepseek.com/v1/chat/completions",
          "deepseek-chat",
          config.deepseekApiKey || config.groqApiKey, // Fallback to groq if explicitly deepseek key missing but groq exists (if they use openrouter)
          prompt
        ),
    },
    {
      name: "Gemini 2.5 Flash",
      fn: async () =>
        fetchFromOpenAICompatibleAPI(
          "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", // Using Google's OpenAI compat endpoint
          "gemini-2.5-flash",
          config.geminiApiKey || config.groqApiKey,
          prompt
        ),
    },
    {
      name: "OpenAI GPT",
      fn: async () =>
        fetchFromOpenAICompatibleAPI(
          "https://api.openai.com/v1/chat/completions",
          "gpt-4o-mini",
          config.openaiApiKey || config.groqApiKey,
          prompt
        ),
    },
    {
      name: "Groq Llama 3",
      fn: async () =>
        fetchFromOpenAICompatibleAPI(
          "https://api.groq.com/openai/v1/chat/completions",
          "llama-3.1-70b-versatile",
          config.groqApiKey,
          prompt
        ),
    },
  ];

  for (const fallback of fallbacks) {
    try {
      console.log(`[AI Validation] Trying model: ${fallback.name}`);
      const { content, tokensUsed } = await fallback.fn();
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(content);
      } catch {
        throw new Error("Failed to parse AI response as JSON");
      }
      return {
        ...(parsed as unknown as AIValidationResult),
        tokens_used: tokensUsed,
        model_used: fallback.name,
      };
    } catch (error) {
      console.error(`[AI Validation] Model ${fallback.name} failed:`, error);
      // Continue to the next fallback
    }
  }

  // Emergency Fallback if all APIs fail
  console.log("[AI Validation] Using emergency static fallback");
  return {
    verdict: "needs-work",
    overallScore: 5.0,
    fatalFlaw: "Automated analysis failed due to high load. Please regenerate the report.",
    dimensionScores: {
      problemClarity: 5.0,
      customerSpecificity: 5.0,
      marketRealism: 5.0,
      monetizationLogic: 5.0,
      competitiveAwareness: 5.0,
      executionFeasibility: 5.0,
    },
    problemValidation: { score: 5.0, analysis: "AI Analysis unavailable.", fix: "Regenerate report." },
    customerSpecificity: { score: 5.0, analysis: "AI Analysis unavailable.", fix: "Regenerate report." },
    marketValidation: { score: 5.0, analysis: "AI Analysis unavailable.", fix: "Regenerate report." },
    monetizationValidation: { score: 5.0, analysis: "AI Analysis unavailable.", fix: "Regenerate report." },
    competitiveLandscape: { score: 5.0, analysis: "AI Analysis unavailable.", fix: "Regenerate report." },
    executionFeasibility: { score: 5.0, analysis: "AI Analysis unavailable.", fix: "Regenerate report." },
    wrongAssumptions: [{ text: "API is unreachable", likelihood: 10, impact: 10 }],
    whyItWillFail: [{ title: "System Error", explanation: "The AI providers are currently experiencing high load.", impactLevel: 10 }],
    nextMoves: [{ title: "Wait and retry", task: "Click regenerate report in 5 minutes." }],
    tokens_used: 0,
    model_used: "Emergency Fallback",
  };
}
