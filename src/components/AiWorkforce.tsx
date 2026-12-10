import React, { useMemo, useState } from 'react';

export type WorkforceRoleName =
  | 'Product Research Agent'
  | 'Supplier Research Agent'
  | 'Product Listing Agent'
  | 'Content Assistant'
  | 'Campaign Manager'
  | 'Publishing Assistant'
  | 'Customer Service Assistant'
  | 'Financial Analyst'
  | 'Business Performance Analyst'
  | 'Marketing Strategist';

export type WorkforceTaskStatus =
  | 'Draft Brief'
  | 'Needs Human Approval'
  | 'Approved for Action'
  | 'Completed';

export interface WorkforceRoleSpec {
  role: WorkforceRoleName;
  divisionFocus: 'Creator' | 'E-commerce' | 'Cross-Division';
  summary: string;
  guardrail: string;
}

export interface WorkforceTaskBrief {
  id: string;
  role: WorkforceRoleName;
  objective: string;
  contextInput: string;
  generatedPrompt: string;
  status: WorkforceTaskStatus;
  createdAt: string;
}

interface AiWorkforceProps {
  darkMode: boolean;
}

export const WORKFORCE_ROLES: WorkforceRoleSpec[] = [
  {
    role: 'Product Research Agent',
    divisionFocus: 'E-commerce',
    summary: 'Evaluates product ideas, hook angles, shipping weight risks, and MYR unit margin potential.',
    guardrail: 'Suggests candidates only; human approves testing or sourcing.',
  },
  {
    role: 'Supplier Research Agent',
    divisionFocus: 'E-commerce',
    summary: 'Compares MOQ, unit cost (RM), shipping fees, lead times, and backup supplier options.',
    guardrail: 'Never places supplier orders or sends payments autonomously.',
  },
  {
    role: 'Product Listing Agent',
    divisionFocus: 'E-commerce',
    summary: 'Drafts clear titles, bullet benefits, specs, and transparent shipping/return notes in MYR.',
    guardrail: 'Human reviews claims, pricing, and stock accuracy before publishing.',
  },
  {
    role: 'Content Assistant',
    divisionFocus: 'Creator',
    summary: 'Generates short-form hook variations, shot lists, captions, and hashtag sets for edited clips.',
    guardrail: 'Assists with ideation and copy; editor/creator controls final cut.',
  },
  {
    role: 'Campaign Manager',
    divisionFocus: 'Creator',
    summary: 'Organizes Content Rewards briefs, clip quotas, deadlines, and performance checklists.',
    guardrail: 'Tracks rules and milestones; never submits payouts or alters terms.',
  },
  {
    role: 'Publishing Assistant',
    divisionFocus: 'Creator',
    summary: 'Prepares publishing checklists and metadata for TikTok, YouTube Shorts, and Reels.',
    guardrail: 'Manual/API-gated; never posts live content without explicit confirmation.',
  },
  {
    role: 'Customer Service Assistant',
    divisionFocus: 'E-commerce',
    summary: 'Drafts polite, accurate replies for order tracking, delays, sizing, and return/refund requests.',
    guardrail: 'Human approves refunds, replacements, and policy exceptions.',
  },
  {
    role: 'Financial Analyst',
    divisionFocus: 'Cross-Division',
    summary: 'Audits received vs. pending MYR income, manual FX conversions, expenses, and cash profit.',
    guardrail: 'Never treats pending income as realised cash or moves funds.',
  },
  {
    role: 'Business Performance Analyst',
    divisionFocus: 'Cross-Division',
    summary: 'Compares Creator vs. E-commerce results, bottlenecks, and RM0 operating efficiency.',
    guardrail: 'Grounds analysis in recorded numbers; flags missing data instead of guessing.',
  },
  {
    role: 'Marketing Strategist',
    divisionFocus: 'Cross-Division',
    summary: 'Plans low-cost organic distribution, hook testing cycles, and audience retention loops.',
    guardrail: 'Prioritizes RM0 organic execution before paid ad spend.',
  },
];

