exports.handler = async (event) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { role, department, problem, integrations = [], securityLevel = 'enterprise' } = body || {};

    const agentLibrary = {
      HR: ['intent_classifier', 'policy_retriever', 'leave_balance_validator', 'conflict_detector', 'approval_router', 'notification_dispatcher', 'calendar_integrator', 'audit_logger'],
      Finance: ['invoice_parser', 'po_matcher', 'duplicate_detector', 'gl_coder', 'approval_router', 'erp_poster', 'audit_logger', 'compliance_checker'],
      IT: ['ticket_classifier', 'knowledge_base_searcher', 'auto_responder', 'assignment_router', 'escalation_manager', 'slack_notifier', 'ticket_updater', 'audit_logger'],
      Sales: ['lead_scorer', 'crm_updater', 'email_personalizer', 'meeting_scheduler', 'follow_up_tracker', 'pipeline_updater', 'notification_dispatcher', 'audit_logger'],
      Legal: ['document_parser', 'clause_extractor', 'compliance_checker', 'risk_assessor', 'approval_router', 'redline_generator', 'audit_logger', 'notification_dispatcher'],
      CustomerSupport: ['intent_classifier', 'knowledge_base_searcher', 'sentiment_analyzer', 'auto_responder', 'escalation_manager', 'ticket_updater', 'csat_tracker', 'audit_logger'],
    };

    const deptAgents = agentLibrary[department] || agentLibrary.HR;

    const fusionRouting = {
      intent_classifier: { model: 'GPT-4o', reason: 'Best NLU accuracy for intent detection' },
      policy_retriever: { model: 'Claude 3.5', reason: 'Long context for policy document retrieval' },
      leave_balance_validator: { model: 'Gemini Pro', reason: 'Fast structured data lookup' },
      conflict_detector: { model: 'GPT-4o', reason: 'Calendar reasoning and conflict analysis' },
      approval_router: { model: 'Claude 3.5', reason: 'Multi-factor decision making' },
      notification_dispatcher: { model: 'Gemini Flash', reason: 'Low latency for real-time notifications' },
      calendar_integrator: { model: 'GPT-4 Turbo', reason: 'API orchestration and date reasoning' },
      invoice_parser: { model: 'Claude 3.5', reason: 'Document understanding and extraction' },
      po_matcher: { model: 'GPT-4o', reason: 'Semantic matching accuracy' },
      duplicate_detector: { model: 'Gemini Pro', reason: 'Fast similarity search' },
      gl_coder: { model: 'GPT-4 Turbo', reason: 'Finance domain specialization' },
      erp_poster: { model: 'Gemini Flash', reason: 'Low latency API calls' },
      ticket_classifier: { model: 'GPT-4o', reason: 'Multi-label classification accuracy' },
      knowledge_base_searcher: { model: 'Claude 3.5', reason: 'RAG and semantic search' },
      auto_responder: { model: 'GPT-4o', reason: 'Natural language generation quality' },
      assignment_router: { model: 'Gemini Pro', reason: 'Rule-based routing speed' },
      escalation_manager: { model: 'Claude 3.5', reason: 'Context-aware escalation decisions' },
      slack_notifier: { model: 'Gemini Flash', reason: 'Ultra-low latency for notifications' },
      ticket_updater: { model: 'GPT-4 Turbo', reason: 'Structured data updates' },
      lead_scorer: { model: 'GPT-4o', reason: 'Predictive scoring accuracy' },
      crm_updater: { model: 'Gemini Flash', reason: 'Fast CRM API integration' },
      email_personalizer: { model: 'Claude 3.5', reason: 'Long-form personalized writing' },
      meeting_scheduler: { model: 'GPT-4 Turbo', reason: 'Calendar and availability reasoning' },
      document_parser: { model: 'Claude 3.5', reason: 'Legal document understanding' },
      clause_extractor: { model: 'GPT-4o', reason: 'Structured extraction from legal text' },
      risk_assessor: { model: 'Claude 3.5', reason: 'Multi-factor risk reasoning' },
      redline_generator: { model: 'GPT-4o', reason: 'Legal writing and editing accuracy' },
      sentiment_analyzer: { model: 'Gemini Pro', reason: 'Fast sentiment classification' },
      csat_tracker: { model: 'Gemini Flash', reason: 'Real-time metric computation' },
      compliance_checker: { model: 'Claude 3.5', reason: 'Regulatory knowledge depth' },
      audit_logger: { model: 'Gemini Flash', reason: 'High-throughput logging speed' },
      follow_up_tracker: { model: 'GPT-4 Turbo', reason: 'Time-aware follow-up logic' },
      pipeline_updater: { model: 'Gemini Flash', reason: 'Fast CRM pipeline updates' },
    };

    const connectorMap = {
      Workday: { type: 'HCM', protocol: 'REST', auth: 'OAuth2', actions: ['read_employee', 'update_leave', 'query_policy'] },
      ServiceNow: { type: 'ITSM', protocol: 'REST', auth: 'OAuth2', actions: ['create_ticket', 'update_ticket', 'route_ticket'] },
      SAP: { type: 'ERP', protocol: 'RFC/REST', auth: 'SAML', actions: ['post_gl', 'match_po', 'query_vendor'] },
      Slack: { type: 'Messaging', protocol: 'WebSocket', auth: 'OAuth2', actions: ['send_dm', 'post_channel', 'create_thread'] },
      Salesforce: { type: 'CRM', protocol: 'REST', auth: 'OAuth2', actions: ['update_lead', 'create_opportunity', 'query_account'] },
      Zendesk: { type: 'Support', protocol: 'REST', auth: 'API Key', actions: ['create_ticket', 'update_ticket', 'fetch_history'] },
      'Google Calendar': { type: 'Calendar', protocol: 'REST', auth: 'OAuth2', actions: ['create_event', 'check_conflicts', 'block_slot'] },
      Jira: { type: 'Project', protocol: 'REST', auth: 'OAuth2', actions: ['create_issue', 'update_status', 'assign_ticket'] },
      'Oracle HCM': { type: 'HCM', protocol: 'REST', auth: 'OAuth2', actions: ['read_employee', 'update_record', 'query_benefits'] },
      SharePoint: { type: 'Document', protocol: 'REST', auth: 'OAuth2', actions: ['read_policy', 'update_document', 'search_kb'] },
    };

    const piiFields = ['email', 'employee_id', 'salary', 'ssn', 'phone', 'address', 'dob'];

    const workflowSteps = deptAgents.map((agent, i) => {
      const fusion = fusionRouting[agent] || { model: 'EmaFusion™', reason: 'Auto-selected optimal model' };
      return {
        step: i + 1,
        agent,
        model: fusion.model,
        modelReason: fusion.reason,
        inputFrom: i === 0 ? 'trigger' : deptAgents[i - 1],
        outputTo: i === deptAgents.length - 1 ? 'audit_trail' : deptAgents[i + 1],
        humanInLoop: agent === 'approval_router',
        piiRedaction: agent.includes('classifier') || agent.includes('parser'),
      };
    });

    const connectedApps = (integrations || []).map((name) => ({
      name,
      ...(connectorMap[name] || { type: 'Custom', protocol: 'REST', auth: 'API Key', actions: ['read', 'write', 'query'] }),
    }));

    const projections = {
      HR: { automationRate: 87, timeSaved: '4.2 hrs/employee/week', accuracy: 99.1, csat: 4.8 },
      Finance: { automationRate: 91, timeSaved: '6.1 hrs/employee/week', accuracy: 99.7, csat: 4.6 },
      IT: { automationRate: 78, timeSaved: '3.8 hrs/employee/week', accuracy: 98.4, csat: 4.7 },
      Sales: { automationRate: 72, timeSaved: '5.3 hrs/employee/week', accuracy: 97.8, csat: 4.5 },
      Legal: { automationRate: 68, timeSaved: '8.4 hrs/employee/week', accuracy: 99.3, csat: 4.4 },
      CustomerSupport: { automationRate: 83, timeSaved: '3.2 hrs/employee/week', accuracy: 98.9, csat: 4.9 },
    };
    const perf = projections[department] || projections.HR;

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ok: true,
        employeeName: `Ema ${department} AI Employee`,
        role,
        department,
        problem,
        deploymentMode: securityLevel === 'enterprise' ? 'Ema Enterprise Cloud (Single Tenant)' : 'Ema SaaS Cloud',
        agentMeshSize: deptAgents.length,
        workflowSteps,
        connectedApps,
        emaFusionModels: [...new Set(workflowSteps.map((s) => s.model))],
        totalModels: 100,
        piiRedactionEnabled: true,
        piiFieldsProtected: piiFields,
        auditLogging: true,
        complianceStandards: ['SOC 2 Type II', 'GDPR', 'HIPAA', 'ISO 27001'],
        humanInLoopSteps: workflowSteps.filter((s) => s.humanInLoop).map((s) => s.agent),
        projections: perf,
        buildTimeMs: 847,
        agentLibrarySize: 100,
        integrationsAvailable: 200,
        mcpEnabled: true,
        a2aEnabled: true,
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

