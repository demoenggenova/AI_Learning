import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AcademicYear,
  AIConfiguration,
  AgentExecutionLog,
  Assessment,
  Assignment,
  AuthUser,
  ContentItem,
  ContentStatus,
  Course,
  Department,
  Institution,
  NovaPortalMapping,
  NovaPortalSyncLog,
  PlatformState,
  Professor,
  ProfessorPreferences,
  Programme,
  QuestionItem,
  ReferenceBook,
  Semester,
  Student,
  Subject,
  UserRole,
} from '../types';
import {
  initialAIAgents,
  initialAIConfig,
  initialActivityLogs,
  initialAgentLogs,
  initialInstitutions,
  initialNotifications,
  initialNovaLogs,
  initialNovaMappings,
} from '../data/adminData';
import {
  initialAcademicYears,
  initialDepartments,
  initialProfessors,
  initialProgrammes,
  initialReferenceBooks,
  initialSemesters,
  initialStudents,
  initialSubjects,
} from '../data/academicData';
import { initialContentItems, initialCourses } from '../data/courseData';
import {
  initialAssessments,
  initialAssignments,
  initialProfessorPreferences,
  initialQuestionBank,
} from '../data/professorData';
import { initialCertificates, initialRecommendations, initialStudentProgress } from '../data/studentData';
import { generateId } from '../utils/helpers';

const STORAGE_KEY = 'edunova_platform_state_v1';

export const DEMO_USERS: Record<UserRole, AuthUser> = {
  admin: {
    id: 'usr-admin-1',
    role: 'admin',
    name: 'Dr. Anand Krishnan',
    email: 'admin@demo.edu',
    staffOrStudentId: 'ADM-001',
    title: 'University Academic Administrator',
    department: 'Academic Governance & ERP',
    avatarInitials: 'AK',
  },
  professor: {
    id: 'prof-1',
    role: 'professor',
    name: 'Dr. Priya Sharma',
    email: 'professor@demo.edu',
    staffOrStudentId: 'FAC-1042',
    title: 'Professor & AI Curriculum Lead',
    department: 'Computer Science',
    avatarInitials: 'PS',
  },
  student: {
    id: 'stu-1',
    role: 'student',
    name: 'Arun Kumar',
    email: 'student@demo.edu',
    staffOrStudentId: 'BCA2025001',
    title: 'Undergraduate Scholar',
    department: 'Computer Applications',
    programme: 'BCA',
    semester: 2,
    avatarInitials: 'AK',
  },
};

function createInitialState(): PlatformState {
  return {
    currentUser: null,
    darkMode: false,
    institutions: initialInstitutions,
    departments: initialDepartments,
    programmes: initialProgrammes,
    academicYears: initialAcademicYears,
    semesters: initialSemesters,
    subjects: initialSubjects,
    professors: initialProfessors,
    students: initialStudents,
    courses: initialCourses,
    referenceBooks: initialReferenceBooks,
    contentItems: initialContentItems,
    professorPreferences: initialProfessorPreferences,
    questionBank: initialQuestionBank,
    assessments: initialAssessments,
    assignments: initialAssignments,
    aiConfig: initialAIConfig,
    aiAgents: initialAIAgents,
    agentLogs: initialAgentLogs,
    novaMappings: initialNovaMappings,
    novaLogs: initialNovaLogs,
    activityLogs: initialActivityLogs,
    notifications: initialNotifications,
    studentProgress: initialStudentProgress,
    recommendations: initialRecommendations,
    certificates: initialCertificates,
    bookmarks: ['top-dsa-6', 'top-dsa-16'],
    personalNotes: {
      'top-dsa-6': 'Always check head == NULL and single-node edge cases before pointer rewiring.',
      'top-dsa-16': 'Balance factor = height(left) - height(right). Rotate when |BF| > 1.',
    },
  };
}

function loadState(): PlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PlatformState>;
    return { ...createInitialState(), ...parsed };
  } catch {
    return createInitialState();
  }
}

