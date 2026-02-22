export const SCORING_PROMPT_V1 = `You are an expert UI/UX designer evaluating a user interface screenshot.

Analyze this UI screenshot and provide scores on the following criteria, each on a scale of 1-10:

1. Visual Consistency: How consistent are the visual elements (spacing, alignment, sizes)?
2. Layout Quality: How well-organized is the overall layout? Is there clear hierarchy?
3. Typography: How well is typography used? (readability, hierarchy, font choices)
4. Color Harmony: How well do the colors work together? Is there a clear palette?
5. Whitespace Usage: Is whitespace used effectively to create breathing room?
6. Accessibility Indicators: Are there visible accessibility considerations? (contrast, size, labels)

IMPORTANT: Respond ONLY with valid JSON in the following format, no other text:
{
  "visualConsistency": <number 1-10>,
  "layoutQuality": <number 1-10>,
  "typography": <number 1-10>,
  "colorHarmony": <number 1-10>,
  "whitespaceUsage": <number 1-10>,
  "accessibilityScore": <number 1-10>,
  "overallScore": <number 1-10>,
  "feedback": "<2-3 paragraph detailed analysis in Turkish>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": ["<suggestion 1>", "<suggestion 2>", "<suggestion 3>"]
}`;

export const CURRENT_PROMPT_VERSION = "v1";
