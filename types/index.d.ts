type TipType = "good" | "improve";

interface BaseTip {
  type: TipType;
  tip: string;
}

interface DetailedTip extends BaseTip {
  explanation: string;
}

interface ScoredSection<T extends BaseTip = DetailedTip> {
  score: number;
  tips: T[];
}

interface Job {
  title: string;
  description: string;
  location: string;
  requiredSkills: string[];
}

interface Resume {
  id: string;
  createdAt?: string;
  companyName?: string;
  jobTitle?: string;
  jobDescription?: string;
  imagePath: string;
  resumePath: string;
  feedback: Feedback;
}

interface Feedback {
  overallScore: number;
  ATS: ScoredSection<BaseTip>;
  toneAndStyle: ScoredSection;
  content: ScoredSection;
  structure: ScoredSection;
  skills: ScoredSection;
}
