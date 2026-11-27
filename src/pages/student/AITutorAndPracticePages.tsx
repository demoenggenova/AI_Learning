import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clock,
  FileUp,
  HelpCircle,
  Play,
  Send,
  Sparkles,
  Timer,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { Assessment, Assignment } from '../../types';
import { Card, PageHeader, StatusBadge } from '../../components/common/UI';
import { Modal } from '../../components/modals/CommonModals';

export const StudentAITutorPage: React.FC = () => {
  const { state } = useApp();
  const [subjectCode, setSubjectCode] = useState('BCA202');
  const course = state.courses.find((c) => c.subjectCode === subjectCode) || state.courses[0];
  const allTopics = course.units.flatMap((u) => u.chapters.flatMap((c) => c.topics));
  const [topicTitle, setTopicTitle] = useState(allTopics[5]?.title || allTopics[0]?.title || 'Singly Linked Lists');
  const [input, setInput] = useState('');

  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; time: string }[]>([
    {
      role: 'assistant',
      text: `Hello ${state.currentUser?.name || 'Arun Kumar'}! I am the EduNova Demo AI Tutor. Ask any conceptual question about ${subjectCode} (${topicTitle}) or pick one of the suggested prompts.`,
      time: 'Now',
    },
  ]);

  const sendPrompt = (q: string) => {
    if (!q.trim()) return;
    const topicObj = allTopics.find((t) => t.title === topicTitle) || allTopics[0];
    const lower = q.toLowerCase();
    let answer = '';
    if (lower.includes('simply')) {
      answer = `[Demo AI Tutor · Simple Explanation]\n${topicObj?.summary || ''} Think of ${topicTitle} as organizing elements so common operations stay predictable and fast.`;
    } else if (lower.includes('example')) {
      answer = `[Demo AI Tutor · Practical Example]\n${topicObj?.examples.join('\n') || `Example trace for ${topicTitle}`}`;
    } else if (lower.includes('summarize')) {
      answer = `[Demo AI Tutor · Lesson Summary]\n• Objectives: ${topicObj?.objectives.join('; ')}\n• Core Notes: ${topicObj?.studyNotes}`;
    } else if (lower.includes('practice')) {
      answer = `[Demo AI Tutor · Quick Self-Check]\n1) What is the time complexity of the primary operation in ${topicTitle}?\n2) Name one edge case to guard against.`;
    } else {
      answer = `[Demo AI Tutor · Step-by-Step Breakdown]\nStep 1: Define ${topicTitle} — ${topicObj?.definitions[0]?.definition || topicObj?.summary}\nStep 2: Understand mechanics — ${topicObj?.studyNotes}\nStep 3: Apply to ${topicObj?.examples[0] || 'a standard lab problem'}.`;
    }

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q, time: now },
      { role: 'assistant', text: answer, time: now },
    ]);
    setInput('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Tutor (Frontend Demo Mode)"
        subtitle="Context-aware study assistant grounded strictly in your university’s published course notes."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 p-5 space-y-4 text-xs">
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 text-amber-800 dark:text-amber-200">
            <strong>Demo AI Tutor Notice:</strong> Responses use predefined academic explanations locally without connecting to an external LLM API.
          </div>

          <div>
            <label className="block font-semibold mb-1">Subject Context</label>
            <select
              value={subjectCode}
              onChange={(e) => {
                const code = e.target.value;
                setSubjectCode(code);
                const c = state.courses.find((cr) => cr.subjectCode === code);
                const firstT = c?.units[0]?.chapters[0]?.topics[0]?.title || 'Core Concept';
                setTopicTitle(firstT);
              }}
              className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
            >
              {state.courses
                .filter((c) => c.programmeCode === 'BCA' || c.sharedAccessProgrammes.includes('BCA'))
                .map((c) => (
                  <option key={c.id} value={c.subjectCode}>{c.subjectCode} — {c.subjectName}</option>
                ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Current Topic</label>
            <select
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
            >
              {allTopics.map((t) => (
                <option key={t.id} value={t.title}>{t.title}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="font-bold mb-2">Suggested Prompts</p>
            <div className="space-y-1.5">
              {[
                'Explain this topic simply',
                'Give a practical example',
                'Summarize this lesson',
                'Generate practice questions',
                'Explain step by step',
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendPrompt(prompt)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-3 py-2 text-left font-medium hover:border-blue-400 hover:text-blue-600 transition-colors"
                >
                  <Sparkles className="inline h-3.5 w-3.5 mr-1.5 text-blue-600" />
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-8 p-5 flex flex-col justify-between gap-4 min-h-[520px]">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-navy-900 p-2 text-blue-300">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">EduNova AI Tutor</p>
                <p className="text-[11px] text-slate-500">Context: {subjectCode} → {topicTitle}</p>
              </div>
            </div>
            <StatusBadge status="Demo Mode" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 max-h-[380px] pr-1 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-2xl p-3.5 whitespace-pre-wrap leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-12 bg-blue-600 text-white'
                    : 'mr-12 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                <p>{m.text}</p>
                <p className={`mt-1 text-[10px] ${m.role === 'user' ? 'text-blue-200' : 'text-slate-400'}`}>{m.time}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about ${topicTitle}...`}
              className="flex-1 rounded-xl border px-4 py-2.5 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-navy-900"
            >
              Send <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export const PracticeQuestionsPage: React.FC = () => {
  const { state } = useApp();
  const mcqs = state.questionBank.filter((q) => q.type === 'MCQ');
  const [idx, setIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [submittedMap, setSubmittedMap] = useState<Record<string, number>>({});

  const current = mcqs[idx];
  const submittedChoice = current ? submittedMap[current.id] : undefined;
  const totalCorrect = mcqs.filter((q) => submittedMap[q.id] === q.correctOptionIndex).length;
  const attemptedCount = Object.keys(submittedMap).length;

  const submitAnswer = () => {
    if (!current || selectedOpt === null) return;
    setSubmittedMap((prev) => ({ ...prev, [current.id]: selectedOpt }));
  };

  const goTo = (nextIdx: number) => {
    setIdx(nextIdx);
    const nextQ = mcqs[nextIdx];
    setSelectedOpt(nextQ && submittedMap[nextQ.id] !== undefined ? submittedMap[nextQ.id] : null);
  };

  if (!current) return null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Topic-Wise Practice Questions"
        subtitle="Self-paced MCQ practice with immediate feedback, explanations, and running mastery score."
        actions={
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold">
            Score: {totalCorrect} / {attemptedCount || mcqs.length} ({attemptedCount > 0 ? Math.round((totalCorrect / attemptedCount) * 100) : 0}%)
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-8 p-6 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-bold text-blue-600">
              Question {idx + 1} of {mcqs.length} · {current.subjectCode}
            </span>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-semibold">
              {current.unit} · {current.difficulty}
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-white">{current.question}</h3>

          <div className="space-y-2.5 text-xs">
            {(current.options || []).map((opt, optIdx) => {
              const isSelected = selectedOpt === optIdx;
              const isAnswered = submittedChoice !== undefined;
              const isCorrect = optIdx === current.correctOptionIndex;
              let style = 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50';
              if (isAnswered) {
                if (isCorrect) style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 font-semibold';
                else if (submittedChoice === optIdx) style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
              } else if (isSelected) {
                style = 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 font-semibold';
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => setSelectedOpt(optIdx)}
                  className={`w-full flex items-center justify-between rounded-xl border p-3.5 text-left transition-colors ${style}`}
                >
                  <span>
                    <strong>{String.fromCharCode(65 + optIdx)}.</strong> {opt}
                  </span>
                  {isAnswered && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                  {isAnswered && !isCorrect && submittedChoice === optIdx && <XCircle className="h-4 w-4 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {submittedChoice !== undefined && (
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-3.5 text-xs">
              <p className="font-bold text-blue-900 dark:text-blue-200">Explanation</p>
              <p className="mt-1 text-blue-800 dark:text-blue-300">{current.explanation}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            <button
              type="button"
              disabled={idx <= 0}
              onClick={() => goTo(idx - 1)}
              className="rounded-xl border px-4 py-2 font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            {submittedChoice === undefined ? (
              <button
                type="button"
                disabled={selectedOpt === null}
                onClick={submitAnswer}
                className="rounded-xl bg-blue-600 px-5 py-2 font-semibold text-white disabled:opacity-40 hover:bg-blue-700"
              >
                Submit Answer
              </button>
            ) : (
              <button
                type="button"
                disabled={idx >= mcqs.length - 1}
                onClick={() => goTo(idx + 1)}
                className="rounded-xl bg-navy-800 px-5 py-2 font-semibold text-white disabled:opacity-40"
              >
                Next Question →
              </button>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 space-y-3 text-xs">
          <h4 className="font-bold flex items-center gap-1.5">
            <HelpCircle className="h-4 w-4 text-blue-600" /> Question Navigator
          </h4>
          <div className="grid grid-cols-4 gap-2">
            {mcqs.map((q, qIdx) => {
              const ans = submittedMap[q.id];
              const right = ans !== undefined && ans === q.correctOptionIndex;
              const wrong = ans !== undefined && ans !== q.correctOptionIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goTo(qIdx)}
                  className={`rounded-xl py-2 font-bold border ${
                    qIdx === idx
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : right
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : wrong
                      ? 'border-rose-300 bg-rose-50 text-rose-700'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {qIdx + 1}
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
};

export const StudentAssessmentsPage: React.FC = () => {
  const { state, completeAssessmentAttempt } = useApp();
  const { addToast } = useToast();

  const [activeAssessment, setActiveAssessment] = useState<Assessment | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!activeAssessment || secondsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [activeAssessment, secondsLeft]);

  const startAssessment = (a: Assessment) => {
    setActiveAssessment(a);
    setAnswers({});
    setSecondsLeft(a.durationMinutes * 60);
  };

  const finishAssessment = () => {
    if (!activeAssessment) return;
    const qs = state.questionBank.filter((q) => activeAssessment.questionIds.includes(q.id));
    const correct = qs.filter((q) => answers[q.id] === q.correctOptionIndex).length;
    const pct = Math.round((correct / Math.max(1, qs.length)) * 100);
    completeAssessmentAttempt(activeAssessment.id, pct);
    addToast('Assessment Submitted!', `Scored ${pct}% (${correct}/${qs.length} correct). Results updated.`, 'success');
    setActiveAssessment(null);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Assessments & Timed Evaluations"
        subtitle="Attempt available assessments with simulated countdown timer and review completed scores."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.assessments.map((a) => (
          <Card key={a.id} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-600">{a.subjectCode} · {a.programmeCode}</span>
                <StatusBadge status={a.status} />
              </div>
              <h3 className="mt-2 text-base font-bold">{a.title}</h3>
              <p className="mt-1 text-xs text-slate-500">
                Faculty: {a.professorName} · {a.durationMinutes} mins · {a.totalMarks} Marks · Due {a.dueDate}
              </p>
              {a.attemptScore !== undefined && (
                <p className="mt-2 text-xs font-bold text-emerald-600">
                  Recorded Score: {a.attemptScore}% (Attempted {a.attemptedAt})
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => startAssessment(a)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-800 py-2 text-xs font-semibold text-white hover:bg-navy-900"
            >
              <Play className="h-3.5 w-3.5" /> {a.status === 'Completed' ? 'Reattempt Mock Assessment' : 'Start Timed Assessment'}
            </button>
          </Card>
        ))}
      </div>

      <Modal
        open={!!activeAssessment}
        onClose={() => setActiveAssessment(null)}
        title={activeAssessment?.title || ''}
        subtitle={`${activeAssessment?.subjectCode} · Simulated Assessment Timer`}
        size="lg"
      >
        {activeAssessment && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-navy-900 text-white px-4 py-2.5">
              <span className="flex items-center gap-1.5 font-semibold">
                <Timer className="h-4 w-4 text-amber-300" /> Time Remaining: {formatTime(secondsLeft)}
              </span>
              <span>{Object.keys(answers).length} / {activeAssessment.questionIds.length} Answered</span>
            </div>

            <div className="space-y-3">
              {state.questionBank
                .filter((q) => activeAssessment.questionIds.includes(q.id))
                .map((q, idx) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <p className="font-bold text-sm">
                      Q{idx + 1}. {q.question} <span className="text-xs font-normal text-slate-400">({q.marks}m)</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options || []).map((opt, optIdx) => (
                        <label
                          key={optIdx}
                          className={`cursor-pointer rounded-xl border px-3 py-2 flex items-center gap-2 ${
                            answers[q.id] === optIdx
                              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 font-semibold'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={answers[q.id] === optIdx}
                            onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setActiveAssessment(null)} className="rounded-xl border px-4 py-2 font-semibold">
                Exit
              </button>
              <button type="button" onClick={finishAssessment} className="rounded-xl bg-emerald-600 px-5 py-2 font-semibold text-white">
                Submit Assessment
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export const StudentAssignmentsPage: React.FC = () => {
  const { state, submitAssignment } = useApp();
  const { addToast } = useToast();
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [fileName, setFileName] = useState('ArunKumar_Lab_Submission.pdf');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    submitAssignment(selected.id, fileName);
    addToast('Assignment Submitted (Demo)', `${fileName} uploaded locally.`, 'success');
    setSelected(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="My Assignments" subtitle="Submit coursework deliverables and review graded faculty feedback." />
      <div className="space-y-3">
        {state.assignments.map((asgn) => (
          <Card key={asgn.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-blue-600">{asgn.subjectCode}</span>
                <StatusBadge status={asgn.submissionStatus} />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{asgn.title}</h3>
              <p className="text-slate-500">{asgn.instructions}</p>
              {asgn.grade !== undefined && (
                <p className="text-emerald-600 font-semibold">
                  Grade: {asgn.grade} / {asgn.maxMarks} — {asgn.feedback}
                </p>
              )}
              {asgn.submittedFile && (
                <p className="text-blue-600">Submitted file: {asgn.submittedFile}</p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <span className="text-slate-500 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> Due {asgn.dueDate}
              </span>
              {asgn.submissionStatus === 'Pending' && (
                <button
                  type="button"
                  onClick={() => {
                    setSelected(asgn);
                    setFileName(`ArunKumar_${asgn.subjectCode}_Assignment.pdf`);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-navy-800 px-3.5 py-2 font-semibold text-white"
                >
                  <FileUp className="h-3.5 w-3.5" /> Submit Work
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Submit: ${selected?.title}`} size="sm">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Select Submission File (Demo)</label>
            <input
              type="file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setFileName(f.name);
              }}
              className="w-full text-xs"
            />
            <input
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="mt-2 w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSelected(null)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">
              Submit Assignment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
