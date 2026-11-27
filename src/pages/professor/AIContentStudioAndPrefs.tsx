import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  RefreshCw,
  Save,
  Send,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { ContentType, ProfessorPreferences } from '../../types';
import { generateId } from '../../utils/helpers';
import { Card, PageHeader, StatusBadge } from '../../components/common/UI';

const CONTENT_TYPES: ContentType[] = [
  'Detailed Study Notes',
  'Short Notes',
  'PowerPoint Presentation',
  'PDF Material',
  'Mind Map',
  'Topic Summary',
  'MCQ Questions',
  'Descriptive Questions',
  'Flashcards',
  'Practical Exercises',
  'Case Studies',
  'Audio Lesson',
  'Video Lesson Script',
];

function synthesizeMockContent(params: {
  subjectCode: string;
  subjectName: string;
  unit: string;
  topic: string;
  contentType: ContentType;
  difficulty: string;
  teachingStyle: string;
  numQuestions: number;
  books: string[];
}): string {
  const refLine = params.books.length > 0 ? params.books.join('; ') : 'University Prescribed Textbook';
  const styleNote =
    params.teachingStyle.includes('Practical')
      ? 'Pedagogical Tone: Code-first walkthroughs, dry-run memory tables, and lab exercises.'
      : 'Pedagogical Tone: Formal definitions, mathematical proofs, and conceptual rigor.';

  switch (params.contentType) {
    case 'PowerPoint Presentation':
      return `[DEMO AI SLIDE DECK — ${params.subjectCode}: ${params.topic}]\n${styleNote}\n\nSlide 1: Title & Learning Outcomes\n• ${params.unit} — ${params.topic}\n• Difficulty: ${params.difficulty}\n\nSlide 2: Core Concept Breakdown\n• Fundamental principles & memory invariants\n• Visual flow & complexity guarantees\n\nSlide 3: Worked University Example\n• Step-by-step trace aligned to ${params.subjectCode}\n\nSlide 4: Key Pitfalls & Exam Tips\n• Citation: ${refLine}`;
    case 'MCQ Questions':
      return `[DEMO AI QUESTION SET — ${params.numQuestions} MCQs for ${params.topic}]\n${styleNote}\n\nQ1. Which property best characterizes ${params.topic}?\nA) Constant O(1) initialization\nB) Deterministic structural invariant\nC) Unbounded quadratic scaling\nD) Non-deterministic traversal\nAnswer: B | Explanation: Grounded in ${refLine}.\n\nQ2. In ${params.subjectCode}, when applying ${params.topic} to real datasets, what is the primary trade-off?\nA) Memory overhead vs access latency\nB) Compilation speed vs syntax\nAnswer: A`;
    case 'Flashcards':
      return `[DEMO FLASHCARD DECK — ${params.topic}]\n\nCard 1 Front: Define ${params.topic} in one sentence.\nCard 1 Back: Core mechanism in ${params.subjectName} optimizing structural operations.\n\nCard 2 Front: Primary edge case to test in ${params.topic}?\nCard 2 Back: Empty state / boundary pointer null-check.`;
    case 'Mind Map':
      return `[DEMO MIND MAP OUTLINE — ${params.topic}]\n\nCentral Node: ${params.topic} (${params.subjectCode})\n ├── Foundations & Definitions\n ├── Core Operations & Complexity\n ├── Real-World Applications\n └── Textbook Reference: ${refLine}`;
    case 'Video Lesson Script':
      return `[DEMO VIDEO LECTURE SCRIPT — ${params.topic}]\n[00:00 - 01:30] Hook & Motivation: Why ${params.topic} matters in ${params.subjectName}.\n[01:30 - 06:00] Whiteboard Walkthrough (${params.teachingStyle}).\n[06:00 - 09:00] Live Example & Recap.\nReference: ${refLine}`;
    default:
      return `[DEMO AI-GENERATED ${params.contentType.toUpperCase()}]\nSubject: ${params.subjectCode} — ${params.subjectName}\nUnit / Topic: ${params.unit} → ${params.topic}\nDifficulty: ${params.difficulty} | ${styleNote}\n\n1. Conceptual Overview\n${params.topic} is a pivotal concept within ${params.unit}. Retaining the common university syllabus outcomes, this material breaks down the core invariants, boundary cases, and practical implementation strategies.\n\n2. Worked Example & Step-by-Step Walkthrough\n• Step A: Initialize state and validate preconditions.\n• Step B: Apply core transformation while preserving asymptotic bounds.\n• Step C: Verify edge cases (empty input, single element, maximum load).\n\n3. Summary & Reference Mapping\nGrounded in: ${refLine}\n(Simulated frontend output — no external AI API called.)`;
  }
}

