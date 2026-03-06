// Applicability questions to determine which regulations apply

export const applicabilityQuestions = [
  {
    id: 'eu-visitors',
    question: 'Do you have visitors or customers from the EU/EEA?',
    regulation: 'gdpr',
    helpText: 'If you offer goods/services to EU residents or monitor their behavior (including via website analytics), GDPR applies regardless of where your business is located.',
    options: ['yes', 'no', 'unsure'],
  },
  {
    id: 'ca-visitors',
    question: 'Do you have visitors or customers from California?',
    regulation: 'ccpa',
    helpText: 'CCPA applies if you do business in California and meet any one of the three threshold criteria below.',
    options: ['yes', 'no', 'unsure'],
  },
  {
    id: 'revenue-25m',
    question: 'Is your annual gross revenue over $25 million?',
    regulation: 'ccpa',
    helpText: 'One of three CCPA thresholds. If your annual gross revenue exceeds $25 million, CCPA applies if you also do business in California.',
    options: ['yes', 'no', 'unsure'],
  },
  {
    id: 'data-100k',
    question: 'Do you process data of 100,000+ consumers or households annually?',
    regulation: 'ccpa',
    helpText: 'Second CCPA threshold. This includes unique visitors — many mid-traffic websites meet this threshold without realizing it.',
    options: ['yes', 'no', 'unsure'],
  },
  {
    id: 'revenue-data-50',
    question: 'Do you derive 50%+ of annual revenue from selling/sharing personal data?',
    regulation: 'ccpa',
    helpText: 'Third CCPA threshold. "Selling" under CCPA includes sharing data for cross-context behavioral advertising, not just traditional data sales.',
    options: ['yes', 'no', 'unsure'],
  },
];

// Determine regulation applicability from answers
export function determineApplicability(answers) {
  const gdpr = {
    applies: false,
    reason: '',
  };
  const ccpa = {
    applies: false,
    reason: '',
  };

  // GDPR applicability
  const euVisitors = answers['eu-visitors'];
  if (euVisitors === 'yes') {
    gdpr.applies = true;
    gdpr.reason = 'You have EU/EEA visitors or customers, so GDPR applies to your processing of their data.';
  } else if (euVisitors === 'unsure') {
    gdpr.applies = true;
    gdpr.reason = 'If any EU/EEA residents visit your site or use your services, GDPR applies. We recommend assuming it does until you can confirm otherwise.';
  }

  // CCPA applicability
  const caVisitors = answers['ca-visitors'];
  const revenue = answers['revenue-25m'];
  const dataVolume = answers['data-100k'];
  const revenueFromData = answers['revenue-data-50'];

  if (caVisitors === 'yes' || caVisitors === 'unsure') {
    if (revenue === 'yes' || revenue === 'unsure') {
      ccpa.applies = true;
      ccpa.reason = 'You do business in California with annual revenue over $25M (or possibly so), triggering CCPA.';
    }
    if (dataVolume === 'yes' || dataVolume === 'unsure') {
      ccpa.applies = true;
      ccpa.reason = ccpa.reason
        ? ccpa.reason + ' Additionally, you process data from 100,000+ consumers/households.'
        : 'You do business in California and process data from 100,000+ consumers/households, triggering CCPA.';
    }
    if (revenueFromData === 'yes' || revenueFromData === 'unsure') {
      ccpa.applies = true;
      ccpa.reason = ccpa.reason
        ? ccpa.reason + ' You also derive 50%+ revenue from data selling/sharing.'
        : 'You do business in California and derive 50%+ of revenue from selling/sharing personal data, triggering CCPA.';
    }
    // If they have CA visitors but don't meet thresholds, note it
    if (!ccpa.applies && (caVisitors === 'yes' || caVisitors === 'unsure')) {
      if (revenue === 'no' && dataVolume === 'no' && revenueFromData === 'no') {
        ccpa.reason = 'You have California visitors but do not currently meet CCPA thresholds. Monitor your growth — you may become subject to CCPA as your business scales.';
      }
    }
  }

  // If neither has been answered yet or both are "no"
  if (euVisitors === 'no' && !gdpr.applies) {
    gdpr.reason = 'Based on your answers, GDPR does not currently apply. However, if you begin serving EU/EEA visitors, it will.';
  }
  if (caVisitors === 'no' && !ccpa.applies) {
    ccpa.reason = 'Based on your answers, CCPA does not currently apply. However, if you begin serving California visitors, monitor the thresholds.';
  }

  return { gdpr, ccpa };
}
