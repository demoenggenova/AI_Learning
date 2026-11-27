import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { Assessment, Assignment, ContentItem, ContentStatus, QuestionItem, StudentProgressRecord } from '../../types';
import { generateId } from '../../utils/helpers';
import { Card, PageHeader, SearchInput, StatCard, StatusBadge } from '../../components/common/UI';
import { HorizontalBarList, VerticalBarChart } from '../../components/charts/Charts';
import { Modal } from '../../components/modals/CommonModals';

export const FacultyMaterialsPage: React.FC<{ initialFilter?: ContentStatus | 'All' }> = ({
  initialFilter = 'All',
}) => {
  const { state, updateContentItem, updateContentStatus } = useApp();
  const { addToast } = useToast();
  const [filter, setFilter] = useState<string>(initialFilter);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [draftBody, setDraftBody] = useState('');

  const tabs: (ContentStatus | 'All')[] = ['All', 'Draft', 'Under Review', 'Approved', 'Published', 'Rejected'];
  const items = state.contentItems.filter((c) => (filter === 'All' ? true : c.status === filter));

  const openEdit = (item: ContentItem) => {
    setEditing(item);
    setDraftBody(item.body);
  };

  const saveDraftEdit = (resubmit: boolean) => {
    if (!editing) return;
    const nextStatus: ContentStatus = resubmit ? 'Under Review' : editing.status;
    updateContentItem({
      ...editing,
      body: draftBody,
      status: nextStatus,
      history: [
        ...editing.history,
        {
          version: `v1.${editing.history.length}`,
          date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actor: state.currentUser?.name || 'Dr. Priya Sharma',
          action: resubmit ? 'Edited & Resubmitted' : 'Updated Draft',
          note: resubmit ? 'Resubmitted to governance queue' : 'Edited locally by faculty',
        },
      ],
    });
    addToast(
      resubmit ? 'Resubmitted for Approval' : 'Draft Updated',
      editing.title,
      'success'
    );
    setEditing(null);
  };

  const regenerateBody = () => {
    if (!editing) return;
    setDraftBody(
      `${editing.body}\n\n[AI Regenerated Enhancement — ${new Date().toLocaleTimeString()}]\nAdded summary checkpoint, common pitfall alert, and university exam rubric alignment.`
    );
    addToast('Content Regenerated (Demo)', 'Enhanced section appended to editor.', 'info');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Learning Materials & Approval Status"
        subtitle="Track content across Draft, Under Review, Approved, Published, and Rejected governance stages."
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const count = t === 'All' ? state.contentItems.length : state.contentItems.filter((c) => c.status === t).length;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                filter === t
                  ? 'bg-navy-800 text-white border-navy-800'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {t} ({count})
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Material Title</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Format</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Review Note</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{item.title}</td>
                  <td className="px-4 py-3 font-mono font-bold text-blue-600">{item.subjectCode}</td>
                  <td className="px-4 py-3">{item.contentType}</td>
                  <td className="px-4 py-3">{item.generatedDate}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3 text-slate-500 max-w-xs truncate">{item.reviewComment || '—'}</td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    {(item.status === 'Draft' || item.status === 'Rejected') && (
                      <button type="button" onClick={() => openEdit(item)} className="text-blue-600 font-semibold hover:underline">
                        <Edit3 className="inline h-3.5 w-3.5 mr-0.5" /> Edit / Regenerate
                      </button>
                    )}
                    {item.status === 'Draft' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateContentStatus(item.id, 'Under Review', 'Submitted by professor');
                          addToast('Submitted for Review', item.title, 'success');
                        }}
                        className="text-emerald-600 font-semibold hover:underline"
                      >
                        Submit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={`Edit Draft — ${editing?.title}`} size="lg">
        {editing && (
          <div className="space-y-4 text-xs">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={regenerateBody}
                className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 font-semibold hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5 text-blue-600" /> Regenerate AI Section
              </button>
            </div>
            <textarea
              rows={10}
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              className="w-full rounded-xl border p-3 font-mono text-xs dark:bg-slate-800 dark:border-slate-700"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => saveDraftEdit(false)} className="rounded-xl border px-4 py-2 font-semibold">
                Save Draft
              </button>
              <button
                type="button"
                onClick={() => saveDraftEdit(true)}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white"
              >
                <Send className="h-3.5 w-3.5" /> Resubmit for Approval
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export const QuestionBankPage: React.FC = () => {
  const { state, addQuestion } = useApp();
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    subjectCode: 'BCA202',
    unit: 'Unit 2: Arrays and Linked Lists',
    type: 'MCQ' as 'MCQ' | 'Descriptive',
    difficulty: 'Medium' as 'Easy' | 'Medium' | 'Hard',
    bloomLevel: 'Apply' as QuestionItem['bloomLevel'],
    marks: 2,
    question: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctIdx: 0,
    explanation: '',
  });

  const handleGenerateMockQuestion = (kind: 'MCQ' | 'Descriptive') => {
    const sub = state.subjects.find((s) => s.code === form.subjectCode) || state.subjects[1];
    const q: QuestionItem =
      kind === 'MCQ'
        ? {
            id: generateId('q'),
            subjectCode: sub.code,
            subjectName: sub.name,
            unit: form.unit,
            type: 'MCQ',
            difficulty: form.difficulty,
            bloomLevel: form.bloomLevel,
            marks: 2,
            question: `[AI Mock ${sub.code}] Which traversal strategy visits all siblings at depth d before depth d+1?`,
            options: ['Depth-First Search', 'Breadth-First Search', 'Postorder Traversal', 'Topological Sort'],
            correctOptionIndex: 1,
            explanation: 'Breadth-First Search explores nodes level-by-level using a FIFO queue.',
            createdBy: state.currentUser?.name || 'Dr. Priya Sharma',
          }
        : {
            id: generateId('q'),
            subjectCode: sub.code,
            subjectName: sub.name,
            unit: form.unit,
            type: 'Descriptive',
            difficulty: 'Hard',
            bloomLevel: 'Analyze',
            marks: 10,
            question: `[AI Mock ${sub.code}] Explain how AVL rotations maintain O(log n) search time with a concrete insertion trace.`,
            explanation: 'Rubric: Balance factor definition (2m), LL/RR/LR/RL rotation diagrams (5m), complexity proof (3m).',
            createdBy: state.currentUser?.name || 'Dr. Priya Sharma',
          };
    addQuestion(q);
    addToast(`AI Generated ${kind} Added`, `Tagged Bloom Level: ${q.bloomLevel}`, 'success');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const sub = state.subjects.find((s) => s.code === form.subjectCode) || state.subjects[0];
    addQuestion({
      id: generateId('q'),
      subjectCode: sub.code,
      subjectName: sub.name,
      unit: form.unit,
      type: form.type,
      difficulty: form.difficulty,
      bloomLevel: form.bloomLevel,
      marks: form.marks,
      question: form.question,
      options: form.type === 'MCQ' ? [form.optA, form.optB, form.optC, form.optD] : undefined,
      correctOptionIndex: form.type === 'MCQ' ? form.correctIdx : undefined,
      explanation: form.explanation,
      createdBy: state.currentUser?.name || 'Dr. Priya Sharma',
    });
    addToast('Question Created', `Added to ${sub.code} Question Bank.`, 'success');
    setModalOpen(false);
  };

  const filtered = state.questionBank.filter(
    (q) =>
      q.question.toLowerCase().includes(search.toLowerCase()) ||
      q.subjectCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Bloom-Aligned Question Bank"
        subtitle="Create MCQs and descriptive items with marks, difficulty, and Bloom's Taxonomy tags."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleGenerateMockQuestion('MCQ')}
              className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300"
            >
              <Sparkles className="h-3.5 w-3.5" /> Generate MCQ (Demo)
            </button>
            <button
              type="button"
              onClick={() => handleGenerateMockQuestion('Descriptive')}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 dark:bg-indigo-950/50 px-3.5 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300"
            >
              <Sparkles className="h-3.5 w-3.5" /> Generate Descriptive (Demo)
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Create Question
            </button>
          </div>
        }
      />

      <Card className="p-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search questions or subject code..." className="max-w-md" />
      </Card>

      <div className="space-y-3">
        {filtered.map((q) => (
          <Card key={q.id} className="p-4 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-blue-600">{q.subjectCode}</span>
                <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-semibold">{q.type}</span>
                <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 font-semibold text-indigo-700 dark:text-indigo-300">
                  Bloom: {q.bloomLevel}
                </span>
                <span className="rounded-md bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                  {q.difficulty} · {q.marks} Marks
                </span>
              </div>
              <span className="text-[11px] text-slate-400">{q.unit}</span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.question}</p>
            {q.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                {q.options.map((opt, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg border px-3 py-1.5 ${
                      idx === q.correctOptionIndex
                        ? 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold text-emerald-800 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}. {opt}
                  </div>
                ))}
              </div>
            )}
            <p className="text-[11px] text-slate-500"><strong>Explanation / Rubric:</strong> {q.explanation}</p>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Question Bank Item" size="lg">
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold mb-1">Subject</label>
              <select
                value={form.subjectCode}
                onChange={(e) => setForm({ ...form, subjectCode: e.target.value })}
                className="w-full rounded-xl border px-2.5 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.code}>{s.code}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as 'MCQ' | 'Descriptive' })}
                className="w-full rounded-xl border px-2.5 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>MCQ</option>
                <option>Descriptive</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Difficulty</label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value as 'Easy' | 'Medium' | 'Hard' })}
                className="w-full rounded-xl border px-2.5 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Bloom's Level</label>
              <select
                value={form.bloomLevel}
                onChange={(e) => setForm({ ...form, bloomLevel: e.target.value as QuestionItem['bloomLevel'] })}
                className="w-full rounded-xl border px-2.5 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Remember</option>
                <option>Understand</option>
                <option>Apply</option>
                <option>Analyze</option>
                <option>Evaluate</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Question Prompt *</label>
            <textarea
              rows={2}
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              className="w-full rounded-xl border p-2.5 dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          {form.type === 'MCQ' && (
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Option A" value={form.optA} onChange={(e) => setForm({ ...form, optA: e.target.value })} className="rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700" required />
              <input placeholder="Option B" value={form.optB} onChange={(e) => setForm({ ...form, optB: e.target.value })} className="rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700" required />
              <input placeholder="Option C" value={form.optC} onChange={(e) => setForm({ ...form, optC: e.target.value })} className="rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700" required />
              <input placeholder="Option D" value={form.optD} onChange={(e) => setForm({ ...form, optD: e.target.value })} className="rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700" required />
            </div>
          )}
          <div>
            <label className="block font-semibold mb-1">Explanation / Grading Rubric</label>
            <input
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">
              Save Question
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const FacultyAssessmentsPage: React.FC = () => {
  const { state, addAssessment } = useApp();
  const { addToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [previewAssessment, setPreviewAssessment] = useState<Assessment | null>(null);

  const [title, setTitle] = useState('');
  const [subjectCode, setSubjectCode] = useState('BCA202');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [dueDate, setDueDate] = useState('2026-12-15');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const sub = state.subjects.find((s) => s.code === subjectCode) || state.subjects[1];
    const matchingQs = state.questionBank.filter((q) => q.subjectCode === sub.code && q.type === 'MCQ');
    const qIds = matchingQs.length > 0 ? matchingQs.map((q) => q.id) : [state.questionBank[0].id];
    const totalMarks = state.questionBank
      .filter((q) => qIds.includes(q.id))
      .reduce((acc, q) => acc + q.marks, 0);

    addAssessment({
      id: generateId('asmt'),
      title,
      subjectCode: sub.code,
      subjectName: sub.name,
      programmeCode: sub.programmeCode,
      semester: sub.semester,
      professorName: state.currentUser?.name || 'Dr. Priya Sharma',
      durationMinutes,
      totalMarks,
      dueDate,
      status: 'Published',
      questionIds: qIds,
    });
    addToast('Assessment Published', `${title} is now live for ${sub.programmeCode} students.`, 'success');
    setModalOpen(false);
    setTitle('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Assessment Management"
        subtitle="Create, preview, and publish timed online assessments linked to your Question Bank."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Create Assessment
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.assessments.map((a) => (
          <Card key={a.id} className="p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-600">{a.subjectCode} · {a.programmeCode}</span>
                <StatusBadge status={a.status} />
              </div>
              <h3 className="mt-2 text-base font-bold">{a.title}</h3>
              <p className="mt-1 text-xs text-slate-500">
                {a.questionIds.length} Questions · {a.totalMarks} Marks · {a.durationMinutes} mins · Due {a.dueDate}
              </p>
            </div>
            <div className="flex justify-end border-t border-slate-100 dark:border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setPreviewAssessment(a)}
                className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" /> Preview Assessment
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create & Publish Assessment">
        <form onSubmit={handlePublish} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Assessment Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Unit 3 Stacks & Queues Mastery Test"
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1">Subject</label>
              <select
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.code}>{s.code}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Duration (mins)</label>
              <input
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">
              Publish Assessment
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!previewAssessment} onClose={() => setPreviewAssessment(null)} title={previewAssessment?.title || ''}>
        {previewAssessment && (
          <div className="space-y-3 text-xs">
            <p className="text-slate-500">
              Subject: <strong>{previewAssessment.subjectCode}</strong> · Total Marks: <strong>{previewAssessment.totalMarks}</strong>
            </p>
            {state.questionBank
              .filter((q) => previewAssessment.questionIds.includes(q.id))
              .map((q, idx) => (
                <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <p className="font-semibold">Q{idx + 1}. {q.question}</p>
                </div>
              ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export const FacultyAssignmentsPage: React.FC = () => {
  const { state, addAssignment } = useApp();
  const { addToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subjectCode, setSubjectCode] = useState('BCA202');
  const [dueDate, setDueDate] = useState('2026-12-18');
  const [instructions, setInstructions] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const sub = state.subjects.find((s) => s.code === subjectCode) || state.subjects[1];
    const item: Assignment = {
      id: generateId('asgn'),
      title,
      subjectCode: sub.code,
      subjectName: sub.name,
      programmeCode: sub.programmeCode,
      professorName: state.currentUser?.name || 'Dr. Priya Sharma',
      dueDate,
      maxMarks: 20,
      instructions,
      submissionStatus: 'Pending',
    };
    addAssignment(item);
    addToast('Assignment Published', title, 'success');
    setModalOpen(false);
    setTitle('');
    setInstructions('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Assignment Management"
        subtitle="Publish lab worksheets, project deliverables, and review student submission statuses."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> New Assignment
          </button>
        }
      />

      <div className="space-y-3">
        {state.assignments.map((asgn) => (
          <Card key={asgn.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-blue-600">{asgn.subjectCode}</span>
                <StatusBadge status={asgn.submissionStatus} />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{asgn.title}</h3>
              <p className="text-slate-500">{asgn.instructions}</p>
              {asgn.submittedFile && (
                <p className="text-emerald-600 font-semibold">Latest Submission: {asgn.submittedFile}</p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="font-semibold">Due: {asgn.dueDate}</p>
              <p className="text-slate-500">Max Marks: {asgn.maxMarks}</p>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Course Assignment">
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Assignment Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Subject</label>
              <select
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.code}>{s.code}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Instructions *</label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full rounded-xl border p-2.5 dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">
              Publish Assignment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const StudentProgressFacultyPage: React.FC = () => {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<StudentProgressRecord | null>(null);

  const filtered = state.studentProgress.filter(
    (p) =>
      p.studentName.toLowerCase().includes(search.toLowerCase()) ||
      p.studentId.toLowerCase().includes(search.toLowerCase()) ||
      p.subjectCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Student Progress & Mastery Tracking"
        subtitle="Inspect per-student lesson completion, assessment scores, and AI-identified weak topics."
      />

      <Card className="p-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search student name, ID, or subject..." className="max-w-md" />
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Student ID</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Lesson Completion</th>
                <th className="px-4 py-3">Assessment Score</th>
                <th className="px-4 py-3">Weak Topics</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((rec, idx) => {
                const pct = Math.min(100, Math.round((rec.completedTopicIds.length / Math.max(1, rec.totalTopics)) * 100));
                return (
                  <tr key={`${rec.studentId}-${rec.subjectCode}-${idx}`}>
                    <td className="px-4 py-3 font-mono font-bold text-navy-800 dark:text-blue-300">{rec.studentId}</td>
                    <td className="px-4 py-3 font-semibold">{rec.studentName}</td>
                    <td className="px-4 py-3">{rec.subjectCode} — {rec.subjectName}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-blue-600" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="font-semibold">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold">{rec.assessmentScore}%</td>
                    <td className="px-4 py-3 text-amber-700 dark:text-amber-300">
                      {rec.weakTopics.length > 0 ? rec.weakTopics.join(', ') : 'On Track'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDetail(rec)}
                        className="text-blue-600 font-semibold hover:underline"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`${detail?.studentName} (${detail?.studentId})`} subtitle={`${detail?.subjectCode} — ${detail?.subjectName}`}>
        {detail && (
          <div className="space-y-3 text-xs">
            <p><strong>Programme:</strong> {detail.programmeCode}</p>
            <p><strong>Completed Topics:</strong> {detail.completedTopicIds.length} / {detail.totalTopics}</p>
            <p><strong>Assessment Average:</strong> {detail.assessmentScore}%</p>
            <p><strong>Last Accessed Topic:</strong> {detail.lastAccessedTopic}</p>
            <p><strong>Flagged Weak Topics:</strong> {detail.weakTopics.join(', ') || 'None'}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export const FacultyAnalyticsAndExtrasPage: React.FC<{
  mode: 'analytics' | 'notifications' | 'profile';
}> = ({ mode }) => {
  const { state, markNotificationRead, markAllNotificationsRead } = useApp();
  const user = state.currentUser!;

  if (mode === 'analytics') {
    return (
      <div className="space-y-5">
        <PageHeader title="Faculty Learning Analytics" subtitle="Cohort performance and topic-level difficulty insights across your courses." />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Avg Cohort Score" value="78.5%" icon={ClipboardCheck} tone="emerald" />
          <StatCard label="Materials Published" value={state.contentItems.filter((c) => c.status === 'Published').length} icon={FileText} tone="blue" />
          <StatCard label="Active Students" value="320" icon={BookOpen} tone="navy" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5">
            <h3 className="text-sm font-bold mb-3">Unit-wise Class Score (BCA202)</h3>
            <VerticalBarChart
              data={[
                { label: 'Unit 1', value: 84 },
                { label: 'Unit 2', value: 56 },
                { label: 'Unit 3', value: 78 },
                { label: 'Unit 4', value: 69 },
                { label: 'Unit 5', value: 74 },
              ]}
            />
          </Card>
          <Card className="p-5">
            <h3 className="text-sm font-bold mb-3">Content Engagement Rate</h3>
            <HorizontalBarList
              items={[
                { label: 'Detailed Study Notes', value: 92, suffix: '%', color: '#2563eb' },
                { label: 'Video Lesson Scripts', value: 84, suffix: '%', color: '#10b981' },
                { label: 'Practice MCQs', value: 79, suffix: '%', color: '#6366f1' },
                { label: 'Flashcards', value: 71, suffix: '%', color: '#0ea5e9' },
              ]}
              max={100}
            />
          </Card>
        </div>
      </div>
    );
  }

  if (mode === 'notifications') {
    const myNotifs = state.notifications.filter((n) => n.role === 'professor' || n.role === 'all');
    return (
      <div className="space-y-5">
        <PageHeader
          title="Faculty Notifications"
          subtitle="Governance review alerts, student mastery flags, and assessment updates."
          actions={
            <button type="button" onClick={markAllNotificationsRead} className="rounded-xl border px-3.5 py-2 text-xs font-semibold">
              Mark All Read
            </button>
          }
        />
        <Card className="divide-y divide-slate-100 dark:divide-slate-800">
          {myNotifs.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`p-4 cursor-pointer flex items-start justify-between gap-3 text-xs ${
                !n.read ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell className="h-4 w-4 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                </div>
              </div>
              <span className="text-slate-400 shrink-0">{n.time}</span>
            </div>
          ))}
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader title="My Faculty Profile" subtitle="Academic credentials, department assignment, and personalization summary." />
      <Card className="p-6 max-w-2xl space-y-4 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
            {user.avatarInitials}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{user.name}</h3>
            <p className="text-slate-500">{user.title} · {user.department}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4">
          <div><span className="text-slate-400">Staff ID</span><p className="font-mono font-bold mt-0.5">{user.staffOrStudentId}</p></div>
          <div><span className="text-slate-400">Email</span><p className="font-semibold mt-0.5">{user.email}</p></div>
          <div><span className="text-slate-400">Institution</span><p className="font-semibold mt-0.5">ABC University</p></div>
          <div><span className="text-slate-400">Role</span><p className="font-semibold mt-0.5 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Professor / Faculty</p></div>
        </div>
      </Card>
    </div>
  );
};
