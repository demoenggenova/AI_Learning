(function (global) {
  const S = global.EduStore;

  const StudentModule = {
    activeCourseCode: 'BCA202',
    activeSemesterTab: 2, // Default to Semester 2 (Current Semester)
    activeCategory: 'overview', // 'overview' | 'learn' | 'ai-practice' | 'assessments' | 'progress'
    activeLearnSub: 'materials', // 'materials' | 'videos' | 'presentations' | 'books'
    activeAISub: 'tutor', // 'tutor' | 'practice' | 'flashcards'
    activeTopicId: 'top-dsa-6',
    expandedUnits: {},
    courseChatHistories: {},
    pqState: {},
    pqFilters: { unit: 'All', type: 'All', difficulty: 'All' },
    flashcardIdx: 0,
    flashcardFlipped: false,

    navItems() {
      return [];
    },

    render(pageId, container, rerender) {
      if (pageId === 'course-learning') {
        return this.courseWorkspace(container, rerender);
      }
      if (pageId === 'topic-learning') {
        return this.topicLearningScreen(container, rerender);
      }
      return this.dashboard(container, rerender);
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
            c.sharedAccessProgrammes.includes(me.programmeCode))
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
      if (m.nextPendingEntry) return m.nextPendingEntry.unitId;
      const activeEntry = m.allTopics.find((x) => x.topic.id === this.activeTopicId);
      if (activeEntry) return activeEntry.unitId;
      return course.units[0]?.id || null;
    },

    getTopicStatusMap(course, m) {
      const map = {};
      const nextRecId = m.nextPendingEntry ? m.nextPendingEntry.topic.id : null;
      course.units.forEach((u) => {
        let earlierIncomplete = 0;
        u.topics.forEach((tp) => {
          if (m.completedIds.includes(tp.id)) {
            map[tp.id] = 'completed';
          } else {
            if (earlierIncomplete >= 2) {
              map[tp.id] = 'locked';
            } else if (tp.id === nextRecId) {
              map[tp.id] = 'recommended';
            } else if (tp.id === this.activeTopicId) {
              map[tp.id] = 'current';
            } else {
              map[tp.id] = 'pending';
            }
            earlierIncomplete += 1;
          }
        });
      });
      return map;
    },

    saveLearningPosition(course, topicId, formatTab) {
      if (!course) return;
      S.state.coursePositions = S.state.coursePositions || {};
      S.state.coursePositions[course.subjectCode] = {
        topicId,
        formatTab: formatTab || this._topicFormat || 'notes',
      };
      const me = this.me();
      const rec = S.state.studentProgress.find(
        (p) => p.studentId === me.studentId && p.subjectCode === course.subjectCode
      );
      const tpEntry = course.units.flatMap((u) => u.topics).find((t) => t.id === topicId);
      if (rec && tpEntry) rec.lastAccessedTopic = tpEntry.title;
      S.save();
    },

    openCourse(code, category = 'overview', sub = null) {
      this.activeCourseCode = code;
      this.activeCategory = category;
      if (category === 'learn' && sub) this.activeLearnSub = sub;
      if (category === 'ai-practice' && sub) this.activeAISub = sub;
      const course = S.state.courses.find((c) => c.subjectCode === code);
      if (course) {
        const m = this.courseMetrics(course);
        const saved = S.state.coursePositions?.[code];
        if (saved && m.allTopics.some((x) => x.topic.id === saved.topicId)) {
          this.activeTopicId = saved.topicId;
          this._topicFormat = saved.formatTab || 'notes';
        } else {
          this.activeTopicId = m.nextPendingEntry?.topic.id || m.allTopics[0]?.topic.id || null;
        }
        const curUnitId = this.getCurrentLearningUnit(course, m);
        this.expandedUnits = curUnitId ? { [curUnitId]: true } : {};
      }
      global.EduApp.navigate('course-learning');
    },

    openTopic(code, topicId) {
      this.activeCourseCode = code;
      this.activeTopicId = topicId;
      const course = S.state.courses.find((c) => c.subjectCode === code);
      if (course) {
        const entryUnit = course.units.find((u) => u.topics.some((t) => t.id === topicId));
        if (entryUnit) this.expandedUnits = { [entryUnit.id]: true };
        this.saveLearningPosition(course, topicId, this._topicFormat);
      }
      global.EduApp.navigate('topic-learning');
    },

    continueLastActive() {
      const code = this.activeCourseCode || 'BCA202';
      const course = S.state.courses.find((c) => c.subjectCode === code) || this.enrolledCourses()[0];
      if (!course) return;
      const m = this.courseMetrics(course);
      const targetId = m.nextPendingEntry?.topic.id || S.state.coursePositions?.[course.subjectCode]?.topicId || m.allTopics[0]?.topic.id;
      this.openTopic(course.subjectCode, targetId);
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
      const mAfter = this.courseMetrics(course);
      const nextUnitId = this.getCurrentLearningUnit(course, mAfter);
      if (nextUnitId) this.expandedUnits = { [nextUnitId]: true };
      prog.lastAccessedTopic = topicTitle;
      S.save();
    },

    // =========================================================================
    // 3. STUDENT DASHBOARD (NO separate Academic Overview card)
    // =========================================================================
    dashboard(container, rerender) {
      const me = this.me();
      const courses = this.enrolledCourses();
      const stats = courses.map((c) => ({ course: c, m: this.courseMetrics(c) }));
      const totalCompleted = stats.reduce((acc, s) => acc + s.m.completedCount, 0);
      const totalTopics = stats.reduce((acc, s) => acc + s.m.totalCount, 0);
      const totalPending = Math.max(0, totalTopics - totalCompleted);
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
        <!-- A. Welcome Header (Compact & Standardized Brand Colors) -->
        <section class="welcome-strip px-3 px-sm-4 py-3 mb-3">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <h4 class="fw-bold mb-1.5" style="font-size:1.25rem;">Welcome back, ${S.esc(me.name)}</h4>
              <div class="d-flex flex-wrap align-items-center gap-1.5" style="font-size:12px;">
                <span class="badge bg-light text-dark border fw-semibold">ID: ${S.esc(me.studentId)}</span>
                <span class="badge bg-light text-dark border fw-semibold">${S.esc(me.programmeCode)}</span>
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

        <!-- C. My Courses (Compact Cards + Semester Tabs) -->
        <section class="mb-3">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2.5">
            <div>
              <h5 class="fw-bold mb-0" style="font-size:1.08rem;">My Courses</h5>
              <span class="text-muted" style="font-size:12.5px;">Select a semester tab to open its courses (${courses.length} enrolled · ${overallPct}% overall)</span>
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
                    <!-- Top Row -->
                    <div>
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1.5">
                        <div class="d-flex align-items-center gap-2">
                          <span class="badge bg-primary-subtle text-primary font-monospace" style="font-size:11.5px;">${S.esc(course.subjectCode)}</span>
                          <span class="text-muted" style="font-size:12px;">Semester ${course.semester} · ${unitCountLabel}</span>
                        </div>
                        <span class="status-pill ${avgScore >= 80 ? 'status-success' : 'status-neutral'}" style="font-size:11.5px;padding:0.15rem 0.55rem;">Score: ${avgScore}%</span>
                      </div>

                      <!-- Course Info & % -->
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

                    <!-- Progress & Focus -->
                    <div>
                      <div class="d-flex justify-content-between align-items-center mb-1" style="font-size:12.5px;">
                        <span><strong class="text-success">${m.completedCount}</strong> of <strong>${m.totalCount}</strong> topics</span>
                        <span class="text-muted">${m.pendingCount} pending</span>
                      </div>
                      <div class="progress w-100 mb-2" style="height:7px;">
                        <div class="progress-bar ${m.pct === 100 ? 'bg-success' : 'bg-primary'}" style="width:${m.pct}%"></div>
                      </div>
                      ${weakList.length ? `
                        <div class="course-focus-strip bg-warning-subtle text-warning fw-semibold text-truncate">
                          <i class="bi bi-exclamation-triangle me-1"></i>Focus: ${S.esc(weakList[0])}
                        </div>
                      ` : `
                        <div class="course-focus-strip bg-success-subtle text-success fw-semibold">
                          <i class="bi bi-check-circle me-1"></i>All Topics Completed
                        </div>
                      `}
                    </div>

                    <!-- Compact Action Area -->
                    <div class="d-flex gap-2">
                      <button class="btn btn-navy btn-compact-action flex-grow-1 gap-1.5 open-crs" data-code="${course.subjectCode}">
                        <span>Continue Learning</span>
                        <i class="bi bi-arrow-right"></i>
                      </button>
                      <button class="btn btn-outline-secondary btn-compact-action px-3 open-crs-cat" data-code="${course.subjectCode}" data-cat="progress">
                        Progress
                      </button>
                    </div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </section>

        <!-- D. AI Study Recommendations (Compact) -->
        <section class="mb-3">
          <div class="saas-card p-3">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2.5">
              <div>
                <h6 class="fw-bold mb-0"><i class="bi bi-stars text-primary me-1.5"></i>AI Study Recommendations</h6>
                <span class="text-muted" style="font-size:12px;">Revision plan generated from recent quiz diagnostics</span>
              </div>
              <span class="status-pill status-warning"><i class="bi bi-lightning-charge me-1"></i>Weak Topic Detected</span>
            </div>
            ${S.state.recommendations.map((rec) => `
              <div class="border border-warning-subtle rounded-3 p-3 bg-light">
                <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2.5">
                  <div>
                    <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <span class="badge bg-warning-subtle text-warning fw-semibold"><i class="bi bi-exclamation-triangle-fill me-1"></i>Weak Topic: ${S.esc(rec.subjectCode)} – ${S.esc(rec.unit)}</span>
                      <span class="fw-bold small">${S.esc(rec.triggerReason)}</span>
                    </div>
                    <div class="text-muted" style="font-size:12px;"><strong>Reason:</strong> Diagnostic quiz performance fell below the 75% mastery benchmark on pointer traversal and boundary cases.</div>
                  </div>
                </div>
                <div class="row g-2 align-items-stretch" style="font-size:13px;">
                  ${rec.actions.map((act) => {
                    const targetCat = act.type === 'notes' || act.type === 'video' || act.type === 'book' ? 'learn' : (act.type === 'mcq' || act.type === 'tutor') ? 'ai-practice' : 'assessments';
                    const targetSub = act.type === 'video' ? 'videos' : act.type === 'book' ? 'books' : act.type === 'mcq' ? 'practice' : act.type === 'tutor' ? 'tutor' : 'materials';
                    const actionLabel = act.type === 'notes' ? 'Review Notes' : act.type === 'video' ? 'Watch Lesson' : act.type === 'book' ? 'Read Textbook' : act.type === 'mcq' ? 'Practice MCQs' : act.type === 'tutor' ? 'Ask AI Tutor' : 'Retake Quiz';
                    return `
                      <div class="col-12 col-md-6">
                        <div class="d-flex justify-content-between align-items-center gap-2 bg-white border rounded-3 px-3 py-2 h-100">
                          <label class="d-flex align-items-center gap-2 mb-0 cursor-pointer flex-grow-1 min-w-0">
                            <input type="checkbox" class="form-check-input mt-0 shrink-0 dash-rec-chk" data-rid="${rec.id}" data-aid="${act.id}" ${act.done ? 'checked' : ''}>
                            <span class="${act.done ? 'text-decoration-line-through text-muted' : 'fw-medium'}">${S.esc(act.label)}</span>
                          </label>
                          <button class="btn btn-outline-primary btn-rec-action text-nowrap shrink-0 dash-rec-go" data-code="${rec.subjectCode}" data-cat="${targetCat}" data-sub="${targetSub}">${actionLabel}</button>
                        </div>
                      </div>`;
                  }).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- F. Upcoming Assessments, G. Pending Assignments & H. Notifications (Compact) -->
        <section class="row g-3" id="dashboardNotificationsSection">
          <div class="col-lg-4">
            <div class="saas-card p-3 h-100 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-center mb-2.5">
                <h6 class="fw-bold mb-0">Upcoming Assessments</h6>
                <span class="badge bg-light text-dark border">${upcomingAssessments.length}</span>
              </div>
              <div class="vstack gap-2" style="font-size:13px;">
                ${upcomingAssessments.slice(0, 3).map((a) => `
                  <div class="notif-card-clean p-2.5">
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                      <div class="d-flex align-items-center gap-1.5">
                        <span class="font-monospace fw-bold text-primary" style="font-size:12px;">${S.esc(a.subjectCode)}</span>
                        ${S.badgeHtml(a.status)}
                      </div>
                      <button class="btn btn-outline-primary btn-list-action open-crs-cat" data-code="${a.subjectCode}" data-cat="assessments">Open</button>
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
              <div class="vstack gap-2" style="font-size:13px;">
                ${pendingAssignments.slice(0, 3).map((a) => `
                  <div class="notif-card-clean p-2.5">
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                      <div class="d-flex align-items-center gap-1.5">
                        <span class="font-monospace fw-bold text-primary" style="font-size:12px;">${S.esc(a.subjectCode)}</span>
                        ${S.badgeHtml(a.submissionStatus)}
                      </div>
                      <button class="btn btn-outline-primary btn-list-action open-crs-cat" data-code="${a.subjectCode}" data-cat="assessments">Submit</button>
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
                <h6 class="fw-bold mb-0">Notifications</h6>
                <div class="d-flex gap-2">
                  <button class="btn btn-link btn-sm p-0 text-decoration-none" style="font-size:12px;" id="dashMarkAllRead">Mark Read</button>
                  <button class="btn btn-link btn-sm p-0 text-decoration-none" style="font-size:12px;" id="dashViewAllNotifs">View All</button>
                </div>
              </div>
              <div class="vstack gap-2" style="font-size:13px;">
                ${myNotifs.slice(0, 3).map((n) => `
                  <div class="notif-card-clean ${!n.read ? 'notif-unread' : ''} p-2.5">
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                      <div class="d-flex align-items-center gap-1.5">
                        ${!n.read ? '<span class="unread-dot" title="Unread"></span>' : ''}
                        <span class="badge bg-light text-dark border" style="font-size:10.5px;">${S.esc(n.category || 'Academic')}</span>
                        ${!n.read ? '<span class="text-primary fw-semibold" style="font-size:11px;">Unread</span>' : ''}
                      </div>
                      <div class="d-flex align-items-center gap-2">
                        <span class="text-muted" style="font-size:11px;">${S.esc(n.time)}</span>
                        ${!n.read ? `<button class="btn btn-link btn-sm p-0 text-decoration-none mark-one-notif" data-id="${n.id}" title="Mark as read"><i class="bi bi-check2"></i></button>` : ''}
                      </div>
                    </div>
                    <div class="fw-semibold">${S.esc(n.title)}</div>
                    <div class="text-muted mt-0.5" style="font-size:12px;">${S.esc(n.message)}</div>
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
      container.querySelectorAll('.open-crs').forEach((b) => (b.onclick = () => this.openCourse(b.dataset.code, 'overview')));
      container.querySelectorAll('.open-crs-cat').forEach((b) => (b.onclick = () => this.openCourse(b.dataset.code, b.dataset.cat)));
      container.querySelectorAll('.dash-rec-go').forEach((b) => (b.onclick = () => this.openCourse(b.dataset.code, b.dataset.cat, b.dataset.sub)));
      container.querySelectorAll('.dash-rec-chk').forEach((chk) => (chk.onchange = () => {
        const rec = S.state.recommendations.find((r) => r.id === chk.dataset.rid);
        const act = rec.actions.find((a) => a.id === chk.dataset.aid);
        act.done = !act.done;
        S.save();
        rerender();
      }));
      container.querySelectorAll('.mark-one-notif').forEach((b) => (b.onclick = () => {
        const n = S.state.notifications.find((x) => x.id === b.dataset.id);
        if (n) n.read = true;
        S.save();
        rerender();
      }));
      document.getElementById('dashMarkAllRead').onclick = () => {
        S.state.notifications.forEach((n) => { if (n.role === 'student' || n.role === 'all') n.read = true; });
        S.save();
        S.toast('Notifications Marked Read', '', 'info');
        rerender();
      };
      document.getElementById('dashViewAllNotifs').onclick = () => {
        S.openModal('All Notifications', 'Academic & Course Alerts', myNotifs.map((n) => `
          <div class="notif-card-clean ${!n.read ? 'notif-unread' : ''} p-3 mb-2 small">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="d-inline-flex align-items-center gap-1.5">${!n.read ? '<span class="unread-dot"></span>' : ''}<span class="badge bg-light text-dark border" style="font-size:10.5px;">${S.esc(n.category || 'Academic')}</span></span>
              <small class="text-muted">${S.esc(n.time)}</small>
            </div>
            <div class="fw-semibold">${S.esc(n.title)}</div>
            <div class="text-muted mt-0.5">${S.esc(n.message)}</div>
          </div>`).join(''), '', 'modal-md');
      };
    },

    // =========================================================================
    // 4. COURSE WORKSPACE (5 Clean Navigation Categories)
    // =========================================================================
    courseWorkspace(container, rerender) {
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

      const categories = [
        { id: 'overview', label: 'Overview', icon: 'bi-compass' },
        { id: 'learn', label: 'Learn', icon: 'bi-book-half' },
        { id: 'ai-practice', label: 'AI & Practice', icon: 'bi-robot' },
        { id: 'assessments', label: 'Assessments', icon: 'bi-clipboard-check' },
        { id: 'progress', label: 'Progress', icon: 'bi-graph-up' },
      ];

      let bodyHtml = '';
      if (this.activeCategory === 'overview') bodyHtml = this.renderOverview(course, subject, m);
      else if (this.activeCategory === 'learn') bodyHtml = this.renderLearn(course, m, activeEntry);
      else if (this.activeCategory === 'ai-practice') bodyHtml = this.renderAIPractice(course, m, activeEntry);
      else if (this.activeCategory === 'assessments') bodyHtml = this.renderAssessments(course);
      else bodyHtml = this.renderProgress(course, m);

      container.innerHTML = `
        <!-- A. Course Header -->
        <div class="saas-card p-3 p-md-4 mb-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <button class="btn btn-outline-secondary btn-sm" id="cwBackDash">
              <i class="bi bi-arrow-left me-1"></i>Back to Dashboard
            </button>
            <button class="btn btn-primary btn-sm fw-semibold" id="cwContinueTopic">
              <i class="bi bi-play-fill me-1"></i>${m.nextPendingEntry ? 'Continue Learning' : 'Review Course'}
            </button>
          </div>

          <div class="row align-items-center g-3">
            <div class="col-lg-8">
              <div class="d-flex flex-wrap align-items-center gap-2 mb-1.5">
                <span class="badge bg-primary-subtle text-primary font-monospace">${S.esc(course.subjectCode)}</span>
                <span class="badge bg-light text-dark border">${S.esc(course.programmeCode)} · Semester ${course.semester}</span>
                <span class="text-muted small">${course.units.length} Units · ${m.totalCount} Topics</span>
              </div>
              <h3 class="fw-bold mb-1">${S.esc(course.subjectName)}</h3>
              <div class="small text-muted">Faculty: <strong>${S.esc(course.professorName)}</strong>${m.nextPendingEntry ? ` · Next up: <strong class="text-primary">${S.esc(m.nextPendingEntry.topic.title)}</strong>` : ''}</div>
            </div>
            <div class="col-lg-4">
              <div class="bg-light rounded-3 p-3">
                <div class="d-flex justify-content-between small mb-1.5">
                  <span class="fw-semibold">Course Progress</span>
                  <strong class="text-primary">${m.pct}% (${m.completedCount}/${m.totalCount})</strong>
                </div>
                <div class="progress" style="height:8px;">
                  <div class="progress-bar bg-success" style="width:${m.pct}%"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- B. 5 Organized Navigation Categories -->
          <div class="border-top pt-3 mt-3">
            <div class="segmented-nav">
              ${categories.map((c) => `
                <button class="segmented-btn ${this.activeCategory === c.id ? 'active' : ''}" data-cat="${c.id}">
                  <i class="bi ${c.icon}"></i><span>${c.label}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div id="courseCategoryBody">${bodyHtml}</div>
      `;

      document.getElementById('cwBackDash').onclick = () => global.EduApp.navigate('dashboard');
      document.getElementById('cwContinueTopic').onclick = () =>
        this.openTopic(
          course.subjectCode,
          m.nextPendingEntry?.topic.id || activeEntry?.topic.id || m.allTopics[0]?.topic.id
        );

      container.querySelectorAll('.segmented-btn').forEach((b) => {
        b.onclick = () => {
          this.activeCategory = b.dataset.cat;
          this.courseWorkspace(container, rerender);
        };
      });

      this.bindWorkspaceEvents(container, course, m, activeEntry, () =>
        this.courseWorkspace(container, rerender)
      );
    },

    // =========================================================================
    // 5. COURSE OVERVIEW (Compact Intro + Dominant Course Curriculum)
    // =========================================================================
    renderOverview(course, subject, m) {
      const statusMap = this.getTopicStatusMap(course, m);
      const currentUnitId = this.getCurrentLearningUnit(course, m);
      const hasBooks = S.state.referenceBooks.some((b) => b.subjectCode === course.subjectCode);
      const nextEntry = m.nextPendingEntry;

      return `
        <div class="row g-4 align-items-start">
          <div class="col-lg-4">
            <div class="saas-card p-3 p-md-4">
              <h6 class="fw-bold mb-2">Course Introduction</h6>
              <p class="small text-muted mb-3">${S.esc(course.description)}</p>
              <div class="fw-bold small mb-1">Syllabus Overview</div>
              <p class="small text-muted mb-3">${S.esc(subject?.syllabus || course.description)}</p>
              ${subject?.learningOutcomes ? `
                <div class="fw-bold small mb-1">Learning Outcomes</div>
                <ul class="small text-muted ps-3 mb-3">
                  ${subject.learningOutcomes.map((o) => `<li class="mb-1">${S.esc(o)}</li>`).join('')}
                </ul>` : ''}
              <div class="bg-light rounded-3 p-2.5 small">
                <div class="fw-bold mb-1"><i class="bi bi-megaphone text-primary me-1"></i>Course Announcements</div>
                <div class="text-muted" style="font-size:12px;">Mid-term diagnostic assessment open until 05 Dec 2026. Review Unit 2 before attempting.</div>
              </div>
            </div>
          </div>

          <div class="col-lg-8">
            <div class="saas-card p-3 p-md-4">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h5 class="fw-bold mb-0">Course Curriculum</h5>
                  <small class="text-muted">Click any unlocked topic row to open its dedicated learning workspace</small>
                </div>
                <div class="d-flex flex-wrap align-items-center gap-2" style="font-size:11.5px;">
                  <span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-circle-fill me-1"></i>Completed</span>
                  <span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-stars me-1"></i>Next Recommended</span>
                  <span class="badge bg-light text-secondary border"><i class="bi bi-circle me-1"></i>Pending</span>
                  <span class="badge bg-light text-muted border"><i class="bi bi-lock-fill me-1"></i>Locked</span>
                </div>
              </div>

              ${nextEntry ? `
                <div class="border border-primary-subtle bg-primary-subtle rounded-3 p-2.5 px-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div class="small">
                    <span class="badge bg-primary me-1">Recommended Next</span>
                    <strong>${S.esc(nextEntry.unitTitle)}</strong> › <span class="fw-semibold">${S.esc(nextEntry.topic.title)}</span>
                    <span class="text-muted ms-1">(${nextEntry.topic.duration} min)</span>
                  </div>
                  <button class="btn btn-primary btn-sm open-topic-btn" data-tid="${nextEntry.topic.id}">
                    <i class="bi bi-play-fill me-1"></i>Start Topic
                  </button>
                </div>` : ''}

              <div class="vstack gap-2.5">
                ${course.units.map((u) => {
                  const doneInUnit = u.topics.filter((t) => m.completedIds.includes(t.id)).length;
                  const uPct = Math.round((doneInUnit / Math.max(1, u.topics.length)) * 100);
                  const isOpen = !!this.expandedUnits[u.id];
                  const isCurrentUnit = u.id === currentUnitId;
                  return `
                    <div class="border rounded-4 overflow-hidden ${isCurrentUnit ? 'border-primary-subtle' : ''}">
                      <button class="btn w-100 text-start p-3 d-flex justify-content-between align-items-center bg-light border-0 unit-acc-btn" data-uid="${u.id}">
                        <div class="pe-2">
                          <div class="d-flex flex-wrap align-items-center gap-2">
                            <span class="fw-bold small">${S.esc(u.title)}</span>
                            ${isCurrentUnit && uPct < 100 ? '<span class="badge bg-primary-subtle text-primary" style="font-size:10px;">Current Unit</span>' : ''}
                            ${uPct === 100 ? '<span class="badge bg-success-subtle text-success" style="font-size:10px;">Completed</span>' : ''}
                          </div>
                          <div class="text-muted" style="font-size:12px;">${doneInUnit} of ${u.topics.length} topics completed (${uPct}%)</div>
                        </div>
                        <div class="d-flex align-items-center gap-3 shrink-0">
                          <div class="progress d-none d-sm-flex" style="width:96px;height:7px;">
                            <div class="progress-bar ${uPct === 100 ? 'bg-success' : 'bg-primary'}" style="width:${uPct}%;height:100%;"></div>
                          </div>
                          <i class="bi ${isOpen ? 'bi-chevron-up' : 'bi-chevron-down'}"></i>
                        </div>
                      </button>
                      ${isOpen ? `
                        <div class="p-2.5 p-md-3 vstack gap-2 bg-white">
                          ${u.topics.map((tp, tIdx) => {
                            const st = statusMap[tp.id] || 'pending';
                            const isDone = st === 'completed';
                            const isRec = st === 'recommended';
                            const isCur = st === 'current';
                            const isLocked = st === 'locked';
                            const rowCls = isDone ? 'topic-row-completed' : isRec ? 'topic-row-recommended' : isCur ? 'topic-row-current' : isLocked ? 'topic-row-locked' : '';
                            const iconHtml = isDone
                              ? '<i class="bi bi-check-circle-fill text-success fs-5"></i>'
                              : isRec || isCur
                              ? '<i class="bi bi-play-circle-fill text-primary fs-5"></i>'
                              : isLocked
                              ? '<i class="bi bi-lock-fill text-muted fs-5"></i>'
                              : '<i class="bi bi-circle text-secondary fs-5"></i>';
                            const badgeHtml = isDone
                              ? '<span class="status-pill status-success">Completed</span>'
                              : isRec
                              ? '<span class="status-pill status-info">Next Recommended</span>'
                              : isCur
                              ? '<span class="status-pill status-indigo">Current</span>'
                              : isLocked
                              ? '<span class="status-pill status-neutral">Locked</span>'
                              : '<span class="status-pill status-warning">Pending</span>';
                            return `
                              <div class="topic-row ${rowCls}" role="button" tabindex="0" data-tid="${tp.id}" data-locked="${isLocked}" title="${isLocked ? 'Complete earlier topics in this unit to unlock' : `Open ${tp.title}`}">
                                <div class="d-flex align-items-start gap-2.5 min-w-0 flex-grow-1">
                                  <div class="pt-0.5 shrink-0">${iconHtml}</div>
                                  <div class="min-w-0 flex-grow-1">
                                    <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                                      <span class="fw-semibold small">${tIdx + 1}. ${S.esc(tp.title)}</span>
                                      ${badgeHtml}
                                    </div>
                                    <div class="d-flex flex-wrap align-items-center gap-1.5 text-muted" style="font-size:11.5px;">
                                      <span class="me-1"><i class="bi bi-clock me-1"></i>${tp.duration} min</span>
                                      <span class="resource-chip"><i class="bi bi-file-text"></i>Notes</span>
                                      <span class="resource-chip"><i class="bi bi-easel"></i>PPT/PDF</span>
                                      ${tp.video ? '<span class="resource-chip"><i class="bi bi-play-circle"></i>Video</span>' : ''}
                                      ${hasBooks ? '<span class="resource-chip"><i class="bi bi-journal-bookmark"></i>Books</span>' : ''}
                                    </div>
                                  </div>
                                </div>
                                <div class="shrink-0">
                                  ${isLocked
                                    ? '<span class="btn btn-outline-secondary btn-sm disabled"><i class="bi bi-lock me-1"></i>Locked</span>'
                                    : `<span class="btn ${isRec || isCur ? 'btn-primary' : isDone ? 'btn-outline-success' : 'btn-outline-primary'} btn-sm">${isDone ? 'Review' : isRec ? 'Resume' : 'Start'}</span>`}
                                </div>
                              </div>`;
                          }).join('')}
                        </div>` : ''}
                    </div>`;
                }).join('')}
              </div>
            </div>
          </div>
        </div>`;
    },

    // =========================================================================
    // 6. TOPIC LEARNING EXPERIENCE (Dedicated Lesson Learning Screen)
    // =========================================================================
    topicLearningScreen(container, rerender) {
      const course =
        S.state.courses.find((c) => c.subjectCode === this.activeCourseCode) ||
        this.enrolledCourses()[0];
      const m = this.courseMetrics(course);
      const statusMap = this.getTopicStatusMap(course, m);
      const idx = Math.max(0, m.allTopics.findIndex((x) => x.topic.id === this.activeTopicId));
      const entry = m.allTopics[idx] || m.allTopics[0];
      const t = entry.topic;
      const done = m.completedIds.includes(t.id);
      const books = S.state.referenceBooks.filter((b) => b.subjectCode === course.subjectCode);
      const approved = S.state.contentItems.filter((c) => c.subjectCode === course.subjectCode && c.status === 'Published');
      const curUnit = course.units.find((u) => u.id === entry.unitId);
      const unitDone = curUnit ? curUnit.topics.filter((x) => m.completedIds.includes(x.id)).length : 0;
      const unitTotal = curUnit ? curUnit.topics.length : 1;
      const unitPct = Math.round((unitDone / Math.max(1, unitTotal)) * 100);
      const prevEntry = idx > 0 ? m.allTopics[idx - 1] : null;
      const nextEntry = idx < m.allTopics.length - 1 ? m.allTopics[idx + 1] : null;
      const nextLocked = nextEntry && statusMap[nextEntry.topic.id] === 'locked';

      let formatTab = this._topicFormat || 'notes';
      if (formatTab === 'ppt' || formatTab === 'pdf') formatTab = 'slides-pdf';

      let tabBody = '';
      if (formatTab === 'notes') {
        tabBody = `
          <div class="reading-prose">
            <h5 class="fw-bold mb-2">Detailed Study Notes</h5>
            <p>${S.esc(t.notes)}</p>
            <h6 class="fw-bold mt-4 mb-2">Worked Example</h6>
            <div class="bg-light border rounded-3 p-3 font-monospace small mb-4">${S.esc(t.examples[0] || 'Worked code trace')}</div>
            <h6 class="fw-bold mb-2">Key Definitions</h6>
            <div class="vstack gap-2 small">
              ${t.definitions.map((d) => `<div class="border rounded-3 p-2.5"><strong>${S.esc(d.term)}:</strong> ${S.esc(d.definition)}</div>`).join('')}
            </div>
            ${approved.length ? `
              <h6 class="fw-bold mt-4 mb-2">Published Faculty Course Handouts</h6>
              <div class="vstack gap-2 small">${approved.map((a) => `<div class="border rounded-3 p-3"><strong>${S.esc(a.title)}</strong> (${S.esc(a.contentType)})<div class="text-muted mt-1">${S.esc(a.body)}</div></div>`).join('')}</div>` : ''}
          </div>`;
      } else if (formatTab === 'slides-pdf') {
        tabBody = `
          <div class="row g-4">
            <div class="col-md-6">
              <div class="bg-navy-hero rounded-4 p-4 h-100">
                <div class="text-info small fw-semibold mb-1">PPT SLIDE DECK · ${S.esc(course.subjectCode)}</div>
                <h5 class="fw-bold mb-3">${S.esc(t.title)}</h5>
                <ul class="small mb-0 ps-3">${t.objectives.map((o) => `<li class="mb-1.5">${S.esc(o)}</li>`).join('')}<li>${S.esc(t.summary)}</li></ul>
              </div>
            </div>
            <div class="col-md-6">
              <div class="border rounded-4 p-4 bg-light small h-100 d-flex flex-column justify-content-between">
                <div>
                  <div class="fw-bold mb-2"><i class="bi bi-file-earmark-pdf text-danger me-1"></i>${S.esc(course.subjectCode)}_${S.esc(t.title.replace(/\s+/g, '_'))}.pdf</div>
                  <p class="text-muted mb-2">${S.esc(t.notes)}</p>
                  <div class="font-monospace bg-white border rounded-2 p-2 mb-2">${S.esc(t.examples[0] || 'Worked example summary')}</div>
                </div>
                <button class="btn btn-outline-primary btn-sm align-self-start" id="tlDownloadPdf"><i class="bi bi-download me-1"></i>Download Study Sheet (Demo)</button>
              </div>
            </div>
          </div>`;
      } else if (formatTab === 'video') {
        tabBody = `
          <div class="bg-dark text-white rounded-4 p-5 text-center">
            <i class="bi bi-play-circle fs-1 text-info"></i>
            <h5 class="fw-bold mt-3">${S.esc(t.video)}</h5>
            <p class="small text-secondary mb-2">Simulated video lecture player for ${S.esc(course.subjectName)} · Duration: ${t.duration} mins</p>
            <span class="badge bg-info text-dark">HD Lecture Stream (Demo)</span>
          </div>`;
      } else if (formatTab === 'refs') {
        tabBody = `
          <div class="vstack gap-2 small">
            ${books.map((b) => `<div class="border rounded-3 p-3"><strong>${S.esc(b.title)}</strong> — ${S.esc(b.author)} (ISBN ${S.esc(b.isbn)})<div class="text-muted mt-1">${S.esc(b.chapter)}: ${S.esc(b.sampleExcerpt)}</div></div>`).join('') || '<p class="text-muted small mb-0">No reference books mapped to this course.</p>'}
          </div>`;
      } else if (formatTab === 'tutor') {
        if (!this.courseChatHistories[course.subjectCode]) {
          this.courseChatHistories[course.subjectCode] = [
            { role: 'ai', text: `Demo AI Tutor ready for ${course.subjectCode} → ${t.title}. Ask a question or pick a quick prompt below.` },
          ];
        }
        const chat = this.courseChatHistories[course.subjectCode];
        tabBody = `
          <div class="border rounded-4 p-3 bg-light">
            <div class="d-flex flex-wrap gap-1.5 mb-2.5">
              ${['Explain in simple terms', 'Give a worked example', 'Summarize key points', 'Ask me 3 quick MCQs'].map((p) => `<button class="btn btn-white bg-white border btn-sm tl-tutor-q" data-p="${p}" style="font-size:12px;"><i class="bi bi-stars text-primary me-1"></i>${p}</button>`).join('')}
            </div>
            <div class="chat-scroll bg-white border rounded-3 p-3 vstack gap-2 mb-2.5" style="height:240px;">
              ${chat.map((msg) => `<div class="${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}">${S.esc(msg.text)}</div>`).join('')}
            </div>
            <form id="tlTutorForm" class="input-group input-group-sm">
              <input class="form-control" id="tlTutorInput" placeholder="Ask AI Tutor about ${S.esc(t.title)}...">
              <button class="btn btn-navy" type="submit">Send</button>
            </form>
          </div>`;
      } else {
        const unitLabel = `Unit ${entry.unitNumber}`;
        const topicQs = S.state.questionBank.filter((q) => q.subjectCode === course.subjectCode && (q.unit === unitLabel || !q.unit));
        const qs = topicQs.length ? topicQs : S.state.questionBank.filter((q) => q.subjectCode === course.subjectCode);
        if (!this.pqState[course.subjectCode]) this.pqState[course.subjectCode] = { sel: {}, submitted: {} };
        const pqSt = this.pqState[course.subjectCode];
        tabBody = `
          <div class="vstack gap-3 small">
            ${qs.slice(0, 4).map((q, qi) => {
              const sub = pqSt.submitted[q.id];
              const curSel = pqSt.sel[q.id];
              return `
                <div class="border rounded-3 p-3">
                  <div class="d-flex justify-content-between mb-1"><span class="fw-bold text-primary">${S.esc(q.unit)} · ${S.esc(q.type)} · ${S.esc(q.difficulty)}</span><span class="text-muted">${q.marks}m</span></div>
                  <div class="fw-bold mb-2">Q${qi + 1}. ${S.esc(q.question)}</div>
                  ${q.type === 'MCQ' ? `
                    <div class="vstack gap-1.5 mb-2">
                      ${q.options.map((opt, oi) => `<button class="btn btn-sm text-start border tl-pq-opt ${sub !== undefined ? (oi === q.correctOptionIndex ? 'btn-success' : sub === oi ? 'btn-danger' : 'btn-light') : curSel === oi ? 'btn-primary' : 'btn-light'}" data-qid="${q.id}" data-oi="${oi}" ${sub !== undefined ? 'disabled' : ''}><strong>${String.fromCharCode(65 + oi)}.</strong> ${S.esc(opt)}</button>`).join('')}
                    </div>
                    ${sub !== undefined ? `<div class="alert alert-info py-2 mb-0">${S.esc(q.explanation)}</div>` : `<button class="btn btn-navy btn-sm tl-pq-sub" data-qid="${q.id}" ${curSel === undefined ? 'disabled' : ''}>Check Answer</button>`}
                  ` : `<div class="alert alert-light border mb-0"><strong>Sample Rubric:</strong> ${S.esc(q.explanation)}</div>`}
                </div>`;
            }).join('') || '<p class="text-muted small mb-0">No practice questions mapped yet.</p>'}
          </div>`;
      }

      container.innerHTML = `
        <div class="reading-shell">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <button class="btn btn-outline-secondary btn-sm" id="tlBackCourse">
              <i class="bi bi-arrow-left me-1"></i>Back to Course
            </button>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <span class="badge bg-light text-dark border py-2 px-2.5">Unit Progress: <strong class="text-primary">${unitPct}% (${unitDone}/${unitTotal})</strong></span>
              <span class="badge bg-light text-dark border py-2 px-2.5">Course Progress: <strong class="text-success">${m.pct}% (${m.completedCount}/${m.totalCount})</strong></span>
              <button class="btn btn-outline-primary btn-sm" id="tlAskTutor"><i class="bi bi-robot me-1"></i>AI Tutor</button>
              <button class="btn ${done ? 'btn-outline-success' : 'btn-success'} btn-sm" id="tlMarkDone">
                <i class="bi bi-check2-circle me-1"></i>${done ? 'Completed' : 'Mark as Completed'}
              </button>
            </div>
          </div>

          <div class="saas-card p-4 p-md-5 mb-4">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
              <span class="small fw-semibold text-primary">${S.esc(entry.unitTitle)} · Topic ${idx + 1} of ${m.totalCount}</span>
              ${done ? '<span class="status-pill status-success">Completed</span>' : '<span class="status-pill status-info">In Progress</span>'}
            </div>
            <h2 class="fw-bold mb-1">${S.esc(t.title)}</h2>
            <p class="text-muted small mb-3">${S.esc(t.summary)} · <i class="bi bi-clock me-1"></i>${t.duration} mins</p>

            <div class="bg-light border rounded-3 p-3 mb-4 small">
              <div class="fw-bold mb-1"><i class="bi bi-bullseye text-primary me-1"></i>Learning Objectives</div>
              <ul class="mb-0 ps-3">${t.objectives.map((o) => `<li>${S.esc(o)}</li>`).join('')}</ul>
            </div>

            <div class="segmented-nav mb-4">
              ${[
                ['notes', 'Study Notes', 'bi-file-text'],
                ['slides-pdf', 'PPT & PDF', 'bi-easel'],
                ['video', 'Video Lesson', 'bi-play-circle'],
                ['refs', 'Reference Books', 'bi-journal-bookmark'],
                ['tutor', 'AI Tutor', 'bi-robot'],
                ['practice', 'Practice Questions', 'bi-patch-question'],
              ].map(([id, lbl, ic]) => `
                <button class="segmented-btn ${formatTab === id ? 'active' : ''} tl-fmt-btn" data-fmt="${id}">
                  <i class="bi ${ic}"></i>${lbl}
                </button>`).join('')}
            </div>

            ${tabBody}

            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 border-top pt-4 mt-4">
              <button class="btn btn-outline-secondary btn-sm" id="tlPrev" ${!prevEntry ? 'disabled' : ''}>
                ← ${prevEntry ? S.esc(prevEntry.topic.title) : 'Previous Topic'}
              </button>
              <button class="btn ${nextLocked ? 'btn-outline-secondary' : 'btn-primary'} btn-sm" id="tlNext" ${!nextEntry ? 'disabled' : ''}>
                ${nextEntry ? (nextLocked ? `<i class="bi bi-lock me-1"></i>${S.esc(nextEntry.topic.title)}` : `${S.esc(nextEntry.topic.title)} →`) : 'End of Course'}
              </button>
            </div>
          </div>
        </div>`;

      document.getElementById('tlBackCourse').onclick = () => this.openCourse(course.subjectCode, 'overview');
      document.getElementById('tlAskTutor').onclick = () => {
        this._topicFormat = 'tutor';
        this.saveLearningPosition(course, t.id, 'tutor');
        this.topicLearningScreen(container, rerender);
      };
      document.getElementById('tlMarkDone').onclick = () => {
        this.toggleTopicDone(course, t.id, t.title);
        this.topicLearningScreen(container, rerender);
      };
      document.getElementById('tlPrev').onclick = () => {
        if (prevEntry) this.openTopic(course.subjectCode, prevEntry.topic.id);
      };
      document.getElementById('tlNext').onclick = () => {
        if (!nextEntry) return;
        if (nextLocked) {
          S.toast('Next Topic Locked', 'Complete earlier topics in this unit to unlock the next lesson.', 'warning');
          return;
        }
        this.openTopic(course.subjectCode, nextEntry.topic.id);
      };
      container.querySelectorAll('.tl-fmt-btn').forEach((b) => (b.onclick = () => {
        this._topicFormat = b.dataset.fmt;
        this.saveLearningPosition(course, t.id, b.dataset.fmt);
        this.topicLearningScreen(container, rerender);
      }));

      const dlPdf = document.getElementById('tlDownloadPdf');
      if (dlPdf) dlPdf.onclick = () => S.toast('PDF Preview Downloaded (Demo)', `${course.subjectCode}_${t.title}.pdf`, 'info');

      const sendLessonTutor = (q) => {
        if (!q.trim()) return;
        const chat = this.courseChatHistories[course.subjectCode];
        chat.push({ role: 'user', text: q });
        const ql = q.toLowerCase();
        let reply = `[Demo AI Tutor · ${t.title}]\n`;
        if (ql.includes('simple')) reply += t.summary;
        else if (ql.includes('example')) reply += `Worked Example: ${t.examples[0] || t.notes}`;
        else if (ql.includes('mcq')) reply += `Quick Practice:\n1) What key invariant governs ${t.title}?\n2) Verify boundary cases when applying ${t.objectives[0] || t.title}.`;
        else reply += `${t.notes}\nKey takeaway: ${t.objectives.join(' ')}`;
        chat.push({ role: 'ai', text: reply });
        this.topicLearningScreen(container, rerender);
      };
      container.querySelectorAll('.tl-tutor-q').forEach((b) => (b.onclick = () => sendLessonTutor(b.dataset.p)));
      const tlForm = document.getElementById('tlTutorForm');
      if (tlForm) tlForm.onsubmit = (e) => { e.preventDefault(); sendLessonTutor(document.getElementById('tlTutorInput').value); };

      const pqSt = this.pqState[course.subjectCode];
      if (pqSt) {
        container.querySelectorAll('.tl-pq-opt').forEach((b) => (b.onclick = () => {
          pqSt.sel[b.dataset.qid] = Number(b.dataset.oi);
          this.topicLearningScreen(container, rerender);
        }));
        container.querySelectorAll('.tl-pq-sub').forEach((b) => (b.onclick = () => {
          pqSt.submitted[b.dataset.qid] = pqSt.sel[b.dataset.qid];
          this.topicLearningScreen(container, rerender);
        }));
      }
    },

    // =========================================================================
    // LEARN CATEGORY (Materials, Videos, Presentations, Reference Books)
    // =========================================================================
    renderLearn(course, m) {
      const subTabs = [
        ['materials', 'Learning Materials & Study Notes'],
        ['videos', 'Video Lessons'],
        ['presentations', 'Presentations'],
        ['books', 'Reference Books'],
      ];
      const approved = S.state.contentItems.filter((c) => c.subjectCode === course.subjectCode && c.status === 'Published');
      const books = S.state.referenceBooks.filter((b) => b.subjectCode === course.subjectCode);

      let content = '';
      if (this.activeLearnSub === 'materials') {
        content = `
          <div class="row g-4">
            <div class="col-lg-6">
              <div class="saas-card p-4 h-100">
                <h6 class="fw-bold mb-3">Approved Course Materials (${approved.length})</h6>
                ${approved.map((a) => `<div class="border rounded-3 p-3 mb-2 small"><div class="d-flex justify-content-between mb-1"><strong>${S.esc(a.title)}</strong>${S.badgeHtml(a.status)}</div><div class="text-muted">${S.esc(a.body)}</div></div>`).join('') || '<p class="small text-muted">No published handouts yet.</p>'}
              </div>
            </div>
            <div class="col-lg-6">
              <div class="saas-card p-4 h-100">
                <h6 class="fw-bold mb-3">Unit-wise Study Notes</h6>
                <div class="vstack gap-2">${m.allTopics.slice(0, 8).map((x) => `
                  <div class="topic-row">
                    <div class="small"><strong>${S.esc(x.topic.title)}</strong><div class="text-muted" style="font-size:12px;">${S.esc(x.unitTitle)}</div></div>
                    <button class="btn btn-outline-primary btn-sm open-topic-btn" data-tid="${x.topic.id}">Read Notes</button>
                  </div>`).join('')}</div>
              </div>
            </div>
          </div>`;
      } else if (this.activeLearnSub === 'videos') {
        content = `
          <div class="row g-3">${m.allTopics.map((x) => `
            <div class="col-md-6 col-xl-4"><div class="saas-card overflow-hidden h-100 d-flex flex-column justify-content-between">
              <div><div class="bg-navy-hero p-4 text-center"><i class="bi bi-play-circle fs-1 text-info"></i></div>
                <div class="p-3 small"><div class="fw-bold">${S.esc(x.topic.video)}</div><div class="text-muted">${S.esc(x.unitTitle)}</div></div></div>
              <div class="p-3 pt-0"><button class="btn btn-outline-primary btn-sm w-100 play-vid-btn" data-title="${S.esc(x.topic.video)}">Play Lecture (Demo)</button></div>
            </div></div>`).join('')}</div>`;
      } else if (this.activeLearnSub === 'presentations') {
        content = `
          <div class="row g-3">${m.allTopics.slice(0, 6).map((x, i) => `
            <div class="col-md-6"><div class="saas-card p-4">
              <div class="small text-primary fw-semibold mb-1">DECK ${i + 1} · ${S.esc(x.unitTitle)}</div>
              <h6 class="fw-bold">${S.esc(x.topic.title)} — Lecture Slides</h6>
              <p class="small text-muted mb-3">${S.esc(x.topic.summary)}</p>
              <button class="btn btn-outline-primary btn-sm open-topic-btn" data-tid="${x.topic.id}">Open Slides</button>
            </div></div>`).join('')}</div>`;
      } else {
        content = `
          <div class="row g-3">${books.map((b) => `
            <div class="col-md-6"><div class="saas-card p-4 small h-100">
              <span class="badge bg-primary-subtle text-primary mb-2">${S.esc(b.unit)}</span>
              <h6 class="fw-bold">${S.esc(b.title)}</h6>
              <div class="text-muted mb-2">${S.esc(b.author)} · ISBN ${S.esc(b.isbn)}</div>
              <div class="bg-light rounded-3 p-3"><strong>${S.esc(b.chapter)}:</strong> ${S.esc(b.sampleExcerpt)}</div>
            </div></div>`).join('') || '<div class="col-12"><div class="saas-card p-4 small text-muted">No reference books mapped.</div></div>'}</div>`;
      }

      return `
        <div class="d-flex flex-wrap gap-2 mb-4">
          ${subTabs.map(([id, lbl]) => `<button class="btn btn-sm ${this.activeLearnSub === id ? 'btn-primary' : 'btn-light border'} learn-sub-btn" data-sub="${id}">${lbl}</button>`).join('')}
        </div>
        ${content}`;
    },

    // =========================================================================
    // 7 & 8. AI & PRACTICE CATEGORY (AI Tutor, Practice Questions, Flashcards)
    // =========================================================================
    renderAIPractice(course, m, activeEntry) {
      const subTabs = [
        ['tutor', 'AI Tutor'],
        ['practice', 'Practice Questions'],
        ['flashcards', 'Flashcards & Revision'],
      ];

      let inner = '';
      if (this.activeAISub === 'tutor') {
        if (!this.courseChatHistories[course.subjectCode]) {
          this.courseChatHistories[course.subjectCode] = [
            {
              role: 'ai',
              text: `Demo AI Tutor ready for ${course.subjectCode} (${course.subjectName}).\nContext: ${activeEntry?.unitTitle || 'Unit 1'} → ${activeEntry?.topic.title || ''}.\nSelect a suggested question or type below.`,
            },
          ];
        }
        const chat = this.courseChatHistories[course.subjectCode];
        inner = `
          <div class="row g-4">
            <div class="col-lg-4">
              <div class="saas-card p-4 small vstack gap-3">
                <div class="alert alert-warning mb-0 py-2"><strong>Frontend Demo AI:</strong> Simulated academic responses grounded in syllabus notes.</div>
                <div>
                  <label class="form-label fw-semibold">Topic Context</label>
                  <select class="form-select form-select-sm" id="aiTopicSelect">
                    ${m.allTopics.map((x) => `<option value="${x.topic.id}" ${activeEntry && activeEntry.topic.id === x.topic.id ? 'selected' : ''}>${S.esc(x.unitTitle)} — ${S.esc(x.topic.title)}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <div class="fw-bold mb-2">Suggested Questions</div>
                  <div class="vstack gap-1.5">
                    ${[
                      'Explain this topic in simple terms',
                      'Give a real-world example',
                      'Explain step by step',
                      'Generate five MCQs',
                      'Summarize this lesson',
                      'Compare two concepts',
                    ].map((p) => `<button class="btn btn-light border btn-sm text-start ct-prompt" data-p="${p}"><i class="bi bi-stars text-primary me-1"></i>${p}</button>`).join('')}
                  </div>
                </div>
                <button class="btn btn-outline-secondary btn-sm" id="clearTutorChat">Clear Conversation</button>
              </div>
            </div>
            <div class="col-lg-8">
              <div class="saas-card p-4 d-flex flex-column justify-content-between" style="min-height:460px;">
                <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3 small">
                  <span><strong>Context:</strong> ${S.esc(course.subjectCode)} → ${S.esc(activeEntry?.topic.title || '')}</span>
                  <span class="text-muted">Source: ABC Univ. Syllabus</span>
                </div>
                <div class="chat-scroll vstack gap-2.5 mb-3 flex-grow-1" id="ctChatScroll">
                  ${chat.map((msg) => `<div class="${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}">${S.esc(msg.text)}</div>`).join('')}
                </div>
                <form id="ctChatForm" class="input-group">
                  <input class="form-control" id="ctChatInput" placeholder="Ask about ${S.esc(activeEntry?.topic.title || course.subjectName)}...">
                  <button class="btn btn-navy" type="submit">Send</button>
                </form>
              </div>
            </div>
          </div>`;
      } else if (this.activeAISub === 'practice') {
        const allQs = S.state.questionBank.filter((q) => q.subjectCode === course.subjectCode);
        const filtered = allQs.filter((q) => {
          if (this.pqFilters.unit !== 'All' && q.unit !== this.pqFilters.unit) return false;
          if (this.pqFilters.type !== 'All' && q.type !== this.pqFilters.type) return false;
          if (this.pqFilters.difficulty !== 'All' && q.difficulty !== this.pqFilters.difficulty) return false;
          return true;
        });
        if (!this.pqState[course.subjectCode]) this.pqState[course.subjectCode] = { sel: {}, submitted: {} };
        const st = this.pqState[course.subjectCode];
        const mcqs = filtered.filter((q) => q.type === 'MCQ');
        const rightCount = mcqs.filter((q) => st.submitted[q.id] !== undefined && st.submitted[q.id] === q.correctOptionIndex).length;
        const unitsList = Array.from(new Set(allQs.map((q) => q.unit)));

        inner = `
          <div class="saas-card p-4 mb-3">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div class="d-flex flex-wrap gap-2">
                <select class="form-select form-select-sm w-auto pq-flt" data-k="unit"><option value="All">All Units</option>${unitsList.map((u) => `<option ${this.pqFilters.unit === u ? 'selected' : ''}>${S.esc(u)}</option>`).join('')}</select>
                <select class="form-select form-select-sm w-auto pq-flt" data-k="type"><option value="All">MCQ & Descriptive</option><option ${this.pqFilters.type === 'MCQ' ? 'selected' : ''}>MCQ</option><option ${this.pqFilters.type === 'Descriptive' ? 'selected' : ''}>Descriptive</option></select>
                <select class="form-select form-select-sm w-auto pq-flt" data-k="difficulty"><option value="All">All Difficulty</option>${['Easy', 'Medium', 'Hard'].map((d) => `<option ${this.pqFilters.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}</select>
              </div>
              <div class="d-flex align-items-center gap-2">
                <span class="badge bg-primary fs-6">Score: ${rightCount} / ${mcqs.length}</span>
                <button class="btn btn-outline-secondary btn-sm" id="retryPqBtn">Retry Practice</button>
              </div>
            </div>
            <div class="vstack gap-3 small">
              ${filtered.map((q, qi) => {
                const sub = st.submitted[q.id];
                const curSel = st.sel[q.id];
                return `
                  <div class="border rounded-4 p-3">
                    <div class="d-flex justify-content-between mb-1.5">
                      <span class="fw-bold text-primary">${q.unit} · ${q.type} · ${q.difficulty} (${q.marks}m)</span>
                      <span class="text-muted">${S.esc(q.topic || '')}</span>
                    </div>
                    <div class="fw-bold mb-2">Q${qi + 1}. ${S.esc(q.question)}</div>
                    ${q.type === 'MCQ' ? `
                      <div class="vstack gap-1.5 mb-2">
                        ${q.options.map((opt, oi) => `
                          <button class="btn btn-sm text-start border cpq-opt ${sub !== undefined ? (oi === q.correctOptionIndex ? 'btn-success' : sub === oi ? 'btn-danger' : 'btn-light') : curSel === oi ? 'btn-primary' : 'btn-light'}" data-qid="${q.id}" data-oi="${oi}" ${sub !== undefined ? 'disabled' : ''}>
                            <strong>${String.fromCharCode(65 + oi)}.</strong> ${S.esc(opt)}
                          </button>`).join('')}
                      </div>
                      ${sub !== undefined ? `<div class="alert alert-info py-2 mb-0"><strong>Answer:</strong> ${String.fromCharCode(65 + q.correctOptionIndex)} — ${S.esc(q.explanation)}</div>` : `<button class="btn btn-navy btn-sm cpq-sub-one" data-qid="${q.id}" ${curSel === undefined ? 'disabled' : ''}>Submit Answer</button>`}
                    ` : `
                      <div class="alert alert-light border mb-0"><strong>Sample Rubric:</strong> ${S.esc(q.explanation)}</div>
                    `}
                  </div>`;
              }).join('') || '<p class="text-muted mb-0">No questions match this filter.</p>'}
            </div>
          </div>`;
      } else {
        const cards = m.allTopics.flatMap((x) => x.topic.definitions.map((d) => ({ unit: x.unitTitle, topic: x.topic.title, term: d.term, def: d.definition })));
        const card = cards[this.flashcardIdx % Math.max(1, cards.length)];
        inner = card ? `
          <div class="saas-card p-5 text-center mx-auto" style="max-width:620px;">
            <div class="small text-primary fw-semibold mb-2">${S.esc(card.unit)} · ${S.esc(card.topic)}</div>
            <div class="border rounded-4 p-5 bg-light mb-4 cursor-pointer" id="flipFlashcard">
              ${this.flashcardFlipped ? `<h5 class="fw-semibold mb-0">${S.esc(card.def)}</h5><small class="text-muted d-block mt-2">(Definition — Click to flip)</small>` : `<h3 class="fw-bold mb-0">${S.esc(card.term)}</h3><small class="text-muted d-block mt-2">(Concept — Click to reveal definition)</small>`}
            </div>
            <div class="d-flex justify-content-between align-items-center">
              <button class="btn btn-outline-secondary btn-sm" id="fcPrev">← Previous</button>
              <span class="small text-muted">Card ${(this.flashcardIdx % cards.length) + 1} of ${cards.length}</span>
              <button class="btn btn-navy btn-sm" id="fcNext">Next →</button>
            </div>
          </div>` : '<div class="saas-card p-4 small text-muted">No flashcards available.</div>';
      }

      return `
        <div class="d-flex flex-wrap gap-2 mb-4">
          ${subTabs.map(([id, lbl]) => `<button class="btn btn-sm ${this.activeAISub === id ? 'btn-primary' : 'btn-light border'} ai-sub-btn" data-sub="${id}">${lbl}</button>`).join('')}
        </div>
        ${inner}`;
    },

    // =========================================================================
    // 9. ASSESSMENTS & ASSIGNMENTS CATEGORY
    // =========================================================================
    renderAssessments(course) {
      const asmtList = S.state.assessments.filter((a) => a.subjectCode === course.subjectCode);
      const asgnList = S.state.assignments.filter((a) => a.subjectCode === course.subjectCode);

      return `
        <div class="row g-4">
          <div class="col-lg-6">
            <div class="saas-card p-4 h-100">
              <h5 class="fw-bold mb-3">Course Assessments</h5>
              <div class="vstack gap-3">
                ${asmtList.map((a) => `
                  <div class="border rounded-3 p-3 small">
                    <div class="d-flex justify-content-between mb-1">
                      <span class="font-monospace fw-bold text-primary">${S.esc(a.subjectCode)}</span>
                      ${S.badgeHtml(a.status)}
                    </div>
                    <h6 class="fw-bold mb-1">${S.esc(a.title)}</h6>
                    <div class="text-muted mb-2">Duration: ${a.durationMinutes} mins · Marks: ${a.totalMarks} · Due: ${a.dueDate}</div>
                    ${a.attemptScore !== undefined ? `<div class="text-success fw-bold mb-2">Score: ${a.attemptScore}% (Attempted ${a.attemptedAt})</div>` : ''}
                    <button class="btn btn-navy btn-sm c-start-asmt" data-id="${a.id}">${a.status === 'Completed' ? 'Reattempt Assessment' : 'Start Assessment'}</button>
                  </div>
                `).join('') || '<p class="text-muted small mb-0">No assessments for this course.</p>'}
              </div>
            </div>
          </div>

          <div class="col-lg-6">
            <div class="saas-card p-4 h-100">
              <h5 class="fw-bold mb-3">Course Assignments</h5>
              <div class="vstack gap-3">
                ${asgnList.map((a) => `
                  <div class="border rounded-3 p-3 small">
                    <div class="d-flex justify-content-between mb-1">
                      <span class="font-monospace fw-bold text-primary">${S.esc(a.subjectCode)}</span>
                      ${S.badgeHtml(a.submissionStatus)}
                    </div>
                    <h6 class="fw-bold mb-1">${S.esc(a.title)}</h6>
                    <p class="text-muted mb-2">${S.esc(a.instructions)}</p>
                    <div class="text-muted mb-2">Due: ${a.dueDate} · Max Marks: ${a.maxMarks}</div>
                    ${a.submittedFile ? `<div class="text-success fw-semibold mb-1">Submitted: ${S.esc(a.submittedFile)}</div>` : ''}
                    ${a.grade !== undefined ? `<div class="text-primary fw-semibold">Grade: ${a.grade}/${a.maxMarks} — ${S.esc(a.feedback)}</div>` : ''}
                    ${a.submissionStatus === 'Pending' ? `<button class="btn btn-primary btn-sm c-open-asgn" data-id="${a.id}"><i class="bi bi-upload me-1"></i>Submit Assignment</button>` : ''}
                  </div>
                `).join('') || '<p class="text-muted small mb-0">No assignments for this course.</p>'}
              </div>
            </div>
          </div>
        </div>`;
    },

    // =========================================================================
    // 10. LEARNING PROGRESS CATEGORY
    // =========================================================================
    renderProgress(course, m) {
      const completed = m.allTopics.filter((x) => m.completedIds.includes(x.topic.id));
      const pending = m.allTopics.filter((x) => !m.completedIds.includes(x.topic.id));
      return `
        <div class="row g-4 mb-4">
          <div class="col-lg-5">
            <div class="saas-card p-4 h-100">
              <h5 class="fw-bold mb-3">Course & Unit Progress</h5>
              <div class="display-5 fw-bold text-primary mb-1">${m.pct}%</div>
              <div class="small text-muted mb-3">${m.completedCount} completed · ${m.pendingCount} pending · Score: ${m.rec ? m.rec.assessmentScore : 80}%</div>
              <div class="vstack gap-2.5 small">
                ${course.units.map((u) => {
                  const done = u.topics.filter((t) => m.completedIds.includes(t.id)).length;
                  const pct = Math.round((done / Math.max(1, u.topics.length)) * 100);
                  return `
                    <div>
                      <div class="d-flex justify-content-between mb-1"><span>${S.esc(u.title)}</span><strong>${pct}%</strong></div>
                      <div class="progress" style="height:7px;"><div class="progress-bar ${pct === 100 ? 'bg-success' : 'bg-primary'}" style="width:${pct}%"></div></div>
                    </div>`;
                }).join('')}
              </div>
              <div class="mt-3 pt-3 border-top small">
                <strong>Weak Topics:</strong> <span class="text-warning">${S.esc(m.rec?.weakTopics?.join(', ') || 'None — On Track')}</span>
              </div>
            </div>
          </div>

          <div class="col-lg-7">
            <div class="row g-3 h-100">
              <div class="col-md-6">
                <div class="saas-card p-4 h-100">
                  <h6 class="fw-bold text-success mb-3">Completed Topics (${completed.length})</h6>
                  <div class="vstack gap-2 small">
                    ${completed.map((x) => `
                      <div class="d-flex justify-content-between align-items-center bg-light rounded-3 px-3 py-2">
                        <span>${S.esc(x.topic.title)}</span>
                        <button class="btn btn-link btn-sm p-0 text-muted prog-toggle-t" data-tid="${x.topic.id}" data-title="${S.esc(x.topic.title)}">Undo</button>
                      </div>`).join('') || '<span class="text-muted">None yet.</span>'}
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="saas-card p-4 h-100">
                  <h6 class="fw-bold text-warning mb-3">Pending Topics (${pending.length})</h6>
                  <div class="vstack gap-2 small">
                    ${pending.map((x) => `
                      <div class="d-flex justify-content-between align-items-center border rounded-3 px-3 py-2">
                        <span>${S.esc(x.topic.title)}</span>
                        <button class="btn btn-outline-success btn-sm py-0 px-2 prog-toggle-t" data-tid="${x.topic.id}" data-title="${S.esc(x.topic.title)}">Complete</button>
                      </div>`).join('') || '<span class="text-success fw-semibold">All topics completed!</span>'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>`;
    },

    bindWorkspaceEvents(container, course, m, activeEntry, redraw) {
      container.querySelectorAll('.unit-acc-btn').forEach((b) => {
        b.onclick = () => {
          const uid = b.dataset.uid;
          const next = !this.expandedUnits[uid];
          this.expandedUnits = next ? { [uid]: true } : {};
          redraw();
        };
      });
      container.querySelectorAll('.topic-row[data-tid]').forEach((row) => {
        const activateRow = () => {
          if (row.dataset.locked === 'true') {
            S.toast('Topic Locked', 'Complete earlier topics in this unit to unlock this lesson.', 'warning');
            return;
          }
          this.openTopic(course.subjectCode, row.dataset.tid);
        };
        row.onclick = activateRow;
        row.onkeydown = (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activateRow();
          }
        };
      });
      container.querySelectorAll('.open-topic-btn').forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          this.openTopic(course.subjectCode, b.dataset.tid);
        };
      });
      container.querySelectorAll('.learn-sub-btn').forEach((b) => {
        b.onclick = () => { this.activeLearnSub = b.dataset.sub; redraw(); };
      });
      container.querySelectorAll('.ai-sub-btn').forEach((b) => {
        b.onclick = () => { this.activeAISub = b.dataset.sub; redraw(); };
      });
      container.querySelectorAll('.play-vid-btn').forEach((b) => {
        b.onclick = () => S.openModal(b.dataset.title, `${course.subjectCode}`, `<div class="bg-dark text-white rounded-3 p-5 text-center"><i class="bi bi-play-circle fs-1 text-info"></i><h6 class="mt-3 mb-0">${S.esc(b.dataset.title)}</h6></div>`, '', 'modal-md');
      });

      // AI Tutor
      const aiSel = document.getElementById('aiTopicSelect');
      if (aiSel) aiSel.onchange = (e) => { this.activeTopicId = e.target.value; redraw(); };
      const clr = document.getElementById('clearTutorChat');
      if (clr) clr.onclick = () => { delete this.courseChatHistories[course.subjectCode]; redraw(); };

      const sendTutor = (q) => {
        if (!q.trim()) return;
        const chat = this.courseChatHistories[course.subjectCode];
        const t = activeEntry?.topic;
        chat.push({ role: 'user', text: q });
        const ql = q.toLowerCase();
        let reply = `[Frontend Demo AI · ${course.subjectCode}: ${t?.title || course.subjectName}]\n`;
        if (ql.includes('simple')) reply += `Simple Terms: ${t?.summary || course.description}`;
        else if (ql.includes('example')) reply += `Real-World Example: ${t?.examples?.[0] || 'Used in university registration indexing.'}`;
        else if (ql.includes('five mcq') || ql.includes('mcq')) reply += `Sample Practice Check:\n1. What is the complexity of ${t?.title}?\n2. Identify the main edge case.\n(Open Practice Questions tab to answer interactively!)`;
        else if (ql.includes('summarize')) reply += `Lesson Summary: ${t?.objectives?.join(' ')} — ${t?.summary || ''}`;
        else if (ql.includes('compare')) reply += `Comparison: Contiguous arrays offer O(1) indexing, whereas pointer-based structures offer O(1) head insertion and dynamic growth.`;
        else reply += `Step-by-Step:\n1) Definition: ${t?.definitions?.[0]?.definition || t?.summary}\n2) Notes: ${t?.notes}\n\nSource: ABC University ${course.subjectCode} Notes`;
        chat.push({ role: 'ai', text: reply });
        redraw();
      };
      container.querySelectorAll('.ct-prompt').forEach((b) => (b.onclick = () => sendTutor(b.dataset.p)));
      const ctForm = document.getElementById('ctChatForm');
      if (ctForm) ctForm.onsubmit = (e) => { e.preventDefault(); sendTutor(document.getElementById('ctChatInput').value); };

      // Practice
      container.querySelectorAll('.pq-flt').forEach((sel) => {
        sel.onchange = () => { this.pqFilters[sel.dataset.k] = sel.value; redraw(); };
      });
      const st = this.pqState[course.subjectCode];
      if (st) {
        container.querySelectorAll('.cpq-opt').forEach((b) => {
          b.onclick = () => { st.sel[b.dataset.qid] = Number(b.dataset.oi); redraw(); };
        });
        container.querySelectorAll('.cpq-sub-one').forEach((b) => {
          b.onclick = () => { st.submitted[b.dataset.qid] = st.sel[b.dataset.qid]; redraw(); };
        });
      }
      const retry = document.getElementById('retryPqBtn');
      if (retry) retry.onclick = () => { this.pqState[course.subjectCode] = { sel: {}, submitted: {} }; redraw(); };

      // Flashcards
      const flip = document.getElementById('flipFlashcard');
      if (flip) flip.onclick = () => { this.flashcardFlipped = !this.flashcardFlipped; redraw(); };
      const fcP = document.getElementById('fcPrev');
      if (fcP) fcP.onclick = () => { this.flashcardIdx = Math.max(0, this.flashcardIdx - 1); this.flashcardFlipped = false; redraw(); };
      const fcN = document.getElementById('fcNext');
      if (fcN) fcN.onclick = () => { this.flashcardIdx++; this.flashcardFlipped = false; redraw(); };

      // Assessments Modal
      container.querySelectorAll('.c-start-asmt').forEach((b) => (b.onclick = () => {
        const a = S.state.assessments.find((x) => x.id === b.dataset.id);
        const aqs = S.state.questionBank.filter((q) => a.questionIds.includes(q.id));
        S.openModal(a.title, `Instructions: Answer all questions within ${a.durationMinutes} minutes (${a.totalMarks} marks).`, `
          <form id="cExamForm" class="vstack gap-3 small">
            ${aqs.map((q, qi) => `<div class="border rounded-3 p-3"><div class="fw-bold mb-2">Q${qi + 1}. ${S.esc(q.question)}</div>${(q.options || []).map((o, oi) => `<label class="d-block mb-1"><input type="radio" name="${q.id}" value="${oi}"> ${S.esc(o)}</label>`).join('')}</div>`).join('')}
            <div class="text-end"><button class="btn btn-success btn-sm" type="submit">Submit Assessment</button></div>
          </form>`);
        document.getElementById('cExamForm').onsubmit = (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          let right = 0;
          aqs.forEach((q) => { if (fd.get(q.id) !== null && Number(fd.get(q.id)) === q.correctOptionIndex) right++; });
          const pct = Math.round((right / Math.max(1, aqs.length)) * 100);
          a.status = 'Completed'; a.attemptScore = pct; a.attemptedAt = new Date().toISOString().slice(0, 10);
          S.save(); S.closeModal(); S.toast('Assessment Submitted!', `Score: ${pct}%`); redraw();
        };
      }));

      // Assignments File Simulation Modal
      container.querySelectorAll('.c-open-asgn').forEach((b) => (b.onclick = () => {
        const a = S.state.assignments.find((x) => x.id === b.dataset.id);
        S.openModal('Submit Assignment', `${a.subjectCode} — ${a.title}`, `
          <form id="cAsgnForm" class="vstack gap-3 small">
            <p class="mb-0 text-muted">${S.esc(a.instructions)}</p>
            <div><label class="form-label fw-semibold">Select File (Simulation)</label><input type="file" class="form-control form-control-sm" id="cAsgnFile"></div>
            <div><label class="form-label fw-semibold">File Name</label><input class="form-control form-control-sm" id="cAsgnName" value="ArunKumar_${a.subjectCode}_Lab.pdf" required></div>
            <div class="text-end"><button class="btn btn-success btn-sm" type="submit">Submit Assignment</button></div>
          </form>`, '', 'modal-md');
        document.getElementById('cAsgnFile').onchange = (e) => {
          if (e.target.files[0]) document.getElementById('cAsgnName').value = e.target.files[0].name;
        };
        document.getElementById('cAsgnForm').onsubmit = (e) => {
          e.preventDefault();
          a.submissionStatus = 'Submitted';
          a.submittedFile = document.getElementById('cAsgnName').value;
          S.save(); S.closeModal(); S.toast('Assignment Submitted!', a.submittedFile); redraw();
        };
      }));

      // Progress Topic Toggles
      container.querySelectorAll('.prog-toggle-t').forEach((b) => {
        b.onclick = () => { this.toggleTopicDone(course, b.dataset.tid, b.dataset.title); redraw(); };
      });
    },
  };

  global.StudentModule = StudentModule;
})(window);
