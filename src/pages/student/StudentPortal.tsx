import React, { useState } from 'react';
import {
  Award,
  Bell,
  BookMarked,
  BookOpen,
  Bot,
  ClipboardCheck,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LogOut,
  MonitorPlay,
  Search,
  Sparkles,
  TrendingUp,
  User,
  UserCheck,
} from 'lucide-react';
import { AppShell, NavItem } from '../../components/layout/AppShell';
import { ReferenceLibraryPage } from '../admin/ContentLibraryGovernancePages';
import {
  StudentDashboard,
  StudentMyCoursesPage,
  StudentProgrammeAndDetailsPage,
  SubjectSearchPage,
} from './StudentDashboardAndAcademics';
import { CourseLearningScreen } from './CourseLearningScreen';
import {
  PracticeQuestionsPage,
  StudentAITutorPage,
  StudentAssessmentsPage,
  StudentAssignmentsPage,
} from './AITutorAndPracticePages';
import {
  StudentCertificatesAndExtrasPage,
  StudentLearningProgressPage,
  StudentMaterialsAndVideosPage,
  StudentRecommendationsPage,
} from './StudentProgressAndExtras';

const PAGE_TITLES: Record<string, string> = {
  dashboard: 'Student Dashboard',
  'my-programme': 'My Programme',
  'academic-details': 'My Academic Details',
  'my-courses': 'My Courses',
  'course-learning': 'Course Learning Screen',
  'subject-search': 'Subject Search',
  materials: 'Learning Materials',
  videos: 'Video Lessons',
  books: 'Reference Books',
  'ai-tutor': 'AI Tutor (Demo)',
  practice: 'Practice Questions',
  assessments: 'Assessments',
  assignments: 'Assignments',
  progress: 'My Learning Progress',
  recommendations: 'Recommendations',
  certificates: 'Certificates',
  notifications: 'Notifications',
  profile: 'My Profile',
};

export const StudentPortal: React.FC = () => {
  const [activePage, setActivePage] = useState('dashboard');
  const [activeCourseCode, setActiveCourseCode] = useState('BCA202');

  const openCourse = (subjectCode: string) => {
    setActiveCourseCode(subjectCode);
    setActivePage('course-learning');
  };

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-programme', label: 'My Programme', icon: GraduationCap },
    { id: 'academic-details', label: 'My Academic Details', icon: UserCheck },
    { id: 'my-courses', label: 'My Courses', icon: Layers },
    { id: 'subject-search', label: 'Subject Search', icon: Search },
    { id: 'materials', label: 'Learning Materials', icon: BookOpen },
    { id: 'videos', label: 'Video Lessons', icon: MonitorPlay },
    { id: 'books', label: 'Reference Books', icon: BookMarked },
    { id: 'ai-tutor', label: 'AI Tutor', icon: Bot },
    { id: 'practice', label: 'Practice Questions', icon: HelpCircle },
    { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
    { id: 'assignments', label: 'Assignments', icon: FileText },
    { id: 'progress', label: 'My Learning Progress', icon: TrendingUp },
    { id: 'recommendations', label: 'Recommendations', icon: Sparkles },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <StudentDashboard onNavigate={setActivePage} onOpenCourse={openCourse} />;
      case 'my-programme':
        return <StudentProgrammeAndDetailsPage mode="programme" onOpenCourse={openCourse} />;
      case 'academic-details':
        return <StudentProgrammeAndDetailsPage mode="details" onOpenCourse={openCourse} />;
      case 'my-courses':
        return <StudentMyCoursesPage onOpenCourse={openCourse} />;
      case 'course-learning':
        return <CourseLearningScreen subjectCode={activeCourseCode} onBack={() => setActivePage('my-courses')} />;
      case 'subject-search':
        return <SubjectSearchPage onOpenCourse={openCourse} />;
      case 'materials':
        return <StudentMaterialsAndVideosPage mode="materials" onOpenCourse={openCourse} />;
      case 'videos':
        return <StudentMaterialsAndVideosPage mode="videos" onOpenCourse={openCourse} />;
      case 'books':
        return <ReferenceLibraryPage readOnly />;
      case 'ai-tutor':
        return <StudentAITutorPage />;
      case 'practice':
        return <PracticeQuestionsPage />;
      case 'assessments':
        return <StudentAssessmentsPage />;
      case 'assignments':
        return <StudentAssignmentsPage />;
      case 'progress':
        return <StudentLearningProgressPage onNavigate={setActivePage} />;
      case 'recommendations':
        return <StudentRecommendationsPage onNavigate={setActivePage} onOpenCourse={openCourse} />;
      case 'certificates':
        return <StudentCertificatesAndExtrasPage mode="certificates" />;
      case 'notifications':
        return <StudentCertificatesAndExtrasPage mode="notifications" />;
      case 'profile':
        return <StudentCertificatesAndExtrasPage mode="profile" />;
      default:
        return <StudentDashboard onNavigate={setActivePage} onOpenCourse={openCourse} />;
    }
  };

  return (
    <AppShell
      navItems={navItems}
      activePage={activePage}
      onNavigate={setActivePage}
      pageTitle={
        activePage === 'course-learning'
          ? `Course Learning — ${activeCourseCode}`
          : PAGE_TITLES[activePage] || 'Student Dashboard'
      }
    >
      {renderPage()}
    </AppShell>
  );
};
