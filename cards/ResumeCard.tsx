import { Link } from "react-router";
import ScoreCircle from "../components/ScoreCircle";

function ResumeCard({
  resume: { id, companyName, jobTitle, imagePath, feedback },
}: {
  resume: Resume;
}) {
  return (
    <Link to={id} className='resume-card animate-in fade-in duration-100'>
      <div className='resume-card-header'>
        <div className='flex flex-col gap-2'>
          <h2 className='text-dark-blue-100 text-xl font-semibold sm:text-3xl tracking-[-2%] ml-0.5 sm:ml-1'>
            {companyName}
          </h2>
          <h3 className='text-sm sm:text-xl text-dark-200'>{jobTitle}</h3>
        </div>
        <div className='shrink-0'>
          <ScoreCircle score={feedback.overallScore} />
        </div>
      </div>
      <div className='flex-1 min-h-0 w-full gradient-border overflow-hidden'>
        <img
          className='block w-full h-full  object-cover object-top'
          src={imagePath}
          alt={`${companyName}/${jobTitle} resume`}
        />
      </div>
    </Link>
  );
}

export default ResumeCard;
