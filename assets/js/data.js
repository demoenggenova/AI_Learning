(function (global) {
  const STORAGE_KEY = 'edunova_bs_state_v12';

  const DEMO_USERS = {
    admin: {
      id: 'usr-admin-1',
      role: 'admin',
      name: 'Dr. Anand Krishnan',
      email: 'admin@demo.edu',
      staffOrStudentId: 'ADM-001',
      title: 'Institutional Academic Administrator',
      department: 'Academic Governance & ERP',
      initials: 'AK',
    },
    professor: {
      id: 'prof-1',
      role: 'professor',
      name: 'Mrs. GOKILAPRIYA K',
      email: 'professor@demo.edu',
      staffOrStudentId: 'FAC-1042',
      title: 'Assistant Professor & MBA Course Lead',
      department: 'Management Studies',
      initials: 'GK',
    },
    student: {
      id: 'stu-1',
      role: 'student',
      name: 'PACKIYARAJ S',
      email: 'student@demo.edu',
      staffOrStudentId: '711925631053',
      title: 'MBA Scholar · Batch 2025',
      department: 'Management Studies',
      programme: 'MBA',
      semester: 2,
      initials: 'PS',
    },
  };

  function buildInitialState() {
    return {
      currentUser: null,
      darkMode: false,
      institutions: [
        {
          id: 'inst-1',
          name: 'KV Institute of Management and Information Studies',
          code: 'KVIM-01',
          type: 'Autonomous Business School',
          address: '545, Sathy Main Road, Kurumbapalayam, Coimbatore 641107',
          email: 'registrar@kvimis.edu',
          phone: '+91 422 265 4200',
          website: 'https://www.kvimis.edu',
          logoText: 'KVIM',
          academicMode: 'Semester',
          gradingScale: '10-Point CGPA',
          status: 'Active',
        },
      ],
      departments: [
        { id: 'dept-1', code: 'MGMT', name: 'Management Studies', institutionName: 'KV Institute of Management and Information Studies', hodName: 'Mrs. GOKILAPRIYA K', facultyCount: 22, status: 'Active' },
        { id: 'dept-2', code: 'FIN', name: 'Finance & Analytics', institutionName: 'KV Institute of Management and Information Studies', hodName: 'Dr. S. Ramanathan', facultyCount: 14, status: 'Active' },
        { id: 'dept-3', code: 'HR', name: 'Human Resource & Operations', institutionName: 'KV Institute of Management and Information Studies', hodName: 'Dr. Kavitha Nair', facultyCount: 16, status: 'Active' },
      ],
      programmes: [
        { id: 'prog-1', code: 'MBA', name: 'Master of Business Administration', departmentName: 'Management Studies', duration: '2 Years', type: 'Postgraduate', semesters: 4, enrolledStudents: 180, status: 'Active' },
      ],
      academicYears: [
        { id: 'ay-1', label: '2026–2027', startDate: '2026-07-01', endDate: '2027-05-31', status: 'Active' },
        { id: 'ay-2', label: '2025–2026', startDate: '2025-07-01', endDate: '2026-05-31', status: 'Archived' },
        { id: 'ay-3', label: '2027–2028', startDate: '2027-07-01', endDate: '2028-05-31', status: 'Upcoming' },
      ],
      semesters: [
        { id: 'sem-1', number: 1, name: 'Semester 1 (Odd)', academicYearLabel: '2025–2026', startDate: '2025-08-01', endDate: '2025-12-15', status: 'Completed' },
        { id: 'sem-2', number: 2, name: 'Semester 2 (Even)', academicYearLabel: '2026–2027', startDate: '2026-07-15', endDate: '2026-12-20', status: 'Active' },
        { id: 'sem-3', number: 3, name: 'Semester 3 (Odd)', academicYearLabel: '2026–2027', startDate: '2027-01-10', endDate: '2027-05-15', status: 'Upcoming' },
        { id: 'sem-4', number: 4, name: 'Semester 4 (Even)', academicYearLabel: '2026–2027', startDate: '2027-06-01', endDate: '2027-10-30', status: 'Upcoming' },
      ],
      subjects: [
        {
          id: 'sub-1', code: 'MB25C07', name: 'Applied Operations Research', shortName: 'AOR',
          departmentName: 'Management Studies', programmeCode: 'MBA', academicYear: '2026–2027', semester: 2, credits: 4, subjectType: 'Core',
          syllabus: 'Unit I: Introduction to Linear Programming (LP). Unit II: Linear Programming Extensions (Transportation & Assignment). Unit III: Integer Linear Programming & Game Theory. Unit IV: Inventory Models, Simulation & Decision Theory. Unit V: Queuing Theory & Replacement Models.',
          learningOutcomes: ['Formulate management resource-allocation models and solve via Simplex, Big-M, Two-Phase & ILP.', 'Apply Transportation, Assignment, Game Theory, Inventory, Decision Trees, Simulation, Queuing & Replacement models.'],
          allocatedProfessorIds: ['prof-1'], sharedProgrammeCodes: [], status: 'Active',
        },
        {
          id: 'sub-2', code: 'MB25201', name: 'Financial Management', shortName: 'FM',
          departmentName: 'Management Studies', programmeCode: 'MBA', academicYear: '2026–2027', semester: 2, credits: 4, subjectType: 'Core',
          syllabus: 'Unit 1: Fundamentals of Financial Management. Unit 2: Financial, Legal & Tax Support of Business. Unit 3: Financial & Management Accounting and Reporting. Unit 4: Management of Business Profitability (ABC & CVP). Unit 5: Budgeting as the Instrument of Working Capital Management.',
          learningOutcomes: ['Apply financial management principles, legal/tax frameworks, and accounting reports to corporate strategy.', 'Evaluate business profitability via ABC/CVP analysis and prepare master cash flow & working capital budgets.'],
          allocatedProfessorIds: ['prof-1'], sharedProgrammeCodes: [], status: 'Active',
        },
        {
          id: 'sub-3', code: 'MB25C09', name: 'Human Resource Management', shortName: 'HRM',
          departmentName: 'Management Studies', programmeCode: 'MBA', academicYear: '2026–2027', semester: 2, credits: 4, subjectType: 'Core',
          syllabus: 'Unit I: Introduction to Human Resource Management. Unit II: Human Resource Planning. Unit III: Training and Executive Development. Unit IV: Employee Compensation. Unit V: Performance Evaluation and Control.',
          learningOutcomes: ['Design HR policies, workforce plans, recruitment/selection funnels, and socialization programs.', 'Implement executive development, compensation/career systems, performance feedback, and grievance redressal.'],
          allocatedProfessorIds: ['prof-1'], sharedProgrammeCodes: [], status: 'Active',
        },
        {
          id: 'sub-4', code: 'MB25C11', name: 'Operations Management', shortName: 'OM',
          departmentName: 'Management Studies', programmeCode: 'MBA', academicYear: '2026–2027', semester: 1, credits: 4, subjectType: 'Core',
          syllabus: 'Unit 1: Operations Strategy & Facility Layout. Unit 2: Forecasting & Capacity Planning. Unit 3: Inventory Control (EOQ, JIT). Unit 4: Total Quality Management & Six Sigma. Unit 5: Supply Chain Logistics.',
          learningOutcomes: ['Optimize factory layouts, EOQ inventory policies, and lean Kanban flows.', 'Apply SPC control charts and Six Sigma DMAIC to service quality.'],
          allocatedProfessorIds: ['prof-1'], sharedProgrammeCodes: [], status: 'Active',
        },
        {
          id: 'sub-5', code: 'MB25202', name: 'Business Analytics', shortName: 'BA',
          departmentName: 'Management Studies', programmeCode: 'MBA', academicYear: '2026–2027', semester: 1, credits: 4, subjectType: 'Core',
          syllabus: 'Unit 1: Descriptive Analytics & Data Visualization. Unit 2: Probability & Hypothesis Testing. Unit 3: Regression & Forecasting Models. Unit 4: Classification & Clustering. Unit 5: Executive BI Dashboards.',
          learningOutcomes: ['Build predictive linear/logistic models for customer churn and revenue.', 'Communicate executive KPIs using Power BI / Tableau storytelling.'],
          allocatedProfessorIds: ['prof-1'], sharedProgrammeCodes: [], status: 'Active',
        },
      ],
      professors: [
        { id: 'prof-1', staffId: 'FAC-1042', name: 'Mrs. GOKILAPRIYA K', email: 'professor@demo.edu', designation: 'Assistant Professor & MBA Course Lead', departmentName: 'Management Studies', specialization: 'Applied Operations Research, Analytics & Operations Management', allocatedSubjectIds: ['sub-1', 'sub-2', 'sub-3', 'sub-4', 'sub-5'], allocatedProgrammes: ['MBA'], allocatedSemesters: [2], status: 'Active' },
        { id: 'prof-2', staffId: 'FAC-1088', name: 'Dr. S. Ramanathan', email: 'ramanathan@kvimis.edu', designation: 'Associate Professor', departmentName: 'Finance & Analytics', specialization: 'Corporate Finance & Quantitative Modeling', allocatedSubjectIds: ['sub-2', 'sub-5'], allocatedProgrammes: ['MBA'], allocatedSemesters: [2], status: 'Active' },
        { id: 'prof-3', staffId: 'FAC-1105', name: 'Dr. Kavitha Nair', email: 'kavitha.nair@kvimis.edu', designation: 'Professor', departmentName: 'Human Resource & Operations', specialization: 'Organizational Behavior & Lean Operations', allocatedSubjectIds: ['sub-3', 'sub-4'], allocatedProgrammes: ['MBA'], allocatedSemesters: [2], status: 'Active' },
      ],
      students: [
        { id: 'stu-1', studentId: '711925631053', name: 'PACKIYARAJ S', email: 'student@demo.edu', programmeCode: 'MBA', departmentName: 'Management Studies', academicYear: '2026–2027', semester: 2, batch: '2025', section: 'A', enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3', 'sub-4', 'sub-5'], attendancePct: 92, cgpa: 8.6, status: 'Active' },
        { id: 'stu-2', studentId: '711925631072', name: 'SOWMITH S', email: '711925631072@kvimis.edu', programmeCode: 'MBA', departmentName: 'Management Studies', academicYear: '2026–2027', semester: 2, batch: '2025', section: 'A', enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3', 'sub-4', 'sub-5'], attendancePct: 95, cgpa: 9.0, status: 'Active' },
        { id: 'stu-3', studentId: '711925631060', name: 'PRIYADHARSHINI N', email: '711925631060@kvimis.edu', programmeCode: 'MBA', departmentName: 'Management Studies', academicYear: '2026–2027', semester: 2, batch: '2025', section: 'A', enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3', 'sub-4', 'sub-5'], attendancePct: 93, cgpa: 8.8, status: 'Active' },
        { id: 'stu-4', studentId: '711925631030', name: 'HEMA NANDHINI S', email: '711925631030@kvimis.edu', programmeCode: 'MBA', departmentName: 'Management Studies', academicYear: '2026–2027', semester: 2, batch: '2025', section: 'B', enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3', 'sub-4', 'sub-5'], attendancePct: 89, cgpa: 8.3, status: 'Active' },
        { id: 'stu-5', studentId: '711925631082', name: 'THANABALAN M', email: '711925631082@kvimis.edu', programmeCode: 'MBA', departmentName: 'Management Studies', academicYear: '2026–2027', semester: 2, batch: '2025', section: 'B', enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3', 'sub-4', 'sub-5'], attendancePct: 87, cgpa: 8.1, status: 'Active' },
      ],
      referenceBooks: [
        { id: 'book-1', title: 'Operations Research: An Introduction', author: 'Hamdy A. Taha', publisher: 'Pearson', isbn: '978-0134444017', edition: '10th Edition', publicationYear: 2022, subjectCode: 'MB25C07', programmeCode: 'MBA', unit: 'Unit 1 & Unit 2', chapter: 'Ch. 3 The Simplex Method & Sensitivity', referenceUrl: 'https://library.kvimis.edu/refs/taha-or-10e', fileName: 'Taha_Simplex_Duality_Guide.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Chapter 3 explains slack/surplus variables, simplex tableau pivoting, and shadow prices for resource allocation.' },
        { id: 'book-2', title: 'Financial Management: Theory & Practice', author: 'Prasanna Chandra', publisher: 'McGraw-Hill', isbn: '978-9353166526', edition: '10th Edition', publicationYear: 2021, subjectCode: 'MB25201', programmeCode: 'MBA', unit: 'Unit 2 & Unit 3', chapter: 'Ch. 11 Capital Budgeting Techniques', referenceUrl: 'https://library.kvimis.edu/refs/chandra-fm', fileName: 'Chandra_Capital_Budgeting_NPV_IRR.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Contrasts discounted cash-flow methods (NPV, IRR, Profitability Index) under capital rationing.' },
        { id: 'book-3', title: 'Human Resource Management', author: 'Gary Dessler, Biju Varkkey', publisher: 'Pearson', isbn: '978-9353944186', edition: '16th Edition', publicationYear: 2020, subjectCode: 'MB25C09', programmeCode: 'MBA', unit: 'Unit 2 & Unit 3', chapter: 'Ch. 9 Performance Management & Appraisal', referenceUrl: 'https://library.kvimis.edu/refs/dessler-hrm', fileName: 'Dessler_Performance_Appraisal_Notes.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Details BARS, MBO, 360-degree feedback, and rater-bias mitigation in enterprise appraisals.' },
        { id: 'book-4', title: 'Operations Management: Sustainability and Supply Chain', author: 'Jay Heizer, Barry Render, Chuck Munson', publisher: 'Pearson', isbn: '978-0135173626', edition: '13th Edition', publicationYear: 2021, subjectCode: 'MB25C11', programmeCode: 'MBA', unit: 'Unit 3 & Unit 4', chapter: 'Ch. 12 Inventory Management (EOQ & JIT)', referenceUrl: 'https://library.kvimis.edu/refs/heizer-om', fileName: 'Heizer_EOQ_SixSigma_Primer.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Derives Economic Order Quantity (EOQ), reorder points with safety stock, and ABC inventory classification.' },
        { id: 'book-5', title: 'Business Analytics: Methods, Models & Decisions', author: 'James R. Evans', publisher: 'Pearson', isbn: '978-0135231678', edition: '3rd Edition', publicationYear: 2021, subjectCode: 'MB25202', programmeCode: 'MBA', unit: 'Unit 1 & Unit 3', chapter: 'Ch. 8 Regression & Predictive Modeling', referenceUrl: 'https://library.kvimis.edu/refs/evans-ba', fileName: 'Evans_Predictive_Analytics_Casebook.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative Summary: Covers R-squared diagnostics, multicollinearity checks, and ARIMA demand forecasting for managers.' },
      ],
      courses: [
        {
          id: 'crs-mb25c07',
          subjectCode: 'MB25C07',
          subjectName: 'Applied Operations Research',
          programmeCode: 'MBA',
          semester: 2,
          professorId: 'prof-1',
          professorName: 'Mrs. GOKILAPRIYA K',
          title: 'Applied Operations Research: LP, Extensions, ILP, Games, Inventory & Queuing',
          description: 'Unit I: Introduction to LP; Unit II: LP Extensions (Transportation & Assignment); Unit III: Integer LP & Game Theory; Unit IV: Inventory, Simulation & Decision Theory; Unit V: Queuing & Replacement Models.',
          status: 'Published',
          sharedAccessProgrammes: ['MBA'],
          enrolledCount: 60,
          units: [
            {
              id: 'aor-u1', unitNumber: 1, title: 'Unit I: Introduction to Linear Programming (LP)',
              topics: [
                { id: 'top-aor-1', title: 'OR Applications in Functional Areas of Management', duration: 25, objectives: ['Explain Operations Research applications across finance, marketing, HR, and production.'], notes: 'Operations Research applies mathematical modeling and quantitative optimization to solve complex managerial resource-allocation decisions.', summary: 'Maps managerial problems to quantitative OR models.', examples: ['Production scheduling, media mix optimization, and logistics routing.'], definitions: [{ term: 'Operations Research', definition: 'Scientific quantitative approach to decision-making under constraints.' }], video: 'Lecture 1.1: OR in Management Decision Making (14:20)' },
                { id: 'top-aor-2', title: 'Linear Programming – Formulation', duration: 30, objectives: ['Define decision variables, objective function, and structural constraints.'], notes: 'LP Formulation translates real business goals (profit maximization or cost minimization) into linear algebraic objectives and inequalities with non-negativity bounds.', summary: 'Structured mathematical formulation of business LP problems.', examples: ['Product-mix formulation with machine-hour and raw-material limits.'], definitions: [{ term: 'Objective Function', definition: 'Linear equation Z = c1x1 + c2x2 to optimize.' }], video: 'Lecture 1.2: Linear Programming Formulation (16:45)' },
                { id: 'top-aor-3', title: 'Graphical Solution Method', duration: 30, objectives: ['Plot constraint half-planes and locate optimal feasible vertices.'], notes: 'For two-variable LP models, the graphical method identifies the convex feasible polygon and evaluates Z at every corner point.', summary: 'Visual 2-variable optimization via feasible corner points.', examples: ['Graphical iso-profit line method for 2 manufacturing SKUs.'], definitions: [{ term: 'Feasible Region', definition: 'Intersection set satisfying every constraint and x >= 0.' }], video: 'Lecture 1.3: Graphical LP Method (15:10)' },
                { id: 'top-aor-4', title: 'Simplex Methods (Primal, Penalty & Two-Phase)', duration: 40, objectives: ['Execute Primal Simplex tableaux and resolve >=/= constraints using Big-M Penalty and Two-Phase methods.'], notes: 'Simplex moves algebraically from vertex to adjacent vertex improving Z. When >= or = constraints lack an initial identity basis, Big-M Penalty assigns -M/M cost to artificial variables, whereas Two-Phase removes artificial variables in Phase I before optimizing Z in Phase II.', summary: 'Complete algebraic LP solver: Primal, Big-M & Two-Phase.', examples: ['Diet minimization problem solved via Two-Phase Simplex.'], definitions: [{ term: 'Artificial Variable', definition: 'Auxiliary variable introduced to obtain an initial basic feasible solution.' }], video: 'Lecture 1.4: Primal, Big-M Penalty & Two-Phase Simplex (21:30)' },
                { id: 'top-aor-5', title: 'Special Cases in Linear Programming', duration: 25, objectives: ['Diagnose alternate optima, unboundedness, infeasibility, and degeneracy.'], notes: 'Special LP cases appear directly in Simplex tableaux: zero net evaluation on a non-basic column signals alternate optima; no positive key-column ratio indicates unboundedness; positive artificial variable at optimality signals infeasibility.', summary: 'Interpreting edge cases and anomalies in Simplex solutions.', examples: ['Tie in minimum replacement ratio causing Simplex degeneracy.'], definitions: [{ term: 'Degeneracy', definition: 'Basic variable taking value zero causing potential cycling.' }], video: 'Lecture 1.5: Special LP Cases & Diagnostics (13:50)' },
              ],
            },
            {
              id: 'aor-u2', unitNumber: 2, title: 'Unit II: Linear Programming Extensions',
              topics: [
                { id: 'top-aor-6', title: 'Transportation Models (Minimizing & Maximizing, Balanced & Unbalanced)', duration: 30, objectives: ['Formulate balanced/unbalanced cost-minimization and profit-maximization transportation problems.'], notes: 'Unbalanced supply vs demand is balanced by inserting a zero-cost dummy row or column; maximization tables convert profits to relative loss by subtracting from max entry.', summary: 'Sets up plant-to-destination distribution matrices cleanly.', examples: ['Balancing excess factory capacity via dummy destination column.'], definitions: [{ term: 'Dummy Destination', definition: 'Fictitious column absorbing surplus supply at zero transport cost.' }], video: 'Lecture 2.1: Transportation Problem Setup (15:00)' },
                { id: 'top-aor-7', title: 'IBFS: N-W Corner, Least Cost & Vogel’s Approximation (VAM)', duration: 35, objectives: ['Compute Initial Basic Feasible Solutions using NWCR, LCM, and VAM.'], notes: 'North-West Corner ignores cost; Least Cost picks minimum unit cell; VAM computes row/column cost penalties to yield a near-optimal IBFS.', summary: 'Three foundational starting methods for Transportation tableaux.', examples: ['Comparing NWCR vs VAM total initial freight cost.'], definitions: [{ term: 'VAM Penalty', definition: 'Difference between the two smallest unit costs in a row/column.' }], video: 'Lecture 2.2: NWCR, Least Cost & VAM (17:25)' },
                { id: 'top-aor-8', title: 'Optimality Check: MODI / Stepping Stone & Degeneracy', duration: 35, objectives: ['Test optimality via MODI u-v multipliers or Stepping Stone loops and resolve degeneracy.'], notes: 'MODI evaluates empty-cell opportunity costs cij - (ui + vj) efficiently. Fewer than m + n - 1 occupied cells creates degeneracy, resolved by placing epsilon in the lowest independent empty cell.', summary: 'Proves optimal routing and handles degenerate tableaux.', examples: ['Closed-loop reallocation along negative-delta stepping-stone path.'], definitions: [{ term: 'MODI Method', definition: 'Modified Distribution algorithm computing implicit row/column potentials ui, vj.' }], video: 'Lecture 2.3: MODI, Stepping Stone & Degeneracy (18:40)' },
                { id: 'top-aor-9', title: 'Transshipment Models', duration: 25, objectives: ['Model intermediate hubs allowing shipment through transshipment nodes.'], notes: 'In transshipment networks, sources and destinations can act as intermediate transfer hubs by adding buffer capacity B = total supply on diagonal self-loops.', summary: 'Multi-echelon distribution through intermediate warehouses.', examples: ['Plant → Regional Hub → Retail Store transshipment tableau.'], definitions: [{ term: 'Buffer Capacity', definition: 'Total system flow added to hub rows/columns to allow pass-through.' }], video: 'Lecture 2.4: Transshipment Modeling (13:30)' },
                { id: 'top-aor-10', title: 'Assignment Models (Hungarian & Branch and Bound)', duration: 35, objectives: ['Solve balanced/unbalanced min & max assignment models using Hungarian and Branch-and-Bound algorithms.'], notes: 'The Hungarian algorithm reduces rows/columns to uncover zero-opportunity assignments; Branch and Bound partitions constrained or side-restricted assignments systematically.', summary: 'Optimal 1-to-1 resource matching via Hungarian & B&B.', examples: ['Maximizing sales revenue across 5 territories & 5 managers.'], definitions: [{ term: 'Hungarian Method', definition: 'O(n³) combinatorial method covering zeros with minimum lines.' }], video: 'Lecture 2.5: Hungarian & Branch-and-Bound Assignment (17:15)' },
                { id: 'top-aor-11', title: 'Travelling Salesman Problem & Crew Assignment Models', duration: 30, objectives: ['Prevent subtours in TSP and schedule airline/bus crew pairings cleanly.'], notes: 'Travelling Salesman extends Assignment by forbidding subtours until a single Hamiltonian tour completes; Crew Assignment balances layover hours and turnaround constraints.', summary: 'Route sequencing (TSP) and shift/crew scheduling applications.', examples: ['Routing delivery van across 5 Coimbatore depots at minimum km.'], definitions: [{ term: 'Subtour Elimination', definition: 'Restriction ensuring one closed tour visits every city once.' }], video: 'Lecture 2.6: TSP & Crew Assignment (15:45)' },
              ],
            },
            {
              id: 'aor-u3', unitNumber: 3, title: 'Unit III: Integer Linear Programming and Game Theory',
              topics: [
                { id: 'top-aor-12', title: 'Pure & Mixed ILP: Branch and Bound Algorithm', duration: 35, objectives: ['Solve Pure and Mixed Integer LP problems by recursive branching and LP bounding.'], notes: 'Branch and Bound solves the LP relaxation first, branches on a fractional integer-constrained variable (x_j <= floor, x_j >= ceil), and prunes dominated or infeasible subtrees.', summary: 'Exact optimal integer solutions via tree pruning.', examples: ['Capital-constrained warehouse count decision (Pure ILP).'], definitions: [{ term: 'LP Relaxation', definition: 'Continuous LP solved by dropping integer constraints to get a bound.' }], video: 'Lecture 3.1: Branch & Bound for Pure & Mixed ILP (18:10)' },
                { id: 'top-aor-13', title: 'ILP Cutting Plane Algorithm (Gomory Cut)', duration: 30, objectives: ['Derive Gomory fractional cuts from optimal Simplex rows.'], notes: 'Cutting Plane appends valid linear inequalities generated from fractional basic rows that slice off non-integer LP vertices without excluding any integer feasible solution.', summary: 'Generates fractional cuts tightening LP relaxation to integer optima.', examples: ['Gomory cut from simplex row x1 + (3/4)s1 + (1/4)s2 = 7/2.'], definitions: [{ term: 'Gomory Cut', definition: 'Valid inequality derived from fractional parts of Simplex coefficients.' }], video: 'Lecture 3.2: Cutting Plane Algorithm (15:30)' },
                { id: 'top-aor-14', title: 'Game Theory: Two-Person Zero-Sum, Saddle Point & Dominance', duration: 30, objectives: ['Identify minimax/maximin Saddle Points and simplify payoff matrices via Dominance Rules.'], notes: 'In a two-person zero-sum game, if maximin equals minimax, a pure-strategy saddle point exists; dominated strategies (always strictly worse) are pruned before solving.', summary: 'Competitive pure-strategy equilibria and payoff matrix reduction.', examples: ['Two competing telecom brands pricing strategy 3×3 payoff matrix.'], definitions: [{ term: 'Saddle Point', definition: 'Payoff entry simultaneously minimum in its row and maximum in its column.' }], video: 'Lecture 3.3: Zero-Sum Games, Saddle Point & Dominance (16:20)' },
                { id: 'top-aor-15', title: 'Matrix, Convex Linear Combination, Graphical & LP Game Solutions', duration: 35, objectives: ['Compute mixed strategies via Convex Linear Combination (Averages), Matrix Inversion, Graphical 2×n/m×2, and LP equivalence.'], notes: 'When no saddle point exists, players randomize strategies via expected payoff probabilities solved by 2×2 algebraic averages, Matrix formulas, m×2/2×n Graphical envelopes, or Primal-Dual LP.', summary: 'Complete toolkit for mixed-strategy Nash equilibria.', examples: ['Solving 2×4 advertising payoff game via Graphical lower-envelope.'], definitions: [{ term: 'Mixed Strategy', definition: 'Optimal probability distribution across pure strategy choices.' }], video: 'Lecture 3.4: Matrix, Graphical & LP Solutions in Games (18:45)' },
              ],
            },
            {
              id: 'aor-u4', unitNumber: 4, title: 'Unit IV: Inventory Models, Simulation and Decision Theory',
              topics: [
                { id: 'top-aor-16', title: 'Inventory Models: EOQ & EBQ (With & Without Shortages)', duration: 35, objectives: ['Derive optimal lot size Q* and backorder levels under EOQ and Economic Batch Quantity (EBQ).'], notes: 'EOQ minimizes ordering + holding costs for instantaneous replenishment; EBQ (EPQ) incorporates finite production rate p > d; shortage-allowed models add backorder penalty cost.', summary: 'Deterministic inventory & batch sizing with/without stockouts.', examples: ['Computing EBQ cycle time when factory output is 400/day vs 150/day demand.'], definitions: [{ term: 'EBQ / EPQ', definition: 'Optimal production batch size accounting for finite manufacturing rate.' }], video: 'Lecture 4.1: EOQ & EBQ Models (17:50)' },
                { id: 'top-aor-17', title: 'Quantity Discount Inventory Models', duration: 25, objectives: ['Compare total annual purchase + ordering + holding cost across price breaks.'], notes: 'Under all-units quantity discounts, evaluate feasibility from highest-discount bracket downward and compare total annual cost at break points vs feasible EOQs.', summary: 'Determines whether bulk supplier discounts reduce total annual cost.', examples: ['Evaluating 3-tier supplier price-break schedule.'], definitions: [{ term: 'Price Break', definition: 'Order-quantity threshold triggering lower unit purchase price.' }], video: 'Lecture 4.2: Quantity Discount Models (14:00)' },
                { id: 'top-aor-18', title: 'Decision Under Risk, Decision Trees & Uncertainty', duration: 35, objectives: ['Apply EMV, EOL, EVPI, Decision Trees, Maximax, Maximin, Hurwicz, Laplace & Regret criteria.'], notes: 'Decision Making Under Risk assigns state probabilities (EMV/Decision Trees); Decision Making Under Uncertainty evaluates payoff tables without probabilities using Laplace, Maximin, Maximax, Hurwicz alpha, and Minimax Regret.', summary: 'Structured strategic choice under probabilistic risk and complete uncertainty.', examples: ['Multi-stage plant expansion Decision Tree with market survey EMV.'], definitions: [{ term: 'EVPI', definition: 'Expected Value of Perfect Information = EPPI - Max EMV.' }], video: 'Lecture 4.3: Risk, Decision Trees & Uncertainty Criteria (18:15)' },
                { id: 'top-aor-19', title: 'Simulation Techniques for Decision Making', duration: 30, objectives: ['Run Monte Carlo random-number simulations for stochastic demand and queuing systems.'], notes: 'Monte Carlo simulation generates pseudo-random numbers mapped through cumulative probability tables to test inventory, investment, and arrival policies under uncertainty.', summary: 'Replaces closed-form assumptions with empirical random-number experiments.', examples: ['10-day bakery demand & spoilage Monte Carlo simulation table.'], definitions: [{ term: 'Monte Carlo Simulation', definition: 'Stochastic sampling using random numbers mapped to empirical CDFs.' }], video: 'Lecture 4.4: Monte Carlo Simulation in Management (16:10)' },
              ],
            },
            {
              id: 'aor-u5', unitNumber: 5, title: 'Unit V: Queuing Theory and Replacement Models',
              topics: [
                { id: 'top-aor-20', title: 'Queuing Theory: Single & Multi-Channel Models (Infinite Source)', duration: 35, objectives: ['Compute Lq, Ls, Wq, Ws and P(n) for M/M/1 and M/M/s infinite-calling-source queues.'], notes: 'For Poisson arrivals (lambda) and exponential service (mu), single-server M/M/1 and multi-server M/M/s formulas quantify congestion, utilization rho, and average wait times.', summary: 'Balances server staffing cost against customer waiting time.', examples: ['Comparing 1 vs 2 bank teller counters for customer wait-time SLA.'], definitions: [{ term: 'Little’s Law', definition: 'L = lambda × W linking average queue length and average wait time.' }], video: 'Lecture 5.1: Single & Multi-Channel Queuing Models (18:25)' },
                { id: 'top-aor-21', title: 'Individual Replacement Models (With & Without Time Value of Money)', duration: 30, objectives: ['Determine optimal asset replacement year minimizing average annual cost and PV factor cost.'], notes: 'Assets whose maintenance grows with age are replaced when current marginal annual cost exceeds weighted average cost (or discounted present-value weighted average under interest factor v^n).', summary: 'Optimal machine replacement age with and without discounting.', examples: ['Determining optimal replacement year for delivery truck at 10% discount rate.'], definitions: [{ term: 'Present Worth Factor', definition: 'Discount factor v = 1 / (1 + r) weighting future cash outflows.' }], video: 'Lecture 5.2: Individual Replacement With & Without TVM (16:00)' },
                { id: 'top-aor-22', title: 'Group Replacement Models', duration: 25, objectives: ['Compare individual failure replacement vs scheduled group replacement intervals.'], notes: 'For items that fail suddenly (lamps, sensors), Markov survival probabilities predict periodic failures to identify the lowest-cost group replacement interval.', summary: 'Optimizes bulk preventive replacement cycles.', examples: ['Warehouse LED lighting 3-month vs 4-month group replacement analysis.'], definitions: [{ term: 'Failure Probability', definition: 'Proportion of surviving units failing in age interval t.' }], video: 'Lecture 5.3: Group Replacement Policy (13:45)' },
              ],
            },
          ],
        },
        {
          id: 'crs-mb25201',
          subjectCode: 'MB25201',
          subjectName: 'Financial Management',
          programmeCode: 'MBA',
          semester: 2,
          professorId: 'prof-1',
          professorName: 'Mrs. GOKILAPRIYA K',
          title: 'Fundamentals, Legal/Tax Support, Reporting, Profitability & Working Capital Budgeting',
          description: '1. Fundamentals of Financial Management; 2. Financial, Legal & Tax Support; 3. Financial & Management Accounting; 4. Business Profitability; 5. Working Capital Budgeting.',
          status: 'Published',
          sharedAccessProgrammes: ['MBA'],
          enrolledCount: 60,
          units: [
            {
              id: 'fm-u1', unitNumber: 1, title: 'Unit 1: Fundamentals of Financial Management',
              topics: [
                { id: 'top-fm-1', title: 'Main Point and Content of Financial Management', duration: 25, objectives: ['Define scope, wealth-maximization objective, and core capital allocation decisions.'], notes: 'Financial management governs acquiring, financing, and managing corporate assets to maximize shareholder value while maintaining liquidity and solvency.', summary: 'Core scope and value-creation purpose of corporate finance.', examples: ['Balancing investment, financing, and dividend decisions in an enterprise.'], definitions: [{ term: 'Wealth Maximization', definition: 'Maximizing net present value and market price per equity share.' }], video: 'Lecture 1.1: Content of Financial Management (13:30)' },
                { id: 'top-fm-2', title: 'Role of Financial Manager in the Firm’s Management', duration: 25, objectives: ['Analyze treasury, controllership, risk stewardship, and board advisory duties.'], notes: 'The Financial Manager bridges capital markets and internal operations—forecasting cash needs, raising debt/equity, optimizing working capital, and evaluating strategic investments.', summary: 'Executive role of CFO/financial manager across firm decisions.', examples: ['CFO trade-off between long-term term loan vs rights issue.'], definitions: [{ term: 'Treasury Function', definition: 'Managing cash, banking relations, funding, and financial risk.' }], video: 'Lecture 1.2: Role of the Financial Manager (14:10)' },
                { id: 'top-fm-3', title: 'Principles and Functions of Financial Management', duration: 25, objectives: ['Apply liquidity, profitability, risk-return, and financial control principles.'], notes: 'Key principles include risk-return parity, time value of money, incremental cashflow focus, and diversification across financing & investment functions.', summary: 'Core operating principles and recurring finance functions.', examples: ['Evaluating risk-return trade-off across expansion portfolios.'], definitions: [{ term: 'Risk-Return Principle', definition: 'Higher expected financial return demands accepting higher variance.' }], video: 'Lecture 1.3: Principles & Functions (13:45)' },
                { id: 'top-fm-4', title: 'Operating Conditions, Organizational & Informational Support', duration: 25, objectives: ['Design finance department structure and MIS/ERP informational flows.'], notes: 'Effective financial management relies on clear accountability (treasury vs accounting), real-time ERP/MIS dashboards, and statutory governance.', summary: 'Organizational architecture and financial MIS support systems.', examples: ['Integrating general ledger with treasury cash-forecasting feeds.'], definitions: [{ term: 'Financial MIS', definition: 'Structured reporting pipeline delivering KPIs to decision makers.' }], video: 'Lecture 1.4: Organizational & Informational Support (12:50)' },
                { id: 'top-fm-5', title: 'Strategy and Tactics: Methods and Techniques of Financial Management', duration: 30, objectives: ['Distinguish long-term financial strategy from short-term liquidity tactics and toolkit techniques.'], notes: 'Strategy targets capital structure, M&A, and ROE horizons; tactics execute day-to-day credit collection, discounting, factoring, and short-term hedging.', summary: 'Strategic vs tactical financial methods and analytical tools.', examples: ['Deploying ratio analysis, NPV screening, and cash-conversion-cycle control.'], definitions: [{ term: 'Financial Tactics', definition: 'Short-term operational levers stabilizing liquidity and working capital.' }], video: 'Lecture 1.5: Financial Strategy & Tactics (15:20)' },
              ],
            },
            {
              id: 'fm-u2', unitNumber: 2, title: 'Unit 2: Financial, Legal and Tax Support of the Business',
              topics: [
                { id: 'top-fm-6', title: 'Business Environment: Legal and Tax Systems', duration: 25, objectives: ['Assess corporate law, GST, income tax, and regulatory compliance effects on cashflows.'], notes: 'Corporate financial policy operates within Companies Act governance, contract laws, indirect taxes (GST), and corporate tax depreciation schedules.', summary: 'How statutory legal and tax codes frame financial decisions.', examples: ['Impact of depreciation tax shield on after-tax equipment cashflows.'], definitions: [{ term: 'Tax Shield', definition: 'Tax reduction generated by allowable deductions like interest or depreciation.' }], video: 'Lecture 2.1: Legal & Tax Business Environment (14:00)' },
                { id: 'top-fm-7', title: 'Influence of External Environment on Business Strategy', duration: 25, objectives: ['Adapt financing & pricing strategy to inflation, interest rates, and FX volatility.'], notes: 'Macroeconomic shifts—RBI repo rate changes, inflation, regulatory reforms, and demand cycles—directly alter corporate WACC and strategic timing.', summary: 'Linking external macro/regulatory dynamics to corporate strategy.', examples: ['Locking fixed-rate debentures ahead of central bank rate hikes.'], definitions: [{ term: 'Macroeconomic Risk', definition: 'Sensitivity of firm cash flows to rates, inflation, and GDP cycles.' }], video: 'Lecture 2.2: External Environment & Strategy (13:40)' },
                { id: 'top-fm-8', title: 'Tax Planning of the Enterprise', duration: 25, objectives: ['Differentiate legal tax planning from tax avoidance/evasion within financial management.'], notes: 'Proactive enterprise tax planning structures debt vs leasing, SEZ incentives, R&D credits, and capital-gain timing legally to preserve after-tax FCF.', summary: 'Optimizing after-tax corporate cash flows via compliant tax planning.', examples: ['Lease-vs-buy tax shield comparison under corporate tax slabs.'], definitions: [{ term: 'Tax Planning', definition: 'Arranging business transactions lawfully to minimize tax incidence.' }], video: 'Lecture 2.3: Enterprise Tax Planning (14:30)' },
                { id: 'top-fm-9', title: 'Financial Markets: Money Market, Capital Market & Instruments', duration: 30, objectives: ['Compare short-term money markets (T-bills, CP, CD) with capital markets (equity, bonds, derivatives).'], notes: 'Money markets trade short-term liquidity instruments (<1 year) like Commercial Paper and Treasury Bills; Capital markets mobilize long-term funds via shares, debentures, and instruments.', summary: 'Architecture of short-term money vs long-term capital markets.', examples: ['Issuing 90-day Commercial Paper vs 7-year corporate NCDs.'], definitions: [{ term: 'Money Market', definition: 'Wholesale market for high-liquidity short-term debt (< 1 year).' }], video: 'Lecture 2.4: Financial Markets & Instruments (16:15)' },
                { id: 'top-fm-10', title: 'Financial Institutions, Intermediaries, Percentages and Rates', duration: 30, objectives: ['Examine investment companies, banks, intermediaries, and effective vs nominal interest rates.'], notes: 'Financial intermediaries (commercial banks, NBFCs, investment banks, mutual funds) channel savings at spread rates; understanding compounding, effective annual rate (EAR), and yield curves is essential.', summary: 'Intermediary roles, bank services, and interest-rate mechanics.', examples: ['Converting 12% monthly nominal rate to 12.68% Effective Annual Rate.'], definitions: [{ term: 'Financial Intermediary', definition: 'Institution bridging surplus savers and capital-seeking borrowers.' }], video: 'Lecture 2.5: Institutions & Rate Mechanics (15:10)' },
              ],
            },
            {
              id: 'fm-u3', unitNumber: 3, title: 'Unit 3: Financial and Management Accounting and Reporting',
              topics: [
                { id: 'top-fm-11', title: 'Characteristics, Purpose & Principles of Financial & Management Accounting', duration: 25, objectives: ['Contrast statutory external financial accounting with forward-looking management accounting.'], notes: 'Financial accounting enforces GAAP/Ind-AS historical reporting for external stakeholders; management accounting prioritizes timely cost, margin, and variance analysis for managers.', summary: 'Purpose, tasks, and principles uniting both accounting tracks.', examples: ['Quarterly statutory P&L vs weekly factory variance scorecard.'], definitions: [{ term: 'Accrual Principle', definition: 'Recognizing revenues and expenses when earned/incurred, not just cash settled.' }], video: 'Lecture 3.1: Accounting Principles & Tasks (14:20)' },
                { id: 'top-fm-12', title: 'Financial Reporting: State, Results & Cash Flows', duration: 30, objectives: ['Interpret Balance Sheet, Income Statement, and Operating/Investing/Financing Cash Flows.'], notes: 'Financial reporting captures financial position (Balance Sheet), performance (P&L), and liquidity velocity (Cash Flow Statement), exposing profit vs cash divergence.', summary: 'Reading core financial statements holistically.', examples: ['Diagnosing profitable firm facing negative Operating Cash Flow due to receivables spike.'], definitions: [{ term: 'Operating Cash Flow', definition: 'Net cash generated directly by core business operations.' }], video: 'Lecture 3.2: Financial State, Results & Cash Flows (16:40)' },
                { id: 'top-fm-13', title: 'Financial Reporting Presentation for Capital Attracting', duration: 25, objectives: ['Structure transparent audited disclosures and investor metrics to attract external capital.'], notes: 'Clear, standardized, auditable financial presentations lower perceived investor risk, tighten bond yields, and strengthen equity valuation during fundraising.', summary: 'Investor-grade reporting clarity to lower cost of capital.', examples: ['Investor deck EBITDA bridge, debt-coverage ratios, and guidance notes.'], definitions: [{ term: 'Capital Attractiveness', definition: 'Credibility of financial disclosures influencing funding cost and valuation.' }], video: 'Lecture 3.3: Reporting for Capital Raising (13:50)' },
                { id: 'top-fm-14', title: 'Management and Social Internal Reports of the Enterprise', duration: 25, objectives: ['Design internal segment profitability dashboards and ESG/social responsibility reports.'], notes: 'Internal reports guide departmental accountability (segment P&L, capex utilization) while social/sustainability reports measure workforce safety, CSR, and environmental impact.', summary: 'Internal management packs and enterprise social/ESG reporting.', examples: ['Monthly branch contribution pack + annual ESG carbon-water report.'], definitions: [{ term: 'Internal Social Report', definition: 'Enterprise disclosure tracking employee welfare, community & sustainability KPIs.' }], video: 'Lecture 3.4: Internal & Social Reports (13:15)' },
              ],
            },
            {
              id: 'fm-u4', unitNumber: 4, title: 'Unit 4: Management of Business Profitability',
              topics: [
                { id: 'top-fm-15', title: 'Essence of Revenue, Expenses and Profit/Loss', duration: 25, objectives: ['Distinguish gross revenue, operating expenses, EBIT, and net profit/loss drivers.'], notes: 'Sustainable profitability dissects gross margin, operating leverage, non-operating items, and cash-backed net earnings rather than top-line volume alone.', summary: 'Core profitability equations and margin hierarchy.', examples: ['Reconciling gross profit margin vs EBITDA and PAT margins.'], definitions: [{ term: 'EBITDA', definition: 'Earnings before interest, taxes, depreciation, and amortization.' }], video: 'Lecture 4.1: Revenue, Expenses & Profit Drivers (13:30)' },
                { id: 'top-fm-16', title: 'Cost Classification & Allocation (Fixed vs Variable)', duration: 30, objectives: ['Classify fixed, variable, semifixed/semivariable, direct/indirect costs and allocate overheads.'], notes: 'Separating mixed (semivariable) costs into fixed and variable elements using High-Low or regression enables accurate unit costing and flexible budgeting.', summary: 'Cost behavior taxonomy and fixed/variable separation methods.', examples: ['Splitting factory power bill into fixed base charge + variable kWh rate.'], definitions: [{ term: 'Semivariable Cost', definition: 'Cost containing both fixed baseline charge and volume-proportional portion.' }], video: 'Lecture 4.2: Cost Classification & Allocation (15:50)' },
                { id: 'top-fm-17', title: 'Activity-Based Costing (ABC-Costing)', duration: 30, objectives: ['Assign indirect overheads accurately via activity cost pools and cost drivers.'], notes: 'ABC eliminates cross-subsidization caused by single machine-hour rates by tracing overheads to specific setup, inspection, and batch-handling cost drivers.', summary: 'Precision overhead costing through activity drivers.', examples: ['Re-costing low-volume custom SKUs vs high-volume standard SKUs under ABC.'], definitions: [{ term: 'Cost Driver', definition: 'Measurable operational event causing an activity’s overhead cost.' }], video: 'Lecture 4.3: Activity-Based Costing (ABC) (16:30)' },
                { id: 'top-fm-18', title: 'Cost-Volume-Profit Analysis (CVP-Analysis)', duration: 30, objectives: ['Compute Break-Even Point (units & value) and target-profit sales volumes.'], notes: 'CVP models profit responsiveness across sales price, unit variable cost, volume, and fixed cost: BEP Units = Fixed Cost / Unit Contribution.', summary: 'Break-even modeling and profit planning.', examples: ['Finding BEP of 4,000 units and target ₹10L profit volume.'], definitions: [{ term: 'Break-Even Point', definition: 'Sales level where Total Revenue equals Total Cost (zero profit).' }], video: 'Lecture 4.4: CVP & Break-Even Analysis (16:10)' },
                { id: 'top-fm-19', title: 'Contribution Margin, Margin of Safety & Operating Leverage', duration: 30, objectives: ['Calculate P/V ratio, Margin of Safety %, and Degree of Operating Leverage (DOL).'], notes: 'Contribution Margin = Sales - Variable Cost; Margin of Safety measures buffer above BEP; DOL = Contribution / EBIT quantifies how sharply EBIT amplifies sales changes.', summary: 'Measures profit sensitivity and downside safety cushion.', examples: ['Firm with DOL = 3.2× seeing +32% EBIT gain on +10% revenue rise.'], definitions: [{ term: 'Operating Leverage', definition: 'Sensitivity of operating profit (EBIT) to changes in sales due to fixed costs.' }], video: 'Lecture 4.5: Margin of Safety & Operating Leverage (15:40)' },
              ],
            },
            {
              id: 'fm-u5', unitNumber: 5, title: 'Unit 5: Budgeting as the Instrument of Working Capital Management',
              topics: [
                { id: 'top-fm-20', title: 'Budgeting in Financial Planning: Directions & Types', duration: 25, objectives: ['Compare operating, financial, static, flexible, and zero-based budgets.'], notes: 'Budgeting operationalizes financial plans across short-term working capital cycles, enforcing coordination between sales, production, procurement, and cash.', summary: 'Architecture and types of enterprise budgeting.', examples: ['Flexible budget adjustment for 80% vs 100% plant capacity utilization.'], definitions: [{ term: 'Master Budget', definition: 'Integrated consolidation of operating, cash, and capital budgets.' }], video: 'Lecture 5.1: Budgeting Framework & Types (14:00)' },
                { id: 'top-fm-21', title: 'Sales, Production & Direct Material Cost Budgets', duration: 30, objectives: ['Sequence revenue forecast → required production units → raw-material purchase budgets.'], notes: 'Budgeting starts with the Sales Budget; Production = Budgeted Sales + Closing FG - Opening FG; Material Purchase accounts for usage plus desired raw stock buffer.', summary: 'Front-end operating budgets driving procurement cash outflows.', examples: ['Quarterly material purchase schedule with 20% ending-stock buffer.'], definitions: [{ term: 'Production Budget', definition: 'Unit manufacturing plan linking sales demand and inventory policy.' }], video: 'Lecture 5.2: Sales, Production & Material Budgets (15:45)' },
                { id: 'top-fm-22', title: 'Direct Wages, Overhead, Stock & Administrative Expenses Budgets', duration: 25, objectives: ['Compile labor-hour cost, factory/admin overheads, and finished goods valuation budgets.'], notes: 'Wage and overhead budgets convert production hours into direct labor cost, departmental overhead absorption rates, and closing finished-goods inventory balances.', summary: 'Operational cost budgets feeding unit COGS and SG&A plans.', examples: ['Departmental factory + SG&A overhead budget worksheet.'], definitions: [{ term: 'Cost of Goods Budget', definition: 'Sum of direct material, direct wages, and production overheads.' }], video: 'Lecture 5.3: Wages, Overhead & Stock Budgets (14:15)' },
                { id: 'top-fm-23', title: 'Profit and Loss & Cash Flow Budget Preparation', duration: 30, objectives: ['Prepare pro-forma P&L and month-by-month Cash Receipts/Disbursements budgets.'], notes: 'Cash budgets translate accrual revenues and payables into actual monthly collection/payment timings, identifying working-capital borrowing deficits or surplus investment windows.', summary: 'Transforms operating budgets into pro-forma earnings and liquidity plans.', examples: ['3-month rolling cash budget with 60% cash / 40% 30-day credit collections.'], definitions: [{ term: 'Cash Budget', definition: 'Periodic schedule forecasting cash inflows, outflows, and minimum cash buffer.' }], video: 'Lecture 5.4: P&L & Cash Flow Budgets (16:50)' },
                { id: 'top-fm-24', title: 'Capital Budget, Balance Sheet Budget & Control of Indicators', duration: 30, objectives: ['Finalize Budgeted Balance Sheet and monitor budget vs actual variance indicators.'], notes: 'Capex budgets integrate long-term asset additions into the Projected Balance Sheet; continuous variance control tracks price, volume, and working-capital turnover deviations.', summary: 'Closes the financial planning loop with projected balance sheets and KPI control.', examples: ['Working capital variance alert triggered when DSO exceeds 48 days.'], definitions: [{ term: 'Budgetary Control', definition: 'Comparing actual financial indicators against budgeted targets for corrective action.' }], video: 'Lecture 5.5: Capital, Balance Sheet & Budget Control (15:25)' },
              ],
            },
          ],
        },
        {
          id: 'crs-mb25c09',
          subjectCode: 'MB25C09',
          subjectName: 'Human Resource Management',
          programmeCode: 'MBA',
          semester: 2,
          professorId: 'prof-1',
          professorName: 'Mrs. GOKILAPRIYA K',
          title: 'HRM Foundations, Planning, Training & Development, Compensation, Evaluation & Control',
          description: 'Unit I: Introduction to HRM; Unit II: HR Planning; Unit III: Training & Executive Development; Unit IV: Employee Compensation; Unit V: Performance Evaluation & Control.',
          status: 'Published',
          sharedAccessProgrammes: ['MBA'],
          enrolledCount: 60,
          units: [
            {
              id: 'hrm-u1', unitNumber: 1, title: 'Unit I: Introduction to Human Resource Management',
              topics: [
                { id: 'top-hrm-1', title: 'Importance of Human Resources & Objectives of HRM', duration: 30, objectives: ['Explain why human capital drives sustainable competitive advantage and classify societal, organizational, functional & personal HRM objectives.'], notes: 'Human resources transform technology, capital, and strategy into customer value. Core HRM objectives balance productivity, talent engagement, statutory compliance, and career fulfillment.', summary: 'Foundational importance and fourfold objectives of HRM.', examples: ['Aligning talent retention KPIs with branch expansion objectives.'], definitions: [{ term: 'Human Resource Management', definition: 'Strategic procurement, development, compensation, and retention of workforce.' }], video: 'Lecture 1.1: Importance & Objectives of HRM (15:00)' },
                { id: 'top-hrm-2', title: 'Human Resource Policies', duration: 25, objectives: ['Formulate clear, fair, compliant HR policies covering leave, conduct, hiring, and safety.'], notes: 'Written HR policies establish consistent, transparent decision guidelines across managers—reducing ambiguity, bias, and compliance exposure.', summary: 'Designing actionable institutional HR policy frameworks.', examples: ['Hybrid work, anti-harassment, and fair-promotion policy handbook.'], definitions: [{ term: 'HR Policy', definition: 'Predetermined standing guideline directing uniform people-management decisions.' }], video: 'Lecture 1.2: Formulating HR Policies (13:40)' },
                { id: 'top-hrm-3', title: 'Role of Human Resource Manager', duration: 25, objectives: ['Evaluate strategic partner, employee advocate, administrative expert, and change-agent roles.'], notes: 'The modern HR Manager operates beyond payroll administration—partnering with business heads on workforce capability, culture, change management, and labor compliance.', summary: 'Ulrich multi-role model and competencies of the HR Manager.', examples: ['HR Business Partner leading post-merger cultural integration.'], definitions: [{ term: 'Strategic HR Partner', definition: 'HR leader co-designing talent systems with corporate leadership.' }], video: 'Lecture 1.3: Role of the HR Manager (14:15)' },
              ],
            },
            {
              id: 'hrm-u2', unitNumber: 2, title: 'Unit II: Human Resource Planning',
              topics: [
                { id: 'top-hrm-4', title: 'Importance of Human Resource Planning', duration: 30, objectives: ['Forecast workforce demand and supply gaps proactively to avoid shortages or surpluses.'], notes: 'HR Planning (HRP) translates business expansion targets into timely right-number, right-skill hiring schedules using trend analysis, ratio models, and Markov succession tables.', summary: 'Proactive talent demand forecasting and gap planning.', examples: ['Planning 40 analytics hires 6 months ahead of plant digitization.'], definitions: [{ term: 'Human Resource Planning', definition: 'Systematic process forecasting future talent demand and supply balance.' }], video: 'Lecture 2.1: Importance of HRP (15:10)' },
                { id: 'top-hrm-5', title: 'Internal and External Sources of Human Resources', duration: 25, objectives: ['Compare internal promotions/transfers/referrals against external campus, portal & agency sourcing.'], notes: 'Internal sources boost morale and retention with proven culture fit; external sources inject fresh skills, diversity, and specialized domain expertise.', summary: 'Evaluating internal mobility vs external talent markets.', examples: ['Internal job posting (IJP) vs campus MBA recruitment drives.'], definitions: [{ term: 'Internal Mobility', definition: 'Filling openings via internal promotion, job rotation, or transfer.' }], video: 'Lecture 2.2: Internal & External Talent Sources (13:55)' },
                { id: 'top-hrm-6', title: 'Recruitment, Selection & Socialization', duration: 35, objectives: ['Design end-to-end recruitment funnels, structured selection assessments, and onboarding socialization.'], notes: 'Recruitment attracts qualified applicants; Selection filters best-fit candidates via aptitude tests, structured interviews & background checks; Socialization integrates new hires into organizational norms.', summary: 'Attracting, selecting, and onboarding high-fit employees.', examples: ['3-stage campus selection workflow + 90-day onboarding buddy plan.'], definitions: [{ term: 'Organizational Socialization', definition: 'Structured onboarding acclimatizing new hires to culture, roles, and peers.' }], video: 'Lecture 2.3: Recruitment, Selection & Socialization (17:20)' },
              ],
            },
            {
              id: 'hrm-u3', unitNumber: 3, title: 'Unit III: Training and Executive Development',
              topics: [
                { id: 'top-hrm-7', title: 'Types of Training Methods', duration: 30, objectives: ['Compare on-the-job (job rotation, coaching, apprenticeship) and off-the-job (vestibule, simulation, role-play) methods.'], notes: 'Operational training equips employees with immediate job skills via structured OJT coaching, vestibule simulations, and interactive e-learning modules.', summary: 'On-the-job and off-the-job skill training techniques.', examples: ['Simulated ERP sandbox onboarding before live floor deployment.'], definitions: [{ term: 'Vestibule Training', definition: 'Off-the-job instruction using duplicate workplace equipment in a safe lab.' }], video: 'Lecture 3.1: Types of Employee Training (15:30)' },
                { id: 'top-hrm-8', title: 'Executive Development Methods', duration: 30, objectives: ['Apply management games, case studies, sensitivity/T-group training, and action learning for leaders.'], notes: 'Executive development prepares senior leaders for strategic ambiguity through Harvard-style case analysis, business war-games, executive coaching, and cross-functional stretch projects.', summary: 'Leadership capability building through experiential methods.', examples: ['In-basket exercise and strategic crisis simulation for MBA managers.'], definitions: [{ term: 'In-Basket Exercise', definition: 'Timed leadership simulation prioritizing realistic memos, emails, and escalations.' }], video: 'Lecture 3.2: Executive Development Methods (16:05)' },
                { id: 'top-hrm-9', title: 'Purpose and Benefits of Training & Development', duration: 25, objectives: ['Measure training ROI using Kirkpatrick’s 4 levels (Reaction, Learning, Behavior, Results).'], notes: 'Systematic T&D raises productivity, reduces error rates and attrition, builds succession benches, and strengthens employer brand.', summary: 'Strategic purpose, benefits, and ROI evaluation of T&D.', examples: ['Measuring 18% drop in defect rates post Six-Sigma operator training.'], definitions: [{ term: 'Kirkpatrick Model', definition: 'Four-level framework evaluating Reaction, Learning, Behavior, and Business Results.' }], video: 'Lecture 3.3: Purpose & Benefits of T&D (13:45)' },
              ],
            },
            {
              id: 'hrm-u4', unitNumber: 4, title: 'Unit IV: Employee Compensation',
              topics: [
                { id: 'top-hrm-10', title: 'Compensation Plan, Reward & Motivation', duration: 30, objectives: ['Structure fixed base pay, variable incentives, benefits, and intrinsic rewards aligned to motivation theories.'], notes: 'Competitive compensation combines internal equity (job evaluation), external market parity, performance-linked incentives, and non-monetary recognition driving sustained motivation.', summary: 'Total rewards architecture linking pay, equity, and motivation.', examples: ['Sales balanced scorecard tying 70% fixed + 30% quarterly KPI bonus.'], definitions: [{ term: 'Total Rewards', definition: 'Combined monetary pay, benefits, incentives, and recognition programs.' }], video: 'Lecture 4.1: Compensation, Reward & Motivation (15:40)' },
                { id: 'top-hrm-11', title: 'Career Development', duration: 25, objectives: ['Integrate individual career aspirations with dual-ladder (technical vs managerial) succession pathways.'], notes: 'Structured career planning maps competencies, stretch assignments, and progression milestones—curbing mid-career turnover and cultivating future executives.', summary: 'Aligning individual growth trajectories with institutional succession.', examples: ['Dual career path allowing senior specialists to grow alongside managers.'], definitions: [{ term: 'Career Pathing', definition: 'Transparent sequence of roles and competencies enabling upward/lateral growth.' }], video: 'Lecture 4.2: Organizational Career Development (14:10)' },
                { id: 'top-hrm-12', title: 'Mentor–Protege Relationships', duration: 25, objectives: ['Design formal mentoring cohorts balancing sponsorship, psychosocial support, and knowledge transfer.'], notes: 'Effective Mentor–Protege partnerships pair seasoned leaders with emerging talent, accelerating institutional learning, executive visibility, and confident leadership transitions.', summary: 'Building impactful Mentor–Protege development programs.', examples: ['6-month structured VP-to-MBA management trainee mentoring match.'], definitions: [{ term: 'Mentoring', definition: 'Developmental relationship where an experienced mentor guides a protege’s career growth.' }], video: 'Lecture 4.3: Mentor–Protege Relationships (13:50)' },
              ],
            },
            {
              id: 'hrm-u5', unitNumber: 5, title: 'Unit V: Performance Evaluation and Control',
              topics: [
                { id: 'top-hrm-13', title: 'Performance Evaluation & Feedback', duration: 30, objectives: ['Conduct objective MBO, BARS, and 360-degree reviews with constructive developmental feedback.'], notes: 'Continuous evaluation measures outcomes and behaviors cleanly while mitigating halo, central-tendency, and recency biases through structured feedforward coaching.', summary: 'Modern appraisal methods and actionable feedback conversations.', examples: ['Quarterly OKR check-in + 360-degree peer/manager feedback calibration.'], definitions: [{ term: 'BARS', definition: 'Behaviorally Anchored Rating Scales linking numeric scores to observable actions.' }], video: 'Lecture 5.1: Performance Evaluation & Feedback (15:50)' },
                { id: 'top-hrm-14', title: 'The Control Process: Importance & Methods', duration: 25, objectives: ['Execute the 4-step HR control cycle: set standards, measure outcomes, analyze variances, take corrective action.'], notes: 'HR control tracks attrition, absenteeism, training compliance, and labor productivity against benchmarks using HR audits, balanced scorecards, and analytics.', summary: 'Ensuring HR strategy execution through systematic control loops.', examples: ['Monthly HR scorecard tracking cost-per-hire and regrettable attrition.'], definitions: [{ term: 'HR Audit', definition: 'Periodic review verifying policy compliance, records, and HR effectiveness.' }], video: 'Lecture 5.2: HR Control Process & Methods (14:00)' },
                { id: 'top-hrm-15', title: 'Grievances: Causes & Redressal Methods', duration: 30, objectives: ['Identify workplace grievance triggers and execute formal step-by-step redressal and escalation procedures.'], notes: 'Unresolved grievances regarding wages, supervision, shift fairness, or working conditions erode morale; timely open-door resolution and tiered grievance committees restore trust.', summary: 'Diagnosing root grievance causes and fair redressal mechanisms.', examples: ['Step-ladder grievance procedure escalating supervisor → HR → Arbitration Committee.'], definitions: [{ term: 'Grievance Redressal', definition: 'Formal transparent mechanism resolving employee complaints fairly and promptly.' }], video: 'Lecture 5.3: Grievance Causes & Redressal (15:15)' },
              ],
            },
          ],
        },
        {
          id: 'crs-mb25c11',
          subjectCode: 'MB25C11',
          subjectName: 'Operations Management',
          programmeCode: 'MBA',
          semester: 1,
          professorId: 'prof-1',
          professorName: 'Mrs. GOKILAPRIYA K',
          title: 'Lean Production, Inventory Control & Quality Systems',
          description: 'Facility layout, EOQ inventory models, JIT/Kanban, TQM, Six Sigma DMAIC, and supply-chain agility.',
          status: 'Published',
          sharedAccessProgrammes: ['MBA'],
          enrolledCount: 60,
          units: [
            {
              id: 'om-u1', unitNumber: 1, title: 'Unit 1: Inventory Control & Lean Operations',
              topics: [
                { id: 'top-om-1', title: 'EOQ, Reorder Point & Safety Stock', duration: 30, objectives: ['Minimize total annual ordering + holding costs via EOQ.'], notes: 'EOQ balances fixed setup/ordering charges against holding costs: Q* = sqrt(2DS/H).', summary: 'Optimal inventory replenishment sizing.', examples: ['Computing EOQ = 640 units with 2-day lead-time buffer.'], definitions: [{ term: 'Reorder Point', definition: 'Inventory threshold triggering replenishment during lead time.' }], video: 'Lecture 1.1: EOQ & Inventory Models (15:35)' },
                { id: 'top-om-2', title: 'Six Sigma DMAIC & Control Charts', duration: 30, objectives: ['Interpret X-bar and R statistical process control charts.'], notes: 'DMAIC (Define, Measure, Analyze, Improve, Control) reduces process variation toward 3.4 defects per million opportunities.', summary: 'Data-driven quality excellence in services & manufacturing.', examples: ['Eliminating cycle-time defects in fulfillment center.'], definitions: [{ term: 'Six Sigma', definition: 'Quality methodology targeting ≤3.4 DPMO.' }], video: 'Lecture 1.2: TQM & Six Sigma (16:45)' },
              ],
            },
          ],
        },
        {
          id: 'crs-mb25202',
          subjectCode: 'MB25202',
          subjectName: 'Business Analytics',
          programmeCode: 'MBA',
          semester: 1,
          professorId: 'prof-1',
          professorName: 'Mrs. GOKILAPRIYA K',
          title: 'Predictive Modeling, Multivariate Data & Executive BI',
          description: 'Exploratory analysis, hypothesis testing, multiple regression, classification, clustering, and BI dashboards.',
          status: 'Published',
          sharedAccessProgrammes: ['MBA'],
          enrolledCount: 60,
          units: [
            {
              id: 'ba-u1', unitNumber: 1, title: 'Unit 1: Regression & Predictive Decision Models',
              topics: [
                { id: 'top-ba-1', title: 'Multiple Linear Regression & Diagnostics', duration: 35, objectives: ['Evaluate Adjusted R², p-values, and VIF multicollinearity.'], notes: 'Multiple regression estimates outcome sensitivity across pricing, ad spend, and seasonality drivers.', summary: 'Quantifies business KPIs and forecasts revenue.', examples: ['Retail store monthly sales regression model in Excel/Python.'], definitions: [{ term: 'VIF', definition: 'Variance Inflation Factor measuring predictor collinearity.' }], video: 'Lecture 1.1: Multiple Regression Modeling (18:10)' },
                { id: 'top-ba-2', title: 'Customer Segmentation (K-Means)', duration: 30, objectives: ['Cluster RFM cohorts for targeted marketing campaigns.'], notes: 'K-Means groups customers by Recency, Frequency, and Monetary score using elbow-method validation.', summary: 'Turns transaction logs into actionable market segments.', examples: ['Segmenting 12,000 retail buyers into 4 RFM personas.'], definitions: [{ term: 'RFM Analysis', definition: 'Customer value scoring via Recency, Frequency, Monetary value.' }], video: 'Lecture 1.2: K-Means & RFM Segmentation (15:55)' },
              ],
            },
          ],
        },
      ],
      contentItems: [
        { id: 'cnt-1', title: 'Unit I: Linear Programming Formulation & Simplex Tableaux Notes', subjectCode: 'MB25C07', subjectName: 'Applied Operations Research', programmeCode: 'MBA', professorId: 'prof-1', professorName: 'Mrs. GOKILAPRIYA K', unit: 'Unit I', topic: 'Linear Programming – Formulation', contentType: 'Detailed Study Notes', difficulty: 'Intermediate', generatedDate: '2026-11-25', status: 'Published', body: 'Complete guide covering LP Formulation, Graphical Method, Primal Simplex, Big-M Penalty, Two-Phase Simplex, and Special LP Cases.', reviewComment: 'Approved — aligned with Unit I Syllabus.', history: [{ version: 'v1.0', date: '2026-11-24', actor: 'Mrs. GOKILAPRIYA K', action: 'Generated Draft' }, { version: 'v1.1', date: '2026-11-25', actor: 'Academic Admin', action: 'Approved & Published' }] },
        { id: 'cnt-2', title: 'Unit II: VAM Transportation, MODI & Hungarian Assignment Deck', subjectCode: 'MB25C07', subjectName: 'Applied Operations Research', programmeCode: 'MBA', professorId: 'prof-1', professorName: 'Mrs. GOKILAPRIYA K', unit: 'Unit II', topic: 'Optimality Check: MODI, Stepping Stone & Degeneracy', contentType: 'PowerPoint Presentation', difficulty: 'Intermediate', generatedDate: '2026-11-26', status: 'Under Review', body: 'Visual walkthrough of NWCR, Least Cost, VAM, MODI, Degeneracy, Transshipment, TSP & Crew Assignment.', reviewComment: '', history: [{ version: 'v1.0', date: '2026-11-26', actor: 'Mrs. GOKILAPRIYA K', action: 'Submitted for Review' }] },
        { id: 'cnt-3', title: 'Unit 4: ABC Costing, CVP & Operating Leverage Case Studies', subjectCode: 'MB25201', subjectName: 'Financial Management', programmeCode: 'MBA', professorId: 'prof-1', professorName: 'Mrs. GOKILAPRIYA K', unit: 'Unit 4', topic: 'Cost-Volume-Profit Analysis (CVP-Analysis)', contentType: 'Case Studies', difficulty: 'Intermediate', generatedDate: '2026-11-26', status: 'Published', body: 'Practical managerial profitability cases applying ABC Costing, Break-Even CVP, Margin of Safety, and Operating Leverage.', reviewComment: 'Approved for MBA Batch 2025.', history: [{ version: 'v1.0', date: '2026-11-26', actor: 'Mrs. GOKILAPRIYA K', action: 'Published' }] },
        { id: 'cnt-4', title: 'Unit V: Performance Evaluation, Control & Grievance Redressal Deck', subjectCode: 'MB25C09', subjectName: 'Human Resource Management', programmeCode: 'MBA', professorId: 'prof-1', professorName: 'Mrs. GOKILAPRIYA K', unit: 'Unit V', topic: 'Performance Evaluation & Feedback', contentType: 'Flashcards', difficulty: 'Beginner', generatedDate: '2026-11-27', status: 'Published', body: '20 flashcards covering HR policies, Recruitment/Selection/Socialization, Executive Development, Compensation, and Grievances.', reviewComment: 'Approved.', history: [{ version: 'v1.0', date: '2026-11-27', actor: 'Mrs. GOKILAPRIYA K', action: 'Published' }] },
        { id: 'cnt-5', title: 'Unit 1: EOQ & Six Sigma Control Chart Problem Set', subjectCode: 'MB25C11', subjectName: 'Operations Management', programmeCode: 'MBA', professorId: 'prof-1', professorName: 'Mrs. GOKILAPRIYA K', unit: 'Unit 1', topic: 'EOQ, Reorder Point & Safety Stock', contentType: 'Practical Exercises', difficulty: 'Intermediate', generatedDate: '2026-11-24', status: 'Published', body: 'Worked EOQ sensitivity and X-bar/R statistical quality control exercises.', reviewComment: 'Approved for MBA Sem 2.', history: [{ version: 'v1.0', date: '2026-11-24', actor: 'Mrs. GOKILAPRIYA K', action: 'Published' }] },
        { id: 'cnt-6', title: 'Unit 1: Multiple Regression & RFM Analytics Guide', subjectCode: 'MB25202', subjectName: 'Business Analytics', programmeCode: 'MBA', professorId: 'prof-1', professorName: 'Mrs. GOKILAPRIYA K', unit: 'Unit 1', topic: 'Multiple Linear Regression & Diagnostics', contentType: 'Detailed Study Notes', difficulty: 'Intermediate', generatedDate: '2026-11-26', status: 'Published', body: 'Practical managerial analytics guide for interpreting Adjusted R², VIF, and K-Means RFM clusters.', reviewComment: 'Approved for MBA Batch 2025.', history: [{ version: 'v1.0', date: '2026-11-26', actor: 'Academic Admin', action: 'Published' }] },
      ],
      professorPreferences: {
        teachingStyle: 'Case-Based & Analytical',
        explanationDepth: 'Balanced Academic & Industry',
        contentLength: 'Medium (1,200–1,800 words)',
        preferredLanguage: 'English',
        difficultyLevel: 'Intermediate',
        includePracticalExamples: true,
        diagramPreference: 'Decision Tables & Process Flows',
        presentationStyle: 'Executive Case Deck',
        customInstructions: 'Always frame quantitative OR, Finance, and HRM examples around KVIM MBA Batch 2025 university syllabus outcomes.',
      },
      questionBank: [
        { id: 'q-1', subjectCode: 'MB25C07', unit: 'Unit I', topic: 'Graphical Solution Method', type: 'MCQ', difficulty: 'Easy', bloomLevel: 'Understand', marks: 2, question: 'In the Graphical LP method, where does an optimal bounded solution always occur?', options: ['Center of feasible polygon', 'At a corner vertex of the feasible region', 'Outside constraints', 'Origin only'], correctOptionIndex: 1, explanation: 'Extreme corner points of the convex feasible region contain the optimal objective value.' },
        { id: 'q-2', subjectCode: 'MB25C07', unit: 'Unit I', topic: 'Simplex Methods (Primal, Penalty & Two-Phase)', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Apply', marks: 2, question: 'In Big-M Penalty Simplex, what does a positive artificial variable remaining in the final optimal basis indicate?', options: ['Unbounded solution', 'Infeasible LP problem', 'Multiple optima', 'Degenerate IBFS'], correctOptionIndex: 1, explanation: 'An artificial variable > 0 at termination proves no feasible solution satisfies original constraints.' },
        { id: 'q-3', subjectCode: 'MB25C07', unit: 'Unit II', topic: 'Optimality Check: MODI, Stepping Stone & Degeneracy', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Analyze', marks: 2, question: 'How many independent occupied allocations are needed to avoid degeneracy in an m×n Transportation matrix?', options: ['m × n', 'm + n', 'm + n - 1', 'm - n + 1'], correctOptionIndex: 2, explanation: 'A non-degenerate basic feasible solution requires m + n - 1 independent occupied cells.' },
        { id: 'q-4', subjectCode: 'MB25C07', unit: 'Unit III', topic: 'Two-Person Zero-Sum Games: Saddle Point & Dominance', type: 'MCQ', difficulty: 'Easy', bloomLevel: 'Understand', marks: 2, question: 'When does a Two-Person Zero-Sum Game possess a pure-strategy Saddle Point?', options: ['Maximin equals Minimax', 'Payoff matrix is empty', 'Row minimum > Column max', 'Dominance fails'], correctOptionIndex: 0, explanation: 'Equality of Maximin and Minimax yields a stable pure-strategy Saddle Point.' },
        { id: 'q-5', subjectCode: 'MB25201', unit: 'Unit 4', topic: 'Cost-Volume-Profit Analysis (CVP-Analysis)', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Apply', marks: 2, question: 'In CVP analysis, which metric equals Fixed Cost divided by Contribution Margin per unit?', options: ['Operating Leverage', 'Break-Even Point (Units)', 'Margin of Safety', 'Acid-Test Ratio'], correctOptionIndex: 1, explanation: 'Break-Even Point in units occurs where total contribution equals fixed costs.' },
        { id: 'q-6', subjectCode: 'MB25201', unit: 'Unit 5', topic: 'Profit and Loss & Cash Flow Budget Preparation', type: 'MCQ', difficulty: 'Easy', bloomLevel: 'Understand', marks: 2, question: 'Which instrument translates projected sales, production, and credit collection lags into monthly liquidity forecasting?', options: ['Capital Budget', 'Cash Flow Budget', 'Audit Trail', 'Tax Return'], correctOptionIndex: 1, explanation: 'The Cash Flow Budget tracks exact timing of cash receipts and disbursements.' },
        { id: 'q-7', subjectCode: 'MB25C09', unit: 'Unit V', topic: 'Grievances: Causes & Redressal Methods', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Analyze', marks: 2, question: 'Which HR mechanism provides a structured step-by-step path to resolve employee complaints fairly and promptly?', options: ['Grievance Redressal Procedure', 'Vestibule Training', 'Job Rotation', 'External Recruitment'], correctOptionIndex: 0, explanation: 'Formal Grievance Redressal escalates disputes systematically through management and committees.' },
        { id: 'q-8', subjectCode: 'MB25C11', unit: 'Unit 1', topic: 'EOQ, Reorder Point & Safety Stock', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Apply', marks: 2, question: 'In the basic Economic Order Quantity (EOQ) optimum, annual ordering cost equals:', options: ['Annual purchase cost', 'Annual inventory holding cost', 'Zero', 'Stockout penalty'], correctOptionIndex: 1, explanation: 'At Q*, the annual ordering and annual holding cost curves intersect.' },
        { id: 'q-9', subjectCode: 'MB25202', unit: 'Unit 1', topic: 'Multiple Linear Regression & Diagnostics', type: 'MCQ', difficulty: 'Medium', bloomLevel: 'Analyze', marks: 2, question: 'Which diagnostic metric checks whether independent variables in multiple regression are overly correlated with each other?', options: ['Adjusted R²', 'Variance Inflation Factor (VIF)', 'F-statistic', 'Standard Error'], correctOptionIndex: 1, explanation: 'A high VIF (commonly > 5 or > 10) indicates problematic multicollinearity.' },
        { id: 'q-10', subjectCode: 'MB25C07', unit: 'Unit V', topic: 'Queuing Theory: Single & Multi-Channel Models', type: 'Descriptive', difficulty: 'Hard', bloomLevel: 'Analyze', marks: 10, question: 'Contrast Single-Channel (M/M/1) and Multi-Channel (M/M/s) queuing models and explain how businesses evaluate server cost vs customer waiting time.', explanation: 'Model Rubric: Arrival/service assumptions (3m), Lq/Wq equations (4m), staffing trade-off analysis (3m).' },
      ],
      assessments: [
        { id: 'asmt-1', title: 'Mid-Term Diagnostic: Simplex & Network Models', subjectCode: 'MB25C07', programmeCode: 'MBA', semester: 2, professorName: 'Mrs. GOKILAPRIYA K', durationMinutes: 20, totalMarks: 8, dueDate: '2026-12-05', status: 'Published', questionIds: ['q-1', 'q-2', 'q-3', 'q-4'] },
        { id: 'asmt-2', title: 'Capital Budgeting & CVP Profitability Quiz', subjectCode: 'MB25201', programmeCode: 'MBA', semester: 2, professorName: 'Mrs. GOKILAPRIYA K', durationMinutes: 15, totalMarks: 4, dueDate: '2026-12-08', status: 'Published', questionIds: ['q-5', 'q-6'] },
        { id: 'asmt-3', title: 'Strategic HRM, Policies & Appraisal Quiz', subjectCode: 'MB25C09', programmeCode: 'MBA', semester: 2, professorName: 'Mrs. GOKILAPRIYA K', durationMinutes: 10, totalMarks: 2, dueDate: '2026-12-10', status: 'Published', questionIds: ['q-7'] },
        { id: 'asmt-4', title: 'Lean & EOQ Evaluation', subjectCode: 'MB25C11', programmeCode: 'MBA', semester: 1, professorName: 'Mrs. GOKILAPRIYA K', durationMinutes: 10, totalMarks: 2, dueDate: '2026-11-12', status: 'Completed', attemptScore: 82, attemptedAt: '2026-11-12', questionIds: ['q-8'] },
        { id: 'asmt-5', title: 'Predictive Analytics Checkpoint', subjectCode: 'MB25202', programmeCode: 'MBA', semester: 1, professorName: 'Mrs. GOKILAPRIYA K', durationMinutes: 10, totalMarks: 2, dueDate: '2026-11-15', status: 'Completed', attemptScore: 88, attemptedAt: '2026-11-15', questionIds: ['q-9'] },
      ],
      assignments: [
        { id: 'asgn-1', title: 'Case Study: Simplex Resource Mix Optimization in Excel Solver', subjectCode: 'MB25C07', professorName: 'Mrs. GOKILAPRIYA K', dueDate: '2026-12-04', maxMarks: 20, instructions: 'Solve a 3-product textile constraint problem and interpret sensitivity shadow prices.', submissionStatus: 'Pending' },
        { id: 'asgn-2', title: 'CVP Profitability & Operating Leverage Worksheet', subjectCode: 'MB25201', professorName: 'Mrs. GOKILAPRIYA K', dueDate: '2026-12-07', maxMarks: 25, instructions: 'Compute break-even units, margin of safety, and operating leverage sensitivity.', submissionStatus: 'Pending' },
        { id: 'asgn-3', title: 'HR Policy & Grievance Redressal Case Framework', subjectCode: 'MB25C09', professorName: 'Mrs. GOKILAPRIYA K', dueDate: '2026-12-11', maxMarks: 15, instructions: 'Draft a step-ladder grievance redressal workflow and 5-dimension BARS scorecard.', submissionStatus: 'Pending' },
        { id: 'asgn-4', title: 'EOQ & Safety Stock Warehouse Simulation', subjectCode: 'MB25C11', professorName: 'Mrs. GOKILAPRIYA K', dueDate: '2026-11-14', maxMarks: 20, instructions: 'Determine EOQ, reorder point, and holding savings across 20 SKUs.', submissionStatus: 'Submitted', submittedFile: 'PACKIYARAJ_MB25C11_EOQ.pdf' },
        { id: 'asgn-5', title: 'Retail Churn Regression & RFM Dashboard Brief', subjectCode: 'MB25202', professorName: 'Mrs. GOKILAPRIYA K', dueDate: '2026-11-18', maxMarks: 15, instructions: 'Run multiple regression and summarize VIF + RFM cluster recommendations.', submissionStatus: 'Graded', submittedFile: 'PACKIYARAJ_MB25202_RFM.pdf', grade: 14, feedback: 'Strong VIF checks and RFM insights.' },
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
        { id: 'alog-1', agentName: 'Content Generation Agent', task: 'Generate Detailed Study Notes for MB25C07 Unit 1 Simplex', initiatedBy: 'Mrs. GOKILAPRIYA K', startTime: '2026-11-27 11:50', status: 'Completed', result: 'Generated 1,450-word worked simplex guide.' },
        { id: 'alog-2', agentName: 'Quality Validation Agent', task: 'Audit Outcome Alignment for MB25201 Capital Budgeting', initiatedBy: 'Mrs. GOKILAPRIYA K', startTime: '2026-11-27 11:36', status: 'Completed', result: '100% MBA syllabus CO alignment verified.' },
        { id: 'alog-3', agentName: 'Learning Recommendation Agent', task: 'Build Remediation Plan for PACKIYARAJ S (Simplex & Duality)', initiatedBy: 'System Demo', startTime: '2026-11-27 11:12', status: 'Completed', result: 'Assigned 5 targeted remediation steps.' },
      ],
      novaMappings: [
        { entity: 'Institution Mapping', source: 'NOVAPORTAL ERP', local: 1, mapped: 1, lastSynced: '08:00 AM', status: 'Synced' },
        { entity: 'Department Mapping', source: 'NOVAPORTAL ERP', local: 3, mapped: 3, lastSynced: '08:00 AM', status: 'Synced' },
        { entity: 'Programme Mapping', source: 'NOVAPORTAL ERP', local: 1, mapped: 1, lastSynced: '08:00 AM', status: 'Synced' },
        { entity: 'Subject Mapping', source: 'NOVAPORTAL LMS', local: 5, mapped: 5, lastSynced: '08:05 AM', status: 'Synced' },
        { entity: 'Professor Mapping', source: 'NOVAPORTAL ERP', local: 3, mapped: 3, lastSynced: '08:05 AM', status: 'Synced' },
        { entity: 'Student Mapping', source: 'NOVAPORTAL ERP', local: 5, mapped: 5, lastSynced: '08:10 AM', status: 'Synced' },
        { entity: 'Enrollment Mapping', source: 'NOVAPORTAL LMS', local: 25, mapped: 25, lastSynced: '08:12 AM', status: 'Synced' },
        { entity: 'Learning Progress Mapping', source: 'NOVAPORTAL LMS', local: 15, mapped: 15, lastSynced: '08:15 AM', status: 'Demo Mode' },
      ],
      novaLogs: [
        { timestamp: '2026-11-27 08:15:02', action: 'Scheduled Incremental Sync', scope: 'MBA Batch 2025', status: 'Success (Demo)', details: 'Simulated reconciliation completed locally.' },
      ],
      activityLogs: [
        { action: 'Faculty allocated to courses', target: 'Mrs. GOKILAPRIYA K → MB25C07, MB25201, MB25C09, MB25C11, MB25202', actor: 'Academic Admin', time: '10 mins ago' },
        { action: 'AI content approved', target: 'MB25C07 Unit 1: Simplex Algorithm & Duality Notes', actor: 'Governance Board', time: '42 mins ago' },
        { action: 'Course published', target: 'MB25201 — Financial Management (MBA Batch 2025)', actor: 'Mrs. GOKILAPRIYA K', time: '2 hours ago' },
        { action: 'Student enrollment updated', target: 'MBA Batch 2025 (PACKIYARAJ S & 4 cohort peers)', actor: 'Registrar Office', time: 'Yesterday' },
      ],
      notifications: [
        { id: 'n-1', role: 'admin', category: 'Governance', title: 'Content Pending Review', message: '1 AI-generated deck (MB25C07 VAM & MODI) awaits review.', time: '12m ago', read: false },
        { id: 'n-2', role: 'professor', category: 'Governance', title: 'Lesson Approved & Published', message: 'MB25C07 Simplex Algorithm notes approved for MBA Batch 2025.', time: '35m ago', read: false },
        { id: 'n-3', role: 'student', category: 'AI Tutor', title: 'AI Study Recommendation', message: 'Review Unit 1: Simplex Algorithm & Duality notes and practice 10 MCQs.', time: '20m ago', read: false },
        { id: 'n-4', role: 'student', category: 'Assessment', title: 'Upcoming Assessment Reminder', message: 'MB25C07 Mid-Term Diagnostic opens until 05 Dec 2026.', time: '2h ago', read: false },
        { id: 'n-5', role: 'student', category: 'Material', title: 'New Course Material Published', message: 'Mrs. GOKILAPRIYA K published Capital Budgeting Case Studies for MB25201.', time: '5h ago', read: true },
        { id: 'n-6', role: 'student', category: 'Assignment', title: 'Assignment Submission Reminder', message: 'Excel Solver Case Study (MB25C07) is due on 04 Dec 2026.', time: '1d ago', read: true },
      ],
      studentProgress: [
        { studentId: '711925631053', studentName: 'PACKIYARAJ S', programmeCode: 'MBA', subjectCode: 'MB25C07', subjectName: 'Applied Operations Research', completedTopicIds: ['top-aor-1', 'top-aor-2', 'top-aor-3', 'top-aor-6', 'top-aor-7'], totalTopics: 22, assessmentScore: 76, weakTopics: ['Simplex Methods (Big-M, Two-Phase)', 'MODI & Degeneracy'], lastAccessedTopic: 'Simplex Methods (Primal, Penalty & Two-Phase)' },
        { studentId: '711925631053', studentName: 'PACKIYARAJ S', programmeCode: 'MBA', subjectCode: 'MB25201', subjectName: 'Financial Management', completedTopicIds: ['top-fm-1', 'top-fm-2', 'top-fm-3', 'top-fm-6', 'top-fm-15'], totalTopics: 24, assessmentScore: 84, weakTopics: ['CVP-Analysis'], lastAccessedTopic: 'Cost-Volume-Profit Analysis (CVP-Analysis)' },
        { studentId: '711925631053', studentName: 'PACKIYARAJ S', programmeCode: 'MBA', subjectCode: 'MB25C09', subjectName: 'Human Resource Management', completedTopicIds: ['top-hrm-1', 'top-hrm-2', 'top-hrm-4', 'top-hrm-7'], totalTopics: 15, assessmentScore: 86, weakTopics: [], lastAccessedTopic: 'Recruitment, Selection & Socialization' },
        { studentId: '711925631053', studentName: 'PACKIYARAJ S', programmeCode: 'MBA', subjectCode: 'MB25C11', subjectName: 'Operations Management', completedTopicIds: ['top-om-1'], totalTopics: 2, assessmentScore: 78, weakTopics: ['Six Sigma DMAIC'], lastAccessedTopic: 'EOQ, Reorder Point & Safety Stock' },
        { studentId: '711925631053', studentName: 'PACKIYARAJ S', programmeCode: 'MBA', subjectCode: 'MB25202', subjectName: 'Business Analytics', completedTopicIds: ['top-ba-1'], totalTopics: 2, assessmentScore: 88, weakTopics: [], lastAccessedTopic: 'Multiple Linear Regression & Diagnostics' },
        { studentId: '711925631072', studentName: 'SOWMITH S', programmeCode: 'MBA', subjectCode: 'MB25C07', subjectName: 'Applied Operations Research', completedTopicIds: ['top-aor-1', 'top-aor-2', 'top-aor-3', 'top-aor-4', 'top-aor-5', 'top-aor-6', 'top-aor-7', 'top-aor-8', 'top-aor-10', 'top-aor-12', 'top-aor-14', 'top-aor-16', 'top-aor-20'], totalTopics: 22, assessmentScore: 91, weakTopics: [], lastAccessedTopic: 'Queuing Theory: Single & Multi-Channel Models' },
        { studentId: '711925631060', studentName: 'PRIYADHARSHINI N', programmeCode: 'MBA', subjectCode: 'MB25C07', subjectName: 'Applied Operations Research', completedTopicIds: ['top-aor-1', 'top-aor-2', 'top-aor-3', 'top-aor-4', 'top-aor-6', 'top-aor-7', 'top-aor-8', 'top-aor-10', 'top-aor-14', 'top-aor-18'], totalTopics: 22, assessmentScore: 88, weakTopics: [], lastAccessedTopic: 'Decision Making Under Risk, Decision Trees & Uncertainty' },
        { studentId: '711925631030', studentName: 'HEMA NANDHINI S', programmeCode: 'MBA', subjectCode: 'MB25C07', subjectName: 'Applied Operations Research', completedTopicIds: ['top-aor-1', 'top-aor-2', 'top-aor-3', 'top-aor-6'], totalTopics: 22, assessmentScore: 70, weakTopics: ['Simplex Penalty & Two-Phase', 'Cutting Plane ILP'], lastAccessedTopic: 'Linear Programming – Formulation' },
        { studentId: '711925631082', studentName: 'THANABALAN M', programmeCode: 'MBA', subjectCode: 'MB25C07', subjectName: 'Applied Operations Research', completedTopicIds: ['top-aor-1', 'top-aor-2', 'top-aor-3'], totalTopics: 22, assessmentScore: 67, weakTopics: ['VAM & MODI Optimality', 'Game Theory'], lastAccessedTopic: 'Graphical Solution Method' },
      ],
      recommendations: [
        {
          id: 'rec-1',
          subjectCode: 'MB25C07',
          subjectName: 'Applied Operations Research',
          triggerReason: 'Review Simplex Methods (Big-M, Two-Phase) worked notes before Mid-Term.',
          unit: 'Unit I: LP & Simplex',
          priority: 'High',
          tag: 'Weak Topic',
          cat: 'materials',
          sub: 'materials',
          cta: 'Review',
        },
        {
          id: 'rec-2',
          subjectCode: 'MB25201',
          subjectName: 'Financial Management',
          triggerReason: 'Practice CVP Break-Even & Operating Leverage MCQs in AI Studio.',
          unit: 'Unit 4: Profitability',
          priority: 'Medium',
          tag: 'Focus Area',
          cat: 'ai-practice',
          sub: 'practice',
          cta: 'Practice',
        },
        {
          id: 'rec-3',
          subjectCode: 'MB25C07',
          subjectName: 'Applied Operations Research',
          triggerReason: 'Watch Lecture 1.4 Video Tutorial on Primal & Penalty Simplex tableaux.',
          unit: 'Unit I: Video Lesson',
          priority: 'High',
          tag: 'Recommended',
          cat: 'ai-practice',
          sub: 'video',
          cta: 'Watch',
        },
      ],
      certificates: [
        { id: 'cert-1', title: 'Business Analytics Foundations Badge', subjectCode: 'MB25202', subjectName: 'Business Analytics', issuedDate: '2026-11-18', scorePct: 88, credentialId: 'KVIM-CERT-2025-MB25202-053', status: 'Earned' },
        { id: 'cert-2', title: 'Strategic HRM Appraisal Mastery', subjectCode: 'MB25C09', subjectName: 'Human Resource Management', issuedDate: '2026-11-22', scorePct: 86, credentialId: 'KVIM-CERT-2025-MB25C09-053', status: 'Earned' },
        { id: 'cert-3', title: 'Applied Operations Research Completion Track', subjectCode: 'MB25C07', subjectName: 'Applied Operations Research', issuedDate: 'In Progress', scorePct: 76, credentialId: 'PENDING', status: 'In Progress' },
      ],
      bookmarks: ['top-aor-4', 'top-fm-18', 'top-hrm-6'],
      personalNotes: {
        'top-aor-4': 'In Two-Phase Simplex, drive artificial variable sum W to zero before starting Phase II.',
      },
      courseBooks: {
        MB25C07: {
          subjectCode: 'MB25C07',
          bookTitle: 'Operations Research: An Introduction',
          author: 'Hamdy A. Taha',
          edition: '10th Edition · Pearson',
          fileName: 'Taha_Applied_OR_Full_Textbook.pdf',
          totalPages: 412,
          scannedAt: '2026-11-26 10:15 AM',
          uploadedBy: 'Mrs. GOKILAPRIYA K',
          overallOverview: 'Complete MBA reference text bridging deterministic optimization (Simplex, Duality, Transportation, Assignment, Integer LP, Zero-Sum Games) with stochastic managerial decision models (EOQ/EBQ Inventory, Simulation, and M/M/1 & M/M/c Queuing & Replacement systems).',
          chapters: [
            { unitNumber: 1, unitTitle: 'Unit I: Introduction to Linear Programming (LP)', pages: 'pp. 1–88', summary: 'Formulates decision variables, objective functions, and constraints; solves two-variable problems graphically and multi-variable problems via Primal Simplex, Big-M Penalty, and Two-Phase algorithms including degeneracy, unboundedness, and alternate optima.', keyFormulas: 'Max Z = c^T x s.t. Ax <= b, x >= 0; Optimality condition: Zj - Cj >= 0 (Max)', topicsMapped: 5 },
            { unitNumber: 2, unitTitle: 'Unit II: Linear Programming Extensions', pages: 'pp. 89–176', summary: 'Covers balanced & unbalanced Transportation (NW Corner, Least Cost, VAM, MODI/Stepping Stone), Transshipment networks, Hungarian Assignment, Branch-and-Bound TSP, and Crew Scheduling.', keyFormulas: 'Rim check: m + n - 1 allocated cells; Net eval d_ij = C_ij - (u_i + v_j)', topicsMapped: 6 },
            { unitNumber: 3, unitTitle: 'Unit III: Integer Linear Programming and Game Theory', pages: 'pp. 177–254', summary: 'Develops Pure/Mixed ILP using Cutting Plane & Branch-and-Bound methods and analyzes two-person zero-sum competitive strategies via Saddle Point, Dominance Rules, 2x2 Algebraic/Oddments, and Graphical/LP reductions.', keyFormulas: 'Pure strategy equilibrium when maximin = minimax = v', topicsMapped: 4 },
            { unitNumber: 4, unitTitle: 'Unit IV: Inventory Models, Simulation and Decision Theory', pages: 'pp. 255–342', summary: 'Derives deterministic EOQ, finite-rate EBQ, shortage-backorder models, and price-break quantity discounts alongside Decision Trees (EMV), Hurwicz/Savage uncertainty criteria, and Monte Carlo simulation.', keyFormulas: 'EOQ = sqrt(2DS / H); EMV = sum(P_i * Payoff_i)', topicsMapped: 4 },
            { unitNumber: 5, unitTitle: 'Unit V: Queuing Theory and Replacement Models', pages: 'pp. 343–412', summary: 'Models M/M/1 and M/M/c infinite-source waiting lines using Little’s Law and compares individual present-value capital replacement vs group preventive replacement schedules.', keyFormulas: 'Ls = lambda / (mu - lambda); Ws = Ls / lambda; rho = lambda / (c*mu)', topicsMapped: 3 },
          ],
        },
        MB25201: {
          subjectCode: 'MB25201',
          bookTitle: 'Financial Management: Theory & Practice',
          author: 'Prasanna Chandra',
          edition: '10th Edition · McGraw Hill',
          fileName: 'Chandra_Financial_Mgmt_Complete_Book.pdf',
          totalPages: 486,
          scannedAt: '2026-11-26 11:00 AM',
          uploadedBy: 'Mrs. GOKILAPRIYA K',
          overallOverview: 'Integrated corporate finance textbook spanning time value of money, risk-return valuation, long-term capital budgeting (NPV/IRR), cost of capital (WACC), capital structure theories, dividend policy, and working capital optimization.',
          chapters: [
            { unitNumber: 1, unitTitle: 'Unit I: Financial Management Foundations', pages: 'pp. 1–94', summary: 'Establishes wealth maximization vs profit maximization, agency theory, financial system architecture, and compounding/discounting techniques for annuities and perpetuities.', keyFormulas: 'PV = FV / (1 + r)^n; Effective Rate = (1 + r/m)^m - 1', topicsMapped: 4 },
            { unitNumber: 2, unitTitle: 'Unit II: Investment Decisions & Capital Budgeting', pages: 'pp. 95–198', summary: 'Evaluates capital expenditures using Payback, ARR, NPV, IRR, and Profitability Index, incorporating certainty-equivalent and risk-adjusted discount rate adjustments.', keyFormulas: 'NPV = sum(CF_t / (1+k)^t) - I_0; PI = PV(Inflows) / Initial Outlay', topicsMapped: 5 },
            { unitNumber: 3, unitTitle: 'Unit III: Financing & Cost of Capital', pages: 'pp. 199–296', summary: 'Computes Kd, Kp, Ke (CAPM & Dividend Growth), and WACC; compares NI, NOI, Traditional, and Modigliani-Miller propositions with Operating and Financial Leverage.', keyFormulas: 'WACC = w_d*K_d*(1-t) + w_e*K_e; DFL = EBIT / EBT', topicsMapped: 6 },
            { unitNumber: 4, unitTitle: 'Unit IV: Dividend Decisions', pages: 'pp. 297–376', summary: 'Contrasts Walter’s model, Gordon’s growth capitalization model, and MM Dividend Irrelevance theory alongside corporate bonus shares, stock splits, and buybacks.', keyFormulas: 'Walter P = [D + (r/Ke)*(E - D)] / Ke', topicsMapped: 4 },
            { unitNumber: 5, unitTitle: 'Unit V: Working Capital Management', pages: 'pp. 377–486', summary: 'Plans operating & cash conversion cycles, Baumol & Miller-Orr cash models, credit-policy receivables trade-offs, and JIT/ABC inventory controls.', keyFormulas: 'Cash Cycle = Inventory Days + Receivable Days - Payable Days', topicsMapped: 5 },
          ],
        },
        MB25C09: {
          subjectCode: 'MB25C09',
          bookTitle: 'Human Resource Management: Text and Cases',
          author: 'Gary Dessler & Biju Varkkey',
          edition: '16th Edition · Pearson',
          fileName: 'Dessler_HRM_MBA_Textbook.pdf',
          totalPages: 368,
          scannedAt: '2026-11-27 09:40 AM',
          uploadedBy: 'Mrs. GOKILAPRIYA K',
          overallOverview: 'Comprehensive people-strategy volume linking HR planning, competency-based talent acquisition, ADDIE training design, total rewards, 360-degree performance appraisal, and constructive industrial relations.',
          chapters: [
            { unitNumber: 1, unitTitle: 'Unit I: Perspectives in Human Resource Management', pages: 'pp. 1–72', summary: 'Covers strategic HRM evolution, HRIS dashboards, competency mapping, and HR accounting frameworks.', keyFormulas: 'HR ROI = (Net People Value Gain - Program Cost) / Program Cost', topicsMapped: 3 },
            { unitNumber: 2, unitTitle: 'Unit II: The Concept of Best Fit Employee', pages: 'pp. 73–148', summary: 'Details job analysis (JD & JS), HRP demand/supply forecasting, structured psychometric selection, and realistic onboarding.', keyFormulas: 'Yield Ratio = Candidates Advancing / Total Pool Applied', topicsMapped: 3 },
            { unitNumber: 3, unitTitle: 'Unit III: Training and Executive Development', pages: 'pp. 149–220', summary: 'Applies Needs Assessment, Coaching/Mentoring, Assessment Centers, Kirkpatrick’s 4-level evaluation, and career succession planning.', keyFormulas: 'Kirkpatrick Levels: Reaction -> Learning -> Behavior -> Results', topicsMapped: 3 },
            { unitNumber: 4, unitTitle: 'Unit IV: Sustaining Employee Interest', pages: 'pp. 221–296', summary: 'Designs equitable compensation bands, merit pay incentives, statutory welfare, and engagement retention programs.', keyFormulas: 'Compa-Ratio = Actual Pay / Midpoint Salary Grade', topicsMapped: 3 },
            { unitNumber: 5, unitTitle: 'Unit V: Performance Evaluation and Control Process', pages: 'pp. 297–368', summary: 'Implements BARS, MBO, 360-degree feedback, potential appraisal, promotions/transfers, and statutory grievance redressal.', keyFormulas: 'MBO Alignment Score = sum(Weight_i * KPI_Attainment_i)', topicsMapped: 3 },
          ],
        },
        MB25C11: {
          subjectCode: 'MB25C11',
          bookTitle: 'Operations and Supply Chain Management',
          author: 'Chase, Jacobs & Shankar',
          edition: '15th Edition · McGraw Hill',
          fileName: 'Chase_Operations_Mgmt_Scanned_Book.pdf',
          totalPages: 320,
          scannedAt: '2026-11-24 03:20 PM',
          uploadedBy: 'Mrs. GOKILAPRIYA K',
          overallOverview: 'End-to-end production and service operations reference covering layout optimization, aggregate planning, MRP, Six Sigma DMAIC, and Statistical Process Control.',
          chapters: [
            { unitNumber: 1, unitTitle: 'Unit I: Process Design, Six Sigma & Quality Control', pages: 'pp. 1–320', summary: 'Combines process capability ratios (Cp, Cpk), Shewhart control charts (X-bar, R, p), Lean waste elimination, and DMAIC project execution.', keyFormulas: 'Cpk = min((USL - mu)/(3*sigma), (mu - LSL)/(3*sigma))', topicsMapped: 2 },
          ],
        },
        MB25202: {
          subjectCode: 'MB25202',
          bookTitle: 'Business Analytics: The Science of Data-Driven Decision Making',
          author: 'U Dinesh Kumar',
          edition: '2nd Edition · Wiley',
          fileName: 'DineshKumar_Business_Analytics_Book.pdf',
          totalPages: 356,
          scannedAt: '2026-11-25 04:10 PM',
          uploadedBy: 'Mrs. GOKILAPRIYA K',
          overallOverview: 'Practical MBA analytics handbook covering descriptive KPI visual storytelling, multivariate regression, logistic churn classification, RFM clustering, and prescriptive optimization.',
          chapters: [
            { unitNumber: 1, unitTitle: 'Unit I: Descriptive & Predictive Analytics', pages: 'pp. 1–356', summary: 'Builds regression models with VIF/Adjusted-R2 diagnostics, ROC-AUC classification evaluation, and KPI dashboard design.', keyFormulas: 'y_hat = b0 + b1*x1 + ... + bk*xk; Precision = TP / (TP + FP)', topicsMapped: 2 },
          ],
        },
      },
      courseQueries: [
        {
          id: 'qry-1',
          subjectCode: 'MB25C07',
          topicTitle: '1.4 Simplex Methods (Primal, Penalty & Two-Phase)',
          studentId: '711925631053',
          studentName: 'PACKIYARAJ S',
          question: 'When solving an equality (=) constraint in Two-Phase Simplex, do we eliminate the artificial variable column immediately after its value reaches zero in Phase I?',
          askedAt: '2026-11-27 11:20 AM',
          status: 'Pending',
          reply: '',
          repliedBy: '',
          repliedAt: '',
        },
        {
          id: 'qry-2',
          subjectCode: 'MB25C07',
          topicTitle: '2.2 MODI / Stepping Stone Optimality & Degeneracy',
          studentId: '711925631072',
          studentName: 'SOWMITH S',
          question: 'In a Transportation problem with degeneracy (allocations < m + n - 1), how do we pick the exact empty cell for placing epsilon?',
          askedAt: '2026-11-27 02:15 PM',
          status: 'Pending',
          reply: '',
          repliedBy: '',
          repliedAt: '',
        },
        {
          id: 'qry-3',
          subjectCode: 'MB25201',
          topicTitle: '3.4 Operating, Financial & Combined Leverage',
          studentId: '711925631030',
          studentName: 'HEMA NANDHINI S',
          question: 'Why does high Operating Leverage combined with high Financial Leverage magnify EPS volatility during a slight drop in sales?',
          askedAt: '2026-11-26 04:40 PM',
          status: 'Pending',
          reply: '',
          repliedBy: '',
          repliedAt: '',
        },
        {
          id: 'qry-4',
          subjectCode: 'MB25C09',
          topicTitle: '5.1 Performance Appraisal Methods (BARS, MBO, 360-Degree)',
          studentId: '711925631060',
          studentName: 'PRIYADHARSHINI N',
          question: 'How does BARS reduce rater halo bias compared with traditional Graphic Rating Scales in MBA case scenarios?',
          askedAt: '2026-11-27 09:50 AM',
          status: 'Addressed',
          reply: 'BARS anchors each numerical scale point to concrete observable critical-incident behaviors rather than subjective adjectives, constraining halo and central tendency errors.',
          repliedBy: 'Mrs. GOKILAPRIYA K',
          repliedAt: '2026-11-27 10:30 AM',
        },
      ],
      oldQuestionPapers: [
        { id: 'qp-1', subjectCode: 'MB25C07', semSession: 'JAN', year: 2026, title: 'MBA End-Semester Exam — Applied Operations Research (JAN 2026)', fileName: 'MB25C07_JAN_2026_QP.pdf', size: '420 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2026-11-20', questionsText: 'PART A (10 x 2 = 20 Marks)\n1. Define slack, surplus and artificial variables in Simplex.\n2. State Little’s Law in M/M/1 queuing systems.\n3. Distinguish between Two-Phase and Big-M Penalty methods.\n\nPART B (5 x 16 = 80 Marks)\n11. (a) Solve the MBA production mix LP problem via Simplex tableau and interpret shadow prices.\n12. (a) Find optimal Transportation cost using VAM + MODI method with degeneracy resolution.\n13. Solve the 4x4 Zero-Sum Game using Dominance Rule & Oddments.\n14. Derive EOQ with price breaks and build Decision Tree EMV comparison.' },
        { id: 'qp-2', subjectCode: 'MB25C07', semSession: 'JUN', year: 2025, title: 'MBA End-Semester Exam — Applied Operations Research (JUN 2025)', fileName: 'MB25C07_JUN_2025_QP.pdf', size: '395 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2025-07-12', questionsText: 'PART A (10 x 2 = 20 Marks)\n1. What is an unbounded solution in Graphical LP?\n2. Define Hungarian assignment optimality rule.\n\nPART B (5 x 16 = 80 Marks)\n11. Formulate dual problem and test optimality via Simplex.\n12. Solve Travelling Salesman Assignment via Branch and Bound.\n13. Compute group vs individual replacement cost schedule for industrial machinery.' },
        { id: 'qp-3', subjectCode: 'MB25C07', semSession: 'JAN', year: 2024, title: 'MBA End-Semester Exam — Applied Operations Research (JAN 2024)', fileName: 'MB25C07_JAN_2024_QP.pdf', size: '380 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2024-02-08', questionsText: 'PART A (10 x 2 = 20 Marks)\n1. Define Pure vs Mixed Integer LP.\n2. Explain Saddle Point in Game Theory.\n\nPART B (5 x 16 = 80 Marks)\n11. Solve Mixed Integer problem using Cutting Plane algorithm.\n12. Evaluate M/M/1 queue utilization rho, Ls, Lq, Ws and Wq for bank teller desk.' },
        { id: 'qp-4', subjectCode: 'MB25C07', semSession: 'JUN', year: 2023, title: 'MBA End-Semester Exam — Applied Operations Research (JUN 2023)', fileName: 'MB25C07_JUN_2023_QP.pdf', size: '360 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2023-07-05', questionsText: 'PART A (10 x 2 = 20 Marks)\n1. Define Degeneracy in Transportation.\n\nPART B (5 x 16 = 80 Marks)\n11. Graphical & Simplex analysis of product allocation constraints.\n12. Monte Carlo demand simulation over 10 days using random digits.' },
        { id: 'qp-5', subjectCode: 'MB25C07', semSession: 'JAN', year: 2022, title: 'MBA End-Semester Exam — Applied Operations Research (JAN 2022)', fileName: 'MB25C07_JAN_2022_QP.pdf', size: '345 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2022-02-14', questionsText: 'PART A (10 x 2 = 20 Marks)\n1. Compare Decision Making under Risk vs Uncertainty.\n\nPART B (5 x 16 = 80 Marks)\n11. Solve Unbalanced Maximization Assignment Matrix.\n12. Hurwicz, Minimax Regret & Laplace decision evaluation case.' },

        { id: 'qp-6', subjectCode: 'MB25201', semSession: 'JAN', year: 2026, title: 'MBA End-Semester Exam — Financial Management (JAN 2026)', fileName: 'MB25201_JAN_2026_QP.pdf', size: '410 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2026-11-21', questionsText: 'PART A (10 x 2 = 20 Marks)\n1. Contrast Profit Maximization vs Wealth Maximization.\n2. Define Operating & Financial Leverage.\n\nPART B (5 x 16 = 80 Marks)\n11. Compute NPV, IRR, Payback and PI for mutually exclusive projects.\n12. Calculate book & market WACC using CAPM and after-tax debt cost.\n13. Compare Walter and Gordon Dividend Valuation Models.' },
        { id: 'qp-7', subjectCode: 'MB25201', semSession: 'JUN', year: 2025, title: 'MBA End-Semester Exam — Financial Management (JUN 2025)', fileName: 'MB25201_JUN_2025_QP.pdf', size: '405 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2025-07-14', questionsText: 'PART A\n1. Explain Time Value of Money & Annuity Due.\n\nPART B\n11. Working capital estimation & Cash Conversion Cycle case study.\n12. Modigliani-Miller Capital Structure Irrelevance proof.' },
        { id: 'qp-8', subjectCode: 'MB25201', semSession: 'JAN', year: 2024, title: 'MBA End-Semester Exam — Financial Management (JAN 2024)', fileName: 'MB25201_JAN_2024_QP.pdf', size: '390 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2024-02-10', questionsText: 'PART A\n1. Define CVP Break-Even Point.\n\nPART B\n11. EBIT-EPS Indifference Analysis under equity vs debenture financing.' },
        { id: 'qp-9', subjectCode: 'MB25201', semSession: 'JUN', year: 2023, title: 'MBA End-Semester Exam — Financial Management (JUN 2023)', fileName: 'MB25201_JUN_2023_QP.pdf', size: '370 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2023-07-08', questionsText: 'PART A\n1. State Baumol cash optimization formula.\n\nPART B\n11. Risk-Adjusted Discount Rate vs Certainty Equivalent capital budgeting.' },
        { id: 'qp-10', subjectCode: 'MB25201', semSession: 'JAN', year: 2022, title: 'MBA End-Semester Exam — Financial Management (JAN 2022)', fileName: 'MB25201_JAN_2022_QP.pdf', size: '355 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2022-02-16', questionsText: 'PART A\n1. Define Receivable Credit Terms 2/10 net 30.\n\nPART B\n11. Evaluate tightening vs relaxing credit policy on incremental profit.' },

        { id: 'qp-11', subjectCode: 'MB25C09', semSession: 'JAN', year: 2026, title: 'MBA End-Semester Exam — Human Resource Management (JAN 2026)', fileName: 'MB25C09_JAN_2026_QP.pdf', size: '385 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2026-11-22', questionsText: 'PART A\n1. Distinguish Job Description vs Job Specification.\n\nPART B\n11. Design BARS and 360-Degree Appraisal system for IT services team.\n12. Kirkpatrick 4-Level Training ROI evaluation model case.' },
        { id: 'qp-12', subjectCode: 'MB25C09', semSession: 'JUN', year: 2025, title: 'MBA End-Semester Exam — Human Resource Management (JUN 2025)', fileName: 'MB25C09_JUN_2025_QP.pdf', size: '372 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2025-07-18', questionsText: 'PART A\n1. Define Competency Mapping & HRIS.\n\nPART B\n11. Executive compensation benchmarking & retention incentives.' },
        { id: 'qp-13', subjectCode: 'MB25C09', semSession: 'JAN', year: 2024, title: 'MBA End-Semester Exam — Human Resource Management (JAN 2024)', fileName: 'MB25C09_JAN_2024_QP.pdf', size: '350 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2024-02-12', questionsText: 'PART A\n1. State Statutory Grievance Redressal steps.\n\nPART B\n11. Workforce demand & supply Markov chain forecasting.' },
        { id: 'qp-14', subjectCode: 'MB25C09', semSession: 'JUN', year: 2023, title: 'MBA End-Semester Exam — Human Resource Management (JUN 2023)', fileName: 'MB25C09_JUN_2023_QP.pdf', size: '340 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2023-07-11', questionsText: 'PART A\n1. Compare Coaching vs Mentoring.\n\nPART B\n11. Assessment Center simulation design for leadership pipeline.' },
        { id: 'qp-15', subjectCode: 'MB25C09', semSession: 'JAN', year: 2022, title: 'MBA End-Semester Exam — Human Resource Management (JAN 2022)', fileName: 'MB25C09_JAN_2022_QP.pdf', size: '330 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2022-02-18', questionsText: 'PART A\n1. Explain HR Accounting Methods.\n\nPART B\n11. Constructive Industrial Relations & Collective Bargaining case.' },

        { id: 'qp-16', subjectCode: 'MB25C11', semSession: 'JUN', year: 2025, title: 'MBA Exam — Operations Management (JUN 2025)', fileName: 'MB25C11_JUN_2025_QP.pdf', size: '360 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2025-07-15', questionsText: 'PART A\n1. Compute Process Capability Index Cpk.\n\nPART B\n11. Execute Six Sigma DMAIC project for manufacturing defect reduction.' },
        { id: 'qp-17', subjectCode: 'MB25C11', semSession: 'JAN', year: 2024, title: 'MBA Exam — Operations Management (JAN 2024)', fileName: 'MB25C11_JAN_2024_QP.pdf', size: '348 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2024-02-09', questionsText: 'PART A\n1. Define Lean 7 Wastes.\n\nPART B\n11. Construct X-bar and R Statistical Process Control charts.' },

        { id: 'qp-18', subjectCode: 'MB25202', semSession: 'JUN', year: 2025, title: 'MBA Exam — Business Analytics (JUN 2025)', fileName: 'MB25202_JUN_2025_QP.pdf', size: '390 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2025-07-16', questionsText: 'PART A\n1. Interpret Variance Inflation Factor (VIF) & Adjusted R-Squared.\n\nPART B\n11. Build Logistic Regression Churn Model and interpret ROC-AUC & Confusion Matrix.' },
        { id: 'qp-19', subjectCode: 'MB25202', semSession: 'JAN', year: 2024, title: 'MBA Exam — Business Analytics (JAN 2024)', fileName: 'MB25202_JAN_2024_QP.pdf', size: '375 KB', totalMarks: 100, uploadedBy: 'Mrs. GOKILAPRIYA K', uploadedDate: '2024-02-11', questionsText: 'PART A\n1. Compare K-Means RFM Clustering vs Hierarchical Clustering.\n\nPART B\n11. Prescriptive Optimization & Retail KPI Dashboard Architecture.' },
      ],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Object.assign(buildInitialState(), JSON.parse(raw));
      const legacy = localStorage.getItem('edunova_bs_state_v11') || localStorage.getItem('edunova_bs_state_v10') || localStorage.getItem('edunova_bs_state_v9') || localStorage.getItem('edunova_bs_state_v8') || localStorage.getItem('edunova_bs_state_v7');
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        const fresh = buildInitialState();
        if (parsedLegacy && parsedLegacy.currentUser) {
          const r = parsedLegacy.currentUser.role;
          fresh.currentUser = DEMO_USERS[r] || parsedLegacy.currentUser;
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
      this.state.currentUser = user && DEMO_USERS[user.role] ? DEMO_USERS[user.role] : user;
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
    openFullscreenTab(title, subtitle, bodyHtml) {
      const htmlDoc = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${this.esc(title)} — EduNova AI Full-Screen Reader</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body { background: #f3f4f6; color: #111827; font-family: 'Inter', system-ui, -apple-system, sans-serif; margin: 0; }
    .fs-topbar { background: #c8102e; color: #ffffff; padding: 14px 28px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; position: sticky; top: 0; z-index: 20; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.16); }
    .fs-container { max-width: 1120px; margin: 24px auto 48px; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 16px; padding: 28px 34px; box-shadow: 0 8px 24px -10px rgba(15, 23, 42, 0.12); }
    .slw-book-chapter-card { border: 1px solid #e5e7eb; border-left: 4px solid #c8102e; border-radius: 10px; background: #ffffff; padding: 14px 16px; margin-bottom: 14px; }
    .slw-book-page-sheet { border: 1px solid #e2e8f0; border-top: 3px solid #c8102e; border-radius: 10px; background: #ffffff; padding: 14px 16px; margin-bottom: 12px; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04); }
    .slw-open-topic-page { display: none !important; }
    @media print { .fs-topbar { display: none; } body { background: #fff; } .fs-container { border: 0; box-shadow: none; margin: 0; padding: 12px; } }
  </style>
</head>
<body>
  <header class="fs-topbar">
    <div>
      <div style="font-size:18px;font-weight:700;line-height:1.2;">${this.esc(title)}</div>
      <div style="font-size:12.5px;opacity:0.92;">${this.esc(subtitle || 'KV Institute of Management and Information Studies · EduNova AI')}</div>
    </div>
    <div style="display:flex;gap:8px;align-items:center;">
      <button onclick="window.print()" style="background:#ffffff;color:#0f172a;border:0;border-radius:8px;padding:6px 14px;font-size:12.5px;font-weight:600;cursor:pointer;">Print / Save PDF</button>
      <button onclick="window.close()" style="background:#0f172a;color:#ffffff;border:0;border-radius:8px;padding:6px 14px;font-size:12.5px;font-weight:600;cursor:pointer;">Close Tab</button>
    </div>
  </header>
  <main class="fs-container">${bodyHtml}</main>
  <script>
    document.querySelectorAll('[data-jump-target]').forEach(function (b) {
      b.addEventListener('click', function () {
        var el = document.getElementById(b.getAttribute('data-jump-target'));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    document.querySelectorAll('.slw-page-jump-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var el = document.getElementById('unitBookPage_' + b.getAttribute('data-page'));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    document.querySelectorAll('.slw-unit-jump-go').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var inp = document.getElementById(btn.getAttribute('data-in'));
        if (inp) {
          var el = document.getElementById('unitBookPage_' + inp.value);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  ${'<'}/script>
</body>
</html>`;

      let tabUrl = '';
      try {
        const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
        tabUrl = URL.createObjectURL(blob);
      } catch (e) {}

      let opened = false;
      try {
        if (tabUrl) {
          const w = window.open(tabUrl, '_blank');
          if (w && !w.closed) {
            opened = true;
            setTimeout(() => { try { URL.revokeObjectURL(tabUrl); } catch (e) {} }, 300000);
          }
        }
        if (!opened) {
          const w2 = window.open('', '_blank');
          if (w2 && !w2.closed) {
            w2.document.open();
            w2.document.write(htmlDoc);
            w2.document.close();
            opened = true;
          }
        }
      } catch (e) {}

      if (opened) return true;

      // Fallback: In-app 100vw x 100vh Fullscreen Overlay + Direct Next-Tab Link if pop-up blocked
      let ov = document.getElementById('edunovaFsOverlay');
      if (ov) ov.remove();
      ov = document.createElement('div');
      ov.id = 'edunovaFsOverlay';
      ov.style.cssText = 'position:fixed;inset:0;z-index:2000;background:#f3f4f6;overflow-y:auto;';
      ov.innerHTML = `
        <div style="background:#c8102e;color:#fff;padding:12px 24px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;position:sticky;top:0;z-index:10;box-shadow:0 4px 14px rgba(15,23,42,0.18);">
          <div>
            <div style="font-size:17px;font-weight:700;">${this.esc(title)}</div>
            <div style="font-size:12px;opacity:0.9;">${this.esc(subtitle || 'Full-Screen Reader')}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            ${tabUrl ? `<a href="${tabUrl}" target="_blank" rel="noopener" style="background:#fff;color:#0f172a;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;text-decoration:none;">Open in New Tab ↗</a>` : ''}
            <button type="button" id="fsOvPrint" style="background:#fff;color:#0f172a;border:0;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer;">Print / Save PDF</button>
            <button type="button" id="fsOvClose" style="background:#0f172a;color:#fff;border:0;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer;">Close Full Screen</button>
          </div>
        </div>
        <div style="max-width:1120px;margin:22px auto 44px;background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:24px 30px;">
          ${bodyHtml}
        </div>`;
      document.body.appendChild(ov);
      document.getElementById('fsOvPrint').onclick = () => window.print();
      document.getElementById('fsOvClose').onclick = () => ov.remove();
      ov.querySelectorAll('.slw-page-jump-btn').forEach((b) => (b.onclick = () => {
        const el = ov.querySelector(`#unitBookPage_${b.dataset.page}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }));
      ov.querySelectorAll('.slw-unit-jump-go').forEach((btn) => (btn.onclick = () => {
        const inp = ov.querySelector(`#${btn.dataset.in}`);
        if (inp) {
          const el = ov.querySelector(`#unitBookPage_${inp.value}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }));
      return true;
    },
  };

  document.documentElement.setAttribute('data-theme', Store.state.darkMode ? 'dark' : 'light');
  global.EduStore = Store;
})(window);
