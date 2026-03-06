import { useCallback } from 'react';
import { regulationLabels, priorityConfig } from '../data/checklist';

export default function ExportButton({ sections, values, applicability }) {
  const generateReport = useCallback(() => {
    const lines = [];
    const now = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    lines.push('GDPR/CCPA COMPLIANCE ASSESSMENT REPORT');
    lines.push('=' .repeat(50));
    lines.push(`Generated: ${now}`);
    lines.push(`Tool: DreamHost GDPR/CCPA Compliance Checker`);
    lines.push('');

    // Applicability
    lines.push('REGULATION APPLICABILITY');
    lines.push('-'.repeat(30));
    lines.push(`GDPR: ${applicability.gdpr.applies ? 'Applies' : 'May Not Apply'}`);
    if (applicability.gdpr.reason) lines.push(`  ${applicability.gdpr.reason}`);
    lines.push(`CCPA: ${applicability.ccpa.applies ? 'Applies' : 'May Not Apply'}`);
    if (applicability.ccpa.reason) lines.push(`  ${applicability.ccpa.reason}`);
    lines.push('');

    // Overall scoring
    let totalPoints = 0;
    let earnedPoints = 0;
    let compliant = 0;
    let partial = 0;
    let nonCompliant = 0;

    // Per-section scores
    lines.push('SECTION SCORES');
    lines.push('-'.repeat(30));

    sections.forEach((section) => {
      let sectionTotal = 0;
      let sectionEarned = 0;
      let sectionItems = [];

      section.items.forEach((item) => {
        if (item.regulation === 'gdpr' && !applicability.gdpr.applies) return;
        if (item.regulation === 'ccpa' && !applicability.ccpa.applies) return;
        if (item.regulation === 'both' && !applicability.gdpr.applies && !applicability.ccpa.applies) return;

        const val = values[item.id];
        if (val === 'na') return;

        sectionTotal += item.points;
        totalPoints += item.points;

        let status = 'Not Assessed';
        if (val === 'yes') {
          sectionEarned += item.points;
          earnedPoints += item.points;
          compliant++;
          status = 'Compliant';
        } else if (val === 'partial') {
          const pts = Math.round(item.points * 0.5);
          sectionEarned += pts;
          earnedPoints += pts;
          partial++;
          status = 'Partial';
        } else if (val === 'no') {
          nonCompliant++;
          status = 'Non-Compliant';
        }

        sectionItems.push({ ...item, status, val });
      });

      const sectionScore = sectionTotal > 0 ? Math.round((sectionEarned / sectionTotal) * 100) : 0;
      lines.push(`${section.title}: ${sectionScore}%`);
    });

    const overallScore = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    lines.push('');
    lines.push(`OVERALL SCORE: ${overallScore}%`);
    lines.push(`Compliant: ${compliant} | Partial: ${partial} | Non-Compliant: ${nonCompliant}`);
    lines.push('');

    // Detailed findings
    lines.push('DETAILED FINDINGS');
    lines.push('=' .repeat(50));

    sections.forEach((section) => {
      lines.push('');
      lines.push(section.title.toUpperCase());
      lines.push('-'.repeat(section.title.length));

      section.items.forEach((item) => {
        if (item.regulation === 'gdpr' && !applicability.gdpr.applies) return;
        if (item.regulation === 'ccpa' && !applicability.ccpa.applies) return;
        if (item.regulation === 'both' && !applicability.gdpr.applies && !applicability.ccpa.applies) return;

        const val = values[item.id];
        if (val === 'na') {
          lines.push(`  [N/A] ${item.title}`);
          return;
        }

        const statusMap = {
          yes: '[PASS]',
          partial: '[PARTIAL]',
          no: '[FAIL]',
          undefined: '[NOT ASSESSED]',
        };

        lines.push(`  ${statusMap[val] || '[NOT ASSESSED]'} ${item.title}`);
        lines.push(`         Regulation: ${regulationLabels[item.regulation]} | Priority: ${priorityConfig[item.priority].label}`);

        if (val === 'no' || val === 'partial') {
          lines.push(`         Action: ${item.remediation}`);
        }
      });
    });

    // Action items summary
    lines.push('');
    lines.push('PRIORITY ACTION ITEMS');
    lines.push('=' .repeat(50));

    const actionItems = [];
    sections.forEach((section) => {
      section.items.forEach((item) => {
        if (item.regulation === 'gdpr' && !applicability.gdpr.applies) return;
        if (item.regulation === 'ccpa' && !applicability.ccpa.applies) return;
        if (item.regulation === 'both' && !applicability.gdpr.applies && !applicability.ccpa.applies) return;
        const val = values[item.id];
        if (val === 'no' || val === 'partial') {
          actionItems.push({ ...item, sectionTitle: section.title, status: val });
        }
      });
    });

    const priorityOrder = { critical: 0, high: 1, medium: 2 };
    actionItems.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    if (actionItems.length === 0) {
      lines.push('No action items. All assessed items are compliant or not applicable.');
    } else {
      actionItems.forEach((item, i) => {
        lines.push(`${i + 1}. [${priorityConfig[item.priority].label.toUpperCase()}] ${item.title}`);
        lines.push(`   Regulation: ${regulationLabels[item.regulation]} | Status: ${item.status === 'no' ? 'Not Implemented' : 'Partial'}`);
        lines.push(`   Action: ${item.remediation}`);
        lines.push('');
      });
    }

    lines.push('');
    lines.push('DISCLAIMER');
    lines.push('-'.repeat(30));
    lines.push('This report is generated by an automated self-assessment tool and does');
    lines.push('NOT constitute legal advice. Consult a qualified privacy attorney for');
    lines.push('guidance specific to your situation. Regulations change frequently —');
    lines.push('verify all requirements against current law.');
    lines.push('');
    lines.push('Generated by DreamHost GDPR/CCPA Compliance Checker');
    lines.push('https://gdpr-ccpa-compliance-checker.vercel.app/');

    return lines.join('\n');
  }, [sections, values, applicability]);

  const handleExport = () => {
    const report = generateReport();
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `compliance-report-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    const report = generateReport();
    navigator.clipboard.writeText(report).catch(() => {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = report;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    });
  };

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={handleExport}
        className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-cloudy border border-metal/30 rounded-lg hover:border-metal/50 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss min-h-[44px]"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
        Download Report
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-cloudy border border-metal/30 rounded-lg hover:border-metal/50 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss min-h-[44px]"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
        </svg>
        Copy
      </button>
    </div>
  );
}
