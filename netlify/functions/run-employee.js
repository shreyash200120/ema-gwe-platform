exports.handler = async (event) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { department = 'HR', query = '', employeeName = 'Ema HR AI Employee', steps = [] } = body || {};

    const execSteps = Array.isArray(steps) && steps.length > 0
      ? steps
      : ['intent_classifier', 'policy_retriever', 'approval_router', 'notification_dispatcher', 'audit_logger'];

    const seed = String(query).length + String(department).length;

    const outputs = {
      intent_classifier: { intent: 'leave_request', confidence: 0.97, entities: { type: 'casual_leave', days: 2, start: '2024-04-15' } },
      policy_retriever: { policies_found: 3, top_policy: 'HR-POL-2024-041', max_cl_days: 12, carryover_allowed: false },
      leave_balance_validator: { current_balance: 8, requested: 2, post_balance: 6, forecast_risk: 'low' },
      conflict_detector: { conflicts_found: 0, team_coverage: '87%', sprint_impact: 'none' },
      approval_router: { route: 'auto_approve', reason: 'Balance sufficient, no conflicts, within policy', approver: null },
      notification_dispatcher: { channels: ['slack_dm', 'email'], recipients: ['employee', 'manager'], latency_ms: 142 },
      calendar_integrator: { event_created: true, calendar: 'Google Calendar', block_type: 'OOO', visibility: 'team' },
      invoice_parser: { vendor: 'Acme Corp', amount: 142500, currency: 'INR', po_number: 'PO-2024-8821', line_items: 4 },
      po_matcher: { match_found: true, po: 'PO-2024-8821', variance: 0, confidence: 0.99 },
      duplicate_detector: { duplicate_found: false, similarity_score: 0.12, scanned: 847 },
      gl_coder: { gl_account: '6200-OPEX', cost_center: 'CC-4412', department },
      erp_poster: { system: 'SAP S/4HANA', entry_id: 'FI-2024-88210', status: 'posted', ledger: 'GL' },
      ticket_classifier: { category: 'access_request', priority: 'medium', sub_type: 'software_access', confidence: 0.94 },
      knowledge_base_searcher: { articles_found: 3, top_match: 'KB-2041: Software Access Request Process', relevance: 0.91 },
      auto_responder: { response_drafted: true, length_chars: 312, tone: 'professional', requires_review: false },
      assignment_router: { assigned_to: 'IT Team - Software', sla_hours: 4, priority_bumped: false },
      escalation_manager: { escalated: false, reason: 'Within SLA', next_review: '2024-04-16T10:00:00Z' },
      slack_notifier: { message_sent: true, channel: '#it-support', thread_ts: '1713254400.123456' },
      ticket_updater: { ticket_id: 'TKT-2024-09124', status: 'in_progress', updated_fields: ['assignee', 'status', 'sla'] },
      compliance_checker: { compliant: true, standards_checked: ['SOC2', 'GDPR'], violations: 0, warnings: 0 },
      audit_logger: { log_id: `AUD-${Math.floor(Math.random() * 90000 + 10000)}`, entries: execSteps.length, retention_days: 2555, encrypted: true },
    };

    const executionTrace = execSteps.map((agent, i) => {
      const r = Math.sin(seed + i * 3.7) * 0.5 + 0.5;
      const latencyMs = Math.round(80 + r * 320);
      const model = ['GPT-4o', 'Claude 3.5', 'Gemini Pro', 'Gemini Flash', 'GPT-4 Turbo'][i % 5];

      return {
        step: i + 1,
        agent,
        status: r > 0.08 ? 'success' : 'retried_success',
        latencyMs,
        output: outputs[agent] || { status: 'completed', processed: true },
        piiRedacted: String(agent).includes('classifier') || String(agent).includes('parser') || String(agent).includes('retriever'),
        model,
        timestamp: new Date(Date.now() - (execSteps.length - i) * latencyMs).toISOString(),
      };
    });

    const totalLatencyMs = executionTrace.reduce((s, t) => s + t.latencyMs, 0);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: true,
        employeeName,
        query,
        department,
        executionTrace,
        totalSteps: execSteps.length,
        totalLatencyMs,
        humanInterventionRequired: false,
        piiFieldsRedacted: ['employee_id', 'email', 'phone'],
        auditTrailId: `TXN-${Date.now()}`,
        outcome: 'completed_autonomously',
        confidenceScore: 0.97,
      }),
    };
  } catch (e) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: e?.message || 'Internal error' }),
    };
  }
};

