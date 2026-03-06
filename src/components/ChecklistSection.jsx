import { useState, useMemo } from 'react';
import { regulationLabels, priorityConfig } from '../data/checklist';

const sectionIcons = {
  document: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  ),
  shield: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
  ),
  user: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  ),
  lock: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
  ),
  arrows: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
  ),
  building: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
  ),
};

function ChecklistItem({ item, value, onChange, isGreyedOut }) {
  const [showDetails, setShowDetails] = useState(false);
  const priority = priorityConfig[item.priority];

  const statusOptions = [
    { value: 'yes', label: 'Yes', activeClass: 'bg-turtle/20 border-turtle/40 text-turtle' },
    { value: 'partial', label: 'Partial', activeClass: 'bg-tangerine/10 border-tangerine/30 text-tangerine' },
    { value: 'no', label: 'No', activeClass: 'bg-coral/10 border-coral/30 text-coral' },
    { value: 'na', label: 'N/A', activeClass: 'bg-metal/20 border-metal/40 text-galactic' },
  ];

  return (
    <div className={`py-4 border-b border-metal/10 last:border-b-0 transition-opacity ${isGreyedOut ? 'opacity-40 pointer-events-none' : ''}`}>
      <div className="flex flex-col gap-3">
        {/* Title row */}
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="text-sm font-medium text-white text-left hover:text-azure transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss rounded"
                aria-expanded={showDetails}
              >
                {item.title}
              </button>
              <span className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded border ${
                item.regulation === 'gdpr'
                  ? 'border-azure/30 text-azure bg-azure/5'
                  : item.regulation === 'ccpa'
                    ? 'border-prince/30 text-prince bg-prince/5'
                    : 'border-turtle/30 text-turtle bg-turtle/5'
              }`}>
                {regulationLabels[item.regulation]}
              </span>
              <span className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded border border-${priority.color}/30 text-${priority.color} bg-${priority.color}/5`}
                style={{
                  borderColor: `var(--color-${priority.color})33`,
                  color: `var(--color-${priority.color})`,
                  backgroundColor: `var(--color-${priority.color})0d`,
                }}
              >
                {priority.label}
              </span>
            </div>
          </div>
        </div>

        {/* Status buttons */}
        <div className="flex gap-2" role="radiogroup" aria-label={`Assessment for: ${item.title}`}>
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={value === opt.value}
              onClick={() => onChange(item.id, opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer min-h-[36px]
                focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss
                ${value === opt.value
                  ? opt.activeClass
                  : 'bg-transparent border-metal/30 text-galactic hover:border-metal/50 hover:text-cloudy'
                }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Details panel */}
        {showDetails && (
          <div className="mt-1 space-y-2 animate-fadeIn">
            <div className="p-3 bg-midnight/50 border border-metal/15 rounded-lg">
              <p className="text-xs font-semibold text-cloudy mb-1">Why this matters:</p>
              <p className="text-xs text-galactic leading-relaxed">{item.explanation}</p>
            </div>
            {(value === 'no' || value === 'partial') && (
              <div className="p-3 bg-coral/5 border border-coral/15 rounded-lg">
                <p className="text-xs font-semibold text-coral mb-1">How to fix:</p>
                <p className="text-xs text-galactic leading-relaxed">{item.remediation}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChecklistSection({ section, values, onItemChange, applicability }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const sectionStats = useMemo(() => {
    let applicable = 0;
    let answered = 0;
    let compliant = 0;
    let earned = 0;
    let total = 0;

    section.items.forEach((item) => {
      const gdprApplies = applicability.gdpr.applies;
      const ccpaApplies = applicability.ccpa.applies;

      if (item.regulation === 'gdpr' && !gdprApplies) return;
      if (item.regulation === 'ccpa' && !ccpaApplies) return;
      if (item.regulation === 'both' && !gdprApplies && !ccpaApplies) return;

      applicable++;
      total += item.points;

      const val = values[item.id];
      if (val === undefined) return;
      if (val === 'na') {
        total -= item.points;
        applicable--;
        return;
      }

      answered++;
      if (val === 'yes') {
        compliant++;
        earned += item.points;
      } else if (val === 'partial') {
        earned += Math.round(item.points * 0.5);
      }
    });

    const score = total > 0 ? Math.round((earned / total) * 100) : 0;

    return { applicable, answered, compliant, score };
  }, [section, values, applicability]);

  const isItemGreyedOut = (item) => {
    const gdprApplies = applicability.gdpr.applies;
    const ccpaApplies = applicability.ccpa.applies;

    if (item.regulation === 'gdpr' && !gdprApplies) return true;
    if (item.regulation === 'ccpa' && !ccpaApplies) return true;
    if (item.regulation === 'both' && !gdprApplies && !ccpaApplies) return true;
    return false;
  };

  const scoreColor = sectionStats.score >= 80 ? 'text-turtle' : sectionStats.score >= 50 ? 'text-tangerine' : sectionStats.answered > 0 ? 'text-coral' : 'text-galactic';

  return (
    <section className="card-gradient border border-metal/20 rounded-2xl overflow-hidden animate-fadeIn">
      {/* Section header */}
      <button
        type="button"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center gap-3 p-5 sm:p-6 text-left cursor-pointer hover:bg-white/[0.02] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-oblivion"
        aria-expanded={!isCollapsed}
      >
        <div className="shrink-0 p-2 rounded-lg bg-azure/10 border border-azure/20">
          <svg className="w-5 h-5 text-azure" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
            {sectionIcons[section.icon]}
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-white">{section.title}</h3>
          <p className="text-xs text-galactic mt-0.5 hidden sm:block">{section.description}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <span className={`text-lg font-bold ${scoreColor}`}>
              {sectionStats.answered > 0 ? `${sectionStats.score}%` : '--'}
            </span>
            <p className="text-[10px] text-galactic">{sectionStats.answered}/{sectionStats.applicable} done</p>
          </div>
          <svg
            className={`w-5 h-5 text-galactic transition-transform ${isCollapsed ? '' : 'rotate-180'}`}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </div>
      </button>

      {/* Section content */}
      {!isCollapsed && (
        <div className="px-5 sm:px-6 pb-5 sm:pb-6 border-t border-metal/10">
          {section.items.map((item) => (
            <ChecklistItem
              key={item.id}
              item={item}
              value={values[item.id]}
              onChange={onItemChange}
              isGreyedOut={isItemGreyedOut(item)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
