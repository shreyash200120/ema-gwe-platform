exports.handler = async (event) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { useCase = 'hr', agentId = '' } = body || {};

    const canned = {
      hr: {
        intent_parser: { result: { leave_type: 'Casual Leave', start_date: '2024-03-25', end_date: '2024-03-27', duration_days: 3, confidence: 0.97 }, model: 'GPT-4o' },
      },
      finance: {
        doc_extractor: { result: { vendor: 'Infosys BPO Ltd', amount: 245000, currency: 'INR', invoice_number: 'INF-2024-18821' }, model: 'GPT-4o Vision' },
      },
      it: {
        ticket_classifier: { result: { category: 'VPN_ACCESS', priority: 'P2', affected_system: 'Cisco AnyConnect' }, model: 'GPT-4o' },
      },
      sales: {
        profile_builder: { result: { territory: 'West India SMB', quota: '₹1.2Cr' }, model: 'GPT-4o' },
      },
    };

    const entry = (canned[useCase] || canned.hr)[agentId];
    if (!entry) {
      return { statusCode: 404, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: 'Agent not found' }) };
    }

    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: true, agentId, ...entry }) };
  } catch (e) {
    return { statusCode: 500, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: e?.message || 'Internal error' }) };
  }
};

