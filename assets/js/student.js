(function (global) {
  const S = global.EduStore;

  const StudentModule = {
    activeCourseCode: 'MB25C07',
    activeSemesterTab: 2,
    activeWorkspaceTab: 'materials', // 'materials' | 'upload' | 'assistant' | 'studio' | 'assessments'
    activeTopicId: 'top-aor-2',
    expandedUnits: {},
    sidebarSearchOpen: false,
    sidebarSearchQuery: '',
    viewerPage: 1,
    viewerZoom: 100,
    studyScope: 'topic', // 'topic' | 'unit' | 'book'
    uploadAttachType: 'PDF',
    uploadFileMeta: null,
    courseChatHistories: {},
    activeStudioTool: 'audio', // 'audio' | 'video' | 'mindmap' | 'flashcards' | 'reports' | 'presentation' | 'quiz'
    studioSelectedIds: {},
    studioHistoryOpen: false,
    pqState: {},
    flashcardIdx: 0,
    flashcardFlipped: false,
    videoSlideIdx: 0,
    videoPlaying: false,
    audioPlaying: false,
    courseTimerSeconds: {},
    _timerInterval: null,

    navItems() {
      return [];
    },

    render(pageId, container, rerender) {
      if (pageId === 'course-learning' || pageId === 'topic-learning') {
        return this.learningWorkspace(container, rerender);
      }
      this.stopCourseTimer();
      return this.dashboard(container, rerender);
    },

    stopCourseTimer() {
      if (this._timerInterval) {
        clearInterval(this._timerInterval);
        this._timerInterval = null;
      }
    },

    formatDurationClock(totalSec) {
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
    },

    startCourseTimer(code) {
      if (this.courseTimerSeconds[code] === undefined) {
        this.courseTimerSeconds[code] = 4521; // 01:15:21 realistic active course time
      }
      this.stopCourseTimer();
      this._timerInterval = setInterval(() => {
        this.courseTimerSeconds[code] = (this.courseTimerSeconds[code] || 0) + 1;
        const el = document.getElementById('slwCourseTimer');
        if (el) el.textContent = this.formatDurationClock(this.courseTimerSeconds[code]);
      }, 1000);
    },

    me() {
      return (
        S.state.students.find((s) => s.studentId === S.state.currentUser.staffOrStudentId) ||
        S.state.students[0]
      );
    },

    enrolledCourses() {
      const me = this.me();
      return S.state.courses.filter(
        (c) =>
          c.status === 'Published' &&
          (c.programmeCode === me.programmeCode ||
            (c.sharedAccessProgrammes || []).includes(me.programmeCode))
      );
    },

    getActiveTopicTitle() {
      const course = S.state.courses.find((c) => c.subjectCode === this.activeCourseCode);
      if (!course) return '';
      for (const u of course.units) {
        const found = u.topics.find((t) => t.id === this.activeTopicId);
        if (found) return found.title;
      }
      return course.units[0]?.topics[0]?.title || '';
    },

    courseMetrics(course) {
      const me = this.me();
      const allTopics = course.units.flatMap((u) =>
        u.topics.map((t) => ({ unitId: u.id, unitNumber: u.unitNumber, unitTitle: u.title, topic: t }))
      );
      const rec = S.state.studentProgress.find(
        (p) => p.studentId === me.studentId && p.subjectCode === course.subjectCode
      );
      const completedIds = rec ? rec.completedTopicIds : [];
      const completedCount = allTopics.filter((x) => completedIds.includes(x.topic.id)).length;
      const totalCount = allTopics.length;
      const pct = Math.round((completedCount / Math.max(1, totalCount)) * 100);
      const nextPendingEntry = allTopics.find((x) => !completedIds.includes(x.topic.id)) || null;
      return {
        allTopics,
        completedIds,
        completedCount,
        pendingCount: Math.max(0, totalCount - completedCount),
        totalCount,
        pct,
        nextPendingEntry,
        rec,
      };
    },

    getCurrentLearningUnit(course, m) {
      const activeEntry = m.allTopics.find((x) => x.topic.id === this.activeTopicId);
      if (activeEntry) return activeEntry.unitId;
      if (m.nextPendingEntry) return m.nextPendingEntry.unitId;
      return course.units[0]?.id || null;
    },

    saveLearningPosition(course, topicId) {
      if (!course || !topicId) return;
      S.state.coursePositions = S.state.coursePositions || {};
      S.state.coursePositions[course.subjectCode] = { topicId, tab: this.activeWorkspaceTab };
      const me = this.me();
      const rec = S.state.studentProgress.find(
        (p) => p.studentId === me.studentId && p.subjectCode === course.subjectCode
      );
      const tpEntry = course.units.flatMap((u) => u.topics).find((t) => t.id === topicId);
      if (rec && tpEntry) rec.lastAccessedTopic = tpEntry.title;
      S.save();
    },

    openCourse(code, category = 'materials', sub = null) {
      this.activeCourseCode = code;
      if (category === 'assessments') this.activeWorkspaceTab = 'assessments';
      else if (category === 'ai-practice') {
        if (sub === 'tutor') this.activeWorkspaceTab = 'assistant';
        else {
          this.activeWorkspaceTab = 'studio';
          this.activeStudioTool = sub === 'flashcards' ? 'flashcards' : sub === 'video' ? 'video' : 'quiz';
        }
      } else if (category === 'upload') this.activeWorkspaceTab = 'upload';
      else this.activeWorkspaceTab = 'materials';

      const course = S.state.courses.find((c) => c.subjectCode === code) || this.enrolledCourses()[0];
      if (course) {
        const m = this.courseMetrics(course);
        const saved = S.state.coursePositions?.[code];
        if (saved && m.allTopics.some((x) => x.topic.id === saved.topicId)) {
          this.activeTopicId = saved.topicId;
        } else {
          this.activeTopicId = m.nextPendingEntry?.topic.id || m.allTopics[0]?.topic.id || null;
        }
        const curUnitId = this.getCurrentLearningUnit(course, m);
        this.expandedUnits = curUnitId ? { [curUnitId]: true } : {};
        this.viewerPage = 1;
      }
      global.EduApp.navigate('course-learning');
    },

    openTopic(code, topicId) {
      this.activeCourseCode = code;
      this.activeTopicId = topicId;
      this.viewerPage = 1;
      const course = S.state.courses.find((c) => c.subjectCode === code);
      if (course) {
        const entryUnit = course.units.find((u) => u.topics.some((t) => t.id === topicId));
        if (entryUnit) this.expandedUnits = { [entryUnit.id]: true };
        this.saveLearningPosition(course, topicId);
      }
      global.EduApp.navigate('course-learning');
    },

    continueLastActive() {
      const code = this.activeCourseCode || 'MB25C07';
      const course = S.state.courses.find((c) => c.subjectCode === code) || this.enrolledCourses()[0];
      if (!course) return;
      this.openCourse(course.subjectCode, 'materials');
    },

    openProfileModal() {
      const me = this.me();
      S.openModal(
        'Student Profile',
        `${me.studentId} · ${me.programmeCode}`,
        `
        <div class="row g-3 small mb-3">
          <div class="col-6"><span class="text-muted">Full Name</span><div class="fw-bold">${S.esc(me.name)}</div></div>
          <div class="col-6"><span class="text-muted">Email</span><div class="fw-semibold">${S.esc(me.email)}</div></div>
          <div class="col-6"><span class="text-muted">Programme</span><div class="fw-semibold">${S.esc(me.programmeCode)} (${S.esc(me.departmentName)})</div></div>
          <div class="col-6"><span class="text-muted">Batch & Semester</span><div class="fw-semibold">${S.esc(me.batch)} · Sem ${me.semester} (Sec ${S.esc(me.section)})</div></div>
        </div>
        <div class="border-top pt-3 small">
          <div class="fw-bold mb-2">Earned & In-Progress Certificates</div>
          ${S.state.certificates.map((c) => `<div class="d-flex justify-content-between align-items-center py-1"><span><i class="bi bi-award text-warning me-1"></i>${S.esc(c.title)} (${S.esc(c.subjectCode)})</span>${S.badgeHtml(c.status)}</div>`).join('')}
        </div>`,
        '',
        'modal-md'
      );
    },

    toggleTopicDone(course, topicId, topicTitle) {
      const me = this.me();
      const totalCount = course.units.reduce((a, u) => a + u.topics.length, 0);
      let prog = S.state.studentProgress.find(
        (p) => p.studentId === me.studentId && p.subjectCode === course.subjectCode
      );
      if (!prog) {
        prog = {
          studentId: me.studentId,
          studentName: me.name,
          programmeCode: me.programmeCode,
          subjectCode: course.subjectCode,
          subjectName: course.subjectName,
          completedTopicIds: [],
          totalTopics: totalCount,
          assessmentScore: 78,
          weakTopics: [],
          lastAccessedTopic: topicTitle,
        };
        S.state.studentProgress.push(prog);
      }
      if (prog.completedTopicIds.includes(topicId)) {
        prog.completedTopicIds = prog.completedTopicIds.filter((x) => x !== topicId);
        S.toast('Topic Marked Pending', topicTitle, 'info');
      } else {
        prog.completedTopicIds.push(topicId);
        S.toast('Topic Completed!', `${course.subjectCode}: ${topicTitle}`);
      }
      prog.totalTopics = totalCount;
      prog.lastAccessedTopic = topicTitle;
      S.save();
    },

    isTopicWeak(m, topicTitle) {
      const weak = m.rec?.weakTopics || [];
      if (!weak.length) return false;
      const tl = String(topicTitle || '').toLowerCase();
      return weak.some((w) => {
        const wl = w.toLowerCase();
        return tl.includes(wl) || wl.split(/[\s,&()]+/).some((tok) => tok.length > 4 && tl.includes(tok));
      });
    },

    courseMaterialsPool(course) {
      const approved = (S.state.contentItems || [])
        .filter((c) => c.subjectCode === course.subjectCode && c.status === 'Published')
        .map((c, idx) => ({
          id: c.id,
          title: c.title,
          fileName: `${course.subjectCode}_${(c.topic || c.title).replace(/[^a-z0-9]+/gi, '_').slice(0, 32)}.pdf`,
          type: c.contentType || 'PDF',
          size: `${32 + idx * 14}.4 KB`,
          hours: `${Math.max(1, idx + 2)} hr`,
          status: 'Published',
          body: c.body,
          topic: c.topic,
        }));
      const uploaded = ((S.state.studentResources || []).filter((r) => r.subjectCode === course.subjectCode))
        .map((r) => ({
          id: r.id,
          title: r.title,
          fileName: r.fileName || r.url || `${course.subjectCode}_Student_Upload.pdf`,
          type: r.type,
          size: r.size || '142 KB',
          hours: `${r.hours || 1} hr`,
          status: r.status || 'Pending Review',
          body: `Student uploaded ${r.type} resource mapped to ${r.prerequisiteTopic || course.subjectName}.`,
          topic: r.prerequisiteTopic,
        }));
      const books = (S.state.referenceBooks || [])
        .filter((b) => b.subjectCode === course.subjectCode)
        .map((b) => ({
          id: b.id,
          title: `${b.title} (${b.chapter})`,
          fileName: b.fileName || `${b.subjectCode}_Ref.pdf`,
          type: 'Reference Book',
          size: '48.2 KB',
          hours: '3 hr',
          status: 'Published',
          body: `${b.author} (${b.edition}) — ${b.sampleExcerpt}`,
          topic: b.unit,
        }));
      return [...approved, ...uploaded, ...books];
    },

    // =========================================================================
    // STUDENT DASHBOARD
    // =========================================================================
    dashboard(container, rerender) {
      const me = this.me();
      const courses = this.enrolledCourses();
      const stats = courses.map((c) => ({ course: c, m: this.courseMetrics(c) }));
      const totalCompleted = stats.reduce((acc, s) => acc + s.m.completedCount, 0);
      const totalTopics = stats.reduce((acc, s) => acc + s.m.totalCount, 0);
      const overallPct = Math.round((totalCompleted / Math.max(1, totalTopics)) * 100);

      const courseCodes = courses.map((c) => c.subjectCode);
      const upcomingAssessments = S.state.assessments.filter(
        (a) => courseCodes.includes(a.subjectCode) && a.status !== 'Completed'
      );
      const pendingAssignments = S.state.assignments.filter(
        (a) => courseCodes.includes(a.subjectCode) && a.submissionStatus === 'Pending'
      );
      const myNotifs = S.state.notifications.filter(
        (n) => n.role === 'student' || n.role === 'all'
      );

      container.innerHTML = `
        <section class="welcome-strip px-3 px-sm-4 py-3 mb-3">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <h4 class="fw-bold mb-1.5" style="font-size:1.25rem;">Welcome back, ${S.esc(me.name)}</h4>
              <div class="d-flex flex-wrap align-items-center gap-1.5" style="font-size:12px;">
                <span class="badge bg-light text-dark border fw-semibold">Reg No: ${S.esc(me.studentId)}</span>
                <span class="badge bg-light text-dark border fw-semibold">${S.esc(me.programmeCode)} · Batch ${S.esc(me.batch || '2025')}</span>
                <span class="badge bg-light text-dark border fw-semibold">AY ${S.esc(me.academicYear)}</span>
                <span class="badge bg-primary-subtle text-primary fw-semibold">Semester ${me.semester}</span>
              </div>
            </div>
            <button class="btn btn-primary px-3.5 btn-compact-action gap-2" id="dashContinueBtn">
              <i class="bi bi-play-circle"></i>
              <span>Continue Learning</span>
            </button>
          </div>
        </section>

        <section class="mb-3">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2.5">
            <div>
              <h5 class="fw-bold mb-0" style="font-size:1.08rem;">My Courses</h5>
              <span class="text-muted" style="font-size:12.5px;">Click Continue Learning on any course to open your interactive workspace (${courses.length} enrolled · ${overallPct}% overall)</span>
            </div>
            <div class="segmented-nav" role="tablist" aria-label="Semester Tabs">
              ${['All', ...Array.from(new Set(courses.map((c) => c.semester))).sort((a, b) => a - b)].map((sem) => {
                const isActive = String(this.activeSemesterTab) === String(sem);
                const countForSem = sem === 'All' ? courses.length : courses.filter((c) => c.semester === sem).length;
                return `
                  <button class="segmented-btn ${isActive ? 'active' : ''} sem-tab-btn" style="padding:0.36rem 0.78rem;font-size:0.78rem;" data-sem="${sem}" role="tab">
                    <span>${sem === 'All' ? 'All Semesters' : `Semester ${sem}`}</span>
                    <span class="badge ${isActive ? 'bg-white bg-opacity-25 text-white' : 'bg-white text-dark border'} rounded-pill" style="font-size:10px;">${countForSem}</span>
                  </button>`;
              }).join('')}
            </div>
          </div>

          <div class="row g-3">
            ${stats
              .filter(({ course }) => this.activeSemesterTab === 'All' || String(course.semester) === String(this.activeSemesterTab))
              .map(({ course, m }) => {
              const avgScore = m.rec ? m.rec.assessmentScore : 80;
              const weakList = m.rec?.weakTopics || [];
              const unitCountLabel = `${course.units.length} ${course.units.length === 1 ? 'Unit' : 'Units'}`;
              return `
                <div class="col-12 col-md-6 col-lg-4">
                  <div class="saas-card saas-card-hover course-card-compact h-100 d-flex flex-column justify-content-between gap-2">
                    <div>
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1.5">
                        <div class="d-flex align-items-center gap-2">
                          <span class="badge bg-primary-subtle text-primary font-monospace" style="font-size:11.5px;">${S.esc(course.subjectCode)}</span>
                          <span class="text-muted" style="font-size:12px;">Sem ${course.semester} · ${unitCountLabel}</span>
                        </div>
                        <span class="status-pill ${avgScore >= 80 ? 'status-success' : 'status-neutral'}" style="font-size:11.5px;padding:0.15rem 0.55rem;">Score: ${avgScore}%</span>
                      </div>
                      <div class="d-flex justify-content-between align-items-start gap-2">
                        <div class="min-w-0">
                          <h6 class="fw-bold mb-0.5 cursor-pointer open-crs course-card-title text-truncate" data-code="${course.subjectCode}">${S.esc(course.subjectName)}</h6>
                          <div class="text-muted" style="font-size:13px;"><i class="bi bi-person me-1"></i>${S.esc(course.professorName)}</div>
                        </div>
                        <div class="text-end shrink-0">
                          <div class="fw-bold course-pct-text ${m.pct === 100 ? 'text-success' : ''}">${m.pct}%</div>
                          <div class="text-muted" style="font-size:11px;">Complete</div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div class="d-flex justify-content-between align-items-center mb-1" style="font-size:12.5px;">
                        <span><strong class="text-success">${m.completedCount}</strong> of <strong>${m.totalCount}</strong> topics</span>
                        <span class="text-muted">${m.pendingCount} pending</span>
                      </div>
                      <div class="progress w-100 mb-2" style="height:7px;">
                        <div class="progress-bar ${m.pct === 100 ? 'bg-success' : 'bg-primary'}" style="width:${m.pct}%"></div>
                      </div>
                      ${weakList.length ? `
                        <div class="small fw-semibold text-truncate" style="color:#dc2626;">
                          <i class="bi bi-exclamation-triangle me-1"></i>Focus: ${S.esc(weakList[0])}
                        </div>
                      ` : `
                        <div class="small text-success fw-semibold">
                          <i class="bi bi-check-circle me-1"></i>On Track
                        </div>
                      `}
                    </div>

                    <div class="d-flex gap-2">
                      <button class="btn btn-navy btn-compact-action flex-grow-1 gap-1.5 open-crs" data-code="${course.subjectCode}">
                        <span>Continue Learning</span>
                        <i class="bi bi-arrow-right"></i>
                      </button>
                      <button class="btn btn-outline-secondary btn-compact-action px-3 open-crs-cat" data-code="${course.subjectCode}" data-cat="assessments">
                        Assessments
                      </button>
                    </div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </section>

        <section class="row g-3" id="dashboardActionGrid">
          <div class="col-lg-4">
            <div class="saas-card p-3 h-100 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-center mb-2.5">
                <h6 class="fw-bold mb-0">Upcoming Assessments</h6>
                <span class="badge bg-light text-dark border">${upcomingAssessments.length}</span>
              </div>
              <div class="vstack gap-2 flex-grow-1" style="font-size:13px;">
                ${upcomingAssessments.slice(0, 3).map((a) => `
                  <div class="notif-card-clean p-2.5">
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                      <div class="d-flex align-items-center gap-1.5">
                        <span class="font-monospace fw-bold text-primary" style="font-size:12px;">${S.esc(a.subjectCode)}</span>
                        ${S.badgeHtml(a.status)}
                      </div>
                      <button class="btn btn-primary btn-list-action open-crs-cat" data-code="${a.subjectCode}" data-cat="assessments">Open</button>
                    </div>
                    <div class="fw-semibold">${S.esc(a.title)}</div>
                    <div class="text-muted mt-1" style="font-size:12px;"><i class="bi bi-calendar-event me-1"></i>Due ${a.dueDate} · ${a.durationMinutes} min · ${a.totalMarks} marks</div>
                  </div>
                `).join('') || '<p class="text-muted small mb-0">No upcoming assessments.</p>'}
              </div>
            </div>
          </div>

          <div class="col-lg-4">
            <div class="saas-card p-3 h-100 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-center mb-2.5">
                <h6 class="fw-bold mb-0">Pending Assignments</h6>
                <span class="badge bg-light text-dark border">${pendingAssignments.length}</span>
              </div>
              <div class="vstack gap-2 flex-grow-1" style="font-size:13px;">
                ${pendingAssignments.slice(0, 3).map((a) => `
                  <div class="notif-card-clean p-2.5">
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                      <div class="d-flex align-items-center gap-1.5">
                        <span class="font-monospace fw-bold text-primary" style="font-size:12px;">${S.esc(a.subjectCode)}</span>
                        ${S.badgeHtml(a.submissionStatus)}
                      </div>
                      <button class="btn btn-primary btn-list-action open-crs-cat" data-code="${a.subjectCode}" data-cat="assessments">Submit</button>
                    </div>
                    <div class="fw-semibold">${S.esc(a.title)}</div>
                    <div class="text-muted mt-1" style="font-size:12px;"><i class="bi bi-calendar-check me-1"></i>Due ${a.dueDate} · Max ${a.maxMarks} marks</div>
                  </div>
                `).join('') || '<p class="text-muted small mb-0">All assignments submitted!</p>'}
              </div>
            </div>
          </div>

          <div class="col-lg-4">
            <div class="saas-card p-3 h-100 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-center mb-2.5">
                <h6 class="fw-bold mb-0"><i class="bi bi-stars text-primary me-1"></i>AI Study Recommendations</h6>
                <span class="badge bg-light text-dark border">${S.state.recommendations.slice(0, 3).length}</span>
              </div>
              <div class="vstack gap-2 flex-grow-1" style="font-size:13px;">
                ${S.state.recommendations.slice(0, 3).map((rec) => `
                  <div class="notif-card-clean p-2.5">
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                      <div class="d-flex align-items-center gap-1.5">
                        <span class="font-monospace fw-bold text-primary" style="font-size:12px;">${S.esc(rec.subjectCode)}</span>
                        <span class="status-pill status-warning" style="font-size:10.5px;padding:0.12rem 0.5rem;">${S.esc(rec.tag || rec.priority || 'Focus')}</span>
                      </div>
                      <button class="btn btn-primary btn-list-action dash-rec-go" data-code="${rec.subjectCode}" data-cat="${rec.cat || 'materials'}" data-sub="${rec.sub || 'materials'}">${S.esc(rec.cta || 'Open')}</button>
                    </div>
                    <div class="fw-semibold">${S.esc(rec.triggerReason)}</div>
                    <div class="text-muted mt-1" style="font-size:12px;"><i class="bi bi-book me-1"></i>${S.esc(rec.subjectName)} · ${S.esc(rec.unit)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </section>`;

      document.getElementById('dashContinueBtn').onclick = () => this.continueLastActive();
      container.querySelectorAll('.sem-tab-btn').forEach((b) => (b.onclick = () => {
        this.activeSemesterTab = b.dataset.sem === 'All' ? 'All' : Number(b.dataset.sem);
        rerender();
      }));
      container.querySelectorAll('.open-crs').forEach((b) => (b.onclick = () => this.openCourse(b.dataset.code, 'materials')));
      container.querySelectorAll('.open-crs-cat').forEach((b) => (b.onclick = () => this.openCourse(b.dataset.code, b.dataset.cat)));
      container.querySelectorAll('.dash-rec-go').forEach((b) => (b.onclick = () => this.openCourse(b.dataset.code, b.dataset.cat, b.dataset.sub)));
    },

    // =========================================================================
    // STUDENT LEARNING WORKSPACE (5-Tab Design Flow Matching Screenshots)
    // =========================================================================
    learningWorkspace(container, rerender) {
      const course =
        S.state.courses.find((c) => c.subjectCode === this.activeCourseCode) ||
        this.enrolledCourses()[0];
      const subject = S.state.subjects.find((s) => s.code === course.subjectCode);
      const m = this.courseMetrics(course);

      if (!this.activeTopicId || !m.allTopics.some((x) => x.topic.id === this.activeTopicId)) {
        this.activeTopicId = m.nextPendingEntry?.topic.id || m.allTopics[0]?.topic.id || null;
      }
      if (!course.units.some((u) => this.expandedUnits[u.id])) {
        const curUnitId = this.getCurrentLearningUnit(course, m);
        this.expandedUnits = curUnitId ? { [curUnitId]: true } : {};
      }
      const activeEntry =
        m.allTopics.find((x) => x.topic.id === this.activeTopicId) || m.allTopics[0];
      const materials = this.courseMaterialsPool(course);

      this.startCourseTimer(course.subjectCode);

      const tabs = [
        { id: 'materials', label: 'Materials view', icon: 'bi-file-earmark-text' },
        { id: 'upload', label: 'Upload resources', icon: 'bi-cloud-upload' },
        { id: 'assistant', label: 'AI Assistant', icon: 'bi-chat-square-text' },
        { id: 'studio', label: 'AI Studio', icon: 'bi-stars' },
        { id: 'assessments', label: 'Completed Assessments', icon: 'bi-card-checklist' },
        { id: 'old-papers', label: 'Old Question Papers', icon: 'bi-archive' },
      ];

      let tabContentHtml = '';
      if (this.activeWorkspaceTab === 'materials') {
        tabContentHtml = this.renderMaterialsViewTab(course, subject, m, activeEntry, materials);
      } else if (this.activeWorkspaceTab === 'upload') {
        tabContentHtml = this.renderUploadResourcesTab(course, m);
      } else if (this.activeWorkspaceTab === 'assistant') {
        tabContentHtml = this.renderAiAssistantTab(course, activeEntry);
      } else if (this.activeWorkspaceTab === 'studio') {
        tabContentHtml = this.renderAiStudioTab(course, m, activeEntry, materials);
      } else if (this.activeWorkspaceTab === 'assessments') {
        tabContentHtml = this.renderCompletedAssessmentsTab(course, m);
      } else {
        tabContentHtml = this.renderOldQuestionPapersTab(course);
      }

      const sq = this.sidebarSearchQuery.trim().toLowerCase();

      container.innerHTML = `
        <!-- Top Workspace Header Bar -->
        <div class="slw-top-bar">
          <div>
            <h4 class="fw-bold font-display mb-0 text-uppercase" style="color:#1c2029;letter-spacing:-0.01em;">
              ${S.esc(course.subjectName)} (${S.esc(course.subjectCode)})
            </h4>
            <small class="text-muted">${S.esc(course.programmeCode)} · Batch 2025 · Faculty: ${S.esc(course.professorName)} · <strong>${m.pct}% Complete</strong> (${m.completedCount}/${m.totalCount} topics)</small>
          </div>
          <div class="d-flex align-items-center gap-2">
            <div class="slw-timer-chip">
              <i class="bi bi-clock text-primary"></i>
              <div class="lh-1">
                <div class="text-muted" style="font-size:9.5px;">Time on Course</div>
                <div class="fw-bold font-monospace small" id="slwCourseTimer">${this.formatDurationClock(this.courseTimerSeconds[course.subjectCode] || 4521)}</div>
              </div>
            </div>
            <button class="btn btn-back-gray btn-sm px-3" id="slwBackBtn">Back</button>
          </div>
        </div>

        <!-- Split Workspace: Persistent Left Course Content + Right 5-Tab Workspace -->
        <div class="slw-grid">
          <!-- LEFT: Course Content Sidebar -->
          <aside class="slw-sidebar-card">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold mb-0">Course Content</h6>
              <button class="btn btn-sm btn-light border-0 p-1 text-muted" id="slwToggleSearch" title="Filter Syllabus Topics"><i class="bi bi-search"></i></button>
            </div>

            ${this.sidebarSearchOpen ? `
              <div class="mb-2">
                <input type="text" class="form-control form-control-sm" id="slwSearchInput" value="${S.esc(this.sidebarSearchQuery)}" placeholder="Search unit or topic...">
              </div>` : ''}

            <button type="button" id="slwCourseBookBtn" class="slw-book-trigger ${this.studyScope === 'book' ? 'active' : ''} mb-2" title="Click to view Overall Scanned Book Content">
              <span class="fw-bold text-uppercase text-truncate" style="font-size:11.5px;"><i class="bi bi-book-half text-primary me-1.5"></i>${S.esc(course.subjectName)} (${S.esc(course.subjectCode)})</span>
              <span class="badge ${this.studyScope === 'book' ? 'bg-primary text-white' : 'bg-white text-dark border'} shrink-0" style="font-size:10px;">${String(course.units.length).padStart(2, '0')}</span>
            </button>

            <div class="slw-sidebar-scroll">
              ${course.units.map((u) => {
                const visibleTopics = sq
                  ? u.topics.filter((t) => t.title.toLowerCase().includes(sq) || u.title.toLowerCase().includes(sq))
                  : u.topics;
                if (sq && !visibleTopics.length) return '';
                const doneCount = u.topics.filter((t) => m.completedIds.includes(t.id)).length;
                const totalMins = u.topics.reduce((acc, t) => acc + (t.duration || 25), 0);
                const hrs = Math.floor(totalMins / 60);
                const mins = totalMins % 60;
                const durStr = hrs ? `${hrs} hr${mins ? ` ${mins} min` : ''}` : `${mins} min`;
                const isOpen = sq ? true : !!this.expandedUnits[u.id];
                const isActiveUnit = activeEntry && activeEntry.unitId === u.id;
                return `
                  <div class="slw-unit-box ${isActiveUnit ? 'active-unit' : ''}">
                    <button type="button" class="slw-unit-head slw-unit-toggle" data-uid="${u.id}">
                      <div class="min-w-0">
                        <div class="fw-bold small lh-sm mb-1">${S.esc(u.title)}</div>
                        <div class="text-muted" style="font-size:11px;">
                          <i class="bi bi-journal-text me-1"></i>${doneCount} / ${u.topics.length} &nbsp;|&nbsp; <i class="bi bi-clock me-1"></i>${durStr}
                        </div>
                      </div>
                      <div class="d-flex align-items-center gap-1.5 shrink-0">
                        <span class="badge bg-white text-dark border" style="font-size:10px;">${u.topics.length}</span>
                        <i class="bi ${isOpen ? 'bi-chevron-up' : 'bi-chevron-down'} small text-muted"></i>
                      </div>
                    </button>
                    ${isOpen ? `
                      <div>
                        ${visibleTopics.map((tp, tIdx) => {
                          const isSelected = activeEntry && activeEntry.topic.id === tp.id;
                          const isDone = m.completedIds.includes(tp.id);
                          const isWeak = this.isTopicWeak(m, tp.title);
                          return `
                            <div class="slw-topic-item ${isSelected ? 'active' : ''}" role="button" tabindex="0" data-tid="${tp.id}">
                              <div class="min-w-0 flex-grow-1">
                                <div class="small ${isSelected ? 'fw-semibold text-primary' : 'text-dark'} lh-sm mb-1">
                                  ${u.unitNumber}.${tIdx + 1} ${S.esc(tp.title)}
                                </div>
                                <div class="d-flex flex-wrap align-items-center gap-1.5" style="font-size:11px;">
                                  <span class="text-muted"><i class="bi bi-clock me-1"></i>${tp.duration || 25} min</span>
                                  ${isWeak ? `<span class="badge bg-danger-subtle text-danger" style="font-size:9.5px;">Weak</span><button type="button" class="btn btn-outline-success btn-sm py-0 px-1.5 slw-retest-btn" data-tid="${tp.id}" style="font-size:9.5px;">Re-Test</button>` : ''}
                                </div>
                              </div>
                              <div class="pt-0.5 shrink-0">
                                <i class="bi ${isDone ? 'bi-check-circle-fill text-success' : 'bi-circle text-muted'}"></i>
                              </div>
                            </div>`;
                        }).join('')}
                      </div>` : ''}
                  </div>`;
              }).join('')}
            </div>

            <button type="button" class="btn btn-outline-dark btn-sm w-100 mt-2 fw-semibold" id="slwDownloadSyllabus">
              <i class="bi bi-download me-1"></i>Download Syllabus
            </button>
          </aside>

          <!-- RIGHT: 5-Tab Workspace -->
          <section class="slw-main-card">
            <nav class="slw-tabs-bar" aria-label="Student Course Tabs">
              ${tabs.map((t) => `
                <button type="button" class="slw-tab-btn ${this.activeWorkspaceTab === t.id ? 'active' : ''}" data-tab="${t.id}">
                  <i class="bi ${t.icon}"></i>
                  <span>${t.label}</span>
                </button>
              `).join('')}
            </nav>

            <div id="slwTabBody">${tabContentHtml}</div>
          </section>
        </div>`;

      this.bindWorkspaceEvents(container, course, subject, m, activeEntry, materials, () =>
        this.learningWorkspace(container, rerender)
      );
    },

    // =========================================================================
    // TAB 1: MATERIALS VIEW (Reader + Materials Table + Personal Notes + AI Summary)
    // =========================================================================
    parseUnitPageBounds(unitChapter, course, uIdx) {
      const courseBook = (S.state.courseBooks || {})[course.subjectCode] || null;
      const match = String(unitChapter?.pages || '').match(/(\d+)\s*[–-]\s*(\d+)/);
      if (match) return { start: Number(match[1]), end: Number(match[2]) };
      const total = courseBook?.totalPages || 320;
      const per = Math.max(12, Math.floor(total / Math.max(1, course.units.length)));
      const start = uIdx * per + 1;
      const end = uIdx === course.units.length - 1 ? total : (uIdx + 1) * per;
      return { start, end };
    },

    buildUnitBookPagesHtml(course, activeEntry, courseBook, materials) {
      const unitNo = activeEntry.uIdx + 1;
      const unitChapter = courseBook?.chapters?.find((c) => Number(c.unitNumber) === unitNo) || null;
      const bounds = this.parseUnitPageBounds(unitChapter, course, activeEntry.uIdx);
      const topics = activeEntry.unit.topics || [];
      const totalSpan = Math.max(1, bounds.end - bounds.start + 1);

      const pagesHtml = [];
      for (let p = bounds.start; p <= bounds.end; p++) {
        const rel = p - bounds.start;
        const tIdx = topics.length
          ? Math.min(topics.length - 1, Math.floor((rel * topics.length) / totalSpan))
          : 0;
        const ut = topics[tIdx] || { title: activeEntry.unitTitle, notes: course.description, objectives: [], examples: [], definitions: [], summary: course.description };
        const topicStartPage = bounds.start + Math.floor((tIdx * totalSpan) / Math.max(1, topics.length));
        const isSectionStart = p === topicStartPage;
        const mode = rel % 4;
        const topicMats = (materials || []).filter((mt) => (mt.title + ' ' + mt.body).toLowerCase().includes(ut.title.toLowerCase().slice(0, 12)));
        const defItem = (ut.definitions || [])[rel % Math.max(1, (ut.definitions || []).length)] || null;
        const objItem = (ut.objectives || [])[rel % Math.max(1, (ut.objectives || []).length)] || ut.summary;

        let bodySlice = '';
        if (mode === 0) {
          bodySlice = `
            <p class="mb-1.5 text-dark">${S.esc(ut.notes)}</p>
            <div class="text-muted" style="font-size:11.5px;"><strong>Core Focus:</strong> ${S.esc(ut.summary)}</div>`;
        } else if (mode === 1) {
          bodySlice = `
            <div class="mb-1.5"><strong>Syllabus Objective &amp; Conceptual Framework:</strong> ${S.esc(objItem)}</div>
            ${defItem ? `<div class="bg-light rounded p-2 font-monospace text-dark" style="font-size:11.5px;"><strong>${S.esc(defItem.term)}:</strong> ${S.esc(defItem.definition)}</div>` : `<p class="mb-0 text-muted">${S.esc(ut.notes)}</p>`}`;
        } else if (mode === 2) {
          bodySlice = `
            <div class="bg-light rounded p-2 mb-1.5"><strong>Worked Managerial Example:</strong> ${S.esc((ut.examples && ut.examples[0]) || ut.summary)}</div>
            ${unitChapter?.keyFormulas ? `<div class="text-muted font-monospace" style="font-size:11px;"><strong>Model Formulation:</strong> ${S.esc(unitChapter.keyFormulas)}</div>` : ''}`;
        } else {
          bodySlice = `
            <p class="mb-1.5 text-dark"><strong>Textbook Integration (${S.esc(courseBook?.bookTitle || course.subjectName)}):</strong> ${S.esc(unitChapter?.summary || ut.notes)}</p>
            ${topicMats.length ? `<div class="text-primary" style="font-size:11px;"><i class="bi bi-paperclip me-1"></i>Linked Material: ${S.esc(topicMats[0].title)}</div>` : `<div class="text-muted" style="font-size:11px;">Review notes &amp; worked formulas for Page ${p} (${S.esc(ut.title)}).</div>`}`;
        }

        pagesHtml.push(`
          <article class="slw-book-page-sheet small" id="unitBookPage_${p}">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-1.5 mb-2 border-bottom">
              <div class="d-flex align-items-center gap-2 min-w-0">
                <span class="badge bg-primary text-white">Page ${p}</span>
                <span class="fw-bold text-dark text-truncate">${unitNo}.${tIdx + 1} ${S.esc(ut.title)}</span>
              </div>
              ${isSectionStart && ut.id ? `<button type="button" class="btn btn-secondary btn-sm py-0 px-2 fw-semibold slw-open-topic-page" data-tid="${ut.id}">Open Topic View</button>` : `<span class="text-muted font-monospace" style="font-size:11px;">pp. ${p} of ${bounds.end}</span>`}
            </div>
            ${bodySlice}
          </article>`);
      }

      const quickAnchors = topics.map((ut, idx) => {
        const pJump = bounds.start + Math.floor((idx * totalSpan) / Math.max(1, topics.length));
        return `<button type="button" class="btn btn-light border btn-sm py-0.5 px-2 slw-page-jump-btn" data-page="${pJump}" style="font-size:11px;">p.${pJump} · ${unitNo}.${idx + 1}</button>`;
      }).join('');

      return `
        <div class="text-center mb-3 pb-2 border-bottom">
          <h5 class="fw-bold mb-1 text-uppercase" style="color:#1c2029;">${S.esc(courseBook?.bookTitle || course.subjectName + ' Textbook')} — ${S.esc(activeEntry.unitTitle)}</h5>
          <div class="small fw-semibold text-primary">
            Displaying All Pages ${bounds.start}–${bounds.end} (${totalSpan} Book Pages · ${S.esc(courseBook?.author || course.professorName)})
          </div>
        </div>
        <div class="border rounded-3 p-2.5 bg-light small mb-3">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <span class="fw-semibold">Jump to Page (${bounds.start}–${bounds.end}):</span>
            <div class="d-inline-flex align-items-center gap-1.5">
              <input type="number" class="form-control form-control-sm" id="slwUnitPageJumpIn_${unitNo}" min="${bounds.start}" max="${bounds.end}" value="${bounds.start}" style="width:76px;">
              <button type="button" class="btn btn-primary btn-sm py-0.5 px-2.5 fw-semibold slw-unit-jump-go" data-in="slwUnitPageJumpIn_${unitNo}">Go</button>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-1">${quickAnchors}</div>
        </div>
        ${pagesHtml.join('')}`;
    },

    renderMaterialsViewTab(course, subject, m, activeEntry, materials) {
      const t = activeEntry.topic;
      const done = m.completedIds.includes(t.id);
      const scaleStyle = `font-size:${Math.max(85, Math.min(130, this.viewerZoom))}%;`;
      const savedNote = (S.state.personalNotes && S.state.personalNotes[t.id]) || '';
      const attempts = this.getAssessmentAttempts(course);
      const books = (S.state.referenceBooks || []).filter((b) => b.subjectCode === course.subjectCode);
      const courseBook = (S.state.courseBooks || {})[course.subjectCode] || null;
      const pendingTopics = m.pendingCount;
      const weakList = m.rec?.weakTopics || [];
      const avgScore = m.rec ? m.rec.assessmentScore : 80;

      const unitChapter = courseBook?.chapters?.find((c) => Number(c.unitNumber) === Number(activeEntry.uIdx + 1)) || null;
      const unitBounds = this.parseUnitPageBounds(unitChapter, course, activeEntry.uIdx);

      let pageBody = '';
      if (this.studyScope === 'book') {
        pageBody = `
          <div class="text-center mb-3 pb-2 border-bottom">
            <h5 class="fw-bold mb-1 text-uppercase" style="color:#1c2029;">${S.esc(courseBook ? courseBook.bookTitle : course.subjectName + ' — Complete Textbook')}</h5>
            <div class="small fw-semibold text-primary">
              Overall Scanned Book Content · ${S.esc(courseBook?.author || course.professorName)} · ${courseBook?.totalPages || 320} Pages
            </div>
          </div>
          <div class="border rounded-3 p-2.5 bg-light small mb-3">
            <strong>Overall Book Synthesis (${S.esc(course.subjectCode)}):</strong> ${S.esc(courseBook?.overallOverview || course.description)}
          </div>
          ${(courseBook?.chapters || course.units.map((u, i) => ({
            unitNumber: i + 1,
            unitTitle: u.title,
            pages: `Unit ${i + 1}`,
            summary: u.topics.map((tp) => tp.summary || tp.title).join('. '),
            keyFormulas: u.topics[0]?.definitions?.[0]?.definition || '',
            topicsMapped: u.topics.length,
          }))).map((ch) => `
            <div class="slw-book-chapter-card small">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1.5">
                <span class="fw-bold text-primary">${S.esc(ch.unitTitle)}</span>
                <div class="d-flex align-items-center gap-1.5">
                  <span class="badge bg-light text-dark border">${S.esc(ch.pages)} · ${ch.topicsMapped} Topics</span>
                  <button type="button" class="btn btn-primary btn-sm py-0 px-2 fw-semibold slw-book-jump-unit" data-uno="${ch.unitNumber}">Study Unit</button>
                </div>
              </div>
              <p class="mb-1.5 text-dark">${S.esc(ch.summary)}</p>
              ${ch.keyFormulas ? `<div class="bg-light rounded px-2 py-1 text-muted font-monospace" style="font-size:11px;"><strong>Key Model / Formula:</strong> ${S.esc(ch.keyFormulas)}</div>` : ''}
            </div>`).join('')}`;
      } else if (this.studyScope === 'unit') {
        pageBody = this.buildUnitBookPagesHtml(course, activeEntry, courseBook, materials);
      } else if (this.viewerPage === 1) {
        pageBody = `
          <div class="text-center mb-3 pb-2 border-bottom">
            <h5 class="fw-bold mb-1 text-uppercase" style="color:#1c2029;">${S.esc(course.subjectName)} (${S.esc(course.subjectCode)})</h5>
            <div class="small fw-semibold text-primary">Syllabus-Integrated Study Content — Page 1</div>
          </div>
          <div class="border rounded-3 p-2.5 bg-light small mb-3">
            <strong>Course Purpose:</strong> ${S.esc(course.description)}
          </div>
          <h6 class="fw-bold text-primary text-uppercase mb-1">${S.esc(activeEntry.unitTitle)}</h6>
          <h6 class="fw-bold mb-2">${S.esc(t.title)}</h6>
          <p class="small mb-2">${S.esc(t.notes)}</p>
          <div class="fw-bold small mb-1">Learning Objectives</div>
          <ul class="small mb-0 ps-3">
            ${(t.objectives || []).map((o) => `<li>${S.esc(o)}</li>`).join('')}
          </ul>`;
      } else if (this.viewerPage === 2) {
        pageBody = `
          <div class="text-center mb-3 pb-2 border-bottom">
            <h5 class="fw-bold mb-1 text-uppercase" style="color:#1c2029;">${S.esc(course.subjectName)} (${S.esc(course.subjectCode)})</h5>
            <div class="small fw-semibold text-primary">Worked Applications &amp; Key Terms — Page 2</div>
          </div>
          <h6 class="fw-bold mb-2">${S.esc(t.title)} — Worked Managerial Application</h6>
          <div class="border rounded-3 p-3 bg-light small mb-3">${S.esc((t.examples && t.examples[0]) || t.summary)}</div>
          <h6 class="fw-bold mb-2">Key Concepts &amp; Definitions</h6>
          <table class="table table-sm table-bordered small mb-0">
            <thead class="table-light"><tr><th style="width:32%;">Concept</th><th>Definition &amp; Formula</th></tr></thead>
            <tbody>
              ${(t.definitions || []).map((d) => `<tr><td class="fw-semibold">${S.esc(d.term)}</td><td>${S.esc(d.definition)}</td></tr>`).join('')}
            </tbody>
          </table>`;
      } else {
        pageBody = `
          <div class="text-center mb-3 pb-2 border-bottom">
            <h5 class="fw-bold mb-1 text-uppercase" style="color:#1c2029;">${S.esc(course.subjectName)} (${S.esc(course.subjectCode)})</h5>
            <div class="small fw-semibold text-primary">Reference Textbook, Video &amp; Outcomes — Page 3</div>
          </div>
          <div class="border rounded-3 p-3 bg-dark text-white small mb-3 d-flex justify-content-between align-items-center gap-2">
            <div><i class="bi bi-play-circle-fill text-danger me-1"></i><strong>${S.esc(t.video || `${t.title} Video Lecture`)}</strong><div class="opacity-75">Duration: ${t.duration || 25} mins · MBA Syllabus Series</div></div>
            <button type="button" class="btn btn-sm btn-danger open-video-studio-btn">Open Video Tutorial</button>
          </div>
          ${(subject?.learningOutcomes || []).length ? `
            <div class="fw-bold small mb-1">Course Learning Outcomes</div>
            <ul class="small ps-3 mb-3">${subject.learningOutcomes.map((o) => `<li>${S.esc(o)}</li>`).join('')}</ul>` : ''}
          ${books.map((b) => `<div class="border rounded-3 p-2.5 bg-light small mb-2"><strong>${S.esc(b.title)}</strong> (${S.esc(b.author)})<div class="text-muted mt-1">${S.esc(b.chapter)}: ${S.esc(b.sampleExcerpt)}</div></div>`).join('')}`;
      }

      return `
        <div class="slw-materials-grid">
          <!-- Center Column: Reader + Materials Table + Personal Notes -->
          <div class="min-w-0">
            <div class="slw-topic-banner d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2.5">
              <div class="min-w-0">
                <div class="text-muted" style="font-size:11px;">Course · ${this.studyScope === 'book' ? 'Overall Book Content' : this.studyScope === 'unit' ? 'Unit Content' : 'Selected Topic'}</div>
                <div class="fw-bold small text-truncate">${S.esc(this.studyScope === 'book' ? (courseBook?.bookTitle || course.subjectName) : this.studyScope === 'unit' ? activeEntry.unitTitle : t.title)} <span class="text-muted fw-normal">(${S.esc(course.subjectCode)})</span></div>
              </div>
              <button type="button" class="btn btn-sm ${done ? 'btn-success' : 'btn-outline-success'} fw-semibold" id="slwMarkCompletedBtn">
                <i class="bi ${done ? 'bi-check-circle-fill' : 'bi-check-circle'} me-1"></i>${done ? 'Completed' : 'Mark as Completed'}
              </button>
            </div>

            <!-- Integrated Study Reader -->
            <div class="slw-viewer-shell mb-2.5">
              <div class="slw-viewer-toolbar">
                <div class="d-flex align-items-center gap-2">
                  ${this.studyScope === 'topic'
                    ? `<button type="button" class="btn btn-sm text-white p-0 px-1" id="slwPagePrev" title="Previous Page"><i class="bi bi-chevron-left"></i></button>
                       <span class="bg-dark border border-secondary-subtle px-2 py-0.5 rounded font-monospace">${this.viewerPage} / 3</span>
                       <button type="button" class="btn btn-sm text-white p-0 px-1" id="slwPageNext" title="Next Page"><i class="bi bi-chevron-right"></i></button>`
                    : `<span class="bg-dark border border-secondary-subtle px-2 py-0.5 rounded font-monospace">${this.studyScope === 'book' ? `Overall Book · ${courseBook?.chapters?.length || course.units.length} Units (${courseBook?.totalPages || 320} pp.)` : `Unit ${activeEntry.uIdx + 1} Book Pages · pp. ${unitBounds.start}–${unitBounds.end}`}</span>`}
                </div>
                <div class="d-flex align-items-center gap-2">
                  <div class="slw-zoom-pill">
                    <button type="button" class="btn btn-sm text-white p-0 border-0 lh-1" id="slwZoomOut" title="Zoom Out"><i class="bi bi-dash"></i></button>
                    <span class="font-monospace px-1" style="font-size:11.5px;">${this.viewerZoom}%</span>
                    <button type="button" class="btn btn-sm text-white p-0 border-0 lh-1" id="slwZoomIn" title="Zoom In"><i class="bi bi-plus"></i></button>
                  </div>
                  <button type="button" class="btn btn-sm text-white p-0 px-1" id="slwFullscreenBtn" title="Open Full Screen in Next Tab"><i class="bi bi-arrows-fullscreen"></i></button>
                </div>
              </div>
              <div class="slw-viewer-canvas" style="${scaleStyle}">
                ${pageBody}
              </div>
            </div>

            <div class="text-muted small mb-2.5">Explore course-wide learning resources shared by faculty (${S.esc(course.professorName)}).</div>

            <!-- Current Lesson Materials Table -->
            <div class="slw-mat-card mb-2.5">
              <div class="fw-bold small mb-2">Current Lesson Materials</div>
              <div class="table-responsive">
                <table class="table table-sm slw-mat-table align-middle mb-0" style="font-size:12px;">
                  <thead>
                    <tr>
                      <th>Resource Title</th>
                      <th>File Content</th>
                      <th class="text-nowrap">Size</th>
                      <th class="text-nowrap">Hours</th>
                      <th>Status</th>
                      <th class="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${materials.slice(0, 5).map((mat) => `
                      <tr>
                        <td class="fw-semibold" style="max-width:190px;">${S.esc(mat.title)}</td>
                        <td>
                          <div class="slw-file-cell">
                            <span class="badge bg-danger-subtle text-danger mb-0.5">${S.esc(mat.type)}</span>
                            <span class="font-monospace text-muted slw-file-name" title="${S.esc(mat.fileName)}">${S.esc(mat.fileName)}</span>
                          </div>
                        </td>
                        <td class="text-muted text-nowrap">${S.esc(mat.size)}</td>
                        <td class="text-muted text-nowrap">${S.esc(mat.hours)}</td>
                        <td>${S.badgeHtml(mat.status)}</td>
                        <td class="text-end text-nowrap">
                          <button type="button" class="btn btn-outline-primary btn-sm py-0 px-1.5 slw-mat-view" data-mid="${mat.id}" title="View Material"><i class="bi bi-eye"></i></button>
                          <button type="button" class="btn btn-primary btn-sm py-0 px-1.5 slw-mat-expand" data-mid="${mat.id}" title="Expand Full Screen in Next Tab"><i class="bi bi-arrows-fullscreen"></i></button>
                          <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-1.5 slw-mat-dl" data-mid="${mat.id}" title="Download Material"><i class="bi bi-download"></i></button>
                        </td>
                      </tr>
                    `).join('') || '<tr><td colspan="6" class="text-center text-muted py-3">No materials added yet.</td></tr>'}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Personal Study Notes -->
            <div class="slw-notes-card">
              <div class="d-flex justify-content-between align-items-center mb-1.5">
                <span class="fw-bold small">Personal Study Notes</span>
                <div class="d-flex align-items-center gap-2">
                  <span class="text-muted" id="slwNoteSavedHint" style="font-size:11px;">Type to save...</span>
                  <button type="button" class="btn btn-link btn-sm text-danger p-0 text-decoration-none" id="slwClearNotes" style="font-size:11.5px;"><i class="bi bi-trash3 me-1"></i>Clear Notes</button>
                </div>
              </div>
              <textarea class="form-control form-control-sm slw-notes-textarea" id="slwPersonalNoteInput" rows="3" placeholder="Write your important notes for ${S.esc(t.title)} here...">${S.esc(savedNote)}</textarea>
            </div>
          </div>

          <!-- Right Rail: AI Course Summary -->
          <aside class="slw-summary-panel">
            <div class="fw-bold small d-flex align-items-center gap-1.5">
              <i class="bi bi-lightbulb text-warning"></i><span>AI Course Summary</span>
            </div>

            <div class="vstack gap-1.5" style="font-size:11.5px;">
              ${attempts.slice(0, 3).map((at, idx) => `
                <div class="border-bottom pb-1.5 d-flex justify-content-between align-items-start gap-2">
                  <span class="text-muted"><strong>Attempt ${attempts.length - idx}:</strong> ${S.esc(at.title)}</span>
                  <span class="badge ${at.band === 'Weak' ? 'bg-danger-subtle text-danger' : at.band === 'Average' ? 'bg-warning-subtle text-warning' : 'bg-success-subtle text-success'} shrink-0">${at.marksStr} (${at.band})</span>
                </div>
              `).join('')}
            </div>

            <div class="slw-insight-card slw-insight-danger">
              <div class="d-flex justify-content-between align-items-center fw-bold text-danger mb-1">
                <span><i class="bi bi-journal-x me-1"></i>Needs Attention</span>
                <span class="badge bg-danger text-white rounded-pill" style="font-size:10px;">${weakList.length + (pendingTopics > 0 ? 1 : 0)}</span>
              </div>
              <ul class="mb-0 ps-3 text-dark">
                ${weakList.length ? `<li><strong>${S.esc(weakList[0])}</strong> flagged for revision. Re-Test recommended.</li>` : ''}
                <li>Course completion is <strong>${m.pct}%</strong> with <strong>${pendingTopics}</strong> topics pending.</li>
              </ul>
            </div>

            <div class="slw-insight-card slw-insight-warn">
              <div class="d-flex justify-content-between align-items-center fw-bold text-warning-emphasis mb-1">
                <span><i class="bi bi-exclamation-triangle me-1"></i>Alerts &amp; Reminders</span>
                <span class="badge bg-warning text-dark rounded-pill" style="font-size:10px;">2</span>
              </div>
              <ul class="mb-0 ps-3 text-dark">
                <li>Score benchmark: target <strong>75%+</strong> across all 5 units.</li>
                <li>Current average score: <strong>${avgScore}%</strong>. Practice quizzes in AI Studio.</li>
              </ul>
            </div>

            <div class="slw-insight-card slw-insight-success">
              <div class="d-flex justify-content-between align-items-center fw-bold text-success mb-1">
                <span><i class="bi bi-patch-check me-1"></i>Your Strengths</span>
                <span class="badge bg-success text-white rounded-pill" style="font-size:10px;">Great!</span>
              </div>
              <div class="text-dark">Completed <strong>${m.completedCount}</strong> syllabus topics in ${S.esc(course.subjectCode)}. Keep advancing step by step.</div>
            </div>

            <div class="slw-insight-card slw-insight-focus">
              <div class="d-flex justify-content-between align-items-center fw-bold mb-1" style="color:#9a3412;">
                <span><i class="bi bi-bullseye me-1"></i>Weak Topics — Focus Here</span>
                <span class="badge bg-warning-subtle text-warning-emphasis border" style="font-size:10px;">Focus</span>
              </div>
              <div class="text-dark mb-1.5">${weakList.length ? S.esc(weakList.join(', ')) : 'All core concepts currently on track.'}</div>
              <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 w-100 slw-go-studio-quiz" style="font-size:11px;">Open Practice Quiz</button>
            </div>
          </aside>
        </div>`;
    },

    // =========================================================================
    // TAB 2: UPLOAD RESOURCES
    // =========================================================================
    renderUploadResourcesTab(course, m) {
      const types = [
        ['PDF', 'bi-file-earmark-pdf'],
        ['PPT', 'bi-file-earmark-slides'],
        ['DOCX', 'bi-file-earmark-word'],
        ['Video', 'bi-camera-video'],
        ['Image', 'bi-image'],
        ['URL', 'bi-link-45deg'],
      ];
      return `
        <div class="row g-3 align-items-start">
          <div class="col-lg-8">
            <div class="border rounded-3 p-2.5 bg-light mb-3">
              <div class="text-muted" style="font-size:11px;">Course</div>
              <div class="fw-bold small">${S.esc(course.subjectName)} (${S.esc(course.subjectCode)})</div>
            </div>

            <form id="slwUploadForm" class="border rounded-4 p-3 p-md-4 vstack gap-3">
              <h6 class="fw-bold mb-0">Upload New Resource</h6>
              <div class="row g-3 small">
                <div class="col-md-6">
                  <label class="form-label fw-semibold">Resource Title <span class="text-danger">*</span></label>
                  <input type="text" class="form-control form-control-sm" id="slwUpTitle" placeholder="Enter resource title" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-semibold">Prerequisite Topic</label>
                  <select class="form-select form-select-sm" id="slwUpPrereq">
                    <option value="">Select Prerequisite Topic</option>
                    ${m.allTopics.map((x) => `<option value="${S.esc(x.topic.title)}">${x.unitNumber}. ${S.esc(x.topic.title)}</option>`).join('')}
                  </select>
                </div>
                <div class="col-md-8">
                  <label class="form-label fw-semibold d-block">Attachment Type <span class="text-danger">*</span></label>
                  <div class="d-flex flex-wrap gap-1.5">
                    ${types.map(([tp, ic]) => `
                      <button type="button" class="attach-type-btn ${this.uploadAttachType === tp ? 'active' : ''}" data-utype="${tp}">
                        <i class="bi ${ic}"></i><span>${tp}</span>
                      </button>
                    `).join('')}
                  </div>
                </div>
                <div class="col-md-2 col-6">
                  <label class="form-label fw-semibold">Display Order <span class="text-danger">*</span></label>
                  <input type="number" class="form-control form-control-sm" id="slwUpOrder" value="1" min="0" required>
                </div>
                <div class="col-md-2 col-6">
                  <label class="form-label fw-semibold">Hours <span class="text-danger">*</span></label>
                  <input type="number" class="form-control form-control-sm" id="slwUpHours" value="1" min="0" step="0.5" required>
                </div>
              </div>

              ${this.uploadAttachType === 'URL' ? `
                <div class="small">
                  <label class="form-label fw-semibold">Resource URL <span class="text-danger">*</span></label>
                  <input type="url" class="form-control form-control-sm" id="slwUpUrl" placeholder="https://..." required>
                </div>` : `
                <div class="small">
                  <label class="form-label fw-semibold">Upload File <span class="text-danger">*</span></label>
                  <div class="upload-dropzone">
                    <i class="bi bi-cloud-arrow-up fs-3 text-primary d-block mb-1"></i>
                    <div class="fw-semibold">Drag &amp; drop files here</div>
                    <div class="text-muted my-1">or</div>
                    <label class="btn btn-navy btn-sm px-3 cursor-pointer mb-1">
                      Browse Files
                      <input type="file" class="d-none" id="slwUpFileInput">
                    </label>
                    <div class="text-muted" id="slwUpFileHint" style="font-size:11px;">
                      ${this.uploadFileMeta ? `<strong class="text-success">${S.esc(this.uploadFileMeta.name)} (${S.esc(this.uploadFileMeta.size)})</strong>` : 'PDF, DOC, PPT, JPG, PNG, WEBP, MP4 (Max. 500 KB)'}
                    </div>
                  </div>
                </div>`}

              <div class="text-muted" style="font-size:11.5px;">
                <i class="bi bi-clock me-1"></i>Visible to you now; shared with class after faculty approval (${S.esc(course.professorName)}). AI training happens only when staff approves.
              </div>
              <div>
                <button type="submit" class="btn btn-primary btn-sm px-4 fw-semibold">
                  <i class="bi bi-cloud-upload me-1"></i>Upload Resource
                </button>
              </div>
            </form>
          </div>

          <div class="col-lg-4">
            <div class="border rounded-4 p-3 bg-light small">
              <div class="fw-bold text-primary mb-2"><i class="bi bi-info-circle-fill me-1"></i>Before you upload</div>
              <ul class="text-muted ps-3 mb-0 vstack gap-1.5">
                <li>Select a topic from the left syllabus first.</li>
                <li>Use the same fields as faculty: title, type, order, file or URL.</li>
                <li>Maximum file size is 500 KB (student uploads).</li>
                <li>Faculty approve &amp; optionally train AI before class-wide sharing.</li>
              </ul>
            </div>
          </div>
        </div>`;
    },

    // =========================================================================
    // TAB 3: AI ASSISTANT
    // =========================================================================
    renderAiAssistantTab(course, activeEntry) {
      const t = activeEntry.topic;
      if (!this.courseChatHistories[course.subjectCode]) {
        this.courseChatHistories[course.subjectCode] = [
          {
            role: 'ai',
            time: 'Just now',
            text: `Key Syllabus Guide for ${course.subjectCode} (${course.subjectName}) — ${t.title}:\n• Overview: ${t.notes}\n• Objective: ${(t.objectives || [])[0] || t.summary}\n• Managerial Application: ${(t.examples && t.examples[0]) || t.summary}\n• Core Term: ${t.definitions?.[0] ? `${t.definitions[0].term} — ${t.definitions[0].definition}` : t.summary}`,
          },
        ];
      }
      const chat = this.courseChatHistories[course.subjectCode];
      const meInitials = this.me()?.initials || 'ST';
      return `
        <div class="border rounded-3 p-2.5 bg-light mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div class="min-w-0">
            <div class="text-muted" style="font-size:11px;">Course · Active Topic</div>
            <div class="fw-bold small text-truncate">${S.esc(course.subjectName)} (${S.esc(course.subjectCode)}) — <span class="text-primary">${S.esc(t.title)}</span></div>
          </div>
          <span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size:11px;"><i class="bi bi-stars me-1"></i>Syllabus Grounded</span>
        </div>

        <div class="ai-chat-shell">
          <div class="ai-chat-header">
            <div class="d-flex align-items-center gap-2.5">
              <span class="ai-chat-avatar ai"><i class="bi bi-robot"></i></span>
              <div>
                <div class="fw-bold small lh-sm">AI Course Assistant</div>
                <div class="text-muted" style="font-size:11px;">${S.esc(course.subjectCode)} · Interactive Doubt Solver</div>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm py-0.5 px-2.5 fw-semibold" id="slwClearChat"><i class="bi bi-arrow-counterclockwise me-1"></i>Clear Chat</button>
          </div>

          <div class="ai-chat-prompts">
            ${[
              'Explain this topic step by step',
              'Give a worked managerial example',
              'Summarize for MBA exam revision',
              'Quiz me with 3 MCQs',
            ].map((p) => `<button type="button" class="btn btn-light border btn-sm slw-ai-prompt" data-p="${S.esc(p)}" style="font-size:11.5px;"><i class="bi bi-stars text-primary me-1"></i>${S.esc(p)}</button>`).join('')}
          </div>

          <div class="ai-chat-thread" id="slwChatScroll">
            ${chat.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return `
                <div class="ai-chat-row ${isUser ? 'is-user' : 'is-ai'}">
                  <span class="ai-chat-avatar ${isUser ? 'user' : 'ai'}">${isUser ? S.esc(meInitials) : '<i class="bi bi-stars"></i>'}</span>
                  <div class="min-w-0">
                    <div class="${isUser ? 'chat-bubble-user' : 'chat-bubble-ai'}" style="white-space:pre-line;">${S.esc(msg.text)}</div>
                    <div class="ai-chat-meta">
                      <span>${isUser ? 'You' : 'EduNova AI'} · ${S.esc(msg.time || 'Today')}</span>
                      ${!isUser ? `
                        <button type="button" class="btn btn-link btn-sm p-0 text-muted text-decoration-none slw-copy-msg" data-idx="${idx}" title="Copy Answer" style="font-size:11px;"><i class="bi bi-copy me-0.5"></i>Copy</button>
                        <button type="button" class="btn btn-link btn-sm p-0 text-muted text-decoration-none slw-save-msg" data-idx="${idx}" title="Save to Personal Notes" style="font-size:11px;"><i class="bi bi-bookmark-plus me-0.5"></i>Save Note</button>` : ''}
                    </div>
                  </div>
                </div>`;
            }).join('')}
          </div>

          <form id="slwAiChatForm" class="ai-chat-composer">
            <div class="d-flex gap-2 align-items-center mb-2">
              <input type="text" class="form-control form-control-sm rounded-3 py-2" id="slwAiChatInput" placeholder="Ask about ${S.esc(t.title)} or ${S.esc(course.subjectName)}...">
              <button type="submit" class="btn btn-primary btn-sm px-3 py-2 fw-semibold text-nowrap" title="Send Question"><i class="bi bi-send-fill me-1"></i>Send</button>
            </div>
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-1">
              <span class="text-muted" style="font-size:11px;">Grounded in your MBA syllabus &amp; scanned textbook.</span>
              <button type="button" class="btn btn-navy btn-sm py-1 px-2.5 fw-semibold" id="slwAskFacultyBtn" style="font-size:11.5px;"><i class="bi bi-person-raised-hand me-1"></i>Escalate to ${S.esc(course.professorName)}</button>
            </div>
          </form>
        </div>`;
    },

    // =========================================================================
    // TAB 4: AI STUDIO (Audio Overview, Video Tutorial, Mind Map, Flashcards, Reports, Presentation, Practice Quiz)
    // =========================================================================
    renderAiStudioTab(course, m, activeEntry, materials) {
      const t = activeEntry.topic;
      const tools = [
        ['audio', 'Audio Overview', 'bi-headphones'],
        ['video', 'Video Tutorial', 'bi-play-btn'],
        ['mindmap', 'Mind Map', 'bi-diagram-3'],
        ['flashcards', 'Flashcards', 'bi-layers'],
        ['reports', 'Reports', 'bi-file-earmark-bar-graph'],
        ['presentation', 'Presentation', 'bi-easel'],
        ['quiz', 'Practice Quiz', 'bi-patch-question'],
      ];

      if (!this.studioSelectedIds[course.subjectCode]) {
        const firstMat = materials[0]?.id;
        this.studioSelectedIds[course.subjectCode] = firstMat ? [firstMat] : [];
      }
      const selected = new Set(this.studioSelectedIds[course.subjectCode]);
      const historyList = (S.state.studioHistory?.[course.subjectCode] || []).filter((h) => h.tool === this.activeStudioTool);

      let toolBody = '';
      if (this.activeStudioTool === 'audio') {
        toolBody = `
          <div class="border rounded-4 p-3 p-md-4">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h6 class="fw-bold mb-1"><i class="bi bi-headphones text-primary me-1.5"></i>Audio Overview</h6>
                <p class="small text-muted mb-0">Listen to an AI-generated audio walkthrough of <strong>${S.esc(t.title)}</strong> (${S.esc(course.subjectCode)}).</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm px-3 fw-semibold" id="slwStudioGenerateBtn">
                <i class="bi bi-play-fill me-1"></i>Generate Overview
              </button>
            </div>
            <div class="border rounded-3 p-3 bg-light mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div class="d-flex align-items-center gap-2.5">
                <button type="button" class="btn btn-navy btn-sm rounded-circle" id="slwAudioPlayBtn" style="width:36px;height:36px;">
                  <i class="bi ${this.audioPlaying ? 'bi-pause-fill' : 'bi-play-fill'}"></i>
                </button>
                <div class="small">
                  <div class="fw-bold">${S.esc(t.title)} — Audio Brief</div>
                  <div class="text-muted">${this.audioPlaying ? 'Playing narrated summary (01:24 / 04:15)...' : 'Ready to play · 04:15 mins'}</div>
                </div>
              </div>
              <span class="badge bg-primary-subtle text-primary">${selected.size} material(s) active</span>
            </div>
            <button type="button" class="btn btn-light border w-100 text-start d-flex justify-content-between align-items-center small fw-semibold" id="slwToggleStudioHist">
              <span><i class="bi bi-clock-history me-1"></i>History (${historyList.length})</span>
              <i class="bi ${this.studioHistoryOpen ? 'bi-chevron-up' : 'bi-chevron-down'}"></i>
            </button>
            ${this.studioHistoryOpen ? `
              <div class="mt-2 vstack gap-1.5 small">
                ${historyList.map((h) => `<div class="border rounded-3 p-2 bg-white"><strong>${S.esc(h.title)}</strong> <span class="text-muted">· ${S.esc(h.date)}</span><div class="text-muted">${S.esc(h.preview)}</div></div>`).join('') || '<div class="text-muted small p-2">No saved generations yet. Click Generate Overview above.</div>'}
              </div>` : ''}
          </div>`;
      } else if (this.activeStudioTool === 'video') {
        const scenes = [
          { label: '1. Concept Introduction', body: `${t.title}: ${t.summary}` },
          { label: '2. Core Mechanics & Notes', body: t.notes },
          { label: '3. Worked MBA Case', body: (t.examples && t.examples[0]) || t.summary },
          { label: '4. Exam Key Takeaways', body: (t.objectives || []).join(' ') },
        ];
        const curScene = scenes[this.videoSlideIdx % scenes.length];
        toolBody = `
          <div class="border rounded-4 p-3 p-md-4">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h6 class="fw-bold mb-1"><i class="bi bi-play-btn text-primary me-1.5"></i>Video Tutorial</h6>
                <p class="small text-muted mb-0">Interactive visual lecture walkthrough &amp; chapter storyboard for <strong>${S.esc(t.title)}</strong>.</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm px-3 fw-semibold" id="slwStudioGenerateBtn">
                <i class="bi bi-camera-video me-1"></i>Generate Video Tutorial
              </button>
            </div>
            <div class="bg-dark text-white rounded-4 p-4 mb-3">
              <div class="d-flex justify-content-between align-items-center small mb-2 opacity-75">
                <span>${S.esc(course.subjectCode)} · ${S.esc(t.video || t.title)}</span>
                <span class="badge bg-danger">${this.videoPlaying ? 'PLAYING' : 'PAUSED'} · Scene ${(this.videoSlideIdx % scenes.length) + 1}/${scenes.length}</span>
              </div>
              <div class="py-3 text-center">
                <div class="text-danger fw-bold small mb-1">${S.esc(curScene.label)}</div>
                <h5 class="fw-bold mb-2">${S.esc(t.title)}</h5>
                <p class="small text-light opacity-90 mx-auto mb-3" style="max-width:640px;">${S.esc(curScene.body)}</p>
                <div class="d-flex justify-content-center gap-2">
                  <button type="button" class="btn btn-outline-light btn-sm" id="slwVidPrev"><i class="bi bi-skip-backward-fill"></i></button>
                  <button type="button" class="btn btn-danger btn-sm px-3" id="slwVidPlayBtn"><i class="bi ${this.videoPlaying ? 'bi-pause-fill' : 'bi-play-fill'} me-1"></i>${this.videoPlaying ? 'Pause' : 'Play Lecture'}</button>
                  <button type="button" class="btn btn-outline-light btn-sm" id="slwVidNext"><i class="bi bi-skip-forward-fill"></i></button>
                </div>
              </div>
            </div>
            <div class="row g-2 small">
              ${scenes.map((sc, i) => `
                <div class="col-md-3 col-6">
                  <button type="button" class="btn btn-sm w-100 text-start border ${i === (this.videoSlideIdx % scenes.length) ? 'btn-primary' : 'btn-light'} slw-vid-chap" data-sidx="${i}">${S.esc(sc.label)}</button>
                </div>
              `).join('')}
            </div>
          </div>`;
      } else if (this.activeStudioTool === 'mindmap') {
        const defs = t.definitions || [];
        toolBody = `
          <div class="border rounded-4 p-3 p-md-4">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h6 class="fw-bold mb-1"><i class="bi bi-diagram-3 text-primary me-1.5"></i>Concept Mind Map</h6>
                <p class="small text-muted mb-0">Visual hierarchy mapping <strong>${S.esc(activeEntry.unitTitle)}</strong> &amp; <strong>${S.esc(t.title)}</strong>.</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm px-3 fw-semibold" id="slwStudioGenerateBtn">Refresh Mind Map</button>
            </div>
            <div class="bg-light border rounded-4 p-4 text-center">
              <div class="d-inline-block bg-navy-hero px-4 py-2 rounded-pill fw-bold small mb-3">${S.esc(course.subjectCode)}: ${S.esc(t.title)}</div>
              <div class="row g-3 text-start">
                <div class="col-md-4"><div class="slw-mindmap-node h-100"><div class="fw-bold mb-1">Core Summary</div><div class="fw-normal text-dark">${S.esc(t.summary)}</div></div></div>
                <div class="col-md-4"><div class="slw-mindmap-node h-100"><div class="fw-bold mb-1">Key Term &amp; Rule</div><div class="fw-normal text-dark">${defs[0] ? `${S.esc(defs[0].term)}: ${S.esc(defs[0].definition)}` : S.esc(t.notes)}</div></div></div>
                <div class="col-md-4"><div class="slw-mindmap-node h-100"><div class="fw-bold mb-1">Management Example</div><div class="fw-normal text-dark">${S.esc((t.examples && t.examples[0]) || t.summary)}</div></div></div>
              </div>
            </div>
          </div>`;
      } else if (this.activeStudioTool === 'flashcards') {
        const cards = m.allTopics.flatMap((x) => (x.topic.definitions || []).map((d) => ({ unit: x.unitTitle, topic: x.topic.title, term: d.term, def: d.definition })));
        const card = cards[this.flashcardIdx % Math.max(1, cards.length)];
        toolBody = card ? `
          <div class="border rounded-4 p-4 text-center">
            <div class="small text-primary fw-semibold mb-2">${S.esc(card.unit)} · ${S.esc(card.topic)}</div>
            <div class="border rounded-4 p-4 bg-light mb-3 cursor-pointer" id="slwFlipCard">
              ${this.flashcardFlipped ? `<h6 class="fw-semibold mb-0">${S.esc(card.def)}</h6><small class="text-muted d-block mt-2">(Definition — Click to flip)</small>` : `<h4 class="fw-bold mb-0">${S.esc(card.term)}</h4><small class="text-muted d-block mt-2">(Key Concept — Click to reveal definition)</small>`}
            </div>
            <div class="d-flex justify-content-between align-items-center mx-auto" style="max-width:420px;">
              <button type="button" class="btn btn-outline-secondary btn-sm" id="slwFcPrev">← Previous</button>
              <span class="small text-muted">Card ${(this.flashcardIdx % cards.length) + 1} of ${cards.length}</span>
              <button type="button" class="btn btn-navy btn-sm" id="slwFcNext">Next →</button>
            </div>
          </div>` : '';
      } else if (this.activeStudioTool === 'reports') {
        toolBody = `
          <div class="border rounded-4 p-3 p-md-4 small">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div><h6 class="fw-bold mb-0"><i class="bi bi-file-earmark-bar-graph text-primary me-1.5"></i>Revision Study Report</h6></div>
              <button type="button" class="btn btn-primary btn-sm" id="slwStudioGenerateBtn"><i class="bi bi-printer me-1"></i>Save Report Snapshot</button>
            </div>
            <div class="bg-light border rounded-3 p-3">
              <div class="fw-bold text-primary mb-1">${S.esc(course.subjectCode)} — ${S.esc(t.title)}</div>
              <p class="mb-2">${S.esc(t.notes)}</p>
              <div class="fw-semibold mb-1">Key Exam Focus:</div>
              <ul class="mb-0 ps-3">${(t.objectives || []).map((o) => `<li>${S.esc(o)}</li>`).join('')}</ul>
            </div>
          </div>`;
      } else if (this.activeStudioTool === 'presentation') {
        const slides = m.allTopics.filter((x) => x.unitId === activeEntry.unitId);
        toolBody = `
          <div class="border rounded-4 p-3 p-md-4 small">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0"><i class="bi bi-easel text-primary me-1.5"></i>AI Slide Deck Preview (${S.esc(activeEntry.unitTitle)})</h6>
              <button type="button" class="btn btn-primary btn-sm" id="slwStudioGenerateBtn">Generate PPT Outline</button>
            </div>
            <div class="row g-2.5">
              ${slides.map((s, si) => `
                <div class="col-md-6">
                  <div class="bg-navy-hero rounded-3 p-3 h-100">
                    <div class="text-danger fw-bold mb-1" style="font-size:10.5px;">SLIDE ${si + 1}</div>
                    <div class="fw-bold mb-1">${S.esc(s.topic.title)}</div>
                    <div class="opacity-75">${S.esc(s.topic.summary)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>`;
      } else {
        const qs = S.state.questionBank.filter((q) => q.subjectCode === course.subjectCode);
        if (!this.pqState[course.subjectCode]) this.pqState[course.subjectCode] = { sel: {}, submitted: {} };
        const st = this.pqState[course.subjectCode];
        toolBody = `
          <div class="border rounded-4 p-3 p-md-4 small">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0"><i class="bi bi-patch-question text-primary me-1.5"></i>Interactive Practice Quiz (${qs.length} Questions)</h6>
              <button type="button" class="btn btn-outline-secondary btn-sm" id="slwResetQuiz">Reset Answers</button>
            </div>
            <div class="vstack gap-3">
              ${qs.map((q, qi) => {
                const sub = st.submitted[q.id];
                const curSel = st.sel[q.id];
                return `
                  <div class="border rounded-3 p-3">
                    <div class="d-flex justify-content-between mb-1"><span class="fw-bold text-primary">${S.esc(q.unit)} · ${S.esc(q.difficulty)}</span><span>${q.marks}m</span></div>
                    <div class="fw-bold mb-2">Q${qi + 1}. ${S.esc(q.question)}</div>
                    ${q.type === 'MCQ' ? `
                      <div class="vstack gap-1.5 mb-2">
                        ${(q.options || []).map((opt, oi) => `
                          <button type="button" class="btn btn-sm text-start border slw-q-opt ${sub !== undefined ? (oi === q.correctOptionIndex ? 'btn-success' : sub === oi ? 'btn-danger' : 'btn-light') : curSel === oi ? 'btn-primary' : 'btn-light'}" data-qid="${q.id}" data-oi="${oi}" ${sub !== undefined ? 'disabled' : ''}>
                            <strong>${String.fromCharCode(65 + oi)}.</strong> ${S.esc(opt)}
                          </button>
                        `).join('')}
                      </div>
                      ${sub !== undefined ? `<div class="alert alert-info py-2 mb-0">${S.esc(q.explanation)}</div>` : `<button type="button" class="btn btn-navy btn-sm slw-q-sub" data-qid="${q.id}" ${curSel === undefined ? 'disabled' : ''}>Check Answer</button>`}
                    ` : `<div class="alert alert-light border mb-0"><strong>Model Rubric:</strong> ${S.esc(q.explanation)}</div>`}
                  </div>`;
              }).join('') || '<p class="text-muted mb-0">No practice questions mapped yet.</p>'}
            </div>
          </div>`;
      }

      return `
        <div class="row g-3 mb-3 align-items-stretch">
          <div class="col-lg-8">
            <div class="border rounded-4 p-3 h-100">
              <div class="text-uppercase text-muted fw-bold mb-2" style="font-size:11px;letter-spacing:0.04em;">AI Studio Tools</div>
              <div class="d-flex flex-wrap gap-2 mb-2">
                ${tools.map(([id, lbl, ic]) => `
                  <button type="button" class="slw-studio-tool-btn ${this.activeStudioTool === id ? 'active' : ''}" data-stool="${id}">
                    <i class="bi ${ic}"></i><span>${lbl}</span>
                  </button>
                `).join('')}
              </div>
              <div class="text-end text-muted" style="font-size:11px;"><i class="bi bi-check2-circle text-primary me-1"></i>Grounded in selected course materials &amp; active topic.</div>
            </div>
          </div>
          <div class="col-lg-4">
            <div class="border rounded-4 p-3 h-100">
              <div class="d-flex justify-content-between align-items-center mb-2 small">
                <span class="fw-bold">Materials</span>
                <div class="d-flex align-items-center gap-2">
                  <span class="text-muted" style="font-size:11px;">${selected.size} selected</span>
                  <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none fw-semibold" id="slwStudioSelectAll" style="font-size:11.5px;">Select all</button>
                </div>
              </div>
              <div class="vstack gap-1.5" style="max-height:110px;overflow-y:auto;">
                ${materials.map((mat) => `
                  <label class="border rounded-3 px-2.5 py-1.5 d-flex align-items-center gap-2 cursor-pointer small mb-0 bg-light">
                    <input type="checkbox" class="form-check-input mt-0 shrink-0 slw-mat-chk" data-mid="${mat.id}" ${selected.has(mat.id) ? 'checked' : ''}>
                    <span class="text-truncate fw-medium">${S.esc(mat.title)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
        ${toolBody}`;
    },

    getAssessmentAttempts(course) {
      const courseAsmts = S.state.assessments.filter((a) => a.subjectCode === course.subjectCode);
      const customAttempts = S.state.studentAttempts?.[course.subjectCode] || [];
      if (customAttempts.length) return customAttempts;
      return courseAsmts.map((a, i) => {
        const marks = a.attemptScore !== undefined ? Math.round((a.attemptScore / 100) * a.totalMarks) : (i === 0 ? Math.max(1, Math.round(a.totalMarks * 0.45)) : a.totalMarks);
        const pct = Math.round((marks / Math.max(1, a.totalMarks)) * 100);
        const band = pct < 50 ? 'Weak' : pct < 75 ? 'Average' : 'Good';
        return {
          id: a.id,
          attemptNo: courseAsmts.length - i,
          title: a.title,
          timing: `${a.attemptedAt || '26-11-2026'} 01:${15 + i * 10} PM – 01:${30 + i * 10} PM`,
          marksStr: `${marks} / ${a.totalMarks}`,
          band,
        };
      });
    },

    // =========================================================================
    // TAB 5: COMPLETED ASSESSMENTS (+ Pending Course Assessments & Assignments)
    // =========================================================================
    renderCompletedAssessmentsTab(course) {
      const attempts = this.getAssessmentAttempts(course);
      const pendingAsmts = S.state.assessments.filter((a) => a.subjectCode === course.subjectCode);
      const asgns = S.state.assignments.filter((a) => a.subjectCode === course.subjectCode);

      return `
        <div class="border rounded-4 p-3 p-md-4 mb-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0">Completed Assessments</h6>
            <span class="badge bg-light text-dark border">${attempts.length} Record(s)</span>
          </div>
          <div class="vstack gap-2.5">
            ${attempts.map((at, idx) => `
              <div class="border-bottom pb-2.5 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div class="min-w-0">
                  <div class="fw-bold small">${idx + 1}. ${S.esc(at.title)}</div>
                  <div class="text-muted" style="font-size:12px;">Attempt No: ${at.attemptNo}</div>
                  <div class="text-muted" style="font-size:11.5px;">Test Timing: ${S.esc(at.timing)}</div>
                </div>
                <div class="text-end shrink-0">
                  <div class="fw-bold text-primary small">${S.esc(at.marksStr)}</div>
                  <div class="text-muted" style="font-size:11px;">Obtained Marks</div>
                  <div class="d-flex align-items-center justify-content-end gap-1.5 mt-1">
                    <span class="badge ${at.band === 'Weak' ? 'bg-danger-subtle text-danger' : at.band === 'Average' ? 'bg-warning-subtle text-warning' : 'bg-success-subtle text-success'}">${S.esc(at.band)}</span>
                    <button type="button" class="btn btn-outline-primary btn-sm py-0 px-2 slw-take-asmt" data-aid="${at.id}" style="font-size:11px;">Re-Test</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="row g-3">
          <div class="col-md-6">
            <div class="border rounded-4 p-3 h-100">
              <h6 class="fw-bold small mb-2.5">Scheduled Course Assessments</h6>
              <div class="vstack gap-2 small">
                ${pendingAsmts.map((a) => `
                  <div class="border rounded-3 p-2.5">
                    <div class="d-flex justify-content-between mb-1"><strong>${S.esc(a.title)}</strong>${S.badgeHtml(a.status)}</div>
                    <div class="text-muted mb-2" style="font-size:11.5px;">Due: ${a.dueDate} · ${a.durationMinutes} min · ${a.totalMarks} marks</div>
                    <button type="button" class="btn btn-navy btn-sm py-0.5 px-2.5 slw-take-asmt" data-aid="${a.id}">${a.status === 'Completed' ? 'Retake Quiz' : 'Start Assessment'}</button>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          <div class="col-md-6">
            <div class="border rounded-4 p-3 h-100">
              <h6 class="fw-bold small mb-2.5">Course Assignments</h6>
              <div class="vstack gap-2 small">
                ${asgns.map((a) => `
                  <div class="border rounded-3 p-2.5">
                    <div class="d-flex justify-content-between mb-1"><strong>${S.esc(a.title)}</strong>${S.badgeHtml(a.submissionStatus)}</div>
                    <div class="text-muted mb-1" style="font-size:11.5px;">Due: ${a.dueDate} · Max ${a.maxMarks} marks</div>
                    ${a.submittedFile ? `<div class="text-success fw-semibold" style="font-size:11.5px;">File: ${S.esc(a.submittedFile)}</div>` : ''}
                    ${a.submissionStatus === 'Pending' ? `<button type="button" class="btn btn-primary btn-sm py-0.5 px-2.5 mt-1 slw-sub-asgn" data-gid="${a.id}"><i class="bi bi-upload me-1"></i>Submit Assignment</button>` : ''}
                  </div>
                `).join('') || '<div class="text-muted small">No assignments pending.</div>'}
              </div>
            </div>
          </div>
        </div>`;
    },

    // =========================================================================
    // TAB 6: OLD QUESTION PAPERS (Last 5 Years · JAN / JUN Semester Exams)
    // =========================================================================
    renderOldQuestionPapersTab(course) {
      const selYear = this.oldPaperYear || 'All';
      const selSem = this.oldPaperSem || 'All';
      const allPapers = (S.state.oldQuestionPapers || [])
        .filter((qp) => qp.subjectCode === course.subjectCode)
        .sort((a, b) => Number(b.year) - Number(a.year));
      const years = Array.from(new Set(allPapers.map((p) => p.year))).sort((a, b) => b - a).slice(0, 5);
      const filtered = allPapers.filter((qp) => {
        if (selYear !== 'All' && String(qp.year) !== String(selYear)) return false;
        if (selSem !== 'All' && qp.semSession !== selSem) return false;
        return true;
      });

      return `
        <div class="border rounded-4 p-3 p-md-4 mb-3">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h6 class="fw-bold mb-0"><i class="bi bi-archive text-primary me-1.5"></i>Previous 5 Years University Question Papers</h6>
              <small class="text-muted">${S.esc(course.subjectName)} (${S.esc(course.subjectCode)}) · JAN &amp; JUN Exam Sessions</small>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <select class="form-select form-select-sm w-auto" id="slwQpSemSel">
                <option value="All" ${selSem === 'All' ? 'selected' : ''}>All Sessions (JAN / JUN)</option>
                <option value="JAN" ${selSem === 'JAN' ? 'selected' : ''}>JAN Session</option>
                <option value="JUN" ${selSem === 'JUN' ? 'selected' : ''}>JUN Session</option>
              </select>
              <select class="form-select form-select-sm w-auto" id="slwQpYearSel">
                <option value="All" ${selYear === 'All' ? 'selected' : ''}>Last 5 Years</option>
                ${years.map((y) => `<option value="${y}" ${String(selYear) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr>
                  <th>Sem Session</th>
                  <th>Year</th>
                  <th>Question Paper Title</th>
                  <th>File</th>
                  <th>Max Marks</th>
                  <th class="text-end">View Questions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((qp) => `
                  <tr>
                    <td><span class="badge bg-primary text-white">${S.esc(qp.semSession)}</span></td>
                    <td class="fw-bold">${qp.year}</td>
                    <td class="fw-semibold">${S.esc(qp.title)}</td>
                    <td class="font-monospace text-muted">${S.esc(qp.fileName)}</td>
                    <td>${qp.totalMarks || 100}</td>
                    <td class="text-end text-nowrap">
                      <button type="button" class="btn btn-primary btn-sm py-0.5 px-2.5 fw-semibold slw-qp-view" data-qid="${qp.id}"><i class="bi bi-eye me-1"></i>View</button>
                      <button type="button" class="btn btn-navy btn-sm py-0.5 px-2 fw-semibold ms-1 slw-qp-expand" data-qid="${qp.id}" title="Open Full Screen in Next Tab"><i class="bi bi-arrows-fullscreen"></i></button>
                    </td>
                  </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No old question papers match your selected session/year.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>`;
    },

    // =========================================================================
    // WORKSPACE INTERACTIVE EVENT HANDLERS
    // =========================================================================
    bindWorkspaceEvents(container, course, subject, m, activeEntry, materials, redraw) {
      const me = this.me();
      const t = activeEntry.topic;

      document.getElementById('slwBackBtn').onclick = () => global.EduApp.navigate('dashboard');

      document.getElementById('slwToggleSearch').onclick = () => {
        this.sidebarSearchOpen = !this.sidebarSearchOpen;
        if (!this.sidebarSearchOpen) this.sidebarSearchQuery = '';
        redraw();
      };
      const srch = document.getElementById('slwSearchInput');
      if (srch) {
        srch.focus();
        srch.oninput = (e) => {
          this.sidebarSearchQuery = e.target.value;
          redraw();
        };
      }

      const bookTrigger = document.getElementById('slwCourseBookBtn');
      if (bookTrigger) {
        bookTrigger.onclick = () => {
          this.activeWorkspaceTab = 'materials';
          this.studyScope = this.studyScope === 'book' ? 'topic' : 'book';
          redraw();
        };
      }

      container.querySelectorAll('.slw-unit-toggle').forEach((b) => (b.onclick = () => {
        const uid = b.dataset.uid;
        const willOpen = !this.expandedUnits[uid];
        this.expandedUnits = willOpen ? { [uid]: true } : {};
        if (willOpen) {
          const uObj = course.units.find((u) => u.id === uid);
          if (uObj && uObj.topics[0]) this.activeTopicId = uObj.topics[0].id;
          this.studyScope = 'unit';
          this.activeWorkspaceTab = 'materials';
        }
        redraw();
      }));

      container.querySelectorAll('.slw-topic-item').forEach((row) => (row.onclick = () => {
        this.activeTopicId = row.dataset.tid;
        this.studyScope = 'topic';
        this.viewerPage = 1;
        this.saveLearningPosition(course, this.activeTopicId);
        redraw();
      }));

      container.querySelectorAll('.slw-retest-btn').forEach((b) => (b.onclick = (e) => {
        e.stopPropagation();
        this.activeTopicId = b.dataset.tid;
        this.activeWorkspaceTab = 'studio';
        this.activeStudioTool = 'quiz';
        redraw();
      }));

      document.getElementById('slwDownloadSyllabus').onclick = () => {
        const syllabusHtml = course.units.map((u) => `
          <div class="mb-3">
            <div class="fw-bold text-danger">${S.esc(u.title)}</div>
            <ul class="small mb-0">${u.topics.map((tp) => `<li><strong>${S.esc(tp.title)}</strong> (${tp.duration} min) — ${S.esc(tp.summary)}</li>`).join('')}</ul>
          </div>`).join('');
        S.openModal(`${course.subjectCode} — Official MBA Syllabus`, `${course.subjectName} · Faculty: ${course.professorName}`, syllabusHtml, '', 'modal-lg');
      };

      container.querySelectorAll('.slw-tab-btn').forEach((b) => (b.onclick = () => {
        this.activeWorkspaceTab = b.dataset.tab;
        this.saveLearningPosition(course, this.activeTopicId);
        redraw();
      }));

      // Tab 1: Materials view controls
      container.querySelectorAll('.slw-book-jump-unit').forEach((b) => (b.onclick = () => {
        const uno = Number(b.dataset.uno);
        const unitObj = course.units.find((u, idx) => (u.unitNumber || idx + 1) === uno);
        if (unitObj) {
          this.expandedUnits[unitObj.id] = true;
          if (unitObj.topics[0]) this.activeTopicId = unitObj.topics[0].id;
          this.studyScope = 'unit';
          redraw();
        }
      }));
      container.querySelectorAll('.slw-open-topic-page').forEach((b) => (b.onclick = () => {
        this.activeTopicId = b.dataset.tid;
        this.studyScope = 'topic';
        this.viewerPage = 1;
        this.saveLearningPosition(course, this.activeTopicId);
        redraw();
      }));
      const markBtn = document.getElementById('slwMarkCompletedBtn');
      if (markBtn) markBtn.onclick = () => { this.toggleTopicDone(course, t.id, t.title); redraw(); };

      const pPrev = document.getElementById('slwPagePrev');
      if (pPrev) pPrev.onclick = () => { this.viewerPage = Math.max(1, this.viewerPage - 1); redraw(); };
      const pNext = document.getElementById('slwPageNext');
      if (pNext) pNext.onclick = () => { this.viewerPage = Math.min(3, this.viewerPage + 1); redraw(); };
      const zOut = document.getElementById('slwZoomOut');
      if (zOut) zOut.onclick = () => { this.viewerZoom = Math.max(85, this.viewerZoom - 10); redraw(); };
      const jumpToPage = (pNo) => {
        const el = document.getElementById(`unitBookPage_${pNo}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      container.querySelectorAll('.slw-page-jump-btn').forEach((b) => (b.onclick = () => jumpToPage(b.dataset.page)));
      container.querySelectorAll('.slw-unit-jump-go').forEach((b) => (b.onclick = () => {
        const jumpIn = document.getElementById(b.dataset.in);
        if (jumpIn) jumpToPage(Math.max(Number(jumpIn.min), Math.min(Number(jumpIn.max), Number(jumpIn.value) || Number(jumpIn.min))));
      }));

      const zIn = document.getElementById('slwZoomIn');
      if (zIn) zIn.onclick = () => { this.viewerZoom = Math.min(130, this.viewerZoom + 10); redraw(); };

      const fsBtn = document.getElementById('slwFullscreenBtn');
      if (fsBtn) {
        fsBtn.onclick = () => {
          const courseBook = (S.state.courseBooks || {})[course.subjectCode] || null;
          const books = (S.state.referenceBooks || []).filter((b) => b.subjectCode === course.subjectCode);
          let title = `${course.subjectName} (${course.subjectCode})`;
          let sub = `${activeEntry.unitTitle} · Faculty: ${course.professorName}`;
          let fullHtml = '';
          if (this.studyScope === 'book') {
            title = courseBook?.bookTitle || `${course.subjectName} — Complete Textbook`;
            sub = `${course.subjectCode} · Overall Scanned Textbook (${courseBook?.totalPages || 320} Pages)`;
            fullHtml = `
              <div class="alert alert-light border mb-4"><strong>Overall Book Synthesis:</strong> ${S.esc(courseBook?.overallOverview || course.description)}</div>
              ${course.units.map((u, idx) => this.buildUnitBookPagesHtml(course, { uIdx: idx, unitTitle: u.title, unit: u }, courseBook, materials)).join('<hr class="my-4">')}`;
          } else if (this.studyScope === 'unit') {
            title = `${course.subjectCode} — ${activeEntry.unitTitle}`;
            fullHtml = this.buildUnitBookPagesHtml(course, activeEntry, courseBook, materials);
          } else {
            title = `${course.subjectName} (${course.subjectCode}) — ${t.title}`;
            fullHtml = `
              <div class="mb-3 p-3 bg-light border rounded-3"><strong>Course Purpose:</strong> ${S.esc(course.description)}</div>
              <h5 class="fw-bold text-danger mb-2">${S.esc(activeEntry.unitTitle)} · ${S.esc(t.title)}</h5>
              <p class="mb-3">${S.esc(t.notes)}</p>
              <h6 class="fw-bold">Learning Objectives</h6>
              <ul class="mb-3">${(t.objectives || []).map((o) => `<li>${S.esc(o)}</li>`).join('')}</ul>
              <h6 class="fw-bold">Worked Managerial Application</h6>
              <div class="p-3 bg-light border rounded-3 mb-3">${S.esc((t.examples && t.examples[0]) || t.summary)}</div>
              <h6 class="fw-bold">Key Concepts &amp; Definitions</h6>
              <table class="table table-bordered table-sm mb-3">
                <thead class="table-light"><tr><th style="width:30%;">Concept</th><th>Definition &amp; Formula</th></tr></thead>
                <tbody>${(t.definitions || []).map((d) => `<tr><td class="fw-semibold">${S.esc(d.term)}</td><td>${S.esc(d.definition)}</td></tr>`).join('')}</tbody>
              </table>
              ${books.map((b) => `<div class="p-2.5 bg-light border rounded-3 mb-2 small"><strong>${S.esc(b.title)}</strong> (${S.esc(b.author)}): ${S.esc(b.chapter)} — ${S.esc(b.sampleExcerpt)}</div>`).join('')}`;
          }
          S.openFullscreenTab(title, sub, fullHtml);
        };
      }

      container.querySelectorAll('.open-video-studio-btn, .slw-go-studio-quiz').forEach((b) => (b.onclick = () => {
        this.activeWorkspaceTab = 'studio';
        this.activeStudioTool = b.classList.contains('open-video-studio-btn') ? 'video' : 'quiz';
        redraw();
      }));

      container.querySelectorAll('.slw-mat-view').forEach((b) => (b.onclick = () => {
        const mat = materials.find((x) => x.id === b.dataset.mid);
        if (!mat) return;
        S.openModal(mat.title, `${course.subjectCode} · ${mat.type}`, `<div class="small"><p class="mb-2">${S.esc(mat.body)}</p><div class="text-muted">File: <code>${S.esc(mat.fileName)}</code> (${S.esc(mat.size)})</div></div>`, `<button type="button" class="btn btn-primary btn-sm fw-semibold" id="slwMatOpenTabBtn"><i class="bi bi-arrows-fullscreen me-1"></i>Open Full Screen in Next Tab</button>`, 'modal-md');
        const ot = document.getElementById('slwMatOpenTabBtn');
        if (ot) ot.onclick = () => S.openFullscreenTab(mat.title, `${course.subjectCode} · ${mat.type} (${mat.fileName})`, `<p>${S.esc(mat.body)}</p><hr><div class="text-muted small">File: ${S.esc(mat.fileName)} · Size: ${S.esc(mat.size)} · Estimated Hours: ${S.esc(mat.hours)}</div>`);
      }));
      container.querySelectorAll('.slw-mat-expand').forEach((b) => (b.onclick = () => {
        const mat = materials.find((x) => x.id === b.dataset.mid);
        if (mat) S.openFullscreenTab(mat.title, `${course.subjectCode} · ${mat.type} (${mat.fileName})`, `<p>${S.esc(mat.body)}</p><hr><div class="text-muted small">File: ${S.esc(mat.fileName)} · Size: ${S.esc(mat.size)} · Estimated Hours: ${S.esc(mat.hours)}</div>`);
      }));
      container.querySelectorAll('.slw-mat-dl').forEach((b) => (b.onclick = () => {
        const mat = materials.find((x) => x.id === b.dataset.mid);
        if (mat) S.toast('Resource Downloaded (Demo)', mat.fileName, 'info');
      }));

      const noteInp = document.getElementById('slwPersonalNoteInput');
      if (noteInp) {
        noteInp.oninput = (e) => {
          S.state.personalNotes = S.state.personalNotes || {};
          S.state.personalNotes[t.id] = e.target.value;
          S.save();
          const h = document.getElementById('slwNoteSavedHint');
          if (h) h.textContent = 'Saved ✓';
        };
      }
      const clrNotes = document.getElementById('slwClearNotes');
      if (clrNotes) {
        clrNotes.onclick = () => {
          S.state.personalNotes = S.state.personalNotes || {};
          delete S.state.personalNotes[t.id];
          S.save();
          S.toast('Notes Cleared', t.title, 'info');
          redraw();
        };
      }

      // Tab 2: Upload resources
      container.querySelectorAll('.attach-type-btn').forEach((b) => (b.onclick = () => {
        this.uploadAttachType = b.dataset.utype;
        redraw();
      }));
      const fileInp = document.getElementById('slwUpFileInput');
      if (fileInp) {
        fileInp.onchange = (e) => {
          const f = e.target.files[0];
          if (f) {
            this.uploadFileMeta = { name: f.name, size: `${Math.max(1, Math.round(f.size / 1024))} KB` };
            const hint = document.getElementById('slwUpFileHint');
            if (hint) hint.innerHTML = `<strong class="text-success">${S.esc(this.uploadFileMeta.name)} (${S.esc(this.uploadFileMeta.size)})</strong>`;
          }
        };
      }
      const upForm = document.getElementById('slwUploadForm');
      if (upForm) {
        upForm.onsubmit = (e) => {
          e.preventDefault();
          const title = document.getElementById('slwUpTitle').value.trim();
          const prereq = document.getElementById('slwUpPrereq').value || t.title;
          const hours = document.getElementById('slwUpHours').value || '1';
          const urlVal = document.getElementById('slwUpUrl')?.value || '';
          S.state.studentResources = S.state.studentResources || [];
          S.state.studentResources.unshift({
            id: 'sres-' + Date.now(),
            subjectCode: course.subjectCode,
            title,
            prerequisiteTopic: prereq,
            type: this.uploadAttachType,
            hours,
            fileName: this.uploadAttachType === 'URL' ? urlVal : (this.uploadFileMeta?.name || `${title.replace(/\s+/g, '_')}.${this.uploadAttachType.toLowerCase()}`),
            size: this.uploadFileMeta?.size || '128 KB',
            status: 'Pending Review',
            uploadedBy: me.name,
          });
          this.uploadFileMeta = null;
          S.save();
          S.toast('Resource Uploaded!', `${title} added to ${course.subjectCode} (pending faculty approval).`);
          this.activeWorkspaceTab = 'materials';
          redraw();
        };
      }

      // Tab 3: AI Assistant
      const clrChat = document.getElementById('slwClearChat');
      if (clrChat) clrChat.onclick = () => { delete this.courseChatHistories[course.subjectCode]; redraw(); };
      const sendChat = (q) => {
        if (!q.trim()) return;
        const chat = this.courseChatHistories[course.subjectCode];
        chat.push({ role: 'user', text: q, time: 'Now' });
        const ql = q.toLowerCase();
        let ans = `EduNova AI (${course.subjectCode} · ${t.title}):\n`;
        if (ql.includes('example')) ans += `Worked Case: ${(t.examples && t.examples[0]) || t.summary}\n• Context: ${t.notes}`;
        else if (ql.includes('mcq') || ql.includes('quiz')) ans += `Quick Practice Check:\n1) Explain the core condition behind ${t.title}.\n2) Review Question Bank in AI Studio → Practice Quiz for interactive scoring.`;
        else if (ql.includes('summary') || ql.includes('revision')) ans += `• Summary: ${t.summary}\n• Key Objective: ${(t.objectives || [])[0] || ''}\n• Definition: ${t.definitions?.[0] ? `${t.definitions[0].term} — ${t.definitions[0].definition}` : ''}`;
        else ans += `• Concept: ${t.notes}\n• Application: ${(t.examples && t.examples[0]) || t.summary}`;
        chat.push({ role: 'ai', text: ans, time: 'Just now' });
        redraw();
      };
      container.querySelectorAll('.slw-ai-prompt').forEach((b) => (b.onclick = () => sendChat(b.dataset.p)));
      const aiForm = document.getElementById('slwAiChatForm');
      if (aiForm) aiForm.onsubmit = (e) => { e.preventDefault(); sendChat(document.getElementById('slwAiChatInput').value); };
      const askFacBtn = document.getElementById('slwAskFacultyBtn');
      if (askFacBtn) {
        askFacBtn.onclick = () => {
          const inp = document.getElementById('slwAiChatInput');
          const qText = (inp?.value || '').trim() || `Clarification needed on ${t.title} (${course.subjectCode})`;
          S.state.courseQueries = S.state.courseQueries || [];
          S.state.courseQueries.unshift({
            id: 'qry-' + Date.now(),
            subjectCode: course.subjectCode,
            topicTitle: t.title,
            studentId: me.staffOrStudentId,
            studentName: me.name,
            question: qText,
            askedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            status: 'Pending',
            reply: '',
            repliedBy: '',
            repliedAt: '',
          });
          this.courseChatHistories[course.subjectCode].push({
            role: 'ai',
            time: 'Sent to Faculty',
            text: `Your query has been escalated to ${course.professorName} (${course.subjectCode} · AI Assistant): "${qText}"`,
          });
          S.save();
          S.toast('Sent to Faculty', `${course.professorName} will address your query under ${course.subjectCode}.`);
          redraw();
        };
      }
      container.querySelectorAll('.slw-copy-msg').forEach((b) => (b.onclick = () => {
        const msg = this.courseChatHistories[course.subjectCode]?.[Number(b.dataset.idx)];
        if (msg && navigator.clipboard) navigator.clipboard.writeText(msg.text).catch(() => {});
        S.toast('Copied Answer', '', 'info');
      }));
      container.querySelectorAll('.slw-save-msg').forEach((b) => (b.onclick = () => {
        const msg = this.courseChatHistories[course.subjectCode]?.[Number(b.dataset.idx)];
        if (msg) {
          S.state.personalNotes = S.state.personalNotes || {};
          S.state.personalNotes[t.id] = ((S.state.personalNotes[t.id] || '') + '\n' + msg.text).trim();
          S.save();
          S.toast('Saved to Personal Notes', t.title);
        }
      }));

      // Tab 4: AI Studio
      container.querySelectorAll('.slw-studio-tool-btn').forEach((b) => (b.onclick = () => {
        this.activeStudioTool = b.dataset.stool;
        this.audioPlaying = false;
        this.videoPlaying = false;
        redraw();
      }));
      container.querySelectorAll('.slw-mat-chk').forEach((chk) => (chk.onchange = () => {
        const arr = new Set(this.studioSelectedIds[course.subjectCode] || []);
        if (arr.has(chk.dataset.mid)) arr.delete(chk.dataset.mid);
        else arr.add(chk.dataset.mid);
        this.studioSelectedIds[course.subjectCode] = Array.from(arr);
        redraw();
      }));
      const selAllBtn = document.getElementById('slwStudioSelectAll');
      if (selAllBtn) {
        selAllBtn.onclick = () => {
          const allIds = materials.map((x) => x.id);
          const cur = this.studioSelectedIds[course.subjectCode] || [];
          this.studioSelectedIds[course.subjectCode] = cur.length === allIds.length ? [] : allIds;
          redraw();
        };
      }
      const genBtn = document.getElementById('slwStudioGenerateBtn');
      if (genBtn) {
        genBtn.onclick = () => {
          S.state.studioHistory = S.state.studioHistory || {};
          S.state.studioHistory[course.subjectCode] = S.state.studioHistory[course.subjectCode] || [];
          S.state.studioHistory[course.subjectCode].unshift({
            tool: this.activeStudioTool,
            title: `${this.activeStudioTool.toUpperCase()}: ${t.title}`,
            date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            preview: t.summary,
          });
          this.studioHistoryOpen = true;
          S.save();
          S.toast('AI Studio Artifact Generated', `${t.title}`);
          redraw();
        };
      }
      const histTog = document.getElementById('slwToggleStudioHist');
      if (histTog) histTog.onclick = () => { this.studioHistoryOpen = !this.studioHistoryOpen; redraw(); };
      const audBtn = document.getElementById('slwAudioPlayBtn');
      if (audBtn) audBtn.onclick = () => { this.audioPlaying = !this.audioPlaying; redraw(); };
      const vidBtn = document.getElementById('slwVidPlayBtn');
      if (vidBtn) vidBtn.onclick = () => { this.videoPlaying = !this.videoPlaying; redraw(); };
      const vidPrev = document.getElementById('slwVidPrev');
      if (vidPrev) vidPrev.onclick = () => { this.videoSlideIdx = Math.max(0, this.videoSlideIdx - 1); redraw(); };
      const vidNext = document.getElementById('slwVidNext');
      if (vidNext) vidNext.onclick = () => { this.videoSlideIdx += 1; redraw(); };
      container.querySelectorAll('.slw-vid-chap').forEach((b) => (b.onclick = () => { this.videoSlideIdx = Number(b.dataset.sidx); redraw(); }));

      const fcFlip = document.getElementById('slwFlipCard');
      if (fcFlip) fcFlip.onclick = () => { this.flashcardFlipped = !this.flashcardFlipped; redraw(); };
      const fcP = document.getElementById('slwFcPrev');
      if (fcP) fcP.onclick = () => { this.flashcardIdx = Math.max(0, this.flashcardIdx - 1); this.flashcardFlipped = false; redraw(); };
      const fcN = document.getElementById('slwFcNext');
      if (fcN) fcN.onclick = () => { this.flashcardIdx += 1; this.flashcardFlipped = false; redraw(); };

      const rstQ = document.getElementById('slwResetQuiz');
      if (rstQ) rstQ.onclick = () => { this.pqState[course.subjectCode] = { sel: {}, submitted: {} }; redraw(); };
      const pqSt = this.pqState[course.subjectCode];
      if (pqSt) {
        container.querySelectorAll('.slw-q-opt').forEach((b) => (b.onclick = () => { pqSt.sel[b.dataset.qid] = Number(b.dataset.oi); redraw(); }));
        container.querySelectorAll('.slw-q-sub').forEach((b) => (b.onclick = () => { pqSt.submitted[b.dataset.qid] = pqSt.sel[b.dataset.qid]; redraw(); }));
      }

      // Tab 5: Completed Assessments & Assignments
      container.querySelectorAll('.slw-take-asmt').forEach((b) => (b.onclick = () => {
        const a = S.state.assessments.find((x) => x.id === b.dataset.aid) || S.state.assessments.find((x) => x.subjectCode === course.subjectCode);
        if (!a) return;
        const aqs = S.state.questionBank.filter((q) => a.questionIds.includes(q.id));
        S.openModal(a.title, `Answer all questions within ${a.durationMinutes} mins (${a.totalMarks} marks).`, `
          <form id="slwExamForm" class="vstack gap-3 small">
            ${aqs.map((q, qi) => `<div class="border rounded-3 p-3"><div class="fw-bold mb-2">Q${qi + 1}. ${S.esc(q.question)}</div>${(q.options || []).map((o, oi) => `<label class="d-block mb-1 cursor-pointer"><input type="radio" name="${q.id}" value="${oi}"> ${S.esc(o)}</label>`).join('')}</div>`).join('')}
            <div class="text-end"><button class="btn btn-success btn-sm" type="submit">Submit Assessment</button></div>
          </form>`);
        document.getElementById('slwExamForm').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          let right = 0;
          aqs.forEach((q) => { if (fd.get(q.id) !== null && Number(fd.get(q.id)) === q.correctOptionIndex) right++; });
          const marksObt = right * 2;
          const pct = Math.round((right / Math.max(1, aqs.length)) * 100);
          a.status = 'Completed';
          a.attemptScore = pct;
          a.attemptedAt = new Date().toISOString().slice(0, 10);
          S.state.studentAttempts = S.state.studentAttempts || {};
          const existing = S.state.studentAttempts[course.subjectCode] || this.getAssessmentAttempts(course);
          existing.unshift({
            id: a.id,
            attemptNo: existing.length + 1,
            title: a.title,
            timing: `${new Date().toLocaleDateString('en-GB')} · Completed`,
            marksStr: `${marksObt} / ${a.totalMarks}`,
            band: pct < 50 ? 'Weak' : pct < 75 ? 'Average' : 'Good',
          });
          S.state.studentAttempts[course.subjectCode] = existing;
          if (m.rec) m.rec.assessmentScore = pct;
          S.save();
          S.closeModal();
          S.toast('Assessment Submitted!', `Score: ${pct}%`);
          redraw();
        };
      }));

      container.querySelectorAll('.slw-sub-asgn').forEach((b) => (b.onclick = () => {
        const a = S.state.assignments.find((x) => x.id === b.dataset.gid);
        if (!a) return;
        S.openModal('Submit Assignment', `${a.subjectCode} — ${a.title}`, `
          <form id="slwAsgnForm" class="vstack gap-3 small">
            <p class="mb-0 text-muted">${S.esc(a.instructions)}</p>
            <div><label class="form-label fw-semibold">Select File (Simulation)</label><input type="file" class="form-control form-control-sm" id="slwAsgnFile"></div>
            <div><label class="form-label fw-semibold">File Name</label><input class="form-control form-control-sm" id="slwAsgnName" value="${S.esc(me.name.replace(/\s+/g, '_'))}_${a.subjectCode}.pdf" required></div>
            <div class="text-end"><button class="btn btn-success btn-sm" type="submit">Submit Assignment</button></div>
          </form>`, '', 'modal-md');
        document.getElementById('slwAsgnFile').onchange = (e) => {
          if (e.target.files[0]) document.getElementById('slwAsgnName').value = e.target.files[0].name;
        };
        document.getElementById('slwAsgnForm').onsubmit = (e) => {
          e.preventDefault();
          a.submissionStatus = 'Submitted';
          a.submittedFile = document.getElementById('slwAsgnName').value;
          S.save();
          S.closeModal();
          S.toast('Assignment Submitted!', a.submittedFile);
          redraw();
        };
      }));

      // Tab 6: Old Question Papers
      const qpSemSel = document.getElementById('slwQpSemSel');
      const qpYearSel = document.getElementById('slwQpYearSel');
      if (qpSemSel) qpSemSel.onchange = (e) => { this.oldPaperSem = e.target.value; redraw(); };
      if (qpYearSel) qpYearSel.onchange = (e) => { this.oldPaperYear = e.target.value; redraw(); };
      container.querySelectorAll('.slw-qp-view').forEach((b) => (b.onclick = () => {
        const qp = (S.state.oldQuestionPapers || []).find((x) => x.id === b.dataset.qid);
        if (!qp) return;
        S.openModal(qp.title, `${course.subjectCode} · ${qp.semSession} ${qp.year} · Max Marks: ${qp.totalMarks || 100}`, `<pre class="small mb-0" style="white-space:pre-wrap;">${S.esc(qp.questionsText)}</pre>`, `<button type="button" class="btn btn-navy btn-sm fw-semibold" id="slwQpExpModal"><i class="bi bi-arrows-fullscreen me-1"></i>Open Full Screen in Next Tab</button>`, 'modal-lg');
        const btn = document.getElementById('slwQpExpModal');
        if (btn) btn.onclick = () => S.openFullscreenTab(qp.title, `${course.subjectCode} · ${qp.semSession} ${qp.year}`, `<pre style="white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.6;">${S.esc(qp.questionsText)}</pre>`);
      }));
      container.querySelectorAll('.slw-qp-expand').forEach((b) => (b.onclick = () => {
        const qp = (S.state.oldQuestionPapers || []).find((x) => x.id === b.dataset.qid);
        if (qp) S.openFullscreenTab(qp.title, `${course.subjectCode} · ${qp.semSession} ${qp.year} · Max Marks: ${qp.totalMarks || 100}`, `<pre style="white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.6;">${S.esc(qp.questionsText)}</pre>`);
      }));
    },
  };

  global.StudentModule = StudentModule;
})(window);
