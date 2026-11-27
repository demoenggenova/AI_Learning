import React, { useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Layers,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { professorDashboardStats } from '../../data/professorData';
import { Subject } from '../../types';
import { Card, PageHeader, StatCard, StatusBadge } from '../../components/common/UI';
import { HorizontalBarList, VerticalBarChart } from '../../components/charts/Charts';

export const ProfessorDashboard: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { state } = useApp();
  const profId = state.currentUser?.id || 'prof-1';
  const mySubjects = state.subjects.filter((s) => s.allocatedProfessorIds.includes(profId));
  const myContents = state.contentItems.filter((c) => c.professorId === profId);
  const pendingItems = state.contentItems.filter((c) => c.status === 'Under Review' || c.status === 'Draft');
  const s = professorDashboardStats.summary;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${state.currentUser?.name || 'Dr. Priya Sharma'}`}
        subtitle="Manage allocated subjects, author AI-assisted curriculum materials, and track student mastery."
        actions={
          <>
            <button
              type="button"
              onClick={() => onNavigate('course-builder')}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              AI Course Builder
            </button>
            <button
              type="button"
              onClick={() => onNavigate('content-studio')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Sparkles className="h-3.5 w-3.5" /> Open AI Content Studio
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Allocated Subjects"
          value={Math.max(s.allocatedSubjects, mySubjects.length)}
          icon={BookOpen}
          tone="navy"
          onClick={() => onNavigate('my-subjects')}
        />
        <StatCard
          label="Active Courses"
          value={Math.max(s.activeCourses, state.courses.length - 1)}
          icon={Layers}
          tone="blue"
          onClick={() => onNavigate('allocated-courses')}
        />
        <StatCard
          label="Generated Contents"
          value={s.generatedContents + Math.max(0, myContents.length - 4)}
          icon={Sparkles}
          tone="indigo"
          onClick={() => onNavigate('my-materials')}
        />
        <StatCard
          label="Published Lessons"
          value={s.publishedLessons}
          icon={CheckCircle2}
          tone="emerald"
          onClick={() => onNavigate('approval-status')}
        />
        <StatCard
          label="Pending Approvals"
          value={Math.max(s.pendingApprovals, pendingItems.length)}
          icon={Clock}
          tone="amber"
          onClick={() => onNavigate('approval-status')}
        />
        <StatCard
          label="Enrolled Students"
          value={s.enrolledStudents}
          icon={Users}
          tone="teal"
          onClick={() => onNavigate('student-progress')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <h3 className="text-sm font-bold">Subject-wise Content Generation vs Published</h3>
          <p className="text-xs text-slate-500 mb-2">Materials authored across allocated subjects</p>
          <VerticalBarChart
            data={professorDashboardStats.subjectContentGeneration.map((item) => ({
              label: item.subject,
              value: item.generated,
              secondary: item.published,
            }))}
            primaryLabel="Generated"
            secondaryLabel="Published"
          />
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold">Course Completion Across Cohorts</h3>
          <p className="text-xs text-slate-500 mb-4">Average lesson completion by enrolled students</p>
          <HorizontalBarList
            items={professorDashboardStats.courseCompletion.map((c) => ({
              label: c.course,
              value: c.pct,
              suffix: '%',
              color: '#2563eb',
            }))}
            max={100}
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="p-5">
          <h3 className="text-sm font-bold mb-3">Pending Content Review</h3>
          <div className="space-y-2.5 text-xs">
            {pendingItems.slice(0, 4).map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-blue-600">{item.subjectCode}</span>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white line-clamp-1">{item.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{item.contentType} · {item.generatedDate}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold mb-3">Upcoming Assessments</h3>
          <div className="space-y-2.5 text-xs">
            {state.assessments.slice(0, 4).map((a) => (
              <div key={a.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{a.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                    <CalendarClock className="h-3 w-3" /> Due {a.dueDate} · {a.totalMarks} Marks
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold mb-3">Recent Faculty Activity</h3>
          <div className="space-y-2.5 text-xs">
            {state.activityLogs.slice(0, 4).map((act) => (
              <div key={act.id} className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                <p className="font-semibold text-slate-900 dark:text-white">{act.action}</p>
                <p className="text-slate-500 mt-0.5">{act.target}</p>
                <p className="text-[10px] text-slate-400 mt-1">{act.timestamp}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export const MySubjectsPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { state } = useApp();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const profId = state.currentUser?.id || 'prof-1';

  const allocated = state.subjects.filter((s) => s.allocatedProfessorIds.includes(profId));

  if (selectedSubject) {
    const relatedCourse = state.courses.find((c) => c.subjectCode === selectedSubject.code);
    const relatedBooks = state.referenceBooks.filter((b) => b.subjectCode === selectedSubject.code);
    const relatedContent = state.contentItems.filter((c) => c.subjectCode === selectedSubject.code);
    const enrolledStudents = state.students.filter((st) => st.enrolledSubjectIds.includes(selectedSubject.id));

    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setSelectedSubject(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to My Subjects
        </button>

        <PageHeader
          title={`${selectedSubject.code} — ${selectedSubject.name}`}
          subtitle={`${selectedSubject.programmeCode} · Semester ${selectedSubject.semester} · ${selectedSubject.credits} Credits · ${selectedSubject.departmentName}`}
          actions={
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate('course-builder')}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold"
              >
                Open AI Course Builder
              </button>
              <button
                type="button"
                onClick={() => onNavigate('content-studio')}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Generate Content
              </button>
            </div>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="lg:col-span-2 p-5 space-y-4 text-xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Official University Syllabus</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedSubject.syllabus}</p>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">Course Learning Outcomes</h4>
              <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
                {selectedSubject.learningOutcomes.map((lo, idx) => (
                  <li key={idx}>{lo}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">Units & Chapters</h4>
              {relatedCourse ? (
                <div className="space-y-2.5">
                  {relatedCourse.units.map((u) => (
                    <div key={u.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                      <p className="font-bold">{u.title}</p>
                      {u.chapters.map((ch) => (
                        <div key={ch.id} className="mt-1.5 pl-3 border-l-2 border-blue-200">
                          <p className="font-semibold text-slate-700 dark:text-slate-300">{ch.title}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Topics: {ch.topics.map((t) => t.title).join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">No course structure generated yet. Launch AI Course Builder to create units.</p>
              )}
            </div>
          </Card>

          <div className="space-y-5">
            <Card className="p-5 text-xs space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" /> Enrolled Students ({enrolledStudents.length})
              </h3>
              <div className="space-y-2">
                {enrolledStudents.map((st) => (
                  <div key={st.id} className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2">
                    <div>
                      <p className="font-semibold">{st.name}</p>
                      <p className="text-[10px] text-slate-500">{st.studentId} · Sec {st.section}</p>
                    </div>
                    <span className="font-semibold text-blue-600">{st.attendancePct}% Att.</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 text-xs space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-blue-600" /> Reference Materials ({relatedBooks.length})
              </h3>
              {relatedBooks.length > 0 ? (
                relatedBooks.map((b) => (
                  <div key={b.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
                    <p className="font-semibold">{b.title}</p>
                    <p className="text-[11px] text-slate-500">{b.author} · {b.chapter}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">Map textbooks from Reference Library.</p>
              )}
            </Card>

            <Card className="p-5 text-xs space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-blue-600" /> Generated Content ({relatedContent.length})
              </h3>
              {relatedContent.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-2.5">
                  <span className="font-medium truncate">{c.title}</span>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Allocated Subjects"
        subtitle="Subjects assigned to you by Academic Administration. Click any subject to inspect syllabus, students, and content."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {allocated.map((sub) => (
          <Card key={sub.id} className="p-5 flex flex-col justify-between gap-4 hover:border-blue-300 transition-colors">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-navy-50 dark:bg-navy-900/60 px-2.5 py-1 font-mono text-xs font-bold text-navy-800 dark:text-blue-300">
                  {sub.code}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {sub.programmeCode} · Sem {sub.semester}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{sub.name}</h3>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2">{sub.syllabus}</p>
              <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-500">
                <span>{sub.credits} Credits</span>
                <span>·</span>
                <span>{sub.subjectType}</span>
                <span>·</span>
                <span>{sub.departmentName}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSubject(sub)}
              className="w-full rounded-xl bg-navy-800 py-2 text-xs font-semibold text-white hover:bg-navy-900"
            >
              Open Subject Workspace
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const MyProgrammesAndCoursesPage: React.FC<{
  mode: 'programmes' | 'courses';
  onNavigate: (page: string) => void;
}> = ({ mode, onNavigate }) => {
  const { state } = useApp();
  const profId = state.currentUser?.id || 'prof-1';
  const mySubjects = state.subjects.filter((s) => s.allocatedProfessorIds.includes(profId));
  const myProgCodes = Array.from(new Set(mySubjects.map((s) => s.programmeCode)));

  if (mode === 'programmes') {
    const progs = state.programmes.filter((p) => myProgCodes.includes(p.code));
    return (
      <div className="space-y-5">
        <PageHeader title="My Teaching Programmes" subtitle="Degree programmes associated with your allocated subjects." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {progs.map((p) => (
            <Card key={p.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-blue-50 dark:bg-blue-950/60 p-2.5 text-blue-600">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <StatusBadge status={p.status} />
              </div>
              <div>
                <h3 className="text-base font-bold">{p.code} — {p.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{p.departmentName} · {p.duration} · {p.semesters} Semesters</p>
              </div>
              <p className="text-xs font-semibold text-blue-600">
                {mySubjects.filter((s) => s.programmeCode === p.code).length} Allocated Subject(s)
              </p>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Allocated Courses"
        subtitle="Active course structures authored or co-taught across your university subjects."
        actions={
          <button
            type="button"
            onClick={() => onNavigate('course-builder')}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            + Build New AI Course
          </button>
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {state.courses.map((course) => (
          <Card key={course.id} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-600">{course.subjectCode}</span>
                <StatusBadge status={course.status} />
              </div>
              <h3 className="mt-2 text-base font-bold">{course.subjectName}</h3>
              <p className="mt-1 text-xs text-slate-500">{course.programmeCode} · Sem {course.semester} · {course.units.length} Units</p>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{course.description}</p>
            </div>
            <div className="flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => onNavigate('content-studio')}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-1.5 text-xs font-semibold hover:bg-slate-50"
              >
                Author Content
              </button>
              <button
                type="button"
                onClick={() => onNavigate('course-builder')}
                className="flex-1 rounded-xl bg-navy-800 py-1.5 text-xs font-semibold text-white hover:bg-navy-900"
              >
                Edit Structure
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
