exports.handler = async (event) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { useCase = 'hr' } = body || {};

    const useCases = {
      hr: { name: 'HR Leave Request Agent', icon: '👥', department: 'Human Resources' },
      finance: { name: 'Invoice Processing Agent', icon: '💰', department: 'Finance / AP' },
      it: { name: 'IT Helpdesk Agent', icon: '🖥️', department: 'IT / Operations' },
      sales: { name: 'Sales Onboarding Agent', icon: '🤝', department: 'Sales / RevOps' },
    };

    const uc = useCases[useCase] || useCases.hr;

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: true,
        useCase,
        ...uc,
        emafusion: {
          modelsEvaluated: 100,
          routingStrategy: 'accuracy + cost + latency optimised',
          fallbackEnabled: true,
          avgCostSaving: '73%',
        },
      }),
    };
  } catch (e) {
    return { statusCode: 500, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: e?.message || 'Internal error' }) };
  }
};

