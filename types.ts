
export interface Score {
  score: number;
  justification: string;
}

export interface AnalysisResult {
  candidate_name: string;
  job_role_score: Score;
  academic_score: Score;
  experience_ml_score: Score;
  technical_skills_mand_score: Score;
  technical_skills_nlp_score: Score;
  technical_skills_other_score: Score;
  resume_scoring: Score;
  details: {
    job_role: DetailItem;
    educational_qualification: DetailItem;
    experience_ml: DetailItem;
    technical_skills_mand: DetailItem;
    technical_skills_nlp: DetailItem;
    technical_skills_other: DetailItem;
  };
}

export interface DetailItem {
  jd_requirement: string | string[] | number;
  resume_extract: string | string[] | number;
}
