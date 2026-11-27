export type UserRole = 'admin' | 'professor' | 'student';

export type ContentStatus =
  | 'Draft'
  | 'Under Review'
  | 'Approved'
  | 'Published'
  | 'Revised'
  | 'Archived'
  | 'Rejected';

export type ContentType =
  | 'Detailed Study Notes'
  | 'Short Notes'
  | 'PowerPoint Presentation'
  | 'PDF Material'
  | 'Mind Map'
  | 'Topic Summary'
  | 'MCQ Questions'
  | 'Descriptive Questions'
  | 'Flashcards'
  | 'Practical Exercises'
  | 'Case Studies'
  | 'Audio Lesson'
  | 'Video Lesson Script';

export interface AuthUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  staffOrStudentId: string;
  title: string;
  department: string;
  programme?: string;
  semester?: number;
  avatarInitials: string;
}

export interface Institution {
  id: string;
  name: string;
  code: string;
  type: 'University' | 'Autonomous College' | 'Engineering Institute' | 'Management School';
  address: string;
  email: string;
  phone: string;
  website: string;
  logoText: string;
  academicMode: 'Semester' | 'Trimester' | 'Annual';
  gradingScale: '10-Point CGPA' | '4-Point GPA' | 'Percentage';
  status: 'Active' | 'Inactive';
}

export interface Department {
  id: string;
  code: string;
  name: string;
  institutionId: string;
  institutionName: string;
  hodName: string;
  facultyCount: number;
  status: 'Active' | 'Inactive';
}

export interface Programme {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  departmentName: string;
  duration: string;
  type: 'Undergraduate' | 'Postgraduate' | 'Diploma';
  semesters: number;
  enrolledStudents: number;
  status: 'Active' | 'Inactive';
}

export interface AcademicYear {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Upcoming' | 'Archived';
}

export interface Semester {
  id: string;
  number: number;
  name: string;
  academicYearId: string;
  academicYearLabel: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Upcoming' | 'Completed';
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  shortName: string;
  departmentId: string;
  departmentName: string;
  programmeId: string;
  programmeCode: string;
  academicYear: string;
  semester: number;
  credits: number;
  subjectType: 'Core' | 'Elective' | 'Lab' | 'Management Core';
  syllabus: string;
  learningOutcomes: string[];
  allocatedProfessorIds: string[];
  sharedProgrammeCodes?: string[];
  status: 'Active' | 'Draft' | 'Archived';
}

export interface Professor {
  id: string;
  staffId: string;
  name: string;
  email: string;
  designation: string;
  departmentId: string;
  departmentName: string;
  specialization: string;
  allocatedSubjectIds: string[];
  allocatedProgrammes: string[];
  allocatedSemesters: number[];
  status: 'Active' | 'On Leave' | 'Inactive';
}

export interface Student {
  id: string;
  studentId: string;
  name: string;
  email: string;
  programmeId: string;
  programmeCode: string;
  departmentName: string;
  academicYear: string;
  semester: number;
  batch: string;
  section: string;
  enrolledSubjectIds: string[];
  attendancePct: number;
  cgpa: number;
  status: 'Active' | 'Graduated' | 'Suspended';
}

export interface ReferenceBook {
  id: string;
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  edition: string;
  publicationYear: number;
  subjectCode: string;
  programmeCode: string;
  unit: string;
  chapter: string;
  referenceUrl: string;
  fileName: string;
  usageRights: 'Institutional License' | 'Open Educational Resource (CC-BY)' | 'Faculty Reference Only';
  accessPermissions: 'All Enrolled Students' | 'Faculty Only' | 'Programme Restricted';
  sampleExcerpt: string;
}

export interface CourseTopic {
  id: string;
  title: string;
  durationMinutes: number;
  objectives: string[];
  studyNotes: string;
  summary: string;
  examples: string[];
  definitions: { term: string; definition: string }[];
  pptSlides: { title: string; bullets: string[] }[];
  pdfHighlights: string[];
  videoTitle: string;
  videoDuration: string;
  status: ContentStatus;
}

export interface CourseChapter {
  id: string;
  title: string;
  topics: CourseTopic[];
}

export interface CourseUnit {
  id: string;
  unitNumber: number;
  title: string;
  chapters: CourseChapter[];
}

export interface Course {
  id: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  programmeCode: string;
  departmentName: string;
  semester: number;
  professorId: string;
  professorName: string;
  title: string;
  description: string;
  status: 'Published' | 'Draft' | 'Under Review' | 'Archived';
  sharedAccessProgrammes: string[];
  enrolledCount: number;
  units: CourseUnit[];
  updatedAt: string;
}

export interface ContentRevision {
  version: string;
  date: string;
  actor: string;
  action: string;
  note: string;
}

export interface ContentItem {
  id: string;
  title: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  programmeCode: string;
  professorId: string;
  professorName: string;
  unit: string;
  chapter: string;
  topic: string;
  contentType: ContentType;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  language: string;
  generatedDate: string;
  status: ContentStatus;
  body: string;
  reviewComment?: string;
  history: ContentRevision[];
}

