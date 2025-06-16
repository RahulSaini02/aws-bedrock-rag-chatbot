"use client";
import { useMemo } from "react";

const suggestedQuestions = [
  // 👋 Simple, welcoming starters
  "Who are you?",
  "What do you do?",
  "What’s your background?",
  "What are you currently working on?",

  // 💼 Technical & project-oriented
  "Tell me about your experience with data engineering.",
  "What projects showcase your skills with AWS or cloud?",
  "How did you build this portfolio chatbot?",
  "Can you summarize your technical skills?",
  "What’s your most impactful machine learning project?",
  "Walk me through your ETL pipeline design.",
  "What technologies are you currently learning?",
];

export default function SuggestedQuestions ( {
  onSelect,
}: {
  onSelect: ( question: string ) => void;
} ) {
  const randomQuestions = useMemo( () => {
    return suggestedQuestions.sort( () => 0.5 - Math.random() ).slice( 0, 3 );
  }, [] );

  return (
    <div className="p-3 text-sm text-gray-800">
      <div className="mb-2 font-semibold">You can try asking:</div>
      <ul className="space-y-1">
        {randomQuestions.map( ( q, idx ) => (
          <li
            key={idx}
            className="cursor-pointer bg-gray-100 p-2 rounded-lg text-blue-600 text-sm font-bold hover:underline"
            onClick={() => onSelect( q )}
          >
            {q}
          </li>
        ) )}
      </ul>
    </div>
  );
}