export const AIContentStudioPage: React.FC = () => {
  const { state, addContentItem, logAgentExecution } = useApp();
  const { addToast } = useToast();

  const profId = state.currentUser?.id || 'prof-1';
  const myPrefs = state.professorPreferences[profId] || state.professorPreferences['prof-1'];

  const [subjectCode, setSubjectCode] = useState('BCA202');
  const currentCourse = state.courses.find((c) => c.subjectCode === subjectCode) || state.courses[0];
  const [unitIdx, setUnitIdx] = useState(1);
  const currentUnit = currentCourse?.units[unitIdx] || currentCourse?.units[0];
  const currentChapter = currentUnit?.chapters[0];
  const [topicTitle, setTopicTitle] = useState(currentChapter?.topics[1]?.title || currentChapter?.topics[0]?.title || 'Singly Linked Lists');

  const [contentType, setContentType] = useState<ContentType>('Detailed Study Notes');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(myPrefs.difficultyLevel);
  const [contentLength, setContentLength] = useState(myPrefs.contentLength);
  const [language, setLanguage] = useState(myPrefs.preferredLanguage);
  const [objectives, setObjectives] = useState('Master core invariants, edge cases, and exam-ready implementation.');
  const [numQuestions, setNumQuestions] = useState(5);
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>(myPrefs.preferredBookIds);
  const [teachingStyle, setTeachingStyle] = useState(myPrefs.teachingStyle);

  const [generatedText, setGeneratedText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const handleGenerate = () => {
    const sub = state.subjects.find((s) => s.code === subjectCode) || state.subjects[0];
    const books = state.referenceBooks.filter((b) => selectedBookIds.includes(b.id)).map((b) => b.title);
    const output = synthesizeMockContent({
      subjectCode: sub.code,
      subjectName: sub.name,
      unit: currentUnit?.title || 'Unit 1',
      topic: topicTitle,
      contentType,
      difficulty,
      teachingStyle,
      numQuestions,
      books,
    });
    setGeneratedText(output);
    setPreviewMode(false);
    logAgentExecution({
      agentName: 'Content Generation Agent',
      task: `Generate ${contentType} for ${sub.code} — ${topicTitle}`,
      initiatedBy: state.currentUser?.name || 'Dr. Priya Sharma',
      startTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      duration: '0.85s (Simulated)',
      status: 'Completed',
      result: `Produced ${contentType} aligned with ${teachingStyle}.`,
    });
    addToast('AI Content Generated (Demo)', `${contentType} created for ${topicTitle}.`, 'success');
  };

  const handleSave = (status: 'Draft' | 'Under Review') => {
    if (!generatedText.trim()) {
      addToast('Generate Content First', 'Click Generate before saving or submitting.', 'warning');
      return;
    }
    const sub = state.subjects.find((s) => s.code === subjectCode) || state.subjects[0];
    addContentItem({
      id: generateId('cnt'),
      title: `${currentUnit?.title.split(':')[0] || 'Unit'}: ${topicTitle} (${contentType})`,
      subjectId: sub.id,
      subjectCode: sub.code,
      subjectName: sub.name,
      programmeCode: sub.programmeCode,
      professorId: profId,
      professorName: state.currentUser?.name || 'Dr. Priya Sharma',
      unit: currentUnit?.title || 'Unit 1',
      chapter: currentChapter?.title || 'Chapter 1',
      topic: topicTitle,
      contentType,
      difficulty,
      language,
      generatedDate: new Date().toISOString().slice(0, 10),
      status,
      body: generatedText,
      history: [
        {
          version: 'v1.0',
          date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actor: state.currentUser?.name || 'Dr. Priya Sharma',
          action: status === 'Draft' ? 'Saved Draft' : 'Submitted for Governance Approval',
          note: `Generated via AI Content Studio (${teachingStyle})`,
        },
      ],
    });
    addToast(
      status === 'Draft' ? 'Draft Saved' : 'Submitted for Approval',
      `Material added to ${status === 'Draft' ? 'My Drafts' : 'Admin Content Governance queue'}.`,
      'success'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Content Studio (Flagship Authoring)"
        subtitle="Generate 13 academic content formats grounded in university syllabi, textbook citations, and your teaching style."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Controls */}
        <Card className="lg:col-span-5 p-5 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Subject</label>
              <select
                value={subjectCode}
                onChange={(e) => {
                  const code = e.target.value;
                  setSubjectCode(code);
                  setUnitIdx(0);
                  const c = state.courses.find((cr) => cr.subjectCode === code);
                  const firstTopic = c?.units[0]?.chapters[0]?.topics[0]?.title || 'Core Topic';
                  setTopicTitle(firstTopic);
                }}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.code}>{s.code} — {s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Unit</label>
              <select
                value={unitIdx}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setUnitIdx(idx);
                  const u = currentCourse?.units[idx];
                  if (u?.chapters[0]?.topics[0]) setTopicTitle(u.chapters[0].topics[0].title);
                }}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                {(currentCourse?.units || []).map((u, idx) => (
                  <option key={u.id} value={idx}>{u.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Chapter</label>
              <input
                value={currentChapter?.title || 'Core Chapter'}
                readOnly
                className="w-full rounded-xl border bg-slate-50 dark:bg-slate-800/60 px-3 py-2 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Topic</label>
              <select
                value={topicTitle}
                onChange={(e) => setTopicTitle(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                {(currentChapter?.topics || []).map((t) => (
                  <option key={t.id} value={t.title}>{t.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Content Generation Type (13 Formats)</label>
            <select
              value={contentType}
              onChange={(e) => setContentType(e.target.value as ContentType)}
              className="w-full rounded-xl border px-3 py-2 font-semibold dark:bg-slate-800 dark:border-slate-700"
            >
              {CONTENT_TYPES.map((ct) => (
                <option key={ct} value={ct}>{ct}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Difficulty Level</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Content Length</label>
              <select
                value={contentLength}
                onChange={(e) => setContentLength(e.target.value as typeof contentLength)}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Short (500–800 words)</option>
                <option>Medium (1,200–1,800 words)</option>
                <option>Extended (2,500+ words)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border px-2.5 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>English</option>
                <option>English (Simple)</option>
                <option>Bilingual Glossary</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Questions</label>
              <input
                type="number"
                min={1}
                max={30}
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full rounded-xl border px-2.5 py-2 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Teaching Style</label>
              <select
                value={teachingStyle}
                onChange={(e) => setTeachingStyle(e.target.value as typeof teachingStyle)}
                className="w-full rounded-xl border px-2 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Practical & Coding-Oriented</option>
                <option>Conceptual & Theoretical</option>
                <option>Case-Study Driven</option>
                <option>Exam & Problem Solving</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Learning Objectives</label>
            <input
              value={objectives}
              onChange={(e) => setObjectives(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Cite Reference Books</label>
            <div className="max-h-28 overflow-y-auto space-y-1 rounded-xl border border-slate-200 dark:border-slate-800 p-2">
              {state.referenceBooks.map((b) => (
                <label key={b.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedBookIds.includes(b.id)}
                    onChange={() =>
                      setSelectedBookIds((prev) =>
                        prev.includes(b.id) ? prev.filter((id) => id !== b.id) : [...prev, b.id]
                      )
                    }
                  />
                  <span className="truncate">{b.title} ({b.subjectCode})</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700"
          >
            <Sparkles className="h-4 w-4" /> Generate Content
          </button>
        </Card>

        {/* Right Output & Governance Actions */}
        <Card className="lg:col-span-7 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold">Studio Output Canvas</h3>
                <p className="text-[11px] text-slate-500">
                  {subjectCode} · {topicTitle} · {contentType}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPreviewMode((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" /> {previewMode ? 'Raw View' : 'Preview'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing((e) => !e)}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5" /> {isEditing ? 'Done Editing' : 'Edit'}
                </button>
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Regenerate
                </button>
              </div>
            </div>

            {!generatedText ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 py-16 px-6 text-center">
                <Sparkles className="h-8 w-8 text-blue-500 mb-3" />
                <p className="text-sm font-bold">Ready to Author AI Academic Content</p>
                <p className="mt-1 text-xs text-slate-500 max-w-md">
                  Select your subject, topic, and any of the 13 academic output formats on the left, then click <strong>Generate Content</strong>.
                </p>
              </div>
            ) : isEditing ? (
              <textarea
                rows={16}
                value={generatedText}
                onChange={(e) => setGeneratedText(e.target.value)}
                className="w-full rounded-xl border p-4 font-mono text-xs leading-relaxed dark:bg-slate-800 dark:border-slate-700"
              />
            ) : (
              <div
                className={`rounded-xl border p-4 text-xs leading-relaxed whitespace-pre-wrap max-h-[430px] overflow-y-auto ${
                  previewMode
                    ? 'border-blue-200 bg-blue-50/30 dark:bg-blue-950/20 dark:border-blue-800'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                }`}
              >
                {generatedText}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
            <span className="text-[11px] text-slate-400">Simulated AI output · Governed workflow</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSave('Draft')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 font-semibold hover:bg-slate-50"
              >
                <Save className="h-3.5 w-3.5" /> Save Draft
              </button>
              <button
                type="button"
                onClick={() => handleSave('Under Review')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
              >
                <Send className="h-3.5 w-3.5" /> Submit for Approval
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export const ProfessorPreferencesPage: React.FC = () => {
  const { state, saveProfessorPreferences } = useApp();
  const { addToast } = useToast();
  const profId = state.currentUser?.id || 'prof-1';
  const [prefs, setPrefs] = useState<ProfessorPreferences>(
    state.professorPreferences[profId] || state.professorPreferences['prof-1']
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveProfessorPreferences(profId, prefs);
    addToast('Teaching Preferences Saved', 'AI Course Builder and Content Studio will apply your pedagogy settings.', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Professor Teaching Personalization"
        subtitle="Customize AI authoring style while strictly preserving the university's shared syllabus and learning outcomes."
      />

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 space-y-4 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Sliders className="h-4 w-4 text-blue-600" /> Personalization Parameters
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Teaching Style</label>
              <select
                value={prefs.teachingStyle}
                onChange={(e) => setPrefs({ ...prefs, teachingStyle: e.target.value as ProfessorPreferences['teachingStyle'] })}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Practical & Coding-Oriented</option>
                <option>Conceptual & Theoretical</option>
                <option>Case-Study Driven</option>
                <option>Exam & Problem Solving</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Explanation Depth</label>
              <select
                value={prefs.explanationDepth}
                onChange={(e) => setPrefs({ ...prefs, explanationDepth: e.target.value as ProfessorPreferences['explanationDepth'] })}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Concise Overview</option>
                <option>Balanced Academic</option>
                <option>Deep Comprehensive</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Content Length</label>
              <select
                value={prefs.contentLength}
                onChange={(e) => setPrefs({ ...prefs, contentLength: e.target.value as ProfessorPreferences['contentLength'] })}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Short (500–800 words)</option>
                <option>Medium (1,200–1,800 words)</option>
                <option>Extended (2,500+ words)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Preferred Language</label>
              <input
                value={prefs.preferredLanguage}
                onChange={(e) => setPrefs({ ...prefs, preferredLanguage: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Difficulty Level</label>
              <select
                value={prefs.difficultyLevel}
                onChange={(e) => setPrefs({ ...prefs, difficultyLevel: e.target.value as ProfessorPreferences['difficultyLevel'] })}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Diagram Preferences</label>
              <select
                value={prefs.diagramPreference}
                onChange={(e) => setPrefs({ ...prefs, diagramPreference: e.target.value as ProfessorPreferences['diagramPreference'] })}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Code & Memory Diagrams</option>
                <option>Flowcharts & Architecture</option>
                <option>UML & Sequence</option>
                <option>Minimal Diagrams</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Presentation Style</label>
              <select
                value={prefs.presentationStyle}
                onChange={(e) => setPrefs({ ...prefs, presentationStyle: e.target.value as ProfessorPreferences['presentationStyle'] })}
                className="w-full rounded-xl border px-3 py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Workshop Lab Deck</option>
                <option>Visual Bullet Deck</option>
                <option>Detailed Lecture Slides</option>
              </select>
            </div>
            <div className="flex items-center pt-4">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prefs.includePracticalExamples}
                  onChange={(e) => setPrefs({ ...prefs, includePracticalExamples: e.target.checked })}
                />
                <span className="font-semibold">Include Practical Examples</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Custom AI Instructions</label>
            <textarea
              rows={3}
              value={prefs.customInstructions}
              onChange={(e) => setPrefs({ ...prefs, customInstructions: e.target.value })}
              className="w-full rounded-xl border p-3 dark:bg-slate-800 dark:border-slate-700"
            />
          </div>

          <div className="flex justify-end">
            <button type="submit" className="rounded-xl bg-navy-800 px-5 py-2.5 font-semibold text-white hover:bg-navy-900">
              Save Teaching Preferences
            </button>
          </div>
        </Card>

        {/* Side-by-Side Comparison: Professor A vs Professor B */}
        <Card className="lg:col-span-5 p-5 space-y-4 text-xs">
          <div>
            <h3 className="text-sm font-bold">Multi-Professor Personalization Demo</h3>
            <p className="text-slate-500 mt-0.5">
              How two faculty generate distinct materials for <strong>BCA202: Singly Linked Lists</strong> while retaining the exact same syllabus & outcomes:
            </p>
          </div>

          <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-indigo-900 dark:text-indigo-200">Professor A (Prof. Rajesh Kumar)</span>
              <StatusBadge status="Approved" />
            </div>
            <p className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">Style: Detailed Theoretical Content</p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              “Formally, a singly linked list L is an inductive tuple (H, σ) where σ: Nodes → Nodes ∪ {'{⊥}'} defines a finite acyclic chain preserving O(1) head cons semantics.”
            </p>
          </div>

          <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-blue-900 dark:text-blue-200">Professor B (Dr. Priya Sharma)</span>
              <StatusBadge status="Published" />
            </div>
            <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-300">Style: Practical & Coding-Oriented</p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              “Think of nodes as train coaches coupled forward: <code>newNode.next = head; head = newNode;</code> — trace memory boxes [0x104] → [0x208] in 2 lines of code!”
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 flex items-start gap-2 text-[11px] text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Both outputs retain identical ABC University Syllabus CO-2 outcomes and CLRS Ch. 10 citations.</span>
          </div>
        </Card>
      </form>
    </div>
  );
};
