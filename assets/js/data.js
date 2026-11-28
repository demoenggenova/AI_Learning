(function (global) {
  const STORAGE_KEY = 'edunova_bs_state_v7';

  const DEMO_USERS = {
    admin: {
      id: 'usr-admin-1',
      role: 'admin',
      name: 'Dr. Anand Krishnan',
      email: 'admin@demo.edu',
      staffOrStudentId: 'ADM-001',
      title: 'University Academic Administrator',
      department: 'Academic Governance & ERP',
      initials: 'AK',
    },
    professor: {
      id: 'prof-1',
      role: 'professor',
      name: 'Dr. Priya Sharma',
      email: 'professor@demo.edu',
      staffOrStudentId: 'FAC-1042',
      title: 'Professor & AI Curriculum Lead',
      department: 'Computer Science',
      initials: 'PS',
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
      initials: 'AK',
    },
  };

  function buildInitialState() {
    return {
      currentUser: null,
      darkMode: false,
      institutions: [
        {
          id: 'inst-1',
          name: 'ABC University',
          code: 'ABCU-01',
          type: 'University',
          address: '100 Academic Knowledge Park, Bengaluru 560064',
          email: 'registrar@abcuniversity.edu',
          phone: '+91 80 4120 8800',
          website: 'https://www.abcuniversity.edu',
          logoText: 'ABC',
          academicMode: 'Semester',
          gradingScale: '10-Point CGPA',
          status: 'Active',
        },
        {
          id: 'inst-2',
          name: 'ABC School of Engineering & Technology',
          code: 'ABCU-SET',
          type: 'Engineering Institute',
          address: 'Block B, Innovation Campus, Bengaluru 560064',
          email: 'dean.set@abcuniversity.edu',
          phone: '+91 80 4120 8840',
          website: 'https://set.abcuniversity.edu',
          logoText: 'SET',
          academicMode: 'Semester',
          gradingScale: '10-Point CGPA',
          status: 'Active',
        },
      ],
      departments: [
        { id: 'dept-1', code: 'CS', name: 'Computer Science', institutionName: 'ABC University', hodName: 'Dr. Priya Sharma', facultyCount: 34, status: 'Active' },
        { id: 'dept-2', code: 'IT', name: 'Information Technology', institutionName: 'ABC University', hodName: 'Prof. Rajesh Kumar', facultyCount: 24, status: 'Active' },
        { id: 'dept-3', code: 'MGMT', name: 'Management Studies', institutionName: 'ABC University', hodName: 'Prof. Arun Kumar', facultyCount: 22, status: 'Active' },
        { id: 'dept-4', code: 'COM', name: 'Commerce', institutionName: 'ABC University', hodName: 'Dr. Kavitha Nair', facultyCount: 18, status: 'Active' },
        { id: 'dept-5', code: 'MATH', name: 'Mathematics', institutionName: 'ABC University', hodName: 'Dr. S. Ramanathan', facultyCount: 14, status: 'Active' },
        { id: 'dept-6', code: 'ECE', name: 'Electronics', institutionName: 'ABC School of Engineering & Technology', hodName: 'Dr. Meena Krishnan', facultyCount: 12, status: 'Active' },
        { id: 'dept-7', code: 'MECH', name: 'Mechanical Engineering', institutionName: 'ABC School of Engineering & Technology', hodName: 'Prof. Vikram Rao', facultyCount: 10, status: 'Active' },
        { id: 'dept-8', code: 'CIVIL', name: 'Civil Engineering', institutionName: 'ABC School of Engineering & Technology', hodName: 'Prof. Ananya Deshmukh', facultyCount: 8, status: 'Active' },
      ],
      programmes: [
        { id: 'prog-1', code: 'BCA', name: 'Bachelor of Computer Applications', departmentName: 'Computer Science', duration: '3 Years', type: 'Undergraduate', semesters: 6, enrolledStudents: 940, status: 'Active' },
        { id: 'prog-2', code: 'B.Sc CS', name: 'B.Sc Computer Science', departmentName: 'Computer Science', duration: '3 Years', type: 'Undergraduate', semesters: 6, enrolledStudents: 520, status: 'Active' },
        { id: 'prog-3', code: 'B.Tech CSE', name: 'B.Tech Computer Science & Engineering', departmentName: 'Computer Science', duration: '4 Years', type: 'Undergraduate', semesters: 8, enrolledStudents: 1180, status: 'Active' },
        { id: 'prog-4', code: 'B.Tech IT', name: 'B.Tech Information Technology', departmentName: 'Information Technology', duration: '4 Years', type: 'Undergraduate', semesters: 8, enrolledStudents: 780, status: 'Active' },
        { id: 'prog-5', code: 'MBA', name: 'Master of Business Administration', departmentName: 'Management Studies', duration: '2 Years', type: 'Postgraduate', semesters: 4, enrolledStudents: 640, status: 'Active' },
        { id: 'prog-6', code: 'MCA', name: 'Master of Computer Applications', departmentName: 'Computer Science', duration: '2 Years', type: 'Postgraduate', semesters: 4, enrolledStudents: 410, status: 'Active' },
        { id: 'prog-7', code: 'B.Com', name: 'Bachelor of Commerce', departmentName: 'Commerce', duration: '3 Years', type: 'Undergraduate', semesters: 6, enrolledStudents: 580, status: 'Active' },
        { id: 'prog-8', code: 'M.Sc CS', name: 'M.Sc Computer Science', departmentName: 'Computer Science', duration: '2 Years', type: 'Postgraduate', semesters: 4, enrolledStudents: 320, status: 'Active' },
      ],
      academicYears: [
        { id: 'ay-1', label: '2026–2027', startDate: '2026-07-01', endDate: '2027-05-31', status: 'Active' },
        { id: 'ay-2', label: '2025–2026', startDate: '2025-07-01', endDate: '2026-05-31', status: 'Archived' },
        { id: 'ay-3', label: '2027–2028', startDate: '2027-07-01', endDate: '2028-05-31', status: 'Upcoming' },
      ],
      semesters: [
        { id: 'sem-1', number: 1, name: 'Semester 1 (Odd)', academicYearLabel: '2026–2027', startDate: '2026-07-15', endDate: '2026-11-30', status: 'Completed' },
        { id: 'sem-2', number: 2, name: 'Semester 2 (Even)', academicYearLabel: '2026–2027', startDate: '2026-12-01', endDate: '2027-04-30', status: 'Active' },
        { id: 'sem-3', number: 3, name: 'Semester 3 (Odd)', academicYearLabel: '2026–2027', startDate: '2026-07-15', endDate: '2026-11-30', status: 'Active' },
        { id: 'sem-4', number: 4, name: 'Semester 4 (Even)', academicYearLabel: '2026–2027', startDate: '2027-01-05', endDate: '2027-05-15', status: 'Upcoming' },
      ],
      subjects: [
        {
          id: 'sub-1', code: 'BCA101', name: 'Programming Fundamentals', shortName: 'Prog. Fund.',
          departmentName: 'Computer Science', programmeCode: 'BCA', academicYear: '2026–2027', semester: 1, credits: 4, subjectType: 'Core',
          syllabus: 'Problem solving, Flowcharts, C syntax, Control structures, Functions, Arrays, Pointers, File I/O.',
          learningOutcomes: ['Design structured algorithms using flowcharts and pseudocode.', 'Implement modular programs in C using pointers.'],
          allocatedProfessorIds: ['prof-1'], sharedProgrammeCodes: ['B.Sc CS'], status: 'Active',
        },
        {
          id: 'sub-2', code: 'BCA202', name: 'Data Structures', shortName: 'DSA',
          departmentName: 'Computer Science', programmeCode: 'BCA', academicYear: '2026–2027', semester: 2, credits: 4, subjectType: 'Core',
          syllabus: 'Unit 1: Introduction & Complexity. Unit 2: Arrays & Linked Lists. Unit 3: Stacks & Queues. Unit 4: Trees & AVL. Unit 5: Graphs & Sorting.',
          learningOutcomes: ['Analyze time & space complexity using Big-O notation.', 'Implement Linked Lists, Stacks, Queues, Trees, and Graphs.'],
          allocatedProfessorIds: ['prof-1', 'prof-2'], sharedProgrammeCodes: ['B.Sc CS'], status: 'Active',
        },
        {
          id: 'sub-3', code: 'BCA301', name: 'Database Management Systems', shortName: 'DBMS',
          departmentName: 'Computer Science', programmeCode: 'BCA', academicYear: '2026–2027', semester: 3, credits: 4, subjectType: 'Core',
          syllabus: 'ER Modeling, Relational Algebra, SQL, Normalization (1NF to BCNF), Transactions & Concurrency Control.',
          learningOutcomes: ['Design normalized relational schemas from ER models.', 'Write complex SQL queries and optimize transactions.'],
          allocatedProfessorIds: ['prof-1', 'prof-2'], sharedProgrammeCodes: [], status: 'Active',
        },
        {
          id: 'sub-4', code: 'CS101', name: 'Computer Fundamentals', shortName: 'Comp. Fund.',
          departmentName: 'Computer Science', programmeCode: 'B.Tech CSE', academicYear: '2026–2027', semester: 1, credits: 3, subjectType: 'Core',
          syllabus: 'Number Systems, Boolean Logic, CPU Architecture, Memory Hierarchy, Operating System Basics.',
          learningOutcomes: ['Perform binary and hexadecimal arithmetic.', 'Explain von Neumann execution cycles.'],
          allocatedProfessorIds: ['prof-3'], sharedProgrammeCodes: [], status: 'Active',
        },
        {
          id: 'sub-5', code: 'CS202', name: 'Operating Systems', shortName: 'OS',
          departmentName: 'Computer Science', programmeCode: 'B.Tech CSE', academicYear: '2026–2027', semester: 2, credits: 4, subjectType: 'Core',
          syllabus: 'Process Management, CPU Scheduling, Semaphores, Deadlocks, Virtual Memory & Paging.',
          learningOutcomes: ['Compare CPU scheduling algorithms.', 'Simulate virtual memory page replacement strategies.'],
          allocatedProfessorIds: ['prof-1', 'prof-3'], sharedProgrammeCodes: ['BCA'], status: 'Active',
        },
        {
          id: 'sub-6', code: 'CS301', name: 'Artificial Intelligence', shortName: 'AI',
          departmentName: 'Computer Science', programmeCode: 'B.Tech CSE', academicYear: '2026–2027', semester: 3, credits: 4, subjectType: 'Core',
          syllabus: 'Intelligent Agents, Uninformed & Informed Search (A*), Adversarial Search, Knowledge Representation.',
          learningOutcomes: ['Formulate state-space search problems and apply A*.'],
          allocatedProfessorIds: ['prof-3'], sharedProgrammeCodes: [], status: 'Active',
        },
        {
          id: 'sub-7', code: 'MBA101', name: 'Management Principles', shortName: 'Mgmt. Prin.',
          departmentName: 'Management Studies', programmeCode: 'MBA', academicYear: '2026–2027', semester: 1, credits: 3, subjectType: 'Management Core',
          syllabus: 'Evolution of Management Thought, Strategic Planning, Organizational Design, Leadership & Control.',
          learningOutcomes: ['Apply POLC and SWOT frameworks to enterprise cases.'],
          allocatedProfessorIds: ['prof-4'], sharedProgrammeCodes: [], status: 'Active',
        },
        {
          id: 'sub-8', code: 'MCA201', name: 'Python Programming', shortName: 'Python',
          departmentName: 'Computer Science', programmeCode: 'MCA', academicYear: '2026–2027', semester: 2, credits: 4, subjectType: 'Core',
          syllabus: 'Pythonic Data Structures, OOP, Decorators, Generators, NumPy/Pandas Data Pipelines.',
          learningOutcomes: ['Build idiomatic Python pipelines with generators and decorators.'],
          allocatedProfessorIds: ['prof-1'], sharedProgrammeCodes: ['BCA'], status: 'Active',
        },
      ],
      professors: [
        { id: 'prof-1', staffId: 'FAC-1042', name: 'Dr. Priya Sharma', email: 'professor@demo.edu', designation: 'Professor & AI Curriculum Lead', departmentName: 'Computer Science', specialization: 'Data Structures, Python & AI', allocatedSubjectIds: ['sub-1', 'sub-2', 'sub-3', 'sub-5', 'sub-8'], allocatedProgrammes: ['BCA', 'B.Tech CSE', 'MCA'], allocatedSemesters: [1, 2, 3], status: 'Active' },
        { id: 'prof-2', staffId: 'FAC-1088', name: 'Prof. Rajesh Kumar', email: 'rajesh.kumar@abcuniversity.edu', designation: 'Associate Professor', departmentName: 'Information Technology', specialization: 'Database Internals & Distributed Systems', allocatedSubjectIds: ['sub-2', 'sub-3'], allocatedProgrammes: ['BCA', 'B.Tech IT'], allocatedSemesters: [2, 3], status: 'Active' },
        { id: 'prof-3', staffId: 'FAC-1105', name: 'Dr. Meena Krishnan', email: 'meena.krishnan@abcuniversity.edu', designation: 'Professor', departmentName: 'Computer Science', specialization: 'Operating Systems & AI', allocatedSubjectIds: ['sub-4', 'sub-5', 'sub-6'], allocatedProgrammes: ['B.Tech CSE'], allocatedSemesters: [1, 2, 3], status: 'Active' },
        { id: 'prof-4', staffId: 'FAC-1140', name: 'Prof. Arun Kumar', email: 'arun.faculty@abcuniversity.edu', designation: 'Senior Professor of Management', departmentName: 'Management Studies', specialization: 'Strategic Management & MIS', allocatedSubjectIds: ['sub-7'], allocatedProgrammes: ['MBA'], allocatedSemesters: [1, 2], status: 'Active' },
      ],
      students: [
        { id: 'stu-1', studentId: 'BCA2025001', name: 'Arun Kumar', email: 'student@demo.edu', programmeCode: 'BCA', departmentName: 'Computer Applications', academicYear: '2026–2027', semester: 2, batch: '2025–2028', section: 'A', enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3', 'sub-5', 'sub-8'], attendancePct: 91, cgpa: 8.4, status: 'Active' },
        { id: 'stu-2', studentId: 'BCA2025014', name: 'Priya Devi', email: 'priya.devi@abcuniversity.edu', programmeCode: 'BCA', departmentName: 'Computer Applications', academicYear: '2026–2027', semester: 2, batch: '2025–2028', section: 'A', enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3', 'sub-5'], attendancePct: 94, cgpa: 8.9, status: 'Active' },
        { id: 'stu-3', studentId: 'CSE2025022', name: 'Karthik S.', email: 'karthik.s@abcuniversity.edu', programmeCode: 'B.Tech CSE', departmentName: 'Computer Science', academicYear: '2026–2027', semester: 2, batch: '2025–2029', section: 'B', enrolledSubjectIds: ['sub-4', 'sub-5', 'sub-6'], attendancePct: 86, cgpa: 7.9, status: 'Active' },
        { id: 'stu-4', studentId: 'BCA2025031', name: 'Divya R.', email: 'divya.r@abcuniversity.edu', programmeCode: 'BCA', departmentName: 'Computer Applications', academicYear: '2026–2027', semester: 2, batch: '2025–2028', section: 'B', enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3'], attendancePct: 88, cgpa: 8.2, status: 'Active' },
        { id: 'stu-5', studentId: 'MBA2026008', name: 'Rohan Malhotra', email: 'rohan.m@abcuniversity.edu', programmeCode: 'MBA', departmentName: 'Management Studies', academicYear: '2026–2027', semester: 1, batch: '2026–2028', section: 'A', enrolledSubjectIds: ['sub-7'], attendancePct: 90, cgpa: 8.5, status: 'Active' },
      ],
      referenceBooks: [
        { id: 'book-1', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein', publisher: 'MIT Press', isbn: '978-0262046305', edition: '4th Edition', publicationYear: 2022, subjectCode: 'BCA202', programmeCode: 'BCA', unit: 'Unit 2 & Unit 5', chapter: 'Ch. 10 Elementary Data Structures', referenceUrl: 'https://library.abcuniversity.edu/refs/clrs-4e', fileName: 'CLRS_Ch10_Linked_Lists_Summary.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Chapter 10 introduces stacks, queues, and doubly linked lists using sentinel nodes to simplify insertion and deletion in O(1) time.' },
        { id: 'book-2', title: 'Data Structures and Algorithms', author: 'Alfred V. Aho, John E. Hopcroft, Jeffrey D. Ullman', publisher: 'Pearson', isbn: '978-0201000238', edition: 'Reprint Edition', publicationYear: 2020, subjectCode: 'BCA202', programmeCode: 'BCA', unit: 'Unit 1 & Unit 4', chapter: 'Ch. 3 Trees & ADT Specifications', referenceUrl: 'https://library.abcuniversity.edu/refs/aho-dsa', fileName: 'Aho_Unit1_ADT_Reference_Guide.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Defines Abstract Data Types (ADTs) as mathematical models separating logical contracts from storage layout.' },
        { id: 'book-3', title: 'Database System Concepts', author: 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan', publisher: 'McGraw-Hill', isbn: '978-0078022159', edition: '7th Edition', publicationYear: 2019, subjectCode: 'BCA301', programmeCode: 'BCA', unit: 'Unit 2 & Unit 3', chapter: 'Ch. 7 Relational Database Design', referenceUrl: 'https://library.abcuniversity.edu/refs/silberschatz-db', fileName: 'Silberschatz_Normalization_Notes.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Explains lossless-join decomposition, dependency preservation, and transforming schemas into 3NF and BCNF.' },
        { id: 'book-4', title: 'Computer Networking – A Top-Down Approach', author: 'James F. Kurose, Keith W. Ross', publisher: 'Pearson', isbn: '978-0136681557', edition: '8th Edition', publicationYear: 2021, subjectCode: 'CS202', programmeCode: 'B.Tech CSE', unit: 'Unit 4', chapter: 'Ch. 1 Protocol Layers', referenceUrl: 'https://library.abcuniversity.edu/refs/kurose-ross', fileName: 'Kurose_TopDown_Protocol_Primer.pdf', usageRights: 'Institutional License', accessPermissions: 'Programme Restricted', sampleExcerpt: 'Illustrative Summary: Contrasts top-down application-layer pedagogy with socket APIs to explain OS network I/O multiplexing.' },
        { id: 'book-5', title: 'Artificial Intelligence: A Modern Approach', author: 'Stuart Russell, Peter Norvig', publisher: 'Pearson', isbn: '978-0134610993', edition: '4th Edition', publicationYear: 2021, subjectCode: 'CS301', programmeCode: 'B.Tech CSE', unit: 'Unit 1 & Unit 2', chapter: 'Ch. 3 Solving Problems by Searching', referenceUrl: 'https://library.abcuniversity.edu/refs/aima-4e', fileName: 'AIMA_Ch3_Heuristic_Search.pdf', usageRights: 'Faculty Reference Only', accessPermissions: 'Programme Restricted', sampleExcerpt: 'Illustrative Summary: Formalizes PEAS task environments, admissible heuristics, and A* graph search optimality proofs.' },
        { id: 'book-6', title: 'Management Information Systems', author: 'Kenneth C. Laudon, Jane P. Laudon', publisher: 'Pearson', isbn: '978-0135191798', edition: '17th Edition', publicationYear: 2022, subjectCode: 'MBA101', programmeCode: 'MBA', unit: 'Unit 1', chapter: 'Ch. 2 Global E-Business & Collaboration', referenceUrl: 'https://library.abcuniversity.edu/refs/laudon-mis', fileName: 'Laudon_Enterprise_MIS_Overview.pdf', usageRights: 'Institutional License', accessPermissions: 'Programme Restricted', sampleExcerpt: 'Illustrative Summary: Examines how enterprise ERP, SCM, and decision-support systems align workflows with executive strategy.' },
        { id: 'book-7', title: 'Fluent Python', author: 'Luciano Ramalho', publisher: 'O’Reilly Media', isbn: '978-1492056355', edition: '2nd Edition', publicationYear: 2022, subjectCode: 'MCA201', programmeCode: 'MCA', unit: 'Unit 1', chapter: 'Ch. 17 Iterators, Generators & Classic Coroutines', referenceUrl: 'https://library.abcuniversity.edu/refs/fluent-python', fileName: 'FluentPython_Generators_Summary.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Explains lazy evaluation with yield, generator expressions, and memory-constant streaming pipelines in Python 3.' },
        { id: 'book-8', title: 'Operating System Concepts', author: 'Abraham Silberschatz, Peter B. Galvin, Greg Gagne', publisher: 'Wiley', isbn: '978-1119800361', edition: '10th Edition', publicationYear: 2021, subjectCode: 'CS202', programmeCode: 'B.Tech CSE', unit: 'Unit 1', chapter: 'Ch. 5 CPU Scheduling', referenceUrl: 'https://library.abcuniversity.edu/refs/osc-10e', fileName: 'Silberschatz_OS_Scheduling_Guide.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Compares FCFS, SJF, Priority, and Round-Robin CPU schedulers using Gantt charts, waiting time, and turnaround metrics.' },
      ],
      courses: [
        {
          id: 'crs-bca101', subjectCode: 'BCA101', subjectName: 'Programming Fundamentals', programmeCode: 'BCA', semester: 1, professorId: 'prof-1', professorName: 'Dr. Priya Sharma',
          title: 'Structured Programming in C & Problem Solving',
          description: 'Algorithms, flowcharts, control structures, functions, arrays, pointers, and file I/O.',
          status: 'Published', sharedAccessProgrammes: ['BCA', 'B.Sc CS'], enrolledCount: 130,
          units: [
            {
              id: 'pf-u1', unitNumber: 1, title: 'Unit 1: Problem Solving & C Basics',
              topics: [
                { id: 'top-pf-1', title: 'Algorithms & Flowcharts', duration: 25, objectives: ['Design structured flowcharts before coding.'], notes: 'Flowcharts visually map conditional branches and loop invariants before syntax translation.', summary: 'Visual algorithm design.', examples: ['Euclidean GCD flowchart'], definitions: [{ term: 'Flowchart', definition: 'Diagrammatic representation of program control flow.' }], video: 'Lecture 1.1: Algorithms & Flowcharts (13:00)' },
                { id: 'top-pf-2', title: 'Pointers & Memory Addresses', duration: 30, objectives: ['Use address-of (&) and dereference (*) operators safely.'], notes: 'Pointers store virtual memory addresses enabling pass-by-reference and dynamic heap structures.', summary: 'Direct memory indirection in C.', examples: ['void swap(int *a, int *b)'], definitions: [{ term: 'Pointer', definition: 'Variable holding the memory address of another value.' }], video: 'Lecture 1.2: Mastering C Pointers (17:10)' },
              ],
            },
          ],
        },
        {
          id: 'crs-bca202',
          subjectCode: 'BCA202',
          subjectName: 'Data Structures',
          programmeCode: 'BCA',
          semester: 2,
          professorId: 'prof-1',
          professorName: 'Dr. Priya Sharma',
          title: 'Data Structures & Algorithmic Problem Solving',
          description: 'Core linear & non-linear data structures, Big-O complexity, Linked Lists, Stacks, Queues, Trees, and Graphs.',
          status: 'Published',
          sharedAccessProgrammes: ['BCA', 'B.Sc CS'],
          enrolledCount: 120,
          units: [
            {
              id: 'u1', unitNumber: 1, title: 'Unit 1: Introduction to Data Structures',
              topics: [
                { id: 'top-dsa-1', title: 'Basic Concepts', duration: 25, objectives: ['Classify primitive vs non-primitive structures.'], notes: 'A data structure organizes and stores data efficiently in memory. Primitive structures map directly to CPU instructions; non-primitive structures arrange elements linearly (arrays, lists) or hierarchically (trees, graphs).', summary: 'Data structures bridge logical problem models and memory layout.', examples: ['Student attendance register indexed by roll number → Array O(1).'], definitions: [{ term: 'Data Structure', definition: 'Logical model of organizing data with well-defined operations.' }], video: 'Lecture 1.1: Data Structure Taxonomy (14:20)' },
                { id: 'top-dsa-2', title: 'Types of Data Structures', duration: 20, objectives: ['Compare static vs dynamic memory allocation.'], notes: 'Static structures fix size at compile time with contiguous memory. Dynamic structures grow on the heap via pointers.', summary: 'Static excels at O(1) indexing; dynamic handles fluctuating sizes.', examples: ['Fixed 7-day timetable (Static) vs Waitlist Queue (Dynamic).'], definitions: [{ term: 'Dynamic Allocation', definition: 'Runtime heap allocation connected via pointers.' }], video: 'Lecture 1.2: Static vs Dynamic Structures (11:45)' },
                { id: 'top-dsa-3', title: 'Abstract Data Types', duration: 30, objectives: ['Separate ADT interface from concrete storage.'], notes: 'An Abstract Data Type (ADT) specifies supported operations and preconditions without dictating physical memory representation.', summary: 'ADTs enforce clean encapsulation and swappable implementations.', examples: ['List ADT backed by ArrayList or LinkedList.'], definitions: [{ term: 'ADT', definition: 'Mathematical behavior specification from user perspective.' }], video: 'Lecture 1.3: Designing Clean ADTs (16:05)' },
                { id: 'top-dsa-4', title: 'Algorithm Complexity', duration: 35, objectives: ['Compute Big-O, Omega, and Theta bounds.'], notes: 'Asymptotic analysis measures scaling as input n grows: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).', summary: 'Big-O predicts algorithm scalability independently of hardware.', examples: ['Binary Search O(log n) vs nested pairwise scan O(n²).'], definitions: [{ term: 'Big-O Notation', definition: 'Asymptotic upper bound f(n) ≤ c·g(n) for n ≥ n₀.' }], video: 'Lecture 1.4: Mastering Big-O Bounds (19:30)' },
              ],
            },
            {
              id: 'u2', unitNumber: 2, title: 'Unit 2: Arrays and Linked Lists',
              topics: [
                { id: 'top-dsa-5', title: 'Arrays', duration: 25, objectives: ['Compute row-major address offsets.'], notes: 'Contiguous memory allows O(1) offset addressing: Addr(A[i]) = Base + i × size. Mid-array insertion takes O(n) shifts.', summary: 'Unmatched cache locality and O(1) reads.', examples: ['Addr(A[4]) = 1000 + 4×4 = 1016.'], definitions: [{ term: 'Row-Major Order', definition: '2D matrix storage layout storing rows contiguously.' }], video: 'Lecture 2.1: Array Memory Arithmetic (13:40)' },
                { id: 'top-dsa-6', title: 'Singly Linked Lists', duration: 35, objectives: ['Trace head, middle, and tail pointer insertions.'], notes: 'Nodes hold data + next pointer. Head insert: newNode.next = head; head = newNode in O(1) time. Always link newNode.next before moving head!', summary: 'O(1) head insert/delete with O(n) sequential search.', examples: ['newNode.next = head; head = newNode;'], definitions: [{ term: 'Head Pointer', definition: 'Reference to the first node (NULL if empty).' }], video: 'Lecture 2.2: Singly Linked Lists Step-by-Step (18:15)' },
                { id: 'top-dsa-7', title: 'Doubly Linked Lists', duration: 30, objectives: ['Implement bidirectional prev/next traversal.'], notes: 'Each node stores prev, data, and next pointers, allowing O(1) removal of any known node reference.', summary: 'Powers LRU Caches and browser history navigation.', examples: ['HashMap + Doubly Linked List LRU Cache.'], definitions: [{ term: 'Sentinel Node', definition: 'Dummy header/trailer eliminating NULL edge checks.' }], video: 'Lecture 2.3: Doubly Linked Lists & LRU Cache (15:50)' },
                { id: 'top-dsa-8', title: 'Circular Linked Lists', duration: 25, objectives: ['Model round-robin scheduling via tail pointer.'], notes: 'The last node points back to head instead of NULL. A tail pointer enables O(1) front and rear insertion.', summary: 'Ideal for OS Round-Robin CPU time slicing.', examples: ['do { curr = curr.next; } while (curr !== head);'], definitions: [{ term: 'Circular Invariant', definition: 'tail.next always references head in non-empty lists.' }], video: 'Lecture 2.4: Circular Lists in OS Scheduling (12:10)' },
              ],
            },
            {
              id: 'u3', unitNumber: 3, title: 'Unit 3: Stacks and Queues',
              topics: [
                { id: 'top-dsa-9', title: 'Stack Operations', duration: 25, objectives: ['Implement Push, Pop, Peek in O(1).'], notes: 'LIFO discipline: Push and Pop occur at TOP in O(1). Powers call stacks, recursion, and postfix evaluation.', summary: 'Backbone of recursion and syntax parsing.', examples: ['Postfix: 5 3 + 2 * = 16'], definitions: [{ term: 'Stack Underflow', definition: 'Popping when top == -1 (empty stack).' }], video: 'Lecture 3.1: Stack Internals (15:20)' },
                { id: 'top-dsa-10', title: 'Queue Operations', duration: 25, objectives: ['Diagnose false overflow in linear array queues.'], notes: 'FIFO ordering: enqueue at REAR, dequeue at FRONT.', summary: 'Fair arrival ordering for print jobs and BFS.', examples: ['Campus print spooler FIFO queue.'], definitions: [{ term: 'False Overflow', definition: 'REAR reaches MAX-1 while slots before FRONT are free.' }], video: 'Lecture 3.2: FIFO Queues (12:55)' },
                { id: 'top-dsa-11', title: 'Circular Queue', duration: 25, objectives: ['Wrap indices using (rear + 1) % N.'], notes: 'Ring buffer reclaims freed array slots via modulo wrap-around.', summary: 'Eliminates false overflow in O(1) time.', examples: ['Audio streaming ring buffer.'], definitions: [{ term: 'Ring Buffer', definition: 'Fixed-size circular queue wrapping end to index 0.' }], video: 'Lecture 3.3: Ring Buffers (13:30)' },
                { id: 'top-dsa-12', title: 'Applications', duration: 20, objectives: ['Apply Deques & Priority Queues.'], notes: 'Deques support O(1) insert/remove at both ends; Priority Queues dispatch highest-priority tasks first.', summary: 'Generalizes LIFO/FIFO to real-time scheduling.', examples: ['Sliding Window Maximum using Monotonic Deque.'], definitions: [{ term: 'Deque', definition: 'Double-ended queue.' }], video: 'Lecture 3.4: Queue Variants (11:15)' },
              ],
            },
            {
              id: 'u4', unitNumber: 4, title: 'Unit 4: Trees',
              topics: [
                { id: 'top-dsa-13', title: 'Binary Trees', duration: 25, objectives: ['Distinguish Full, Complete, and Perfect trees.'], notes: 'Every node has at most 2 children. Level L holds at most 2^L nodes.', summary: 'Hierarchical branching with max 2 children.', examples: ['Expression tree for (a + b) * c.'], definitions: [{ term: 'Complete Binary Tree', definition: 'All levels full except possibly last, filled left-to-right.' }], video: 'Lecture 4.1: Binary Tree Foundations (14:10)' },
                { id: 'top-dsa-14', title: 'Binary Search Trees', duration: 30, objectives: ['Maintain left < root < right ordering invariant.'], notes: 'Achieves O(log n) search when balanced; degrades to O(n) if skewed.', summary: 'Ordered tree enabling logarithmic search.', examples: ['3-case BST deletion (leaf, 1 child, inorder successor).'], definitions: [{ term: 'Inorder Successor', definition: 'Smallest key in right subtree.' }], video: 'Lecture 4.2: BST Operations (17:00)' },
                { id: 'top-dsa-15', title: 'Tree Traversal', duration: 25, objectives: ['Trace Preorder, Inorder, Postorder, BFS.'], notes: 'Inorder on BST yields sorted keys; Postorder safely frees subtrees.', summary: 'Visits all n nodes systematically in O(n).', examples: ['Level-order BFS using FIFO Queue.'], definitions: [{ term: 'Level-Order', definition: 'Depth-by-depth BFS traversal.' }], video: 'Lecture 4.3: Tree Traversals (14:50)' },
                { id: 'top-dsa-16', title: 'AVL Trees', duration: 35, objectives: ['Apply LL, RR, LR, RL rotations.'], notes: 'Self-balancing BST keeping |BF| ≤ 1 via O(log n) single or double rotations.', summary: 'Guarantees O(log n) worst-case lookup.', examples: ['LR imbalance → Left-rotate child, Right-rotate parent.'], definitions: [{ term: 'Balance Factor', definition: 'height(left) - height(right).' }], video: 'Lecture 4.4: AVL Rotations (20:15)' },
              ],
            },
            {
              id: 'u5', unitNumber: 5, title: 'Unit 5: Graphs and Sorting',
              topics: [
                { id: 'top-dsa-17', title: 'Graph Representation', duration: 25, objectives: ['Compare Adjacency Matrix vs List.'], notes: 'Matrix uses O(V²) space with O(1) edge check; List uses O(V+E) space for sparse networks.', summary: 'Choose Matrix for dense graphs, List for sparse.', examples: ['Course prerequisite DAG adjacency list.'], definitions: [{ term: 'Adjacency List', definition: 'Array of neighbor lists per vertex.' }], video: 'Lecture 5.1: Modeling Graphs (13:45)' },
                { id: 'top-dsa-18', title: 'Graph Traversal', duration: 30, objectives: ['Implement BFS & DFS in O(V+E).'], notes: 'BFS finds shortest unweighted paths via Queue; DFS detects cycles via Stack/Recursion.', summary: 'BFS = Queue shortest hops; DFS = Stack/Cycles.', examples: ['Degrees-of-separation BFS finder.'], definitions: [{ term: 'Visited Set', definition: 'Prevents revisiting cycles.' }], video: 'Lecture 5.2: BFS & DFS (16:40)' },
                { id: 'top-dsa-19', title: 'Sorting Algorithms', duration: 35, objectives: ['Compare Merge Sort, Quick Sort, Insertion Sort.'], notes: 'Merge Sort guarantees O(n log n) stable sorting; Quick Sort sorts in-place in O(n log n) avg.', summary: 'Balance stability, worst-case bounds, and memory.', examples: ['Stable Merge Sort on student GPA transcripts.'], definitions: [{ term: 'Stable Sort', definition: 'Preserves order of equal-key items.' }], video: 'Lecture 5.3: Divide & Conquer Sorts (18:20)' },
                { id: 'top-dsa-20', title: 'Searching Algorithms', duration: 20, objectives: ['Apply Binary Search & Hashing.'], notes: 'Binary Search runs in O(log n) on sorted arrays; Hashing offers O(1) average lookup.', summary: 'Sorted Binary Search O(log n) vs Hash O(1).', examples: ['Search 5,000 sorted roll numbers in ≤13 steps.'], definitions: [{ term: 'Binary Search', definition: 'Halving [low, high] interval each comparison.' }], video: 'Lecture 5.4: Fast Searching (12:30)' },
              ],
            },
          ],
        },
        {
          id: 'crs-bca301', subjectCode: 'BCA301', subjectName: 'Database Management Systems', programmeCode: 'BCA', semester: 3, professorId: 'prof-2', professorName: 'Prof. Rajesh Kumar',
          title: 'Relational Databases, SQL & Transaction Systems',
          description: 'ER diagrams, Relational Algebra, 1NF–BCNF Normalization, SQL Joins, and ACID transactions.',
          status: 'Published', sharedAccessProgrammes: ['BCA'], enrolledCount: 112,
          units: [
            {
              id: 'dbms-u1', unitNumber: 1, title: 'Unit 1: DBMS Architecture & ER Modeling',
              topics: [
                { id: 'top-dbms-1', title: 'Three-Schema Architecture', duration: 25, objectives: ['Explain External, Conceptual, Internal tiers.'], notes: 'ANSI-SPARC architecture isolates user views from physical storage for data independence.', summary: 'Separates logical schema from storage changes.', examples: ['Adding B+ Tree index without changing SQL.'], definitions: [{ term: 'Data Independence', definition: 'Modify lower schema without breaking upper levels.' }], video: 'Lecture 1.1: DBMS Architecture (14:00)' },
                { id: 'top-dbms-2', title: 'ER Diagrams', duration: 30, objectives: ['Model entities and M:N cardinalities.'], notes: 'ER diagrams capture entities, attributes, weak entities, and relationships.', summary: 'Visual blueprint before SQL DDL creation.', examples: ['Student (M) — Enrolls — (N) Subject.'], definitions: [{ term: 'Weak Entity', definition: 'Depends on owner entity key.' }], video: 'Lecture 1.2: University ER Modeling (16:25)' },
              ],
            },
            {
              id: 'dbms-u2', unitNumber: 2, title: 'Unit 2: Normalization & SQL',
              topics: [
                { id: 'top-dbms-3', title: '1NF, 2NF, 3NF & BCNF', duration: 35, objectives: ['Eliminate anomalies using functional dependencies.'], notes: '3NF eliminates transitive dependencies; BCNF ensures every determinant is a superkey.', summary: 'Removes redundancy and update anomalies.', examples: ['Decomposing StudentDept into Student and Department.'], definitions: [{ term: 'BCNF', definition: 'Every non-trivial FD X→Y has superkey X.' }], video: 'Lecture 2.1: Normalization Mastery (18:50)' },
              ],
            },
          ],
        },
        {
          id: 'crs-cs202', subjectCode: 'CS202', subjectName: 'Operating Systems', programmeCode: 'B.Tech CSE', semester: 2, professorId: 'prof-3', professorName: 'Dr. Meena Krishnan',
          title: 'Operating Systems Internals & Concurrency',
          description: 'Process lifecycle, CPU scheduling, synchronization, deadlocks, and virtual memory paging (Shared with BCA).',
          status: 'Published', sharedAccessProgrammes: ['B.Tech CSE', 'BCA'], enrolledCount: 145,
          units: [
            {
              id: 'os-u1', unitNumber: 1, title: 'Unit 1: Process Management & CPU Scheduling',
              topics: [
                { id: 'top-os-1', title: 'Process States & PCB', duration: 25, objectives: ['Trace Ready, Running, Waiting transitions.'], notes: 'PCB holds PID, PC, registers, and memory bounds for kernel context switching.', summary: 'Enables preemptive multitasking.', examples: ['Timer interrupt context switch.'], definitions: [{ term: 'PCB', definition: 'Kernel struct capturing process execution state.' }], video: 'Lecture 1.1: Inside the PCB (14:15)' },
                { id: 'top-os-2', title: 'CPU Scheduling Algorithms', duration: 30, objectives: ['Compare FCFS, SJF, and Round-Robin.'], notes: 'SJF minimizes average wait; Round-Robin ensures interactive fairness with quantum q.', summary: 'Balances throughput vs responsiveness.', examples: ['Gantt trace with quantum q=4ms.'], definitions: [{ term: 'Convoy Effect', definition: 'Short jobs stuck behind long job in FCFS.' }], video: 'Lecture 1.2: Scheduling (17:30)' },
              ],
            },
          ],
        },
        {
          id: 'crs-mca201', subjectCode: 'MCA201', subjectName: 'Python Programming', programmeCode: 'MCA', semester: 2, professorId: 'prof-1', professorName: 'Dr. Priya Sharma',
          title: 'Modern Python Programming & Data Pipelines',
          description: 'Generators, decorators, OOP, and Pandas/NumPy data processing (Shared with BCA).',
          status: 'Published', sharedAccessProgrammes: ['MCA', 'BCA'], enrolledCount: 95,
          units: [
            {
              id: 'py-u1', unitNumber: 1, title: 'Unit 1: Pythonic Constructs',
              topics: [
                { id: 'top-py-1', title: 'Generators & Lazy Evaluation', duration: 25, objectives: ['Stream files in O(1) RAM using yield.'], notes: 'Generators suspend execution between next() calls without buffering entire lists.', summary: 'Memory-efficient streaming pipelines.', examples: ['yield line.strip()'], definitions: [{ term: 'Lazy Evaluation', definition: 'Compute values only when iterated.' }], video: 'Lecture 1.1: Python Generators (13:10)' },
              ],
            },
          ],
        },
        {
          id: 'crs-cs301', subjectCode: 'CS301', subjectName: 'Artificial Intelligence', programmeCode: 'B.Tech CSE', semester: 3, professorId: 'prof-3', professorName: 'Dr. Meena Krishnan',
          title: 'Artificial Intelligence: Search & Knowledge Systems',
          description: 'B.Tech CSE exclusive core course on intelligent agents and A* heuristic search.',
          status: 'Published', sharedAccessProgrammes: ['B.Tech CSE'], enrolledCount: 110,
          units: [
            {
              id: 'ai-u1', unitNumber: 1, title: 'Unit 1: Intelligent Agents & A*',
              topics: [
                { id: 'top-ai-1', title: 'PEAS & A* Heuristic Search', duration: 30, objectives: ['Prove A* admissibility.'], notes: 'A* combines f(n) = g(n) + h(n) with admissible heuristics.', summary: 'Optimal informed graph search.', examples: ['Euclidean distance campus navigation.'], definitions: [{ term: 'Admissible Heuristic', definition: 'Never overestimates true goal cost.' }], video: 'Lecture 1.1: A* Search (16:15)' },
              ],
            },
          ],
        },
      ],
      contentItems: [
        { id: 'cnt-1', title: 'Unit 2: Singly Linked Lists — Pointer Mechanics & Edge Cases', subjectCode: 'BCA202', subjectName: 'Data Structures', programmeCode: 'BCA', professorId: 'prof-1', professorName: 'Dr. Priya Sharma', unit: 'Unit 2', topic: 'Singly Linked Lists', contentType: 'Detailed Study Notes', difficulty: 'Intermediate', generatedDate: '2026-11-25', status: 'Published', body: 'Complete lecture guide covering Node struct layout, O(1) head insertion, O(n) tail deletion, and Floyd cycle detection with dry-run pointer traces.', reviewComment: 'Approved — aligned with CLRS Ch. 10.', history: [{ version: 'v1.0', date: '2026-11-24', actor: 'Dr. Priya Sharma', action: 'Generated Draft' }, { version: 'v1.1', date: '2026-11-25', actor: 'Academic Admin', action: 'Approved & Published' }] },
        { id: 'cnt-2', title: 'Unit 4: AVL Trees — Rotation Cheat Sheet', subjectCode: 'BCA202', subjectName: 'Data Structures', programmeCode: 'BCA', professorId: 'prof-1', professorName: 'Dr. Priya Sharma', unit: 'Unit 4', topic: 'AVL Trees', contentType: 'PowerPoint Presentation', difficulty: 'Advanced', generatedDate: '2026-11-26', status: 'Under Review', body: '14-slide visual deck illustrating LL, RR, LR, and RL AVL tree rotations with balance factor recalculation.', reviewComment: '', history: [{ version: 'v1.0', date: '2026-11-26', actor: 'Dr. Priya Sharma', action: 'Submitted for Review' }] },
        { id: 'cnt-3', title: 'Unit 2: BCNF Normalization Case Studies', subjectCode: 'BCA301', subjectName: 'Database Management Systems', programmeCode: 'BCA', professorId: 'prof-2', professorName: 'Prof. Rajesh Kumar', unit: 'Unit 2', topic: '1NF, 2NF, 3NF & BCNF', contentType: 'Case Studies', difficulty: 'Intermediate', generatedDate: '2026-11-26', status: 'Approved', body: 'Three university ERP decomposition cases contrasting 3NF dependency preservation against BCNF.', reviewComment: 'Cleared for release.', history: [{ version: 'v1.0', date: '2026-11-26', actor: 'Academic Admin', action: 'Approved' }] },
        { id: 'cnt-4', title: 'Unit 5: Graph Traversal Flashcards', subjectCode: 'BCA202', subjectName: 'Data Structures', programmeCode: 'BCA', professorId: 'prof-1', professorName: 'Dr. Priya Sharma', unit: 'Unit 5', topic: 'Graph Traversal', contentType: 'Flashcards', difficulty: 'Beginner', generatedDate: '2026-11-27', status: 'Draft', body: '20 rapid-recall flashcards comparing Queue-based BFS and Stack-based DFS.', reviewComment: '', history: [{ version: 'v1.0', date: '2026-11-27', actor: 'Dr. Priya Sharma', action: 'Saved Draft' }] },
        { id: 'cnt-5', title: 'Unit 1: CPU Scheduling Numerical Set', subjectCode: 'CS202', subjectName: 'Operating Systems', programmeCode: 'B.Tech CSE', professorId: 'prof-3', professorName: 'Dr. Meena Krishnan', unit: 'Unit 1', topic: 'CPU Scheduling Algorithms', contentType: 'Practical Exercises', difficulty: 'Intermediate', generatedDate: '2026-11-24', status: 'Published', body: 'Worked Gantt chart exercises for SJF, Priority with Aging, and Round-Robin q=3ms with average waiting time proofs.', reviewComment: 'Approved for B.Tech CSE and BCA shared cohort.', history: [{ version: 'v1.0', date: '2026-11-24', actor: 'Dr. Meena Krishnan', action: 'Published' }] },
        { id: 'cnt-6', title: 'Unit 1: Python Decorators Quick Summary', subjectCode: 'MCA201', subjectName: 'Python Programming', programmeCode: 'MCA', professorId: 'prof-1', professorName: 'Dr. Priya Sharma', unit: 'Unit 1', topic: 'Generators & Lazy Evaluation', contentType: 'Short Notes', difficulty: 'Intermediate', generatedDate: '2026-11-20', status: 'Rejected', body: 'Initial draft missing @functools.wraps explanation.', reviewComment: 'Rejected: Please add functools.wraps example and CO-1 tag.', history: [{ version: 'v1.1', date: '2026-11-21', actor: 'Academic Admin', action: 'Rejected' }] },
        { id: 'cnt-7', title: 'Unit 1: ER-to-Relational Schema Mapping Guide', subjectCode: 'BCA301', subjectName: 'Database Management Systems', programmeCode: 'BCA', professorId: 'prof-2', professorName: 'Prof. Rajesh Kumar', unit: 'Unit 1', topic: 'ER Diagrams', contentType: 'Detailed Study Notes', difficulty: 'Intermediate', generatedDate: '2026-11-25', status: 'Published', body: 'Step-by-step rules for converting strong entities, weak entities, 1:N, and M:N relationships into normalized SQL DDL tables.', reviewComment: 'Approved by Academic Governance.', history: [{ version: 'v1.0', date: '2026-11-25', actor: 'Academic Admin', action: 'Published' }] },
        { id: 'cnt-8', title: 'Unit 1: Python Generators & Memory-Safe Streams', subjectCode: 'MCA201', subjectName: 'Python Programming', programmeCode: 'MCA', professorId: 'prof-1', professorName: 'Dr. Priya Sharma', unit: 'Unit 1', topic: 'Generators & Lazy Evaluation', contentType: 'Detailed Study Notes', difficulty: 'Intermediate', generatedDate: '2026-11-26', status: 'Published', body: 'Practical Pythonic guide comparing list comprehensions vs yield generators on multi-gigabyte university log files.', reviewComment: 'Approved for MCA & BCA Honors.', history: [{ version: 'v1.0', date: '2026-11-26', actor: 'Academic Admin', action: 'Published' }] },
      ],
      professorPreferences: {
        teachingStyle: 'Practical & Coding-Oriented',
        explanationDepth: 'Balanced Academic',
        contentLength: 'Medium (1,200–1,800 words)',
        preferredLanguage: 'English',
        difficultyLevel: 'Intermediate',
        includePracticalExamples: true,
        diagramPreference: 'Code & Memory Diagrams',
        presentationStyle: 'Workshop Lab Deck',
        customInstructions: 'Always illustrate pointer transitions with dry-run memory tables and include Python/C code snippets aligned to ABC University labs.',
      },
      questionBank: [
        { id: 'q-1', subjectCode: 'BCA202', unit: 'Unit 1', topic: 'Algorithm Complexity', type: 'MCQ', difficulty: 'Easy', bloomLevel: 'Understand', marks: 2, question: 'What is the worst-case time complexity of Binary Search on a sorted array of n elements?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], correctOptionIndex: 1, explanation: 'Binary Search halves the search space on each comparison.' },
        { id: 'q-2', subjectCode: 'BCA202', unit: 'Unit 2', topic: 'Singly Linked Lists', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Apply', marks: 2, question: 'What is the time complexity to insert a node at the head of a Singly Linked List?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], correctOptionIndex: 2, explanation: 'Updating newNode.next = head and head = newNode takes constant O(1) time.' },
        { id: 'q-3', subjectCode: 'BCA202', unit: 'Unit 2', topic: 'Doubly Linked Lists', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Analyze', marks: 2, question: 'Which structure allows deleting a known node pointer in O(1) time without traversing from head?', options: ['Singly Linked List', 'Doubly Linked List', 'Static Array', 'Linear Queue'], correctOptionIndex: 1, explanation: 'Doubly Linked List stores prev & next pointers for instant rewiring.' },
        { id: 'q-4', subjectCode: 'BCA202', unit: 'Unit 3', topic: 'Circular Queue', type: 'MCQ', difficulty: 'Easy', bloomLevel: 'Remember', marks: 2, question: 'In a Circular Queue of capacity N, what is the next index after rear?', options: ['rear + 1', '(rear + 1) % N', '(rear - 1) / N', 'rear * N'], correctOptionIndex: 1, explanation: 'Modulo arithmetic wraps N-1 back to 0.' },
        { id: 'q-5', subjectCode: 'BCA202', unit: 'Unit 4', topic: 'Tree Traversal', type: 'MCQ', difficulty: 'Hard', bloomLevel: 'Evaluate', marks: 2, question: 'Which BST traversal prints keys in strictly ascending sorted order?', options: ['Preorder', 'Postorder', 'Inorder', 'Level-order'], correctOptionIndex: 2, explanation: 'Inorder visits Left → Root → Right.' },
        { id: 'q-6', subjectCode: 'BCA202', unit: 'Unit 5', topic: 'Graph Traversal', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Apply', marks: 2, question: 'Which auxiliary data structure powers Breadth-First Search (BFS)?', options: ['Stack', 'Priority Heap', 'FIFO Queue', 'AVL Tree'], correctOptionIndex: 2, explanation: 'BFS visits vertices level-by-level via a FIFO Queue.' },
        { id: 'q-7', subjectCode: 'BCA301', unit: 'Unit 2', topic: '1NF, 2NF, 3NF & BCNF', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Analyze', marks: 2, question: 'A relation is in Third Normal Form (3NF) if it is in 2NF and eliminates:', options: ['Primary keys', 'Transitive dependencies of non-prime attributes', 'Foreign keys', 'Atomic attributes'], correctOptionIndex: 1, explanation: '3NF removes transitive dependencies among non-prime attributes.' },
        { id: 'q-8', subjectCode: 'BCA301', unit: 'Unit 1', topic: 'ER Diagrams', type: 'MCQ', difficulty: 'Easy', bloomLevel: 'Understand', marks: 2, question: 'In an ER diagram, how is an M:N relationship translated into a relational schema?', options: ['Merged into one entity', 'As a separate junction table with both foreign keys', 'Dropped during normalization', 'Stored as a single column'], correctOptionIndex: 1, explanation: 'Many-to-many relationships require a bridge/junction table referencing both primary keys.' },
        { id: 'q-9', subjectCode: 'CS202', unit: 'Unit 1', topic: 'CPU Scheduling Algorithms', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Understand', marks: 2, question: 'Which CPU scheduling algorithm suffers from the Convoy Effect when a long job arrives first?', options: ['Round-Robin', 'First-Come, First-Served (FCFS)', 'SRTF', 'Multilevel Feedback Queue'], correctOptionIndex: 1, explanation: 'Non-preemptive FCFS holds short bursts behind a long CPU burst.' },
        { id: 'q-10', subjectCode: 'CS202', unit: 'Unit 1', topic: 'Process States & PCB', type: 'MCQ', difficulty: 'Easy', bloomLevel: 'Remember', marks: 2, question: 'Which kernel data structure stores PID, program counter, and CPU registers for context switching?', options: ['FAT Table', 'Process Control Block (PCB)', 'Interrupt Vector', 'Page Frame'], correctOptionIndex: 1, explanation: 'The PCB tracks all state needed to suspend and resume a process.' },
        { id: 'q-11', subjectCode: 'MCA201', unit: 'Unit 1', topic: 'Generators & Lazy Evaluation', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Apply', marks: 2, question: 'Which keyword turns a Python function into a lazy iterator that preserves local state across calls?', options: ['return', 'async', 'yield', 'lambda'], correctOptionIndex: 2, explanation: 'yield suspends function execution and resumes cleanly on the next next() call.' },
        { id: 'q-12', subjectCode: 'BCA202', unit: 'Unit 2', topic: 'Singly Linked Lists', type: 'Descriptive', difficulty: 'Hard', bloomLevel: 'Analyze', marks: 10, question: 'Compare Singly Linked Lists, Doubly Linked Lists, and Arrays across memory overhead, cache locality, head insertion, and random access.', explanation: 'Model Rubric: Complexity table (3m), pointer trace diagrams (4m), practical use-case analysis (3m).' },
        { id: 'q-13', subjectCode: 'BCA301', unit: 'Unit 2', topic: '1NF, 2NF, 3NF & BCNF', type: 'Descriptive', difficulty: 'Medium', bloomLevel: 'Analyze', marks: 8, question: 'Explain with an example why a relation in 3NF may still violate BCNF and how lossless decomposition resolves it.', explanation: 'Model Rubric: BCNF determinant rule (3m), overlapping candidate key example (3m), lossless check (2m).' },
      ],
      assessments: [
        { id: 'asmt-1', title: 'BCA202 Mid-Term Diagnostic: Linear Structures & Trees', subjectCode: 'BCA202', programmeCode: 'BCA', semester: 2, professorName: 'Dr. Priya Sharma', durationMinutes: 20, totalMarks: 12, dueDate: '2026-12-05', status: 'Published', questionIds: ['q-1', 'q-2', 'q-3', 'q-4', 'q-5', 'q-6'] },
        { id: 'asmt-2', title: 'BCA202 Unit 2 Practice Quiz: Linked Lists Mastery', subjectCode: 'BCA202', programmeCode: 'BCA', semester: 2, professorName: 'Dr. Priya Sharma', durationMinutes: 10, totalMarks: 4, dueDate: '2026-11-20', status: 'Completed', questionIds: ['q-2', 'q-3'], attemptScore: 45, attemptedAt: '2026-11-18' },
        { id: 'asmt-3', title: 'BCA301 Relational Modeling & BCNF Quiz', subjectCode: 'BCA301', programmeCode: 'BCA', semester: 3, professorName: 'Prof. Rajesh Kumar', durationMinutes: 15, totalMarks: 4, dueDate: '2026-12-09', status: 'Published', questionIds: ['q-7', 'q-8'] },
        { id: 'asmt-4', title: 'CS202 CPU Scheduling & PCB Evaluation', subjectCode: 'CS202', programmeCode: 'B.Tech CSE', semester: 2, professorName: 'Dr. Meena Krishnan', durationMinutes: 15, totalMarks: 4, dueDate: '2026-12-12', status: 'Published', questionIds: ['q-9', 'q-10'] },
        { id: 'asmt-5', title: 'MCA201 Python Generators Checkpoint', subjectCode: 'MCA201', programmeCode: 'MCA', semester: 2, professorName: 'Dr. Priya Sharma', durationMinutes: 10, totalMarks: 2, dueDate: '2026-12-14', status: 'Published', questionIds: ['q-11'] },
      ],
      assignments: [
        { id: 'asgn-1', title: 'Lab 2: Implement Doubly Linked List LRU Cache', subjectCode: 'BCA202', professorName: 'Dr. Priya Sharma', dueDate: '2026-12-03', maxMarks: 20, instructions: 'Implement O(1) get() and put() using a Doubly Linked List and HashMap.', submissionStatus: 'Pending' },
        { id: 'asgn-2', title: 'ER-to-BCNF University Library Schema Design', subjectCode: 'BCA301', professorName: 'Prof. Rajesh Kumar', dueDate: '2026-11-28', maxMarks: 25, instructions: 'Normalize library issue register to BCNF.', submissionStatus: 'Submitted', submittedFile: 'ArunKumar_BCA301_BCNF.pdf' },
        { id: 'asgn-3', title: 'Asymptotic Complexity Analysis Worksheet', subjectCode: 'BCA202', professorName: 'Dr. Priya Sharma', dueDate: '2026-11-12', maxMarks: 15, instructions: 'Derive Big-O bounds for 5 recurrence relations.', submissionStatus: 'Graded', submittedFile: 'ArunKumar_Complexity.pdf', grade: 13, feedback: 'Strong Master Theorem proofs.' },
        { id: 'asgn-4', title: 'Round-Robin CPU Scheduler Trace Lab', subjectCode: 'CS202', professorName: 'Dr. Meena Krishnan', dueDate: '2026-12-07', maxMarks: 20, instructions: 'Compute Gantt chart and turnaround times for quantum q=3ms.', submissionStatus: 'Pending' },
        { id: 'asgn-5', title: 'Streaming Log Analyzer with Python Generators', subjectCode: 'MCA201', professorName: 'Dr. Priya Sharma', dueDate: '2026-12-11', maxMarks: 15, instructions: 'Parse 100k synthetic server log lines using yield pipelines.', submissionStatus: 'Pending' },
      ],
      aiConfig: {
        llmModel: 'EduNova AI Academic-LLM 4.2 (Simulated Config)',
        embeddingModel: 'EduEmbed-Academic-v3 (1536-dim Mock)',
        vectorDatabase: 'AcademicVectorStore (Tenant-Isolated)',
        ragChunkSize: 800,
        ragTopK: 6,
        dailyLimit: 35,
        guardrail: 'Strict Syllabus Grounded',
        citationEnforcement: true,
      },
      aiAgents: [
        { id: 'ag-1', name: 'Academic Context Agent', category: 'Curriculum', purpose: 'Resolves institution, programme, and prerequisite rules.', status: 'Active', lastExecuted: '11:42', executionCount: 1420, successRate: 99.4 },
        { id: 'ag-2', name: 'Syllabus Analysis Agent', category: 'Curriculum', purpose: 'Parses syllabi into Units, Chapters, Topics, and COs.', status: 'Active', lastExecuted: '11:35', executionCount: 892, successRate: 98.7 },
        { id: 'ag-3', name: 'Course Builder Agent', category: 'Curriculum', purpose: 'Synthesizes modular course outlines aligned with faculty preferences.', status: 'Active', lastExecuted: '11:18', executionCount: 614, successRate: 97.9 },
        { id: 'ag-4', name: 'Reference Research Agent', category: 'Content', purpose: 'Maps prescribed textbook chapters to course topics.', status: 'Active', lastExecuted: '10:55', executionCount: 1105, successRate: 98.2 },
        { id: 'ag-5', name: 'Content Generation Agent', category: 'Content', purpose: 'Produces notes, summaries, case studies, and exercises.', status: 'Active', lastExecuted: '11:50', executionCount: 2480, successRate: 97.6 },
        { id: 'ag-6', name: 'Presentation Agent', category: 'Content', purpose: 'Builds slide decks and mind-map outlines.', status: 'Active', lastExecuted: '09:45', executionCount: 745, successRate: 98.1 },
        { id: 'ag-7', name: 'Quality Validation Agent', category: 'Pedagogy', purpose: 'Verifies syllabus coverage and governance compliance.', status: 'Active', lastExecuted: '11:51', executionCount: 1690, successRate: 99.1 },
        { id: 'ag-8', name: 'Question Generation Agent', category: 'Pedagogy', purpose: 'Builds Bloom-tagged MCQs and descriptive rubrics.', status: 'Active', lastExecuted: '10:20', executionCount: 1310, successRate: 98.4 },
        { id: 'ag-9', name: 'AI Tutor Agent', category: 'Pedagogy', purpose: 'Provides Socratic explanations grounded in published lessons.', status: 'Active', lastExecuted: '12:04', executionCount: 5430, successRate: 99.0 },
        { id: 'ag-10', name: 'Performance Analysis Agent', category: 'Analytics', purpose: 'Detects unit-level mastery gaps across cohorts.', status: 'Active', lastExecuted: '08:30', executionCount: 980, successRate: 98.9 },
        { id: 'ag-11', name: 'Learning Recommendation Agent', category: 'Analytics', purpose: 'Generates personalized remediation paths.', status: 'Active', lastExecuted: '11:12', executionCount: 2150, successRate: 98.5 },
      ],
      agentLogs: [
        { id: 'alog-1', agentName: 'Content Generation Agent', task: 'Generate Detailed Study Notes for BCA202 Unit 2', initiatedBy: 'Dr. Priya Sharma', startTime: '2026-11-27 11:50', status: 'Completed', result: 'Generated 1,450-word guide with pointer diagrams.' },
        { id: 'alog-2', agentName: 'Quality Validation Agent', task: 'Audit Outcome Alignment for BCA301 Normalization', initiatedBy: 'Prof. Rajesh Kumar', startTime: '2026-11-27 11:36', status: 'Completed', result: '100% syllabus CO alignment verified.' },
        { id: 'alog-3', agentName: 'Learning Recommendation Agent', task: 'Build Remediation Plan for Arun Kumar (45% Linked Lists)', initiatedBy: 'System Demo', startTime: '2026-11-27 11:12', status: 'Completed', result: 'Assigned 5 targeted remediation steps.' },
      ],
      novaMappings: [
        { entity: 'Institution Mapping', source: 'NOVAPORTAL ERP', local: 2, mapped: 2, lastSynced: '08:00 AM', status: 'Synced' },
        { entity: 'Department Mapping', source: 'NOVAPORTAL ERP', local: 8, mapped: 8, lastSynced: '08:00 AM', status: 'Synced' },
        { entity: 'Programme Mapping', source: 'NOVAPORTAL ERP', local: 8, mapped: 8, lastSynced: '08:00 AM', status: 'Synced' },
        { entity: 'Subject Mapping', source: 'NOVAPORTAL LMS', local: 8, mapped: 8, lastSynced: '08:05 AM', status: 'Synced' },
        { entity: 'Professor Mapping', source: 'NOVAPORTAL ERP', local: 4, mapped: 4, lastSynced: '08:05 AM', status: 'Synced' },
        { entity: 'Student Mapping', source: 'NOVAPORTAL ERP', local: 5, mapped: 5, lastSynced: '08:10 AM', status: 'Synced' },
        { entity: 'Enrollment Mapping', source: 'NOVAPORTAL LMS', local: 24, mapped: 22, lastSynced: '08:12 AM', status: 'Pending Delta' },
        { entity: 'Learning Progress Mapping', source: 'NOVAPORTAL LMS', local: 18, mapped: 18, lastSynced: '08:15 AM', status: 'Demo Mode' },
      ],
      novaLogs: [
        { timestamp: '2026-11-27 08:15:02', action: 'Scheduled Incremental Sync', scope: 'All Entities', status: 'Success (Demo)', details: 'Simulated reconciliation completed locally.' },
        { timestamp: '2026-11-26 18:30:11', action: 'Enrollment Delta Check', scope: 'BCA Sem 2', status: 'Warning (Demo)', details: '2 new enrollments flagged for next sync.' },
      ],
      activityLogs: [
        { action: 'Professor allocated to subject', target: 'Dr. Priya Sharma → BCA202 (Data Structures)', actor: 'Academic Admin', time: '10 mins ago' },
        { action: 'AI content approved', target: 'BCA202 Unit 1: Abstract Data Types Notes', actor: 'Governance Board', time: '42 mins ago' },
        { action: 'Course published', target: 'BCA301 — Database Management Systems', actor: 'Prof. Rajesh Kumar', time: '2 hours ago' },
        { action: 'New course created', target: 'CS202 — Operating Systems', actor: 'Dr. Meena Krishnan', time: '4 hours ago' },
        { action: 'Student enrollment updated', target: 'BCA 2026–2027 Batch A (Arun Kumar)', actor: 'Registrar Office', time: 'Yesterday' },
      ],
      notifications: [
        { id: 'n-1', role: 'admin', category: 'Governance', title: 'Content Pending Review', message: '2 AI-generated content packages await governance approval.', time: '12m ago', read: false },
        { id: 'n-2', role: 'professor', category: 'Governance', title: 'Lesson Approved & Published', message: 'BCA202 Singly Linked Lists notes approved for student release.', time: '35m ago', read: false },
        { id: 'n-3', role: 'student', category: 'AI Tutor', title: 'AI Study Recommendation', message: 'Review Unit 2: Linked Lists notes and complete 10 practice MCQs.', time: '20m ago', read: false },
        { id: 'n-4', role: 'student', category: 'Assessment', title: 'Upcoming Assessment Reminder', message: 'BCA202 Mid-Term Diagnostic opens until 05 Dec 2026.', time: '2h ago', read: false },
        { id: 'n-5', role: 'student', category: 'Material', title: 'New Course Material Published', message: 'Prof. Rajesh Kumar published ER-to-Relational Schema Mapping Guide for BCA301.', time: '5h ago', read: true },
        { id: 'n-6', role: 'student', category: 'Assignment', title: 'Assignment Submission Reminder', message: 'Lab 2: Doubly Linked List LRU Cache is due on 03 Dec 2026.', time: '1d ago', read: true },
      ],
      studentProgress: [
        { studentId: 'BCA2025001', studentName: 'Arun Kumar', programmeCode: 'BCA', subjectCode: 'BCA101', subjectName: 'Programming Fundamentals', completedTopicIds: ['top-pf-1', 'top-pf-2'], totalTopics: 2, assessmentScore: 86, weakTopics: [], lastAccessedTopic: 'Pointers & Memory Addresses' },
        { studentId: 'BCA2025001', studentName: 'Arun Kumar', programmeCode: 'BCA', subjectCode: 'BCA202', subjectName: 'Data Structures', completedTopicIds: ['top-dsa-1', 'top-dsa-2', 'top-dsa-3', 'top-dsa-4', 'top-dsa-5', 'top-dsa-9', 'top-dsa-10', 'top-dsa-13', 'top-dsa-14', 'top-dsa-17', 'top-dsa-19'], totalTopics: 20, assessmentScore: 76, weakTopics: ['Unit 2: Linked Lists (45%)', 'Unit 4: AVL Trees'], lastAccessedTopic: 'Singly Linked Lists' },
        { studentId: 'BCA2025001', studentName: 'Arun Kumar', programmeCode: 'BCA', subjectCode: 'BCA301', subjectName: 'Database Management Systems', completedTopicIds: ['top-dbms-1', 'top-dbms-2'], totalTopics: 3, assessmentScore: 84, weakTopics: ['BCNF Decomposition'], lastAccessedTopic: '1NF, 2NF, 3NF & BCNF' },
        { studentId: 'BCA2025001', studentName: 'Arun Kumar', programmeCode: 'BCA', subjectCode: 'CS202', subjectName: 'Operating Systems', completedTopicIds: ['top-os-1'], totalTopics: 2, assessmentScore: 72, weakTopics: ['Round-Robin Gantt'], lastAccessedTopic: 'Process States & PCB' },
        { studentId: 'BCA2025001', studentName: 'Arun Kumar', programmeCode: 'BCA', subjectCode: 'MCA201', subjectName: 'Python Programming', completedTopicIds: ['top-py-1'], totalTopics: 1, assessmentScore: 88, weakTopics: [], lastAccessedTopic: 'Generators & Lazy Evaluation' },
        { studentId: 'BCA2025014', studentName: 'Priya Devi', programmeCode: 'BCA', subjectCode: 'BCA202', subjectName: 'Data Structures', completedTopicIds: ['top-dsa-1', 'top-dsa-2', 'top-dsa-3', 'top-dsa-4', 'top-dsa-5', 'top-dsa-6', 'top-dsa-7', 'top-dsa-8', 'top-dsa-9', 'top-dsa-10', 'top-dsa-11', 'top-dsa-12', 'top-dsa-13', 'top-dsa-14', 'top-dsa-15', 'top-dsa-17'], totalTopics: 20, assessmentScore: 91, weakTopics: ['AVL Double Rotations'], lastAccessedTopic: 'Tree Traversal' },
        { studentId: 'BCA2025031', studentName: 'Divya R.', programmeCode: 'BCA', subjectCode: 'BCA202', subjectName: 'Data Structures', completedTopicIds: ['top-dsa-1', 'top-dsa-2', 'top-dsa-3', 'top-dsa-5', 'top-dsa-6', 'top-dsa-9'], totalTopics: 20, assessmentScore: 68, weakTopics: ['Algorithm Complexity', 'AVL Trees'], lastAccessedTopic: 'Stack Operations' },
      ],
      recommendations: [
        {
          id: 'rec-1',
          subjectCode: 'BCA202',
          subjectName: 'Data Structures',
          triggerReason: 'You scored 45% in Unit 2: Linked Lists diagnostic quiz.',
          unit: 'Unit 2: Arrays and Linked Lists',
          priority: 'High',
          actions: [
            { id: 'ra-1', label: 'Review linked list notes (Singly & Doubly Linked Lists)', type: 'notes', done: false },
            { id: 'ra-2', label: 'Watch the linked list lesson (Lecture 2.2)', type: 'video', done: false },
            { id: 'ra-3', label: 'Read recommended textbook section (CLRS Ch. 10.2)', type: 'book', done: false },
            { id: 'ra-4', label: 'Complete 10 practice MCQs on pointer manipulation', type: 'mcq', done: false },
            { id: 'ra-5', label: 'Reattempt the practice assessment', type: 'assessment', done: false },
            { id: 'ra-6', label: 'Ask AI Tutor to explain Linked List edge cases', type: 'tutor', done: false },
          ],
        },
      ],
      certificates: [
        { id: 'cert-1', title: 'Programming Fundamentals Mastery Certificate', subjectCode: 'BCA101', subjectName: 'Programming Fundamentals', issuedDate: '2026-11-10', scorePct: 86, credentialId: 'ABCU-CERT-2026-BCA101-001', status: 'Earned' },
        { id: 'cert-2', title: 'Python Programming Foundations Badge', subjectCode: 'MCA201', subjectName: 'Python Programming', issuedDate: '2026-11-22', scorePct: 88, credentialId: 'ABCU-CERT-2026-MCA201-042', status: 'Earned' },
        { id: 'cert-3', title: 'Data Structures Completion Track', subjectCode: 'BCA202', subjectName: 'Data Structures', issuedDate: 'In Progress', scorePct: 76, credentialId: 'PENDING', status: 'In Progress' },
      ],
      bookmarks: ['top-dsa-6', 'top-dsa-16'],
      personalNotes: {
        'top-dsa-6': 'Always check head == NULL before rewiring pointers.',
      },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Object.assign(buildInitialState(), JSON.parse(raw));
      const legacy = localStorage.getItem('edunova_bs_state_v6') || localStorage.getItem('edunova_bs_state_v5') || localStorage.getItem('edunova_bs_state_v4') || localStorage.getItem('edunova_bs_state_v3') || localStorage.getItem('edunova_bs_state_v2') || localStorage.getItem('edunova_bs_state_v1');
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        const fresh = buildInitialState();
        if (parsedLegacy && parsedLegacy.currentUser) {
          fresh.currentUser = parsedLegacy.currentUser;
          fresh.darkMode = !!parsedLegacy.darkMode;
        }
        return fresh;
      }
      return buildInitialState();
    } catch (e) {
      return buildInitialState();
    }
  }

  const Store = {
    state: loadState(),
    DEMO_USERS: DEMO_USERS,
    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) {}
      document.documentElement.setAttribute('data-theme', this.state.darkMode ? 'dark' : 'light');
    },
    resetDemoData() {
      const user = this.state.currentUser;
      this.state = buildInitialState();
      this.state.currentUser = user;
      this.save();
    },
    esc(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    },
    badgeHtml(status) {
      const s = String(status || '');
      let cls = 'status-neutral';
      if (['Published', 'Active', 'Completed', 'Synced', 'Earned', 'Graded', 'Success (Demo)'].includes(s)) cls = 'status-success';
      else if (['Approved', 'Submitted'].includes(s)) cls = 'status-info';
      else if (['Under Review', 'Upcoming', 'Pending Delta', 'Running', 'In Progress', 'Pending', 'Warning', 'Warning (Demo)'].includes(s)) cls = 'status-warning';
      else if (['Rejected', 'Suspended', 'Inactive'].includes(s)) cls = 'status-danger';
      else if (['Revised', 'Demo Mode'].includes(s)) cls = 'status-indigo';
      return `<span class="status-pill ${cls}">${this.esc(s)}</span>`;
    },
    toast(title, msg, variant = 'success') {
      const container = document.getElementById('toastContainer');
      if (!container) return;
      const iconMap = {
        success: 'bi-check-circle-fill text-success',
        info: 'bi-info-circle-fill text-primary',
        warning: 'bi-exclamation-triangle-fill text-warning',
        danger: 'bi-x-circle-fill text-danger',
      };
      const el = document.createElement('div');
      el.className = 'toast show border-0 shadow-lg rounded-3 mb-2';
      el.innerHTML = `
        <div class="toast-body d-flex align-items-start gap-2.5 p-3">
          <i class="bi ${iconMap[variant] || iconMap.success} fs-5"></i>
          <div class="flex-grow-1 small">
            <div class="fw-bold">${this.esc(title)}</div>
            ${msg ? `<div class="text-muted mt-1">${this.esc(msg)}</div>` : ''}
          </div>
          <button type="button" class="btn-close btn-sm" data-bs-dismiss="toast"></button>
        </div>
      `;
      container.appendChild(el);
      setTimeout(() => { el.remove(); }, 4000);
    },
    openModal(title, subtitle, bodyHtml, footerHtml = '', sizeClass = 'modal-lg') {
      const dlg = document.getElementById('globalModalDialog');
      dlg.className = `modal-dialog modal-dialog-centered modal-dialog-scrollable ${sizeClass}`;
      document.getElementById('globalModalTitle').textContent = title;
      document.getElementById('globalModalSubtitle').textContent = subtitle || '';
      document.getElementById('globalModalBody').innerHTML = bodyHtml;
      const footer = document.getElementById('globalModalFooter');
      if (footerHtml) {
        footer.innerHTML = footerHtml;
        footer.classList.remove('d-none');
      } else {
        footer.innerHTML = '';
        footer.classList.add('d-none');
      }
      bootstrap.Modal.getOrCreateInstance(document.getElementById('globalModal')).show();
    },
    closeModal() {
      const m = bootstrap.Modal.getInstance(document.getElementById('globalModal'));
      if (m) m.hide();
    },
    pushActivity(action, target, actor) {
      this.state.activityLogs.unshift({ action, target, actor, time: 'Just now' });
      this.state.activityLogs = this.state.activityLogs.slice(0, 12);
      this.save();
    },
  };

  document.documentElement.setAttribute('data-theme', Store.state.darkMode ? 'dark' : 'light');
  global.EduStore = Store;
})(window);
