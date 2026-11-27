import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookMarked,
  Bot,
  CheckCircle2,
  FileText,
  MonitorPlay,
  Presentation,
  Send,
  StickyNote,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { CourseTopic } from '../../types';
import { Card } from '../../components/common/UI';

function buildMockTutorAnswer(prompt: string, subjectCode: string, topic: CourseTopic): string {
  const p = prompt.toLowerCase();
  if (p.includes('simply') || p.includes('simple')) {
    return `[Demo AI Tutor — ${subjectCode}: ${topic.title}]\n\nSimple Explanation:\n${topic.summary}\n\nThink of it like this: ${topic.examples[0] || topic.studyNotes}`;
  }
  if (p.includes('example')) {
    return `[Demo AI Tutor — Practical Example]\n\nHere is a concrete walkthrough for "${topic.title}":\n• ${topic.examples.join('\n• ')}\n\nTip: Trace each step carefully and verify boundary conditions.`;
  }
  if (p.includes('summarize') || p.includes('summary')) {
    return `[Demo AI Tutor — Lesson Summary]\n\n• Objectives: ${topic.objectives.join(' ')}\n• Core Takeaway: ${topic.summary}\n• Key Term: ${topic.definitions[0]?.term || topic.title} — ${topic.definitions[0]?.definition || ''}`;
  }
  if (p.includes('question') || p.includes('practice')) {
    return `[Demo AI Tutor — Quick Practice Check]\n\nQ1: What is the primary advantage or invariant of ${topic.title}?\nQ2: Identify one edge case discussed in ${topic.title}.\n\n(Head to Practice Questions in the sidebar for scored MCQs!)`;
  }
  return `[Demo AI Tutor — Step-by-Step Guide]\n\n1. Start with the definition: ${topic.definitions[0]?.definition || topic.summary}\n2. Review the core mechanism: ${topic.studyNotes.slice(0, 220)}...\n3. Apply it using: ${topic.examples[0] || 'the lesson example'}.\n\n(Simulated AI Tutor response grounded in published ABC University notes.)`;
}

