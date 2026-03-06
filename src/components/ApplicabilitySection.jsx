import { applicabilityQuestions } from '../data/applicability';

function QuestionRow({ question, answer, onChange }) {
  const optionLabels = { yes: 'Yes', no: 'No', unsure: 'Unsure' };

  return (
    <div className="py-4 border-b border-metal/10 last:border-b-0">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          <p className="text-sm font-medium text-white">{question.question}</p>
          <p className="text-xs text-galactic mt-1 leading-relaxed">{question.helpText}</p>
        </div>
        <div className="flex gap-2 shrink-0" role="radiogroup" aria-label={question.question}>
          {question.options.map((opt) => (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={answer === opt}
              onClick={() => onChange(question.id, opt)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer min-h-[36px]
                focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss
                ${answer === opt
                  ? opt === 'yes'
                    ? 'bg-turtle/20 border-turtle/40 text-turtle'
                    : opt === 'no'
                      ? 'bg-coral/10 border-coral/30 text-coral'
                      : 'bg-tangerine/10 border-tangerine/30 text-tangerine'
                  : 'bg-transparent border-metal/30 text-galactic hover:border-metal/50 hover:text-cloudy'
                }`}
            >
              {optionLabels[opt]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegulationBadge({ name, applies, reason }) {
  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg border ${
      applies
        ? 'bg-turtle/5 border-turtle/20'
        : 'bg-metal/5 border-metal/20'
    }`}>
      <div className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${applies ? 'bg-turtle' : 'bg-metal/40'}`} />
      <div>
        <p className={`text-sm font-semibold ${applies ? 'text-turtle' : 'text-galactic'}`}>
          {name}: {applies ? 'Likely Applies' : 'May Not Apply'}
        </p>
        {reason && <p className="text-xs text-galactic mt-1 leading-relaxed">{reason}</p>}
      </div>
    </div>
  );
}

export default function ApplicabilitySection({ answers, onAnswerChange, applicability }) {
  const hasAnswers = Object.keys(answers).length > 0;

  return (
    <section className="card-gradient border border-metal/20 rounded-2xl p-5 sm:p-6 mb-6 animate-fadeIn">
      <div className="flex items-start gap-3 mb-4">
        <div className="shrink-0 p-2 rounded-lg bg-prince/10 border border-prince/20">
          <svg className="w-5 h-5 text-prince" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Which Regulations Apply to You?</h2>
          <p className="text-sm text-cloudy mt-1">
            Answer these questions to determine which regulations your business needs to comply with. This will customize your checklist.
          </p>
        </div>
      </div>

      <div className="divide-y divide-metal/10">
        {applicabilityQuestions.map((q) => (
          <QuestionRow
            key={q.id}
            question={q}
            answer={answers[q.id]}
            onChange={onAnswerChange}
          />
        ))}
      </div>

      {/* Results */}
      {hasAnswers && (
        <div className="mt-5 pt-5 border-t border-metal/20 space-y-3 animate-fadeIn">
          <h3 className="text-sm font-semibold text-white">Regulation Applicability</h3>
          <RegulationBadge
            name="GDPR"
            applies={applicability.gdpr.applies}
            reason={applicability.gdpr.reason}
          />
          <RegulationBadge
            name="CCPA"
            applies={applicability.ccpa.applies}
            reason={applicability.ccpa.reason}
          />
          {!applicability.gdpr.applies && !applicability.ccpa.applies && (
            <p className="text-xs text-tangerine mt-2">
              Based on your answers, neither regulation appears to apply currently. However, we recommend completing the checklist as a best practice — privacy regulations are expanding globally.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
