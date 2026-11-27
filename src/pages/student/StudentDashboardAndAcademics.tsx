import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  Lock,
  PlayCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { studentDashboardMetrics } from '../../data/studentData';
import { Course, Subject } from '../../types';
import { Card, PageHeader, SearchInput, StatCard, StatusBadge } from '../../components/common/UI';
import { HorizontalBarList } from '../../components/charts/Charts';
import { Modal } from '../../components/modals/CommonModals';

export const StudentDashboard: React.FC<{
  onNavigate: (page: string) => void;
  onOpenCourse: (subjectCode: string) => void;
}> = ({ onNavigate, onOpenCourse }) => {
  const { state } = useApp();
  const user = state.currentUser!;
  const studentRecord =
    state.students.find((s) => s.studentId === user.staffOrStudentId) || state.students[0];

  const myCourses = state.courses.filter(
    (c) =>
      c.status === 'Published' &&
      (c.programmeCode === studentRecord.programmeCode ||
        c.sharedAccessProgrammes.includes(studentRecord.programmeCode))
  );

  const myProgress = state.studentProgress.filter(
    (p) => p.studentId === studentRecord.studentId
  );

  const completedTopicsCount = myProgress.reduce((acc, p) => acc + p.completedTopicIds.length, 0);
  const completedCountDisplay = Math.max(studentDashboardMetrics.completedLessons, completedTopicsCount + 13);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${studentRecord.name}`}
        subtitle={`${studentRecord.studentId} · ${studentRecord.programmeCode} (${studentRecord.departmentName}) · AY ${studentRecord.academicYear} · Semester ${studentRecord.semester}`}
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onNavigate('ai-tutor')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-950/40 px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300"
            >
              <Sparkles className="h-3.5 w-3.5" /> Ask AI Tutor (Demo)
            </button>
            <button
              type="button"
              onClick={() => onOpenCourse('BCA202')}
              className="rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
            >
              Resume BCA202
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Enrolled Subjects"
          value={Math.max(studentDashboardMetrics.enrolledSubjects, studentRecord.enrolledSubjectIds.length)}
          icon={BookOpen}
          tone="navy"
          onClick={() => onNavigate('my-programme')}
        />
        <StatCard
          label="Active Courses"
          value={Math.max(studentDashboardMetrics.activeCourses, myCourses.length)}
          icon={Layers}
          tone="blue"
          onClick={() => onNavigate('my-courses')}
        />
        <StatCard
          label="Completed Lessons"
          value={completedCountDisplay}
          icon={CheckCircle2}
          tone="emerald"
          onClick={() => onNavigate('progress')}
        />
        <StatCard
          label="Pending Lessons"
          value={studentDashboardMetrics.pendingLessons}
          icon={Clock}
          tone="amber"
          onClick={() => onNavigate('my-courses')}
        />
        <StatCard
          label="Assessments Done"
          value={
            studentDashboardMetrics.assessmentsCompleted +
            state.assessments.filter((a) => a.status === 'Completed').length -
            1
          }
          icon={Award}
          tone="indigo"
          onClick={() => onNavigate('assessments')}
        />
        <StatCard
          label="Average Score"
          value={`${studentDashboardMetrics.averageScore}%`}
          icon={TrendingUp}
          tone="teal"
          onClick={() => onNavigate('progress')}
        />
      </div>

      {/* My Courses & Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">My Active Courses</h3>
            <button
              type="button"
              onClick={() => onNavigate('my-courses')}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {myCourses.slice(0, 4).map((course) => {
              const progRec = myProgress.find((p) => p.subjectCode === course.subjectCode);
              const totalT = course.units.reduce(
                (a, u) => a + u.chapters.reduce((ca, ch) => ca + ch.topics.length, 0),
                0
              );
              const doneT = progRec?.completedTopicIds.length || 0;
              const pct = Math.min(100, Math.round((doneT / Math.max(1, totalT)) * 100));
              return (
                <div
                  key={course.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-blue-600">{course.subjectCode}</span>
                      <span className="text-slate-400">Sem {course.semester}</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{course.subjectName}</p>
                    <p className="text-[11px] text-slate-500">{course.professorName}</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[11px]">
                      <span>Progress</span>
                      <span className="font-bold">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-blue-600" style={{ width: `${pct}%` }} />
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenCourse(course.subjectCode)}
                      className="w-full rounded-lg bg-navy-800 py-1.5 text-xs font-semibold text-white hover:bg-navy-900"
                    >
                      Continue Learning
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 space-y-4">
          <h3 className="text-sm font-bold">Learning Progress Overview</h3>
          <HorizontalBarList
            items={myProgress.map((p) => ({
              label: `${p.subjectCode} ${p.subjectName}`,
              value: Math.min(100, Math.round((p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100)),
              suffix: '%',
              color: '#10b981',
            }))}
            max={100}
          />
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold mb-2">Recently Accessed Lessons</h4>
            <div className="space-y-1.5 text-xs">
              {myProgress.slice(0, 3).map((p) => (
                <button
                  key={p.subjectCode}
                  type="button"
                  onClick={() => onOpenCourse(p.subjectCode)}
                  className="w-full flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/50 px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <PlayCircle className="h-3.5 w-3.5 text-blue-600" />
                    {p.subjectCode}: {p.lastAccessedTopic}
                  </span>
                  <span className="text-[11px] text-blue-600 font-semibold">Open →</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Row: Upcoming Assessments, Recommendations, Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Upcoming Assessments</h3>
            <button type="button" onClick={() => onNavigate('assessments')} className="text-blue-600 font-semibold hover:underline">
              Open
            </button>
          </div>
          {state.assessments.slice(0, 3).map((a) => (
            <div key={a.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{a.title}</p>
                <p className="text-slate-500 mt-0.5 flex items-center gap-1">
                  <CalendarClock className="h-3 w-3" /> Due {a.dueDate} · {a.durationMinutes} mins
                </p>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}
        </Card>

        <Card className="p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">AI Recommended Learning</h3>
            <button type="button" onClick={() => onNavigate('recommendations')} className="text-blue-600 font-semibold hover:underline">
              All Plans
            </button>
          </div>
          {state.recommendations.map((rec) => (
            <div key={rec.id} className="rounded-xl border border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-800 p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{rec.subjectCode}</span>
                <StatusBadge status={rec.priority === 'High' ? 'Warning' : 'In Progress'} />
              </div>
              <p className="font-semibold text-slate-900 dark:text-white">{rec.triggerReason}</p>
              <p className="text-slate-500">{rec.actions.length} personalized remediation steps ready.</p>
            </div>
          ))}
        </Card>

        <Card className="p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Recent Notifications</h3>
            <button type="button" onClick={() => onNavigate('notifications')} className="text-blue-600 font-semibold hover:underline">
              View All
            </button>
          </div>
          {state.notifications
            .filter((n) => n.role === 'student' || n.role === 'all')
            .map((n) => (
              <div key={n.id} className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                <p className="font-semibold text-slate-900 dark:text-white">{n.title}</p>
                <p className="text-slate-500 mt-0.5">{n.message}</p>
              </div>
            ))}
        </Card>
      </div>
    </div>
  );
};

export const StudentProgrammeAndDetailsPage: React.FC<{ mode: 'programme' | 'details'; onOpenCourse: (code: string) => void }> = ({
  mode,
  onOpenCourse,
}) => {
  const { state } = useApp();
  const user = state.currentUser!;
  const me = state.students.find((s) => s.studentId === user.staffOrStudentId) || state.students[0];
  const enrolledSubjects = state.subjects.filter((s) => me.enrolledSubjectIds.includes(s.id));

  return (
    <div className="space-y-5">
      <PageHeader
        title={mode === 'programme' ? 'My Programme & Enrolled Subjects' : 'My Academic Details'}
        subtitle="Personal academic record scoped strictly to your enrolled university profile."
      />

      <Card className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div><span className="text-slate-400">Student Name</span><p className="font-bold text-sm mt-0.5">{me.name}</p></div>
        <div><span className="text-slate-400">Student ID</span><p className="font-mono font-bold text-sm mt-0.5 text-blue-600">{me.studentId}</p></div>
        <div><span className="text-slate-400">Programme</span><p className="font-bold text-sm mt-0.5">{me.programmeCode}</p></div>
        <div><span className="text-slate-400">Department</span><p className="font-bold text-sm mt-0.5">{me.departmentName}</p></div>
        <div><span className="text-slate-400">Academic Year</span><p className="font-semibold mt-0.5">{me.academicYear}</p></div>
        <div><span className="text-slate-400">Current Semester</span><p className="font-semibold mt-0.5">Semester {me.semester}</p></div>
        <div><span className="text-slate-400">Batch & Section</span><p className="font-semibold mt-0.5">{me.batch} · Section {me.section}</p></div>
        <div><span className="text-slate-400">Attendance / CGPA</span><p className="font-semibold mt-0.5 text-emerald-600">{me.attendancePct}% · {me.cgpa} CGPA</p></div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-blue-600" /> My Enrolled Subjects ({enrolledSubjects.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Subject Name</th>
                <th className="px-4 py-3">Semester</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Course Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {enrolledSubjects.map((sub) => (
                <tr key={sub.id}>
                  <td className="px-4 py-3 font-mono font-bold text-blue-600">{sub.code}</td>
                  <td className="px-4 py-3 font-semibold">{sub.name}</td>
                  <td className="px-4 py-3">Sem {sub.semester}</td>
                  <td className="px-4 py-3">{sub.credits}</td>
                  <td className="px-4 py-3">{sub.subjectType}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenCourse(sub.code)}
                      className="rounded-lg bg-navy-800 px-3 py-1 text-white font-semibold hover:bg-navy-900"
                    >
                      Open Course
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export const SubjectSearchPage: React.FC<{ onOpenCourse: (code: string) => void }> = ({ onOpenCourse }) => {
  const { state } = useApp();
  const user = state.currentUser!;
  const me = state.students.find((s) => s.studentId === user.staffOrStudentId) || state.students[0];

  const [query, setQuery] = useState('');
  const [progFilter, setProgFilter] = useState('All');
  const [semFilter, setSemFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [restrictedSubject, setRestrictedSubject] = useState<Subject | null>(null);

  const isEligible = (sub: Subject) => {
    if (me.enrolledSubjectIds.includes(sub.id)) return true;
    if (sub.programmeCode === me.programmeCode) return true;
    if (sub.sharedProgrammeCodes?.includes(me.programmeCode)) return true;
    const courseMatch = state.courses.find((c) => c.subjectCode === sub.code);
    if (courseMatch?.sharedAccessProgrammes.includes(me.programmeCode)) return true;
    return false;
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.subjects.filter((s) => {
      if (progFilter !== 'All' && s.programmeCode !== progFilter) return false;
      if (semFilter !== 'All' && String(s.semester) !== semFilter) return false;
      if (deptFilter !== 'All' && s.departmentName !== deptFilter) return false;
      if (yearFilter !== 'All' && s.academicYear !== yearFilter) return false;
      if (
        q &&
        !s.code.toLowerCase().includes(q) &&
        !s.name.toLowerCase().includes(q) &&
        !s.shortName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.subjects, query, progFilter, semFilter, deptFilter, yearFilter]);

  const handleOpenSubject = (sub: Subject) => {
    if (!isEligible(sub)) {
      setRestrictedSubject(sub);
      return;
    }
    onOpenCourse(sub.code);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="University Subject Search & Programme Access"
        subtitle={`Logged in as ${me.programmeCode} Student (${me.studentId}). Cross-programme subjects require explicit shared-content authorization.`}
      />

      <Card className="p-4 space-y-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search by Subject Code (BCA202, CS202), Subject Name, or Abbreviation (DSA, DBMS, OS)..."
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <select value={progFilter} onChange={(e) => setProgFilter(e.target.value)} className="rounded-xl border px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700">
            <option value="All">All Programmes</option>
            {state.programmes.map((p) => (
              <option key={p.id} value={p.code}>{p.code}</option>
            ))}
          </select>
          <select value={semFilter} onChange={(e) => setSemFilter(e.target.value)} className="rounded-xl border px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700">
            <option value="All">All Semesters</option>
            {[1, 2, 3, 4].map((s) => (
              <option key={s} value={String(s)}>Semester {s}</option>
            ))}
          </select>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="rounded-xl border px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700">
            <option value="All">All Departments</option>
            {state.departments.map((d) => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="rounded-xl border px-3 py-2 text-xs dark:bg-slate-800 dark:border-slate-700">
            <option value="All">All Academic Years</option>
            {state.academicYears.map((ay) => (
              <option key={ay.id} value={ay.label}>{ay.label}</option>
            ))}
          </select>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {results.map((sub) => {
          const allowed = isEligible(sub);
          return (
            <Card key={sub.id} className="p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-blue-600">{sub.code}</span>
                  <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold">
                    {sub.programmeCode} · Sem {sub.semester}
                  </span>
                  {allowed ? (
                    <StatusBadge status="Active" />
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                      <Lock className="h-3 w-3" /> Restricted ({sub.programmeCode})
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {sub.name} <span className="text-xs font-normal text-slate-400">({sub.shortName})</span>
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2">{sub.syllabus}</p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenSubject(sub)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  allowed
                    ? 'bg-navy-800 text-white hover:bg-navy-900'
                    : 'border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-800'
                }`}
              >
                {allowed ? 'Open Subject' : 'Request / Open'}
              </button>
            </Card>
          );
        })}
      </div>

      <Modal
        open={!!restrictedSubject}
        onClose={() => setRestrictedSubject(null)}
        title="Programme-Level Access Restriction"
        subtitle={`${restrictedSubject?.code} — ${restrictedSubject?.name}`}
        size="sm"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 p-4 text-rose-800 dark:text-rose-200">
            <AlertOctagon className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Access Denied</p>
              <p className="mt-1 leading-relaxed">
                You do not have access to this subject. Please contact your academic administrator.
              </p>
            </div>
          </div>
          <p className="text-slate-500">
            Your enrolled programme is <strong>{me.programmeCode}</strong>, whereas <strong>{restrictedSubject?.code}</strong> belongs exclusively to <strong>{restrictedSubject?.programmeCode}</strong> without cross-programme sharing enabled.
          </p>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setRestrictedSubject(null)}
              className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white"
            >
              Understood
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export const StudentMyCoursesPage: React.FC<{ onOpenCourse: (code: string) => void }> = ({ onOpenCourse }) => {
  const { state } = useApp();
  const user = state.currentUser!;
  const me = state.students.find((s) => s.studentId === user.staffOrStudentId) || state.students[0];

  const eligibleCourses: Course[] = state.courses.filter(
    (c) =>
      c.status === 'Published' &&
      (c.programmeCode === me.programmeCode || c.sharedAccessProgrammes.includes(me.programmeCode))
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Courses"
        subtitle="Published courses available to your programme and shared academic electives."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {eligibleCourses.map((course) => {
          const rec = state.studentProgress.find(
            (p) => p.studentId === me.studentId && p.subjectCode === course.subjectCode
          );
          const totalT = course.units.reduce(
            (a, u) => a + u.chapters.reduce((ca, ch) => ca + ch.topics.length, 0),
            0
          );
          const doneT = rec?.completedTopicIds.length || 0;
          const pct = Math.min(100, Math.round((doneT / Math.max(1, totalT)) * 100));

          return (
            <Card key={course.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700 dark:text-blue-300">
                    {course.subjectCode}
                  </span>
                  <span className="text-xs text-slate-500">{course.programmeCode} · Sem {course.semester}</span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{course.subjectName}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Faculty: {course.professorName}</p>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{course.description}</p>
              </div>

              <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Completion ({doneT}/{totalT} lessons)</span>
                    <span className="font-bold text-slate-900 dark:text-white">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCourse(course.subjectCode)}
                  className="w-full rounded-xl bg-navy-800 py-2 text-xs font-semibold text-white hover:bg-navy-900"
                >
                  Continue Learning
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
