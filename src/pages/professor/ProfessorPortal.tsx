import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  FileCheck2,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LogOut,
  Sliders,
  Sparkles,
  TrendingUp,
  User,
  Wand2,
} from 'lucide-react';
import { AppShell, NavItem } from '../../components/layout/AppShell';
import { ReferenceLibraryPage } from '../admin/ContentLibraryGovernancePages';
import {
  MyProgrammesAndCoursesPage,
  MySubjectsPage,
  ProfessorDashboard,
} from './ProfessorDashboardAndSubjects';
import { AICourseBuilderPage } from './AICourseBuilderPage';
import { AIContentStudioPage, ProfessorPreferencesPage } from './AIContentStudioAndPrefs';
import {
  FacultyAnalyticsAndExtrasPage,
  FacultyAssessmentsPage,
  FacultyAssignmentsPage,
  FacultyMaterialsPage,
  QuestionBankPage,
  StudentProgressFacultyPage,
} from './FacultyMaterialsAndAssessments';

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Professor Dashboard',
  'my-subjects': 'My Subjects',
  'my-programmes': 'My Programmes',
  'allocated-courses': 'My Allocated Courses',
  'course-builder': 'AI Course Builder',
  'content-studio': 'AI Content Studio',
  preferences: 'Professor Preferences',
  library: 'Reference Library',
  'my-materials': 'My Learning Materials',
  'approval-status': 'Content Approval Status',
  'question-bank': 'Question Bank',
  assessments: 'Assessment Management',
  assignments: 'Assignment Management',
  'student-progress': 'Student Progress',
  analytics: 'Learning Analytics',
  notifications: 'Notifications',
  profile: 'My Profile',
};

export const ProfessorPortal: React.FC = () => {
  const [activePage, setActivePage] = useState('dashboard');

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-subjects', label: 'My Subjects', icon: BookOpen },
    { id: 'my-programmes', label: 'My Programmes', icon: GraduationCap },
    { id: 'allocated-courses', label: 'My Allocated Courses', icon: Layers },
    { id: 'course-builder', label: 'AI Course Builder', icon: Wand2 },
    { id: 'content-studio', label: 'AI Content Studio', icon: Sparkles },
    { id: 'preferences', label: 'Professor Preferences', icon: Sliders },
    { id: 'library', label: 'Reference Library', icon: BookMarked },
    { id: 'my-materials', label: 'My Learning Materials', icon: FileText },
    { id: 'approval-status', label: 'Content Approval Status', icon: FileCheck2 },
    { id: 'question-bank', label: 'Question Bank', icon: HelpCircle },
    { id: 'assessments', label: 'Assessment Management', icon: ClipboardCheck },
    { id: 'assignments', label: 'Assignment Management', icon: FileText },
    { id: 'student-progress', label: 'Student Progress', icon: TrendingUp },
    { id: 'analytics', label: 'Learning Analytics', icon: BarChart3 },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <ProfessorDashboard onNavigate={setActivePage} />;
      case 'my-subjects':
        return <MySubjectsPage onNavigate={setActivePage} />;
      case 'my-programmes':
        return <MyProgrammesAndCoursesPage mode="programmes" onNavigate={setActivePage} />;
      case 'allocated-courses':
        return <MyProgrammesAndCoursesPage mode="courses" onNavigate={setActivePage} />;
      case 'course-builder':
        return <AICourseBuilderPage />;
      case 'content-studio':
        return <AIContentStudioPage />;
      case 'preferences':
        return <ProfessorPreferencesPage />;
      case 'library':
        return <ReferenceLibraryPage />;
      case 'my-materials':
        return <FacultyMaterialsPage initialFilter="All" />;
      case 'approval-status':
        return <FacultyMaterialsPage initialFilter="Under Review" />;
      case 'question-bank':
        return <QuestionBankPage />;
      case 'assessments':
        return <FacultyAssessmentsPage />;
      case 'assignments':
        return <FacultyAssignmentsPage />;
      case 'student-progress':
        return <StudentProgressFacultyPage />;
      case 'analytics':
        return <FacultyAnalyticsAndExtrasPage mode="analytics" />;
      case 'notifications':
        return <FacultyAnalyticsAndExtrasPage mode="notifications" />;
      case 'profile':
        return <FacultyAnalyticsAndExtrasPage mode="profile" />;
      default:
        return <ProfessorDashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <AppShell
      navItems={navItems}
      activePage={activePage}
      onNavigate={setActivePage}
      pageTitle={PAGE_TITLES[activePage] || 'Professor Dashboard'}
    >
      {renderPage()}
    </AppShell>
  );
};
