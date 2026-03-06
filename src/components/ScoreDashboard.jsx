import { useMemo } from 'react';

function CircularProgress({ score, size = 120, strokeWidth = 8, label }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#00CAAA' : score >= 50 ? '#F59D00' : '#FF4A48';

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(67, 79, 88, 0.3)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{score}%</span>
        </div>
      </div>
      {label && <span className="text-xs text-galactic mt-2 font-medium">{label}</span>}
    </div>
  );
}

function StatusCount({ count, label, color }) {
  const colorMap = {
    green: 'bg-turtle text-turtle',
    amber: 'bg-tangerine text-tangerine',
    red: 'bg-coral text-coral',
  };
  const [bgClass, textClass] = colorMap[color].split(' ');

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2.5 h-2.5 rounded-full ${bgClass}`} />
      <span className={`text-sm font-semibold ${textClass}`}>{count}</span>
      <span className="text-xs text-galactic">{label}</span>
    </div>
  );
}

export default function ScoreDashboard({ sections, values, applicability }) {
  const scores = useMemo(() => {
    let totalPoints = 0;
    let earnedPoints = 0;
    let gdprTotal = 0;
    let gdprEarned = 0;
    let ccpaTotal = 0;
    let ccpaEarned = 0;
    let compliant = 0;
    let needsAttention = 0;
    let critical = 0;
    let assessed = 0;

    sections.forEach((section) => {
      section.items.forEach((item) => {
        // Skip items for non-applicable regulations
        const gdprApplies = applicability.gdpr.applies;
        const ccpaApplies = applicability.ccpa.applies;

        if (item.regulation === 'gdpr' && !gdprApplies) return;
        if (item.regulation === 'ccpa' && !ccpaApplies) return;
        if (item.regulation === 'both' && !gdprApplies && !ccpaApplies) return;

        totalPoints += item.points;

        if (item.regulation === 'gdpr' || item.regulation === 'both') {
          gdprTotal += item.points;
        }
        if (item.regulation === 'ccpa' || item.regulation === 'both') {
          ccpaTotal += item.points;
        }

        const val = values[item.id];
        if (val === undefined) return;

        assessed++;

        if (val === 'yes') {
          earnedPoints += item.points;
          compliant++;
          if (item.regulation === 'gdpr' || item.regulation === 'both') {
            gdprEarned += item.points;
          }
          if (item.regulation === 'ccpa' || item.regulation === 'both') {
            ccpaEarned += item.points;
          }
        } else if (val === 'partial') {
          const partialPoints = Math.round(item.points * 0.5);
          earnedPoints += partialPoints;
          needsAttention++;
          if (item.regulation === 'gdpr' || item.regulation === 'both') {
            gdprEarned += partialPoints;
          }
          if (item.regulation === 'ccpa' || item.regulation === 'both') {
            ccpaEarned += partialPoints;
          }
        } else if (val === 'no') {
          if (item.priority === 'critical') {
            critical++;
          } else {
            needsAttention++;
          }
        }
        // 'na' items: don't count in totals
        if (val === 'na') {
          totalPoints -= item.points;
          if (item.regulation === 'gdpr' || item.regulation === 'both') {
            gdprTotal -= item.points;
          }
          if (item.regulation === 'ccpa' || item.regulation === 'both') {
            ccpaTotal -= item.points;
          }
          assessed--;
        }
      });
    });

    const overallScore = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const gdprScore = gdprTotal > 0 ? Math.round((gdprEarned / gdprTotal) * 100) : 0;
    const ccpaScore = ccpaTotal > 0 ? Math.round((ccpaEarned / ccpaTotal) * 100) : 0;

    return {
      overallScore,
      gdprScore,
      ccpaScore,
      compliant,
      needsAttention,
      critical,
      assessed,
      totalItems: sections.reduce((sum, s) => sum + s.items.filter((item) => {
        if (item.regulation === 'gdpr' && !applicability.gdpr.applies) return false;
        if (item.regulation === 'ccpa' && !applicability.ccpa.applies) return false;
        if (item.regulation === 'both' && !applicability.gdpr.applies && !applicability.ccpa.applies) return false;
        return true;
      }).length, 0),
    };
  }, [sections, values, applicability]);

  const hasAssessments = scores.assessed > 0;

  return (
    <div className="card-gradient border border-metal/20 rounded-2xl p-5 sm:p-6">
      <h2 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Compliance Score</h2>

      {/* Overall score */}
      <div className="flex justify-center mb-5">
        <CircularProgress
          score={hasAssessments ? scores.overallScore : 0}
          size={140}
          strokeWidth={10}
          label="Overall Compliance"
        />
      </div>

      {/* GDPR / CCPA breakdown */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {applicability.gdpr.applies && (
          <div className="bg-midnight/50 border border-metal/20 rounded-xl p-3 text-center">
            <CircularProgress
              score={hasAssessments ? scores.gdprScore : 0}
              size={80}
              strokeWidth={6}
            />
            <p className="text-xs font-semibold text-white mt-2">GDPR</p>
          </div>
        )}
        {applicability.ccpa.applies && (
          <div className="bg-midnight/50 border border-metal/20 rounded-xl p-3 text-center">
            <CircularProgress
              score={hasAssessments ? scores.ccpaScore : 0}
              size={80}
              strokeWidth={6}
            />
            <p className="text-xs font-semibold text-white mt-2">CCPA</p>
          </div>
        )}
        {!applicability.gdpr.applies && !applicability.ccpa.applies && (
          <div className="col-span-2 text-center py-3">
            <p className="text-sm text-galactic">Complete the applicability questions above to see regulation-specific scores.</p>
          </div>
        )}
      </div>

      {/* Status counts */}
      <div className="space-y-2 pt-4 border-t border-metal/20">
        <StatusCount count={scores.compliant} label="Compliant" color="green" />
        <StatusCount count={scores.needsAttention} label="Needs Attention" color="amber" />
        <StatusCount count={scores.critical} label="Critical Gaps" color="red" />
      </div>

      {/* Progress */}
      <div className="mt-4 pt-4 border-t border-metal/20">
        <div className="flex items-center justify-between text-xs text-galactic mb-1.5">
          <span>Progress</span>
          <span>{scores.assessed} / {scores.totalItems} assessed</span>
        </div>
        <div className="w-full h-2 bg-metal/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-azure rounded-full transition-all duration-500"
            style={{ width: `${scores.totalItems > 0 ? (scores.assessed / scores.totalItems) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* How scoring works */}
      <div className="mt-4 pt-4 border-t border-metal/20">
        <h4 className="text-xs font-bold text-white mb-2">How Scoring Works</h4>
        <div className="space-y-1.5 text-xs text-galactic">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-turtle shrink-0" />
            <span>80-100%: Strong compliance</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-tangerine shrink-0" />
            <span>50-79%: Partial compliance</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-coral shrink-0" />
            <span>0-49%: Significant gaps</span>
          </div>
        </div>
        <p className="text-xs text-galactic mt-2 leading-relaxed">
          &ldquo;Yes&rdquo; earns full points. &ldquo;Partial&rdquo; earns half. &ldquo;N/A&rdquo; removes the item from scoring. Items for non-applicable regulations are excluded.
        </p>
      </div>
    </div>
  );
}