export const CourseLearningScreen: React.FC<{
  subjectCode: string;
  onBack: () => void;
}> = ({ subjectCode, onBack }) => {
  const { state, toggleTopicCompletion, toggleBookmark, savePersonalNote } = useApp();
  const { addToast } = useToast();

  const course = state.courses.find((c) => c.subjectCode === subjectCode) || state.courses[0];
  const allTopics = useMemo(
    () => course.units.flatMap((u) => u.chapters.flatMap((ch) => ch.topics.map((t) => ({ unitTitle: u.title, chapterTitle: ch.title, topic: t })))),
    [course]
  );

  const [topicIdx, setTopicIdx] = useState(0);
  const currentEntry = allTopics[topicIdx] || allTopics[0];
  const topic = currentEntry.topic;

  const [centerTab, setCenterTab] = useState<'notes' | 'ppt' | 'pdf' | 'video'>('notes');
  const [rightTab, setRightTab] = useState<'tutor' | 'notes' | 'bookmarks' | 'resources'>('tutor');

  const [tutorInput, setTutorInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'tutor'; text: string }[]>([
    {
      role: 'tutor',
      text: `Hi! I'm your Demo AI Tutor for ${course.subjectCode} (${topic.title}). Click a suggested prompt or ask a question about this lesson.`,
    },
  ]);

  const studentId = state.currentUser?.staffOrStudentId || 'BCA2025001';
  const progressRec = state.studentProgress.find(
    (p) => p.studentId === studentId && p.subjectCode === course.subjectCode
  );
  const isCompleted = progressRec?.completedTopicIds.includes(topic.id) || false;
  const isBookmarked = state.bookmarks.includes(topic.id);
  const [noteDraft, setNoteDraft] = useState(state.personalNotes[topic.id] || '');

  const selectTopic = (idx: number) => {
    setTopicIdx(idx);
    const nextTopic = allTopics[idx]?.topic;
    if (nextTopic) {
      setNoteDraft(state.personalNotes[nextTopic.id] || '');
      setChatHistory([
        {
          role: 'tutor',
          text: `Switched context to "${nextTopic.title}". How can I help you understand this lesson?`,
        },
      ]);
    }
  };

  const askTutor = (promptText: string) => {
    if (!promptText.trim()) return;
    const reply = buildMockTutorAnswer(promptText, course.subjectCode, topic);
    setChatHistory((prev) => [...prev, { role: 'user', text: promptText }, { role: 'tutor', text: reply }]);
    setTutorInput('');
  };

  const relatedBooks = state.referenceBooks.filter((b) => b.subjectCode === course.subjectCode);

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to My Courses
        </button>
        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono font-bold text-navy-800 dark:text-blue-300">{course.subjectCode}</span>
          <span className="text-slate-400">·</span>
          <span className="font-semibold">{course.subjectName}</span>
        </div>
      </div>

      {/* 3-Column Learning Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT: Unit / Chapter / Topic Navigation */}
        <Card className="lg:col-span-3 p-4 space-y-3 max-h-[760px] overflow-y-auto">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Course Outline</h3>
          {course.units.map((u) => (
            <div key={u.id} className="space-y-1.5">
              <p className="text-xs font-bold text-navy-900 dark:text-white">{u.title}</p>
              {u.chapters.map((ch) => (
                <div key={ch.id} className="space-y-1 pl-2 border-l border-slate-200 dark:border-slate-800">
                  <p className="text-[11px] font-semibold text-slate-500">{ch.title}</p>
                  {ch.topics.map((t) => {
                    const globalIndex = allTopics.findIndex((item) => item.topic.id === t.id);
                    const done = progressRec?.completedTopicIds.includes(t.id);
                    const active = globalIndex === topicIdx;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => selectTopic(globalIndex)}
                        className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                          active
                            ? 'bg-blue-600 text-white font-semibold'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="truncate pr-2">{t.title}</span>
                        {done && <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-white' : 'text-emerald-500'}`} />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </Card>

        {/* CENTER: Lesson Workspace */}
        <Card className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <p className="text-[11px] font-semibold text-blue-600">{currentEntry.unitTitle}</p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{topic.title}</h2>
              <p className="text-[11px] text-slate-500">Estimated study time: {topic.durationMinutes} mins</p>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleBookmark(topic.id);
                addToast(isBookmarked ? 'Bookmark Removed' : 'Lesson Bookmarked', topic.title, 'info');
              }}
              className={`rounded-xl border p-2 ${
                isBookmarked ? 'border-amber-400 bg-amber-50 text-amber-600' : 'border-slate-200 dark:border-slate-700 text-slate-400'
              }`}
              title="Bookmark lesson"
            >
              <Bookmark className="h-4 w-4" />
            </button>
          </div>

          {/* Format Switcher Tabs */}
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { id: 'notes', label: 'Study Notes', icon: FileText },
              { id: 'ppt', label: 'PPT Preview', icon: Presentation },
              { id: 'pdf', label: 'PDF Highlights', icon: BookMarked },
              { id: 'video', label: 'Video Lesson', icon: MonitorPlay },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCenterTab(tab.id as typeof centerTab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-semibold border ${
                  centerTab === tab.id
                    ? 'bg-navy-800 text-white border-navy-800'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          {centerTab === 'notes' && (
            <div className="space-y-4 text-xs leading-relaxed">
              <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-3.5">
                <p className="font-bold text-blue-900 dark:text-blue-200 mb-1">Lesson Objectives</p>
                <ul className="list-disc pl-4 space-y-0.5 text-blue-800 dark:text-blue-300">
                  {topic.objectives.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold mb-1.5">Study Notes</h4>
                <p className="text-slate-700 dark:text-slate-300">{topic.studyNotes}</p>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5">
                <p className="font-bold mb-1">Topic Summary</p>
                <p className="text-slate-600 dark:text-slate-300">{topic.summary}</p>
              </div>

              <div>
                <h4 className="font-bold mb-1.5">Worked Examples</h4>
                <ul className="space-y-1.5">
                  {topic.examples.map((ex, idx) => (
                    <li key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono text-[11px]">
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold mb-1.5">Important Definitions</h4>
                <div className="space-y-2">
                  {topic.definitions.map((d, idx) => (
                    <div key={idx} className="rounded-lg bg-slate-50 dark:bg-slate-800/40 p-2.5">
                      <span className="font-bold text-navy-800 dark:text-blue-300">{d.term}: </span>
                      <span>{d.definition}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {centerTab === 'ppt' && (
            <div className="space-y-3 text-xs">
              {topic.pptSlides.map((slide, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-navy-900 text-white p-5 space-y-2">
                  <span className="text-[10px] uppercase tracking-wider text-blue-300">Slide {idx + 1}</span>
                  <h4 className="text-base font-bold">{slide.title}</h4>
                  <ul className="list-disc pl-5 space-y-1 text-navy-100">
                    {slide.bullets.map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {centerTab === 'pdf' && (
            <div className="space-y-3 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <p className="font-bold">PDF Handout Preview ({course.subjectCode}_{topic.title.replace(/\s+/g, '_')}.pdf)</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
                  {topic.pdfHighlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {centerTab === 'video' && (
            <div className="space-y-3 text-xs">
              <div className="aspect-video rounded-2xl bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center">
                <MonitorPlay className="h-12 w-12 text-blue-400 mb-3" />
                <p className="text-sm font-bold">{topic.videoTitle}</p>
                <p className="text-xs text-slate-400 mt-1">Duration: {topic.videoDuration} · Simulated Video Player Placeholder</p>
                <button
                  type="button"
                  onClick={() => addToast('Video Lecture Playing (Demo)', topic.videoTitle, 'info')}
                  className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Simulate Play Lecture
                </button>
              </div>
            </div>
          )}

          {/* Bottom Lesson Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs">
            <button
              type="button"
              disabled={topicIdx <= 0}
              onClick={() => selectTopic(topicIdx - 1)}
              className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 font-semibold disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Previous Lesson
            </button>
            <button
              type="button"
              onClick={() => {
                toggleTopicCompletion(course.subjectCode, topic.id, topic.title);
                addToast(
                  isCompleted ? 'Marked Incomplete' : 'Lesson Completed!',
                  `${topic.title} progress updated.`,
                  'success'
                );
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold ${
                isCompleted
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Completed' : 'Mark as Completed'}
            </button>
            <button
              type="button"
              disabled={topicIdx >= allTopics.length - 1}
              onClick={() => selectTopic(topicIdx + 1)}
              className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 font-semibold disabled:opacity-40"
            >
              Next Lesson <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </Card>

        {/* RIGHT: AI Tutor, Personal Notes, Bookmarks, Resources */}
        <Card className="lg:col-span-4 p-4 space-y-3">
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-[11px] font-semibold">
            {[
              { id: 'tutor', label: 'AI Tutor' },
              { id: 'notes', label: 'Notes' },
              { id: 'bookmarks', label: 'Saved' },
              { id: 'resources', label: 'Books' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRightTab(t.id as typeof rightTab)}
                className={`rounded-lg py-1.5 transition-colors ${
                  rightTab === t.id ? 'bg-white dark:bg-slate-900 shadow-sm text-blue-600' : 'text-slate-500'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {rightTab === 'tutor' && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-navy-900 text-white px-3 py-2">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Bot className="h-4 w-4 text-blue-300" /> AI Tutor (Demo)
                </span>
                <span className="text-[10px] text-blue-200">{course.subjectCode}</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  'Explain this topic simply',
                  'Give a practical example',
                  'Summarize this lesson',
                  'Generate practice questions',
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => askTutor(q)}
                    className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/30 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="h-64 overflow-y-auto space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-950/40">
                {chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-2.5 whitespace-pre-wrap leading-relaxed ${
                      msg.role === 'user'
                        ? 'ml-6 bg-blue-600 text-white'
                        : 'mr-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askTutor(tutorInput);
                }}
                className="flex gap-2"
              >
                <input
                  value={tutorInput}
                  onChange={(e) => setTutorInput(e.target.value)}
                  placeholder="Ask AI Tutor about this lesson..."
                  className="flex-1 rounded-xl border px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700"
                />
                <button type="submit" className="rounded-xl bg-blue-600 px-3 py-2 text-white hover:bg-blue-700">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}

          {rightTab === 'notes' && (
            <div className="space-y-3 text-xs">
              <p className="font-bold flex items-center gap-1.5">
                <StickyNote className="h-4 w-4 text-amber-500" /> Personal Study Notes
              </p>
              <textarea
                rows={9}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Write your revision notes for this topic..."
                className="w-full rounded-xl border p-3 dark:bg-slate-800 dark:border-slate-700"
              />
              <button
                type="button"
                onClick={() => {
                  savePersonalNote(topic.id, noteDraft);
                  addToast('Personal Note Saved', topic.title, 'success');
                }}
                className="w-full rounded-xl bg-navy-800 py-2 font-semibold text-white"
              >
                Save Note Locally
              </button>
            </div>
          )}

          {rightTab === 'bookmarks' && (
            <div className="space-y-2 text-xs">
              <p className="font-bold">Bookmarked Lessons ({state.bookmarks.length})</p>
              {state.bookmarks.map((bid) => {
                const foundIdx = allTopics.findIndex((item) => item.topic.id === bid);
                return (
                  <div key={bid} className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 flex items-center justify-between">
                    <span className="font-medium">{foundIdx >= 0 ? allTopics[foundIdx].topic.title : bid}</span>
                    {foundIdx >= 0 && (
                      <button type="button" onClick={() => selectTopic(foundIdx)} className="text-blue-600 font-semibold">
                        Open
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {rightTab === 'resources' && (
            <div className="space-y-2 text-xs">
              <p className="font-bold">Mapped Reference Textbooks</p>
              {relatedBooks.length > 0 ? (
                relatedBooks.map((b) => (
                  <div key={b.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                    <p className="font-semibold">{b.title}</p>
                    <p className="text-slate-500">{b.author} · {b.chapter}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{b.sampleExcerpt}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">No textbook mapped to this course yet.</p>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
