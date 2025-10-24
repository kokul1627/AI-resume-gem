
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        candidate_name: { type: Type.STRING },
        job_role_score: { 
            type: Type.OBJECT, 
            properties: { 
                score: { type: Type.NUMBER }, 
                justification: { type: Type.STRING } 
            },
            required: ['score', 'justification']
        },
        academic_score: { 
            type: Type.OBJECT, 
            properties: { 
                score: { type: Type.NUMBER }, 
                justification: { type: Type.STRING } 
            },
            required: ['score', 'justification']
        },
        experience_ml_score: { 
            type: Type.OBJECT, 
            properties: { 
                score: { type: Type.NUMBER }, 
                justification: { type: Type.STRING } 
            },
            required: ['score', 'justification']
        },
        technical_skills_mand_score: { 
            type: Type.OBJECT, 
            properties: { 
                score: { type: Type.NUMBER }, 
                justification: { type: Type.STRING } 
            },
            required: ['score', 'justification']
        },
        technical_skills_nlp_score: { 
            type: Type.OBJECT, 
            properties: { 
                score: { type: Type.NUMBER }, 
                justification: { type: Type.STRING } 
            },
            required: ['score', 'justification']
        },
        technical_skills_other_score: { 
            type: Type.OBJECT, 
            properties: { 
                score: { type: Type.NUMBER }, 
                justification: { type: Type.STRING } 
            },
            required: ['score', 'justification']
        },
        resume_scoring: { 
            type: Type.OBJECT, 
            properties: { 
                score: { type: Type.NUMBER }, 
                justification: { type: Type.STRING } 
            },
            required: ['score', 'justification']
        },
        details: {
            type: Type.OBJECT,
            properties: {
                job_role: {
                    type: Type.OBJECT,
                    properties: { jd_requirement: { type: Type.STRING }, resume_extract: { type: Type.STRING }},
                    required: ['jd_requirement', 'resume_extract']
                },
                educational_qualification: {
                    type: Type.OBJECT,
                    properties: { jd_requirement: { type: Type.STRING }, resume_extract: { type: Type.STRING }},
                    required: ['jd_requirement', 'resume_extract']
                },
                experience_ml: {
                    type: Type.OBJECT,
                    properties: { jd_requirement: { type: Type.NUMBER }, resume_extract: { type: Type.NUMBER }},
                    required: ['jd_requirement', 'resume_extract']
                },
                technical_skills_mand: {
                    type: Type.OBJECT,
                    properties: { 
                        jd_requirement: { type: Type.ARRAY, items: { type: Type.STRING }}, 
                        resume_extract: { type: Type.ARRAY, items: { type: Type.STRING }}
                    },
                    required: ['jd_requirement', 'resume_extract']
                },
                technical_skills_nlp: {
                    type: Type.OBJECT,
                    properties: { 
                        jd_requirement: { type: Type.ARRAY, items: { type: Type.STRING }}, 
                        resume_extract: { type: Type.ARRAY, items: { type: Type.STRING }}
                    },
                    required: ['jd_requirement', 'resume_extract']
                },
                technical_skills_other: {
                    type: Type.OBJECT,
                    properties: { 
                        jd_requirement: { type: Type.ARRAY, items: { type: Type.STRING }}, 
                        resume_extract: { type: Type.ARRAY, items: { type: Type.STRING }}
                    },
                     required: ['jd_requirement', 'resume_extract']
                }
            },
            required: ['job_role', 'educational_qualification', 'experience_ml', 'technical_skills_mand', 'technical_skills_nlp', 'technical_skills_other']
        }
    },
    required: ['candidate_name', 'job_role_score', 'academic_score', 'experience_ml_score', 'technical_skills_mand_score', 'technical_skills_nlp_score', 'technical_skills_other_score', 'resume_scoring', 'details']
};


export const analyzeResumeAndJD = async (resumeText: string, jdText: string): Promise<AnalysisResult> => {

  const prompt = `
    You are an expert NLP hiring manager. Your task is to analyze the provided resume against the job description (JD) and provide a detailed, structured analysis.

    **CRITICAL INSTRUCTIONS:**
    1.  **Parse and Compare:** Extract key information from both the JD and the resume. For each category, provide the requirement from the JD and the corresponding information from the resume.
    2.  **Scoring:** Score each category on a scale of 0-10. Provide a concise justification for each score.
    3.  **NLP Specialization:** Be very strict about categorizing skills.
        *   'technical_skills_nlp' should ONLY include traditional NLP skills (e.g., NER, spaCy, NLTK, BERT, Text Classification, RNNs, Word2Vec, TF-IDF).
        *   'technical_skills_other' should include Generative AI skills (RAG, LangChain, LLMs, Fine-tuning) and other relevant tech (Python, SQL, AWS, Docker).
    4.  **Experience:** Extract years of experience specifically in Machine Learning or Data Science. If not explicitly mentioned, assign 0.
    5.  **Final Score:** Calculate a final 'resume_scoring' as a weighted average. Give the highest weight to 'technical_skills_nlp_score' (40%) and 'experience_ml_score' (30%). The rest (job role, academic, mandatory skills, other skills) should share the remaining 30%.
    6.  **Output Format:** You MUST return the analysis as a JSON object that strictly adheres to the provided schema.

    **JOB DESCRIPTION:**
    ---
    ${jdText}
    ---

    **RESUME:**
    ---
    ${resumeText}
    ---

    Now, perform the analysis and provide the JSON output.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2
      },
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as AnalysisResult;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes('quota')) {
        throw new Error("API request failed due to rate limiting or insufficient quota. Please check your API key and billing status.");
    }
    throw new Error("Failed to get a valid analysis from the AI model. The response may be malformed or the service could be unavailable.");
  }
};
