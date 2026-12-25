import React from "react";

interface Suggestion {
  type: "good" | "improve";
  tip: string;
}

interface ATSProps {
  score: number;
  suggestions: Suggestion[];
}

const ATS: React.FC<ATSProps> = ({ score, suggestions }) => {
  // Determine icon based on score
  const iconSrc =
    score > 69
      ? "/icons/ats-good.svg"
      : score > 49
        ? "/icons/ats-warning.svg"
        : "/icons/ats-bad.svg";

  // Determine subtitle based on score
  const subtitle =
    score > 69 ? "Great Job!" : score > 49 ? "Good Start" : "Needs Improvement";

  return (
    <div className='w-full rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-background)] p-6 shadow-md'>
      {/* Top section with icon and headline */}
      <div className='flex items-center gap-4 mb-6'>
        <img src={iconSrc} alt='ATS Score Icon' className='w-12 h-12' />
        <div>
          <h2 className='text-2xl font-bold text-dark-blue-100'>
            ATS Score - {score}/100
          </h2>
        </div>
      </div>

      {/* Description section */}
      <div className='mb-6'>
        <h3 className='mb-2 text-xl font-semibold text-dark-blue-100'>
          {subtitle}
        </h3>
        <p className='mb-4 text-dark-200'>
          This score represents how well your resume is likely to perform in
          Applicant Tracking Systems used by employers.
        </p>

        {/* Suggestions list */}
        <div className='space-y-3'>
          {suggestions?.map((suggestion, index) => (
            <div key={index} className='flex items-start gap-3'>
              <img
                src={
                  suggestion.type === "good"
                    ? "/icons/check.svg"
                    : "/icons/warning.svg"
                }
                alt={suggestion.type === "good" ? "Check" : "Warning"}
                className='w-5 h-5 mt-1'
              />
              <p
                className={
                  suggestion.type === "good"
                    ? "text-badge-green-text"
                    : "text-badge-yellow-text"
                }
              >
                {suggestion.tip}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Closing encouragement */}
      <p className='text-dark-200 italic'>
        Keep refining your resume to improve your chances of getting past ATS
        filters and into the hands of recruiters.
      </p>
    </div>
  );
};

export default ATS;
