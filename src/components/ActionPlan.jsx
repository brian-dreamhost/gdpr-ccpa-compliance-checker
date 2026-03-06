import { useMemo } from 'react';
import { regulationLabels, priorityConfig } from '../data/checklist';

const effortLevels = {
  critical: { label: 'Varies', description: 'Address immediately regardless of effort' },
  high: { label: 'Moderate', description: '1-2 weeks of focused effort' },
  medium: { label: 'Planned', description: 'Include in next compliance review cycle' },
};

export default function ActionPlan({ sections, values, applicability }) {
  const actionItems = useMemo(() => {
    const items = [];

    sections.forEach((section) => {
      section.items.forEach((item) => {
        // Skip N/A items
        if (values[item.id] === 'na') return;

        // Skip non-applicable regulations
        const gdprApplies = applicability.gdpr.applies;
        const ccpaApplies = applicability.ccpa.applies;
        if (item.regulation === 'gdpr' && !gdprApplies) return;
        if (item.regulation === 'ccpa' && !ccpaApplies) return;
        if (item.regulation === 'both' && !gdprApplies && !ccpaApplies) return;

        // Only include items that are "no" or "partial"
        const val = values[item.id];
        if (val === 'no' || val === 'partial') {
          items.push({
            ...item,
            sectionTitle: section.title,
            status: val,
          });
        }
      });
    });

    // Sort: critical first, then high, then medium; within priority, "no" before "partial"
    const priorityOrder = { critical: 0, high: 1, medium: 2 };
    const statusOrder = { no: 0, partial: 1 };

    items.sort((a, b) => {
      const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (pDiff !== 0) return pDiff;
      return statusOrder[a.status] - statusOrder[b.status];
    });

    return items;
  }, [sections, values, applicability]);

  if (actionItems.length === 0) {
    return (
      <div className="card-gradient border border-turtle/20 rounded-2xl p-6 text-center animate-fadeIn">
        <div className="flex justify-center mb-3">
          <div className="p-3 rounded-full bg-turtle/10">
            <svg className="w-8 h-8 text-turtle" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        <h3 className="text-lg font-bold text-white mb-2">No Action Items</h3>
        <p className="text-sm text-cloudy">
          All assessed items are either compliant or not applicable. Keep up the good work and review regularly.
        </p>
      </div>
    );
  }

  const criticalCount = actionItems.filter((i) => i.priority === 'critical').length;
  const highCount = actionItems.filter((i) => i.priority === 'high').length;
  const mediumCount = actionItems.filter((i) => i.priority === 'medium').length;

  return (
    <div className="space-y-6 animate-fadeIn" aria-live="polite" role="region" aria-label="Action Plan">
      <div className="card-gradient border border-metal/20 rounded-2xl p-5 sm:p-6">
        <h3 className="text-lg font-bold text-white mb-2">Prioritized Action Plan</h3>
        <p className="text-sm text-cloudy mb-4">
          {actionItems.length} item{actionItems.length !== 1 ? 's' : ''} need attention.
          {criticalCount > 0 && (
            <span className="text-coral font-semibold"> {criticalCount} critical gap{criticalCount !== 1 ? 's' : ''} should be addressed immediately.</span>
          )}
        </p>

        {/* Summary badges */}
        <div className="flex flex-wrap gap-3 mb-6">
          {criticalCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-coral/10 border border-coral/20 rounded-full text-xs font-semibold text-coral">
              <span className="w-2 h-2 rounded-full bg-coral" />
              {criticalCount} Critical
            </span>
          )}
          {highCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-tangerine/10 border border-tangerine/20 rounded-full text-xs font-semibold text-tangerine">
              <span className="w-2 h-2 rounded-full bg-tangerine" />
              {highCount} High
            </span>
          )}
          {mediumCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-azure/10 border border-azure/20 rounded-full text-xs font-semibold text-azure">
              <span className="w-2 h-2 rounded-full bg-azure" />
              {mediumCount} Medium
            </span>
          )}
        </div>

        {/* Action items */}
        <div className="space-y-4">
          {actionItems.map((item, index) => {
            const priority = priorityConfig[item.priority];
            const effort = effortLevels[item.priority];

            return (
              <div
                key={item.id}
                className="p-4 bg-midnight/40 border border-metal/15 rounded-xl"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: `var(--color-${priority.color})1a`,
                      color: `var(--color-${priority.color})`,
                      border: `1px solid var(--color-${priority.color})33`,
                    }}
                  >
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded border"
                        style={{
                          borderColor: `var(--color-${priority.color})33`,
                          color: `var(--color-${priority.color})`,
                        }}
                      >
                        {priority.label} Priority
                      </span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                        item.regulation === 'gdpr'
                          ? 'border-azure/30 text-azure'
                          : item.regulation === 'ccpa'
                            ? 'border-prince/30 text-prince'
                            : 'border-turtle/30 text-turtle'
                      }`}>
                        {regulationLabels[item.regulation]}
                      </span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                        item.status === 'no'
                          ? 'border-coral/30 text-coral'
                          : 'border-tangerine/30 text-tangerine'
                      }`}>
                        {item.status === 'no' ? 'Not Implemented' : 'Partial'}
                      </span>
                    </div>
                    <p className="text-xs text-galactic leading-relaxed mb-2">
                      <span className="text-cloudy font-medium">Section:</span> {item.sectionTitle}
                    </p>
                    <div className="p-3 bg-abyss/50 border border-metal/10 rounded-lg">
                      <p className="text-xs font-semibold text-cloudy mb-1">Remediation:</p>
                      <p className="text-xs text-galactic leading-relaxed">{item.remediation}</p>
                    </div>
                    <p className="text-xs text-galactic mt-2">
                      <span className="text-cloudy font-medium">Estimated effort:</span> {effort.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
