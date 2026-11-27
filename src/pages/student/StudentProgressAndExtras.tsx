import React, { useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  Eye,
  FileText,
  MonitorPlay,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { CertificateItem } from '../../types';
import { Card, PageHeader, StatCard, StatusBadge } from '../../components/common/UI';
import { HorizontalBarList, VerticalBarChart } from '../../components/charts/Charts';
import { Modal } from '../../components/modals/CommonModals';

export const StudentMaterialsAndVideosPage: React.FC<{
  mode: 'materials' | 'videos';
  onOpenCourse: (code: string) => void;
}> = ({ mode, onOpenCourse }) => {
  const { state } = useApp();
  const { addToast } = useToast();
  const me = state.students.find((s) => s.studentId === state.currentUser?.staffOrStudentId) || state.students[0];

  const publishedMaterials = state.contentItems.filter(
    (c) => c.status === 'Published' && (c.programmeCode === me.programmeCode || c.subjectCode === 'CS202')
  );

  const eligibleCourses = state.courses.filter(
    (c) =>
      c.status === 'Published' &&
      (c.programmeCode === me.programmeCode || c.sharedAccessProgrammes.includes(me.programmeCode))
  );

  if (mode === 'videos') {
    const videos = eligibleCourses.flatMap((c) =>
      c.units.flatMap((u) =>
        u.chapters.flatMap((ch) =>
          ch.topics.map((t) => ({
            courseCode: c.subjectCode,
            courseName: c.subjectName,
            unit: u.title,
            title: t.videoTitle,
            duration: t.videoDuration,
          }))
        )
      )
    );

    return (
      <div className="space-y-5">
        <PageHeader
          title="Video Lessons"
          subtitle="Published lecture walkthroughs mapped to your enrolled subjects."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.slice(0, 9).map((v, i) => (
            <Card key={i} className="overflow-hidden flex flex-col justify-between">
              <div className="bg-navy-900 text-white p-6 flex flex-col items-center justify-center text-center">
                <MonitorPlay className="h-9 w-9 text-blue-300 mb-2" />
                <span className="text-[11px] font-mono text-blue-200">{v.courseCode} · {v.duration}</span>
              </div>
              <div className="p-4 space-y-2 text-xs">
                <h3 className="font-bold text-slate-900 dark:text-white">{v.title}</h3>
                <p className="text-slate-500">{v.courseName} · {v.unit}</p>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => addToast('Video Player (Demo)', `Playing: ${v.title}`, 'info')}
                    className="flex-1 rounded-xl bg-blue-600 py-1.5 font-semibold text-white hover:bg-blue-700"
                  >
                    Watch Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(v.courseCode)}
                    className="rounded-xl border px-3 py-1.5 font-semibold"
                  >
                    Open Lesson
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Published Learning Materials"
        subtitle="Only governance-approved and published materials for your programme are visible here."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {publishedMaterials.map((item) => (
          <Card key={item.id} className="p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-blue-600">{item.subjectCode} · {item.contentType}</span>
              <StatusBadge status={item.status} />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{item.body}</p>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-slate-400">By {item.professorName}</span>
              <button
                type="button"
                onClick={() => onOpenCourse(item.subjectCode)}
                className="font-semibold text-blue-600 hover:underline"
              >
                Study in Course View →
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const StudentLearningProgressPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { state } = useApp();
  const me = state.students.find((s) => s.studentId === state.currentUser?.staffOrStudentId) || state.students[0];
  const myRecords = state.studentProgress.filter((p) => p.studentId === me.studentId);

  const avgScore = Math.round(
    myRecords.reduce((acc, r) => acc + r.assessmentScore, 0) / Math.max(1, myRecords.length)
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Learning Progress"
        subtitle="Subject completion, unit mastery, assessment scores, and AI-detected focus areas."
        actions={
          <button
            type="button"
            onClick={() => onNavigate('recommendations')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Sparkles className="h-3.5 w-3.5" /> View Personalized Recommendations
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Overall Average Score" value={`${avgScore}%`} icon={TrendingUp} tone="emerald" />
        <StatCard label="Tracked Subjects" value={myRecords.length} icon={BookOpen} tone="blue" />
        <StatCard
          label="Flagged Weak Topics"
          value={myRecords.reduce((a, r) => a + r.weakTopics.length, 0)}
          icon={FileText}
          tone="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <h3 className="text-sm font-bold mb-1">Subject-wise Completion</h3>
          <p className="text-xs text-slate-500 mb-4">Lessons marked complete across enrolled courses</p>
          <HorizontalBarList
            items={myRecords.map((r) => ({
              label: `${r.subjectCode} — ${r.subjectName}`,
              value: Math.min(100, Math.round((r.completedTopicIds.length / Math.max(1, r.totalTopics)) * 100)),
              suffix: '%',
              color: '#2563eb',
            }))}
            max={100}
          />
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold mb-1">Unit-wise Mastery (BCA202 Data Structures)</h3>
          <p className="text-xs text-slate-500 mb-2">Assessment performance across course units</p>
          <VerticalBarChart
            data={[
              { label: 'Unit 1', value: 85 },
              { label: 'Unit 2', value: 45 },
              { label: 'Unit 3', value: 80 },
              { label: 'Unit 4', value: 68 },
              { label: 'Unit 5', value: 76 },
            ]}
          />
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="text-sm font-bold mb-3">Weak Topics & Actionable Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {myRecords.map((r) => (
            <div key={r.subjectCode} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-bold">{r.subjectCode} — {r.subjectName}</span>
                <span className="font-bold text-blue-600">{r.assessmentScore}% Avg</span>
              </div>
              <p className="mt-1 text-slate-500">
                <strong>Focus Areas:</strong> {r.weakTopics.length > 0 ? r.weakTopics.join(', ') : 'None — performing above target'}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export const StudentRecommendationsPage: React.FC<{
  onNavigate: (page: string) => void;
  onOpenCourse: (code: string) => void;
}> = ({ onNavigate, onOpenCourse }) => {
  const { state, toggleRecommendationAction } = useApp();

  const routeForType = (type: string, subjectCode: string) => {
    if (type === 'notes' || type === 'video') onOpenCourse(subjectCode);
    else if (type === 'book') onNavigate('books');
    else if (type === 'mcq') onNavigate('practice');
    else if (type === 'assessment') onNavigate('assessments');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Personalized AI Learning Recommendations"
        subtitle="Targeted remediation checklists synthesized from your unit-level quiz and assessment performance."
      />

      <div className="space-y-4">
        {state.recommendations.map((rec) => {
          const doneCount = rec.actions.filter((a) => a.done).length;
          return (
            <Card key={rec.id} className="p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-600">{rec.subjectCode}</span>
                    <StatusBadge status={rec.priority === 'High' ? 'Warning' : 'In Progress'} />
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{rec.triggerReason}</h3>
                  <p className="text-xs text-slate-500">{rec.subjectName} · {rec.unit}</p>
                </div>
                <span className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-bold">
                  {doneCount} / {rec.actions.length} Completed
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {rec.actions.map((act) => (
                  <div
                    key={act.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3"
                  >
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={act.done}
                        onChange={() => toggleRecommendationAction(rec.id, act.id)}
                      />
                      <span className={act.done ? 'line-through text-slate-400' : 'font-medium'}>{act.label}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => routeForType(act.type, rec.subjectCode)}
                      className="rounded-lg bg-blue-50 dark:bg-blue-950/50 px-3 py-1 font-semibold text-blue-600 dark:text-blue-300 hover:bg-blue-100"
                    >
                      Launch →
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export const StudentCertificatesAndExtrasPage: React.FC<{
  mode: 'certificates' | 'notifications' | 'profile';
}> = ({ mode }) => {
  const { state, markNotificationRead, markAllNotificationsRead } = useApp();
  const [previewCert, setPreviewCert] = useState<CertificateItem | null>(null);
  const user = state.currentUser!;
  const me = state.students.find((s) => s.studentId === user.staffOrStudentId) || state.students[0];

  if (mode === 'certificates') {
    return (
      <div className="space-y-5">
        <PageHeader title="My Academic Certificates" subtitle="Verified course completion badges and mastery credentials." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {state.certificates.map((cert) => (
            <Card key={cert.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-950/50 p-2.5 text-amber-600">
                    <Award className="h-5 w-5" />
                  </div>
                  <StatusBadge status={cert.status} />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{cert.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{cert.subjectCode} — {cert.subjectName}</p>
                <p className="text-xs text-slate-500 mt-1">Score: <strong>{cert.scorePct}%</strong> · {cert.issuedDate}</p>
              </div>
              {cert.status === 'Earned' && (
                <button
                  type="button"
                  onClick={() => setPreviewCert(cert)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-800 py-2 text-xs font-semibold text-white"
                >
                  <Eye className="h-3.5 w-3.5" /> View Certificate
                </button>
              )}
            </Card>
          ))}
        </div>

        <Modal open={!!previewCert} onClose={() => setPreviewCert(null)} title="ABC University Credential Preview" size="md">
          {previewCert && (
            <div className="rounded-2xl border-4 border-double border-navy-800 bg-slate-50 dark:bg-slate-800/40 p-6 text-center space-y-3">
              <Award className="h-10 w-10 text-amber-500 mx-auto" />
              <p className="text-xs uppercase tracking-widest text-slate-500">ABC University · Academic Cloud</p>
              <h3 className="text-lg font-bold text-navy-900 dark:text-white">{previewCert.title}</h3>
              <p className="text-xs">Awarded to</p>
              <p className="text-base font-extrabold text-blue-700 dark:text-blue-300">{me.name} ({me.studentId})</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                For achieving <strong>{previewCert.scorePct}%</strong> mastery in {previewCert.subjectCode} — {previewCert.subjectName}.
              </p>
              <p className="text-[11px] font-mono text-slate-400 pt-2">Credential ID: {previewCert.credentialId}</p>
            </div>
          )}
        </Modal>
      </div>
    );
  }

  if (mode === 'notifications') {
    const myNotifs = state.notifications.filter((n) => n.role === 'student' || n.role === 'all');
    return (
      <div className="space-y-5">
        <PageHeader
          title="Student Notifications"
          subtitle="Assessment reminders, AI study nudges, and newly published course materials."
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
                  <p className="font-bold">{n.title}</p>
                  <p className="text-slate-500 mt-0.5">{n.message}</p>
                </div>
              </div>
              <span className="text-slate-400">{n.time}</span>
            </div>
          ))}
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader title="My Student Profile" subtitle="Personal identity, programme enrollment, and academic standing." />
      <Card className="p-6 max-w-2xl space-y-4 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-lg font-bold text-white">
            {user.avatarInitials}
          </div>
          <div>
            <h3 className="text-lg font-bold">{me.name}</h3>
            <p className="text-slate-500">{me.programmeCode} · {me.departmentName}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4">
          <div><span className="text-slate-400">Student ID</span><p className="font-mono font-bold mt-0.5">{me.studentId}</p></div>
          <div><span className="text-slate-400">Email</span><p className="font-semibold mt-0.5">{me.email}</p></div>
          <div><span className="text-slate-400">Academic Year</span><p className="font-semibold mt-0.5">{me.academicYear}</p></div>
          <div><span className="text-slate-400">Status</span><p className="font-semibold mt-0.5 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> {me.status}</p></div>
        </div>
      </Card>
    </div>
  );
};
