import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import ApplicabilitySection from './components/ApplicabilitySection';
import ChecklistSection from './components/ChecklistSection';
import ScoreDashboard from './components/ScoreDashboard';
import ActionPlan from './components/ActionPlan';
import ExportButton from './components/ExportButton';
import { checklistSections } from './data/checklist';
import { determineApplicability } from './data/applicability';

const STORAGE_KEY = 'gdpr-ccpa-draft';

function loadDraft() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function saveDraft(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // silently ignore
  }
}

function App() {
  const draft = useMemo(() => loadDraft(), []);
  const [applicabilityAnswers, setApplicabilityAnswers] = useState(draft?.applicability || {});
  const [values, setValues] = useState(draft?.values || {});
  const [showActionPlan, setShowActionPlan] = useState(false);
  const actionPlanRef = useRef(null);

  // Auto-save
  useEffect(() => {
    if (Object.keys(values).length > 0 || Object.keys(applicabilityAnswers).length > 0) {
      saveDraft({ values, applicability: applicabilityAnswers });
    }
  }, [values, applicabilityAnswers]);

  const applicability = useMemo(
    () => determineApplicability(applicabilityAnswers),
    [applicabilityAnswers]
  );

  const handleApplicabilityChange = useCallback((questionId, answer) => {
    setApplicabilityAnswers((prev) => ({ ...prev, [questionId]: answer }));
  }, []);

  const handleItemChange = useCallback((itemId, value) => {
    setValues((prev) => ({ ...prev, [itemId]: value }));
  }, []);

  const handleShowActionPlan = () => {
    setShowActionPlan(true);
    setTimeout(() => {
      actionPlanRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleReset = () => {
    if (window.confirm('Reset the entire assessment? This cannot be undone.')) {
      setValues({});
      setApplicabilityAnswers({});
      setShowActionPlan(false);
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const fillTestData = useCallback(() => {
    // Fill applicability
    setApplicabilityAnswers({
      'eu-visitors': 'yes',
      'ca-visitors': 'yes',
      'revenue-25m': 'no',
      'data-100k': 'yes',
      'revenue-data-50': 'no',
    });

    // Fill checklist with realistic mixed responses
    setValues({
      // Privacy Policy & Transparency
      'pp-published': 'yes',
      'pp-plain-language': 'partial',
      'pp-data-categories': 'yes',
      'pp-legal-basis': 'no',
      'pp-third-parties': 'partial',
      'pp-retention': 'no',
      'pp-updated': 'yes',
      'pp-contact': 'yes',
      // Consent Management
      'cm-prior-consent': 'yes',
      'cm-equal-choice': 'partial',
      'cm-no-prechecked': 'yes',
      'cm-granular': 'no',
      'cm-records': 'no',
      'cm-withdraw': 'partial',
      'cm-all-devices': 'yes',
      // Data Subject Rights
      'dsr-access': 'yes',
      'dsr-deletion': 'partial',
      'dsr-portability': 'no',
      'dsr-timeline': 'partial',
      'dsr-verification': 'yes',
      'dsr-dnsmpi': 'no',
      'dsr-optout': 'no',
      'dsr-no-discrimination': 'yes',
      // Data Security
      'ds-https': 'yes',
      'ds-encryption-rest': 'yes',
      'ds-access-controls': 'partial',
      'ds-security-assessments': 'no',
      'ds-incident-response': 'partial',
      'ds-breach-notification': 'no',
      // Data Processing & Sharing
      'dp-dpas': 'partial',
      'dp-records': 'no',
      'dp-minimization': 'partial',
      'dp-purpose-limitation': 'yes',
      'dp-international-transfers': 'no',
      'dp-dpia': 'no',
      // Organizational Measures
      'org-dpo': 'no',
      'org-training': 'partial',
      'org-privacy-by-design': 'no',
      'org-audits': 'no',
      'org-vendor-compliance': 'partial',
    });
  }, []);

  const hasValues = Object.keys(values).length > 0;
  const hasDraft = draft && (Object.keys(draft.values || {}).length > 0 || Object.keys(draft.applicability || {}).length > 0);

  return (
    <div className="min-h-screen bg-abyss bg-glow bg-grid">
      <div id="main" className="relative z-10 max-w-[1600px] mx-auto px-4 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav className="mb-8 text-sm text-galactic" aria-label="Breadcrumb">
          <a
            href="https://seo-tools-tau.vercel.app/"
            className="text-azure hover:text-white transition-colors"
          >
            Free Tools
          </a>
          <span className="mx-2 text-metal" aria-hidden="true">/</span>
          <a
            href="https://seo-tools-tau.vercel.app/legal-compliance/"
            className="text-azure hover:text-white transition-colors"
          >
            Legal &amp; Compliance
          </a>
          <span className="mx-2 text-metal" aria-hidden="true">/</span>
          <span className="text-cloudy">GDPR/CCPA Compliance Checker</span>
        </nav>

        {/* Header */}
        <header className="mb-8 sm:mb-10 animate-fadeIn">
          <div className="flex items-start gap-4 mb-4">
            <div className="shrink-0 p-3 rounded-xl bg-azure/10 border border-azure/20">
              <svg className="w-8 h-8 text-azure" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
                GDPR/CCPA Compliance Checker
              </h1>
              <p className="text-cloudy mt-2 text-sm sm:text-base max-w-2xl">
                Self-assess your website&apos;s data privacy compliance. Answer questions about your data practices to get a scored report with prioritized action items.
              </p>
            </div>
          </div>

          {/* Fill Test Data */}
          <div className="flex justify-end mb-4">
            <button
              type="button"
              onClick={fillTestData}
              className="px-3 py-1.5 text-xs font-mono bg-prince/20 text-prince border border-prince/30 rounded hover:bg-prince/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-prince focus-visible:ring-offset-2 focus-visible:ring-offset-abyss cursor-pointer"
            >
              Fill Test Data
            </button>
          </div>

          {/* Legal Disclaimer Banner */}
          <div className="p-4 bg-tangerine/5 border border-tangerine/20 rounded-xl mb-6" role="alert">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-tangerine shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              <div>
                <p className="text-sm font-semibold text-tangerine">Not Legal Advice</p>
                <p className="text-xs text-cloudy mt-1 leading-relaxed">
                  This tool provides a general self-assessment framework and does not constitute legal advice. Privacy regulations are complex, jurisdiction-specific, and frequently updated. Consult a qualified privacy attorney or data protection professional for guidance specific to your situation. This tool reflects general requirements as of early 2025.
                </p>
              </div>
            </div>
          </div>

          {/* Restored draft notice */}
          {hasDraft && hasValues && (
            <div className="flex items-center gap-2 p-3 bg-azure/5 border border-azure/10 rounded-lg text-sm text-azure animate-fadeIn mb-4">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
              </svg>
              Your previous progress was restored automatically.
            </div>
          )}

          {/* Quick stats bar */}
          {hasValues && (
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-midnight/50 border border-metal/20 rounded-xl animate-fadeIn">
              <span className="text-sm text-galactic">
                {Object.keys(values).length} items assessed
              </span>
              <div className="w-px h-4 bg-metal/30 hidden sm:block" />
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-sm text-galactic hover:text-coral transition-colors cursor-pointer py-1.5 px-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss min-h-[44px] flex items-center"
                >
                  Reset Assessment
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Applicability Section */}
        <ApplicabilitySection
          answers={applicabilityAnswers}
          onAnswerChange={handleApplicabilityChange}
          applicability={applicability}
        />

        {/* Main layout */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Checklist sections */}
          <div className="flex-1 min-w-0 space-y-6">
            {checklistSections.map((section) => (
              <ChecklistSection
                key={section.id}
                section={section}
                values={values}
                onItemChange={handleItemChange}
                applicability={applicability}
              />
            ))}

            {/* Generate action plan button */}
            <div className="flex flex-col sm:flex-row items-center gap-4 py-6">
              <button
                type="button"
                onClick={handleShowActionPlan}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-azure text-white px-8 py-4 rounded-lg font-semibold text-base hover:bg-azure-hover transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 focus-visible:ring-offset-abyss min-h-[44px]"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
                </svg>
                Generate Action Plan
              </button>
              {hasValues && (
                <ExportButton
                  sections={checklistSections}
                  values={values}
                  applicability={applicability}
                />
              )}
            </div>

            {/* Action plan output */}
            {showActionPlan && (
              <div ref={actionPlanRef}>
                <ActionPlan
                  sections={checklistSections}
                  values={values}
                  applicability={applicability}
                />
              </div>
            )}
          </div>

          {/* Sticky sidebar - score display */}
          <aside className="lg:w-80 shrink-0 order-first lg:order-last">
            <div className="lg:sticky lg:top-6 space-y-6">
              <ScoreDashboard
                sections={checklistSections}
                values={values}
                applicability={applicability}
              />

              {/* Quick Links */}
              <div className="card-gradient border border-metal/20 rounded-2xl p-5">
                <h4 className="text-sm font-bold text-white mb-3">Regulation Resources</h4>
                <ul className="space-y-2">
                  <li>
                    <a
                      href="https://gdpr.eu/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-azure hover:text-white transition-colors"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                      </svg>
                      GDPR Full Text
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://oag.ca.gov/privacy/ccpa"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-azure hover:text-white transition-colors"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                      </svg>
                      CCPA Official (CA AG)
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://edpb.europa.eu/edpb_en"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-azure hover:text-white transition-colors"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                      </svg>
                      EDPB Guidelines
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://ico.org.uk/for-organisations/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-azure hover:text-white transition-colors"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                      </svg>
                      ICO Guidance (UK)
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://iapp.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-azure hover:text-white transition-colors"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                      </svg>
                      IAPP Resources
                    </a>
                  </li>
                </ul>
              </div>

              {/* Key Dates */}
              <div className="card-gradient border border-metal/20 rounded-2xl p-5">
                <h4 className="text-sm font-bold text-white mb-3">Key Compliance Deadlines</h4>
                <div className="space-y-3 text-xs text-galactic">
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-azure shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-cloudy font-medium">GDPR Data Breach</p>
                      <p>72 hours to notify supervisory authority</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-azure shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-cloudy font-medium">GDPR Subject Requests</p>
                      <p>30 days to respond (extendable to 90)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-prince shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-cloudy font-medium">CCPA Consumer Requests</p>
                      <p>45 days to respond (extendable to 90)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-prince shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-cloudy font-medium">CCPA Breach Notification</p>
                      <p>&ldquo;Without unreasonable delay&rdquo;</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-metal/30 no-print">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-galactic text-center sm:text-left">
              This self-assessment tool is for informational purposes only. Your progress is saved locally in your browser.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://seo-tools-tau.vercel.app/legal-compliance/"
                className="text-sm text-azure hover:text-white transition-colors"
              >
                More Legal Tools
              </a>
              <a
                href="https://seo-tools-tau.vercel.app/"
                className="text-sm text-azure hover:text-white transition-colors"
              >
                All Free Tools
              </a>
            </div>
          </div>
          <p className="text-xs text-galactic/60 text-center mt-4">
            GDPR and CCPA are trademarks/regulations of their respective governing bodies. This tool is not affiliated with or endorsed by any regulatory authority.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
