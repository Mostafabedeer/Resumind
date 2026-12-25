import { cn } from "../../lib/utils";
import {
  Accordion,
  AccordionItem,
  AccordionContent,
  AccordionHeader,
} from "../Accordion";

const ScoreBadge = ({ score }: { score: number }) => {
  return (
    <div
      className={cn(
        "flex flex-row gap-1 items-center px-2 py-0.5 rounded-[96px]",
        score > 69
          ? "bg-badge-green"
          : score > 39
            ? "bg-badge-yellow"
            : "bg-badge-red",
      )}
    >
      <img
        src={score > 69 ? "/icons/check.svg" : "/icons/warning.svg"}
        alt='score'
        className='size-3.5 sm:size-4'
      />
      <p
        className={cn(
          "text-xs sm:text-sm font-medium",
          score > 69
            ? "text-badge-green-text"
            : score > 39
              ? "text-badge-yellow-text"
              : "text-badge-red-text",
        )}
      >
        {score}/100
      </p>
    </div>
  );
};

const CategoryHeader = ({
  title,
  categoryScore,
}: {
  title: string;
  categoryScore: number;
}) => {
  return (
    <div className='flex flex-row gap-2 sm:gap-4 items-center py-2'>
      <p className='text-base sm:text-lg md:text-2xl font-semibold'>{title}</p>
      <ScoreBadge score={categoryScore} />
    </div>
  );
};

const CategoryContent = ({
  tips,
}: {
  tips: { type: "good" | "improve"; tip: string; explanation: string }[];
}) => {
  return (
    <div className='flex flex-col gap-4 items-center w-full'>
      <div className='grid w-full grid-cols-1 gap-3 rounded-lg bg-[var(--surface-muted)] px-3 py-3 sm:grid-cols-2 sm:gap-4 sm:px-5 sm:py-4'>
        {tips.map((tip, index) => (
          <div className='flex flex-row gap-2 items-center min-w-0' key={index}>
            <img
              src={
                tip.type === "good" ? "/icons/check.svg" : "/icons/warning.svg"
              }
              alt='score'
              className='size-4 sm:size-5 shrink-0'
            />
            <p className='break-words text-sm text-dark-200 sm:text-base md:text-xl'>
              {tip.tip}
            </p>
          </div>
        ))}
      </div>
      <div className='flex flex-col gap-4 w-full'>
        {tips.map((tip, index) => (
          <div
            key={index + tip.tip}
            className={cn(
              "flex flex-col gap-2 rounded-2xl p-3 sm:p-4",
              tip.type === "good"
                ? "border border-[var(--surface-border)] bg-badge-green text-badge-green-text"
                : "border border-[var(--surface-border)] bg-badge-yellow text-badge-yellow-text",
            )}
          >
            <div className='flex flex-row gap-2 items-center'>
              <img
                src={
                  tip.type === "good"
                    ? "/icons/check.svg"
                    : "/icons/warning.svg"
                }
                alt='score'
                className='size-4 sm:size-5 shrink-0'
              />
              <p className='text-sm sm:text-base md:text-xl font-semibold break-words'>
                {tip.tip}
              </p>
            </div>
            <p className='text-sm sm:text-base'>{tip.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const Details = ({ feedback }: { feedback: Feedback }) => {
  return (
    <div className='flex flex-col gap-4 w-full'>
      <Accordion>
        <AccordionItem id='tone-style'>
          <AccordionHeader itemId='tone-style'>
            <CategoryHeader
              title='Tone & Style'
              categoryScore={feedback.toneAndStyle.score}
            />
          </AccordionHeader>
          <AccordionContent itemId='tone-style'>
            <CategoryContent tips={feedback.toneAndStyle.tips} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem id='content'>
          <AccordionHeader itemId='content'>
            <CategoryHeader
              title='Content'
              categoryScore={feedback.content.score}
            />
          </AccordionHeader>
          <AccordionContent itemId='content'>
            <CategoryContent tips={feedback.content.tips} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem id='structure'>
          <AccordionHeader itemId='structure'>
            <CategoryHeader
              title='Structure'
              categoryScore={feedback.structure.score}
            />
          </AccordionHeader>
          <AccordionContent itemId='structure'>
            <CategoryContent tips={feedback.structure.tips} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem id='skills'>
          <AccordionHeader itemId='skills'>
            <CategoryHeader
              title='Skills'
              categoryScore={feedback.skills.score}
            />
          </AccordionHeader>
          <AccordionContent itemId='skills'>
            <CategoryContent tips={feedback.skills.tips} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default Details;
