(function (global) {
  const S = global.EduStore;

  const ProfessorModule = {
    navCategories() {
      return [
        { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
        {
          id: 'academic-workspace',
          label: 'Academic Workspace',
          icon: 'bi-journal-bookmark',
          children: [
            { id: 'faculty-academics', label: 'Subjects & Programmes' },
            { id: 'faculty-resources', label: 'Materials & Library' },
          ],
        },
        {
          id: 'ai-studio',
          label: 'AI Teaching Studio',
          icon: 'bi-stars',
          children: [
            { id: 'course-design', label: 'Course & Syllabus Design' },
            { id: 'studio-prefs', label: 'Content Studio & Prefs' },
            { id: 'review-publishing', label: 'Review & Publishing' },
          ],
        },
        {
          id: 'insights',
          label: 'Assessment & Student Insights',
          icon: 'bi-graph-up-arrow',
          children: [
            { id: 'assessments-coursework', label: 'Assessments & Coursework' },
            { id: 'student-insights', label: 'Student Insights & Reports' },
          ],
        },
      ];
    },

      pageDefs() {
        return {
          'faculty-academics': {
            title: 'Subjects, Programmes & Courses',
            subtitle: 'Inspect allocated subjects, degree programmes, and active multi-unit courses.',
            tabs: [
              { id: 'my-subjects', label: 'My Subjects', icon: 'bi-book', render: (b) => this.mySubjects(b) },
              { id: 'my-programmes', label: 'My Programmes', icon: 'bi-mortarboard', render: (b) => this.myProgrammes(b) },
              { id: 'allocated-courses', label: 'My Allocated Courses', icon: 'bi-layers', render: (b) => this.allocatedCourses(b) },
            ],
          },
          'faculty-resources': {
            title: 'Learning Materials & Reference Library',
            subtitle: 'Manage authored learning materials alongside authorized institutional reference textbooks.',
            tabs: [
              { id: 'my-materials', label: 'My Learning Materials', icon: 'bi-file-earmark-text', render: (b) => this.materials(b, 'All') },
              { id: 'library', label: 'Reference Library', icon: 'bi-journal-bookmark', render: (b, r) => global.AdminModule.library(b, r, false) },
            ],
          },
          'course-design': {
            title: 'Course & Syllabus Design',
            subtitle: 'Build AI-assisted course structures and manage syllabus units, topics, and learning outcomes.',
            tabs: [
              { id: 'course-builder', label: 'AI Course Builder', icon: 'bi-magic', render: (b, r) => this.courseBuilder(b, r) },
              { id: 'syllabus-units', label: 'Syllabus & Unit Management', icon: 'bi-list-nested', render: (b, r) => this.syllabusUnits(b, r) },
            ],
          },
          'studio-prefs': {
            title: 'AI Content Studio & Teaching Preferences',
            subtitle: 'Author 13 academic content formats and personalize AI teaching style & explanation depth.',
            tabs: [
              { id: 'content-studio', label: 'AI Content Studio', icon: 'bi-stars', render: (b) => this.contentStudio(b) },
              { id: 'preferences', label: 'Professor Preferences', icon: 'bi-sliders', render: (b) => this.preferences(b) },
            ],
          },
          'review-publishing': {
            title: 'Content Review & Publishing',
            subtitle: 'Track governance approval statuses and publish approved lessons to enrolled students.',
            tabs: [
              { id: 'approval-status', label: 'Approval Status', icon: 'bi-file-earmark-check', render: (b) => this.materials(b, 'Under Review') },
              { id: 'publishing-queue', label: 'Publishing Queue', icon: 'bi-send-check', render: (b, r) => this.publishingQueue(b, r) },
            ],
          },
          'assessments-coursework': {
            title: 'Assessments & Coursework',
            subtitle: 'Author Bloom-aligned questions, publish timed assessments, review cohort results, and manage assignments.',
            tabs: [
              { id: 'question-bank', label: 'Question Bank', icon: 'bi-question-circle', render: (b, r) => this.questionBank(b, r) },
              { id: 'assessments', label: 'Assessments & Results', icon: 'bi-clipboard-check', render: (b, r) => this.assessments(b, r) },
              { id: 'assignments', label: 'Assignment Management', icon: 'bi-journal-text', render: (b, r) => this.assignments(b, r) },
            ],
          },
          'student-insights': {
            title: 'Student Insights & Completion Reports',
            subtitle: 'Analyze student & topic-wise mastery, identify weak topics, and export course completion reports.',
            tabs: [
              { id: 'student-progress', label: 'Student & Topic Performance', icon: 'bi-graph-up-arrow', render: (b) => this.studentProgress(b) },
              { id: 'analytics', label: 'Weak Topics & Completion Reports', icon: 'bi-bar-chart-line', render: (b) => this.analytics(b) },
            ],
          },
        };
      },

      resolveRoute(pageId, tabId) {
        const defs = this.pageDefs();
        if (defs[pageId]) {
          const valid = tabId && defs[pageId].tabs.some((t) => t.id === tabId);
          return { page: pageId, tab: valid ? tabId : defs[pageId].tabs[0].id };
        }
        for (const [pKey, cfg] of Object.entries(defs)) {
          if (cfg.tabs.some((t) => t.id === pageId)) {
            return { page: pKey, tab: pageId };
          }
        }
        return { page: pageId, tab: tabId || null };
      },

      getTabMeta(pageId, tabId) {
        const def = this.pageDefs()[pageId];
        if (!def) return null;
        const tab = def.tabs.find((t) => t.id === tabId) || def.tabs[0];
        return tab ? tab.label : null;
      },

      render(pageId, container, rerender, activeTab) {
        const defs = this.pageDefs();
        if (defs[pageId]) {
          return global.EduApp.renderTabbedPage(container, Object.assign({}, defs[pageId], { activeTab }));
        }
        switch (pageId) {
          case 'dashboard': return this.dashboard(container);
          case 'notifications': return this.notifications(container, rerender);
          case 'profile': return this.profile(container);
          default: return this.dashboard(container);
        }
      },

      dashboard(container) {
        container.innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h4 class="fw-bold mb-1">Welcome, ${S.esc(S.state.currentUser.name)}</h4>
            <p class="text-muted small mb-0">Manage allocated subjects, author AI curriculum materials, and monitor student mastery.</p>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-secondary btn-sm" data-nav="course-builder">AI Course Builder</button>
            <button class="btn btn-primary btn-sm" data-nav="content-studio"><i class="bi bi-stars me-1"></i>AI Content Studio</button>
          </div>
        </div>
        <div class="row g-3 mb-4">
          ${[
            ['Allocated Subjects', 6, 'bi-book', 'bg-primary-subtle text-primary'],
            ['Active Courses', 5, 'bi-layers', 'bg-info-subtle text-info'],
            ['Generated Contents', 86, 'bi-stars', 'bg-primary-subtle text-primary'],
            ['Published Lessons', 62, 'bi-check2-circle', 'bg-success-subtle text-success'],
            ['Pending Approvals', 8, 'bi-clock-history', 'bg-warning-subtle text-warning'],
            ['Enrolled Students', 320, 'bi-people', 'bg-success-subtle text-success'],
          ].map(([l, v, ic, cls]) => `
            <div class="col-6 col-md-4 col-xl-2">
              <div class="saas-card p-3 h-100">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <small class="text-muted fw-semibold">${l}</small>
                  <span class="badge ${cls}"><i class="bi ${ic}"></i></span>
                </div>
                <div class="fs-3 fw-bold">${v}</div>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="row g-4">
          <div class="col-lg-6"><div class="saas-card p-4 h-100">
            <h6 class="fw-bold mb-1">Subject-wise Content Generation vs Published</h6>
            <p class="text-muted small mb-2">Across allocated university subjects</p>
            <div class="vbar-chart">
              ${[['BCA202', 32, 24], ['BCA301', 18, 14], ['MCA201', 16, 12], ['CS202', 12, 8], ['BCA101', 8, 4]].map(([s, g, p]) => `
                <div class="vbar-col"><div class="vbar-pair">
                  <div class="vbar-stick bg-primary" style="height:${g * 3.8}px"></div>
                  <div class="vbar-stick bg-success" style="height:${p * 3.8}px"></div>
                </div><small class="text-muted mt-1">${s}</small></div>`).join('')}
            </div>
          </div></div>
          <div class="col-lg-6"><div class="saas-card p-4 h-100">
            <h6 class="fw-bold mb-3">Course Completion Across Cohorts</h6>
            ${[['BCA202 Data Structures', 74], ['BCA301 DBMS', 68], ['MCA201 Python', 82], ['CS202 Operating Systems', 61]].map(([c, pct]) => `
              <div class="mb-3 small"><div class="d-flex justify-content-between"><span>${c}</span><strong>${pct}%</strong></div><div class="progress mt-1" style="height:8px;"><div class="progress-bar bg-primary" style="width:${pct}%"></div></div></div>`).join('')}
          </div></div>
        </div>`;
        container.querySelectorAll('[data-nav]').forEach((b) => (b.onclick = () => global.EduApp.navigate(b.dataset.nav)));
      },

      mySubjects(container) {
        let activeSub = null;
        const draw = () => {
          const allocated = S.state.subjects.filter((s) => s.allocatedProfessorIds.includes('prof-1'));
          if (activeSub) {
            const crs = S.state.courses.find((c) => c.subjectCode === activeSub.code);
            container.innerHTML = `
            <button class="btn btn-link btn-sm ps-0 mb-3" id="backSub"><i class="bi bi-arrow-left me-1"></i>Back to My Subjects</button>
            <div class="saas-card p-4 mb-4">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">
                <div><span class="badge bg-primary-subtle text-primary font-monospace mb-1">${activeSub.code}</span><h4 class="fw-bold mb-1">${S.esc(activeSub.name)}</h4><p class="text-muted small mb-0">${activeSub.programmeCode} · Semester ${activeSub.semester} · ${activeSub.credits} Credits</p></div>
                <div class="d-flex gap-2"><button class="btn btn-outline-primary btn-sm" id="goBuilder">AI Course Builder</button><button class="btn btn-primary btn-sm" id="goStudio">AI Content Studio</button></div>
              </div>
              <hr>
              <h6 class="fw-bold small">Syllabus</h6>
              <p class="small text-muted">${S.esc(activeSub.syllabus)}</p>
              <h6 class="fw-bold small">Units & Chapters</h6>
              ${crs ? crs.units.map((u) => `<div class="border rounded-3 p-3 mb-2 small"><strong>${S.esc(u.title)}</strong><div class="text-muted mt-1">${u.topics.map((t) => t.title).join(' · ')}</div></div>`).join('') : '<p class="small text-muted">No units built yet.</p>'}
            </div>`;
            document.getElementById('backSub').onclick = () => { activeSub = null; draw(); };
            document.getElementById('goBuilder').onclick = () => global.EduApp.navigate('course-builder');
            document.getElementById('goStudio').onclick = () => global.EduApp.navigate('content-studio');
            return;
          }
          container.innerHTML = `
          <div class="mb-4"><h4 class="fw-bold mb-1">My Allocated Subjects</h4><p class="text-muted small mb-0">Click any allocated subject to inspect syllabus, units, students, and materials.</p></div>
          <div class="row g-4">
            ${allocated.map((s) => `
              <div class="col-md-6 col-xl-4">
                <div class="saas-card p-4 h-100 d-flex flex-column justify-content-between gap-3">
                  <div>
                    <div class="d-flex justify-content-between small mb-2"><span class="badge bg-primary-subtle text-primary font-monospace">${s.code}</span><span class="text-muted">${s.programmeCode} · Sem ${s.semester}</span></div>
                    <h6 class="fw-bold">${S.esc(s.name)}</h6>
                    <p class="text-muted small mb-0">${S.esc(s.syllabus)}</p>
                  </div>
                  <button class="btn btn-navy btn-sm w-100 open-sub" data-id="${s.id}">Open Subject Workspace</button>
                </div>
              </div>`).join('')}
          </div>`;
          container.querySelectorAll('.open-sub').forEach((b) => (b.onclick = () => { activeSub = S.state.subjects.find((x) => x.id === b.dataset.id); draw(); }));
        };
        draw();
      },

      myProgrammes(container) {
        container.innerHTML = `
        <div class="mb-4"><h4 class="fw-bold mb-1">My Teaching Programmes</h4><p class="text-muted small mb-0">University degree programmes linked to your allocated subjects.</p></div>
        <div class="row g-4">${S.state.programmes.slice(0, 4).map((p) => `
          <div class="col-md-6 col-xl-3"><div class="saas-card p-4 h-100">
            <div class="d-flex justify-content-between mb-2"><i class="bi bi-mortarboard text-primary fs-4"></i>${S.badgeHtml(p.status)}</div>
            <h6 class="fw-bold">${S.esc(p.code)} — ${S.esc(p.name)}</h6>
            <p class="text-muted small mb-0">${S.esc(p.departmentName)} · ${p.duration}</p>
          </div></div>`).join('')}</div>`;
      },

      allocatedCourses(container) {
        container.innerHTML = `
        <div class="mb-4"><h4 class="fw-bold mb-1">My Allocated Courses</h4><p class="text-muted small mb-0">Active modular LMS courses.</p></div>
        <div class="row g-4">${S.state.courses.map((c) => `
          <div class="col-md-6 col-xl-4"><div class="saas-card p-4 h-100 d-flex flex-column justify-content-between gap-3">
            <div><div class="d-flex justify-content-between mb-2"><span class="badge bg-primary-subtle text-primary font-monospace">${c.subjectCode}</span>${S.badgeHtml(c.status)}</div>
              <h6 class="fw-bold">${S.esc(c.subjectName)}</h6>
              <p class="text-muted small mb-0">${c.programmeCode} · Sem ${c.semester} · ${c.units.length} Units</p>
            </div>
            <button class="btn btn-outline-primary btn-sm go-st">Open AI Content Studio</button>
          </div></div>`).join('')}</div>`;
        container.querySelectorAll('.go-st').forEach((b) => (b.onclick = () => global.EduApp.navigate('content-studio')));
      },

      courseBuilder(container) {
        let step = 1;
        let subjectCode = 'BCA202';
        let units = JSON.parse(JSON.stringify(S.state.courses[0].units));
        let submitted = false;

        const draw = () => {
          const sub = S.state.subjects.find((s) => s.code === subjectCode) || S.state.subjects[1];
          container.innerHTML = `
          <div class="mb-4"><h4 class="fw-bold mb-1">AI Course Builder (Interactive Workflow)</h4><p class="text-muted small mb-0">Select subject, syllabus, reference books & teaching preferences to simulate multi-agent course synthesis.</p></div>
          <div class="saas-card p-3 mb-4">
            <div class="row g-2 text-center small">
              ${['1. Subject & Code', '2. Syllabus & Books', '3. AI Pipeline', '4. Edit & Submit'].map((lbl, idx) => `
                <div class="col-6 col-md-3"><button class="btn btn-sm w-100 ${step === idx + 1 ? 'btn-navy' : 'btn-light'} cb-step" data-s="${idx + 1}">${lbl}</button></div>`).join('')}
            </div>
          </div>
          ${step === 1 ? `
            <div class="saas-card p-4 small">
              <h6 class="fw-bold mb-3">Step 1: Select Subject & Syllabus</h6>
              <select class="form-select mb-3" id="cbSub">${S.state.subjects.map((s) => `<option value="${s.code}" ${s.code === subjectCode ? 'selected' : ''}>${s.code} — ${s.name} (${s.programmeCode})</option>`).join('')}</select>
              <textarea class="form-control mb-3" rows="3">${S.esc(sub.syllabus)}</textarea>
              <div class="text-end"><button class="btn btn-navy btn-sm" id="cbNext1">Continue to Reference Books →</button></div>
            </div>` : ''}
          ${step === 2 ? `
            <div class="saas-card p-4 small">
              <h6 class="fw-bold mb-3">Step 2: Select Reference Books & Preferences</h6>
              <div class="row g-2 mb-3">${S.state.referenceBooks.map((b) => `<div class="col-md-6"><label class="border rounded-3 p-2.5 d-flex gap-2"><input type="checkbox" checked><span><strong>${S.esc(b.title)}</strong> (${b.subjectCode})</span></label></div>`).join('')}</div>
              <div class="d-flex justify-content-between"><button class="btn btn-outline-secondary btn-sm" id="cbBack2">← Back</button><button class="btn btn-primary btn-sm" id="cbGen"><i class="bi bi-stars me-1"></i>Generate Course (Simulated AI)</button></div>
            </div>` : ''}
          ${step === 3 ? `
            <div class="saas-card p-4 small">
              <h6 class="fw-bold mb-3"><i class="bi bi-robot text-primary me-1"></i>Simulated Agentic Course Generation</h6>
              <div id="agentPipeline" class="vstack gap-2"></div>
            </div>` : ''}
          ${step === 4 ? `
            <div class="saas-card p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div class="small"><strong>Generated 5-Unit Outline (${sub.code})</strong> ${submitted ? S.badgeHtml('Under Review') : S.badgeHtml('Draft')}</div>
              <div class="d-flex gap-2">
                <button class="btn btn-outline-secondary btn-sm" id="cbPreview">Preview</button>
                <button class="btn btn-success btn-sm" id="cbSubmit">Submit for Approval</button>
              </div>
            </div>
            <div class="vstack gap-3">
              ${units.map((u, idx) => `
                <div class="saas-card p-3 small">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <strong>${S.esc(u.title)}</strong>
                    <div class="btn-group btn-group-sm">
                      <button class="btn btn-outline-secondary cb-up" data-i="${idx}" title="Move Up">↑</button>
                      <button class="btn btn-outline-secondary cb-dn" data-i="${idx}" title="Move Down">↓</button>
                      <button class="btn btn-outline-danger cb-del" data-i="${idx}" title="Delete Unit">×</button>
                    </div>
                  </div>
                  <div class="d-flex flex-wrap gap-2 mb-2">${u.topics.map((t) => `<span class="badge bg-light text-dark border">${S.esc(t.title)}</span>`).join('')}</div>
                  <div class="input-group input-group-sm"><input class="form-control cb-newt" data-i="${idx}" placeholder="Add topic to unit..."><button class="btn btn-outline-primary cb-addt" data-i="${idx}">+ Topic</button></div>
                </div>`).join('')}
            </div>` : ''}`;

          container.querySelectorAll('.cb-step').forEach((b) => (b.onclick = () => { step = Number(b.dataset.s); if (step === 3) step = 4; draw(); }));
          if (step === 1) {
            document.getElementById('cbSub').onchange = (e) => { subjectCode = e.target.value; draw(); };
            document.getElementById('cbNext1').onclick = () => { step = 2; draw(); };
          }
          if (step === 2) {
            document.getElementById('cbBack2').onclick = () => { step = 1; draw(); };
            document.getElementById('cbGen').onclick = () => {
              step = 3; draw();
              const stages = ['Syllabus Analysis Agent', 'Academic Context Agent', 'Course Builder Agent', 'Quality Validation Agent'];
              const pipe = document.getElementById('agentPipeline');
              stages.forEach((name, idx) => {
                setTimeout(() => {
                  pipe.innerHTML += `<div class="border rounded-3 p-2.5 d-flex justify-content-between"><span><i class="bi bi-check-circle-fill text-success me-2"></i><strong>${name}</strong> — Completed</span>${S.badgeHtml('Completed')}</div>`;
                  S.state.agentLogs.unshift({ id: 'alog-' + Date.now() + idx, agentName: name, task: `Course Builder: ${subjectCode}`, initiatedBy: S.state.currentUser.name, startTime: 'Just now', status: 'Completed', result: 'Simulated step finished.' });
                  if (idx === stages.length - 1) {
                    setTimeout(() => { step = 4; S.save(); S.toast('Course Generation Completed', `Generated ${units.length} units for ${subjectCode}`); draw(); }, 450);
                  }
                }, idx * 380);
              });
            };
          }
          if (step === 4) {
            container.querySelectorAll('.cb-up').forEach((b) => (b.onclick = () => { const i = Number(b.dataset.i); if (i > 0) { [units[i - 1], units[i]] = [units[i], units[i - 1]]; draw(); } }));
            container.querySelectorAll('.cb-dn').forEach((b) => (b.onclick = () => { const i = Number(b.dataset.i); if (i < units.length - 1) { [units[i + 1], units[i]] = [units[i], units[i + 1]]; draw(); } }));
            container.querySelectorAll('.cb-del').forEach((b) => (b.onclick = () => { units.splice(Number(b.dataset.i), 1); draw(); }));
            container.querySelectorAll('.cb-addt').forEach((b) => (b.onclick = () => {
              const i = Number(b.dataset.i);
              const val = container.querySelector(`.cb-newt[data-i="${i}"]`).value.trim();
              if (!val) return;
              units[i].topics.push({ id: 'top-' + Date.now(), title: val, duration: 25, objectives: ['Master ' + val], notes: 'Faculty-added topic notes.', summary: val, examples: ['Worked example'], definitions: [{ term: val, definition: 'Syllabus topic' }], video: 'Lecture: ' + val });
              draw();
            }));
            document.getElementById('cbPreview').onclick = () => S.openModal(`Course Preview — ${subjectCode}`, '', units.map((u) => `<p class="small"><strong>${S.esc(u.title)}:</strong> ${u.topics.map((t) => S.esc(t.title)).join(', ')}</p>`).join(''));
            document.getElementById('cbSubmit').onclick = () => {
              submitted = true;
              S.state.contentItems.unshift({ id: 'cnt-' + Date.now(), title: `${sub.code} Complete Course Outline (${units.length} Units)`, subjectCode: sub.code, subjectName: sub.name, programmeCode: sub.programmeCode, professorId: 'prof-1', professorName: S.state.currentUser.name, unit: `${units.length} Units`, topic: 'Course Blueprint', contentType: 'Detailed Study Notes', difficulty: 'Intermediate', generatedDate: new Date().toISOString().slice(0, 10), status: 'Under Review', body: units.map((u) => u.title).join('\n'), reviewComment: '', history: [{ version: 'v1.0', date: 'Today', actor: S.state.currentUser.name, action: 'Submitted for Approval' }] });
              S.pushActivity('Course submitted for approval', `${sub.code} — ${sub.name}`, S.state.currentUser.name);
              S.toast('Submitted for Governance Review', `${sub.code} added to Admin Approval Queue.`);
              draw();
            };
          }
        };
        draw();
      },

      contentStudio(container) {
        const formats = ['Detailed Study Notes', 'Short Notes', 'PowerPoint Presentation', 'PDF Material', 'Mind Map', 'Topic Summary', 'MCQ Questions', 'Descriptive Questions', 'Flashcards', 'Practical Exercises', 'Case Studies', 'Audio Lesson', 'Video Lesson Script'];
        const outcomes = [
          'CO1: Analyze time & space complexity and core algorithmic invariants',
          'CO2: Design and trace pointer-based linear & hierarchical structures',
          'CO3: Normalize relational schemas and solve decomposition anomalies',
          'CO4: Evaluate CPU scheduling, concurrency, and memory allocation policies',
        ];
        container.innerHTML = `
        <div class="mb-4"><h4 class="fw-bold mb-1">AI Content Studio (Flagship Authoring)</h4><p class="text-muted small mb-0">Generate 13 academic content formats mapped to university learning outcomes.</p></div>
        <div class="row g-4">
          <div class="col-lg-5"><div class="saas-card p-4 small vstack gap-3">
            <div><label class="form-label fw-semibold">Subject</label><select class="form-select form-select-sm" id="csSub">${S.state.subjects.map((s) => `<option value="${s.code}">${s.code} — ${s.name}</option>`).join('')}</select></div>
            <div><label class="form-label fw-semibold">Unit & Topic</label><input class="form-control form-control-sm" id="csTopic" value="Unit 2: Singly Linked Lists"></div>
            <div><label class="form-label fw-semibold">Learning Outcome Mapping</label><select class="form-select form-select-sm" id="csLO">${outcomes.map((o) => `<option>${S.esc(o)}</option>`).join('')}</select></div>
            <div><label class="form-label fw-semibold">Content Generation Type (13 Formats)</label><select class="form-select form-select-sm" id="csType">${formats.map((f) => `<option>${f}</option>`).join('')}</select></div>
            <div class="row g-2">
              <div class="col-6"><label class="form-label fw-semibold">Difficulty</label><select class="form-select form-select-sm" id="csDiff"><option>Beginner</option><option selected>Intermediate</option><option>Advanced</option></select></div>
              <div class="col-6"><label class="form-label fw-semibold">Teaching Style</label><select class="form-select form-select-sm" id="csStyle"><option>Practical & Coding-Oriented</option><option>Conceptual & Theoretical</option><option>Case-Study Driven</option></select></div>
            </div>
            <button class="btn btn-primary btn-sm w-100 fw-semibold" id="csGenBtn"><i class="bi bi-stars me-1"></i>Generate Content</button>
          </div></div>
          <div class="col-lg-7"><div class="saas-card p-4 h-100 d-flex flex-column justify-content-between gap-3">
            <div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0">Studio Output Canvas</h6>
                <div class="btn-group btn-group-sm"><button class="btn btn-outline-secondary" id="csRegen">Regenerate</button><button class="btn btn-outline-secondary" id="csPrev">Preview</button></div>
              </div>
              <textarea class="form-control font-monospace small" id="csOutput" rows="14" placeholder="Click Generate Content to synthesize simulated AI academic material..."></textarea>
            </div>
            <div class="d-flex justify-content-end gap-2">
              <button class="btn btn-outline-secondary btn-sm" id="csSaveDraft">Save Draft</button>
              <button class="btn btn-success btn-sm" id="csSubmit">Submit for Approval</button>
            </div>
          </div></div>
        </div>`;

        const generate = () => {
          const sub = document.getElementById('csSub').value;
          const topic = document.getElementById('csTopic').value;
          const lo = document.getElementById('csLO').value;
          const type = document.getElementById('csType').value;
          const diff = document.getElementById('csDiff').value;
          const style = document.getElementById('csStyle').value;
          let templateBody = `1. Conceptual Overview\nAligned strictly to ABC University syllabus outcomes. Covers core invariants, pointer/memory transitions, and worked academic examples.\n\n2. Worked Example & Key Takeaways\n• Step 1: Validate preconditions and edge cases.\n• Step 2: Apply algorithmic step trace.\n• Reference: CLRS Ch. 10 / Institutional Digital Library.`;
          if (type === 'PowerPoint Presentation') {
            templateBody = `Slide 1: Title & Learning Outcome (${lo})\nSlide 2: Core Intuition & Memory Diagram\nSlide 3: Step-by-Step Operations & Edge Cases\nSlide 4: Complexity Summary & Classroom Check Question`;
          } else if (type === 'MCQ Questions') {
            templateBody = `Q1 [Apply]: What is the time complexity of inserting at the head of a singly linked list?\nA) O(1) [Correct]   B) O(log n)   C) O(n)   D) O(n log n)\n\nQ2 [Analyze]: Which boundary pointer must always be updated when deleting the tail node?\nA) Previous node's next pointer -> null [Correct]   B) Root pointer only`;
          } else if (type === 'Descriptive Questions') {
            templateBody = `1. (8 Marks | ${lo}) Derive pointer invariants for singly vs doubly linked list insertion and deletion.\n2. (6 Marks) Trace edge cases when head === null or a single-node list is deleted.`;
          } else if (type === 'Topic Summary') {
            templateBody = `Executive Revision Summary:\n• Outcome: ${lo}\n• Key Invariant: Maintain head/tail links without orphan pointers.\n• Exam Tip: Always check empty-list and single-node branches before traversal.`;
          }
          document.getElementById('csOutput').value = `[DEMO AI-GENERATED ${type.toUpperCase()}]\nSubject: ${sub} | Topic: ${topic}\nMapped Outcome: ${lo}\nDifficulty: ${diff} | Style: ${style}\n\n${templateBody}\n\n(Simulated local template — no external AI API called.)`;
          S.toast('AI Content Generated (Demo)', `${type} created for ${sub}`);
        };
        document.getElementById('csGenBtn').onclick = generate;
        document.getElementById('csRegen').onclick = generate;
        document.getElementById('csPrev').onclick = () => S.openModal('Studio Preview', document.getElementById('csTopic').value, `<pre class="small mb-0" style="white-space:pre-wrap;">${S.esc(document.getElementById('csOutput').value || 'Nothing generated yet.')}</pre>`);
        const saveContent = (status) => {
          const body = document.getElementById('csOutput').value.trim();
          if (!body) return S.toast('Generate Content First', 'Click Generate before saving.', 'warning');
          const subCode = document.getElementById('csSub').value;
          const subObj = S.state.subjects.find((s) => s.code === subCode) || S.state.subjects[1];
          S.state.contentItems.unshift({ id: 'cnt-' + Date.now(), title: `${document.getElementById('csTopic').value} (${document.getElementById('csType').value})`, subjectCode: subObj.code, subjectName: subObj.name, programmeCode: subObj.programmeCode, professorId: 'prof-1', professorName: S.state.currentUser.name, unit: 'Unit 2', topic: document.getElementById('csTopic').value, contentType: document.getElementById('csType').value, difficulty: document.getElementById('csDiff').value, generatedDate: new Date().toISOString().slice(0, 10), status, body, reviewComment: document.getElementById('csLO').value, history: [{ version: 'v1.0', date: 'Today', actor: S.state.currentUser.name, action: status }] });
          S.pushActivity(`AI content ${status === 'Draft' ? 'saved as draft' : 'submitted for review'}`, `${subObj.code}`, S.state.currentUser.name);
          S.toast(status === 'Draft' ? 'Draft Saved' : 'Submitted for Approval', 'Updated in My Learning Materials & Admin Governance.');
        };
        document.getElementById('csSaveDraft').onclick = () => saveContent('Draft');
        document.getElementById('csSubmit').onclick = () => saveContent('Under Review');
      },

      preferences(container) {
        const p = S.state.professorPreferences;
        container.innerHTML = `
        <div class="mb-4"><h4 class="fw-bold mb-1">Professor Teaching Personalization</h4><p class="text-muted small mb-0">Customize AI style while preserving the common university syllabus and outcomes.</p></div>
        <div class="row g-4">
          <div class="col-lg-7"><form id="prefForm" class="saas-card p-4 row g-3 small">
            <div class="col-md-6"><label class="form-label fw-semibold">Teaching Style</label><select class="form-select form-select-sm" name="teachingStyle">${['Practical & Coding-Oriented', 'Conceptual & Theoretical', 'Case-Study Driven', 'Exam & Problem Solving'].map((x) => `<option ${p.teachingStyle === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Explanation Depth</label><select class="form-select form-select-sm" name="explanationDepth">${['Concise Overview', 'Balanced Academic', 'Deep Comprehensive'].map((x) => `<option ${p.explanationDepth === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Content Length</label><select class="form-select form-select-sm" name="contentLength">${['Short (500–800 words)', 'Medium (1,200–1,800 words)', 'Extended (2,500+ words)'].map((x) => `<option ${p.contentLength === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Difficulty Level</label><select class="form-select form-select-sm" name="difficultyLevel">${['Beginner', 'Intermediate', 'Advanced'].map((x) => `<option ${p.difficultyLevel === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
            <div class="col-12"><label class="form-label fw-semibold">Custom AI Instructions</label><textarea class="form-control form-control-sm" name="customInstructions" rows="3">${S.esc(p.customInstructions)}</textarea></div>
            <div class="col-12 text-end"><button class="btn btn-navy btn-sm px-4" type="submit">Save Preferences</button></div>
          </form></div>
          <div class="col-lg-5"><div class="saas-card p-4 small vstack gap-3">
            <h6 class="fw-bold mb-0">Same Syllabus, Distinct Teaching Styles</h6>
            <div class="border rounded-3 p-3 bg-light"><strong>Professor A (Detailed Theoretical):</strong><p class="mb-0 mt-1 text-muted">Formal inductive tuple definition of Singly Linked Lists with asymptotic proofs.</p></div>
            <div class="border rounded-3 p-3 bg-primary-subtle"><strong>Professor B (Practical & Coding-Oriented):</strong><p class="mb-0 mt-1">Dry-run pointer boxes <code>newNode.next = head; head = newNode;</code> with lab traces.</p></div>
          </div></div>
        </div>`;
        document.getElementById('prefForm').onsubmit = (e) => {
          e.preventDefault();
          Object.assign(S.state.professorPreferences, Object.fromEntries(new FormData(e.target).entries()));
          S.save(); S.toast('Preferences Saved', 'Applied to AI Course Builder & Content Studio.');
        };
      },

      materials(container, initFilter) {
        let filter = initFilter;
        const draw = () => {
          const rows = S.state.contentItems.filter((c) => filter === 'All' || c.status === filter);
          container.innerHTML = `
          <div class="mb-4"><h4 class="fw-bold mb-1">Content Review, Approval & Publishing</h4><p class="text-muted small mb-0">Track Draft, Under Review, Approved, Published, and Rejected items and publish approved materials to students.</p></div>
          <div class="d-flex flex-wrap gap-2 mb-3">${['All', 'Draft', 'Under Review', 'Approved', 'Published', 'Rejected'].map((st) => `<button class="btn btn-sm ${filter === st ? 'btn-navy' : 'btn-outline-secondary'} mat-tab" data-st="${st}">${st}</button>`).join('')}</div>
          <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Title</th><th>Subject</th><th>Format</th><th>Date</th><th>Status</th><th class="text-end">Action</th></tr></thead><tbody>
            ${rows.map((c) => `
              <tr>
                <td class="fw-semibold">${S.esc(c.title)}</td>
                <td class="font-monospace fw-bold text-primary">${c.subjectCode}</td>
                <td>${S.esc(c.contentType)}</td>
                <td>${c.generatedDate}</td>
                <td>${S.badgeHtml(c.status)}</td>
                <td class="text-end">
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-secondary view-mat" data-id="${c.id}">View</button>
                    ${c.status === 'Draft' || c.status === 'Rejected' ? `<button class="btn btn-outline-primary sub-mat" data-id="${c.id}">Submit for Review</button>` : ''}
                    ${c.status === 'Approved' ? `<button class="btn btn-success pub-mat" data-id="${c.id}">Publish Lesson</button>` : ''}
                  </div>
                </td>
              </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No materials in this status category.</td></tr>'}
          </tbody></table></div></div>`;
          container.querySelectorAll('.mat-tab').forEach((b) => (b.onclick = () => { filter = b.dataset.st; draw(); }));
          container.querySelectorAll('.view-mat').forEach((b) => (b.onclick = () => {
            const item = S.state.contentItems.find((x) => x.id === b.dataset.id);
            if (item) S.openModal(item.title, `${item.subjectCode} · ${item.contentType} · ${item.status}`, `<pre class="small mb-0" style="white-space:pre-wrap;">${S.esc(item.body || 'Syllabus-aligned instructional content.')}</pre>`);
          }));
          container.querySelectorAll('.sub-mat').forEach((b) => (b.onclick = () => {
            const item = S.state.contentItems.find((x) => x.id === b.dataset.id);
            item.status = 'Under Review';
            S.save(); S.toast('Submitted for Review', item.title); draw();
          }));
          container.querySelectorAll('.pub-mat').forEach((b) => (b.onclick = () => {
            const item = S.state.contentItems.find((x) => x.id === b.dataset.id);
            item.status = 'Published';
            S.pushActivity('Published course lesson', `${item.subjectCode} — ${item.title}`, S.state.currentUser.name);
            S.toast('Lesson Published', `${item.title} is now live for enrolled students.`);
            draw();
          }));
        };
        draw();
      },

      publishingQueue(container, rerender) {
        const items = S.state.contentItems.filter((c) => c.status === 'Approved' || c.status === 'Published');
        container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Publishing Queue</h5><p class="text-muted small mb-0">Publish approved course lessons to students or unpublish live items.</p></div>
        <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Title</th><th>Subject</th><th>Format</th><th>Date</th><th>Status</th><th class="text-end">Action</th></tr></thead><tbody>
          ${items.map((c) => `
            <tr>
              <td class="fw-semibold">${S.esc(c.title)}</td>
              <td class="font-monospace fw-bold text-primary">${S.esc(c.subjectCode)}</td>
              <td>${S.esc(c.contentType)}</td>
              <td>${c.generatedDate}</td>
              <td>${S.badgeHtml(c.status)}</td>
              <td class="text-end">${c.status === 'Approved' ? `<button class="btn btn-success btn-sm pq-pub" data-id="${c.id}">Publish Now</button>` : `<button class="btn btn-outline-warning btn-sm pq-unpub" data-id="${c.id}">Unpublish</button>`}</td>
            </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No Approved or Published lessons yet.</td></tr>'}
        </tbody></table></div></div>`;
        container.querySelectorAll('.pq-pub').forEach((b) => (b.onclick = () => {
          const it = S.state.contentItems.find((x) => x.id === b.dataset.id);
          it.status = 'Published';
          S.pushActivity('Published course lesson', `${it.subjectCode} — ${it.title}`, S.state.currentUser.name);
          S.save(); S.toast('Lesson Published', it.title); rerender();
        }));
        container.querySelectorAll('.pq-unpub').forEach((b) => (b.onclick = () => {
          const it = S.state.contentItems.find((x) => x.id === b.dataset.id);
          it.status = 'Approved';
          S.save(); S.toast('Unpublished', `${it.title} moved back to Approved.`, 'warning'); rerender();
        }));
      },

      syllabusUnits(container, rerender) {
        let selectedCourseId = S.state.courses[0]?.id;
        const draw = () => {
          const course = S.state.courses.find((c) => c.id === selectedCourseId) || S.state.courses[0];
          if (!course) {
            container.innerHTML = `<div class="saas-card p-4 small text-muted">No allocated courses available yet.</div>`;
            return;
          }
          container.innerHTML = `
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
            <div><h4 class="fw-bold mb-1">Syllabus, Unit & Learning Outcome Management</h4><p class="text-muted small mb-0">Structure course units, syllabus topics, durations, and outcome alignments.</p></div>
            <select class="form-select form-select-sm" id="suCourseSel" style="width:280px;">${S.state.courses.map((c) => `<option value="${c.id}" ${c.id === course.id ? 'selected' : ''}>${c.subjectCode} — ${S.esc(c.subjectName)}</option>`).join('')}</select>
          </div>
          <div class="saas-card p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2 small">
            <div><strong>${S.esc(course.subjectName)}</strong> (${course.programmeCode} · Sem ${course.semester}) — <strong>${course.units.length} Units</strong></div>
            <form id="suAddUnitForm" class="d-flex gap-2">
              <input class="form-control form-control-sm" name="unitTitle" placeholder="New unit title..." required style="width:220px;">
              <button class="btn btn-navy btn-sm" type="submit">+ Add Unit</button>
            </form>
          </div>
          <div class="vstack gap-3">
            ${course.units.map((u, uIdx) => `
              <div class="saas-card p-3 small">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <strong class="text-navy">${S.esc(u.title)}</strong>
                  <span class="badge bg-light text-dark border">${u.topics.length} Topics</span>
                </div>
                <div class="vstack gap-1 mb-2">
                  ${u.topics.map((t) => `<div class="d-flex justify-content-between align-items-center border rounded-2 px-2 py-1 bg-light"><span><strong>${S.esc(t.title)}</strong> <span class="text-muted">· ${(t.objectives || ['Core mastery']).join('; ')}</span></span><span class="text-muted">${t.duration || 25} min</span></div>`).join('')}
                </div>
                <div class="input-group input-group-sm">
                  <input class="form-control su-topic-in" data-u="${uIdx}" placeholder="Add syllabus topic to ${S.esc(u.title)}...">
                  <button class="btn btn-outline-primary su-add-topic" data-u="${uIdx}">+ Add Topic</button>
                </div>
              </div>`).join('')}
          </div>`;

          document.getElementById('suCourseSel').onchange = (e) => { selectedCourseId = e.target.value; draw(); };
          document.getElementById('suAddUnitForm').onsubmit = (e) => {
            e.preventDefault();
            const title = new FormData(e.target).get('unitTitle').trim();
            if (!title) return;
            course.units.push({ id: 'u-' + Date.now(), title, topics: [] });
            S.save();
            S.toast('Unit Added', `${title} added to ${course.subjectCode}`);
            draw();
          };
          container.querySelectorAll('.su-add-topic').forEach((b) => (b.onclick = () => {
            const uIdx = Number(b.dataset.u);
            const title = container.querySelector(`.su-topic-in[data-u="${uIdx}"]`).value.trim();
            if (!title) return;
            course.units[uIdx].topics.push({ id: 'top-' + Date.now(), title, duration: 25, objectives: ['Analyze and apply ' + title], notes: 'Faculty syllabus topic notes.', summary: title, examples: ['Worked example'], definitions: [{ term: title, definition: 'Syllabus topic' }], video: 'Lecture: ' + title });
            S.save();
            S.toast('Topic Added', `${title} saved in ${course.units[uIdx].title}`);
            draw();
          }));
        };
        draw();
      },

      questionBank(container, rerender) {
        container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-4">
          <div><h4 class="fw-bold mb-1">Bloom-Aligned Question Bank</h4><p class="text-muted small mb-0">Create MCQs & Descriptive questions tagged with marks, difficulty, and Bloom's level.</p></div>
          <button class="btn btn-navy btn-sm" id="addQBtn">+ Create Question</button>
        </div>
        <div class="vstack gap-3">${S.state.questionBank.map((q) => `
          <div class="saas-card p-3 small">
            <div class="d-flex justify-content-between mb-1"><span><strong class="text-primary font-monospace">${q.subjectCode}</strong> · Bloom: <strong>${q.bloomLevel}</strong> · ${q.difficulty} (${q.marks}m)</span><span class="text-muted">${q.unit}</span></div>
            <div class="fw-bold mb-1">${S.esc(q.question)}</div>
            <div class="text-muted">Explanation: ${S.esc(q.explanation)}</div>
          </div>`).join('')}</div>`;
        document.getElementById('addQBtn').onclick = () => {
          S.openModal('Create Question', '', `
          <form id="qForm" class="row g-3 small">
            <div class="col-6"><label class="form-label fw-semibold">Subject</label><select class="form-select" name="subjectCode">${S.state.subjects.map((s) => `<option>${s.code}</option>`).join('')}</select></div>
            <div class="col-6"><label class="form-label fw-semibold">Bloom Level</label><select class="form-select" name="bloomLevel"><option>Remember</option><option>Understand</option><option>Apply</option><option>Analyze</option></select></div>
            <div class="col-12"><label class="form-label fw-semibold">Question *</label><input class="form-control" name="question" required></div>
            <div class="col-6"><input class="form-control" name="optA" placeholder="Option A" required></div>
            <div class="col-6"><input class="form-control" name="optB" placeholder="Option B" required></div>
            <div class="col-6"><input class="form-control" name="optC" placeholder="Option C" required></div>
            <div class="col-6"><input class="form-control" name="optD" placeholder="Option D" required></div>
            <div class="col-12 text-end"><button class="btn btn-navy btn-sm" type="submit">Save Question</button></div>
          </form>`, '', 'modal-md');
          document.getElementById('qForm').onsubmit = (e) => {
            e.preventDefault();
            const fd = Object.fromEntries(new FormData(e.target).entries());
            S.state.questionBank.unshift({ id: 'q-' + Date.now(), subjectCode: fd.subjectCode, unit: 'Unit 1', type: 'MCQ', difficulty: 'Medium', bloomLevel: fd.bloomLevel, marks: 2, question: fd.question, options: [fd.optA, fd.optB, fd.optC, fd.optD], correctOptionIndex: 0, explanation: 'Added by faculty.' });
            S.save(); S.closeModal(); S.toast('Question Added', fd.subjectCode); rerender();
          };
        };
      },

      assessments(container, rerender) {
        const resultsSummary = S.state.assessments.map((a) => {
          const cohort = S.state.studentProgress.filter((p) => p.subjectCode === a.subjectCode);
          const avg = cohort.length ? Math.round(cohort.reduce((s, p) => s + p.assessmentScore, 0) / cohort.length) : 76;
          return { assessment: a, submissions: Math.max(cohort.length, 28), avgScore: avg, passRate: avg >= 60 ? Math.min(98, avg + 12) : 64 };
        });
        container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-4">
          <div><h4 class="fw-bold mb-1">Assessments & Results</h4><p class="text-muted small mb-0">Publish timed assessments linked to Question Bank items and inspect cohort results.</p></div>
          <button class="btn btn-navy btn-sm" id="addAsmtBtn">+ Create Assessment</button>
        </div>
        <div class="row g-3 mb-4">${S.state.assessments.map((a) => `
          <div class="col-md-6"><div class="saas-card p-4">
            <div class="d-flex justify-content-between mb-2"><span class="font-monospace fw-bold text-primary small">${a.subjectCode} · ${a.programmeCode}</span>${S.badgeHtml(a.status)}</div>
            <h6 class="fw-bold">${S.esc(a.title)}</h6>
            <p class="small text-muted mb-0">${a.questionIds.length} Questions · ${a.totalMarks} Marks · ${a.durationMinutes} mins · Due ${a.dueDate}</p>
          </div></div>`).join('')}</div>
        <div class="saas-card overflow-hidden">
          <div class="p-3 border-bottom"><h6 class="fw-bold mb-0">Assessment Results Summary</h6></div>
          <div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Assessment</th><th>Subject</th><th>Submissions</th><th>Cohort Average</th><th>Pass Rate</th><th>Status</th></tr></thead><tbody>
            ${resultsSummary.map((r) => `<tr><td class="fw-semibold">${S.esc(r.assessment.title)}</td><td class="font-monospace fw-bold text-primary">${r.assessment.subjectCode}</td><td>${r.submissions} students</td><td class="fw-bold">${r.avgScore}%</td><td class="text-success fw-semibold">${r.passRate}%</td><td>${S.badgeHtml(r.assessment.status)}</td></tr>`).join('')}
          </tbody></table></div>
        </div>`;
        document.getElementById('addAsmtBtn').onclick = () => {
          S.openModal('Publish Assessment', '', `
          <form id="asmtForm" class="row g-3 small">
            <div class="col-12"><label class="form-label fw-semibold">Title *</label><input class="form-control" name="title" required></div>
            <div class="col-6"><label class="form-label fw-semibold">Subject</label><select class="form-select" name="subjectCode">${S.state.subjects.map((s) => `<option>${s.code}</option>`).join('')}</select></div>
            <div class="col-6"><label class="form-label fw-semibold">Due Date</label><input type="date" class="form-control" name="dueDate" value="2026-12-15"></div>
            <div class="col-12 text-end"><button class="btn btn-success btn-sm" type="submit">Publish Assessment</button></div>
          </form>`, '', 'modal-md');
          document.getElementById('asmtForm').onsubmit = (e) => {
            e.preventDefault();
            const fd = Object.fromEntries(new FormData(e.target).entries());
            S.state.assessments.unshift({ id: 'asmt-' + Date.now(), title: fd.title, subjectCode: fd.subjectCode, programmeCode: 'BCA', semester: 2, professorName: S.state.currentUser.name, durationMinutes: 15, totalMarks: 12, dueDate: fd.dueDate, status: 'Published', questionIds: S.state.questionBank.slice(0, 6).map((q) => q.id) });
            S.save(); S.closeModal(); S.toast('Assessment Published', fd.title); rerender();
          };
        };
      },

        assignments(container, rerender) {
          container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div><h5 class="fw-bold mb-1">Assignment Management</h5><p class="text-muted small mb-0">Coursework deliverables and student submission statuses.</p></div>
          <button class="btn btn-navy btn-sm" id="facAddAsgn">+ Create Assignment</button>
        </div>
        <div class="vstack gap-3">${S.state.assignments.map((a) => `
          <div class="saas-card p-3 small d-flex justify-content-between align-items-center">
            <div><strong class="text-primary font-monospace">${a.subjectCode}</strong> ${S.badgeHtml(a.submissionStatus)}<div class="fw-bold mt-1">${S.esc(a.title)}</div><div class="text-muted">${S.esc(a.instructions)}</div></div>
            <div class="text-end"><div class="fw-semibold">Due ${a.dueDate}</div><small class="text-muted">${a.maxMarks} Marks</small></div>
          </div>`).join('')}</div>`;
          document.getElementById('facAddAsgn').onclick = () => {
            S.openModal('Create Assignment', '', `
          <form id="facAsgnForm" class="row g-3 small">
            <div class="col-6"><label class="form-label fw-semibold">Subject</label><select class="form-select" name="subjectCode">${S.state.subjects.map((s) => `<option>${s.code}</option>`).join('')}</select></div>
            <div class="col-6"><label class="form-label fw-semibold">Due Date</label><input type="date" class="form-control" name="dueDate" value="2026-12-20"></div>
            <div class="col-12"><label class="form-label fw-semibold">Title *</label><input class="form-control" name="title" required></div>
            <div class="col-12"><label class="form-label fw-semibold">Instructions</label><input class="form-control" name="instructions" value="Submit structured implementation & complexity analysis."></div>
            <div class="col-12 text-end"><button class="btn btn-navy btn-sm" type="submit">Publish Assignment</button></div>
          </form>`, '', 'modal-md');
            document.getElementById('facAsgnForm').onsubmit = (e) => {
              e.preventDefault();
              const fd = Object.fromEntries(new FormData(e.target).entries());
              S.state.assignments.unshift({ id: 'asgn-' + Date.now(), subjectCode: fd.subjectCode, title: fd.title, instructions: fd.instructions, dueDate: fd.dueDate, maxMarks: 20, submissionStatus: 'Pending' });
              S.save(); S.closeModal(); S.toast('Assignment Published', fd.title); rerender();
            };
          };
        },

        studentProgress(container) {
          const topicBreakdown = [
            { subject: 'BCA202', unit: 'Unit 1: Asymptotic Complexity', mastery: 88, status: 'On Track' },
            { subject: 'BCA202', unit: 'Unit 2: Singly & Doubly Linked Lists', mastery: 45, status: 'Weak Topic' },
            { subject: 'BCA202', unit: 'Unit 3: Stacks & Queues', mastery: 79, status: 'On Track' },
            { subject: 'BCA301', unit: 'Unit 2: BCNF Decomposition', mastery: 52, status: 'Needs Revision' },
            { subject: 'CS202', unit: 'Unit 1: Round-Robin Gantt Charts', mastery: 50, status: 'Needs Revision' },
          ];
          container.innerHTML = `
        <div class="mb-4"><h4 class="fw-bold mb-1">Student & Topic-wise Performance</h4><p class="text-muted small mb-0">Per-student completion, assessment scores, weak-topic flags, and unit mastery breakdown.</p></div>
        <div class="saas-card overflow-hidden mb-4"><div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Student ID</th><th>Name</th><th>Subject</th><th>Completion</th><th>Score</th><th>Weak Topics</th></tr></thead><tbody>
          ${S.state.studentProgress.map((p) => {
            const pct = Math.min(100, Math.round((p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100));
            return `<tr><td class="font-monospace fw-bold text-primary">${p.studentId}</td><td class="fw-semibold">${S.esc(p.studentName)}</td><td>${p.subjectCode} — ${S.esc(p.subjectName)}</td><td>${pct}%</td><td class="fw-bold">${p.assessmentScore}%</td><td class="text-warning">${S.esc(p.weakTopics.join(', ') || 'On Track')}</td></tr>`;
          }).join('')}
        </tbody></table></div></div>
        <div class="saas-card overflow-hidden">
          <div class="p-3 border-bottom"><h6 class="fw-bold mb-0">Topic-wise Cohort Performance</h6></div>
          <div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Subject</th><th>Topic / Unit</th><th>Cohort Mastery</th><th>Status</th></tr></thead><tbody>
            ${topicBreakdown.map((t) => `<tr><td class="font-monospace fw-bold text-primary">${t.subject}</td><td class="fw-semibold">${S.esc(t.unit)}</td><td style="min-width:180px;"><div class="d-flex align-items-center gap-2"><div class="progress flex-grow-1" style="height:7px;"><div class="progress-bar ${t.mastery < 60 ? 'bg-warning' : 'bg-success'}" style="width:${t.mastery}%"></div></div><strong>${t.mastery}%</strong></div></td><td>${S.badgeHtml(t.status === 'On Track' ? 'Published' : 'Under Review')}</td></tr>`).join('')}
          </tbody></table></div>
        </div>`;
        },

        analytics(container) {
          const exportCompletionCsv = () => {
            const rows = S.state.studentProgress.map((p) => {
              const pct = Math.min(100, Math.round((p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100));
              return [p.studentId, p.studentName, p.subjectCode, `${pct}%`, `${p.assessmentScore}%`, p.weakTopics.join('; ') || 'On Track'];
            });
            const csv = [['StudentID', 'Name', 'Subject', 'Completion', 'Score', 'WeakTopics'].join(','), ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'faculty_course_completion_report.csv';
            a.click();
            URL.revokeObjectURL(url);
            S.toast('Completion Report Exported', 'Downloaded faculty_course_completion_report.csv');
          };

          container.innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div><h4 class="fw-bold mb-1">Weak Topics & Course Completion Reports</h4><p class="text-muted small mb-0">Cohort performance across units, AI weak-topic identification, and downloadable completion reports.</p></div>
          <button class="btn btn-navy btn-sm" id="facExportCsv"><i class="bi bi-download me-1"></i>Export Completion Report</button>
        </div>
        <div class="row g-4 mb-4">
          <div class="col-lg-6"><div class="saas-card p-4 h-100">
            <h6 class="fw-bold mb-3">Unit-wise Class Score (BCA202 Data Structures)</h6>
            <div class="vbar-chart">${[['Unit 1', 84], ['Unit 2', 56], ['Unit 3', 78], ['Unit 4', 69], ['Unit 5', 74]].map(([u, v]) => `<div class="vbar-col"><div class="vbar-stick bg-primary" style="height:${v * 1.4}px"></div><small class="text-muted mt-1">${u}</small></div>`).join('')}</div>
          </div></div>
          <div class="col-lg-6"><div class="saas-card p-4 h-100">
            <h6 class="fw-bold mb-3">AI Weak Topic Identification</h6>
            <div class="vstack gap-2 small">
              <div class="border rounded-3 p-3 bg-warning-subtle"><div class="fw-bold text-dark">BCA202 · Unit 2: Linked Lists Pointer Traversal (45% avg)</div><div class="text-muted">Recommended action: Assign short revision notes & 10 boundary-case MCQs.</div></div>
              <div class="border rounded-3 p-3 bg-light"><div class="fw-bold text-dark">BCA301 · BCNF Decomposition & Functional Dependencies (52% avg)</div><div class="text-muted">Recommended action: Schedule worked dependency trace walkthrough.</div></div>
              <div class="border rounded-3 p-3 bg-light"><div class="fw-bold text-dark">CS202 · Round-Robin Quantum & Gantt Calculation (50% avg)</div><div class="text-muted">Recommended action: Publish CPU scheduler trace practice sheet.</div></div>
            </div>
          </div></div>
        </div>
        <div class="saas-card p-4">
          <h6 class="fw-bold mb-3">Course Completion Summary</h6>
          <div class="row g-3 small">
            ${S.state.courses.map((c) => {
            const totalT = c.units.reduce((sum, u) => sum + u.topics.length, 0);
            return `<div class="col-md-4"><div class="border rounded-3 p-3"><div class="fw-bold text-primary font-monospace">${c.subjectCode}</div><div class="fw-semibold">${S.esc(c.subjectName)}</div><div class="text-muted mt-1">${c.units.length} Units · ${totalT} Topics · ${S.badgeHtml(c.status)}</div></div></div>`;
          }).join('')}
          </div>
        </div>`;

          document.getElementById('facExportCsv').onclick = exportCompletionCsv;
        },

        notifications(container, rerender) {
          const list = S.state.notifications.filter((n) => n.role === 'professor' || n.role === 'all');
          container.innerHTML = `
        <div class="mb-4"><h4 class="fw-bold mb-1">Faculty Notifications</h4></div>
        <div class="saas-card divide-y">${list.map((n) => `<div class="p-3 border-bottom small d-flex justify-content-between"><div><strong>${S.esc(n.title)}</strong><div class="text-muted">${S.esc(n.message)}</div></div><small class="text-muted">${n.time}</small></div>`).join('')}</div>`;
        },

        profile(container) {
          const u = S.state.currentUser;
          container.innerHTML = `
        <div class="mb-4"><h4 class="fw-bold mb-1">My Faculty Profile</h4></div>
        <div class="saas-card p-4 small" style="max-width:600px;">
          <h5 class="fw-bold mb-1">${S.esc(u.name)}</h5>
          <p class="text-muted">${S.esc(u.title)} · ${S.esc(u.department)}</p>
          <div><strong>Staff ID:</strong> ${u.staffOrStudentId}</div>
          <div><strong>Email:</strong> ${u.email}</div>
        </div>`;
        },
      };

      global.ProfessorModule = ProfessorModule;
    })(window);
