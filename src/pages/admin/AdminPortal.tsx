import React, { useState } from 'react';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  Building2,
  Calendar,
  CalendarRange,
  ClipboardCheck,
  Cpu,
  CreditCard,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Network,
  RefreshCw,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppShell, NavItem } from '../../components/layout/AppShell';
import { AdminDashboard } from './AdminDashboard';
import {
  AcademicCalendarPage,
  DepartmentManagementPage,
  InstitutionManagementPage,
  ProgrammeManagementPage,
} from './AcademicStructurePages';
import {
  ProfessorManagementPage,
  StudentManagementPage,
  SubjectManagementPage,
} from './CurriculumPeoplePages';
import {
  ContentGovernancePage,
  CourseManagementAdminPage,
  ReferenceLibraryPage,
} from './ContentLibraryGovernancePages';
import {
  AdminAssessmentManagementPage,
  AdminLearningAnalyticsPage,
  AIAgentDashboardPage,
  AIConfigurationPage,
  NovaPortalIntegrationPage,
  SecuritySettingsPage,
  SubscriptionManagementPage,
} from './AIOpsAnalyticsNovaPages';

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Admin Dashboard',
  institutions: 'Institution Management',
  departments: 'Department Management',
  programmes: 'Programme Management',
  'academic-years': 'Academic Year Management',
  semesters: 'Semester Management',
  subjects: 'Subject Management',
  professors: 'Professor Management',
  students: 'Student Management',
  courses: 'Course Management',
  library: 'Reference Library',
  governance: 'Content Governance',
  'ai-config': 'AI Configuration',
  'ai-agents': 'AI Agent Management',
  assessments: 'Assessment Management',
  analytics: 'Learning Analytics',
  novaportal: 'NOVAPORTAL Integration',
  subscription: 'Subscription Management',
  settings: 'Security & Settings',
};

export const AdminPortal: React.FC = () => {
  const { state } = useApp();
  const [activePage, setActivePage] = useState('dashboard');

  const pendingReviews = state.contentItems.filter((c) => c.status === 'Under Review').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'institutions', label: 'Institution Management', icon: Building2 },
    { id: 'departments', label: 'Department Management', icon: Network },
    { id: 'programmes', label: 'Programme Management', icon: GraduationCap },
    { id: 'academic-years', label: 'Academic Year Management', icon: Calendar },
    { id: 'semesters', label: 'Semester Management', icon: CalendarRange },
    { id: 'subjects', label: 'Subject Management', icon: BookOpen },
    { id: 'professors', label: 'Professor Management', icon: UserCheck },
    { id: 'students', label: 'Student Management', icon: Users },
    { id: 'courses', label: 'Course Management', icon: Layers },
    { id: 'library', label: 'Reference Library', icon: BookMarked },
    { id: 'governance', label: 'Content Governance', icon: ShieldCheck, badge: pendingReviews || undefined },
    { id: 'ai-config', label: 'AI Configuration', icon: Cpu },
    { id: 'ai-agents', label: 'AI Agent Management', icon: Bot },
    { id: 'assessments', label: 'Assessment Management', icon: ClipboardCheck },
    { id: 'analytics', label: 'Learning Analytics', icon: BarChart3 },
    { id: 'novaportal', label: 'NOVAPORTAL Integration', icon: RefreshCw },
    { id: 'subscription', label: 'Subscription Management', icon: CreditCard },
    { id: 'settings', label: 'Security & Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <AdminDashboard onNavigate={setActivePage} />;
      case 'institutions':
        return <InstitutionManagementPage />;
      case 'departments':
        return <DepartmentManagementPage />;
      case 'programmes':
        return <ProgrammeManagementPage />;
      case 'academic-years':
        return <AcademicCalendarPage initialTab="years" />;
      case 'semesters':
        return <AcademicCalendarPage initialTab="semesters" />;
      case 'subjects':
        return <SubjectManagementPage />;
      case 'professors':
        return <ProfessorManagementPage />;
      case 'students':
        return <StudentManagementPage />;
      case 'courses':
        return <CourseManagementAdminPage />;
      case 'library':
        return <ReferenceLibraryPage />;
      case 'governance':
        return <ContentGovernancePage />;
      case 'ai-config':
        return <AIConfigurationPage />;
      case 'ai-agents':
        return <AIAgentDashboardPage />;
      case 'assessments':
        return <AdminAssessmentManagementPage />;
      case 'analytics':
        return <AdminLearningAnalyticsPage />;
      case 'novaportal':
        return <NovaPortalIntegrationPage />;
      case 'subscription':
        return <SubscriptionManagementPage />;
      case 'settings':
        return <SecuritySettingsPage />;
      default:
        return <AdminDashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <AppShell
      navItems={navItems}
      activePage={activePage}
      onNavigate={setActivePage}
      pageTitle={PAGE_TITLES[activePage] || 'Admin Dashboard'}
    >
      {renderPage()}
    </AppShell>
  );
};
