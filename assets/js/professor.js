(function (global) {
  const S = global.EduStore;

  const ProfessorModule = {
    activeCourseCode: 'MB25C07',
    activeTopicId: 'top-aor-2',
    activeMaterialTab: 'materials', // 'materials' | 'requests' | 'responses' | 'ai-assistant'
    selectedAttachmentType: 'PDF',
    expandedModules: {},
    dashCourseSearch: '',
    dashCourseSem: 'All',
    dashCourseSortKey: 'code',
    dashCourseSortDir: 'asc',
    dashCourseLimit: 5,
    dashCoursePage: 1,
    dashStuSearch: '',
    dashStuDept: 'All',
    dashStuCourse: 'All',
    dashStuSem: 'All',
    dashStuPerf: 'All',
    dashStuSortKey: 'name',
    dashStuSortDir: 'asc',
    dashStuLimit: 5,
    dashStuPage: 1,
    dashDateRange: '30d', // '7d' | '30d' | '90d' | 'custom'
    dashDateStart: '2026-10-28',
    dashDateEnd: '2026-11-27',
    storageCourseFilter: 'All',
    asmtChartMode: 'score', // 'score' | 'count'
    stackSortMode: 'all', // 'all' | 'attention'
    activityTypeFilter: 'All', // 'All' | 'Materials' | 'Assessments' | 'Student Learning'
    activationCourse: 'All',
    matSearch: '',
    matLimit: 5,
    matScope: 'course', // 'topic' | 'course'
    asmtSearch: '',
    asmtLimit: 5,
    asmtGroupFilter: 'All',
    activationDate: '2026-11-28',
    activationScope: 'Date',
    courseGroups: {
      MB25C07: ['All Enrolled', 'MBA Batch 2025 - Sec A', 'MBA Batch 2025 - Sec B'],
    },
    resolvedRequests: {},
    facChatHistories: {},

    navCategories() {
      return [];
    },

    render(pageId, container, rerender) {
      if (pageId === 'materials-upload') {
        return this.materialsWorkspace(container, rerender);
      }
      if (pageId === 'manage-assessments') {
        return this.assessmentsWorkspace(container, rerender);
      }
      if (pageId === 'course-syllabus') {
        return this.courseSyllabusWorkspace(container, rerender);
      }
      return this.dashboard(container, rerender);
    },

    // =========================================================================
    // CONNECTED ACADEMIC DATA HELPERS (Synced with Student Details & Store)
    // =========================================================================
    myCourses() {
      const profSubjects = S.state.subjects
        .filter((s) => s.allocatedProfessorIds.includes('prof-1'))
        .map((s) => s.code);
      const list = S.state.courses.filter((c) => profSubjects.includes(c.subjectCode));
      return list.length ? list : S.state.courses;
    },

    subjectFor(code) {
      return S.state.subjects.find((s) => s.code === code) || S.state.subjects[0];
    },

    courseMaterials(code) {
      return (S.state.contentItems || []).filter((c) => c.subjectCode === code);
    },

    courseStats(course) {
      const sub = this.subjectFor(course.subjectCode);
      const topics = course.units.flatMap((u) => u.topics);
      const mats = this.courseMaterials(course.subjectCode);
      const coveredTitles = new Set(
        mats
          .filter((m) => m.status !== 'Rejected')
          .map((m) => (m.topic || '').toLowerCase())
      );
      const coveredCount = Math.min(
        topics.length,
        Math.max(
          mats.length ? 1 : 0,
          topics.filter((t) => coveredTitles.has(t.title.toLowerCase())).length +
            (course.status === 'Published' && topics.length > 1 ? Math.min(2, mats.length) : 0)
        )
      );
      const materialPct = topics.length
        ? Math.min(100, Math.round((coveredCount / topics.length) * 100))
        : 0;
      const lastDate = mats[0]?.generatedDate ? `${mats[0].generatedDate} 10:30 AM` : '—';
      const progRows = S.state.studentProgress.filter((p) => p.subjectCode === course.subjectCode);
      const avgCompletion = progRows.length
        ? Math.round(
            progRows.reduce(
              (acc, p) => acc + (p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100,
              0
            ) / progRows.length
          )
        : 0;
      const avgScore = progRows.length
        ? Math.round(progRows.reduce((acc, p) => acc + (p.assessmentScore || 0), 0) / progRows.length)
        : 0;
      const asmtList = S.state.assessments.filter((a) => a.subjectCode === course.subjectCode);

      return {
        sub,
        topics,
        mats,
        coveredCount,
        materialPct,
        lastDate,
        progRows,
        avgCompletion,
        avgScore,
        asmtList,
      };
    },

    storageStats(items) {
      const usedMb = Number((1.2 + (items?.length || 0) * 0.32).toFixed(2));
      const maxMb = 50;
      const pct = Math.min(100, Math.round((usedMb / maxMb) * 100));
      return { usedMb, maxMb, availMb: Number((maxMb - usedMb).toFixed(2)), pct };
    },

    openMaterialsUpload(code, topicId = null) {
      this.activeCourseCode = code;
      this.activeMaterialTab = 'materials';
      const crs = S.state.courses.find((c) => c.subjectCode === code) || this.myCourses()[0];
      if (crs) {
        const firstTopic = crs.units[0]?.topics[0]?.id || null;
        this.activeTopicId = topicId || firstTopic;
        const unit = crs.units.find((u) => u.topics.some((t) => t.id === this.activeTopicId)) || crs.units[0];
        this.expandedModules = unit ? { [unit.id]: true } : {};
      }
      global.EduApp.navigate('materials-upload');
    },

    openManageAssessments(code) {
      this.activeCourseCode = code;
      global.EduApp.navigate('manage-assessments');
    },

    openSyllabusModal(code) {
      this.activeCourseCode = code;
      const crs = S.state.courses.find((c) => c.subjectCode === code) || this.myCourses()[0];
      if (crs && crs.units[0]) {
        this.expandedSyllabusMod = crs.units[0].id;
      }
      global.EduApp.navigate('course-syllabus');
    },

    courseSyllabusWorkspace(container, rerender) {
      const course = S.state.courses.find((c) => c.subjectCode === this.activeCourseCode) || this.myCourses()[0];
      const sub = this.subjectFor(course.subjectCode);
      const totalHrs = course.units.reduce((s, u) => s + (u.allottedHours || u.topics.length * 2), 0);
      const meta = Object.assign({
        shortCode: sub?.shortName || course.subjectCode,
        courseType: 'Theory & Lab',
        courseCategory: sub?.subjectType || 'Core',
        l: 3, t: 0, p: 2,
        credits: sub?.credits || 4,
        qpCode: `QP-${course.subjectCode}`,
        totalHours: Math.max(30, totalHrs),
        examDuration: 3,
        thresholdPct: 60,
        hoursPerWeek: 4,
        ca: 40,
        ese: 60,
        preReq: 'Basic Programming Logic',
        preamble: sub?.syllabus || course.description,
      }, course.syllabusMeta || {});

      let sylSearch = this._sylSearch || '';
      let sylLimit = this._sylLimit || 10;
      const units = course.units.filter((u) => !sylSearch || (u.title + ' ' + u.topics.map((tp) => tp.title).join(' ')).toLowerCase().includes(sylSearch.toLowerCase()));
      const shownUnits = sylLimit === 'All' ? units : units.slice(0, Number(sylLimit));

      container.innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 small">
          <div class="text-muted">
            <strong>Batch:</strong> 2025 &nbsp;·&nbsp;
            <strong>Programme:</strong> ${S.esc(course.programmeCode)} &nbsp;·&nbsp;
            <strong>Course Code:</strong> <span class="font-monospace text-primary fw-bold">${S.esc(course.subjectCode)}</span> &nbsp;·&nbsp;
            <strong>Course Name:</strong> <strong class="text-dark">${S.esc(course.subjectName)}</strong>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-navy btn-sm px-3" id="sylSaveBtn"><i class="bi bi-check2 me-1"></i>Save</button>
            <button class="btn btn-back-gray btn-sm px-3" id="sylCancelBtn">Back</button>
          </div>
        </div>

        <!-- Course Metadata Form (Refer Attachment 1) -->
        <form id="sylMetaForm" class="saas-card p-3 p-md-4 mb-4 small">
          <div class="row g-2.5">
            <div class="col-6 col-md-2"><label class="form-label fw-semibold mb-1">Course Code *</label><input class="form-control form-control-sm font-monospace" value="${S.esc(course.subjectCode)}" readonly></div>
            <div class="col-6 col-md-3"><label class="form-label fw-semibold mb-1">Course Name *</label><input class="form-control form-control-sm" name="subjectName" value="${S.esc(course.subjectName)}" required></div>
            <div class="col-6 col-md-2"><label class="form-label fw-semibold mb-1">Course Short Code</label><input class="form-control form-control-sm" name="shortCode" value="${S.esc(meta.shortCode)}"></div>
            <div class="col-6 col-md-2"><label class="form-label fw-semibold mb-1">Course Type *</label><select class="form-select form-select-sm" name="courseType">${['Theory', 'Practical', 'Theory & Lab'].map((x) => `<option ${meta.courseType === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
            <div class="col-6 col-md-3"><label class="form-label fw-semibold mb-1">Course Category *</label><select class="form-select form-select-sm" name="courseCategory">${['Core', 'Elective', 'Management Core'].map((x) => `<option ${meta.courseCategory === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>

            <div class="col-4 col-md-1"><label class="form-label fw-semibold mb-1">L</label><input type="number" class="form-control form-control-sm" name="l" value="${meta.l}"></div>
            <div class="col-4 col-md-1"><label class="form-label fw-semibold mb-1">T</label><input type="number" class="form-control form-control-sm" name="t" value="${meta.t}"></div>
            <div class="col-4 col-md-1"><label class="form-label fw-semibold mb-1">P *</label><input type="number" class="form-control form-control-sm" name="p" value="${meta.p}"></div>
            <div class="col-4 col-md-1"><label class="form-label fw-semibold mb-1">Credits *</label><input type="number" class="form-control form-control-sm" name="credits" value="${meta.credits}"></div>
            <div class="col-8 col-md-2"><label class="form-label fw-semibold mb-1">QP Code</label><input class="form-control form-control-sm" name="qpCode" value="${S.esc(meta.qpCode)}"></div>
            <div class="col-6 col-md-2"><label class="form-label fw-semibold mb-1">Total Lecture Hours</label><input type="number" class="form-control form-control-sm" name="totalHours" value="${meta.totalHours}"></div>
            <div class="col-6 col-md-1"><label class="form-label fw-semibold mb-1">Exam Hrs *</label><input type="number" class="form-control form-control-sm" name="examDuration" value="${meta.examDuration}"></div>
            <div class="col-4 col-md-1"><label class="form-label fw-semibold mb-1">Threshold %</label><input type="number" class="form-control form-control-sm" name="thresholdPct" value="${meta.thresholdPct}"></div>
            <div class="col-4 col-md-1"><label class="form-label fw-semibold mb-1">Hrs/Wk</label><input type="number" class="form-control form-control-sm" name="hoursPerWeek" value="${meta.hoursPerWeek}"></div>
            <div class="col-4 col-md-1"><label class="form-label fw-semibold mb-1">CA / ESE</label><input class="form-control form-control-sm" name="caEse" value="${meta.ca}/${meta.ese}"></div>

            <div class="col-md-3"><label class="form-label fw-semibold mb-1">Pre-Requisite</label><input class="form-control form-control-sm" name="preReq" value="${S.esc(meta.preReq)}"></div>
            <div class="col-md-6"><label class="form-label fw-semibold mb-1">Preamble</label><input class="form-control form-control-sm" name="preamble" value="${S.esc(meta.preamble)}"></div>
            <div class="col-md-3"><label class="form-label fw-semibold mb-1">Applicable Programme</label><input class="form-control form-control-sm" value="${S.esc(course.sharedAccessProgrammes.join(', '))}" readonly></div>
          </div>
        </form>

        <!-- Syllabus Modules & Nested Topics Table -->
        <div class="saas-card p-3 p-md-4 small">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h6 class="fw-bold mb-0">Syllabus :</h6>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <label class="btn btn-secondary btn-sm mb-0 cursor-pointer fw-semibold">
                <i class="bi bi-file-earmark-word me-1"></i>Click to Upload Syllabus
                <input type="file" accept=".docx" id="sylDocxIn" class="d-none">
              </label>
              <span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2.5 py-1.5" style="font-size:11px;">
                <i class="bi bi-info-circle me-1"></i>NOTE: 1. Only DOCX (.docx) files accepted · 2. Max 100 KB
              </span>
              <button class="btn btn-navy btn-sm fw-semibold" id="sylGoMaterials"><i class="bi bi-cloud-upload me-1"></i>Upload Course Materials</button>
              <button class="btn btn-primary btn-sm fw-semibold" id="sylUploadBtn">Upload Syllabus</button>
            </div>
          </div>

          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <label class="text-muted d-flex align-items-center gap-1.5">
              <select class="form-select form-select-sm w-auto" id="sylLimSel">
                ${['10', '5', 'All'].map((n) => `<option value="${n}" ${String(sylLimit) === n ? 'selected' : ''}>${n}</option>`).join('')}
              </select> Records
            </label>
            <input class="form-control form-control-sm" id="sylSearchIn" placeholder="Search module or topic..." value="${S.esc(sylSearch)}" style="width:220px;">
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr>
                  <th>S.No</th>
                  <th>Module</th>
                  <th>Title</th>
                  <th class="text-center">No. of Topics</th>
                  <th>Allotted Hours</th>
                  <th>Framework</th>
                  <th>Version</th>
                  <th>Scope</th>
                  <th>Focus</th>
                  <th>Knowledge</th>
                  <th>Skill</th>
                  <th>Dimensions</th>
                  <th class="text-end">Expand</th>
                </tr>
              </thead>
              <tbody>
                ${shownUnits.map((u, uIdx) => {
                  const isOpen = this.expandedSyllabusMod === u.id;
                  const hrs = u.allottedHours || u.topics.length * 2;
                  return `
                    <tr class="cursor-pointer syl-mod-row" data-uid="${u.id}">
                      <td>${uIdx + 1}</td>
                      <td class="fw-semibold text-primary">Module ${uIdx + 1}</td>
                      <td class="fw-semibold">${S.esc(u.title)}</td>
                      <td class="text-center"><span class="badge bg-success-subtle text-success">${u.topics.length}</span></td>
                      <td>${hrs}</td>
                      <td>2026</td>
                      <td>2026</td>
                      <td>${S.esc(u.scope || course.programmeCode + ' Core')}</td>
                      <td>${S.esc(u.focus || 'Concepts & Lab')}</td>
                      <td>${S.esc(u.knowledge || 'High')}</td>
                      <td>${S.esc(u.skill || (uIdx % 2 === 0 ? 'High' : 'Medium'))}</td>
                      <td class="text-muted">${S.esc(u.dimensions || 'Critical Thinking, Practical Application')}</td>
                      <td class="text-end">
                        <div class="form-check form-switch d-inline-block mb-0">
                          <input class="form-check-input syl-mod-tog" type="checkbox" data-uid="${u.id}" ${isOpen ? 'checked' : ''}>
                        </div>
                      </td>
                    </tr>
                    ${isOpen ? `
                      <tr>
                        <td colspan="13" class="bg-light p-3">
                          <div class="table-responsive bg-white border rounded-3">
                            <table class="table table-sm align-middle mb-0 small">
                              <thead class="table-light">
                                <tr>
                                  <th style="width:60px;">Topic</th>
                                  <th>Topic Name</th>
                                  <th style="width:155px;">Pedagogy Tools</th>
                                  <th>Pedagogy Activity</th>
                                  <th>Real World Exposure</th>
                                </tr>
                              </thead>
                              <tbody>
                                ${u.topics.map((tp, tIdx) => `
                                  <tr>
                                    <td class="fw-semibold">${tIdx + 1}</td>
                                    <td><input class="form-control form-control-sm syl-tp-title" data-uid="${u.id}" data-tid="${tp.id}" value="${S.esc(tp.title)}"></td>
                                    <td>
                                      <select class="form-select form-select-sm syl-tp-tools" data-uid="${u.id}" data-tid="${tp.id}">
                                        ${['5 selected (Notes, PPT, Quiz, Video, Code)', '3 selected (Notes, Lab, MCQ)', '4 selected (Case Study, PPT, Discussion, Quiz)'].map((opt) => `<option ${(tp.pedagogyTools || '') === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                                      </select>
                                    </td>
                                    <td><input class="form-control form-control-sm syl-tp-act" data-uid="${u.id}" data-tid="${tp.id}" value="${S.esc(tp.pedagogyActivity || `Instructor-led walkthrough & dry-run trace on ${tp.title}`)}"></td>
                                    <td><input class="form-control form-control-sm syl-tp-exp" data-uid="${u.id}" data-tid="${tp.id}" value="${S.esc(tp.realWorldExposure || tp.examples?.[0] || `Industry application of ${tp.title}`)}"></td>
                                  </tr>`).join('')}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>` : ''}`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>`;

      document.getElementById('sylCancelBtn').onclick = () => global.EduApp.navigate('dashboard');
      document.getElementById('sylGoMaterials').onclick = () => this.openMaterialsUpload(course.subjectCode);
      document.getElementById('sylSearchIn').oninput = (e) => { this._sylSearch = e.target.value; rerender(); };
      document.getElementById('sylLimSel').onchange = (e) => { this._sylLimit = e.target.value; rerender(); };
      document.getElementById('sylDocxIn').onchange = (e) => {
        if (e.target.files[0]) S.toast('Syllabus DOCX Staged', `${e.target.files[0].name} ready to upload.`, 'info');
      };
      document.getElementById('sylUploadBtn').onclick = () => S.toast('Syllabus Document Uploaded', `${course.subjectCode}_Syllabus_2026.docx synced to curriculum.`);

      container.querySelectorAll('.syl-mod-tog').forEach((chk) => (chk.onchange = () => {
        this.expandedSyllabusMod = chk.checked ? chk.dataset.uid : null;
        rerender();
      }));

      document.getElementById('sylSaveBtn').onclick = () => {
        const fd = Object.fromEntries(new FormData(document.getElementById('sylMetaForm')).entries());
        const [ca, ese] = (fd.caEse || '40/60').split('/').map((x) => Number(x.trim()) || 0);
        course.subjectName = fd.subjectName.trim() || course.subjectName;
        course.syllabusMeta = {
          shortCode: fd.shortCode,
          courseType: fd.courseType,
          courseCategory: fd.courseCategory,
          l: Number(fd.l), t: Number(fd.t), p: Number(fd.p),
          credits: Number(fd.credits),
          qpCode: fd.qpCode,
          totalHours: Number(fd.totalHours),
          examDuration: Number(fd.examDuration),
          thresholdPct: Number(fd.thresholdPct),
          hoursPerWeek: Number(fd.hoursPerWeek),
          ca, ese,
          preReq: fd.preReq,
          preamble: fd.preamble,
        };
        if (sub) {
          sub.name = course.subjectName;
          sub.shortName = fd.shortCode;
          sub.credits = Number(fd.credits);
          sub.syllabus = fd.preamble;
        }
        container.querySelectorAll('.syl-tp-title').forEach((inp) => {
          const u = course.units.find((x) => x.id === inp.dataset.uid);
          const tp = u?.topics.find((x) => x.id === inp.dataset.tid);
          if (tp && inp.value.trim()) tp.title = inp.value.trim();
        });
        container.querySelectorAll('.syl-tp-tools').forEach((sel) => {
          const u = course.units.find((x) => x.id === sel.dataset.uid);
          const tp = u?.topics.find((x) => x.id === sel.dataset.tid);
          if (tp) tp.pedagogyTools = sel.value;
        });
        container.querySelectorAll('.syl-tp-act').forEach((inp) => {
          const u = course.units.find((x) => x.id === inp.dataset.uid);
          const tp = u?.topics.find((x) => x.id === inp.dataset.tid);
          if (tp) tp.pedagogyActivity = inp.value;
        });
        container.querySelectorAll('.syl-tp-exp').forEach((inp) => {
          const u = course.units.find((x) => x.id === inp.dataset.uid);
          const tp = u?.topics.find((x) => x.id === inp.dataset.tid);
          if (tp) tp.realWorldExposure = inp.value;
        });
        S.pushActivity('Course syllabus updated', `${course.subjectCode} — ${course.subjectName}`, S.state.currentUser.name);
        S.save();
        S.toast('Course Syllabus Saved', `${course.subjectCode} metadata & syllabus updated.`);
      };
    },

    openProfileModal() {
      const u = S.state.currentUser;
      const myCount = this.myCourses().length;
      S.openModal(
        'Faculty Profile',
        `${u.staffOrStudentId} · ${u.department}`,
        `
        <div class="row g-3 small mb-3">
          <div class="col-6"><span class="text-muted">Full Name</span><div class="fw-bold">${S.esc(u.name)}</div></div>
          <div class="col-6"><span class="text-muted">Email</span><div class="fw-semibold">${S.esc(u.email)}</div></div>
          <div class="col-6"><span class="text-muted">Role / Designation</span><div class="fw-semibold">${S.esc(u.title)}</div></div>
          <div class="col-6"><span class="text-muted">Allocated Courses</span><div class="fw-semibold">${myCount} Active Courses</div></div>
        </div>
        <div class="border-top pt-3 small">
          <div class="fw-bold mb-1">Teaching Style Personalization</div>
          <div class="text-muted">${S.esc(S.state.professorPreferences.teachingStyle)} · ${S.esc(S.state.professorPreferences.explanationDepth)}</div>
        </div>`,
        '',
        'modal-md'
      );
    },

    openNotificationsModal(rerender) {
      const list = S.state.notifications.filter((n) => n.role === 'professor' || n.role === 'all');
      S.openModal(
        'Faculty Notifications',
        'Course Governance & Academic Updates',
        list.map((n) => `
          <div class="notif-card-clean ${!n.read ? 'notif-unread' : ''} p-3 mb-2 small">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="badge bg-light text-dark border">${S.esc(n.category || 'Academic')}</span>
              <small class="text-muted">${S.esc(n.time)}</small>
            </div>
            <div class="fw-semibold">${S.esc(n.title)}</div>
            <div class="text-muted mt-0.5">${S.esc(n.message)}</div>
          </div>`).join('') || '<p class="text-muted small mb-0">No notifications.</p>',
        '<button class="btn btn-primary btn-sm" id="profMarkRead">Mark All Read</button>',
        'modal-md'
      );
      const mr = document.getElementById('profMarkRead');
      if (mr) {
        mr.onclick = () => {
          S.state.notifications.forEach((n) => { if (n.role === 'professor' || n.role === 'all') n.read = true; });
          S.save();
          S.closeModal();
          S.toast('Notifications Marked Read', '', 'info');
          rerender();
        };
      }
    },

    openCourseQuestionsModal(courseCode, rerender) {
      const course = S.state.courses.find((c) => c.subjectCode === courseCode) || this.myCourses()[0];
      const drawModal = () => {
        const qs = S.state.questionBank.filter((q) => q.subjectCode === course.subjectCode);
        S.openModal(
          `Question Bank — ${course.subjectCode}: ${course.subjectName}`,
          `${qs.length} questions linked to this course & assessments`,
          `
          <form id="quickAddQForm" class="border rounded-3 p-3 bg-light mb-3 row g-2 small">
            <div class="col-md-3">
              <select class="form-select form-select-sm" name="unit">
                ${course.units.map((u, idx) => `<option value="Unit ${idx + 1}">Unit ${idx + 1}</option>`).join('')}
              </select>
            </div>
            <div class="col-md-3">
              <select class="form-select form-select-sm" name="bloomLevel">
                <option>Remember</option><option>Understand</option><option selected>Apply</option><option>Analyze</option>
              </select>
            </div>
            <div class="col-md-6"><input class="form-control form-control-sm" name="question" placeholder="New question prompt..." required></div>
            <div class="col-md-3"><input class="form-control form-control-sm" name="optA" placeholder="Option A (Correct)" required></div>
            <div class="col-md-3"><input class="form-control form-control-sm" name="optB" placeholder="Option B" required></div>
            <div class="col-md-3"><input class="form-control form-control-sm" name="optC" placeholder="Option C" required></div>
            <div class="col-md-3"><button class="btn btn-navy btn-sm w-100" type="submit">+ Add Question</button></div>
          </form>
          <div class="vstack gap-2 small">
            ${qs.map((q, qi) => `
              <div class="border rounded-3 p-2.5 d-flex justify-content-between align-items-start gap-2">
                <div>
                  <div class="text-primary fw-bold">${S.esc(q.unit)} · ${S.esc(q.type)} · Bloom: ${S.esc(q.bloomLevel)} (${q.marks}m)</div>
                  <div class="fw-semibold">${qi + 1}. ${S.esc(q.question)}</div>
                </div>
                <button class="btn btn-link btn-sm text-danger p-0 del-qb-item" data-id="${q.id}" title="Remove"><i class="bi bi-trash"></i></button>
              </div>`).join('') || '<p class="text-muted mb-0">No questions for this course yet.</p>'}
          </div>`,
          '',
          'modal-lg'
        );
        document.getElementById('quickAddQForm').onsubmit = (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          S.state.questionBank.unshift({
            id: 'q-' + Date.now(),
            subjectCode: course.subjectCode,
            unit: fd.unit,
            type: 'MCQ',
            difficulty: 'Medium',
            bloomLevel: fd.bloomLevel,
            marks: 2,
            question: fd.question,
            options: [fd.optA, fd.optB, fd.optC, 'None of the above'],
            correctOptionIndex: 0,
            explanation: `Added by ${S.state.currentUser.name} for ${course.subjectCode}.`,
          });
          S.save();
          S.toast('Question Added', `${course.subjectCode} Question Bank updated.`);
          drawModal();
          if (rerender) rerender();
        };
        document.querySelectorAll('.del-qb-item').forEach((b) => {
          b.onclick = () => {
            S.state.questionBank = S.state.questionBank.filter((q) => q.id !== b.dataset.id);
            S.save();
            drawModal();
          };
        });
      };
      drawModal();
    },

    // =========================================================================
    // 1. STAFF / FACULTY DASHBOARD (Enterprise AI LMS Faculty Workspace)
    // =========================================================================
    openStudentProfileModal(studentId, focusCourseCode) {
      const stu = S.state.students.find((x) => x.studentId === studentId) || {};
      const myCodes = new Set(this.myCourses().map((c) => c.subjectCode));
      const progList = S.state.studentProgress.filter(
        (p) => p.studentId === studentId && myCodes.has(p.subjectCode) && (!focusCourseCode || focusCourseCode === 'All' || p.subjectCode === focusCourseCode)
      );
      const allStudentProgs = S.state.studentProgress.filter((p) => p.studentId === studentId && myCodes.has(p.subjectCode));
      const rows = progList.length ? progList : allStudentProgs;
      const avgPct = rows.length
        ? Math.round(rows.reduce((s, p) => s + (p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100, 0) / rows.length)
        : 0;
      const avgScore = rows.length
        ? Math.round(rows.reduce((s, p) => s + (p.assessmentScore || 0), 0) / rows.length)
        : 0;
      const firstWeakCode = rows.find((p) => p.weakTopics && p.weakTopics.length)?.subjectCode || rows[0]?.subjectCode || 'MB25C07';

      S.openModal(
        `Student Profile — ${stu.name || rows[0]?.studentName || studentId}`,
        `${studentId} · ${stu.programmeCode || 'MBA'} · Sem ${stu.semester || 2} (Sec ${stu.section || 'A'}) · ${stu.email || ''}`,
        `
        <div class="row g-3 small mb-3">
          <div class="col-4"><div class="border rounded-3 p-2.5 text-center"><span class="text-muted">Avg Completion</span><div class="fs-5 fw-bold text-primary">${avgPct}%</div></div></div>
          <div class="col-4"><div class="border rounded-3 p-2.5 text-center"><span class="text-muted">Avg Score</span><div class="fs-5 fw-bold text-success">${avgScore}%</div></div></div>
          <div class="col-4"><div class="border rounded-3 p-2.5 text-center"><span class="text-muted">Courses Tracked</span><div class="fs-5 fw-bold">${rows.length}</div></div></div>
        </div>
        <h6 class="fw-bold small mb-2">Course-wise Mastery Breakdown</h6>
        <div class="vstack gap-2 small">
          ${rows.map((p) => {
            const pct = Math.min(100, Math.round((p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100));
            return `
              <div class="border rounded-3 p-2.5">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <strong><span class="font-monospace text-primary">${S.esc(p.subjectCode)}</span> — ${S.esc(p.subjectName)}</strong>
                  <span><strong>${pct}%</strong> · Score ${p.assessmentScore}%</span>
                </div>
                <div class="progress mb-1.5" style="height:6px;"><div class="progress-bar ${pct >= 75 ? 'bg-success' : 'bg-primary'}" style="width:${pct}%"></div></div>
                <div class="d-flex flex-wrap justify-content-between text-muted" style="font-size:11.5px;">
                  <span>Last Topic: ${S.esc(p.lastAccessedTopic || '—')}</span>
                  <span class="${p.weakTopics?.length ? 'text-warning fw-semibold' : 'text-success'}">${S.esc(p.weakTopics?.join(', ') || 'On Track')}</span>
                </div>
              </div>`;
          }).join('') || '<p class="text-muted mb-0">No course progress recorded yet.</p>'}
        </div>`,
        `<button class="btn btn-navy btn-sm" id="stuModalMat"><i class="bi bi-cloud-upload me-1"></i>Upload Remediation Material</button>`,
        'modal-lg'
      );
      const sm = document.getElementById('stuModalMat');
      if (sm) sm.onclick = () => { S.closeModal(); this.openMaterialsUpload(firstWeakCode); };
    },

    exportStudentsExcel(rows) {
      const headers = ['Student Name', 'Register No', 'Department', 'Courses', 'Sem - Section', 'Completion (%)', 'Assessment Score (%)', 'Last Activity Topic', 'Performance Level'];
      const csvLines = [
        headers.join(','),
        ...rows.map((r) => [r.studentName, r.studentId, r.department, r.courseDisplay, r.semSec, `${r.pct}%`, `${r.assessmentScore}%`, r.lastTopic, r.perfLabel]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')),
      ];
      const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `faculty_student_performance_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      S.toast('Excel (CSV) Exported', `${rows.length} student record(s) downloaded.`);
    },

    exportStudentsPdf(rows, rangeLabel) {
      const w = window.open('', '_blank', 'width=960,height=720');
      if (!w) {
        S.toast('Pop-up Blocked', 'Allow pop-ups to print or save Student Performance PDF.', 'warning');
        return;
      }
      const htmlRows = rows.map((r) => `
        <tr>
          <td>${S.esc(r.studentName)}</td>
          <td>${S.esc(r.studentId)}</td>
          <td>${S.esc(r.department)}</td>
          <td>${S.esc(r.courseDisplay)}</td>
          <td>${S.esc(r.semSec)}</td>
          <td>${r.pct}%</td>
          <td>${r.assessmentScore}%</td>
          <td>${S.esc(r.perfLabel)}</td>
        </tr>`).join('');
      w.document.write(`<!DOCTYPE html><html><head><title>Student Performance Report</title>
        <style>body{font-family:Inter,Arial,sans-serif;padding:24px;color:#0f172a;}h2{margin:0 0 4px;}p{color:#475569;font-size:13px;margin:0 0 16px;}table{width:100%;border-collapse:collapse;font-size:12px;}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;}th{background:#f1f5f9;}</style>
        </head><body>
        <h2>EduNova AI — Faculty Student Performance Report</h2>
        <p>Faculty: ${S.esc(S.state.currentUser.name)} · Date Range: ${S.esc(rangeLabel)} · Records: ${rows.length}</p>
        <table><thead><tr><th>Student Name</th><th>Register No</th><th>Department</th><th>Course(s)</th><th>Sem - Sec</th><th>Completion</th><th>Score</th><th>Performance</th></tr></thead>
        <tbody>${htmlRows}</tbody></table>
        <script>window.onload = function(){ window.print(); };</script></body></html>`);
      w.document.close();
      S.toast('PDF Print View Opened', 'Use Save as PDF in the print dialog.');
    },

    dashboard(container, rerender) {
      const u = S.state.currentUser;
      const courses = this.myCourses();
      const courseCards = courses.map((c) => ({ course: c, stats: this.courseStats(c) }));
      const totalTopics = courseCards.reduce((s, x) => s + x.stats.topics.length, 0);
      const topicsWithMat = courseCards.reduce((s, x) => s + x.stats.coveredCount, 0);
      const myCodes = new Set(courses.map((c) => c.subjectCode));
      const allProgress = S.state.studentProgress.filter((p) => myCodes.has(p.subjectCode));

      // Unique enrolled students tracked across faculty courses
      const uniqueStudentIds = Array.from(new Set(allProgress.map((p) => p.studentId)));
      const uniqueStudents = uniqueStudentIds.length || S.state.students.length;
      const avgCompletedPct = allProgress.length
        ? (allProgress.reduce((s, p) => s + (p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100, 0) / allProgress.length).toFixed(1)
        : '0.0';

      const rangeLabels = { '7d': 'Last 7 Days', '30d': 'Last 30 Days', '90d': 'Last 90 Days', custom: `${this.dashDateStart} to ${this.dashDateEnd}` };
      const rangeScale = this.dashDateRange === '7d' ? 1 : this.dashDateRange === '30d' ? 2.4 : this.dashDateRange === '90d' ? 5.2 : 1.8;

      const allItems = (S.state.contentItems || []).filter((c) => myCodes.has(c.subjectCode));
      const storageItems = this.storageCourseFilter === 'All' ? allItems : allItems.filter((c) => c.subjectCode === this.storageCourseFilter);
      const countByType = {
        notes: storageItems.filter((c) => /notes|summary|case|exercise/i.test(c.contentType)).length,
        video: storageItems.filter((c) => /video|audio/i.test(c.contentType)).length,
        ppt: storageItems.filter((c) => /powerpoint|ppt|pdf|flashcard|mind/i.test(c.contentType)).length,
        url: S.state.referenceBooks.filter((b) => (this.storageCourseFilter === 'All' ? myCodes.has(b.subjectCode) : b.subjectCode === this.storageCourseFilter)).length,
      };
      const storage = this.storageStats(storageItems);

      // Over All Course Updation Filtering & Sorting
      const courseSems = Array.from(new Set(courses.map((c) => c.semester))).sort((a, b) => a - b);
      let filteredCourses = courseCards.filter(({ course }) => {
        if (this.dashCourseSem !== 'All' && String(course.semester) !== String(this.dashCourseSem)) return false;
        if (this.dashCourseSearch) {
          const hay = `${course.subjectName} ${course.subjectCode} ${course.programmeCode}`.toLowerCase();
          if (!hay.includes(this.dashCourseSearch.toLowerCase())) return false;
        }
        return true;
      });
      const cDir = this.dashCourseSortDir === 'asc' ? 1 : -1;
      filteredCourses.sort((a, b) => {
        const k = this.dashCourseSortKey;
        if (k === 'name') return a.course.subjectName.localeCompare(b.course.subjectName) * cDir;
        if (k === 'sem') return (a.course.semester - b.course.semester) * cDir;
        if (k === 'matPct') return (a.stats.materialPct - b.stats.materialPct) * cDir;
        if (k === 'lastDate') return String(a.stats.lastDate).localeCompare(String(b.stats.lastDate)) * cDir;
        return a.course.subjectCode.localeCompare(b.course.subjectCode) * cDir;
      });
      const cLimit = this.dashCourseLimit === 'All' ? Math.max(1, filteredCourses.length) : Number(this.dashCourseLimit);
      const cPages = Math.max(1, Math.ceil(filteredCourses.length / cLimit));
      this.dashCoursePage = Math.min(this.dashCoursePage, cPages);
      const pagedCourses = filteredCourses.slice((this.dashCoursePage - 1) * cLimit, this.dashCoursePage * cLimit);

      // DEDUPLICATED Student Performance Rows (Fix: Arun Kumar appears ONCE across courses unless filtered to 1 course)
      const studentMap = new Map();
      const progressPool = this.dashStuCourse === 'All'
        ? allProgress
        : allProgress.filter((p) => p.subjectCode === this.dashStuCourse);
      progressPool.forEach((p) => {
        if (!studentMap.has(p.studentId)) studentMap.set(p.studentId, []);
        studentMap.get(p.studentId).push(p);
      });

      const studentRows = Array.from(studentMap.entries()).map(([stuId, recs]) => {
        const stu = S.state.students.find((x) => x.studentId === stuId) || {};
        const primaryCrs = courses.find((c) => c.subjectCode === recs[0].subjectCode) || {};
        const totalDone = recs.reduce((s, r) => s + r.completedTopicIds.length, 0);
        const totalAll = recs.reduce((s, r) => s + Math.max(1, r.totalTopics), 0);
        const pct = Math.min(100, Math.round((totalDone / Math.max(1, totalAll)) * 100));
        const avgScore = Math.round(recs.reduce((s, r) => s + (r.assessmentScore || 0), 0) / recs.length);
        const weakAll = Array.from(new Set(recs.flatMap((r) => r.weakTopics || [])));
        const needsHelp = pct < 60 || avgScore < 75 || weakAll.length > 0;
        const courseDisplay = recs.length === 1
          ? `${recs[0].subjectName} (${recs[0].subjectCode})`
          : `${recs.length} Courses (${recs.map((r) => r.subjectCode).join(', ')})`;
        return {
          studentId: stuId,
          studentName: recs[0].studentName,
          department: stu.departmentName || 'Management Studies',
          courseDisplay,
          courseCount: recs.length,
          focusCode: recs[0].subjectCode,
          semSec: `Sem ${stu.semester || primaryCrs.semester || 2} - ${stu.section || 'A'}`,
          pct,
          assessmentScore: avgScore,
          lastTopic: recs.find((r) => r.subjectCode === 'MB25C07')?.lastAccessedTopic || recs[0].lastAccessedTopic || '—',
          weakTopics: weakAll,
          perfLabel: needsHelp ? 'Needs Improvement' : 'On Track',
        };
      });

      const depts = Array.from(new Set(studentRows.map((r) => r.department)));
      const sems = Array.from(new Set(studentRows.map((r) => r.semSec)));
      let filteredStudents = studentRows.filter((r) => {
        if (this.dashStuDept !== 'All' && r.department !== this.dashStuDept) return false;
        if (this.dashStuSem !== 'All' && r.semSec !== this.dashStuSem) return false;
        if (this.dashStuPerf !== 'All' && r.perfLabel !== this.dashStuPerf) return false;
        if (this.dashStuSearch) {
          const hay = `${r.studentName} ${r.studentId} ${r.courseDisplay} ${r.lastTopic}`.toLowerCase();
          if (!hay.includes(this.dashStuSearch.toLowerCase())) return false;
        }
        return true;
      });
      const sDir = this.dashStuSortDir === 'asc' ? 1 : -1;
      filteredStudents.sort((a, b) => {
        const k = this.dashStuSortKey;
        if (k === 'id') return a.studentId.localeCompare(b.studentId) * sDir;
        if (k === 'pct') return (a.pct - b.pct) * sDir;
        if (k === 'score') return (a.assessmentScore - b.assessmentScore) * sDir;
        if (k === 'perf') return a.perfLabel.localeCompare(b.perfLabel) * sDir;
        return a.studentName.localeCompare(b.studentName) * sDir;
      });
      const sLimit = this.dashStuLimit === 'All' ? Math.max(1, filteredStudents.length) : Number(this.dashStuLimit);
      const sPages = Math.max(1, Math.ceil(filteredStudents.length / sLimit));
      this.dashStuPage = Math.min(this.dashStuPage, sPages);
      const pagedStudents = filteredStudents.slice((this.dashStuPage - 1) * sLimit, this.dashStuPage * sLimit);

      // Recent Activities Combined Stream
      const rawActivities = [
        ...allItems.slice(0, 4).map((m) => ({
          cat: 'Materials',
          title: `Uploaded "${m.title}"`,
          meta: `${m.subjectCode} · ${m.contentType} (${m.status})`,
          time: m.generatedDate,
          icon: 'bi-cloud-arrow-up text-primary',
          actionCode: m.subjectCode,
        })),
        ...S.state.assessments.filter((a) => myCodes.has(a.subjectCode)).slice(0, 3).map((a) => ({
          cat: 'Assessments',
          title: `Assessment "${a.title}"`,
          meta: `${a.subjectCode} · ${a.status} · Due ${a.dueDate}`,
          time: a.attemptedAt || a.startDate || 'Recent',
          icon: 'bi-clipboard2-check text-success',
          actionCode: a.subjectCode,
        })),
        ...allProgress.slice(0, 3).map((p) => ({
          cat: 'Student Learning',
          title: `${p.studentName} completed "${p.lastAccessedTopic}"`,
          meta: `${p.subjectCode} · Progress ${Math.min(100, Math.round((p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100))}%`,
          time: 'Today',
          icon: 'bi-mortarboard text-info',
          actionSid: p.studentId,
          actionCode: p.subjectCode,
        })),
      ];
      const filteredActivities = rawActivities.filter((act) => this.activityTypeFilter === 'All' || act.cat === this.activityTypeFilter);

      // Hourly Self-Learning Curve Data (6:00am to 12:00am)
      const dateSeed = String(this.activationDate || '2026-11-28').split('-').reduce((a, b) => a + Number(b || 0), 0);
      const crsScale = this.activationCourse === 'All' ? 1 : 0.45;
      const hourlyPoints = [
        { label: '6:00am', x: 30, count: Math.round((0 + (dateSeed % 2)) * crsScale) },
        { label: '8:00am', x: 105, count: Math.round((2 + (dateSeed % 3)) * crsScale) },
        { label: '10:00am', x: 180, count: Math.round((8 + (dateSeed % 4)) * crsScale) },
        { label: '12:00pm', x: 255, count: Math.max(6, Math.round((42 + (dateSeed % 9)) * crsScale)) },
        { label: '2:00pm', x: 330, count: Math.round((10 + (dateSeed % 5)) * crsScale) },
        { label: '4:00pm', x: 405, count: Math.round((5 + (dateSeed % 4)) * crsScale) },
        { label: '6:00pm', x: 480, count: Math.round((7 + (dateSeed % 5)) * crsScale) },
        { label: '8:00pm', x: 555, count: Math.round((12 + (dateSeed % 6)) * crsScale) },
        { label: '10:00pm', x: 630, count: Math.round((4 + (dateSeed % 3)) * crsScale) },
        { label: '12:00am', x: 705, count: 0 },
      ];
      const maxHourCount = Math.max(10, ...hourlyPoints.map((pt) => pt.count));
      hourlyPoints.forEach((pt) => {
        pt.y = Math.round(145 - (pt.count / maxHourCount) * 120);
      });
      const buildSmoothCurve = (pts) => {
        if (!pts.length) return '';
        let d = `M ${pts[0].x} ${pts[0].y}`;
        for (let i = 0; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) / 2;
          d += ` C ${xc} ${pts[i].y}, ${xc} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
        }
        return d;
      };
      const hourCurvePath = buildSmoothCurve(hourlyPoints);
      const hourAreaPath = `${hourCurvePath} L ${hourlyPoints[hourlyPoints.length - 1].x} 145 L ${hourlyPoints[0].x} 145 Z`;

      const sortedStackCards = this.stackSortMode === 'attention'
        ? [...courseCards].sort((a, b) => a.stats.avgCompletion - b.stats.avgCompletion)
        : courseCards;
      const cSortIcon = (k) => (this.dashCourseSortKey === k ? (this.dashCourseSortDir === 'asc' ? ' ↑' : ' ↓') : '');
      const sSortIcon = (k) => (this.dashStuSortKey === k ? (this.dashStuSortDir === 'asc' ? ' ↑' : ' ↓') : '');

      container.innerHTML = `
        <!-- Greeting & Format Strip (Date Range & KPI Cards Removed) -->
        <div class="welcome-strip p-3 p-md-4 mb-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <h4 class="fw-bold mb-1">Welcome, ${S.esc(u.name)}</h4>
              <p class="text-muted small mb-0">Upload syllabus materials, track student engagement hours, and manage assessments across connected courses.</p>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2.5 py-2"><i class="bi bi-file-earmark-text me-1"></i>DOCS ${String(countByType.notes).padStart(2, '0')}</span>
              <span class="badge bg-success-subtle text-success border border-success-subtle px-2.5 py-2"><i class="bi bi-camera-video me-1"></i>Video ${String(countByType.video).padStart(2, '0')}</span>
              <span class="badge bg-info-subtle text-info border border-info-subtle px-2.5 py-2"><i class="bi bi-easel me-1"></i>PPT/PDF ${String(countByType.ppt).padStart(2, '0')}</span>
              <span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2.5 py-2"><i class="bi bi-link-45deg me-1"></i>Refs/URL ${String(countByType.url).padStart(2, '0')}</span>
            </div>
          </div>
        </div>

        <!-- Over All Course Updation Table -->
        <div class="saas-card p-3 p-md-4 mb-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h6 class="fw-bold mb-0">Over All Course Updation</h6>
              <small class="text-muted">Connected to Student enrolled courses, curriculum topics, and assessments</small>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <select class="form-select form-select-sm w-auto" id="dcSemSel">
                <option value="All">All Semesters</option>
                ${courseSems.map((s) => `<option value="${s}" ${String(this.dashCourseSem) === String(s) ? 'selected' : ''}>Semester ${s}</option>`).join('')}
              </select>
              <label class="small text-muted d-flex align-items-center gap-1.5">Show
                <select class="form-select form-select-sm w-auto" id="dcLimit">
                  ${['5', '10', 'All'].map((n) => `<option value="${n}" ${String(this.dashCourseLimit) === n ? 'selected' : ''}>${n}</option>`).join('')}
                </select>
              </label>
              <input class="form-control form-control-sm" id="dcSearch" placeholder="Search courses..." value="${S.esc(this.dashCourseSearch)}" style="width:190px;">
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr>
                  <th class="cursor-pointer dc-sort" data-k="name">Course${cSortIcon('name')}</th>
                  <th class="cursor-pointer dc-sort" data-k="code">Course code${cSortIcon('code')}</th>
                  <th>Batch</th>
                  <th class="cursor-pointer dc-sort" data-k="sem">Sem - Section${cSortIcon('sem')}</th>
                  <th class="cursor-pointer dc-sort" data-k="matPct">Course material uploaded${cSortIcon('matPct')}</th>
                  <th class="cursor-pointer dc-sort" data-k="lastDate">Last uploaded date and time${cSortIcon('lastDate')}</th>
                  <th class="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                ${pagedCourses.map(({ course, stats }) => `
                  <tr>
                    <td class="fw-semibold">${S.esc(course.subjectName)}</td>
                    <td class="font-monospace fw-bold text-primary">${S.esc(course.subjectCode)}</td>
                    <td>2025</td>
                    <td><span class="badge bg-light text-dark border">${course.semester} - ${course.programmeCode}</span></td>
                    <td style="min-width:155px;">
                      <div class="d-flex flex-wrap align-items-center gap-2">
                        <div class="progress flex-grow-1" style="height:6px;">
                          <div class="progress-bar ${stats.materialPct >= 75 ? 'bg-success' : 'bg-primary'}" style="width:${stats.materialPct}%"></div>
                        </div>
                        <span class="fw-semibold" style="font-size:12px;">${stats.materialPct}%</span>
                      </div>
                    </td>
                    <td class="text-muted text-nowrap" style="font-size:12px;">${S.esc(stats.lastDate)}</td>
                    <td class="text-center">
                      <div class="staff-action-line">
                        <button class="staff-action-filled staff-act-navy act-syllabus" data-code="${course.subjectCode}"><i class="bi bi-journal-text"></i>Course Syllabus</button>
                        <button class="staff-action-filled staff-act-crimson act-materials" data-code="${course.subjectCode}"><i class="bi bi-cloud-arrow-up"></i>Materials Upload</button>
                        <button class="staff-action-filled staff-act-indigo act-assessments" data-code="${course.subjectCode}"><i class="bi bi-clipboard2-check"></i>Manage Assessments</button>
                      </div>
                    </td>
                  </tr>`).join('') || '<tr><td colspan="7" class="text-center text-muted py-4">No courses match your search.</td></tr>'}
              </tbody>
            </table>
          </div>

          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 border-top mt-2 small text-muted">
            <span>Showing ${filteredCourses.length ? (this.dashCoursePage - 1) * cLimit + 1 : 0} to ${Math.min(filteredCourses.length, this.dashCoursePage * cLimit)} of ${filteredCourses.length} entries</span>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-secondary dc-pg" data-p="${this.dashCoursePage - 1}" ${this.dashCoursePage <= 1 ? 'disabled' : ''}>‹</button>
              <button class="btn btn-primary disabled">${this.dashCoursePage}</button>
              <button class="btn btn-secondary dc-pg" data-p="${this.dashCoursePage + 1}" ${this.dashCoursePage >= cPages ? 'disabled' : ''}>›</button>
            </div>
          </div>
        </div>

        <!-- Analytics Grid Row: Assessment Completion & Most Active Self-Learning Hours -->
        <div class="row g-4 mb-4">
          <div class="col-lg-4">
            <div class="saas-card p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                  <h6 class="fw-bold mb-0">Assessment Completion</h6>
                  <div class="btn-group btn-group-sm">
                    <button class="btn ${this.asmtChartMode === 'score' ? 'btn-primary' : 'btn-secondary'} ac-mode-btn" data-m="score" style="font-size:11px;">Score</button>
                    <button class="btn ${this.asmtChartMode === 'count' ? 'btn-primary' : 'btn-secondary'} ac-mode-btn" data-m="count" style="font-size:11px;">Count</button>
                  </div>
                </div>
                <p class="text-muted small mb-2">Click any bar to view student register numbers &amp; marks</p>
              </div>
              <div class="vbar-chart">
                ${courseCards.map(({ course, stats }) => {
                  const val = this.asmtChartMode === 'count' ? stats.asmtList.length : (stats.avgScore || 75);
                  const hPx = this.asmtChartMode === 'count' ? Math.max(24, val * 42) : Math.round(val * 1.15);
                  const lbl = this.asmtChartMode === 'count' ? `${val}` : `${val}%`;
                  return `
                    <div class="vbar-col chart-drill-item drill-asmt-bar" data-code="${course.subjectCode}" title="Click to view ${course.subjectCode} student marks">
                      <small class="fw-semibold text-primary mb-1" style="font-size:10.5px;">${lbl}</small>
                      <div class="vbar-stick bg-primary" style="height:${hPx}px;width:24px;"></div>
                      <small class="text-muted mt-1" style="font-size:10.5px;">${S.esc(course.subjectCode)}</small>
                    </div>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="col-lg-8">
            <div class="saas-card p-4 h-100 act-hours-card">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h6 class="fw-bold mb-0">Most Active Self-Learning Hours</h6>
                  <small class="text-muted">Hover chart curve for hourly active student count · Click node for roster</small>
                </div>
                <div class="d-flex flex-wrap align-items-center gap-2">
                  <select class="form-select form-select-sm w-auto" id="actCourseSel">
                    <option value="All">All Courses</option>
                    ${courses.map((c) => `<option value="${c.subjectCode}" ${this.activationCourse === c.subjectCode ? 'selected' : ''}>${c.subjectCode}</option>`).join('')}
                  </select>
                  <select class="form-select form-select-sm w-auto" id="actScopeSel">
                    <option value="Date" ${this.activationScope === 'Date' ? 'selected' : ''}>Date</option>
                    <option value="Week" ${this.activationScope === 'Week' ? 'selected' : ''}>Week</option>
                  </select>
                  <input type="date" class="form-control form-control-sm" id="actDateIn" value="${S.esc(this.activationDate)}" style="width:142px;">
                  <button type="button" class="btn btn-primary btn-sm" id="actDateFilterBtn" title="Apply Date Filter"><i class="bi bi-funnel-fill"></i></button>
                </div>
              </div>
              <div class="act-hours-wrap" id="actHoursWrap">
                <div class="act-hour-tooltip d-none" id="actHourTooltip"></div>
                <svg viewBox="0 0 740 175" class="w-100" style="height:185px;" aria-label="Most Active Self-Learning Hours">
                  <defs>
                    <linearGradient id="actCrimsonGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stop-color="#c8102e" stop-opacity="0.34"/>
                      <stop offset="100%" stop-color="#c8102e" stop-opacity="0.02"/>
                    </linearGradient>
                  </defs>
                  <line x1="20" y1="145" x2="720" y2="145" stroke="#e2e8f0" stroke-width="1"/>
                  <line x1="20" y1="95" x2="720" y2="95" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="3 3"/>
                  <line x1="20" y1="45" x2="720" y2="45" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="3 3"/>
                  <path d="${hourAreaPath}" fill="url(#actCrimsonGrad)" />
                  <path d="${hourCurvePath}" fill="none" stroke="#c8102e" stroke-width="2.6" stroke-linecap="round" />
                  ${hourlyPoints.map((pt) => `
                    <g class="act-hour-hit" data-hour="${pt.label}" data-cnt="${pt.count}" data-x="${pt.x}" data-y="${pt.y}">
                      <rect x="${pt.x - 28}" y="10" width="56" height="145" fill="transparent"></rect>
                      <circle cx="${pt.x}" cy="${pt.y}" r="${pt.count > 0 ? 4.5 : 3}" fill="${pt.count > 0 ? '#c8102e' : '#cbd5e1'}" stroke="#ffffff" stroke-width="1.8"></circle>
                      <text x="${pt.x}" y="164" text-anchor="middle" font-size="10.5" fill="#64748b">${pt.label}</text>
                    </g>`).join('')}
                </svg>
              </div>
            </div>
          </div>
        </div>

        <!-- Student Performance Table -->
        <div class="saas-card p-3 p-md-4 mb-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h6 class="fw-bold mb-0">Student Performance</h6>
              <small class="text-muted">Unique enrolled students synced with course completion &amp; assessment scores (${filteredStudents.length} students)</small>
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <button class="btn btn-success btn-sm fw-semibold" id="dsExportExcel"><i class="bi bi-file-earmark-excel me-1"></i>Export Excel</button>
              <button class="btn btn-danger btn-sm fw-semibold" id="dsExportPdf"><i class="bi bi-file-earmark-pdf me-1"></i>Export PDF</button>
            </div>
          </div>

          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div class="d-flex flex-wrap align-items-center gap-2">
              <select class="form-select form-select-sm w-auto" id="dsDept">
                <option value="All">All Departments</option>
                ${depts.map((d) => `<option ${this.dashStuDept === d ? 'selected' : ''}>${S.esc(d)}</option>`).join('')}
              </select>
              <select class="form-select form-select-sm w-auto mw-100" id="dsCourse">
                <option value="All">All Courses</option>
                ${courses.map((c) => `<option value="${c.subjectCode}" ${this.dashStuCourse === c.subjectCode ? 'selected' : ''}>${c.subjectCode} — ${S.esc(c.subjectName)}</option>`).join('')}
              </select>
              <select class="form-select form-select-sm w-auto" id="dsSem">
                <option value="All">All Sem - Section</option>
                ${sems.map((s) => `<option ${this.dashStuSem === s ? 'selected' : ''}>${S.esc(s)}</option>`).join('')}
              </select>
              <select class="form-select form-select-sm w-auto" id="dsPerfSel">
                <option value="All">All Performance</option>
                <option value="On Track" ${this.dashStuPerf === 'On Track' ? 'selected' : ''}>On Track</option>
                <option value="Needs Improvement" ${this.dashStuPerf === 'Needs Improvement' ? 'selected' : ''}>Needs Improvement</option>
              </select>
            </div>
            <div class="d-flex align-items-center gap-2">
              <label class="small text-muted d-flex align-items-center gap-1.5">Show
                <select class="form-select form-select-sm w-auto" id="dsLimit">
                  ${['5', '10', 'All'].map((n) => `<option value="${n}" ${String(this.dashStuLimit) === n ? 'selected' : ''}>${n}</option>`).join('')}
                </select>
              </label>
              <input class="form-control form-control-sm" id="dsSearch" placeholder="Search students..." value="${S.esc(this.dashStuSearch)}" style="width:190px;">
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr>
                  <th class="cursor-pointer ds-sort" data-k="name">Student Name${sSortIcon('name')}</th>
                  <th class="cursor-pointer ds-sort" data-k="id">Register No${sSortIcon('id')}</th>
                  <th>Department</th>
                  <th>Enrolled Course(s)</th>
                  <th>Sem - Section</th>
                  <th class="cursor-pointer ds-sort" data-k="pct">Completion (%)${sSortIcon('pct')}</th>
                  <th class="cursor-pointer ds-sort" data-k="score">Avg Score${sSortIcon('score')}</th>
                  <th>Last Activity Topic</th>
                  <th class="cursor-pointer ds-sort" data-k="perf">Performance${sSortIcon('perf')}</th>
                </tr>
              </thead>
              <tbody>
                ${pagedStudents.map((r) => `
                  <tr class="cursor-pointer stu-row-detail" data-sid="${r.studentId}" data-code="${this.dashStuCourse === 'All' ? 'All' : r.focusCode}">
                    <td class="fw-semibold text-navy">${S.esc(r.studentName)}</td>
                    <td class="font-monospace fw-bold text-primary">${S.esc(r.studentId)}</td>
                    <td>${S.esc(r.department)}</td>
                    <td>${S.esc(r.courseDisplay)}</td>
                    <td>${S.esc(r.semSec)}</td>
                    <td style="min-width:130px;">
                      <div class="d-flex flex-wrap align-items-center gap-2">
                        <div class="progress flex-grow-1" style="height:6px;"><div class="progress-bar ${r.pct >= 75 ? 'bg-success' : 'bg-primary'}" style="width:${r.pct}%"></div></div>
                        <span class="fw-semibold">${r.pct}%</span>
                      </div>
                    </td>
                    <td class="fw-bold">${r.assessmentScore}%</td>
                    <td class="text-muted">${S.esc(r.lastTopic)}</td>
                    <td><span class="status-pill ${r.perfLabel === 'On Track' ? 'status-success' : 'status-warning'}">${r.perfLabel}</span></td>
                  </tr>`).join('') || '<tr><td colspan="9" class="text-center text-muted py-4">No student records match your filters.</td></tr>'}
              </tbody>
            </table>
          </div>

          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 border-top mt-2 small text-muted">
            <span>Showing ${filteredStudents.length ? (this.dashStuPage - 1) * sLimit + 1 : 0} to ${Math.min(filteredStudents.length, this.dashStuPage * sLimit)} of ${filteredStudents.length} entries</span>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-secondary ds-pg" data-p="${this.dashStuPage - 1}" ${this.dashStuPage <= 1 ? 'disabled' : ''}>‹</button>
              <button class="btn btn-primary disabled">${this.dashStuPage}</button>
              <button class="btn btn-secondary ds-pg" data-p="${this.dashStuPage + 1}" ${this.dashStuPage >= sPages ? 'disabled' : ''}>›</button>
            </div>
          </div>
        </div>

        <!-- Recent Activities Section (Moved Last, Crimson Family Filled Tabs & Action Buttons) -->
        <div class="saas-card p-3 p-md-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h6 class="fw-bold mb-0"><i class="bi bi-clock-history text-primary me-1"></i>Recent Activities</h6>
              <small class="text-muted">Material uploads, assessment activity, and student learning milestones</small>
            </div>
            <div class="d-flex flex-wrap gap-1.5">
              ${['All', 'Materials', 'Assessments', 'Student Learning'].map((cat) => `
                <button class="btn btn-sm ${this.activityTypeFilter === cat ? 'btn-primary fw-semibold' : 'btn-secondary'} act-flt-btn" data-cat="${cat}">${cat}</button>
              `).join('')}
            </div>
          </div>
          <div class="row g-2.5 small">
            ${filteredActivities.slice(0, 6).map((a) => `
              <div class="col-md-6">
                <div class="border rounded-3 p-2.5 d-flex justify-content-between align-items-center gap-2 h-100">
                  <div class="d-flex align-items-center gap-2.5 min-w-0">
                    <div class="rounded-circle bg-primary-subtle border d-flex align-items-center justify-content-center shrink-0" style="width:34px;height:34px;"><i class="bi ${a.icon}"></i></div>
                    <div class="min-w-0">
                      <div class="fw-semibold text-truncate">${S.esc(a.title)}</div>
                      <div class="text-muted text-truncate" style="font-size:11.5px;">${S.esc(a.meta)}</div>
                    </div>
                  </div>
                  <div class="text-end shrink-0 d-flex flex-column align-items-end gap-1">
                    <span class="text-muted" style="font-size:11px;">${S.esc(a.time)}</span>
                    ${a.actionSid
                      ? `<button class="btn btn-primary btn-sm py-0.5 px-2.5 fw-semibold ra-open-stu" data-sid="${a.actionSid}" data-code="${a.actionCode}" style="font-size:11px;">View Student</button>`
                      : `<button class="btn btn-primary btn-sm py-0.5 px-2.5 fw-semibold ${a.cat === 'Assessments' ? 'act-assessments' : 'act-materials'}" data-code="${a.actionCode}" style="font-size:11px;">Open</button>`}
                  </div>
                </div>
              </div>`).join('') || '<div class="col-12 text-muted">No activities in this category.</div>'}
          </div>
        </div>`;

      // Course Table Filter & Sort
      document.getElementById('dcSearch').oninput = (e) => { this.dashCourseSearch = e.target.value; this.dashCoursePage = 1; rerender(); };
      document.getElementById('dcSemSel').onchange = (e) => { this.dashCourseSem = e.target.value; this.dashCoursePage = 1; rerender(); };
      document.getElementById('dcLimit').onchange = (e) => { this.dashCourseLimit = e.target.value; this.dashCoursePage = 1; rerender(); };
      container.querySelectorAll('.dc-sort').forEach((th) => (th.onclick = () => {
        const k = th.dataset.k;
        this.dashCourseSortDir = this.dashCourseSortKey === k && this.dashCourseSortDir === 'asc' ? 'desc' : 'asc';
        this.dashCourseSortKey = k;
        rerender();
      }));
      container.querySelectorAll('.dc-pg').forEach((b) => (b.onclick = () => { this.dashCoursePage = Number(b.dataset.p); rerender(); }));

      container.querySelectorAll('.act-syllabus').forEach((b) => (b.onclick = () => this.openSyllabusModal(b.dataset.code)));
      container.querySelectorAll('.act-materials').forEach((b) => (b.onclick = () => this.openMaterialsUpload(b.dataset.code)));
      container.querySelectorAll('.act-assessments').forEach((b) => (b.onclick = () => this.openManageAssessments(b.dataset.code)));

      // Interactive Chart Filter Bindings
      container.querySelectorAll('.ac-mode-btn').forEach((b) => (b.onclick = () => { this.asmtChartMode = b.dataset.m; rerender(); }));

      // Assessment Completion Bar Click -> Show Student Register No, Assessment Name & Marks
      container.querySelectorAll('.drill-asmt-bar').forEach((el) => (el.onclick = () => {
        const code = el.dataset.code;
        const crs = courses.find((c) => c.subjectCode === code);
        const asmt = S.state.assessments.filter((a) => a.subjectCode === code);
        const mainAsmt = asmt[0] || { title: `${code} Core Assessment`, totalMarks: 20 };
        const progs = allProgress.filter((p) => p.subjectCode === code);
        const avgPct = progs.length ? Math.round(progs.reduce((s, p) => s + (p.assessmentScore || 0), 0) / progs.length) : 0;
        const rowsHtml = progs.map((p, idx) => {
          const targetAsmt = asmt[idx % Math.max(1, asmt.length)] || mainAsmt;
          const maxMarks = targetAsmt.totalMarks || 20;
          const obtained = Math.round(((p.assessmentScore || 0) / 100) * maxMarks);
          return `
            <tr>
              <td class="font-monospace fw-bold text-primary">${S.esc(p.studentId)}</td>
              <td class="fw-semibold">${S.esc(p.studentName)}</td>
              <td>${S.esc(targetAsmt.title)}</td>
              <td class="text-end fw-bold">${obtained} / ${maxMarks} <span class="text-muted fw-normal">(${p.assessmentScore}%)</span></td>
            </tr>`;
        }).join('');
        S.openModal(
          `Assessment Student Marks — ${code}`,
          `${crs?.subjectName || ''} · Average Score: ${avgPct}%`,
          `
          <div class="d-flex flex-wrap gap-2 mb-3 small">
            <span class="badge bg-primary text-white">${asmt.length} Assessment(s)</span>
            <span class="badge bg-dark text-white">${progs.length} Student Record(s)</span>
          </div>
          <div class="table-responsive">
            <table class="table table-sm table-hover align-middle small mb-0">
              <thead class="table-light">
                <tr>
                  <th>Register No</th>
                  <th>Student Name</th>
                  <th>Assessment Name</th>
                  <th class="text-end">Mark Obtained</th>
                </tr>
              </thead>
              <tbody>${rowsHtml || '<tr><td colspan="4" class="text-center text-muted py-3">No student mark records yet.</td></tr>'}</tbody>
            </table>
          </div>`,
          `<button class="btn btn-primary btn-sm fw-semibold" id="drillOpenAsmtBtn">Open Manage Assessments</button>`,
          'modal-lg'
        );
        const btn = document.getElementById('drillOpenAsmtBtn');
        if (btn) btn.onclick = () => { S.closeModal(); this.openManageAssessments(code); };
      }));

      // Most Active Self-Learning Hours Hover Tooltip & Click Drilldown
      const hoursWrap = document.getElementById('actHoursWrap');
      const hourTip = document.getElementById('actHourTooltip');
      container.querySelectorAll('.act-hour-hit').forEach((g) => {
        g.onmouseenter = () => {
          if (!hoursWrap || !hourTip) return;
          const xPct = (Number(g.dataset.x) / 740) * 100;
          const yPct = (Number(g.dataset.y) / 175) * 100;
          hourTip.innerHTML = `<span class="text-danger-emphasis" style="color:#fda4af;">${S.esc(g.dataset.hour)}</span> · <strong>${S.esc(g.dataset.cnt)} Active Students</strong>`;
          hourTip.style.left = `${xPct}%`;
          hourTip.style.top = `${Math.max(16, yPct)}%`;
          hourTip.classList.remove('d-none');
        };
        g.onmouseleave = () => {
          if (hourTip) hourTip.classList.add('d-none');
        };
        g.onclick = () => {
          const hr = g.dataset.hour;
          const cnt = g.dataset.cnt;
          const scope = this.activationCourse === 'All' ? 'All Allocated Courses' : this.activationCourse;
          S.openModal(
            `Self-Learning Activity — ${hr}`,
            `${scope} · ${this.activationDate} · ${cnt} active student session(s)`,
            `<div class="small mb-2 text-muted">Active students logged around <strong>${S.esc(hr)}</strong>:</div>` +
              allProgress.filter((p) => this.activationCourse === 'All' || p.subjectCode === this.activationCourse).slice(0, 5).map((p) => `<div class="border rounded-3 p-2.5 mb-2 small d-flex justify-content-between"><span><strong class="font-monospace text-primary">${S.esc(p.studentId)}</strong> · ${S.esc(p.studentName)}</span><span class="text-muted">${S.esc(p.lastAccessedTopic)}</span></div>`).join(''),
            '',
            'modal-md'
          );
        };
      });

      document.getElementById('actCourseSel').onchange = (e) => { this.activationCourse = e.target.value; rerender(); };
      document.getElementById('actScopeSel').onchange = (e) => { this.activationScope = e.target.value; rerender(); };
      document.getElementById('actDateIn').onchange = (e) => { this.activationDate = e.target.value; rerender(); };
      document.getElementById('actDateFilterBtn').onclick = () => { S.toast('Engagement Filter Applied', `Showing activity for ${this.activationDate}`, 'info'); rerender(); };

      // Recent Activities Bindings
      container.querySelectorAll('.act-flt-btn').forEach((b) => (b.onclick = () => { this.activityTypeFilter = b.dataset.cat; rerender(); }));
      container.querySelectorAll('.ra-open-stu').forEach((b) => (b.onclick = () => this.openStudentProfileModal(b.dataset.sid, b.dataset.code)));

      // Student Performance Table Filters, Sorting, Profile & Export
      document.getElementById('dsDept').onchange = (e) => { this.dashStuDept = e.target.value; this.dashStuPage = 1; rerender(); };
      document.getElementById('dsCourse').onchange = (e) => { this.dashStuCourse = e.target.value; this.dashStuPage = 1; rerender(); };
      document.getElementById('dsSem').onchange = (e) => { this.dashStuSem = e.target.value; this.dashStuPage = 1; rerender(); };
      document.getElementById('dsPerfSel').onchange = (e) => { this.dashStuPerf = e.target.value; this.dashStuPage = 1; rerender(); };
      document.getElementById('dsLimit').onchange = (e) => { this.dashStuLimit = e.target.value; this.dashStuPage = 1; rerender(); };
      document.getElementById('dsSearch').oninput = (e) => { this.dashStuSearch = e.target.value; this.dashStuPage = 1; rerender(); };
      container.querySelectorAll('.ds-sort').forEach((th) => (th.onclick = () => {
        const k = th.dataset.k;
        this.dashStuSortDir = this.dashStuSortKey === k && this.dashStuSortDir === 'asc' ? 'desc' : 'asc';
        this.dashStuSortKey = k;
        rerender();
      }));
      container.querySelectorAll('.ds-pg').forEach((b) => (b.onclick = () => { this.dashStuPage = Number(b.dataset.p); rerender(); }));
      document.getElementById('dsExportExcel').onclick = () => this.exportStudentsExcel(filteredStudents);
      document.getElementById('dsExportPdf').onclick = () => this.exportStudentsPdf(filteredStudents, 'MBA Batch 2025 Cohort');

      container.querySelectorAll('.stu-row-detail').forEach((row) => (row.onclick = () => this.openStudentProfileModal(row.dataset.sid, row.dataset.code)));
    },

    // =========================================================================
    // 2. MATERIALS UPLOAD WORKSPACE (Refer Uploaded Screenshot 2)
    // =========================================================================
    materialsWorkspace(container, rerender) {
      const course = S.state.courses.find((c) => c.subjectCode === this.activeCourseCode) || this.myCourses()[0];
      const stats = this.courseStats(course);
      const allTopics = course.units.flatMap((u, uIdx) => u.topics.map((t, tIdx) => ({ unit: u, uIdx, tIdx, topic: t })));
      const activeEntry = allTopics.find((x) => x.topic.id === this.activeTopicId) || allTopics[0];
      const activeTopic = activeEntry?.topic || null;

      if (!Object.keys(this.expandedModules).length && activeEntry) {
        this.expandedModules[activeEntry.unit.id] = true;
      }

      const mats = this.courseMaterials(course.subjectCode);
      const storage = this.storageStats(mats);
      const scopedMats = mats.filter((m) => {
        if (this.matSearch && !(m.title + ' ' + m.contentType + ' ' + m.topic).toLowerCase().includes(this.matSearch.toLowerCase())) return false;
        return true;
      });
      const lim = this.matLimit === 'All' ? Math.max(1, scopedMats.length) : Number(this.matLimit);
      const shownMats = scopedMats.slice(0, lim);
      const courseBook = (S.state.courseBooks || {})[course.subjectCode] || null;
      const courseQueries = (S.state.courseQueries || []).filter((q) => q.subjectCode === course.subjectCode);

      const attachTypes = [
        ['PDF', 'bi-file-earmark-pdf text-danger'],
        ['PPT', 'bi-easel text-warning'],
        ['DOCX', 'bi-file-earmark-word text-primary'],
        ['Video', 'bi-camera-video text-success'],
        ['Image', 'bi-image text-info'],
        ['URL', 'bi-link-45deg text-secondary'],
      ];

      let tabContent = '';
      if (this.activeMaterialTab === 'materials') {
        tabContent = `
          <div class="row g-3 mb-4">
            <div class="col-xl-7">
              <form id="uploadResourceForm" class="saas-card p-3 p-md-4 small h-100">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                  <h6 class="fw-bold mb-0">Upload New Resource</h6>
                  <div style="min-width:170px;">
                    <div class="d-flex justify-content-between" style="font-size:11px;"><strong>${storage.usedMb} MB / ${storage.maxMb} MB</strong><span class="text-muted">${storage.availMb} MB free</span></div>
                    <div class="progress mt-1" style="height:6px;"><div class="progress-bar bg-success" style="width:${storage.pct}%"></div></div>
                  </div>
                </div>

                <div class="row g-2.5 mb-2.5">
                  <div class="col-md-7">
                    <label class="form-label fw-semibold">Resource Title *</label>
                    <input class="form-control form-control-sm" name="title" placeholder="e.g., ${S.esc(activeTopic?.title || 'Unit Lesson')} Notes" required>
                  </div>
                  <div class="col-md-5">
                    <label class="form-label fw-semibold">Prerequisite Topic</label>
                    <select class="form-select form-select-sm" name="topic">
                      ${allTopics.map((x) => `<option value="${S.esc(x.topic.title)}" ${activeTopic && x.topic.id === activeTopic.id ? 'selected' : ''}>${x.uIdx + 1}.${x.tIdx + 1} ${S.esc(x.topic.title)}</option>`).join('')}
                    </select>
                  </div>
                </div>

                <div class="row g-2.5 align-items-end mb-3">
                  <div class="col-md-8">
                    <label class="form-label fw-semibold d-block">Attachment Type *</label>
                    <div class="d-flex flex-wrap gap-1.5">
                      ${attachTypes.map(([tName, ic]) => `
                        <button type="button" class="attach-type-btn ${this.selectedAttachmentType === tName ? 'active' : ''}" data-atype="${tName}">
                          <i class="bi ${ic}"></i>${tName}
                        </button>`).join('')}
                    </div>
                  </div>
                  <div class="col-6 col-md-2">
                    <label class="form-label fw-semibold">Order *</label>
                    <input type="number" class="form-control form-control-sm" name="displayOrder" value="${mats.length + 1}" min="1">
                  </div>
                  <div class="col-6 col-md-2">
                    <label class="form-label fw-semibold">Hours *</label>
                    <input type="number" step="0.1" class="form-control form-control-sm" name="hours" value="0.5">
                  </div>
                </div>

                ${this.selectedAttachmentType === 'URL' || this.selectedAttachmentType === 'Video' ? `
                  <div class="mb-3">
                    <label class="form-label fw-semibold">${this.selectedAttachmentType === 'URL' ? 'External Reference URL *' : 'Video URL or Local Video File'}</label>
                    <input class="form-control form-control-sm mb-2" name="resourceUrl" placeholder="https://library.abcuniversity.edu/...">
                  </div>` : ''}

                <div class="upload-dropzone mb-3">
                  <i class="bi bi-cloud-arrow-up fs-4 text-primary"></i>
                  <div class="fw-semibold mt-1">Drag &amp; drop ${this.selectedAttachmentType} files here or browse</div>
                  <div class="text-muted mb-2" style="font-size:11px;" id="chosenFileLabel">${this.selectedAttachmentType} (Max 10 MB · Frontend Demo Simulation)</div>
                  <label class="btn btn-navy btn-sm mb-0 cursor-pointer">
                    Browse Files <input type="file" id="matFileInput" class="d-none">
                  </label>
                </div>

                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <label class="d-flex align-items-center gap-2 cursor-pointer mb-0">
                    <input type="checkbox" class="form-check-input mt-0" name="trainAi" checked>
                    <span>Train AI with this uploaded content</span>
                  </label>
                  <button class="btn btn-primary btn-sm px-3 fw-semibold" type="submit"><i class="bi bi-upload me-1"></i>Upload Resource</button>
                </div>
              </form>
            </div>

            <div class="col-xl-5 vstack gap-3">
              <div class="saas-card p-3 small">
                <div class="d-flex justify-content-between align-items-center mb-1.5">
                  <h6 class="fw-bold mb-0"><i class="bi bi-stars text-primary me-1"></i>AI Question Generator</h6>
                  <button type="button" class="btn btn-secondary btn-sm py-0.5 px-2.5 fw-semibold" id="matViewQsLink">View Questions</button>
                </div>
                <p class="text-muted mb-2.5">Generate Bloom-tagged MCQs from all trained materials under <strong>${S.esc(course.subjectCode)}</strong>.</p>
                <button type="button" class="btn btn-primary btn-sm w-100 fw-semibold" id="matGenAiQs"><i class="bi bi-magic me-1"></i>Generate Questions for ${S.esc(activeTopic?.title || course.subjectCode)}</button>
              </div>

              <div class="saas-card p-3 small flex-grow-1">
                <div class="fw-bold mb-2"><i class="bi bi-gear me-1"></i>Upload Guidelines &amp; AI Processing</div>
                <div class="row g-2">
                  <div class="col-6"><div class="border rounded-3 p-2 bg-light h-100"><div class="fw-semibold"><i class="bi bi-file-earmark-text text-danger me-1"></i>Documents</div><div class="text-muted" style="font-size:11px;">PDF, PPT/PPTX, DOC/DOCX supported for AI learning &amp; MCQ generation.</div></div></div>
                  <div class="col-6"><div class="border rounded-3 p-2 bg-light h-100"><div class="fw-semibold"><i class="bi bi-link-45deg text-primary me-1"></i>Video URLs</div><div class="text-muted" style="font-size:11px;">Supports YouTube, LMS/CDN links, and direct MP4 URLs.</div></div></div>
                  <div class="col-6"><div class="border rounded-3 p-2 bg-light h-100"><div class="fw-semibold"><i class="bi bi-camera-video text-danger me-1"></i>Videos</div><div class="text-muted" style="font-size:11px;">MP4, WEBM, MOV lecture captures supported.</div></div></div>
                  <div class="col-6"><div class="border rounded-3 p-2 bg-light h-100"><div class="fw-semibold"><i class="bi bi-image text-success me-1"></i>Images</div><div class="text-muted" style="font-size:11px;">JPG, JPEG, PNG, WEBP supported for diagrams.</div></div></div>
                </div>
              </div>
            </div>
          </div>

          <div class="saas-card p-3 p-md-4 small">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div class="d-flex flex-wrap align-items-center gap-2">
                <h6 class="fw-bold mb-0"><i class="bi bi-folder2 me-1 text-primary"></i>Current Lesson Materials (${scopedMats.length})</h6>
              </div>
              <div class="d-flex flex-wrap align-items-center gap-2">
                <select class="form-select form-select-sm w-auto" id="matLimSel">
                  ${['5', '10', 'All'].map((n) => `<option value="${n}" ${String(this.matLimit) === n ? 'selected' : ''}>Show ${n}</option>`).join('')}
                </select>
                <input class="form-control form-control-sm" id="matSearchIn" placeholder="Search materials..." value="${S.esc(this.matSearch)}" style="width:190px;">
              </div>
            </div>

            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0 small">
                <thead class="table-light">
                  <tr>
                    <th>Resource Title</th>
                    <th>File Content / Topic</th>
                    <th>Size</th>
                    <th>Hours</th>
                    <th>Uploaded Date</th>
                    <th>Trained Status</th>
                    <th>AI Validation</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${shownMats.map((m, mIdx) => {
                    const dupPct = typeof m.duplicatePct === 'number' ? m.duplicatePct : ((String(m.title || '').length + mIdx * 3) % 11) + 2;
                    const relPct = typeof m.relevantPct === 'number' ? m.relevantPct : Math.max(82, 99 - dupPct);
                    return `
                    <tr>
                      <td class="fw-semibold">${S.esc(m.title)}</td>
                      <td><div>${S.esc(m.contentType)}</div><small class="text-muted">${S.esc(m.topic)}</small></td>
                      <td class="text-muted">${S.esc(m.sizeLabel || '0.4 MB')}</td>
                      <td>${S.esc(m.hours || '0.5')}h</td>
                      <td class="text-muted">${S.esc(m.generatedDate)}</td>
                      <td><span class="badge ${m.aiTrained !== false ? 'bg-success-subtle text-success' : 'bg-light text-muted border'}">${m.aiTrained !== false ? 'AI Trained' : 'Manual'}</span></td>
                      <td>
                        <div class="d-flex flex-wrap align-items-center gap-1">
                          <span class="badge ${dupPct > 15 ? 'bg-danger-subtle text-danger' : 'bg-warning-subtle text-warning'} border" title="AI Plagiarism / Overlap Check">Dup: ${dupPct}%</span>
                          <span class="badge bg-success-subtle text-success border" title="AI Syllabus Relevance Score">Rel: ${relPct}%</span>
                        </div>
                        <div class="mt-1">${S.badgeHtml(m.status)}</div>
                      </td>
                      <td class="text-center text-nowrap">
                        <div class="d-inline-flex gap-1">
                          <button class="btn btn-primary btn-sm py-0.5 px-2 fw-semibold mat-prev" data-id="${m.id}">View</button>
                          <button class="btn btn-navy btn-sm py-0.5 px-2 fw-semibold mat-expand" data-id="${m.id}" title="Open Full Screen in Next Tab"><i class="bi bi-arrows-fullscreen"></i></button>
                          ${m.status !== 'Published' ? `<button class="btn btn-success btn-sm py-0.5 px-2 fw-semibold mat-pub" data-id="${m.id}">Publish</button>` : ''}
                          <button class="btn btn-danger btn-sm py-0.5 px-2 fw-semibold mat-del" data-id="${m.id}">Delete</button>
                        </div>
                      </td>
                    </tr>`;
                  }).join('') || '<tr><td colspan="8" class="text-center text-muted py-4">No materials found for this filter. Upload a resource above!</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>`;
      } else if (this.activeMaterialTab === 'requests') {
        const needy = stats.progRows.filter((p) => (p.weakTopics && p.weakTopics.length) || p.assessmentScore < 80);
        tabContent = `
          <div class="saas-card p-4 small">
            <h6 class="fw-bold mb-1">Pending Student Requests &amp; Remediation Alerts</h6>
            <p class="text-muted mb-3">Students requesting extra materials or flagged with weak topics in ${S.esc(course.subjectCode)}.</p>
            <div class="vstack gap-2.5">
              ${needy.map((p) => {
                const key = `${course.subjectCode}:${p.studentId}`;
                const done = !!this.resolvedRequests[key];
                return `
                  <div class="border rounded-3 p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div>
                      <div class="fw-bold">${S.esc(p.studentName)} <span class="font-monospace text-primary">(${p.studentId})</span></div>
                      <div class="text-muted">Score: <strong>${p.assessmentScore}%</strong> · Weak Topic: <span class="text-warning fw-semibold">${S.esc(p.weakTopics.join(', ') || 'Concept Review')}</span></div>
                    </div>
                    ${done ? '<span class="status-pill status-success">Resource Sent</span>' : `<button class="btn btn-primary btn-sm fw-semibold req-send-btn" data-key="${key}" data-stu="${S.esc(p.studentName)}">Send Revision Pack</button>`}
                  </div>`;
              }).join('') || '<p class="text-muted mb-0">No pending student requests for this course.</p>'}
            </div>
          </div>`;
      } else if (this.activeMaterialTab === 'responses') {
        const asgns = S.state.assignments.filter((a) => a.subjectCode === course.subjectCode);
        tabContent = `
          <div class="row g-4 small">
            <div class="col-md-6"><div class="saas-card p-4 h-100">
              <h6 class="fw-bold mb-3">Student Topic &amp; Quiz Mastery (${stats.progRows.length})</h6>
              <div class="vstack gap-2">
                ${stats.progRows.map((p) => `
                  <div class="border rounded-3 p-2.5 d-flex justify-content-between align-items-center">
                    <div><div class="fw-semibold">${S.esc(p.studentName)}</div><small class="text-muted">Last: ${S.esc(p.lastAccessedTopic)}</small></div>
                    <span class="badge bg-primary text-white">${p.assessmentScore}%</span>
                  </div>`).join('') || '<p class="text-muted mb-0">No student responses yet.</p>'}
              </div>
            </div></div>
            <div class="col-md-6"><div class="saas-card p-4 h-100">
              <h6 class="fw-bold mb-3">Assignment Submissions (${asgns.length})</h6>
              <div class="vstack gap-2">
                ${asgns.map((a) => `
                  <div class="border rounded-3 p-2.5 d-flex justify-content-between align-items-center">
                    <div><div class="fw-semibold">${S.esc(a.title)}</div><small class="text-muted">${S.esc(a.submittedFile || 'Awaiting upload')} · Due ${a.dueDate}</small></div>
                    ${S.badgeHtml(a.submissionStatus)}
                  </div>`).join('') || '<p class="text-muted mb-0">No assignments yet.</p>'}
              </div>
            </div></div>
          </div>`;
      } else if (this.activeMaterialTab === 'ai-assistant') {
        if (!this.facChatHistories[course.subjectCode]) {
          this.facChatHistories[course.subjectCode] = [
            {
              role: 'ai',
              time: 'Ready',
              publishable: false,
              title: 'Course Copilot Ready',
              text: `Faculty AI Copilot ready for ${course.subjectCode} (${course.subjectName}).\nSelected Topic: ${activeTopic?.title || course.subjectName}\n• Ask for lecture outlines, worked numerical problems, Bloom-tagged MCQs, or scanned book summaries — then publish directly to Current Lesson Materials.`,
            },
          ];
        }
        const facChat = this.facChatHistories[course.subjectCode];
        const facInitials = S.state.currentUser?.initials || 'GK';
        tabContent = `
          <div class="row g-3 small align-items-stretch">
            <!-- Left: Faculty AI Copilot Chat Thread -->
            <div class="col-xl-7">
              <div class="ai-chat-shell h-100">
                <div class="ai-chat-header">
                  <div class="d-flex align-items-center gap-2.5">
                    <span class="ai-chat-avatar ai"><i class="bi bi-robot"></i></span>
                    <div>
                      <div class="fw-bold small lh-sm">AI Faculty Copilot (${S.esc(course.subjectCode)})</div>
                      <div class="text-muted" style="font-size:11px;">Topic: ${S.esc(activeTopic?.title || course.subjectName)}</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-secondary btn-sm py-0.5 px-2.5 fw-semibold" id="facClearChatBtn"><i class="bi bi-arrow-counterclockwise me-1"></i>Clear Chat</button>
                </div>

                <div class="ai-chat-prompts">
                  ${[
                    'Draft Detailed Study Notes',
                    'Generate 5 Exam MCQs',
                    'Create Worked Case Study',
                    'Summarize Book Chapter',
                  ].map((p) => `<button type="button" class="btn btn-light border btn-sm fac-ai-prompt" data-p="${S.esc(p)}" style="font-size:11.5px;"><i class="bi bi-stars text-primary me-1"></i>${S.esc(p)}</button>`).join('')}
                </div>

                <div class="ai-chat-thread flex-grow-1" id="facChatScroll">
                  ${facChat.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    return `
                      <div class="ai-chat-row ${isUser ? 'is-user' : 'is-ai'}">
                        <span class="ai-chat-avatar ${isUser ? 'user' : 'ai'}">${isUser ? S.esc(facInitials) : '<i class="bi bi-stars"></i>'}</span>
                        <div class="min-w-0">
                          <div class="${isUser ? 'chat-bubble-user' : 'chat-bubble-ai'}" style="white-space:pre-line;">${S.esc(msg.text)}</div>
                          <div class="ai-chat-meta">
                            <span>${isUser ? S.esc(S.state.currentUser.name) : 'EduNova AI'} · ${S.esc(msg.time || 'Now')}</span>
                            ${!isUser && msg.publishable ? `<button type="button" class="btn btn-success btn-sm py-0 px-2 fw-semibold fac-chat-pub" data-idx="${idx}" style="font-size:10.5px;"><i class="bi bi-cloud-upload me-1"></i>Publish to Materials</button>` : ''}
                          </div>
                        </div>
                      </div>`;
                  }).join('')}
                </div>

                <form id="facAiAskForm" class="ai-chat-composer">
                  <div class="d-flex gap-2 align-items-center">
                    <input class="form-control form-control-sm rounded-3 py-2" id="facAiAskIn" placeholder="Ask AI to draft notes, MCQs, rubrics, or check ${S.esc(course.subjectCode)} textbook...">
                    <button class="btn btn-primary btn-sm px-3 py-2 fw-semibold text-nowrap" type="submit"><i class="bi bi-send-fill me-1"></i>Send</button>
                  </div>
                </form>
              </div>
            </div>

            <!-- Right: Student Queries Chat Resolution Panel -->
            <div class="col-xl-5">
              <div class="ai-chat-shell h-100">
                <div class="ai-chat-header">
                  <div class="d-flex align-items-center gap-2">
                    <span class="ai-chat-avatar ai"><i class="bi bi-chat-dots-fill"></i></span>
                    <div>
                      <div class="fw-bold small lh-sm">Student Queries Queue</div>
                      <div class="text-muted" style="font-size:11px;">${S.esc(course.subjectCode)} · Two-Way Resolution</div>
                    </div>
                  </div>
                  <span class="badge bg-primary text-white">${courseQueries.filter((q) => q.status === 'Pending').length} Pending</span>
                </div>

                <div class="p-3 vstack gap-3 flex-grow-1" style="max-height:470px;overflow-y:auto;background:#f8fafc;">
                  ${courseQueries.map((q) => {
                    const stuInit = (q.studentName || 'ST').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
                    return `
                      <div class="bg-white border rounded-4 p-3 vstack gap-2.5 shadow-sm">
                        <div class="d-flex justify-content-between align-items-center gap-2 border-bottom pb-1.5">
                          <div class="text-truncate">
                            <span class="font-monospace fw-bold text-primary">${S.esc(q.studentId)}</span>
                            <strong class="ms-1">${S.esc(q.studentName)}</strong>
                            <div class="text-muted text-truncate" style="font-size:11px;">${S.esc(q.topicTitle)}</div>
                          </div>
                          <span class="status-pill ${q.status === 'Addressed' ? 'status-success' : 'status-warning'} shrink-0">${S.esc(q.status)}</span>
                        </div>

                        <!-- Left-aligned Student Message Bubble -->
                        <div class="ai-chat-row is-ai" style="max-width:95%;">
                          <span class="ai-chat-avatar ai">${S.esc(stuInit)}</span>
                          <div class="min-w-0">
                            <div class="chat-bubble-ai">${S.esc(q.question)}</div>
                            <div class="ai-chat-meta"><span>Asked ${S.esc(q.askedAt)}</span></div>
                          </div>
                        </div>

                        ${q.status === 'Addressed' ? `
                          <!-- Right-aligned Faculty Reply Bubble -->
                          <div class="ai-chat-row is-user" style="max-width:95%;">
                            <span class="ai-chat-avatar user">${S.esc(facInitials)}</span>
                            <div class="min-w-0">
                              <div class="chat-bubble-user">${S.esc(q.reply)}</div>
                              <div class="ai-chat-meta"><span>Replied by ${S.esc(q.repliedBy)} · ${S.esc(q.repliedAt)}</span></div>
                            </div>
                          </div>` : `
                          <div class="border-top pt-2">
                            <textarea class="form-control form-control-sm rounded-3 mb-2 qry-reply-input" data-qid="${q.id}" rows="2" placeholder="Reply to ${S.esc(q.studentName)}..."></textarea>
                            <div class="d-flex justify-content-end gap-2">
                              <button type="button" class="btn btn-navy btn-sm py-1 px-2.5 fw-semibold qry-ai-draft" data-qid="${q.id}"><i class="bi bi-stars me-1"></i>AI Draft</button>
                              <button type="button" class="btn btn-primary btn-sm py-1 px-2.5 fw-semibold qry-send-reply" data-qid="${q.id}"><i class="bi bi-send-fill me-1"></i>Send Reply</button>
                            </div>
                          </div>`}
                      </div>`;
                  }).join('') || '<div class="text-center text-muted py-5">No student queries yet for this course.</div>'}
                </div>
              </div>
            </div>
          </div>`;
      } else if (this.activeMaterialTab === 'question-papers') {
        const qPapers = (S.state.oldQuestionPapers || [])
          .filter((qp) => qp.subjectCode === course.subjectCode)
          .sort((a, b) => Number(b.year) - Number(a.year));
        tabContent = `
          <div class="vstack gap-4 small">
            <form id="facUploadQpForm" class="saas-card p-3 p-md-4">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h6 class="fw-bold mb-0"><i class="bi bi-file-earmark-arrow-up text-primary me-1"></i>Upload Last Year Question Paper (${S.esc(course.subjectCode)})</h6>
                  <small class="text-muted">Uploaded papers sync directly to the Student Old Question Papers tab</small>
                </div>
                <span class="badge bg-primary text-white">${qPapers.length} Paper(s) Uploaded</span>
              </div>
              <div class="row g-2.5 mb-2.5">
                <div class="col-md-5"><label class="form-label fw-semibold">Question Paper Title *</label><input class="form-control form-control-sm" name="title" placeholder="e.g., MBA End-Semester Exam — ${S.esc(course.subjectName)}" required></div>
                <div class="col-6 col-md-2"><label class="form-label fw-semibold">Exam Session *</label><select class="form-select form-select-sm" name="semSession"><option value="JAN">JAN</option><option value="JUN">JUN</option></select></div>
                <div class="col-6 col-md-2"><label class="form-label fw-semibold">Year *</label><select class="form-select form-select-sm" name="year">${[2026, 2025, 2024, 2023, 2022, 2021].map((y) => `<option value="${y}">${y}</option>`).join('')}</select></div>
                <div class="col-md-3"><label class="form-label fw-semibold">Max Marks</label><input type="number" class="form-control form-control-sm" name="totalMarks" value="100"></div>
              </div>
              <div class="mb-2.5">
                <label class="form-label fw-semibold">Question Paper Text / Summary *</label>
                <textarea class="form-control form-control-sm" name="questionsText" rows="3" placeholder="PART A (10 x 2 = 20 Marks)... PART B (5 x 16 = 80 Marks)..." required></textarea>
              </div>
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <label class="btn btn-secondary btn-sm mb-0 cursor-pointer fw-semibold">
                  <i class="bi bi-paperclip me-1"></i>Attach Question Paper PDF <input type="file" id="qpFileIn" class="d-none" accept=".pdf,.doc,.docx">
                </label>
                <span class="text-muted" id="qpFileLbl" style="font-size:11px;">Optional PDF/DOCX attachment</span>
                <button type="submit" class="btn btn-primary btn-sm px-3 fw-semibold"><i class="bi bi-cloud-upload me-1"></i>Upload Question Paper</button>
              </div>
            </form>

            <div class="saas-card p-3 p-md-4">
              <h6 class="fw-bold mb-3"><i class="bi bi-archive text-primary me-1"></i>Uploaded Previous Question Papers (${qPapers.length})</h6>
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0 small">
                  <thead class="table-light">
                    <tr>
                      <th>Session &amp; Year</th>
                      <th>Question Paper Title</th>
                      <th>File Name</th>
                      <th>Marks</th>
                      <th>Uploaded</th>
                      <th class="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${qPapers.map((qp) => `
                      <tr>
                        <td><span class="badge bg-primary text-white">${S.esc(qp.semSession)} ${qp.year}</span></td>
                        <td class="fw-semibold">${S.esc(qp.title)}</td>
                        <td class="font-monospace text-muted">${S.esc(qp.fileName)}</td>
                        <td class="fw-semibold">${qp.totalMarks || 100}</td>
                        <td class="text-muted">${S.esc(qp.uploadedDate)}</td>
                        <td class="text-center text-nowrap">
                          <div class="d-inline-flex gap-1">
                            <button type="button" class="btn btn-primary btn-sm py-0.5 px-2 fw-semibold qp-view" data-id="${qp.id}">View</button>
                            <button type="button" class="btn btn-navy btn-sm py-0.5 px-2 fw-semibold qp-expand" data-id="${qp.id}" title="Full Screen in Next Tab"><i class="bi bi-arrows-fullscreen"></i></button>
                            <button type="button" class="btn btn-danger btn-sm py-0.5 px-2 fw-semibold qp-del" data-id="${qp.id}">Delete</button>
                          </div>
                        </td>
                      </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No question papers uploaded for this course yet.</td></tr>'}
                  </tbody>
                </table>
              </div>
            </div>
          </div>`;
      } else {
        tabContent = '';
      }

      container.innerHTML = `
        <!-- Top Header -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h4 class="fw-bold mb-0">${S.esc(course.subjectName)}</h4>
            <div class="text-muted small">${S.esc(course.subjectCode)} · ${S.esc(course.programmeCode)} · Semester ${course.semester} · ${S.esc(stats.sub?.departmentName || '')}</div>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-navy btn-sm fw-semibold" id="muQuestionsBtn"><i class="bi bi-question-circle me-1"></i>Questions</button>
            <button class="btn btn-back-gray btn-sm" id="muBackBtn"><i class="bi bi-arrow-left me-1"></i>Back</button>
          </div>
        </div>

        <div class="row g-4 align-items-start">
          <!-- Left Course Content Sidebar -->
          <div class="col-lg-4 col-xl-3">
            <div class="saas-card p-3 small">
              <div class="fw-bold mb-2">Course Content</div>
              <div class="bg-light rounded-3 p-2.5 mb-2.5">
                <div class="d-flex justify-content-between mb-1"><span>Course Progress</span><strong>${stats.materialPct}%</strong></div>
                <div class="progress mb-1" style="height:6px;"><div class="progress-bar bg-primary" style="width:${stats.materialPct}%"></div></div>
                <div class="text-muted" style="font-size:11px;">${stats.coveredCount} of ${stats.topics.length} topics have materials</div>
              </div>

              <!-- Moved Directly After Course Progress -->
              <div class="vstack gap-2 mb-3">
                <button class="btn btn-primary btn-sm w-100 fw-semibold" id="addNewModBtn"><i class="bi bi-plus-circle me-1"></i>Add New Unit and Topics</button>
                <button class="btn btn-navy btn-sm w-100 fw-semibold" id="bulkBookScanBtn"><i class="bi bi-journal-arrow-up me-1"></i>Bulk Book Upload &amp; AI Scan</button>
                ${courseBook ? `
                  <div class="p-2 rounded-3 bg-light border d-flex justify-content-between align-items-center gap-2" style="font-size:11px;">
                    <div class="min-w-0">
                      <div class="fw-bold text-primary text-truncate"><i class="bi bi-book-half me-1"></i>${S.esc(courseBook.bookTitle)}</div>
                      <div class="text-muted">${courseBook.totalPages} pages · ${courseBook.chapters.length} units mapped</div>
                    </div>
                    <button type="button" class="btn btn-navy btn-sm py-0.5 px-2 shrink-0" id="facBookExpandBtn" title="Open Full Textbook in Next Tab"><i class="bi bi-arrows-fullscreen"></i></button>
                  </div>` : ''}
              </div>

              <div class="vstack gap-2">
                ${course.units.map((u, uIdx) => {
                  const isOpen = !!this.expandedModules[u.id];
                  return `
                    <div class="staff-module-card">
                      <button class="btn w-100 text-start p-2.5 d-flex justify-content-between align-items-center bg-light border-0 mod-tog-btn" data-uid="${u.id}" style="font-size:12px;">
                        <span class="fw-bold text-truncate pe-2">${S.esc(u.title)}</span>
                        <span class="badge bg-white text-dark border shrink-0">${String(u.topics.length).padStart(2, '0')}</span>
                      </button>
                      ${isOpen ? `
                        <div class="p-2 vstack gap-1">
                          ${u.topics.map((tp, tIdx) => {
                            const hasMat = mats.some((m) => (m.topic || '').toLowerCase() === tp.title.toLowerCase());
                            const isSel = activeTopic && tp.id === activeTopic.id;
                            return `
                              <div class="staff-module-topic ${isSel ? 'active' : ''}" data-tid="${tp.id}">
                                <span class="text-truncate">${uIdx + 1}.${tIdx + 1} ${S.esc(tp.title)}</span>
                                <i class="bi ${hasMat ? 'bi-check-circle-fill text-success' : 'bi-circle text-muted'}"></i>
                              </div>`;
                          }).join('')}
                        </div>` : ''}
                    </div>`;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Right Materials / Requests / Responses / AI Assistant / Question Papers -->
          <div class="col-lg-8 col-xl-9">
            <div class="slw-tabs-bar mb-3">
              ${[
                ['materials', 'Materials', 'bi-folder2-open'],
                ['requests', 'Pending Student Requests', 'bi-person-exclamation'],
                ['responses', 'Student Responses', 'bi-chat-square-text'],
                ['ai-assistant', 'AI Assistant', 'bi-robot'],
                ['question-papers', 'Last Year Question Papers', 'bi-file-earmark-text'],
              ].map(([id, lbl, ic]) => `
                <button class="slw-tab-btn ${this.activeMaterialTab === id ? 'active' : ''} mu-tab-btn" data-tab="${id}">
                  <i class="bi ${ic}"></i><span>${lbl}</span>
                </button>`).join('')}
            </div>
            ${tabContent}
          </div>
        </div>`;

      // Bind Workspace Events
      document.getElementById('muBackBtn').onclick = () => global.EduApp.navigate('dashboard');
      document.getElementById('muQuestionsBtn').onclick = () => this.openCourseQuestionsModal(course.subjectCode, rerender);

      container.querySelectorAll('.mod-tog-btn').forEach((b) => (b.onclick = () => {
        this.expandedModules[b.dataset.uid] = !this.expandedModules[b.dataset.uid];
        rerender();
      }));
      container.querySelectorAll('.staff-module-topic').forEach((el) => (el.onclick = () => {
        this.activeTopicId = el.dataset.tid;
        rerender();
      }));
      container.querySelectorAll('.mu-tab-btn').forEach((b) => (b.onclick = () => {
        this.activeMaterialTab = b.dataset.tab;
        rerender();
      }));

      document.getElementById('addNewModBtn').onclick = () => {
        S.openModal('Add New Unit and Topics', `${course.subjectCode} — ${course.subjectName}`, `
          <form id="newModForm" class="vstack gap-3 small">
            <div><label class="form-label fw-semibold">Unit Title *</label><input class="form-control" name="unitTitle" placeholder="Unit ${course.units.length + 1}: ..." required></div>
            <div><label class="form-label fw-semibold">Topics (one per line or comma-separated) *</label><textarea class="form-control" name="topicTitles" rows="3" placeholder="e.g., Topic 1 Title, Topic 2 Title" required></textarea></div>
            <div class="text-end"><button class="btn btn-primary btn-sm fw-semibold" type="submit">Add Unit &amp; Topics</button></div>
          </form>`, '', 'modal-md');
        document.getElementById('newModForm').onsubmit = (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          const uid = 'u-' + Date.now();
          const parsedTopics = String(fd.topicTitles || '')
            .split(/[\n,]+/)
            .map((x) => x.trim())
            .filter(Boolean);
          const list = parsedTopics.length ? parsedTopics : ['Core Unit Topic'];
          const unitTopics = list.map((tpTitle, idx) => ({
            id: `top-${Date.now()}-${idx}`,
            title: tpTitle,
            duration: 25,
            objectives: ['Understand ' + tpTitle],
            notes: 'Faculty authored unit and topic study content.',
            summary: tpTitle,
            examples: ['Worked MBA managerial case example'],
            definitions: [{ term: tpTitle, definition: 'Core unit concept.' }],
            video: 'Lecture: ' + tpTitle,
          }));
          course.units.push({
            id: uid,
            unitNumber: course.units.length + 1,
            title: fd.unitTitle.trim(),
            topics: unitTopics,
          });
          this.expandedModules[uid] = true;
          this.activeTopicId = unitTopics[0].id;
          S.save();
          S.closeModal();
          S.toast('Unit & Topics Added', `${fd.unitTitle.trim()} (${unitTopics.length} topic(s)) added to ${course.subjectCode}.`);
          rerender();
        };
      };

      document.getElementById('bulkBookScanBtn').onclick = () => {
        const curBook = courseBook || {
          bookTitle: `${course.subjectName} — Complete Textbook`,
          author: 'Faculty Curated Edition',
          edition: '2025 MBA Edition',
          totalPages: 340,
        };
        S.openModal(
          `Bulk Book Upload & AI Scan — ${course.subjectCode}`,
          `${course.subjectName} · Map full book chapters to Course Units & Student Book Reader`,
          `
          <form id="bulkBookForm" class="vstack gap-3 small">
            <div class="bulk-scan-dropzone">
              <i class="bi bi-file-earmark-pdf fs-3 text-primary"></i>
              <div class="fw-bold mt-1">Upload Full Course Textbook (PDF / EPUB / DOCX)</div>
              <div class="text-muted mb-2" id="bulkBookFileLbl">${curBook.fileName || 'Select full textbook file to run AI TOC & unit scanner'}</div>
              <label class="btn btn-primary btn-sm mb-0 cursor-pointer fw-semibold">
                Choose Book File <input type="file" id="bulkBookFileIn" class="d-none" accept=".pdf,.epub,.doc,.docx">
              </label>
            </div>
            <div class="row g-2.5">
              <div class="col-md-6"><label class="form-label fw-semibold">Textbook Title *</label><input class="form-control form-control-sm" name="bookTitle" value="${S.esc(curBook.bookTitle)}" required></div>
              <div class="col-md-4"><label class="form-label fw-semibold">Author(s) *</label><input class="form-control form-control-sm" name="author" value="${S.esc(curBook.author)}" required></div>
              <div class="col-md-2"><label class="form-label fw-semibold">Pages *</label><input type="number" class="form-control form-control-sm" name="totalPages" value="${curBook.totalPages || 340}" min="20" required></div>
            </div>
            <div class="border rounded-3 p-2.5 bg-light">
              <div class="fw-semibold mb-1.5"><i class="bi bi-cpu text-primary me-1"></i>AI Scan Target Syllabus Structure (${course.units.length} Units)</div>
              <div class="vstack gap-1" style="max-height:130px;overflow-y:auto;">
                ${course.units.map((u, idx) => `
                  <div class="d-flex justify-content-between text-muted">
                    <span class="text-truncate">Unit ${idx + 1}: ${S.esc(u.title)}</span>
                    <span class="badge bg-white text-dark border shrink-0">${u.topics.length} topics</span>
                  </div>`).join('')}
              </div>
            </div>
            <label class="d-flex align-items-center gap-2 cursor-pointer mb-0">
              <input type="checkbox" class="form-check-input mt-0" name="publishToMats" checked>
              <span>Publish scanned Overall Book resource into Current Lesson Materials &amp; enable AI Study Scope</span>
            </label>
            <div class="d-flex justify-content-end gap-2">
              <button type="button" class="btn btn-back-gray btn-sm" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm fw-semibold"><i class="bi bi-upc-scan me-1"></i>Run AI Scan &amp; Sync to Student Portal</button>
            </div>
          </form>`,
          '',
          'modal-lg'
        );
        const bf = document.getElementById('bulkBookFileIn');
        if (bf) {
          bf.onchange = (e) => {
            if (e.target.files[0]) document.getElementById('bulkBookFileLbl').textContent = `Ready to Scan: ${e.target.files[0].name}`;
          };
        }
        document.getElementById('bulkBookForm').onsubmit = (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          const fInput = document.getElementById('bulkBookFileIn');
          const pickedName = fInput?.files?.[0]?.name || curBook.fileName || `${course.subjectCode}_Scanned_Textbook.pdf`;
          const totalP = Math.max(40, Number(fd.totalPages) || 340);
          const perUnit = Math.max(12, Math.floor(totalP / Math.max(1, course.units.length)));
          S.state.courseBooks = S.state.courseBooks || {};
          S.state.courseBooks[course.subjectCode] = {
            subjectCode: course.subjectCode,
            bookTitle: fd.bookTitle.trim(),
            author: fd.author.trim(),
            edition: 'Faculty Scanned · 2025 MBA',
            fileName: pickedName,
            totalPages: totalP,
            scannedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            uploadedBy: S.state.currentUser.name,
            overallOverview: `AI-scanned full reference textbook covering all ${course.units.length} units and ${stats.topics.length} topics of ${course.subjectName} (${course.subjectCode}). Indexed for Overall Book, Unit-wise, and Topic-wise student reading.`,
            chapters: course.units.map((u, idx) => ({
              unitNumber: idx + 1,
              unitTitle: u.title,
              pages: `pp. ${idx * perUnit + 1}–${idx === course.units.length - 1 ? totalP : (idx + 1) * perUnit}`,
              summary: u.topics.map((tp) => tp.summary || tp.title).join('. '),
              keyFormulas: u.topics[0]?.definitions?.[0]?.definition || 'Core MBA quantitative & analytical model.',
              topicsMapped: u.topics.length,
            })),
          };
          if (e.target.publishToMats.checked) {
            S.state.contentItems.unshift({
              id: 'cnt-book-' + Date.now(),
              title: `Overall Book: ${fd.bookTitle.trim()}`,
              subjectCode: course.subjectCode,
              subjectName: course.subjectName,
              programmeCode: course.programmeCode,
              professorId: 'prof-1',
              professorName: S.state.currentUser.name,
              unit: 'All Units',
              topic: stats.topics[0]?.title || course.subjectName,
              contentType: 'PDF Material',
              difficulty: 'Intermediate',
              generatedDate: new Date().toISOString().slice(0, 10),
              status: 'Published',
              sizeLabel: `${(totalP * 0.018).toFixed(1)} MB`,
              hours: '8.0',
              aiTrained: true,
              body: `Scanned Overall Textbook (${pickedName}, ${totalP} pages) indexed across Units 1–${course.units.length} by ${S.state.currentUser.name}.`,
              reviewComment: 'Bulk Book AI Scanned & Synced',
              history: [{ version: 'v1.0', date: new Date().toISOString().slice(0, 10), actor: S.state.currentUser.name, action: 'Bulk Book Scanned' }],
            });
          }
          S.pushActivity('Bulk book AI scan completed', `${course.subjectCode}: ${fd.bookTitle.trim()} (${course.units.length} units indexed)`, S.state.currentUser.name);
          S.save();
          S.closeModal();
          S.toast('Book Scanned & Indexed!', `${fd.bookTitle.trim()} synced across ${course.units.length} units & Student Book Reader.`);
          rerender();
        };
      };

      const facBookExp = document.getElementById('facBookExpandBtn');
      if (facBookExp && courseBook) {
        facBookExp.onclick = () => {
          const fullBookHtml = `
            <div class="alert alert-light border mb-3"><strong>Overall Book Synthesis:</strong> ${S.esc(courseBook.overallOverview || course.description)}</div>
            ${courseBook.chapters.map((ch) => `
              <div class="slw-book-chapter-card">
                <div class="d-flex justify-content-between align-items-center mb-1"><strong class="text-danger">${S.esc(ch.unitTitle)}</strong><span class="badge bg-light text-dark border">${S.esc(ch.pages)} · ${ch.topicsMapped} Topics</span></div>
                <p class="mb-1.5">${S.esc(ch.summary)}</p>
                ${ch.keyFormulas ? `<div class="bg-light p-2 rounded small font-monospace"><strong>Key Formula / Model:</strong> ${S.esc(ch.keyFormulas)}</div>` : ''}
              </div>`).join('')}`;
          S.openFullscreenTab(courseBook.bookTitle, `${course.subjectCode} · ${courseBook.author} · ${courseBook.totalPages} Pages`, fullBookHtml);
        };
      }

      if (this.activeMaterialTab === 'materials') {
        container.querySelectorAll('.attach-type-btn').forEach((b) => (b.onclick = () => {
          this.selectedAttachmentType = b.dataset.atype;
          rerender();
        }));
        const fileIn = document.getElementById('matFileInput');
        if (fileIn) {
          fileIn.onchange = (e) => {
            if (e.target.files[0]) {
              document.getElementById('chosenFileLabel').textContent = `Selected: ${e.target.files[0].name}`;
            }
          };
        }
        document.getElementById('uploadResourceForm').onsubmit = (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          const topicTitle = fd.topic || activeTopic?.title || 'General Topic';
          const unitObj = course.units.find((u) => u.topics.some((t) => t.title === topicTitle));
          const typeMap = {
            PDF: 'PDF Material',
            PPT: 'PowerPoint Presentation',
            DOCX: 'Detailed Study Notes',
            Video: 'Video Lesson Script',
            Image: 'Mind Map',
            URL: 'Reference Link',
          };
          const sizeMap = { PDF: '1.2 MB', PPT: '2.4 MB', DOCX: '0.6 MB', Video: '4.8 MB', Image: '0.8 MB', URL: 'Link' };
          const trainAi = !!e.target.trainAi.checked;
          const dupMatch = mats.some((ex) => ex.title.toLowerCase().includes(fd.title.trim().toLowerCase().slice(0, 12)));
          const dupPct = dupMatch ? 18 : 3 + (fd.title.trim().length % 7);
          const relPct = trainAi ? Math.max(88, 99 - Math.round(dupPct / 2)) : 84;
          const newItem = {
            id: 'cnt-' + Date.now(),
            title: fd.title.trim(),
            subjectCode: course.subjectCode,
            subjectName: course.subjectName,
            programmeCode: course.programmeCode,
            professorId: 'prof-1',
            professorName: S.state.currentUser.name,
            unit: unitObj ? `Unit ${unitObj.unitNumber}` : 'Unit 1',
            topic: topicTitle,
            contentType: typeMap[this.selectedAttachmentType] || 'Detailed Study Notes',
            difficulty: 'Intermediate',
            generatedDate: new Date().toISOString().slice(0, 10),
            status: 'Published',
            duplicatePct: dupPct,
            relevantPct: relPct,
            sizeLabel: sizeMap[this.selectedAttachmentType] || '0.5 MB',
            hours: fd.hours || '0.5',
            aiTrained: trainAi,
            body: fd.resourceUrl
              ? `Resource URL: ${fd.resourceUrl}\nMapped Topic: ${topicTitle}`
              : `Faculty uploaded ${this.selectedAttachmentType} material for ${course.subjectCode} (${topicTitle}). Synced to Student Learn & Topic Workspace.`,
            reviewComment: trainAi ? 'AI Grounded & Published by Faculty' : 'Published by Faculty',
            history: [{ version: 'v1.0', date: new Date().toISOString().slice(0, 10), actor: S.state.currentUser.name, action: 'Uploaded & Published' }],
          };
          S.state.contentItems.unshift(newItem);
          S.pushActivity('Course resource uploaded', `${course.subjectCode}: ${newItem.title}`, S.state.currentUser.name);
          S.save();
          S.toast('Resource Uploaded & Published', `${newItem.title} is now live for enrolled students.`);
          rerender();
        };

        document.getElementById('matGenAiQs').onclick = () => {
          const tTitle = activeTopic?.title || course.subjectName;
          const unitNum = activeEntry ? `Unit ${activeEntry.uIdx + 1}` : 'Unit 1';
          S.state.questionBank.unshift({
            id: 'q-' + Date.now(),
            subjectCode: course.subjectCode,
            unit: unitNum,
            topic: tTitle,
            type: 'MCQ',
            difficulty: 'Medium',
            bloomLevel: 'Apply',
            marks: 2,
            question: `Which principle best characterizes ${tTitle} in ${course.subjectCode}?`,
            options: [`Core invariant of ${tTitle}`, 'Unbounded quadratic scan', 'Static constant offset only', 'None of the above'],
            correctOptionIndex: 0,
            explanation: `AI generated from trained materials for ${tTitle}.`,
          });
          S.save();
          S.toast('AI Questions Generated', `Added Question Bank item for ${tTitle}.`);
          rerender();
        };
        document.getElementById('matViewQsLink').onclick = () => this.openCourseQuestionsModal(course.subjectCode, rerender);
        document.getElementById('matLimSel').onchange = (e) => { this.matLimit = e.target.value; rerender(); };
        document.getElementById('matSearchIn').oninput = (e) => { this.matSearch = e.target.value; rerender(); };

        container.querySelectorAll('.mat-prev').forEach((b) => (b.onclick = () => {
          const it = S.state.contentItems.find((x) => x.id === b.dataset.id);
          if (!it) return;
          S.openModal(it.title, `${it.subjectCode} · ${it.topic} · ${it.status}`, `<pre class="small mb-0" style="white-space:pre-wrap;">${S.esc(it.body)}</pre>`, `<button type="button" class="btn btn-navy btn-sm fw-semibold" id="facMatOpenTabBtn"><i class="bi bi-arrows-fullscreen me-1"></i>Open Full Screen in Next Tab</button>`);
          const ot = document.getElementById('facMatOpenTabBtn');
          if (ot) ot.onclick = () => S.openFullscreenTab(it.title, `${it.subjectCode} · ${it.topic} (${it.contentType})`, `<pre style="white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.6;">${S.esc(it.body)}</pre>`);
        }));
        container.querySelectorAll('.mat-expand').forEach((b) => (b.onclick = () => {
          const it = S.state.contentItems.find((x) => x.id === b.dataset.id);
          if (it) S.openFullscreenTab(it.title, `${it.subjectCode} · ${it.topic} (${it.contentType})`, `<div class="small text-muted mb-3">Status: <strong>${S.esc(it.status)}</strong> · Size: ${S.esc(it.sizeLabel || '0.5 MB')} · Hours: ${S.esc(it.hours || '0.5')}h</div><pre style="white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.6;">${S.esc(it.body)}</pre>`);
        }));
        container.querySelectorAll('.mat-pub').forEach((b) => (b.onclick = () => {
          const it = S.state.contentItems.find((x) => x.id === b.dataset.id);
          if (!it) return;
          it.status = 'Published';
          S.save(); S.toast('Material Published', it.title); rerender();
        }));
        container.querySelectorAll('.mat-del').forEach((b) => (b.onclick = () => {
          if (!confirm('Remove this material?')) return;
          S.state.contentItems = S.state.contentItems.filter((x) => x.id !== b.dataset.id);
          S.save(); S.toast('Material Removed', '', 'info'); rerender();
        }));
      }

      if (this.activeMaterialTab === 'requests') {
        container.querySelectorAll('.req-send-btn').forEach((b) => (b.onclick = () => {
          this.resolvedRequests[b.dataset.key] = true;
          S.toast('Revision Pack Sent', `Dispatched targeted notes to ${b.dataset.stu}.`);
          rerender();
        }));
      }

      if (this.activeMaterialTab === 'ai-assistant') {
        const sendFacChat = (promptText) => {
          const q = (promptText || '').trim();
          if (!q) return;
          const chat = this.facChatHistories[course.subjectCode];
          chat.push({ role: 'user', text: q, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
          const ql = q.toLowerCase();
          const tName = activeTopic?.title || course.subjectName;
          const refChap = courseBook?.chapters?.find((c) => c.unitNumber === (activeEntry ? activeEntry.uIdx + 1 : 1));
          let ans = '';
          let cType = 'Detailed Study Notes';
          if (ql.includes('mcq') || ql.includes('quiz')) {
            cType = 'MCQ Questions';
            ans = `Draft MCQs — ${course.subjectCode} (${tName}):\n1. What is the primary decision rule in ${tName}?\n   A) ${activeTopic?.definitions?.[0]?.definition || 'Optimal feasible criterion'}\n   B) Arbitrary heuristic cut-off\n2. Application Check: ${(activeTopic?.examples && activeTopic.examples[0]) || course.description}`;
          } else if (ql.includes('book') || ql.includes('summar')) {
            cType = 'Topic Summary';
            ans = `Book & Unit Synthesis — ${tName}:\n• Core Note: ${activeTopic?.notes || course.description}\n${refChap ? `• Textbook (${courseBook.bookTitle}, ${refChap.pages}): ${refChap.summary}\n• Formula: ${refChap.keyFormulas}` : ''}`;
          } else {
            ans = `Teaching Notes — ${course.subjectCode} (${tName}):\n• Objective: ${(activeTopic?.objectives || [])[0] || course.description}\n• Theory & Method: ${activeTopic?.notes || ''}\n• Worked Case Example: ${(activeTopic?.examples && activeTopic.examples[0]) || 'Step-by-step MBA managerial trace.'}`;
          }
          chat.push({
            role: 'ai',
            time: 'Just now',
            publishable: true,
            contentType: cType,
            title: `${tName} (${cType})`,
            text: ans,
          });
          rerender();
        };

        const clrFac = document.getElementById('facClearChatBtn');
        if (clrFac) clrFac.onclick = () => { delete this.facChatHistories[course.subjectCode]; rerender(); };
        container.querySelectorAll('.fac-ai-prompt').forEach((b) => (b.onclick = () => sendFacChat(b.dataset.p)));
        const facForm = document.getElementById('facAiAskForm');
        if (facForm) {
          facForm.onsubmit = (e) => {
            e.preventDefault();
            sendFacChat(document.getElementById('facAiAskIn').value);
          };
        }
        const fScroll = document.getElementById('facChatScroll');
        if (fScroll) fScroll.scrollTop = fScroll.scrollHeight;

        container.querySelectorAll('.fac-chat-pub').forEach((btn) => (btn.onclick = () => {
          const msg = this.facChatHistories[course.subjectCode]?.[Number(btn.dataset.idx)];
          if (!msg) return;
          const tName = activeTopic?.title || 'Core Topic';
          S.state.contentItems.unshift({
            id: 'cnt-' + Date.now(),
            title: msg.title || `${tName} (AI Notes)`,
            subjectCode: course.subjectCode,
            subjectName: course.subjectName,
            programmeCode: course.programmeCode,
            professorId: 'prof-1',
            professorName: S.state.currentUser.name,
            unit: activeEntry ? `Unit ${activeEntry.uIdx + 1}` : 'Unit 1',
            topic: tName,
            contentType: msg.contentType || 'Detailed Study Notes',
            difficulty: 'Intermediate',
            generatedDate: new Date().toISOString().slice(0, 10),
            status: 'Published',
            aiTrained: true,
            sizeLabel: '0.5 MB',
            hours: '0.5',
            body: msg.text,
            reviewComment: 'Generated via Faculty AI Copilot & Published',
            history: [{ version: 'v1.0', date: new Date().toISOString().slice(0, 10), actor: S.state.currentUser.name, action: 'Published' }],
          });
          S.save();
          S.toast('Published to Lesson Materials', `${msg.title || tName} is now live.`);
          this.activeMaterialTab = 'materials';
          rerender();
        }));

        container.querySelectorAll('.qry-ai-draft').forEach((btn) => (btn.onclick = () => {
          const qObj = (S.state.courseQueries || []).find((x) => x.id === btn.dataset.qid);
          const inp = container.querySelector(`.qry-reply-input[data-qid="${btn.dataset.qid}"]`);
          if (!qObj || !inp) return;
          const matchTopic = allTopics.find((x) => qObj.topicTitle.toLowerCase().includes(x.topic.title.toLowerCase().slice(0, 12)))?.topic || activeTopic;
          inp.value = `Dear ${qObj.studentName}, regarding ${qObj.topicTitle}: ${matchTopic?.notes || course.description} Key takeaway: ${matchTopic?.examples?.[0] || matchTopic?.summary || 'Refer to Unit class notes.'}`;
          S.toast('AI Reply Drafted', 'Review and click Send Reply.');
        }));

        container.querySelectorAll('.qry-send-reply').forEach((btn) => (btn.onclick = () => {
          const qObj = (S.state.courseQueries || []).find((x) => x.id === btn.dataset.qid);
          const inp = container.querySelector(`.qry-reply-input[data-qid="${btn.dataset.qid}"]`);
          if (!qObj || !inp) return;
          const txt = inp.value.trim();
          if (!txt) return S.toast('Reply Required', 'Enter a response or click AI Draft.', 'warning');
          qObj.status = 'Addressed';
          qObj.reply = txt;
          qObj.repliedBy = S.state.currentUser.name;
          qObj.repliedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          S.state.notifications.unshift({
            id: 'not-q-' + Date.now(),
            role: 'student',
            category: 'Faculty Reply',
            title: `${course.subjectCode} Query Answered`,
            message: `${S.state.currentUser.name} replied to "${qObj.topicTitle}": ${txt}`,
            time: 'Just now',
            read: false,
          });
          S.pushActivity('Student query addressed', `${course.subjectCode} (${qObj.studentName})`, S.state.currentUser.name);
          S.save();
          S.toast('Query Addressed', `Reply sent to ${qObj.studentName}.`);
          rerender();
        }));
      }

      if (this.activeMaterialTab === 'question-papers') {
        const qpFileIn = document.getElementById('qpFileIn');
        if (qpFileIn) {
          qpFileIn.onchange = (e) => {
            if (e.target.files[0]) document.getElementById('qpFileLbl').textContent = `Selected: ${e.target.files[0].name}`;
          };
        }
        const qpForm = document.getElementById('facUploadQpForm');
        if (qpForm) {
          qpForm.onsubmit = (e) => {
            e.preventDefault();
            const fd = Object.fromEntries(new FormData(e.target).entries());
            const pickedFile = qpFileIn?.files?.[0]?.name || `${course.subjectCode}_${fd.semSession}_${fd.year}_QP.pdf`;
            S.state.oldQuestionPapers = S.state.oldQuestionPapers || [];
            S.state.oldQuestionPapers.unshift({
              id: 'qp-' + Date.now(),
              subjectCode: course.subjectCode,
              semSession: fd.semSession,
              year: Number(fd.year),
              title: fd.title.trim(),
              fileName: pickedFile,
              size: '410 KB',
              totalMarks: Number(fd.totalMarks) || 100,
              uploadedBy: S.state.currentUser.name,
              uploadedDate: new Date().toISOString().slice(0, 10),
              questionsText: fd.questionsText.trim(),
            });
            S.pushActivity('Last year question paper uploaded', `${course.subjectCode}: ${fd.semSession} ${fd.year}`, S.state.currentUser.name);
            S.save();
            S.toast('Question Paper Uploaded', `${fd.semSession} ${fd.year} paper synced to Student Old Question Papers tab.`);
            rerender();
          };
        }
        container.querySelectorAll('.qp-view').forEach((b) => (b.onclick = () => {
          const qp = (S.state.oldQuestionPapers || []).find((x) => x.id === b.dataset.id);
          if (!qp) return;
          S.openModal(qp.title, `${qp.subjectCode} · ${qp.semSession} ${qp.year} · Max ${qp.totalMarks} Marks`, `<pre class="small mb-0" style="white-space:pre-wrap;">${S.esc(qp.questionsText)}</pre>`, `<button type="button" class="btn btn-navy btn-sm fw-semibold" id="qpModalExp"><i class="bi bi-arrows-fullscreen me-1"></i>Expand Next Tab</button>`, 'modal-lg');
          const ex = document.getElementById('qpModalExp');
          if (ex) ex.onclick = () => S.openFullscreenTab(qp.title, `${qp.subjectCode} · ${qp.semSession} ${qp.year}`, `<pre style="white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.6;">${S.esc(qp.questionsText)}</pre>`);
        }));
        container.querySelectorAll('.qp-expand').forEach((b) => (b.onclick = () => {
          const qp = (S.state.oldQuestionPapers || []).find((x) => x.id === b.dataset.id);
          if (qp) S.openFullscreenTab(qp.title, `${qp.subjectCode} · ${qp.semSession} ${qp.year} · Max ${qp.totalMarks} Marks`, `<pre style="white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.6;">${S.esc(qp.questionsText)}</pre>`);
        }));
        container.querySelectorAll('.qp-del').forEach((b) => (b.onclick = () => {
          if (!confirm('Remove this question paper?')) return;
          S.state.oldQuestionPapers = (S.state.oldQuestionPapers || []).filter((x) => x.id !== b.dataset.id);
          S.save(); S.toast('Question Paper Removed', '', 'info'); rerender();
        }));
      }
    },

    // =========================================================================
    // 3. MANAGE ASSESSMENTS WORKSPACE (Refer Uploaded Screenshot 3)
    // =========================================================================
    assessmentsWorkspace(container, rerender) {
      const course = S.state.courses.find((c) => c.subjectCode === this.activeCourseCode) || this.myCourses()[0];
      const sub = this.subjectFor(course.subjectCode);
      const list = S.state.assessments.filter((a) => a.subjectCode === course.subjectCode);
      const progRows = S.state.studentProgress.filter((p) => p.subjectCode === course.subjectCode);
      const enrolledCount = Math.max(progRows.length, course.enrolledCount ? Math.min(30, course.enrolledCount) : 12);

      const activeCount = list.filter((a) => a.status === 'Published').length;
      const pendingCount = list.filter((a) => a.status === 'Draft').length;
      const completedCount = list.filter((a) => a.status === 'Completed').length;
      const totalSubmissions = list.reduce((sum, a) => sum + (a.status === 'Completed' ? enrolledCount : Math.max(1, progRows.length)), 0);
      const pendingSubmissions = list.reduce((sum, a) => sum + (a.status === 'Published' ? Math.max(0, enrolledCount - progRows.length) : 0), 0);

      const groups = this.courseGroups[course.subjectCode] || ['All Enrolled', `Sem ${course.semester} - Sec A`, `Sem ${course.semester} - Sec B`];
      const filtered = list.filter((a) => {
        if (!this.asmtSearch) return true;
        return (a.title + ' ' + a.status + ' ' + (a.assessmentType || 'Quiz')).toLowerCase().includes(this.asmtSearch.toLowerCase());
      });
      const lim = this.asmtLimit === 'All' ? Math.max(1, filtered.length) : Number(this.asmtLimit);
      const shown = filtered.slice(0, lim);

      container.innerHTML = `
        <!-- Header & Action Toolbar -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h4 class="fw-bold mb-0">Assessment Management</h4>
            <div class="text-muted small">${S.esc(course.subjectCode)} · ${S.esc(course.subjectName)} · ${S.esc(sub?.departmentName || 'Computer Science')} · Sem ${course.semester}</div>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-2">
            <select class="form-select form-select-sm w-auto" id="amGroupSel" title="View Groups">
              ${groups.map((g) => `<option ${this.asmtGroupFilter === g ? 'selected' : ''}>${S.esc(g)}</option>`).join('')}
            </select>
            <button class="btn btn-secondary btn-sm fw-semibold" id="amCustomGroup"><i class="bi bi-people me-1"></i>Custom Group</button>
            <button class="btn btn-primary btn-sm fw-semibold" id="amQuestions"><i class="bi bi-question-circle me-1"></i>Questions</button>
            <button class="btn btn-navy btn-sm fw-semibold" id="amCreateBtn"><i class="bi bi-plus-lg me-1"></i>Create Assessment</button>
            <button class="btn btn-back-gray btn-sm" id="amBackBtn"><i class="bi bi-arrow-left me-1"></i>Back</button>
          </div>
        </div>

        <!-- Grouped Summary KPI Row -->
        <div class="row g-3 mb-4">
          <div class="col-lg-8">
            <div class="saas-card p-3 h-100">
              <div class="text-uppercase fw-bold text-primary mb-2.5" style="font-size:11px;letter-spacing:.05em;"><i class="bi bi-list-ul me-1"></i>Assessments</div>
              <div class="row g-2.5">
                ${[
                  ['Total Assessments', list.length, 'bi-list-task', '#2563eb'],
                  ['Active', activeCount, 'bi-play-fill', '#10b981'],
                  ['Pending / Draft', pendingCount, 'bi-clock', '#0ea5e9'],
                  ['Completed', completedCount, 'bi-check-circle', '#ef4444'],
                ].map(([lbl, val, ic, col]) => `
                  <div class="col-6 col-sm-3">
                    <div class="assess-stat-strip" style="border-left-color:${col};">
                      <div class="d-flex justify-content-between align-items-center mb-1">
                        <span class="text-uppercase text-muted fw-semibold" style="font-size:10px;">${lbl}</span>
                        <i class="bi ${ic}" style="color:${col};"></i>
                      </div>
                      <div class="fs-4 fw-bold lh-1">${val}</div>
                    </div>
                  </div>`).join('')}
              </div>
            </div>
          </div>

          <div class="col-lg-4">
            <div class="saas-card p-3 h-100">
              <div class="text-uppercase fw-bold text-primary mb-2.5" style="font-size:11px;letter-spacing:.05em;"><i class="bi bi-person-check me-1"></i>Student Submissions</div>
              <div class="row g-2.5">
                <div class="col-6">
                  <div class="assess-stat-strip" style="border-left-color:#6366f1;">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <span class="text-uppercase text-muted fw-semibold" style="font-size:10px;">Total Submissions</span>
                      <i class="bi bi-cloud-check text-primary"></i>
                    </div>
                    <div class="fs-4 fw-bold lh-1">${totalSubmissions}</div>
                  </div>
                </div>
                <div class="col-6">
                  <div class="assess-stat-strip" style="border-left-color:#f59e0b;">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <span class="text-uppercase text-muted fw-semibold" style="font-size:10px;">Pending</span>
                      <i class="bi bi-hourglass-split text-warning"></i>
                    </div>
                    <div class="fs-4 fw-bold lh-1">${pendingSubmissions}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Assessments Table -->
        <div class="saas-card p-3 p-md-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <label class="small text-muted d-flex align-items-center gap-1.5">
              <select class="form-select form-select-sm w-auto" id="amLimSel">
                ${['5', '10', 'All'].map((n) => `<option value="${n}" ${String(this.asmtLimit) === n ? 'selected' : ''}>${n}</option>`).join('')}
              </select>
              Records
            </label>
            <input class="form-control form-control-sm" id="amSearchIn" placeholder="Search assessments..." value="${S.esc(this.asmtSearch)}" style="width:220px;">
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr>
                  <th>Assessment Title</th>
                  <th>Type</th>
                  <th>Max Mark</th>
                  <th>Total Students</th>
                  <th>Student Completion <div class="fw-normal text-muted" style="font-size:10.5px;">Completed / Not Completed</div></th>
                  <th>Evaluation <div class="fw-normal text-muted" style="font-size:10.5px;">Evaluated / Pending</div></th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Status</th>
                  <th class="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                ${shown.map((a) => {
                  const doneCnt = a.status === 'Completed' ? enrolledCount : progRows.length;
                  const notDone = Math.max(0, enrolledCount - doneCnt);
                  const evalCnt = a.status === 'Completed' ? doneCnt : Math.max(0, doneCnt - 1);
                  const pendEval = Math.max(0, doneCnt - evalCnt);
                  return `
                    <tr>
                      <td class="fw-semibold" style="max-width:280px;">${S.esc(a.title)}</td>
                      <td><span class="badge bg-primary-subtle text-primary">${S.esc(a.assessmentType || 'Quiz')}</span></td>
                      <td class="fw-bold">${a.totalMarks}</td>
                      <td><button class="btn btn-link btn-sm p-0 fw-bold am-roster-btn" data-id="${a.id}">${enrolledCount}</button></td>
                      <td><span class="text-primary fw-bold">${doneCnt}</span> / <span class="text-muted">${notDone}</span></td>
                      <td><span class="text-success fw-bold">${evalCnt}</span> / <span class="text-muted">${pendEval}</span></td>
                      <td class="text-muted">${S.esc(a.startDate || '2026-11-20')}</td>
                      <td class="text-muted">${S.esc(a.dueDate)}</td>
                      <td><button class="btn btn-link p-0 text-decoration-none am-status-tog" data-id="${a.id}" title="Click to toggle status">${S.badgeHtml(a.status)}</button></td>
                      <td class="text-end text-nowrap">
                        <button class="btn btn-primary btn-sm py-0.5 px-2 me-1 fw-semibold am-edit" data-id="${a.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-danger btn-sm py-0.5 px-2 fw-semibold am-del" data-id="${a.id}" title="Delete"><i class="bi bi-trash"></i></button>
                      </td>
                    </tr>`;
                }).join('') || '<tr><td colspan="10" class="text-center text-muted py-4">No assessments for this course yet. Click + Create Assessment to add one.</td></tr>'}
              </tbody>
            </table>
          </div>
          <div class="pt-3 border-top mt-2 small text-muted">Showing ${filtered.length ? 1 : 0} to ${shown.length} of ${filtered.length} entries</div>
        </div>`;

      // Bind Assessment Workspace Events
      document.getElementById('amBackBtn').onclick = () => global.EduApp.navigate('dashboard');
      document.getElementById('amQuestions').onclick = () => this.openCourseQuestionsModal(course.subjectCode, rerender);
      document.getElementById('amGroupSel').onchange = (e) => { this.asmtGroupFilter = e.target.value; rerender(); };
      document.getElementById('amLimSel').onchange = (e) => { this.asmtLimit = e.target.value; rerender(); };
      document.getElementById('amSearchIn').oninput = (e) => { this.asmtSearch = e.target.value; rerender(); };

      document.getElementById('amCustomGroup').onclick = () => {
        S.openModal('Create Custom Student Group', `${course.subjectCode} — ${course.subjectName}`, `
          <form id="cgForm" class="vstack gap-3 small">
            <div><label class="form-label fw-semibold">Group Name *</label><input class="form-control" name="groupName" placeholder="e.g., Remedial Linked Lists Batch" required></div>
            <div class="text-end"><button class="btn btn-navy btn-sm" type="submit">Add Group</button></div>
          </form>`, '', 'modal-md');
        document.getElementById('cgForm').onsubmit = (e) => {
          e.preventDefault();
          const name = new FormData(e.target).get('groupName').trim();
          if (!name) return;
          this.courseGroups[course.subjectCode] = [...groups, name];
          this.asmtGroupFilter = name;
          S.closeModal();
          S.toast('Custom Group Created', name);
          rerender();
        };
      };

      const openAsmtModal = (existing) => {
        const isEdit = !!existing;
        const v = existing || {
          id: 'asmt-' + Date.now(),
          title: '',
          subjectCode: course.subjectCode,
          programmeCode: course.programmeCode,
          semester: course.semester,
          professorName: S.state.currentUser.name,
          assessmentType: 'Assignment',
          dimension: 'Cognitive',
          coLevel: 'CO2',
          groupName: `Entire Class (${enrolledCount})`,
          instructions: '',
          videoLink: '',
          allowedFileTypes: ['PDF', 'DOCX'],
          allowLateSubmissions: false,
          attemptsAllowed: false,
          rubric: [],
          durationMinutes: 20,
          totalMarks: 100,
          startDate: new Date().toISOString().slice(0, 10),
          dueDate: '2026-12-20',
          status: 'Published',
          questionIds: S.state.questionBank.filter((q) => q.subjectCode === course.subjectCode).slice(0, 5).map((q) => q.id),
        };
        let rubricList = JSON.parse(JSON.stringify(v.rubric || []));
        let fileTypes = new Set(v.allowedFileTypes || ['PDF', 'DOCX']);
        let showRubricForm = false;

        const renderRubricPanel = () => {
          const panel = document.getElementById('rubricBody');
          if (!panel) return;
          panel.innerHTML = `
            ${showRubricForm ? `
              <div class="border rounded-3 p-2.5 bg-light mb-2.5 vstack gap-2">
                <input class="form-control form-control-sm" id="rubCritTitle" placeholder="Criterion title (e.g., Algorithmic Complexity)">
                <div class="d-flex gap-2">
                  <input type="number" class="form-control form-control-sm" id="rubCritMarks" placeholder="Marks" value="25" style="width:90px;">
                  <button type="button" class="btn btn-navy btn-sm flex-grow-1" id="rubCritAdd">Add Criterion</button>
                </div>
              </div>` : ''}
            ${rubricList.length ? rubricList.map((rb, idx) => `
              <div class="border rounded-3 p-2.5 mb-2 d-flex justify-content-between align-items-center bg-light">
                <div><div class="fw-semibold">${S.esc(rb.criterion)}</div><small class="text-muted">Max Marks: ${rb.marks}</small></div>
                <button type="button" class="btn btn-link btn-sm text-danger p-0 rub-del" data-i="${idx}"><i class="bi bi-trash"></i></button>
              </div>`).join('') : '<p class="text-muted mb-0">No rubric criteria added yet.</p>'}`;
          const addBtn = document.getElementById('rubCritAdd');
          if (addBtn) {
            addBtn.onclick = () => {
              const crit = document.getElementById('rubCritTitle').value.trim();
              const mrk = Number(document.getElementById('rubCritMarks').value) || 10;
              if (!crit) return;
              rubricList.push({ criterion: crit, marks: mrk });
              showRubricForm = false;
              renderRubricPanel();
            };
          }
          panel.querySelectorAll('.rub-del').forEach((b) => (b.onclick = () => {
            rubricList.splice(Number(b.dataset.i), 1);
            renderRubricPanel();
          }));
        };

        S.openModal(
          isEdit ? 'Edit Assessment' : 'Create Assessment',
          `${course.subjectCode} — ${course.subjectName}`,
          `
          <form id="amForm" class="small">
            <div class="row g-3">
              <!-- Left Assessment Details Column -->
              <div class="col-lg-7 border-end-lg">
                <div class="row g-2.5 mb-2.5">
                  <div class="col-md-4"><label class="form-label fw-semibold">Assessment Title *</label><input class="form-control form-control-sm" name="title" placeholder="e.g., Mid-Term Diagnostic..." value="${S.esc(v.title)}" required></div>
                  <div class="col-md-3"><label class="form-label fw-semibold">Assessment Tool *</label><select class="form-select form-select-sm" name="assessmentType">${['Assignment', 'Quiz', 'Mid-Term', 'Lab Practical'].map((t) => `<option ${(v.assessmentType || 'Assignment') === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
                  <div class="col-md-2"><label class="form-label fw-semibold">Marks *</label><input type="number" class="form-control form-control-sm" name="totalMarks" value="${v.totalMarks}" required></div>
                  <div class="col-md-3"><label class="form-label fw-semibold">Select Group *</label><select class="form-select form-select-sm" name="groupName">${[`Entire Class (${enrolledCount})`, ...groups.filter((g) => g !== 'All Enrolled')].map((g) => `<option ${v.groupName === g ? 'selected' : ''}>${S.esc(g)}</option>`).join('')}</select></div>
                </div>

                <div class="row g-2.5 mb-2.5">
                  <div class="col-md-6"><label class="form-label fw-semibold">Dimension *</label><select class="form-select form-select-sm" name="dimension">${['Cognitive', 'Analytical', 'Practical Application', 'Critical Thinking'].map((d) => `<option ${v.dimension === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
                  <div class="col-md-6"><label class="form-label fw-semibold">CO Level *</label><select class="form-select form-select-sm" name="coLevel">${['CO1', 'CO2', 'CO3', 'CO4'].map((c) => `<option ${v.coLevel === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
                </div>

                <div class="row g-2.5 mb-3">
                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Instructions * — Entire Class</label>
                    <div class="border rounded-3 overflow-hidden">
                      <div class="d-flex gap-1.5 p-1.5 border-bottom bg-light">
                        <button type="button" class="btn btn-secondary btn-sm py-0 px-2 am-fmt-b" title="Bold"><strong>B</strong></button>
                        <button type="button" class="btn btn-secondary btn-sm py-0 px-2 am-fmt-i" title="Italic"><em>I</em></button>
                        <button type="button" class="btn btn-secondary btn-sm py-0 px-2 am-fmt-ul" title="Bullet List"><i class="bi bi-list-ul"></i></button>
                      </div>
                      <textarea class="form-control border-0 rounded-0 bg-primary-subtle bg-opacity-10 small" name="instructions" id="amInstrTxt" rows="5" placeholder="Provide detailed instructions for the assessment...">${S.esc(v.instructions || '')}</textarea>
                    </div>
                  </div>
                  <div class="col-md-6 vstack gap-2">
                    <div>
                      <label class="form-label fw-semibold">Resources &amp; Attachments</label>
                      <label class="d-block border rounded-3 p-2.5 bg-light text-center cursor-pointer mb-0">
                        <div class="fw-semibold text-dark" id="amAttachLbl">Click to upload files</div>
                        <div class="text-primary" style="font-size:11px;">One file (PDF, DOCX), max 1.5 MB</div>
                        <input type="file" id="amAttachIn" class="d-none">
                      </label>
                    </div>
                    <div>
                      <label class="form-label fw-semibold">External Video Link</label>
                      <input class="form-control form-control-sm" name="videoLink" placeholder="https://youtube.com/watch?v=..." value="${S.esc(v.videoLink || '')}">
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right Assessment Rubric Column -->
              <div class="col-lg-5">
                <div class="border rounded-3 p-3 h-100">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="fw-bold">Assessment Rubric *</span>
                    <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none fw-semibold" id="amManageRubric"><i class="bi bi-grid me-1"></i>Manage Rubric</button>
                  </div>
                  <div id="rubricBody"></div>
                </div>
              </div>
            </div>

            <!-- Bottom Dates, Allowed File Types & Submission Controls -->
            <div class="border-top pt-3 mt-3 d-flex flex-wrap justify-content-between align-items-end gap-3">
              <div class="d-flex flex-wrap align-items-end gap-2.5">
                <div><label class="form-label fw-semibold mb-1">From Date *</label><input type="date" class="form-control form-control-sm" name="startDate" value="${S.esc(v.startDate || '2026-11-27')}"></div>
                <div><label class="form-label fw-semibold mb-1">To Date *</label><input type="date" class="form-control form-control-sm" name="dueDate" value="${S.esc(v.dueDate)}"></div>
                <div>
                  <label class="form-label fw-semibold d-block mb-1">Allowed File Types *</label>
                  <div class="d-flex gap-1.5">
                    ${['PDF', 'DOCX', 'PPTX'].map((ft) => `<button type="button" class="filetype-pill-btn ${fileTypes.has(ft) ? 'active' : ''} am-ft-btn" data-ft="${ft}"><i class="bi ${fileTypes.has(ft) ? 'bi-check-circle-fill' : 'bi-circle'}"></i>${ft}</button>`).join('')}
                  </div>
                </div>
                <label class="form-check form-switch mb-1 ms-1 cursor-pointer">
                  <input class="form-check-input" type="checkbox" name="allowLateSubmissions" ${v.allowLateSubmissions ? 'checked' : ''}>
                  <span class="fw-semibold">Allow Late Submissions</span>
                </label>
                <label class="form-check form-switch mb-1 cursor-pointer">
                  <input class="form-check-input" type="checkbox" name="attemptsAllowed" ${v.attemptsAllowed ? 'checked' : ''}>
                  <span class="fw-semibold">Attempts Allowed</span>
                </label>
              </div>
              <div class="d-flex gap-2 ms-auto">
                <button class="btn btn-navy btn-sm px-3 fw-semibold" type="submit" data-status="Published">Assign</button>
                <button class="btn btn-secondary btn-sm px-3 fw-semibold" type="button" id="amSaveDraftBtn">Save Draft</button>
              </div>
            </div>
          </form>`,
          '',
          'modal-xl'
        );

        renderRubricPanel();
        document.getElementById('amManageRubric').onclick = () => { showRubricForm = !showRubricForm; renderRubricPanel(); };
        document.getElementById('amAttachIn').onchange = (e) => { if (e.target.files[0]) document.getElementById('amAttachLbl').textContent = e.target.files[0].name; };
        document.querySelector('.am-fmt-b').onclick = () => { const el = document.getElementById('amInstrTxt'); el.value += ' **key point**'; };
        document.querySelector('.am-fmt-i').onclick = () => { const el = document.getElementById('amInstrTxt'); el.value += ' *note*'; };
        document.querySelector('.am-fmt-ul').onclick = () => { const el = document.getElementById('amInstrTxt'); el.value += (el.value ? '\n' : '') + '• '; };

        document.querySelectorAll('.am-ft-btn').forEach((b) => (b.onclick = () => {
          const ft = b.dataset.ft;
          if (fileTypes.has(ft)) fileTypes.delete(ft); else fileTypes.add(ft);
          b.classList.toggle('active', fileTypes.has(ft));
          const ic = b.querySelector('i');
          if (ic) ic.className = `bi ${fileTypes.has(ft) ? 'bi-check-circle-fill' : 'bi-circle'}`;
        }));

        const saveAssessment = (targetStatus) => {
          const form = document.getElementById('amForm');
          const fd = Object.fromEntries(new FormData(form).entries());
          if (!fd.title || !fd.title.trim()) {
            S.toast('Title Required', 'Please enter an Assessment Title.', 'warning');
            return;
          }
          const item = Object.assign({}, v, {
            title: fd.title.trim(),
            assessmentType: fd.assessmentType,
            totalMarks: Number(fd.totalMarks) || 100,
            groupName: fd.groupName,
            dimension: fd.dimension,
            coLevel: fd.coLevel,
            instructions: fd.instructions,
            videoLink: fd.videoLink,
            startDate: fd.startDate,
            dueDate: fd.dueDate,
            allowedFileTypes: Array.from(fileTypes),
            allowLateSubmissions: !!form.allowLateSubmissions.checked,
            attemptsAllowed: !!form.attemptsAllowed.checked,
            rubric: rubricList,
            status: targetStatus,
          });
          if (isEdit) S.state.assessments = S.state.assessments.map((x) => (x.id === v.id ? item : x));
          else S.state.assessments.unshift(item);
          S.pushActivity(isEdit ? 'Assessment updated' : `Assessment ${targetStatus.toLowerCase()}`, `${course.subjectCode}: ${item.title}`, S.state.currentUser.name);
          S.save();
          S.closeModal();
          S.toast(targetStatus === 'Draft' ? 'Saved as Draft' : 'Assessment Assigned', item.title);
          rerender();
        };

        document.getElementById('amForm').onsubmit = (e) => { e.preventDefault(); saveAssessment('Published'); };
        document.getElementById('amSaveDraftBtn').onclick = () => saveAssessment('Draft');
      };

      document.getElementById('amCreateBtn').onclick = () => openAsmtModal(null);
      container.querySelectorAll('.am-edit').forEach((b) => (b.onclick = () => openAsmtModal(S.state.assessments.find((x) => x.id === b.dataset.id))));
      container.querySelectorAll('.am-del').forEach((b) => (b.onclick = () => {
        if (!confirm('Delete this assessment?')) return;
        S.state.assessments = S.state.assessments.filter((x) => x.id !== b.dataset.id);
        S.save(); S.toast('Assessment Deleted', '', 'info'); rerender();
      }));
      container.querySelectorAll('.am-status-tog').forEach((b) => (b.onclick = () => {
        const a = S.state.assessments.find((x) => x.id === b.dataset.id);
        if (!a) return;
        a.status = a.status === 'Published' ? 'Draft' : a.status === 'Draft' ? 'Completed' : 'Published';
        S.save(); S.toast('Status Updated', `${a.title} → ${a.status}`); rerender();
      }));
      container.querySelectorAll('.am-roster-btn').forEach((b) => (b.onclick = () => {
        const a = S.state.assessments.find((x) => x.id === b.dataset.id);
        S.openModal(
          `Student Roster — ${a?.title || course.subjectCode}`,
          `Connected enrolled students (${progRows.length} tracked)`,
          progRows.map((p) => `<div class="border rounded-3 p-2.5 mb-2 small d-flex justify-content-between align-items-center"><div><strong>${S.esc(p.studentName)}</strong> <span class="font-monospace text-primary">(${p.studentId})</span></div><span class="badge bg-primary-subtle text-primary">Score: ${p.assessmentScore}%</span></div>`).join('') || '<p class="text-muted small mb-0">No tracked student records yet.</p>',
          '',
          'modal-md'
        );
      }));
    },
  };

  global.ProfessorModule = ProfessorModule;
})(window);
