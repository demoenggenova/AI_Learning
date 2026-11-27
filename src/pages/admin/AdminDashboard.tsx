import React from 'react';
import {
  BookOpen,
  Building2,
  FileCheck2,
  GraduationCap,
  Layers,
  Sparkles,
  Users,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { adminDashboardStats } from '../../data/adminData';
import { Card, PageHeader, StatCard, StatusBadge } from '../../components/common/UI';
import { DonutChart, HorizontalBarList, VerticalBarChart } from '../../components/charts/Charts';

export const AdminDashboard: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { state } = useApp();
  const s = adminDashboardStats.summary;

  return (
    <div className="space-y-6">
      <PageHeader
        title="University Academic & AI Control Center"
        subtitle="Real-time demonstration metrics across ABC University programmes, faculty authoring, and governance."
        actions={
          <>
            <button
              type="button"
              onClick={() => onNavigate('governance')}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Review Governance Queue ({state.contentItems.filter((c) => c.status === 'Under Review').length})
            </button>
            <button
              type="button"
              onClick={() => onNavigate('novaportal')}
              className="rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
            >
              NOVAPORTAL Sync
            </button>
          </>
        }
      />

      {/* 8 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Programmes"
          value={Math.max(s.totalProgrammes, state.programmes.length)}
          sublabel="UG & PG Degrees"
          icon={GraduationCap}
          tone="navy"
          onClick={() => onNavigate('programmes')}
        />
        <StatCard
          label="Total Departments"
          value={Math.max(s.totalDepartments, state.departments.length)}
          sublabel="Across 2 Campuses"
          icon={Building2}
          tone="blue"
          onClick={() => onNavigate('departments')}
        />
        <StatCard
          label="Total Subjects"
          value={s.totalSubjects + (state.subjects.length - 8)}
          sublabel={`${state.subjects.length} featured in active catalog`}
          icon={BookOpen}
          tone="indigo"
          onClick={() => onNavigate('subjects')}
        />
        <StatCard
          label="Total Professors"
          value={s.totalProfessors + (state.professors.length - 4)}
          sublabel="Active Teaching Faculty"
          icon={Users}
          tone="teal"
          onClick={() => onNavigate('professors')}
        />
        <StatCard
          label="Total Students"
          value={(s.totalStudents + (state.students.length - 5)).toLocaleString()}
          sublabel="AY 2026–2027 Enrolled"
          icon={Users}
          tone="emerald"
          onClick={() => onNavigate('students')}
        />
        <StatCard
          label="Active Courses"
          value={s.activeCourses + (state.courses.length - 6)}
          sublabel="Structured Multi-Unit LMS"
          icon={Layers}
          tone="blue"
          onClick={() => onNavigate('courses')}
        />
        <StatCard
          label="AI Generated Content"
          value={(s.aiGeneratedContent + (state.contentItems.length - 6)).toLocaleString()}
          sublabel="Notes, Slides, MCQs, Labs"
          icon={Sparkles}
          tone="amber"
          onClick={() => onNavigate('ai-agents')}
        />
        <StatCard
          label="Published Lessons"
          value={s.publishedLessons.toLocaleString()}
          sublabel="Governance Approved"
          icon={FileCheck2}
          tone="emerald"
          onClick={() => onNavigate('governance')}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Programme-wise Student Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Total 4,850 enrolled students across ABC University</p>
          <DonutChart
            segments={adminDashboardStats.programmeStudentDist}
            centerValue="4,850"
            centerLabel="Students"
          />
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Monthly AI Content Generation vs Published</h3>
          <p className="text-xs text-slate-500 mb-2">6-month faculty authoring & governance throughput</p>
          <VerticalBarChart
            data={adminDashboardStats.monthlyAIGeneration.map((m) => ({
              label: m.month,
              value: m.generated,
              secondary: m.published,
            }))}
            primaryLabel="AI Generated"
            secondaryLabel="Published"
          />
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Department Course Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Active courses by academic unit</p>
          <HorizontalBarList items={adminDashboardStats.departmentCourseDist} />
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Course Completion Statistics</h3>
          <p className="text-xs text-slate-500 mb-4">Average syllabus progress</p>
          <HorizontalBarList
            items={adminDashboardStats.courseCompletionStats.map((c) => ({
              label: c.label,
              value: c.pct,
              suffix: '%',
              color: '#10b981',
            }))}
            max={100}
          />
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Student Learning Activity</h3>
          <p className="text-xs text-slate-500 mb-2">Weekly study hours logged</p>
          <VerticalBarChart
            data={adminDashboardStats.weeklyLearningActivity.map((d) => ({ label: d.day, value: d.hours }))}
            height={155}
          />
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Assessment Performance</h3>
          <p className="text-xs text-slate-500 mb-4">University score band distribution</p>
          <HorizontalBarList
            items={adminDashboardStats.assessmentPerformance.map((b) => ({
              label: b.band,
              value: b.students,
              color: '#6366f1',
            }))}
          />
        </Card>
      </div>

      {/* Recent Activity Table */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Institutional Activity</h3>
            <p className="text-xs text-slate-500">Live audit stream from academic operations and governance</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
            <CheckCircle2 className="h-4 w-4" /> Real-time Demo Log
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3 font-semibold">Event</th>
                <th className="px-5 py-3 font-semibold">Target / Details</th>
                <th className="px-5 py-3 font-semibold">Initiated By</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.activityLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{log.action}</td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{log.target}</td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{log.actor}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={log.category === 'Governance' ? 'Approved' : 'Active'} />
                  </td>
                  <td className="px-5 py-3 text-slate-500 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {log.timestamp}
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
