import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bot,
  CheckCircle2,
  Edit2,
  Eye,
  FileUp,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { Course, CourseUnit } from '../../types';
import { generateId } from '../../utils/helpers';
import { Card, PageHeader, StatusBadge } from '../../components/common/UI';
import { Modal } from '../../components/modals/CommonModals';

const DEFAULT_GENERATED_UNITS: CourseUnit[] = [
  {
    id: 'gen-u1',
    unitNumber: 1,
    title: 'Unit 1: Introduction to Data Structures',
    chapters: [
      {
        id: 'gen-ch1',
        title: 'Core Foundations & Complexity',
        topics: [
          {
            id: 'gen-t1',
            title: 'Basic Concepts',
            durationMinutes: 25,
            objectives: ['Understand memory representation of structured data.'],
            studyNotes: 'Foundational concepts of data organization and memory efficiency.',
            summary: 'Overview of primitive vs non-primitive structures.',
            examples: ['Array vs Stack memory footprint.'],
            definitions: [{ term: 'Data Structure', definition: 'Systematic organization of data for efficient operations.' }],
            pptSlides: [{ title: 'Basic Concepts', bullets: ['Primitive vs Composite', 'Linear vs Non-linear'] }],
            pdfHighlights: ['Section 1.1 Overview'],
            videoTitle: 'Lecture 1.1: Basic Concepts',
            videoDuration: '12:00',
            status: 'Draft',
          },
          {
            id: 'gen-t2',
            title: 'Types of Data Structures',
            durationMinutes: 20,
            objectives: ['Differentiate static vs dynamic structures.'],
            studyNotes: 'Comparison of static contiguous blocks vs heap-linked nodes.',
            summary: 'Static vs dynamic allocation patterns.',
            examples: ['Fixed array vs dynamic linked list.'],
            definitions: [{ term: 'Dynamic Structure', definition: 'Heap-allocated runtime scalable structure.' }],
            pptSlides: [{ title: 'Taxonomy', bullets: ['Static vs Dynamic'] }],
            pdfHighlights: ['Section 1.2 Taxonomy'],
            videoTitle: 'Lecture 1.2: Types of Data Structures',
            videoDuration: '11:00',
            status: 'Draft',
          },
          {
            id: 'gen-t3',
            title: 'Abstract Data Types',
            durationMinutes: 30,
            objectives: ['Specify ADT contracts independently of implementation.'],
            studyNotes: 'ADTs define behavior and invariants cleanly.',
            summary: 'Logical contract vs concrete storage.',
            examples: ['List ADT, Stack ADT.'],
            definitions: [{ term: 'ADT', definition: 'Mathematical behavior specification.' }],
            pptSlides: [{ title: 'ADTs', bullets: ['Interface vs Implementation'] }],
            pdfHighlights: ['Section 1.3 ADT Design'],
            videoTitle: 'Lecture 1.3: Abstract Data Types',
            videoDuration: '14:00',
            status: 'Draft',
          },
          {
            id: 'gen-t4',
            title: 'Algorithm Complexity',
            durationMinutes: 35,
            objectives: ['Derive Big-O, Omega, and Theta complexity bounds.'],
            studyNotes: 'Asymptotic growth analysis for scalable algorithms.',
            summary: 'Evaluating time and space growth.',
            examples: ['Binary Search O(log n).'],
            definitions: [{ term: 'Big-O', definition: 'Asymptotic upper bound on growth rate.' }],
            pptSlides: [{ title: 'Complexity', bullets: ['O(1), O(log n), O(n), O(n log n)'] }],
            pdfHighlights: ['Section 1.4 Asymptotics'],
            videoTitle: 'Lecture 1.4: Algorithm Complexity',
            videoDuration: '18:00',
            status: 'Draft',
          },
        ],
      },
    ],
  },
  {
    id: 'gen-u2',
    unitNumber: 2,
    title: 'Unit 2: Arrays and Linked Lists',
    chapters: [
      {
        id: 'gen-ch2',
        title: 'Linear Sequences',
        topics: ['Arrays', 'Singly Linked Lists', 'Doubly Linked Lists', 'Circular Linked Lists'].map((t, idx) => ({
          id: `gen-u2-t${idx}`,
          title: t,
          durationMinutes: 30,
          objectives: [`Master ${t} operations and complexity.`],
          studyNotes: `AI-structured lecture draft for ${t}.`,
          summary: `Core invariants and pointer operations for ${t}.`,
          examples: [`Worked code trace for ${t}.`],
          definitions: [{ term: t, definition: `Linear data structure module: ${t}.` }],
          pptSlides: [{ title: t, bullets: ['Memory layout', 'Time complexity'] }],
          pdfHighlights: [`${t} Notes`],
          videoTitle: `Lecture 2.${idx + 1}: ${t}`,
          videoDuration: '14:30',
          status: 'Draft',
        })),
      },
    ],
  },
  {
    id: 'gen-u3',
    unitNumber: 3,
    title: 'Unit 3: Stacks and Queues',
    chapters: [
      {
        id: 'gen-ch3',
        title: 'LIFO & FIFO Structures',
        topics: ['Stack Operations', 'Queue Operations', 'Circular Queue', 'Applications'].map((t, idx) => ({
          id: `gen-u3-t${idx}`,
          title: t,
          durationMinutes: 25,
          objectives: [`Implement ${t} cleanly.`],
          studyNotes: `Detailed walkthrough of ${t}.`,
          summary: `Key principles of ${t}.`,
          examples: [`Practical demo for ${t}.`],
          definitions: [{ term: t, definition: `Stack/Queue concept: ${t}.` }],
          pptSlides: [{ title: t, bullets: ['Operations', 'Use cases'] }],
          pdfHighlights: [`${t} Guide`],
          videoTitle: `Lecture 3.${idx + 1}: ${t}`,
          videoDuration: '13:10',
          status: 'Draft',
        })),
      },
    ],
  },
  {
    id: 'gen-u4',
    unitNumber: 4,
    title: 'Unit 4: Trees',
    chapters: [
      {
        id: 'gen-ch4',
        title: 'Hierarchical & Balanced Trees',
        topics: ['Binary Trees', 'Binary Search Trees', 'Tree Traversal', 'AVL Trees'].map((t, idx) => ({
          id: `gen-u4-t${idx}`,
          title: t,
          durationMinutes: 30,
          objectives: [`Analyze ${t} height and traversal algorithms.`],
          studyNotes: `Structured module notes for ${t}.`,
          summary: `Summary of ${t}.`,
          examples: [`Rotation & traversal diagram for ${t}.`],
          definitions: [{ term: t, definition: `Hierarchical tree structure: ${t}.` }],
          pptSlides: [{ title: t, bullets: ['Structure', 'Complexity'] }],
          pdfHighlights: [`${t} Reference`],
          videoTitle: `Lecture 4.${idx + 1}: ${t}`,
          videoDuration: '16:20',
          status: 'Draft',
        })),
      },
    ],
  },
  {
    id: 'gen-u5',
    unitNumber: 5,
    title: 'Unit 5: Graphs and Sorting',
    chapters: [
      {
        id: 'gen-ch5',
        title: 'Graphs, Traversals & Sorting',
        topics: ['Graph Representation', 'Graph Traversal', 'Sorting Algorithms', 'Searching Algorithms'].map((t, idx) => ({
          id: `gen-u5-t${idx}`,
          title: t,
          durationMinutes: 30,
          objectives: [`Apply ${t} to large datasets.`],
          studyNotes: `Complete notes on ${t}.`,
          summary: `Key takeaways for ${t}.`,
          examples: [`Benchmark example for ${t}.`],
          definitions: [{ term: t, definition: `Graph/Sorting paradigm: ${t}.` }],
          pptSlides: [{ title: t, bullets: ['Algorithm', 'Complexity'] }],
          pdfHighlights: [`${t} Summary`],
          videoTitle: `Lecture 5.${idx + 1}: ${t}`,
          videoDuration: '15:40',
          status: 'Draft',
        })),
      },
    ],
  },
];

