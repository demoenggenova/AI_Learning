import React, { useState } from 'react';
import {
  Activity,
  Bot,
  CheckCircle2,
  Cpu,
  CreditCard,
  Database,
  Play,
  RefreshCw,
  RotateCcw,
  Shield,
  Sliders,
  Terminal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { AIAgent } from '../../types';
import { Card, PageHeader, StatCard, StatusBadge } from '../../components/common/UI';
import { HorizontalBarList, VerticalBarChart } from '../../components/charts/Charts';
import { AgentDetailModal, ConfirmModal } from '../../components/modals/CommonModals';

export const AIConfigurationPage: React.FC = () => {
  const { state, updateAIConfig } = useApp();
  const { addToast } = useToast();
  const [cfg, setCfg] = useState(state.aiConfig);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateAIConfig(cfg);
    addToast('AI Configuration Saved (Mock)', 'Illustrative model & RAG guardrails updated locally.', 'success');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Platform Configuration (Mock Settings)"
        subtitle="Illustrative LLM, Embedding, Vector Store, and RAG governance parameters. No external AI APIs are connected."
      />

      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5 space-y-4 text-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Cpu className="h-4 w-4 text-blue-600" /> Model & Vector Infrastructure (Demo)
            </div>
            <div>
              <label className="block font-semibold mb-1">LLM Model Profile</label>
              <select
                value={cfg.llmModel}
                onChange={(e) => setCfg({ ...cfg, llmModel: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              >
                <option>EduNova Academic-LLM 4.2 (Simulated Config)</option>
                <option>EduNova Fast-Draft 3.5 (Simulated Config)</option>
                <option>University On-Premise LLM Profile (Mock)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Embedding Model</label>
              <input
                value={cfg.embeddingModel}
                onChange={(e) => setCfg({ ...cfg, embeddingModel: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Vector Database</label>
              <input
                value={cfg.vectorDatabase}
                onChange={(e) => setCfg({ ...cfg, vectorDatabase: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
          </Card>

          <Card className="p-5 space-y-4 text-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Sliders className="h-4 w-4 text-blue-600" /> RAG, Usage Limits & Quality Guardrails
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">RAG Chunk Size (Tokens)</label>
                <input
                  type="number"
                  value={cfg.ragChunkSize}
                  onChange={(e) => setCfg({ ...cfg, ragChunkSize: Number(e.target.value) })}
                  className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">RAG Top-K Retrievals</label>
                <input
                  type="number"
                  value={cfg.ragTopK}
                  onChange={(e) => setCfg({ ...cfg, ragTopK: Number(e.target.value) })}
                  className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Daily Faculty Gen Limit</label>
                <input
                  type="number"
                  value={cfg.dailyGenerationLimitPerFaculty}
                  onChange={(e) => setCfg({ ...cfg, dailyGenerationLimitPerFaculty: Number(e.target.value) })}
                  className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Hallucination Guardrail</label>
                <select
                  value={cfg.hallucinationGuardrail}
                  onChange={(e) => setCfg({ ...cfg, hallucinationGuardrail: e.target.value as typeof cfg.hallucinationGuardrail })}
                  className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
                >
                  <option>Strict Syllabus Grounded</option>
                  <option>Balanced Academic</option>
                  <option>Exploratory</option>
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-5 pt-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.citationEnforcement}
                  onChange={(e) => setCfg({ ...cfg, citationEnforcement: e.target.checked })}
                />
                <span className="font-semibold">Enforce Reference Book Citations</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.autoPlagiarismCheck}
                  onChange={(e) => setCfg({ ...cfg, autoPlagiarismCheck: e.target.checked })}
                />
                <span className="font-semibold">Auto Academic Quality Check</span>
              </label>
            </div>
          </Card>
        </div>

        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-bold">Institutional Prompt Templates</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {cfg.promptTemplates.map((pt, idx) => (
              <div key={pt.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-2">
                <p className="font-bold text-navy-800 dark:text-blue-300">{pt.name}</p>
                <p className="text-[11px] text-slate-500">Assigned Agent: {pt.role}</p>
                <textarea
                  rows={3}
                  value={pt.template}
                  onChange={(e) => {
                    const next = [...cfg.promptTemplates];
                    next[idx] = { ...pt, template: e.target.value };
                    setCfg({ ...cfg, promptTemplates: next });
                  }}
                  className="w-full rounded-lg border p-2 text-[11px] font-mono dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end pt-2">
            <button type="submit" className="rounded-xl bg-navy-800 px-5 py-2 text-xs font-semibold text-white hover:bg-navy-900">
              Save AI Configuration
            </button>
          </div>
        </Card>
      </form>
    </div>
  );
};

export const AIAgentDashboardPage: React.FC = () => {
  const { state, logAgentExecution } = useApp();
  const { addToast } = useToast();
  const [tab, setTab] = useState<'agents' | 'history'>('agents');
  const [selectedAgent, setSelectedAgent] = useState<AIAgent | null>(null);

  const simulateAgentRun = (agent: AIAgent) => {
    logAgentExecution({
      agentName: agent.name,
      task: `Simulated diagnostic execution for ${agent.category} pipeline`,
      initiatedBy: state.currentUser?.name || 'Administrator',
      startTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      duration: `${(agent.avgLatencyMs / 1000).toFixed(2)}s (Simulated)`,
      status: 'Completed',
      result: `${agent.name} completed verification cleanly (${agent.mockSuccessRate}% reliability).`,
    });
    addToast(`${agent.name} — Completed`, 'Simulated execution appended to Agent History.', 'success');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Agentic AI Orchestration & Execution History"
        subtitle="Monitor specialized academic AI agents and inspect simulated multi-agent pipeline execution logs."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('agents')}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                tab === 'agents' ? 'bg-navy-800 text-white border-navy-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              Agent Fleet ({state.aiAgents.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                tab === 'history' ? 'bg-navy-800 text-white border-navy-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              Execution History ({state.agentLogs.length})
            </button>
          </div>
        }
      />

      {tab === 'agents' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.aiAgents.map((agent) => (
            <Card key={agent.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-xl bg-navy-900 p-2 text-blue-300">
                      <Bot className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{agent.name}</h3>
                      <p className="text-[11px] text-slate-500">{agent.category} Agent</p>
                    </div>
                  </div>
                  <StatusBadge status={agent.status} />
                </div>
                <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{agent.purpose}</p>
              </div>

              <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-[10px] text-slate-400">Runs</p>
                    <p className="font-bold">{agent.executionCount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">Success</p>
                    <p className="font-bold text-emerald-600">{agent.mockSuccessRate}%</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">Last Run</p>
                    <p className="font-semibold truncate">{agent.lastExecuted.split(' ')[1] || agent.lastExecuted}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAgent(agent)}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-1.5 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Inspect Details
                  </button>
                  <button
                    type="button"
                    onClick={() => simulateAgentRun(agent)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
                  >
                    <Play className="h-3 w-3" /> Run
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Agent Name</th>
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Initiated By</th>
                  <th className="px-4 py-3">Start Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Result Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.agentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-bold text-navy-800 dark:text-blue-300">{log.agentName}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{log.task}</td>
                    <td className="px-4 py-3">{log.initiatedBy}</td>
                    <td className="px-4 py-3 font-mono text-[11px]">{log.startTime}</td>
                    <td className="px-4 py-3"><StatusBadge status={log.status} /></td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{log.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <AgentDetailModal agent={selectedAgent} onClose={() => setSelectedAgent(null)} onSimulateRun={simulateAgentRun} />
    </div>
  );
};

export const AdminAssessmentManagementPage: React.FC = () => {
  const { state } = useApp();
  return (
    <div className="space-y-5">
      <PageHeader
        title="University Assessment Oversight"
        subtitle="Review published assessments, question allocations, marks, and faculty owners across programmes."
      />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Assessment Title</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Programme / Sem</th>
                <th className="px-4 py-3">Professor</th>
                <th className="px-4 py-3">Questions / Marks</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.assessments.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{a.title}</td>
                  <td className="px-4 py-3 font-mono font-bold">{a.subjectCode}</td>
                  <td className="px-4 py-3">{a.programmeCode} · Sem {a.semester}</td>
                  <td className="px-4 py-3">{a.professorName}</td>
                  <td className="px-4 py-3">{a.questionIds.length} Qs · {a.totalMarks} Marks</td>
                  <td className="px-4 py-3">{a.dueDate}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export const AdminLearningAnalyticsPage: React.FC = () => {
  const { state } = useApp();
  return (
    <div className="space-y-5">
      <PageHeader
        title="Institutional Learning Analytics"
        subtitle="Programme progress, subject completion, AI Tutor engagement, and unit-level learning outcomes."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Avg Assessment Score" value="78.4%" sublabel="+4.2% vs prior term" icon={Activity} tone="emerald" />
        <StatCard label="AI Tutor Sessions" value="5,430" sublabel="Grounded in published notes" icon={Bot} tone="blue" />
        <StatCard label="Unit Outcome Mastery" value="82%" sublabel="Across 186 subjects" icon={CheckCircle2} tone="indigo" />
        <StatCard label="Active Question Bank" value={state.questionBank.length} sublabel="Bloom-tagged items" icon={Database} tone="navy" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <h3 className="text-sm font-bold mb-1">Programme-wise Progress Benchmark</h3>
          <p className="text-xs text-slate-500 mb-4">Average syllabus completion percentage</p>
          <HorizontalBarList
            items={[
              { label: 'MCA (Master of Computer Applications)', value: 84, suffix: '%', color: '#2563eb' },
              { label: 'BCA (Bachelor of Computer Applications)', value: 78, suffix: '%', color: '#10b981' },
              { label: 'B.Tech CSE', value: 75, suffix: '%', color: '#6366f1' },
              { label: 'MBA (Management Studies)', value: 81, suffix: '%', color: '#0ea5e9' },
              { label: 'B.Com (Commerce)', value: 72, suffix: '%', color: '#14b8a6' },
            ]}
            max={100}
          />
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold mb-1">Unit-wise Learning Outcomes (BCA202 Data Structures)</h3>
          <p className="text-xs text-slate-500 mb-2">Cohort mastery vs target benchmark</p>
          <VerticalBarChart
            data={[
              { label: 'Unit 1', value: 86, secondary: 80 },
              { label: 'Unit 2', value: 58, secondary: 75 },
              { label: 'Unit 3', value: 79, secondary: 75 },
              { label: 'Unit 4', value: 68, secondary: 75 },
              { label: 'Unit 5', value: 74, secondary: 75 },
            ]}
            primaryLabel="Cohort Mastery %"
            secondaryLabel="Target %"
          />
        </Card>
      </div>
    </div>
  );
};

export const NovaPortalIntegrationPage: React.FC = () => {
  const { state, simulateNovaSync } = useApp();
  const { addToast } = useToast();
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleTestConnection = () => {
    addToast(
      'NOVAPORTAL Connection Verified (Demo Mode)',
      'Sandbox connector healthy. No external ERP or LMS endpoints were contacted.',
      'info'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="NOVAPORTAL ERP & LMS Integration"
        subtitle="Frontend-only synchronization simulation bridging ABC University ERP master data with LMS learning progress."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleTestConnection}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              Test Connection
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen((p) => !p)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              {previewOpen ? 'Hide Preview' : 'Preview Sync'}
            </button>
            <button
              type="button"
              onClick={() => {
                simulateNovaSync('Manual Full Sync', 'NOVAPORTAL ERP + LMS All Entities');
                addToast('NOVAPORTAL Sync Simulated', 'All 8 academic & progress mappings reconciled in Demo Mode.', 'success');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Simulate Synchronization
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Connection Mode</p>
            <p className="mt-1 text-base font-bold text-navy-900 dark:text-white">Frontend Demo</p>
          </div>
          <StatusBadge status="Demo Mode" />
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Connected Modules</p>
          <p className="mt-1 text-base font-bold">NOVAPORTAL ERP · NOVAPORTAL LMS</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Last Synchronization</p>
          <p className="mt-1 text-base font-bold">{state.novaLogs[0]?.timestamp || '2026-11-27 08:15'}</p>
        </Card>
      </div>

      {previewOpen && (
        <Card className="p-4 border-blue-200 bg-blue-50/50 dark:bg-blue-950/30 dark:border-blue-800 text-xs">
          <p className="font-bold text-blue-900 dark:text-blue-200">Simulated Sync Delta Preview</p>
          <p className="mt-1 text-blue-800 dark:text-blue-300">
            Ready to reconcile {state.novaMappings.reduce((a, m) => a + m.localRecords, 0)} local records across Institutions, Programmes, Subjects, Faculty, Students, Enrollments, and Learning Progress without calling external APIs.
          </p>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <h3 className="text-sm font-bold">Entity Mapping Status</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Mapping Entity</th>
                <th className="px-4 py-3">Source System</th>
                <th className="px-4 py-3">Local Records</th>
                <th className="px-4 py-3">Mapped Records</th>
                <th className="px-4 py-3">Last Synced</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.novaMappings.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{m.entity}</td>
                  <td className="px-4 py-3 font-mono text-[11px]">{m.sourceSystem}</td>
                  <td className="px-4 py-3">{m.localRecords}</td>
                  <td className="px-4 py-3">{m.mappedRecords}</td>
                  <td className="px-4 py-3">{m.lastSynced}</td>
                  <td className="px-4 py-3"><StatusBadge status={m.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 flex items-center gap-2">
          <Terminal className="h-4 w-4 text-slate-500" />
          <h3 className="text-sm font-bold">Synchronization Logs (Simulated)</h3>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {state.novaLogs.map((log) => (
            <div key={log.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{log.action} — {log.scope}</p>
                <p className="text-slate-500">{log.details}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-[11px] text-slate-400">{log.timestamp}</span>
                <StatusBadge status={log.status} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export const SubscriptionManagementPage: React.FC = () => {
  const { addToast } = useToast();
  return (
    <div className="space-y-5">
      <PageHeader
        title="Enterprise Subscription & Licensing"
        subtitle="Manage ABC University SaaS seat allocations, AI authoring quotas, and billing tier (Demo)."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Current Tier</span>
            <CreditCard className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-navy-900 dark:text-white">University Enterprise AI</p>
          <p className="mt-1 text-xs text-slate-500">Up to 10,000 student seats · Unlimited courses</p>
        </Card>
        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500">Student Seat Utilization</span>
          <p className="mt-2 text-xl font-bold">4,850 / 10,000</p>
          <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-blue-600 w-[48.5%]" />
          </div>
        </Card>
        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500">Monthly AI Token Pool (Mock)</span>
          <p className="mt-2 text-xl font-bold">6.8M / 12.5M</p>
          <button
            type="button"
            onClick={() => addToast('Demo Mode Action', 'Enterprise quota renewal request simulated.', 'info')}
            className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
          >
            Simulate Quota Upgrade →
          </button>
        </Card>
      </div>
    </div>
  );
};

export const SecuritySettingsPage: React.FC = () => {
  const { state, toggleDarkMode, resetDemoData } = useApp();
  const { addToast } = useToast();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Security, Governance & Demo Data Controls"
        subtitle="Configure RBAC policies, theme preferences, and reset local browser demonstration state."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 space-y-4 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Shield className="h-4 w-4 text-blue-600" /> Security & Authentication Policy
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
              <span>Role-Based Access Control (RBAC)</span>
              <StatusBadge status="Active" />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
              <span>WebAuthn Passkeys / Biometrics</span>
              <StatusBadge status="Demo Mode" />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
              <span>Interface Theme</span>
              <button
                type="button"
                onClick={toggleDarkMode}
                className="rounded-lg bg-navy-800 px-3 py-1 font-semibold text-white"
              >
                {state.darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              </button>
            </div>
          </div>
        </Card>

        <Card className="p-5 space-y-4 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-600">
            <RotateCcw className="h-4 w-4" /> Demonstration Data Persistence
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            All changes made in Admin, Professor, and Student views are persisted in your browser’s <code>localStorage</code>. Use the reset button below to restore ABC University’s pristine initial dataset.
          </p>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 font-semibold text-white hover:bg-rose-700"
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </button>
        </Card>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Reset All Demonstration Data"
        message="This will restore all institutions, departments, subjects, courses, content approvals, and student progress back to default ABC University sample records."
        confirmLabel="Reset Demo Data"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
          addToast('Demo Data Restored', 'All modules reset to initial ABC University sample dataset.', 'success');
        }}
      />
    </div>
  );
};