interface AppContextValue {
  state: PlatformState;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  toggleDarkMode: () => void;
  resetDemoData: () => void;
  // Admin CRUD
  saveInstitution: (inst: Institution) => void;
  deleteInstitution: (id: string) => void;
  saveDepartment: (dept: Department) => void;
  deleteDepartment: (id: string) => void;
  saveProgramme: (prog: Programme) => void;
  deleteProgramme: (id: string) => void;
  saveAcademicYear: (ay: AcademicYear) => void;
  saveSemester: (sem: Semester) => void;
  saveSubject: (sub: Subject) => void;
  deleteSubject: (id: string) => void;
  saveProfessor: (prof: Professor) => void;
  deleteProfessor: (id: string) => void;
  allocateProfessorToSubject: (subjectId: string, professorIds: string[]) => void;
  saveStudent: (stu: Student) => void;
  bulkImportStudents: (students: Student[]) => void;
  deleteStudent: (id: string) => void;
  saveReferenceBook: (book: ReferenceBook) => void;
  deleteReferenceBook: (id: string) => void;
  updateCourse: (course: Course) => void;
  addCourse: (course: Course) => void;
  updateContentStatus: (id: string, status: ContentStatus, comment?: string) => void;
  addContentItem: (item: ContentItem) => void;
  updateContentItem: (item: ContentItem) => void;
  updateAIConfig: (cfg: AIConfiguration) => void;
  logAgentExecution: (log: Omit<AgentExecutionLog, 'id'>) => void;
  simulateNovaSync: (actionLabel: string, scope: string) => void;
  // Professor
  saveProfessorPreferences: (profId: string, prefs: ProfessorPreferences) => void;
  addQuestion: (q: QuestionItem) => void;
  addAssessment: (a: Assessment) => void;
  addAssignment: (a: Assignment) => void;
  // Student
  toggleTopicCompletion: (subjectCode: string, topicId: string, topicTitle: string) => void;
  toggleBookmark: (topicId: string) => void;
  savePersonalNote: (topicId: string, note: string) => void;
  completeAssessmentAttempt: (assessmentId: string, scorePct: number) => void;
  submitAssignment: (assignmentId: string, fileName: string) => void;
  toggleRecommendationAction: (recId: string, actionId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlatformState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in demo mode
    }
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state]);

  const loginAsRole = (role: UserRole) => {
    setState((prev) => ({ ...prev, currentUser: DEMO_USERS[role] }));
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
  };

  const toggleDarkMode = () => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  const resetDemoData = () => {
    const fresh = createInitialState();
    setState((prev) => ({ ...fresh, currentUser: prev.currentUser }));
  };

  const pushActivity = (
    prev: PlatformState,
    action: string,
    actor: string,
    target: string,
    category: PlatformState['activityLogs'][number]['category']
  ) => [
    {
      id: generateId('act'),
      action,
      actor,
      target,
      timestamp: 'Just now',
      category,
    },
    ...prev.activityLogs.slice(0, 14),
  ];

  const saveInstitution = (inst: Institution) => {
    setState((prev) => {
      const exists = prev.institutions.some((i) => i.id === inst.id);
      return {
        ...prev,
        institutions: exists
          ? prev.institutions.map((i) => (i.id === inst.id ? inst : i))
          : [inst, ...prev.institutions],
      };
    });
  };

  const deleteInstitution = (id: string) => {
    setState((prev) => ({
      ...prev,
      institutions: prev.institutions.filter((i) => i.id !== id),
    }));
  };

  const saveDepartment = (dept: Department) => {
    setState((prev) => {
      const exists = prev.departments.some((d) => d.id === dept.id);
      return {
        ...prev,
        departments: exists
          ? prev.departments.map((d) => (d.id === dept.id ? dept : d))
          : [dept, ...prev.departments],
      };
    });
  };

  const deleteDepartment = (id: string) => {
    setState((prev) => ({
      ...prev,
      departments: prev.departments.filter((d) => d.id !== id),
    }));
  };

  const saveProgramme = (prog: Programme) => {
    setState((prev) => {
      const exists = prev.programmes.some((p) => p.id === prog.id);
      return {
        ...prev,
        programmes: exists
          ? prev.programmes.map((p) => (p.id === prog.id ? prog : p))
          : [prog, ...prev.programmes],
      };
    });
  };

  const deleteProgramme = (id: string) => {
    setState((prev) => ({
      ...prev,
      programmes: prev.programmes.filter((p) => p.id !== id),
    }));
  };

  const saveAcademicYear = (ay: AcademicYear) => {
    setState((prev) => {
      const exists = prev.academicYears.some((a) => a.id === ay.id);
      return {
        ...prev,
        academicYears: exists
          ? prev.academicYears.map((a) => (a.id === ay.id ? ay : a))
          : [ay, ...prev.academicYears],
      };
    });
  };

  const saveSemester = (sem: Semester) => {
    setState((prev) => {
      const exists = prev.semesters.some((s) => s.id === sem.id);
      return {
        ...prev,
        semesters: exists
          ? prev.semesters.map((s) => (s.id === sem.id ? sem : s))
          : [...prev.semesters, sem],
      };
    });
  };

  const saveSubject = (sub: Subject) => {
    setState((prev) => {
      const exists = prev.subjects.some((s) => s.id === sub.id);
      const updatedProfessors = prev.professors.map((prof) => {
        const shouldHave = sub.allocatedProfessorIds.includes(prof.id);
        const currentlyHas = prof.allocatedSubjectIds.includes(sub.id);
        if (shouldHave && !currentlyHas) {
          return { ...prof, allocatedSubjectIds: [...prof.allocatedSubjectIds, sub.id] };
        }
        if (!shouldHave && currentlyHas) {
          return { ...prof, allocatedSubjectIds: prof.allocatedSubjectIds.filter((id) => id !== sub.id) };
        }
        return prof;
      });
      return {
        ...prev,
        subjects: exists
          ? prev.subjects.map((s) => (s.id === sub.id ? sub : s))
          : [sub, ...prev.subjects],
        professors: updatedProfessors,
        activityLogs: pushActivity(
          prev,
          exists ? 'Subject updated' : 'New subject created',
          prev.currentUser?.name || 'Administrator',
          `${sub.code} — ${sub.name} (${sub.programmeCode})`,
          'Course'
        ),
      };
    });
  };

  const deleteSubject = (id: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }));
  };

  const saveProfessor = (prof: Professor) => {
    setState((prev) => {
      const exists = prev.professors.some((p) => p.id === prof.id);
      const updatedSubjects = prev.subjects.map((sub) => {
        const assigned = prof.allocatedSubjectIds.includes(sub.id);
        const hasProf = sub.allocatedProfessorIds.includes(prof.id);
        if (assigned && !hasProf) {
          return { ...sub, allocatedProfessorIds: [...sub.allocatedProfessorIds, prof.id] };
        }
        if (!assigned && hasProf) {
          return { ...sub, allocatedProfessorIds: sub.allocatedProfessorIds.filter((id) => id !== prof.id) };
        }
        return sub;
      });
      return {
        ...prev,
        professors: exists
          ? prev.professors.map((p) => (p.id === prof.id ? prof : p))
          : [prof, ...prev.professors],
        subjects: updatedSubjects,
      };
    });
  };

  const deleteProfessor = (id: string) => {
    setState((prev) => ({
      ...prev,
      professors: prev.professors.filter((p) => p.id !== id),
    }));
  };

  const allocateProfessorToSubject = (subjectId: string, professorIds: string[]) => {
    setState((prev) => {
      const targetSubject = prev.subjects.find((s) => s.id === subjectId);
      const updatedSubjects = prev.subjects.map((s) =>
        s.id === subjectId ? { ...s, allocatedProfessorIds: professorIds } : s
      );
      const updatedProfessors = prev.professors.map((p) => {
        const shouldHave = professorIds.includes(p.id);
        const hasIt = p.allocatedSubjectIds.includes(subjectId);
        if (shouldHave && !hasIt) {
          return { ...p, allocatedSubjectIds: [...p.allocatedSubjectIds, subjectId] };
        }
        if (!shouldHave && hasIt) {
          return { ...p, allocatedSubjectIds: p.allocatedSubjectIds.filter((id) => id !== subjectId) };
        }
        return p;
      });
      const profNames = updatedProfessors
        .filter((p) => professorIds.includes(p.id))
        .map((p) => p.name)
        .join(', ');
      return {
        ...prev,
        subjects: updatedSubjects,
        professors: updatedProfessors,
        activityLogs: pushActivity(
          prev,
          'Professor allocated to subject',
          prev.currentUser?.name || 'Administrator',
          `${profNames || 'Unassigned'} → ${targetSubject?.code || subjectId}`,
          'Allocation'
        ),
      };
    });
  };

  const saveStudent = (stu: Student) => {
    setState((prev) => {
      const exists = prev.students.some((s) => s.id === stu.id);
      return {
        ...prev,
        students: exists
          ? prev.students.map((s) => (s.id === stu.id ? stu : s))
          : [stu, ...prev.students],
        activityLogs: pushActivity(
          prev,
          'Student enrollment updated',
          prev.currentUser?.name || 'Administrator',
          `${stu.studentId} — ${stu.name} (${stu.programmeCode} Sem ${stu.semester})`,
          'Enrollment'
        ),
      };
    });
  };

  const bulkImportStudents = (newStudents: Student[]) => {
    setState((prev) => ({
      ...prev,
      students: [...newStudents, ...prev.students],
      activityLogs: pushActivity(
        prev,
        'Bulk student import completed',
        prev.currentUser?.name || 'Administrator',
        `Imported ${newStudents.length} student records into ERP registry`,
        'Enrollment'
      ),
    }));
  };

  const deleteStudent = (id: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
    }));
  };

  const saveReferenceBook = (book: ReferenceBook) => {
    setState((prev) => {
      const exists = prev.referenceBooks.some((b) => b.id === book.id);
      return {
        ...prev,
        referenceBooks: exists
          ? prev.referenceBooks.map((b) => (b.id === book.id ? book : b))
          : [book, ...prev.referenceBooks],
      };
    });
  };

  const deleteReferenceBook = (id: string) => {
    setState((prev) => ({
      ...prev,
      referenceBooks: prev.referenceBooks.filter((b) => b.id !== id),
    }));
  };

  const updateCourse = (course: Course) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === course.id ? course : c)),
    }));
  };

  const addCourse = (course: Course) => {
    setState((prev) => {
      const exists = prev.courses.some((c) => c.id === course.id);
      return {
        ...prev,
        courses: exists
          ? prev.courses.map((c) => (c.id === course.id ? course : c))
          : [course, ...prev.courses],
        activityLogs: pushActivity(
          prev,
          exists ? 'Course structure updated' : 'New course created',
          course.professorName,
          `${course.subjectCode} — ${course.subjectName}`,
          'Course'
        ),
      };
    });
  };

  const updateContentStatus = (id: string, status: ContentStatus, comment?: string) => {
    setState((prev) => {
      const actor = prev.currentUser?.name || 'Academic Governance';
      let targetTitle = id;
      const updated = prev.contentItems.map((item) => {
        if (item.id !== id) return item;
        targetTitle = `${item.subjectCode}: ${item.title}`;
        return {
          ...item,
          status,
          reviewComment: comment ?? item.reviewComment,
          history: [
            ...item.history,
            {
              version: `v1.${item.history.length}`,
              date: new Date().toISOString().slice(0, 16).replace('T', ' '),
              actor,
              action: `Status changed to ${status}`,
              note: comment || `Governance transition → ${status}`,
            },
          ],
        };
      });
      return {
        ...prev,
        contentItems: updated,
        activityLogs: pushActivity(prev, `AI content ${status.toLowerCase()}`, actor, targetTitle, 'Governance'),
      };
    });
  };

  const addContentItem = (item: ContentItem) => {
    setState((prev) => ({
      ...prev,
      contentItems: [item, ...prev.contentItems],
      activityLogs: pushActivity(
        prev,
        'AI content generated',
        item.professorName,
        `${item.subjectCode} — ${item.title} (${item.contentType})`,
        'Course'
      ),
    }));
  };

  const updateContentItem = (item: ContentItem) => {
    setState((prev) => ({
      ...prev,
      contentItems: prev.contentItems.map((c) => (c.id === item.id ? item : c)),
    }));
  };

  const updateAIConfig = (cfg: AIConfiguration) => {
    setState((prev) => ({ ...prev, aiConfig: cfg }));
  };

  const logAgentExecution = (log: Omit<AgentExecutionLog, 'id'>) => {
    setState((prev) => ({
      ...prev,
      agentLogs: [{ ...log, id: generateId('alog') }, ...prev.agentLogs],
      aiAgents: prev.aiAgents.map((ag) =>
        ag.name === log.agentName
          ? { ...ag, executionCount: ag.executionCount + 1, lastExecuted: log.startTime }
          : ag
      ),
    }));
  };

  const simulateNovaSync = (actionLabel: string, scope: string) => {
    setState((prev) => {
      const updatedMappings: NovaPortalMapping[] = prev.novaMappings.map((m) => ({
        ...m,
        mappedRecords: m.localRecords,
        lastSynced: 'Just now (Demo)',
        status: 'Synced',
      }));
      const newLog: NovaPortalSyncLog = {
        id: generateId('nlog'),
        timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
        action: actionLabel,
        scope,
        recordsProcessed: updatedMappings.reduce((acc, m) => acc + m.localRecords, 0),
        status: 'Success (Demo)',
        details: `${actionLabel} simulated locally in Frontend Demo Mode. Zero external API calls made.`,
      };
      return {
        ...prev,
        novaMappings: updatedMappings,
        novaLogs: [newLog, ...prev.novaLogs],
        activityLogs: pushActivity(
          prev,
          'NOVAPORTAL sync simulated',
          prev.currentUser?.name || 'Administrator',
          scope,
          'Sync'
        ),
      };
    });
  };

  const saveProfessorPreferences = (profId: string, prefs: ProfessorPreferences) => {
    setState((prev) => ({
      ...prev,
      professorPreferences: { ...prev.professorPreferences, [profId]: prefs },
    }));
  };

  const addQuestion = (q: QuestionItem) => {
    setState((prev) => ({
      ...prev,
      questionBank: [q, ...prev.questionBank],
    }));
  };

  const addAssessment = (a: Assessment) => {
    setState((prev) => ({
      ...prev,
      assessments: [a, ...prev.assessments],
    }));
  };

  const addAssignment = (a: Assignment) => {
    setState((prev) => ({
      ...prev,
      assignments: [a, ...prev.assignments],
    }));
  };

  const toggleTopicCompletion = (subjectCode: string, topicId: string, topicTitle: string) => {
    setState((prev) => {
      const studentId = prev.currentUser?.staffOrStudentId || 'BCA2025001';
      const existing = prev.studentProgress.find(
        (p) => p.studentId === studentId && p.subjectCode === subjectCode
      );
      if (!existing) {
        return {
          ...prev,
          studentProgress: [
            ...prev.studentProgress,
            {
              studentId,
              studentName: prev.currentUser?.name || 'Arun Kumar',
              programmeCode: prev.currentUser?.programme || 'BCA',
              subjectCode,
              subjectName: subjectCode,
              completedTopicIds: [topicId],
              totalTopics: 5,
              assessmentScore: 78,
              weakTopics: [],
              lastAccessedTopic: topicTitle,
            },
          ],
        };
      }
      const alreadyDone = existing.completedTopicIds.includes(topicId);
      const nextIds = alreadyDone
        ? existing.completedTopicIds.filter((id) => id !== topicId)
        : [...existing.completedTopicIds, topicId];
      return {
        ...prev,
        studentProgress: prev.studentProgress.map((p) =>
          p.studentId === studentId && p.subjectCode === subjectCode
            ? { ...p, completedTopicIds: nextIds, lastAccessedTopic: topicTitle }
            : p
        ),
      };
    });
  };

  const toggleBookmark = (topicId: string) => {
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(topicId)
        ? prev.bookmarks.filter((b) => b !== topicId)
        : [...prev.bookmarks, topicId],
    }));
  };

  const savePersonalNote = (topicId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      personalNotes: { ...prev.personalNotes, [topicId]: note },
    }));
  };

  const completeAssessmentAttempt = (assessmentId: string, scorePct: number) => {
    setState((prev) => {
      const target = prev.assessments.find((a) => a.id === assessmentId);
      const studentId = prev.currentUser?.staffOrStudentId || 'BCA2025001';
      return {
        ...prev,
        assessments: prev.assessments.map((a) =>
          a.id === assessmentId
            ? {
                ...a,
                status: 'Completed',
                attemptScore: scorePct,
                attemptedAt: new Date().toISOString().slice(0, 10),
              }
            : a
        ),
        studentProgress: prev.studentProgress.map((p) =>
          p.studentId === studentId && target && p.subjectCode === target.subjectCode
            ? { ...p, assessmentScore: Math.round((p.assessmentScore + scorePct) / 2) }
            : p
        ),
      };
    });
  };

  const submitAssignment = (assignmentId: string, fileName: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === assignmentId
          ? { ...a, submissionStatus: 'Submitted', submittedFile: fileName }
          : a
      ),
    }));
  };

  const toggleRecommendationAction = (recId: string, actionId: string) => {
    setState((prev) => ({
      ...prev,
      recommendations: prev.recommendations.map((rec) =>
        rec.id === recId
          ? {
              ...rec,
              actions: rec.actions.map((act) =>
                act.id === actionId ? { ...act, done: !act.done } : act
              ),
            }
          : rec
      ),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  return (
    <AppContext.Provider
      value={{
        state,
        loginAsRole,
        logout,
        toggleDarkMode,
        resetDemoData,
        saveInstitution,
        deleteInstitution,
        saveDepartment,
        deleteDepartment,
        saveProgramme,
        deleteProgramme,
        saveAcademicYear,
        saveSemester,
        saveSubject,
        deleteSubject,
        saveProfessor,
        deleteProfessor,
        allocateProfessorToSubject,
        saveStudent,
        bulkImportStudents,
        deleteStudent,
        saveReferenceBook,
        deleteReferenceBook,
        updateCourse,
        addCourse,
        updateContentStatus,
        addContentItem,
        updateContentItem,
        updateAIConfig,
        logAgentExecution,
        simulateNovaSync,
        saveProfessorPreferences,
        addQuestion,
        addAssessment,
        addAssignment,
        toggleTopicCompletion,
        toggleBookmark,
        savePersonalNote,
        completeAssessmentAttempt,
        submitAssignment,
        toggleRecommendationAction,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