const INITIAL_BRIEFS: WorkforceTaskBrief[] = [
  {
    id: 'AI-BRF-001',
    role: 'Product Research Agent',
    objective: 'Screen compact creator desk accessories under RM 25 landed cost',
    contextInput: 'Target selling price RM 49.00, MYR currency, RM0 ad budget start.',
    generatedPrompt:
      'Act as Product Research Agent for CLIP COMMAND V2 (MYR, RM0 budget). Evaluate compact creator desk accessories targeting RM 49.00 selling price. Break down landed cost risks, 3-second short-form hook angles, return risks, and a go/no-go checklist.',
    status: 'Needs Human Approval',
    createdAt: '2026-12-11',
  },
  {
    id: 'AI-BRF-002',
    role: 'Financial Analyst',
    objective: 'Reconcile paid vs. pending MYR entries before weekly review',
    contextInput: 'Keep Pending and Approved payouts separate from Paid cash profit.',
    generatedPrompt:
      'Act as Financial Analyst for CLIP COMMAND V2 (MYR). Separate Paid cash income from Pending/Approved income, list all recorded expenses, compute Realised Profit vs. Estimated Profit, and highlight any unverified figures.',
    status: 'Approved for Action',
    createdAt: '2026-12-11',
  },
];

export const AiWorkforce: React.FC<AiWorkforceProps> = ({ darkMode }) => {
  const [selectedRole, setSelectedRole] = useState<WorkforceRoleName>(WORKFORCE_ROLES[0].role);
  const [objective, setObjective] = useState('');
  const [contextInput, setContextInput] = useState('');
  const [taskStatus, setTaskStatus] = useState<WorkforceTaskStatus>('Needs Human Approval');
  const [briefs, setBriefs] = useState<WorkforceTaskBrief[]>(INITIAL_BRIEFS);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeRoleSpec = useMemo(
    () => WORKFORCE_ROLES.find((r) => r.role === selectedRole) ?? WORKFORCE_ROLES[0],
    [selectedRole]
  );

  function buildPromptText(roleName: WorkforceRoleName, goal: string, ctx: string): string {
    const cleanGoal = goal.trim() || 'Complete the requested task with practical steps.';
    const cleanCtx = ctx.trim() || 'Primary currency: MYR (RM). Initial budget: RM0.';
    return [
      `Role: ${roleName} (CLIP COMMAND V2)`,
      `Currency & Budget Rule: MYR (RM) primary; RM0 initial budget unless explicitly stated.`,
      `Human-in-the-Loop Rule: Do not claim completed external actions or treat pending payouts as cash.`,
      `Objective: ${cleanGoal}`,
      `Context: ${cleanCtx}`,
      `Output Format: Clear findings, step-by-step actions, risks/limitations, and next check.`,
    ].join('\n');
  }

  function handleCreateBrief(e: React.FormEvent) {
    e.preventDefault();
    if (!objective.trim()) return;

    const nextBrief: WorkforceTaskBrief = {
      id: `AI-BRF-${String(briefs.length + 1).padStart(3, '0')}`,
      role: selectedRole,
      objective: objective.trim(),
      contextInput: contextInput.trim() || 'MYR primary currency · RM0 budget mode',
      generatedPrompt: buildPromptText(selectedRole, objective, contextInput),
      status: taskStatus,
      createdAt: '2026-12-11',
    };

    setBriefs((prev) => [nextBrief, ...prev]);
    setObjective('');
    setContextInput('');
  }

  function handleUpdateBriefStatus(id: string, nextStatus: WorkforceTaskStatus) {
    setBriefs((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b))
    );
  }

  async function handleCopyPrompt(brief: WorkforceTaskBrief) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(brief.generatedPrompt);
        setCopiedId(brief.id);
        setTimeout(() => setCopiedId(null), 2000);
      }
    } catch {
      setCopiedId(null);
    }
  }

  const cardClass = darkMode
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const boxClass = darkMode
    ? 'bg-slate-950/70 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const inputClass = darkMode
    ? 'bg-slate-950 border-slate-700 text-white'
    : 'bg-white border-slate-300 text-slate-900';
  const mutedClass = darkMode ? 'text-slate-400' : 'text-slate-600';

  return (
    <div className="space-y-5">
      {/* Guardrail Banner */}
      <section className={`rounded-xl border p-4 space-y-2 ${cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">
              AI Workforce — 10 Human-in-the-Loop Assistants (RM0 Safe Mode)
            </h2>
            <p className={`text-xs ${mutedClass}`}>
              Structured role briefs and prompts for Creator, E-commerce, Finance, and Growth. No
              unsupervised background bots or autonomous spending in this RM0 client build.
            </p>
          </div>
          <span className="rounded bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300">
            Human Approval Required
          </span>
        </div>
      </section>

      {/* 10-Role Roster Selector */}
      <section className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
        <h3 className="text-sm font-bold">Select an Assistant Role (10 Roles)</h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {WORKFORCE_ROLES.map((item) => {
            const isSelected = item.role === selectedRole;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => setSelectedRole(item.role)}
                className={`rounded-lg border p-3 text-left text-xs transition ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/15'
                    : `${boxClass} hover:border-slate-600`
                }`}
              >
                <p className="font-bold">{item.role}</p>
                <p className={`mt-1 text-[11px] ${mutedClass}`}>{item.divisionFocus}</p>
              </button>
            );
          })}
        </div>

        <div className={`rounded-lg border p-3 text-xs space-y-1 ${boxClass}`}>
          <p className="font-semibold text-emerald-400">
            {activeRoleSpec.role} ({activeRoleSpec.divisionFocus})
          </p>
          <p className={mutedClass}>{activeRoleSpec.summary}</p>
          <p className="text-amber-300">Guardrail: {activeRoleSpec.guardrail}</p>
        </div>
      </section>

      {/* Task Brief Builder & Queue */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form onSubmit={handleCreateBrief} className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Create Task Brief for {selectedRole}</h3>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Task Objective</label>
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="e.g., Draft 5 TikTok hook options for clip #4"
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
          </div>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>
              Context &amp; Constraints (MYR / RM0 / Data)
            </label>
            <textarea
              rows={3}
              value={contextInput}
              onChange={(e) => setContextInput(e.target.value)}
              placeholder="Include real figures, product prices in RM, or campaign deadlines..."
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
          </div>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Approval State</label>
            <select
              value={taskStatus}
              onChange={(e) => setTaskStatus(e.target.value as WorkforceTaskStatus)}
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            >
              <option value="Draft Brief">Draft Brief</option>
              <option value="Needs Human Approval">Needs Human Approval</option>
              <option value="Approved for Action">Approved for Action</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-500 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Generate &amp; Save Task Brief
          </button>
        </form>

        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Saved Task Briefs ({briefs.length})</h3>
          <div className="space-y-2.5 max-h-96 overflow-y-auto">
            {briefs.map((brief) => (
              <div key={brief.id} className={`rounded-lg border p-3 text-xs space-y-2 ${boxClass}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">
                      {brief.id} · {brief.role}
                    </p>
                    <p className="font-medium mt-0.5">{brief.objective}</p>
                  </div>
                  <select
                    value={brief.status}
                    onChange={(e) =>
                      handleUpdateBriefStatus(brief.id, e.target.value as WorkforceTaskStatus)
                    }
                    aria-label={`Status for ${brief.id}`}
                    className={`rounded border px-2 py-1 text-[11px] ${inputClass}`}
                  >
                    <option value="Draft Brief">Draft Brief</option>
                    <option value="Needs Human Approval">Needs Human Approval</option>
                    <option value="Approved for Action">Approved for Action</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <pre
                  className={`whitespace-pre-wrap rounded border p-2 text-[11px] font-mono ${
                    darkMode
                      ? 'border-slate-800 bg-slate-900 text-slate-300'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {brief.generatedPrompt}
                </pre>

                <div className="flex items-center justify-between">
                  <span className={mutedClass}>{brief.createdAt}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(brief)}
                    className="rounded bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-400 hover:bg-emerald-500/30"
                  >
                    {copiedId === brief.id ? 'Copied Prompt' : 'Copy Prompt'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