export const AICourseBuilderPage: React.FC = () => {
  const { state, addCourse, addContentItem, logAgentExecution } = useApp();
  const { addToast } = useToast();

  const [step, setStep] = useState<number>(1);
  const [selectedSubjectId, setSelectedSubjectId] = useState(state.subjects[1]?.id || state.subjects[0]?.id || '');
  const selectedSubject = state.subjects.find((s) => s.id === selectedSubjectId) || state.subjects[0];

  const [syllabusSource, setSyllabusSource] = useState<'existing' | 'upload'>('existing');
  const [customSyllabus, setCustomSyllabus] = useState(selectedSubject?.syllabus || '');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>(['book-1', 'book-2']);
  const [learningObjectives, setLearningObjectives] = useState(
    selectedSubject?.learningOutcomes.join('\n') || 'Analyze algorithm complexity.\nImplement linear and tree structures.'
  );
  const [prefProfile, setPrefProfile] = useState<'prof-1' | 'prof-2'>('prof-1');

  const [generating, setGenerating] = useState(false);
  const [agentSteps, setAgentSteps] = useState<
    { name: string; status: 'pending' | 'running' | 'completed'; detail: string }[]
  >([
    { name: 'Syllabus Analysis Agent', status: 'pending', detail: 'Parsing syllabus units & COs' },
    { name: 'Academic Context Agent', status: 'pending', detail: 'Validating programme & semester rules' },
    { name: 'Course Builder Agent', status: 'pending', detail: 'Synthesizing Units, Chapters & Topics' },
    { name: 'Quality Validation Agent', status: 'pending', detail: 'Auditing reference citations & pacing' },
  ]);

  const [units, setUnits] = useState<CourseUnit[]>(DEFAULT_GENERATED_UNITS);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState<'Not Submitted' | 'Under Review'>('Not Submitted');
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [activeUnitIdx, setActiveUnitIdx] = useState(0);
  const [editingUnitIdx, setEditingUnitIdx] = useState<number | null>(null);
  const [editingUnitTitle, setEditingUnitTitle] = useState('');

  const handleSubjectChange = (id: string) => {
    setSelectedSubjectId(id);
    const s = state.subjects.find((sub) => sub.id === id);
    if (s) {
      setCustomSyllabus(s.syllabus);
      setLearningObjectives(s.learningOutcomes.join('\n'));
    }
  };

  const runSimulatedGeneration = () => {
    setStep(4);
    setGenerating(true);
    setApprovalStatus('Not Submitted');

    const stages = [
      'Syllabus Analysis Agent',
      'Academic Context Agent',
      'Course Builder Agent',
      'Quality Validation Agent',
    ];

    setAgentSteps(stages.map((name) => ({ name, status: 'pending', detail: 'Queued...' })));

    stages.forEach((stageName, index) => {
      window.setTimeout(() => {
        setAgentSteps((prev) =>
          prev.map((st, i) =>
            i === index ? { ...st, status: 'running', detail: 'Executing simulated pipeline...' } : st
          )
        );
      }, index * 450);

      window.setTimeout(() => {
        setAgentSteps((prev) =>
          prev.map((st, i) =>
            i === index ? { ...st, status: 'completed', detail: 'Completed cleanly (Demo)' } : st
          )
        );
        logAgentExecution({
          agentName: stageName,
          task: `Course Builder pipeline for ${selectedSubject?.code}`,
          initiatedBy: state.currentUser?.name || 'Dr. Priya Sharma',
          startTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
          duration: '0.45s (Simulated)',
          status: 'Completed',
          result: `${stageName} finished step ${index + 1}/4 for ${selectedSubject?.name}.`,
        });

        if (index === stages.length - 1) {
          setGenerating(false);
          setUnits(JSON.parse(JSON.stringify(DEFAULT_GENERATED_UNITS)));
          setStep(5);
          addToast('Course Generation Completed', `Generated 5-Unit structure for ${selectedSubject?.code}.`, 'success');
        }
      }, index * 450 + 380);
    });
  };

  const moveUnit = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= units.length) return;
    const copy = [...units];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setUnits(copy.map((u, i) => ({ ...u, unitNumber: i + 1 })));
  };

  const deleteUnit = (idx: number) => {
    setUnits((prev) => prev.filter((_, i) => i !== idx).map((u, i) => ({ ...u, unitNumber: i + 1 })));
  };

  const addTopicToUnit = (unitIdx: number) => {
    if (!newTopicTitle.trim()) return;
    setUnits((prev) =>
      prev.map((u, idx) => {
        if (idx !== unitIdx) return u;
        const firstCh = u.chapters[0];
        if (!firstCh) return u;
        return {
          ...u,
          chapters: [
            {
              ...firstCh,
              topics: [
                ...firstCh.topics,
                {
                  id: generateId('top'),
                  title: newTopicTitle.trim(),
                  durationMinutes: 25,
                  objectives: [`Explore ${newTopicTitle.trim()}`],
                  studyNotes: `Faculty-added topic notes for ${newTopicTitle.trim()}.`,
                  summary: `Summary for ${newTopicTitle.trim()}.`,
                  examples: ['Illustrative academic example.'],
                  definitions: [{ term: newTopicTitle.trim(), definition: 'Key syllabus concept.' }],
                  pptSlides: [{ title: newTopicTitle.trim(), bullets: ['Overview', 'Examples'] }],
                  pdfHighlights: ['Faculty Handout'],
                  videoTitle: `Lecture: ${newTopicTitle.trim()}`,
                  videoDuration: '12:00',
                  status: 'Draft',
                },
              ],
            },
            ...u.chapters.slice(1),
          ],
        };
      })
    );
    setNewTopicTitle('');
    addToast('Topic Added', 'New topic inserted into selected unit.', 'success');
  };

  const deleteTopic = (unitIdx: number, topicId: string) => {
    setUnits((prev) =>
      prev.map((u, idx) =>
        idx === unitIdx
          ? {
              ...u,
              chapters: u.chapters.map((ch) => ({
                ...ch,
                topics: ch.topics.filter((t) => t.id !== topicId),
              })),
            }
          : u
      )
    );
  };

  const submitCourseForApproval = () => {
    if (!selectedSubject) return;
    const newCourse: Course = {
      id: `crs-${selectedSubject.code.toLowerCase()}-${Date.now().toString(36).slice(-3)}`,
      subjectId: selectedSubject.id,
      subjectCode: selectedSubject.code,
      subjectName: selectedSubject.name,
      programmeCode: selectedSubject.programmeCode,
      departmentName: selectedSubject.departmentName,
      semester: selectedSubject.semester,
      professorId: state.currentUser?.id || 'prof-1',
      professorName: state.currentUser?.name || 'Dr. Priya Sharma',
      title: `${selectedSubject.name} — AI-Synthesized Course`,
      description: `Generated using ${state.professorPreferences[prefProfile]?.teachingStyle || 'Faculty'} style aligned with ${selectedSubject.code} syllabus.`,
      status: 'Under Review',
      sharedAccessProgrammes: [selectedSubject.programmeCode],
      enrolledCount: 65,
      units,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    addCourse(newCourse);
    addContentItem({
      id: generateId('cnt'),
      title: `${selectedSubject.code} Complete Course Outline (${units.length} Units)`,
      subjectId: selectedSubject.id,
      subjectCode: selectedSubject.code,
      subjectName: selectedSubject.name,
      programmeCode: selectedSubject.programmeCode,
      professorId: state.currentUser?.id || 'prof-1',
      professorName: state.currentUser?.name || 'Dr. Priya Sharma',
      unit: `${units.length} Units Generated`,
      chapter: 'Full Course Package',
      topic: 'Syllabus Blueprint',
      contentType: 'Detailed Study Notes',
      difficulty: 'Intermediate',
      language: 'English',
      generatedDate: new Date().toISOString().slice(0, 10),
      status: 'Under Review',
      body: units.map((u) => `${u.title}: ${u.chapters.flatMap((c) => c.topics.map((t) => t.title)).join(', ')}`).join('\n'),
      history: [
        {
          version: 'v1.0',
          date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          actor: state.currentUser?.name || 'Dr. Priya Sharma',
          action: 'Submitted Course for Governance Review',
          note: 'Generated via AI Course Builder (Demo)',
        },
      ],
    });
    setApprovalStatus('Under Review');
    addToast(
      'Course Submitted for Approval',
      `${selectedSubject.code} sent to Admin Content Governance queue.`,
      'success'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Course Builder (Interactive Workflow)"
        subtitle="End-to-end 5-stage curriculum synthesis with simulated multi-agent execution, inline editing, and governance submission."
      />

      {/* Stepper */}
      <Card className="p-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
          {[
            { num: 1, label: '1. Subject & Code' },
            { num: 2, label: '2. Syllabus & Books' },
            { num: 3, label: '3. Objectives & Style' },
            { num: 4, label: '4. AI Agent Pipeline' },
            { num: 5, label: '5. Edit & Submit' },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => !generating && setStep(s.num)}
              className={`rounded-xl px-3 py-2 font-semibold text-left transition-colors ${
                step === s.num
                  ? 'bg-navy-800 text-white'
                  : step > s.num
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </Card>

      {step === 1 && (
        <Card className="p-6 space-y-4 text-xs">
          <h3 className="text-base font-bold">Step 1 & 2: Select Subject Code and Subject Name</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1.5">Select Allocated Subject</label>
              <select
                value={selectedSubjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full rounded-xl border px-3 py-2.5 text-sm dark:bg-slate-800 dark:border-slate-700"
              >
                {state.subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} — {sub.name} ({sub.programmeCode} Sem {sub.semester})
                  </option>
                ))}
              </select>
            </div>
            {selectedSubject && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1">
                <p><strong>Code:</strong> {selectedSubject.code} · <strong>Name:</strong> {selectedSubject.name}</p>
                <p><strong>Programme:</strong> {selectedSubject.programmeCode} · <strong>Semester:</strong> {selectedSubject.semester}</p>
                <p><strong>Department:</strong> {selectedSubject.departmentName} · <strong>Credits:</strong> {selectedSubject.credits}</p>
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-xl bg-navy-800 px-5 py-2.5 font-semibold text-white hover:bg-navy-900"
            >
              Continue to Syllabus & Books →
            </button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card className="p-6 space-y-5 text-xs">
          <h3 className="text-base font-bold">Step 3 & 4: Syllabus Source & Reference Books</h3>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setSyllabusSource('existing')}
              className={`rounded-xl border px-4 py-2 font-semibold ${
                syllabusSource === 'existing' ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40' : ''
              }`}
            >
              Use Official University Syllabus
            </button>
            <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-xl border px-4 py-2 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800">
              <FileUp className="h-4 w-4 text-blue-600" />
              Upload Syllabus File (Demo)
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setSyllabusSource('upload');
                    setUploadedFileName(file.name);
                    addToast('Syllabus Uploaded (Demo)', `${file.name} attached to builder.`, 'info');
                  }
                }}
              />
            </label>
          </div>
          {uploadedFileName && <p className="text-emerald-600 font-semibold">Attached: {uploadedFileName}</p>}

          <textarea
            rows={3}
            value={customSyllabus}
            onChange={(e) => setCustomSyllabus(e.target.value)}
            className="w-full rounded-xl border p-3 text-sm dark:bg-slate-800 dark:border-slate-700"
          />

          <div>
            <p className="font-bold mb-2">Select Reference Books from Digital Library</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {state.referenceBooks.map((book) => {
                const checked = selectedBookIds.includes(book.id);
                return (
                  <label
                    key={book.id}
                    className={`cursor-pointer rounded-xl border p-3 flex items-start gap-2.5 ${
                      checked ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedBookIds((prev) =>
                          prev.includes(book.id) ? prev.filter((id) => id !== book.id) : [...prev, book.id]
                        )
                      }
                    />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{book.title}</p>
                      <p className="text-[11px] text-slate-500">{book.author} · {book.chapter}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(1)} className="rounded-xl border px-4 py-2 font-semibold">
              ← Back
            </button>
            <button type="button" onClick={() => setStep(3)} className="rounded-xl bg-navy-800 px-5 py-2 font-semibold text-white">
              Continue to Objectives & Preferences →
            </button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card className="p-6 space-y-5 text-xs">
          <h3 className="text-base font-bold">Step 5, 6 & 7: Configure Learning Objectives & Professor Preferences</h3>
          <div>
            <label className="block font-semibold mb-1.5">Course Learning Objectives</label>
            <textarea
              rows={3}
              value={learningObjectives}
              onChange={(e) => setLearningObjectives(e.target.value)}
              className="w-full rounded-xl border p-3 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1.5">Select Teaching Personalization Profile</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPrefProfile('prof-1')}
                className={`rounded-xl border p-4 text-left ${
                  prefProfile === 'prof-1' ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <p className="font-bold text-sm">Dr. Priya Sharma — Practical & Coding-Oriented</p>
                <p className="text-slate-500 mt-1">Dry-run memory tables, C/Python code traces, Workshop Lab Decks.</p>
              </button>
              <button
                type="button"
                onClick={() => setPrefProfile('prof-2')}
                className={`rounded-xl border p-4 text-left ${
                  prefProfile === 'prof-2' ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <p className="font-bold text-sm">Prof. Rajesh Kumar — Conceptual & Theoretical</p>
                <p className="text-slate-500 mt-1">Formal invariants, mathematical proofs, Deep Comprehensive notes.</p>
              </button>
            </div>
          </div>

          <div className="flex justify-between">
            <button type="button" onClick={() => setStep(2)} className="rounded-xl border px-4 py-2 font-semibold">
              ← Back
            </button>
            <button
              type="button"
              onClick={runSimulatedGeneration}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 font-semibold text-white hover:bg-blue-700"
            >
              <Sparkles className="h-4 w-4" /> Generate Course (Simulated AI)
            </button>
          </div>
        </Card>
      )}

      {step === 4 && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Bot className="h-5 w-5 text-blue-600" />
            <h3 className="text-base font-bold">Step 8: Simulated Multi-Agent Course Synthesis</h3>
          </div>
          <div className="space-y-3">
            {agentSteps.map((ag) => (
              <div
                key={ag.name}
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-4"
              >
                <div className="flex items-center gap-3">
                  {ag.status === 'running' ? (
                    <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                  ) : ag.status === 'completed' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-slate-300" />
                  )}
                  <div>
                    <p className="text-sm font-bold">{ag.name}</p>
                    <p className="text-xs text-slate-500">{ag.detail}</p>
                  </div>
                </div>
                <StatusBadge status={ag.status === 'completed' ? 'Completed' : ag.status === 'running' ? 'Running' : 'Draft'} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {step === 5 && (
        <div className="space-y-4">
          <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold">
                Step 9–13: Generated Course Structure ({selectedSubject?.code} — {selectedSubject?.name})
              </h3>
              <p className="text-xs text-slate-500">
                Add, edit, delete, or reorder Units and Topics, preview full outline, and submit for governance approval.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={approvalStatus === 'Under Review' ? 'Under Review' : 'Draft'} />
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Eye className="h-3.5 w-3.5" /> Preview Course
              </button>
              <button
                type="button"
                onClick={submitCourseForApproval}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Send className="h-3.5 w-3.5" /> Submit for Approval
              </button>
            </div>
          </Card>

          <div className="space-y-3">
            {units.map((u, uIdx) => (
              <Card key={u.id} className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {editingUnitIdx === uIdx ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        value={editingUnitTitle}
                        onChange={(e) => setEditingUnitTitle(e.target.value)}
                        className="flex-1 rounded-lg border px-2.5 py-1 text-sm dark:bg-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setUnits((prev) =>
                            prev.map((item, i) => (i === uIdx ? { ...item, title: editingUnitTitle } : item))
                          );
                          setEditingUnitIdx(null);
                        }}
                        className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <h4 className="text-sm font-bold text-navy-900 dark:text-white">{u.title}</h4>
                  )}

                  <div className="flex items-center gap-1.5 text-xs">
                    <button type="button" onClick={() => moveUnit(uIdx, -1)} className="rounded-lg border p-1.5 hover:bg-slate-50" title="Move Up">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => moveUnit(uIdx, 1)} className="rounded-lg border p-1.5 hover:bg-slate-50" title="Move Down">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingUnitIdx(uIdx);
                        setEditingUnitTitle(u.title);
                      }}
                      className="rounded-lg border p-1.5 hover:bg-slate-50"
                      title="Edit Unit Title"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteUnit(uIdx)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete Unit"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {u.chapters.flatMap((ch) =>
                    ch.topics.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 px-3 py-2 text-xs"
                      >
                        <span className="font-medium truncate pr-2">{t.title}</span>
                        <button
                          type="button"
                          onClick={() => deleteTopic(uIdx, t.id)}
                          className="text-slate-400 hover:text-rose-600"
                          title="Remove topic"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    value={activeUnitIdx === uIdx ? newTopicTitle : ''}
                    onFocus={() => setActiveUnitIdx(uIdx)}
                    onChange={(e) => {
                      setActiveUnitIdx(uIdx);
                      setNewTopicTitle(e.target.value);
                    }}
                    placeholder="Add new topic to this unit..."
                    className="flex-1 rounded-xl border px-3 py-1.5 text-xs dark:bg-slate-800 dark:border-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => addTopicToUnit(uIdx)}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 dark:bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Topic
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`Course Blueprint Preview — ${selectedSubject?.code}`}
        subtitle={`${selectedSubject?.name} · Approval Status: ${approvalStatus}`}
        size="lg"
      >
        <div className="space-y-3 text-xs">
          {units.map((u) => (
            <div key={u.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
              <p className="font-bold">{u.title}</p>
              <ul className="mt-1.5 list-disc pl-5 text-slate-600 dark:text-slate-300 space-y-0.5">
                {u.chapters.flatMap((c) => c.topics).map((t) => (
                  <li key={t.id}>{t.title} ({t.durationMinutes} mins)</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