export interface ProfessorPreferences {
  professorId: string;
  teachingStyle: 'Conceptual & Theoretical' | 'Practical & Coding-Oriented' | 'Case-Study Driven' | 'Exam & Problem Solving';
  explanationDepth: 'Concise Overview' | 'Balanced Academic' | 'Deep Comprehensive';
  contentLength: 'Short (500–800 words)' | 'Medium (1,200–1,800 words)' | 'Extended (2,500+ words)';
  preferredLanguage: string;
  difficultyLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  includePracticalExamples: boolean;
  diagramPreference: 'Flowcharts & Architecture' | 'UML & Sequence' | 'Code & Memory Diagrams' | 'Minimal Diagrams';
  presentationStyle: 'Visual Bullet Deck' | 'Detailed Lecture Slides' | 'Workshop Lab Deck';
  preferredBookIds: string[];
  customInstructions: string;
}

export interface QuestionItem {
  id: string;
  subjectCode: string;
  subjectName: string;
  unit: string;
  type: 'MCQ' | 'Descriptive';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  bloomLevel: 'Remember' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate';
  marks: number;
  question: string;
  options?: string[];
  correctOptionIndex?: number;
  explanation: string;
  createdBy: string;
}

export interface Assessment {
  id: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  programmeCode: string;
  semester: number;
  professorName: string;
  durationMinutes: number;
  totalMarks: number;
  dueDate: string;
  status: 'Published' | 'Draft' | 'Completed';
  questionIds: string[];
  attemptScore?: number;
  attemptedAt?: string;
}

export interface Assignment {
  id: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  programmeCode: string;
  professorName: string;
  dueDate: string;
  maxMarks: number;
  instructions: string;
  submissionStatus: 'Pending' | 'Submitted' | 'Graded';
  submittedFile?: string;
  grade?: number;
  feedback?: string;
}

export interface AIConfiguration {
  llmModel: string;
  embeddingModel: string;
  vectorDatabase: string;
  ragChunkSize: number;
  ragTopK: number;
  dailyGenerationLimitPerFaculty: number;
  monthlyTokenBudget: string;
  citationEnforcement: boolean;
  hallucinationGuardrail: 'Strict Syllabus Grounded' | 'Balanced Academic' | 'Exploratory';
  autoPlagiarismCheck: boolean;
  promptTemplates: { id: string; name: string; role: string; template: string }[];
}

export interface AIAgent {
  id: string;
  name: string;
  category: 'Curriculum' | 'Content' | 'Pedagogy' | 'Analytics';
  purpose: string;
  status: 'Active' | 'Idle' | 'Maintenance';
  lastExecuted: string;
  executionCount: number;
  mockSuccessRate: number;
  avgLatencyMs: number;
  capabilities: string[];
}

export interface AgentExecutionLog {
  id: string;
  agentName: string;
  task: string;
  initiatedBy: string;
  startTime: string;
  duration: string;
  status: 'Completed' | 'Running' | 'Queued';
  result: string;
}

export interface NovaPortalMapping {
  id: string;
  entity: string;
  sourceSystem: 'NOVAPORTAL ERP' | 'NOVAPORTAL LMS';
  localRecords: number;
  mappedRecords: number;
  lastSynced: string;
  status: 'Synced' | 'Pending Delta' | 'Demo Mode';
}

export interface NovaPortalSyncLog {
  id: string;
  timestamp: string;
  action: string;
  scope: string;
  recordsProcessed: number;
  status: 'Success (Demo)' | 'Warning (Demo)';
  details: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  actor: string;
  target: string;
  timestamp: string;
  category: 'Allocation' | 'Course' | 'Governance' | 'Enrollment' | 'Sync';
}

export interface AppNotification {
  id: string;
  role: UserRole | 'all';
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'warning';
}

export interface StudentProgressRecord {
  studentId: string;
  studentName: string;
  programmeCode: string;
  subjectCode: string;
  subjectName: string;
  completedTopicIds: string[];
  totalTopics: number;
  assessmentScore: number;
  weakTopics: string[];
  lastAccessedTopic: string;
}

export interface RecommendationItem {
  id: string;
  subjectCode: string;
  subjectName: string;
  triggerReason: string;
  unit: string;
  priority: 'High' | 'Medium' | 'Low';
  actions: { id: string; label: string; type: 'notes' | 'video' | 'book' | 'mcq' | 'assessment'; done: boolean }[];
}

export interface CertificateItem {
  id: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  issuedDate: string;
  scorePct: number;
  credentialId: string;
  status: 'Earned' | 'In Progress';
}

export interface PlatformState {
  currentUser: AuthUser | null;
  darkMode: boolean;
  institutions: Institution[];
  departments: Department[];
  programmes: Programme[];
  academicYears: AcademicYear[];
  semesters: Semester[];
  subjects: Subject[];
  professors: Professor[];
  students: Student[];
  courses: Course[];
  referenceBooks: ReferenceBook[];
  contentItems: ContentItem[];
  professorPreferences: Record<string, ProfessorPreferences>;
  questionBank: QuestionItem[];
  assessments: Assessment[];
  assignments: Assignment[];
  aiConfig: AIConfiguration;
  aiAgents: AIAgent[];
  agentLogs: AgentExecutionLog[];
  novaMappings: NovaPortalMapping[];
  novaLogs: NovaPortalSyncLog[];
  activityLogs: ActivityLog[];
  notifications: AppNotification[];
  studentProgress: StudentProgressRecord[];
  recommendations: RecommendationItem[];
  certificates: CertificateItem[];
  bookmarks: string[];
  personalNotes: Record<string, string>;
}
