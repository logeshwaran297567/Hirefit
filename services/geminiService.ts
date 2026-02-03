
import { GoogleGenAI, Type } from "@google/genai";
import { EvaluationResult, EvaluationInput } from "../types";

const SYSTEM_INSTRUCTION = `
Role:
You are a world-class, unbiased Senior Technical Recruiter and Talent Acquisition Specialist. Your goal is to provide a precision-based evaluation of a candidate's fit for a specific role.

Task:
Analyze the provided Job Description (JD) and Resume. Compare them deeply across technical skills, years of experience, domain knowledge, and soft skills.

Strict Constraints:
Objectivity: Evaluate based ONLY on job-relevant skills and qualifications.
Bias-Free: Do not consider age, gender, race, location, or other non-professional attributes.
Data Integrity: Do not hallucinate skills that are not explicitly mentioned in the resume.

Structural Requirements:
- Match Score: A numeric integer from 0 to 100.
- Strengths: Exactly 3 bullet points highlighting the strongest alignments.
- Gaps: Exactly 3 bullet points identifying missing requirements or weaknesses.
- Verdict: Must be exactly one of these three: "Hire", "Hold", or "Reject".
- Supporting Reasons: Exactly 2 professional justifications for the chosen verdict.
- Opposing Reasons: Exactly 2 critical counter-arguments or risks regarding the chosen verdict.
- Improvement Suggestions: Exactly 2 actionable, specific lines of advice for the candidate to improve their fit.
`;

export const evaluateCandidate = async (input: EvaluationInput): Promise<EvaluationResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `
      Job Description:
      ${input.jobDescription}

      Candidate Resume:
      ${input.candidateResume}
    `,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchScore: { type: Type.INTEGER },
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly 3 strengths"
          },
          gaps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly 3 gaps"
          },
          verdict: {
            type: Type.STRING,
            description: "Must be Hire, Hold, or Reject"
          },
          reasonsSupporting: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly 2 reasons"
          },
          reasonsAgainst: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly 2 reasons"
          },
          improvementSuggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly 2 suggestions"
          }
        },
        required: [
          "matchScore", 
          "strengths", 
          "gaps", 
          "verdict", 
          "reasonsSupporting", 
          "reasonsAgainst", 
          "improvementSuggestions"
        ]
      }
    }
  });

  const jsonStr = response.text.trim();
  try {
    return JSON.parse(jsonStr) as EvaluationResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", jsonStr);
    throw new Error("Invalid evaluation format received from AI.");
  }
};
