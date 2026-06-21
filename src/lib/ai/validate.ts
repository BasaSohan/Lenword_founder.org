import type { QuestionnaireResponse } from "../supabase/types";

const GROQ_BASE = "https://api.groq.com/openai/v1";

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
}

function buildValidationPrompt(q: Partial<QuestionnaireResponse>, startupName: string): string {
  const nv = (v: unknown) => v ?? "Not provided";
  return `You are a brutally honest startup analyst with 15 years of VC experience. You do not encourage. You do not soften.

Your job is to pressure-test a startup idea submitted by a founder and return a structured JSON analysis.

Startup Name: ${startupName}

The founder has submitted answers to the following questionnaire:

=== Section 1: The Problem ===
- What problem are you solving? ${nv(q.problem_statement)}
- Who experiences this problem? ${nv(q.problem_target_audience)}
- How urgent is this problem? ${nv(q.problem_urgency)}
- What evidence do you have? ${nv(q.problem_evidence)}

=== Section 2: Your Solution ===
- Describe your solution ${nv(q.solution_description)}
- What is your unique value proposition? ${nv(q.solution_unique_value)}
- How does it work? ${nv(q.solution_how_it_works)}
- What is your unfair advantage? ${nv(q.solution_unfair_advantage)}

=== Section 3: Market Opportunity ===
- Total Addressable Market (TAM) ${nv(q.market_tam_size)}
- Serviceable Addressable Market (SAM) ${nv(q.market_sam_size)}
- Serviceable Obtainable Market (SOM) ${nv(q.market_som_size)}
- Market growth rate ${nv(q.market_growth_rate)}
- Why is NOW the right time? ${nv(q.market_timing_why_now)}

=== Section 4: Your Customers ===
- Ideal Customer Profile (ICP) ${nv(q.icp_description)}
- Customer segments ${nv(q.customer_segments)}
- How many customer interviews? ${nv(q.customer_interviews_done)}
- What did you learn? ${nv(q.customer_evidence)}
- How intense is the pain? ${nv(q.customer_pain_intensity)}

=== Section 5: Revenue Model ===
- Business model ${nv(q.business_model)}
- Pricing structure ${nv(q.pricing_model)}
- Primary price point ${nv(q.price_point)}
- Current revenue ${nv(q.revenue_current)}
- Unit economics ${nv(q.unit_economics)}

=== Section 6: Competition ===
- Who are your main competitors? ${nv(q.main_competitors)}
- How are you better? ${nv(q.competitive_advantages)}
- Key differentiator ${nv(q.market_differentiation)}
- Defensibility moat ${nv(q.defensibility_moat)}

=== Section 7: The Team ===
- Describe the founding team ${nv(q.founders_description)}
- Total team size ${nv(q.team_size)}
- Most relevant experience ${nv(q.relevant_experience)}
- Advisors / mentors ${nv(q.advisors)}
- Key team gaps ${nv(q.team_gaps)}

=== Section 8: Traction ===
- Current users / customers ${nv(q.current_users)}
- Monthly recurring revenue ${nv(q.revenue_monthly)}
- Month-over-month growth ${nv(q.growth_rate)}
- Key milestones achieved ${nv(q.key_milestones)}
- Notable customers ${nv(q.notable_customers)}

=== Section 9: Funding ===
- Total funding raised so far ${nv(q.funding_raised)}
- Current investors ${nv(q.current_investors)}
- How much are you raising? ${nv(q.funding_seeking)}
- Use of funds ${nv(q.use_of_funds)}
- Current runway in months ${nv(q.runway_months)}

Analyze across 6 dimensions (score each 0.0-10.0):

1. problemClarity - Is the problem real, specific, and acute? Use the founder's stated problem and importance to judge specificity. Cross-check against Solution Strength — if the solution doesn't map cleanly onto the stated problem, or if the "why it matters better than alternatives" reasoning reveals the founder doesn't actually understand the problem, penalize this score.

2. customerSpecificity - Is the target customer precisely defined (not a demographic)? Judge based on Customer Definition.

3. marketRealism - Is there real evidence of demand and market size? Weight this heavily using Traction Evidence (real signal beats theoretical market sizing) and Current Stage (an Idea-stage startup making market-size claims with no Traction Evidence should score low here; Revenue-stage with real numbers should score higher). Also factor in Customer Acquisition — a vague or generic acquisition plan ("social media," "word of mouth") signals the founder hasn't validated that demand actually exists or is reachable.

4. monetizationLogic - Does the revenue model hold up logically? Judge primarily from Business Model, but cross-check against Customer Acquisition — if the acquisition channel doesn't logically support the stated revenue model (e.g., high-touch enterprise pricing paired with a low-touch viral acquisition plan), penalize this score.

5. competitiveAwareness - Does the founder understand the competitive landscape? Judge from Competitive Positioning, but cross-check against Solution Strength — if the claimed differentiation in Solution Strength contradicts or ignores the competitors named in Competitive Positioning, this is a red flag and should lower the score.

6. executionFeasibility - Can this team realistically build and ship this? Weight this using Current Stage (claims should match the stage — an Idea-stage startup claiming a near-complete build is a red flag, while a stated Prototype/MVP/Revenue stage should show evidence consistent with that claim), Solution Strength (does the solution as described sound buildable, or is it hand-wavy), and Traction Evidence (real traction is the strongest evidence of execution capability; absence of any traction at later stages is a major red flag).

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
    "analysis": "2-3 sentence analysis of the problem clarity, referencing whether Solution Strength logically addresses the stated problem.",
    "fix": "One specific, actionable fix."
  },
  "customerSpecificity": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of how precisely the target customer is defined.",
    "fix": "One specific, actionable fix to sharpen customer definition."
  },
  "marketValidation": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of market demand evidence, referencing Current Stage, Traction Evidence, and the credibility of the Customer Acquisition plan.",
    "fix": "One specific, actionable fix."
  },
  "monetizationValidation": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of the revenue model, referencing whether Customer Acquisition logically supports the Business Model.",
    "fix": "One specific, actionable fix."
  },
  "competitiveLandscape": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of competitive awareness, referencing whether Solution Strength's claimed differentiation holds up against the named Competitive Positioning.",
    "fix": "One specific, actionable fix."
  },
  "executionFeasibility": {
    "score": 0.0,
    "analysis": "2-3 sentence analysis of whether this team can realistically build and ship this, referencing whether Current Stage and Traction Evidence are consistent with the claims made.",
    "fix": "One specific, actionable fix to strengthen execution credibility."
  },
  "wrongAssumptions": [
    { "text": "Assumption stated as a risk sentence.", "likelihood": 7, "impact": 8 },
    { "text": "Assumption stated as a risk sentence.", "likelihood": 4, "impact": 6 },
    { "text": "Assumption stated as a risk sentence.", "likelihood": 6, "impact": 9 }
  ],
  "whyItWillFail": [
    { "title": "Failure mode title", "explanation": "2-sentence explanation of why this is a real risk.", "impactLevel": 4 },
    { "title": "Failure mode title", "explanation": "2-sentence explanation of why this is a real risk.", "impactLevel": 3 },
    { "title": "Failure mode title", "explanation": "2-sentence explanation of why this is a real risk.", "impactLevel": 5 }
  ],
  "nextMoves": [
    { "title": "Action title", "task": "Specific task description." },
    { "title": "Action title", "task": "Specific task description." },
    { "title": "Action title", "task": "Specific task description." }
  ]
}`;
}

export async function runAIValidation(
  questionnaire: Partial<QuestionnaireResponse>,
  startupName: string,
  groqApiKey: string,
): Promise<AIValidationResult> {
  const startTime = Date.now();
  const prompt = buildValidationPrompt(questionnaire, startupName);

  const response = await fetch(`${GROQ_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${groqApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.1-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "You are a startup validation AI. You ONLY output valid JSON. Never explain, never use markdown.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 4000,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq API error: ${err}`);
  }

  const result = await response.json();
  const content = result.choices[0]?.message?.content;

  if (!content) throw new Error("Empty response from AI");

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("Failed to parse AI response as JSON");
  }

  return {
    ...(parsed as unknown as AIValidationResult),
    tokens_used: result.usage?.total_tokens ?? 0,
  };
}
