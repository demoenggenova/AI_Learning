(function (global) {
  const S = global.EduStore;

  const AdminModule = {
    navCategories() {
      const pending = S.state.contentItems.filter((c) => c.status === 'Under Review').length;
      return [
        { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
        {
          id: 'inst-academics',
          label: 'Institution & Academics',
          icon: 'bi-building',
          children: [
            { id: 'academic-structure', label: 'Academic Structure' },
            { id: 'curriculum-calendar', label: 'Curriculum & Calendar' },
            { id: 'users-allocations', label: 'Users & Allocations' },
          ],
        },
        {
          id: 'ai-governance',
          label: 'AI & Content Governance',
          icon: 'bi-shield-check',
          badge: pending || null,
          children: [
            { id: 'ai-setup-agents', label: 'AI Setup & Agents' },
            { id: 'library-materials', label: 'Library & Materials' },
            { id: 'approval-publishing', label: 'Approval & Publishing', badge: pending || null },
          ],
        },
        {
          id: 'admin-ops',
          label: 'Administration & Analytics',
          icon: 'bi-bar-chart-line',
          children: [
            { id: 'assessments-activity', label: 'Assessments & Activity' },
            { id: 'analytics-reports', label: 'Analytics & Reports' },
            { id: 'erp-subscription', label: 'ERP & Subscription' },
            { id: 'security-settings', label: 'Security & Settings' },
          ],
        },
      ];
    },

      pageDefs() {
        const pending = S.state.contentItems.filter((c) => c.status === 'Under Review').length;
        return {
          'academic-structure': {
            title: 'Academic Structure',
            subtitle: 'Manage university institutions, academic departments, and degree programmes.',
            tabs: [
              { id: 'institutions', label: 'Institution Management', icon: 'bi-building', render: (b, r) => this.institutions(b, r) },
              { id: 'departments', label: 'Department Management', icon: 'bi-diagram-3', render: (b, r) => this.departments(b, r) },
              { id: 'programmes', label: 'Programme Management', icon: 'bi-mortarboard', render: (b, r) => this.programmes(b, r) },
            ],
          },
          'curriculum-calendar': {
            title: 'Curriculum & Calendar',
            subtitle: 'Configure academic years, active semesters, and subject syllabi.',
            tabs: [
              { id: 'academic-years', label: 'Academic Year Management', icon: 'bi-calendar3', render: (b, r) => this.calendar(b, r, 'years') },
              { id: 'subjects', label: 'Subject Management', icon: 'bi-book', render: (b, r) => this.subjects(b, r) },
            ],
          },
          'users-allocations': {
            title: 'Users & Course Allocations',
            subtitle: 'Manage faculty directory, student cohorts, faculty-subject allocations, and course assignments.',
            tabs: [
              { id: 'professors', label: 'Faculty Management', icon: 'bi-person-badge', render: (b, r) => this.professors(b, r) },
              { id: 'students', label: 'Student Management', icon: 'bi-people', render: (b, r) => this.students(b, r) },
              { id: 'faculty-allocation', label: 'Faculty Allocation', icon: 'bi-person-check', render: (b, r) => this.facultyAllocation(b, r) },
              { id: 'courses', label: 'Course Allocation', icon: 'bi-layers', render: (b, r) => this.courses(b, r) },
            ],
          },
          'ai-setup-agents': {
            title: 'AI Configuration & Agents',
            subtitle: 'Manage AI platform configuration, model parameters, 11 academic AI agents, and execution policies.',
            tabs: [
              { id: 'ai-config', label: 'AI Configuration Settings', icon: 'bi-cpu', render: (b, r) => this.aiConfig(b, r) },
              { id: 'ai-models', label: 'AI Model Settings', icon: 'bi-sliders', render: (b, r) => this.aiModelSettings(b, r) },
              { id: 'ai-agents', label: 'AI Agent Management', icon: 'bi-robot', render: (b, r) => this.aiAgents(b, r) },
              { id: 'agent-exec', label: 'Agent Execution Settings', icon: 'bi-gear-wide-connected', render: (b, r) => this.agentExecutionSettings(b, r) },
            ],
          },
          'library-materials': {
            title: 'Library & Content Materials',
            subtitle: 'Manage authorized reference textbooks, learning materials, content repository, and AI usage telemetry.',
            tabs: [
              { id: 'library', label: 'Reference Library Management', icon: 'bi-journal-bookmark', render: (b, r) => this.library(b, r, false) },
              { id: 'materials-admin', label: 'Learning Materials Management', icon: 'bi-file-earmark-text', render: (b, r) => this.materialsAdmin(b, r) },
              { id: 'content-repo', label: 'Content Repository', icon: 'bi-folder2-open', render: (b, r) => this.contentRepository(b, r) },
              { id: 'ai-usage', label: 'AI Usage Monitoring', icon: 'bi-activity', render: (b) => this.aiUsageMonitoring(b) },
            ],
          },
          'approval-publishing': {
            title: 'Approval & Publishing Governance',
            subtitle: 'Approve faculty-authored content, enforce review rubrics, manage publishing, permissions, and version history.',
            tabs: [
              { id: 'governance', label: 'Content Approval', icon: 'bi-shield-check', badge: pending || null, render: (b, r) => this.governance(b, r) },
              { id: 'content-review', label: 'Content Review', icon: 'bi-clipboard2-check', render: (b, r) => this.contentReview(b, r) },
              { id: 'publishing-mgmt', label: 'Publishing Management', icon: 'bi-send-check', render: (b, r) => this.publishingManagement(b, r) },
              { id: 'access-perms', label: 'Content Access Permissions', icon: 'bi-lock', render: (b, r) => this.contentPermissions(b, r) },
              { id: 'version-mgmt', label: 'Content Version Management', icon: 'bi-clock-history', render: (b) => this.versionManagement(b) },
            ],
          },
          'assessments-activity': {
            title: 'Assessments & Activity Monitoring',
            subtitle: 'Oversee university assessments, institutional question bank, coursework assignments, and student activity.',
            tabs: [
              { id: 'assessments', label: 'Assessment Administration', icon: 'bi-clipboard-check', render: (b, r) => this.assessments(b, r) },
              { id: 'question-bank-admin', label: 'Question Bank Administration', icon: 'bi-question-circle', render: (b, r) => this.questionBankAdmin(b, r) },
              { id: 'assignment-admin', label: 'Assignment Administration', icon: 'bi-journal-text', render: (b, r) => this.assignmentAdmin(b, r) },
              { id: 'activity-monitoring', label: 'Learning Activity Monitoring', icon: 'bi-pulse', render: (b) => this.learningActivityMonitoring(b) },
            ],
          },
          'analytics-reports': {
            title: 'Analytics & Institutional Reports',
            subtitle: 'Monitor programme analytics and generate institutional, AI usage, and academic performance reports.',
            tabs: [
              { id: 'analytics', label: 'Learning Analytics', icon: 'bi-bar-chart-line', render: (b) => this.analytics(b) },
              { id: 'inst-reports', label: 'Institutional Reports', icon: 'bi-file-earmark-spreadsheet', render: (b) => this.institutionalReports(b) },
              { id: 'ai-usage-reports', label: 'AI Usage Reports', icon: 'bi-stars', render: (b) => this.aiUsageReports(b) },
              { id: 'perf-reports', label: 'Academic Performance Reports', icon: 'bi-award', render: (b) => this.academicPerformanceReports(b) },
            ],
          },
          'erp-subscription': {
            title: 'ERP Integration & Subscription',
            subtitle: 'Synchronize NOVAPORTAL ERP/LMS entities, manage API webhooks, and oversee enterprise seat quotas.',
            tabs: [
              { id: 'novaportal', label: 'NOVAPORTAL ERP Integration', icon: 'bi-arrow-repeat', render: (b, r) => this.novaportal(b, r) },
              { id: 'api-config', label: 'API Configuration', icon: 'bi-plug', render: (b, r) => this.apiConfig(b, r) },
              { id: 'subscription', label: 'Subscription Management', icon: 'bi-credit-card', render: (b, r) => this.subscription(b, r) },
            ],
          },
          'security-settings': {
            title: 'Security, Access & Institution Settings',
            subtitle: 'Manage security policies, user access controls, role permissions, and institutional configuration.',
            tabs: [
              { id: 'security-mgmt', label: 'Security Management', icon: 'bi-shield-lock', render: (b, r) => this.securityManagement(b, r) },
              { id: 'user-access', label: 'User Access Control', icon: 'bi-person-lock', render: (b, r) => this.userAccessControl(b, r) },
              { id: 'role-perms', label: 'Role & Permission Management', icon: 'bi-key', render: (b, r) => this.rolePermissionManagement(b, r) },
              { id: 'inst-settings', label: 'Institution Settings', icon: 'bi-gear', render: (b, r) => this.institutionSettings(b, r) },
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
        const aliases = { semesters: { page: 'curriculum-calendar', tab: 'academic-years' }, settings: { page: 'security-settings', tab: 'security-mgmt' } };
        if (aliases[pageId]) return aliases[pageId];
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
          case 'dashboard': return this.dashboard(container, rerender);
          case 'notifications': return this.notifications(container);
          default: return this.dashboard(container, rerender);
        }
      },

      kpiCard(label, value, sub, icon, bgCls) {
        return `
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="saas-card saas-card-hover p-3 h-100 d-flex justify-content-between align-items-start">
            <div>
              <div class="text-uppercase text-muted fw-semibold" style="font-size:11px;letter-spacing:.04em;">${label}</div>
              <div class="fs-3 fw-bold mt-1">${value}</div>
              <div class="text-muted small">${sub}</div>
            </div>
            <div class="kpi-icon ${bgCls}"><i class="bi ${icon}"></i></div>
          </div>
        </div>`;
      },

      dashboard(container, rerender) {
        const st = S.state;
        const pending = st.contentItems.filter((c) => c.status === 'Under Review').length;
        const progBars = [
          { label: 'B.Tech CSE', val: 1180, pct: 24, color: '#2563eb' },
          { label: 'BCA', val: 940, pct: 19, color: '#1d4ed8' },
          { label: 'B.Tech IT', val: 780, pct: 16, color: '#0ea5e9' },
          { label: 'MBA', val: 640, pct: 13, color: '#6366f1' },
          { label: 'B.Com', val: 580, pct: 12, color: '#14b8a6' },
          { label: 'MCA / M.Sc', val: 730, pct: 16, color: '#0f172a' },
        ];
        const monthly = [
          { m: 'Jun', g: 140, p: 105 },
          { m: 'Jul', g: 175, p: 138 },
          { m: 'Aug', g: 210, p: 168 },
          { m: 'Sep', g: 230, p: 192 },
          { m: 'Oct', g: 245, p: 204 },
          { m: 'Nov', g: 240, p: 173 },
        ];

        container.innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h4 class="fw-bold mb-1">University Academic & AI Control Center</h4>
            <p class="text-muted small mb-0">ABC University enterprise demonstration metrics across programmes, faculty authoring, and governance.</p>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-secondary btn-sm rounded-3" data-nav="governance">Review Queue (${pending})</button>
            <button class="btn btn-navy btn-sm rounded-3" data-nav="novaportal"><i class="bi bi-arrow-repeat me-1"></i>NOVAPORTAL Sync</button>
          </div>
        </div>

        <div class="row g-3 mb-4">
          ${this.kpiCard('Total Programmes', Math.max(12, st.programmes.length), 'UG & PG Degrees', 'bi-mortarboard', 'bg-primary-subtle text-primary')}
          ${this.kpiCard('Total Departments', Math.max(8, st.departments.length), 'Across 2 Campuses', 'bi-building', 'bg-info-subtle text-info')}
          ${this.kpiCard('Total Subjects', 186 + (st.subjects.length - 8), st.subjects.length + ' active catalog items', 'bi-book', 'bg-indigo text-primary bg-primary-subtle')}
          ${this.kpiCard('Total Professors', 142 + (st.professors.length - 4), 'Active Teaching Faculty', 'bi-person-badge', 'bg-success-subtle text-success')}
          ${this.kpiCard('Total Students', (4850 + (st.students.length - 5)).toLocaleString(), 'AY 2026–2027 Enrolled', 'bi-people', 'bg-success-subtle text-success')}
          ${this.kpiCard('Active Courses', 96 + (st.courses.length - 5), 'Structured Multi-Unit LMS', 'bi-layers', 'bg-primary-subtle text-primary')}
          ${this.kpiCard('AI Generated Content', (1240 + (st.contentItems.length - 6)).toLocaleString(), 'Notes, Slides, MCQs, Labs', 'bi-stars', 'bg-warning-subtle text-warning')}
          ${this.kpiCard('Published Lessons', '980', 'Governance Approved', 'bi-file-earmark-check', 'bg-success-subtle text-success')}
        </div>

        <div class="row g-4 mb-4">
          <div class="col-lg-6">
            <div class="saas-card p-4 h-100">
              <h6 class="fw-bold mb-1">Programme-wise Student Distribution</h6>
              <p class="text-muted small mb-3">4,850 enrolled students across ABC University</p>
              ${progBars.map((b) => `
                <div class="mb-2.5">
                  <div class="d-flex justify-content-between small mb-1">
                    <span class="fw-medium">${b.label}</span>
                    <span class="fw-bold">${b.val.toLocaleString()} (${b.pct}%)</span>
                  </div>
                  <div class="progress" style="height:8px;">
                    <div class="progress-bar" style="width:${b.pct * 3.5}%;background:${b.color};"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="col-lg-6">
            <div class="saas-card p-4 h-100">
              <h6 class="fw-bold mb-1">Monthly AI Content Generation vs Published</h6>
              <p class="text-muted small mb-2">6-month faculty authoring & governance throughput</p>
              <div class="vbar-chart">
                ${monthly.map((item) => `
                  <div class="vbar-col">
                    <div class="vbar-pair">
                      <div class="vbar-stick bg-primary" style="height:${Math.round((item.g / 250) * 125)}px" title="Generated: ${item.g}"></div>
                      <div class="vbar-stick bg-success" style="height:${Math.round((item.p / 250) * 125)}px" title="Published: ${item.p}"></div>
                    </div>
                    <small class="text-muted mt-1">${item.m}</small>
                  </div>
                `).join('')}
              </div>
              <div class="d-flex justify-content-center gap-4 small text-muted mt-2">
                <span><span class="badge bg-primary">&nbsp;</span> AI Generated</span>
                <span><span class="badge bg-success">&nbsp;</span> Published</span>
              </div>
            </div>
          </div>
        </div>

        <div class="row g-4 mb-4">
          <div class="col-md-6 col-xl-3">
            <div class="saas-card p-4 h-100">
              <h6 class="fw-bold mb-3">Department Course Dist.</h6>
              ${[
            ['Computer Science', 28], ['Information Tech', 18], ['Management Studies', 16], ['Commerce', 12], ['Mathematics', 9], ['Electronics', 13],
          ].map(([name, val]) => `
                <div class="mb-2 small">
                  <div class="d-flex justify-content-between"><span>${name}</span><strong>${val}</strong></div>
                  <div class="progress mt-1" style="height:6px;"><div class="progress-bar bg-primary" style="width:${val * 3}%"></div></div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="col-md-6 col-xl-3">
            <div class="saas-card p-4 h-100">
              <h6 class="fw-bold mb-3">Course Completion Stats</h6>
              ${[
            ['BCA202 Data Structures', 84], ['BCA301 DBMS', 79], ['CS202 Operating Systems', 72], ['MCA201 Python', 88], ['MBA101 Mgmt.', 76],
          ].map(([name, pct]) => `
                <div class="mb-2 small">
                  <div class="d-flex justify-content-between"><span class="text-truncate pe-2">${name}</span><strong>${pct}%</strong></div>
                  <div class="progress mt-1" style="height:6px;"><div class="progress-bar bg-success" style="width:${pct}%"></div></div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="col-md-6 col-xl-3">
            <div class="saas-card p-4 h-100">
              <h6 class="fw-bold mb-2">Student Learning Activity</h6>
              <p class="text-muted small mb-2">Weekly logged hours</p>
              <div class="vbar-chart" style="height:145px;">
                ${[['Mon', 1420], ['Tue', 1680], ['Wed', 1910], ['Thu', 1740], ['Fri', 1860], ['Sat', 1120]].map(([d, h]) => `
                  <div class="vbar-col">
                    <div class="vbar-stick bg-primary" style="height:${Math.round((h / 2000) * 105)}px" title="${d}: ${h}h"></div>
                    <small class="text-muted mt-1" style="font-size:10px;">${d}</small>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          <div class="col-md-6 col-xl-3">
            <div class="saas-card p-4 h-100">
              <h6 class="fw-bold mb-3">Assessment Performance</h6>
              ${[
            ['90–100%', 620], ['75–89%', 1640], ['60–74%', 1580], ['45–59%', 710], ['<45%', 300],
          ].map(([band, cnt]) => `
                <div class="mb-2 small">
                  <div class="d-flex justify-content-between"><span>${band}</span><strong>${cnt}</strong></div>
                  <div class="progress mt-1" style="height:6px;"><div class="progress-bar bg-info" style="width:${Math.round((cnt / 1700) * 100)}%"></div></div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="saas-card overflow-hidden">
          <div class="p-3 border-bottom d-flex justify-content-between align-items-center">
            <div>
              <h6 class="fw-bold mb-0">Recent Institutional Activity</h6>
              <small class="text-muted">Live audit stream from academic operations and governance</small>
            </div>
            <span class="status-pill status-success">Demo Audit Active</span>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light">
                <tr><th>Event</th><th>Target / Details</th><th>Actor</th><th>Time</th></tr>
              </thead>
              <tbody>
                ${st.activityLogs.map((a) => `
                  <tr>
                    <td class="fw-semibold">${S.esc(a.action)}</td>
                    <td>${S.esc(a.target)}</td>
                    <td>${S.esc(a.actor)}</td>
                    <td class="text-muted">${S.esc(a.time)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

        container.querySelectorAll('[data-nav]').forEach((btn) => {
          btn.addEventListener('click', () => global.EduApp.navigate(btn.dataset.nav));
        });
      },

      institutions(container, rerender) {
        container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-4">
          <div><h4 class="fw-bold mb-1">Institution Management</h4><p class="text-muted small mb-0">Configure university entities, branding, and grading scales.</p></div>
          <button class="btn btn-navy btn-sm rounded-3" id="addInstBtn"><i class="bi bi-plus-lg me-1"></i>Add Institution</button>
        </div>
        <div class="row g-4">
          ${S.state.institutions.map((inst) => `
            <div class="col-md-6">
              <div class="saas-card p-4 h-100 d-flex flex-column justify-content-between gap-3">
                <div class="d-flex justify-content-between align-items-start">
                  <div class="d-flex align-items-center gap-3">
                    <div class="kpi-icon bg-navy-hero fw-bold">${S.esc(inst.logoText)}</div>
                    <div>
                      <h6 class="fw-bold mb-0">${S.esc(inst.name)}</h6>
                      <small class="text-muted">Code: <strong>${S.esc(inst.code)}</strong> · ${S.esc(inst.type)}</small>
                    </div>
                  </div>
                  ${S.badgeHtml(inst.status)}
                </div>
                <div class="bg-light rounded-3 p-3 small">
                  <div><strong>Email:</strong> ${S.esc(inst.email)} · <strong>Phone:</strong> ${S.esc(inst.phone)}</div>
                  <div><strong>Config:</strong> ${S.esc(inst.academicMode)} · ${S.esc(inst.gradingScale)}</div>
                  <div class="text-muted mt-1">${S.esc(inst.address)}</div>
                </div>
                <div class="d-flex justify-content-end gap-2">
                  <button class="btn btn-outline-primary btn-sm edit-inst" data-id="${inst.id}">Edit</button>
                  <button class="btn btn-outline-danger btn-sm del-inst" data-id="${inst.id}">Delete</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>`;

        const openForm = (inst) => {
          const isEdit = !!inst;
          const v = inst || { id: 'inst-' + Date.now(), name: '', code: '', type: 'University', address: '', email: '', phone: '', website: '', logoText: 'UNI', academicMode: 'Semester', gradingScale: '10-Point CGPA', status: 'Active' };
          S.openModal(isEdit ? 'Edit Institution' : 'Add Institution', 'Academic Enterprise Setup', `
          <form id="instForm" class="row g-3 small">
            <div class="col-md-6"><label class="form-label fw-semibold">Institution Name *</label><input class="form-control" name="name" value="${S.esc(v.name)}" required></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Institution Code *</label><input class="form-control" name="code" value="${S.esc(v.code)}" required></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Type</label><select class="form-select" name="type">${['University', 'Autonomous College', 'Engineering Institute', 'Management School'].map((t) => `<option ${v.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Logo Code</label><input class="form-control" name="logoText" value="${S.esc(v.logoText)}"></div>
            <div class="col-12"><label class="form-label fw-semibold">Address</label><input class="form-control" name="address" value="${S.esc(v.address)}"></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Email</label><input class="form-control" name="email" value="${S.esc(v.email)}"></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Phone</label><input class="form-control" name="phone" value="${S.esc(v.phone)}"></div>
            <div class="col-12 text-end"><button class="btn btn-navy btn-sm px-4" type="submit">Save Institution</button></div>
          </form>`);
          document.getElementById('instForm').onsubmit = (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const item = Object.assign({}, v, Object.fromEntries(fd.entries()));
            if (isEdit) S.state.institutions = S.state.institutions.map((i) => (i.id === v.id ? item : i));
            else S.state.institutions.unshift(item);
            S.save();
            S.closeModal();
            S.toast('Institution Saved', item.name);
            rerender();
          };
        };

        document.getElementById('addInstBtn').onclick = () => openForm(null);
        container.querySelectorAll('.edit-inst').forEach((b) => (b.onclick = () => openForm(S.state.institutions.find((i) => i.id === b.dataset.id))));
        container.querySelectorAll('.del-inst').forEach((b) => (b.onclick = () => {
          if (!confirm('Delete this institution?')) return;
          S.state.institutions = S.state.institutions.filter((i) => i.id !== b.dataset.id);
          S.save();
          S.toast('Institution Deleted', '', 'info');
          rerender();
        }));
      },

      departments(container, rerender) {
        container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-4">
          <div><h4 class="fw-bold mb-1">Department Management</h4><p class="text-muted small mb-0">Manage academic departments, HODs, and faculty rosters.</p></div>
          <button class="btn btn-navy btn-sm rounded-3" id="addDeptBtn"><i class="bi bi-plus-lg me-1"></i>Add Department</button>
        </div>
        <div class="saas-card overflow-hidden">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light"><tr><th>Code</th><th>Department Name</th><th>Institution</th><th>HOD Name</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
              <tbody>
                ${S.state.departments.map((d) => `
                  <tr>
                    <td class="fw-bold font-monospace text-primary">${S.esc(d.code)}</td>
                    <td class="fw-semibold">${S.esc(d.name)}</td>
                    <td>${S.esc(d.institutionName)}</td>
                    <td>${S.esc(d.hodName)}</td>
                    <td>${S.badgeHtml(d.status)}</td>
                    <td class="text-end">
                      <button class="btn btn-link btn-sm text-primary edit-dept" data-id="${d.id}">Edit</button>
                      <button class="btn btn-link btn-sm text-danger del-dept" data-id="${d.id}">Delete</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>`;

        const openForm = (dept) => {
          const isEdit = !!dept;
          const v = dept || { id: 'dept-' + Date.now(), code: '', name: '', institutionName: 'ABC University', hodName: '', facultyCount: 12, status: 'Active' };
          S.openModal(isEdit ? 'Edit Department' : 'Add Department', '', `
          <form id="deptForm" class="row g-3 small">
            <div class="col-md-4"><label class="form-label fw-semibold">Code *</label><input class="form-control" name="code" value="${S.esc(v.code)}" required></div>
            <div class="col-md-8"><label class="form-label fw-semibold">Department Name *</label><input class="form-control" name="name" value="${S.esc(v.name)}" required></div>
            <div class="col-md-6"><label class="form-label fw-semibold">Institution</label><select class="form-select" name="institutionName">${S.state.institutions.map((i) => `<option ${v.institutionName === i.name ? 'selected' : ''}>${S.esc(i.name)}</option>`).join('')}</select></div>
            <div class="col-md-6"><label class="form-label fw-semibold">HOD Name *</label><input class="form-control" name="hodName" value="${S.esc(v.hodName)}" required></div>
            <div class="col-12 text-end"><button class="btn btn-navy btn-sm px-4" type="submit">Save Department</button></div>
          </form>`);
          document.getElementById('deptForm').onsubmit = (e) => {
            e.preventDefault();
            const item = Object.assign({}, v, Object.fromEntries(new FormData(e.target).entries()));
            if (isEdit) S.state.departments = S.state.departments.map((d) => (d.id === v.id ? item : d));
            else S.state.departments.unshift(item);
            S.save(); S.closeModal(); S.toast('Department Saved', item.name); rerender();
          };
        };
        document.getElementById('addDeptBtn').onclick = () => openForm(null);
        container.querySelectorAll('.edit-dept').forEach((b) => (b.onclick = () => openForm(S.state.departments.find((d) => d.id === b.dataset.id))));
        container.querySelectorAll('.del-dept').forEach((b) => (b.onclick = () => {
          if (!confirm('Delete department?')) return;
          S.state.departments = S.state.departments.filter((d) => d.id !== b.dataset.id);
          S.save(); rerender();
        }));
      },

      programmes(container, rerender) {
        container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-4">
          <div><h4 class="fw-bold mb-1">Programme Management</h4><p class="text-muted small mb-0">Degree programmes, durations, semesters, and departmental mapping.</p></div>
          <button class="btn btn-navy btn-sm rounded-3" id="addProgBtn"><i class="bi bi-plus-lg me-1"></i>Add Programme</button>
        </div>
        <div class="saas-card overflow-hidden">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light"><tr><th>Code</th><th>Programme Name</th><th>Department</th><th>Duration</th><th>Type</th><th>Semesters</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
              <tbody>
                ${S.state.programmes.map((p) => `
                  <tr>
                    <td class="fw-bold font-monospace text-primary">${S.esc(p.code)}</td>
                    <td class="fw-semibold">${S.esc(p.name)}</td>
                    <td>${S.esc(p.departmentName)}</td>
                    <td>${S.esc(p.duration)}</td>
                    <td>${S.esc(p.type)}</td>
                    <td>${p.semesters}</td>
                    <td>${S.badgeHtml(p.status)}</td>
                    <td class="text-end">
                      <button class="btn btn-link btn-sm text-primary edit-prog" data-id="${p.id}">Edit</button>
                      <button class="btn btn-link btn-sm text-danger del-prog" data-id="${p.id}">Delete</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>`;
        const openForm = (prog) => {
          const isEdit = !!prog;
          const v = prog || { id: 'prog-' + Date.now(), code: '', name: '', departmentName: 'Computer Science', duration: '3 Years', type: 'Undergraduate', semesters: 6, enrolledStudents: 120, status: 'Active' };
          S.openModal(isEdit ? 'Edit Programme' : 'Add Programme', '', `
          <form id="progForm" class="row g-3 small">
            <div class="col-md-4"><label class="form-label fw-semibold">Code *</label><input class="form-control" name="code" value="${S.esc(v.code)}" required></div>
            <div class="col-md-8"><label class="form-label fw-semibold">Programme Name *</label><input class="form-control" name="name" value="${S.esc(v.name)}" required></div>
            <div class="col-md-4"><label class="form-label fw-semibold">Department</label><select class="form-select" name="departmentName">${S.state.departments.map((d) => `<option ${v.departmentName === d.name ? 'selected' : ''}>${S.esc(d.name)}</option>`).join('')}</select></div>
            <div class="col-md-4"><label class="form-label fw-semibold">Duration</label><input class="form-control" name="duration" value="${S.esc(v.duration)}"></div>
            <div class="col-md-4"><label class="form-label fw-semibold">Semesters</label><input type="number" class="form-control" name="semesters" value="${v.semesters}"></div>
            <div class="col-12 text-end"><button class="btn btn-navy btn-sm px-4" type="submit">Save Programme</button></div>
          </form>`);
          document.getElementById('progForm').onsubmit = (e) => {
            e.preventDefault();
            const fd = Object.fromEntries(new FormData(e.target).entries());
            fd.semesters = Number(fd.semesters);
            const item = Object.assign({}, v, fd);
            if (isEdit) S.state.programmes = S.state.programmes.map((p) => (p.id === v.id ? item : p));
            else S.state.programmes.unshift(item);
            S.save(); S.closeModal(); S.toast('Programme Saved', item.code); rerender();
          };
        };
        document.getElementById('addProgBtn').onclick = () => openForm(null);
        container.querySelectorAll('.edit-prog').forEach((b) => (b.onclick = () => openForm(S.state.programmes.find((p) => p.id === b.dataset.id))));
        container.querySelectorAll('.del-prog').forEach((b) => (b.onclick = () => {
          if (!confirm('Delete programme?')) return;
          S.state.programmes = S.state.programmes.filter((p) => p.id !== b.dataset.id);
          S.save(); rerender();
        }));
      },

      calendar(container, rerender, mode) {
        container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-4">
          <div><h4 class="fw-bold mb-1">${mode === 'years' ? 'Academic Year Management' : 'Semester Management'}</h4><p class="text-muted small mb-0">Configure academic year timelines and active semester cycles.</p></div>
          <button class="btn btn-navy btn-sm rounded-3" id="addAyBtn"><i class="bi bi-plus-lg me-1"></i>Add Academic Year</button>
        </div>
        <div class="saas-card overflow-hidden mb-4">
          <div class="p-3 border-bottom fw-bold small">Academic Years</div>
          <div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Academic Year</th><th>Start</th><th>End</th><th>Status</th></tr></thead><tbody>
            ${S.state.academicYears.map((a) => `<tr><td class="fw-bold">${S.esc(a.label)}</td><td>${a.startDate}</td><td>${a.endDate}</td><td>${S.badgeHtml(a.status)}</td></tr>`).join('')}
          </tbody></table></div>
        </div>
        <div class="saas-card overflow-hidden">
          <div class="p-3 border-bottom fw-bold small">Semesters</div>
          <div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Sem #</th><th>Semester Name</th><th>Academic Year</th><th>Start</th><th>End</th><th>Status</th></tr></thead><tbody>
            ${S.state.semesters.map((s) => `<tr><td class="fw-bold font-monospace">S${s.number}</td><td class="fw-semibold">${S.esc(s.name)}</td><td>${S.esc(s.academicYearLabel)}</td><td>${s.startDate}</td><td>${s.endDate}</td><td>${S.badgeHtml(s.status)}</td></tr>`).join('')}
          </tbody></table></div>
        </div>`;

        document.getElementById('addAyBtn').onclick = () => {
          S.openModal('Add Academic Year', '', `
          <form id="ayForm" class="row g-3 small">
            <div class="col-12"><label class="form-label fw-semibold">Academic Year Label *</label><input class="form-control" name="label" placeholder="2028–2029" required></div>
            <div class="col-6"><label class="form-label fw-semibold">Start Date</label><input type="date" class="form-control" name="startDate" value="2028-07-01"></div>
            <div class="col-6"><label class="form-label fw-semibold">End Date</label><input type="date" class="form-control" name="endDate" value="2029-05-31"></div>
            <div class="col-12 text-end"><button class="btn btn-navy btn-sm" type="submit">Save Academic Year</button></div>
          </form>`, '', 'modal-md');
          document.getElementById('ayForm').onsubmit = (e) => {
            e.preventDefault();
            const fd = Object.fromEntries(new FormData(e.target).entries());
            S.state.academicYears.unshift(Object.assign({ id: 'ay-' + Date.now(), status: 'Upcoming' }, fd));
            S.save(); S.closeModal(); S.toast('Academic Year Added', fd.label); rerender();
          };
        };
      },

      subjects(container, rerender) {
        let qCode = '', qName = '', fProg = 'All', fSem = 'All', fDept = 'All';

        const draw = () => {
          const list = S.state.subjects.filter((s) => {
            if (qCode && !s.code.toLowerCase().includes(qCode.toLowerCase())) return false;
            if (qName && !s.name.toLowerCase().includes(qName.toLowerCase())) return false;
            if (fProg !== 'All' && s.programmeCode !== fProg) return false;
            if (fSem !== 'All' && String(s.semester) !== fSem) return false;
            if (fDept !== 'All' && s.departmentName !== fDept) return false;
            return true;
          });

          container.innerHTML = `
          <div class="d-flex justify-content-between align-items-center mb-4">
            <div><h4 class="fw-bold mb-1">Subject Management</h4><p class="text-muted small mb-0">Search by code or name, filter by programme/semester/department, and manage syllabi.</p></div>
            <button class="btn btn-navy btn-sm rounded-3" id="addSubBtn"><i class="bi bi-plus-lg me-1"></i>Add Subject</button>
          </div>
          <div class="saas-card p-3 mb-4">
            <div class="row g-2">
              <div class="col-md-3"><input class="form-control form-control-sm" id="qCode" placeholder="Search Subject Code..." value="${S.esc(qCode)}"></div>
              <div class="col-md-3"><input class="form-control form-control-sm" id="qName" placeholder="Search Subject Name..." value="${S.esc(qName)}"></div>
              <div class="col-md-2"><select class="form-select form-select-sm" id="fProg"><option value="All">All Programmes</option>${S.state.programmes.map((p) => `<option ${fProg === p.code ? 'selected' : ''}>${p.code}</option>`).join('')}</select></div>
              <div class="col-md-2"><select class="form-select form-select-sm" id="fSem"><option value="All">All Semesters</option>${[1, 2, 3, 4].map((x) => `<option value="${x}" ${fSem === String(x) ? 'selected' : ''}>Sem ${x}</option>`).join('')}</select></div>
              <div class="col-md-2"><select class="form-select form-select-sm" id="fDept"><option value="All">All Departments</option>${S.state.departments.map((d) => `<option ${fDept === d.name ? 'selected' : ''}>${d.name}</option>`).join('')}</select></div>
            </div>
          </div>
          <div class="saas-card overflow-hidden">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0 small">
                <thead class="table-light"><tr><th>Code</th><th>Subject Name</th><th>Programme</th><th>Department</th><th>Sem / Cr</th><th>Assigned Faculty</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
                <tbody>
                  ${list.map((s) => `
                    <tr>
                      <td class="fw-bold font-monospace text-primary">${S.esc(s.code)}</td>
                      <td><div class="fw-semibold">${S.esc(s.name)}</div><small class="text-muted">${S.esc(s.shortName)}</small></td>
                      <td>${S.esc(s.programmeCode)}</td>
                      <td>${S.esc(s.departmentName)}</td>
                      <td>Sem ${s.semester} · ${s.credits} Cr</td>
                      <td>${S.state.professors.filter((p) => s.allocatedProfessorIds.includes(p.id)).map((p) => p.name).join(', ') || '<span class="text-warning">Unassigned</span>'}</td>
                      <td>${S.badgeHtml(s.status)}</td>
                      <td class="text-end text-nowrap">
                        <button class="btn btn-link btn-sm view-sub" data-id="${s.id}">View</button>
                        <button class="btn btn-link btn-sm edit-sub" data-id="${s.id}">Edit</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>`;

          document.getElementById('qCode').oninput = (e) => { qCode = e.target.value; draw(); };
          document.getElementById('qName').oninput = (e) => { qName = e.target.value; draw(); };
          document.getElementById('fProg').onchange = (e) => { fProg = e.target.value; draw(); };
          document.getElementById('fSem').onchange = (e) => { fSem = e.target.value; draw(); };
          document.getElementById('fDept').onchange = (e) => { fDept = e.target.value; draw(); };

          container.querySelectorAll('.view-sub').forEach((b) => (b.onclick = () => {
            const s = S.state.subjects.find((x) => x.id === b.dataset.id);
            S.openModal(`${s.code} — ${s.name}`, `${s.programmeCode} · Semester ${s.semester}`, `
            <p class="small"><strong>Syllabus:</strong> ${S.esc(s.syllabus)}</p>
            <p class="small fw-bold mb-1">Learning Outcomes:</p>
            <ul class="small">${s.learningOutcomes.map((o) => `<li>${S.esc(o)}</li>`).join('')}</ul>`);
          }));

          const openSubForm = (sub) => {
            const isEdit = !!sub;
            const v = sub || { id: 'sub-' + Date.now(), code: '', name: '', shortName: '', departmentName: 'Computer Science', programmeCode: 'BCA', academicYear: '2026–2027', semester: 2, credits: 4, subjectType: 'Core', syllabus: '', learningOutcomes: ['Master subject fundamentals.'], allocatedProfessorIds: ['prof-1'], status: 'Active' };
            S.openModal(isEdit ? 'Edit Subject' : 'Add Subject', 'Syllabus & Curriculum Metadata', `
            <form id="subForm" class="row g-3 small">
              <div class="col-md-4"><label class="form-label fw-semibold">Code *</label><input class="form-control" name="code" value="${S.esc(v.code)}" required></div>
              <div class="col-md-4"><label class="form-label fw-semibold">Short Name</label><input class="form-control" name="shortName" value="${S.esc(v.shortName)}"></div>
              <div class="col-md-4"><label class="form-label fw-semibold">Programme</label><select class="form-select" name="programmeCode">${S.state.programmes.map((p) => `<option ${v.programmeCode === p.code ? 'selected' : ''}>${p.code}</option>`).join('')}</select></div>
              <div class="col-md-8"><label class="form-label fw-semibold">Subject Name *</label><input class="form-control" name="name" value="${S.esc(v.name)}" required></div>
              <div class="col-md-4"><label class="form-label fw-semibold">Semester</label><input type="number" class="form-control" name="semester" value="${v.semester}"></div>
              <div class="col-12"><label class="form-label fw-semibold">Syllabus (or simulate PDF upload) <input type="file" id="sylFile" class="ms-2 form-control-sm d-inline w-auto"></label><textarea class="form-control mt-1" name="syllabus" rows="3" required>${S.esc(v.syllabus)}</textarea></div>
              <div class="col-12 text-end"><button class="btn btn-navy btn-sm px-4" type="submit">Save Subject</button></div>
            </form>`);
            document.getElementById('sylFile').onchange = (e) => {
              if (e.target.files[0]) S.toast('Syllabus File Loaded (Demo)', e.target.files[0].name, 'info');
            };
            document.getElementById('subForm').onsubmit = (e) => {
              e.preventDefault();
              const fd = Object.fromEntries(new FormData(e.target).entries());
              fd.semester = Number(fd.semester);
              const item = Object.assign({}, v, fd);
              if (isEdit) S.state.subjects = S.state.subjects.map((x) => (x.id === v.id ? item : x));
              else S.state.subjects.unshift(item);
              S.pushActivity(isEdit ? 'Subject updated' : 'New subject created', `${item.code} — ${item.name}`, 'Administrator');
              S.closeModal(); S.toast('Subject Saved', item.code); draw();
            };
          };

          document.getElementById('addSubBtn').onclick = () => openSubForm(null);
          container.querySelectorAll('.edit-sub').forEach((b) => (b.onclick = () => openSubForm(S.state.subjects.find((x) => x.id === b.dataset.id))));
        };
        draw();
      },

      professors(container, rerender) {
        let query = '';
        let deptFilter = 'All';
        const draw = () => {
          const list = S.state.professors.filter((p) => {
            if (deptFilter !== 'All' && p.departmentName !== deptFilter) return false;
            if (query && !(p.name + ' ' + p.staffId + ' ' + p.departmentName).toLowerCase().includes(query.toLowerCase())) return false;
            return true;
          });
          container.innerHTML = `
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div><h5 class="fw-bold mb-1">Faculty Management</h5><p class="text-muted small mb-0">Manage faculty profiles, departments, designations, and teaching workloads.</p></div>
            <button class="btn btn-navy btn-sm rounded-3" id="addProfBtn"><i class="bi bi-plus-lg me-1"></i>Add Faculty</button>
          </div>
          <div class="saas-card p-3 mb-3">
            <div class="row g-2">
              <div class="col-md-7"><input class="form-control form-control-sm" id="profSearch" placeholder="Search faculty by name, staff ID, or department..." value="${S.esc(query)}"></div>
              <div class="col-md-5"><select class="form-select form-select-sm" id="profDeptSel"><option value="All">All Departments</option>${S.state.departments.map((d) => `<option ${deptFilter === d.name ? 'selected' : ''}>${S.esc(d.name)}</option>`).join('')}</select></div>
            </div>
          </div>
          <div class="saas-card overflow-hidden">
            <div class="table-responsive"><table class="table table-hover align-middle mb-0 small"><thead class="table-light"><tr><th>Staff ID</th><th>Faculty Name</th><th>Department</th><th>Email</th><th>Allocated Subjects</th><th>Status</th><th class="text-end">Actions</th></tr></thead><tbody>
              ${list.map((p) => `
                <tr>
                  <td class="font-monospace fw-bold text-primary">${S.esc(p.staffId)}</td>
                  <td><div class="fw-semibold">${S.esc(p.name)}</div><small class="text-muted">${S.esc(p.designation)}</small></td>
                  <td>${S.esc(p.departmentName)}</td>
                  <td class="text-muted">${S.esc(p.email || 'faculty@abcuniversity.edu')}</td>
                  <td>${p.allocatedSubjectIds.map((id) => `<span class="badge bg-primary-subtle text-primary me-1">${S.state.subjects.find((x) => x.id === id)?.code || id}</span>`).join('') || '<span class="text-muted">None</span>'}</td>
                  <td>${S.badgeHtml(p.status)}</td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-link btn-sm edit-prof" data-id="${p.id}">Edit</button>
                    <button class="btn btn-link btn-sm text-danger del-prof" data-id="${p.id}">Delete</button>
                  </td>
                </tr>`).join('') || '<tr><td colspan="7" class="text-center text-muted py-4">No faculty members match your filter.</td></tr>'}
            </tbody></table></div>
          </div>`;

          document.getElementById('profSearch').oninput = (e) => { query = e.target.value; draw(); };
          document.getElementById('profDeptSel').onchange = (e) => { deptFilter = e.target.value; draw(); };

          const openProfForm = (prof) => {
            const isEdit = !!prof;
            const v = prof || { id: 'prof-' + Date.now(), staffId: `FAC-${Math.floor(1200 + Math.random() * 500)}`, name: '', email: '', departmentName: S.state.departments[0]?.name || 'Computer Science', designation: 'Assistant Professor', specialization: 'Academic Faculty', allocatedSubjectIds: [], allocatedProgrammes: ['BCA'], allocatedSemesters: [2], status: 'Active' };
            S.openModal(isEdit ? 'Edit Faculty Member' : 'Add Faculty Member', '', `
            <form id="profForm" class="row g-3 small">
              <div class="col-md-4"><label class="form-label fw-semibold">Staff ID *</label><input class="form-control" name="staffId" value="${S.esc(v.staffId)}" required></div>
              <div class="col-md-8"><label class="form-label fw-semibold">Full Name *</label><input class="form-control" name="name" value="${S.esc(v.name)}" required></div>
              <div class="col-md-6"><label class="form-label fw-semibold">Email *</label><input type="email" class="form-control" name="email" value="${S.esc(v.email)}" required></div>
              <div class="col-md-6"><label class="form-label fw-semibold">Department</label><select class="form-select" name="departmentName">${S.state.departments.map((d) => `<option ${v.departmentName === d.name ? 'selected' : ''}>${S.esc(d.name)}</option>`).join('')}</select></div>
              <div class="col-md-6"><label class="form-label fw-semibold">Designation</label><input class="form-control" name="designation" value="${S.esc(v.designation)}"></div>
              <div class="col-md-6"><label class="form-label fw-semibold">Status</label><select class="form-select" name="status">${['Active', 'Inactive'].map((st) => `<option ${v.status === st ? 'selected' : ''}>${st}</option>`).join('')}</select></div>
              <div class="col-12 text-end"><button class="btn btn-navy btn-sm" type="submit">Save Faculty</button></div>
            </form>`, '', 'modal-md');
            document.getElementById('profForm').onsubmit = (e) => {
              e.preventDefault();
              const fd = Object.fromEntries(new FormData(e.target).entries());
              const item = Object.assign({}, v, fd);
              if (isEdit) S.state.professors = S.state.professors.map((x) => (x.id === v.id ? item : x));
              else S.state.professors.unshift(item);
              S.save(); S.closeModal(); S.toast('Faculty Saved', item.name); rerender();
            };
          };

          document.getElementById('addProfBtn').onclick = () => openProfForm(null);
          container.querySelectorAll('.edit-prof').forEach((b) => (b.onclick = () => openProfForm(S.state.professors.find((x) => x.id === b.dataset.id))));
          container.querySelectorAll('.del-prof').forEach((b) => (b.onclick = () => {
            if (!confirm('Remove this faculty record?')) return;
            S.state.professors = S.state.professors.filter((x) => x.id !== b.dataset.id);
            S.save(); S.toast('Faculty Removed', '', 'info'); rerender();
          }));
        };
        draw();
      },

      facultyAllocation(container, rerender) {
        let selectedSubId = S.state.subjects[1]?.id || S.state.subjects[0]?.id;
        const draw = () => {
          const sub = S.state.subjects.find((s) => s.id === selectedSubId);
          container.innerHTML = `
          <div class="mb-3"><h5 class="fw-bold mb-1">Faculty Allocation</h5><p class="text-muted small mb-0">Assign and synchronize teaching faculty across subjects and academic programmes.</p></div>
          <div class="row g-4">
            <div class="col-lg-5">
              <div class="saas-card p-4 h-100">
                <h6 class="fw-bold mb-2">Allocate Professors to Subject</h6>
                <select class="form-select form-select-sm mb-3" id="allocSubSelect">
                  ${S.state.subjects.map((s) => `<option value="${s.id}" ${s.id === selectedSubId ? 'selected' : ''}>${s.code} — ${s.name}</option>`).join('')}
                </select>
                <div class="vstack gap-2 mb-3">
                  ${S.state.professors.map((p) => `
                    <label class="border rounded-3 p-2.5 d-flex align-items-center gap-2 small cursor-pointer">
                      <input type="checkbox" class="alloc-chk" value="${p.id}" ${sub && sub.allocatedProfessorIds.includes(p.id) ? 'checked' : ''}>
                      <div><div class="fw-semibold">${S.esc(p.name)}</div><small class="text-muted">${S.esc(p.departmentName)} · ${S.esc(p.designation)}</small></div>
                    </label>`).join('')}
                </div>
                <button class="btn btn-primary btn-sm w-100 fw-semibold" id="saveAllocBtn">Save Faculty Allocation</button>
              </div>
            </div>
            <div class="col-lg-7">
              <div class="saas-card overflow-hidden h-100">
                <div class="p-3 border-bottom fw-bold small">Subject-to-Faculty Allocation Matrix</div>
                <div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Subject</th><th>Programme / Sem</th><th>Assigned Faculty</th><th>Status</th></tr></thead><tbody>
                  ${S.state.subjects.map((s) => {
            const profs = S.state.professors.filter((p) => s.allocatedProfessorIds.includes(p.id));
            return `<tr><td class="fw-bold font-monospace text-primary">${S.esc(s.code)}</td><td>${S.esc(s.programmeCode)} · Sem ${s.semester}</td><td>${profs.map((p) => S.esc(p.name)).join(', ') || '<span class="text-warning">Unassigned</span>'}</td><td>${S.badgeHtml(profs.length ? 'Active' : 'Draft')}</td></tr>`;
          }).join('')}
                </tbody></table></div>
              </div>
            </div>
          </div>`;

          document.getElementById('allocSubSelect').onchange = (e) => { selectedSubId = e.target.value; draw(); };
          document.getElementById('saveAllocBtn').onclick = () => {
            const ids = Array.from(container.querySelectorAll('.alloc-chk:checked')).map((el) => el.value);
            S.state.subjects = S.state.subjects.map((s) => (s.id === selectedSubId ? Object.assign({}, s, { allocatedProfessorIds: ids }) : s));
            S.state.professors = S.state.professors.map((p) => {
              const has = p.allocatedSubjectIds.includes(selectedSubId);
              if (ids.includes(p.id) && !has) return Object.assign({}, p, { allocatedSubjectIds: [...p.allocatedSubjectIds, selectedSubId] });
              if (!ids.includes(p.id) && has) return Object.assign({}, p, { allocatedSubjectIds: p.allocatedSubjectIds.filter((x) => x !== selectedSubId) });
              return p;
            });
            S.pushActivity('Professor allocated to subject', `${ids.length} faculty → ${sub.code}`, 'Administrator');
            S.toast('Allocation Updated', `${sub.code} updated across Professor My Subjects.`);
            rerender();
          };
        };
        draw();
      },

      students(container, rerender) {
      let stuQ = '';
      let stuProg = 'All';
      const draw = () => {
        const rows = S.state.students.filter((st) => {
          if (stuProg !== 'All' && st.programmeCode !== stuProg) return false;
          if (stuQ && !(st.name + ' ' + st.studentId + ' ' + st.email).toLowerCase().includes(stuQ.toLowerCase())) return false;
          return true;
        });
        container.innerHTML = `
          < div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3" >
            <div><h5 class="fw-bold mb-1">Student Management</h5><p class="text-muted small mb-0">Manage student enrollments, cohorts, search filters, and bulk CSV import.</p></div>
            <div class="d-flex gap-2">
              <button class="btn btn-outline-secondary btn-sm rounded-3" id="bulkStuBtn"><i class="bi bi-upload me-1"></i>Bulk Import</button>
              <button class="btn btn-navy btn-sm rounded-3" id="addStuBtn"><i class="bi bi-person-plus me-1"></i>Add Student</button>
            </div>
          </div >
          <div class="saas-card p-3 mb-3">
            <div class="row g-2">
              <div class="col-md-8"><input class="form-control form-control-sm" id="stuSearchIn" placeholder="Search by Student ID, name, or email..." value="${S.esc(stuQ)}"></div>
              <div class="col-md-4"><select class="form-select form-select-sm" id="stuProgSel"><option value="All">All Programmes</option>${S.state.programmes.map((p) => `<option ${stuProg === p.code ? 'selected' : ''}>${p.code}</option>`).join('')}</select></div>
            </div>
          </div>
          <div class="saas-card overflow-hidden">
            <div class="table-responsive"><table class="table table-hover align-middle mb-0 small"><thead class="table-light"><tr><th>Student ID</th><th>Name</th><th>Programme</th><th>Sem / Batch / Sec</th><th>Subjects</th><th>Status</th></tr></thead><tbody>
              ${rows.map((st) => `
                <tr>
                  <td class="font-monospace fw-bold text-primary">${S.esc(st.studentId)}</td>
                  <td><div class="fw-semibold">${S.esc(st.name)}</div><small class="text-muted">${S.esc(st.email)}</small></td>
                  <td>${S.esc(st.programmeCode)}</td>
                  <td>Sem ${st.semester} · ${S.esc(st.batch)} · Sec ${S.esc(st.section)}</td>
                  <td class="fw-semibold">${st.enrolledSubjectIds.length} Subjects</td>
                  <td>${S.badgeHtml(st.status)}</td>
                </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No students match this filter.</td></tr>'}
            </tbody></table></div>
          </div>`;

      document.getElementById('stuSearchIn').oninput = (e) => { stuQ = e.target.value; draw(); };
      document.getElementById('stuProgSel').onchange = (e) => { stuProg = e.target.value; draw(); };

      document.getElementById('addStuBtn').onclick = () => {
        S.openModal('Add Student', '', `
            <form id="stuForm" class="row g-3 small">
              <div class="col-md-4"><label class="form-label fw-semibold">Student ID *</label><input class="form-control" name="studentId" value="BCA20250${Math.floor(40 + Math.random() * 50)}" required></div>
              <div class="col-md-8"><label class="form-label fw-semibold">Full Name *</label><input class="form-control" name="name" required></div>
              <div class="col-md-6"><label class="form-label fw-semibold">Email *</label><input type="email" class="form-control" name="email" required></div>
              <div class="col-md-3"><label class="form-label fw-semibold">Programme</label><select class="form-select" name="programmeCode">${S.state.programmes.map((p) => `<option>${p.code}</option>`).join('')}</select></div>
              <div class="col-md-3"><label class="form-label fw-semibold">Section</label><input class="form-control" name="section" value="A"></div>
              <div class="col-12 text-end"><button class="btn btn-navy btn-sm" type="submit">Enroll Student</button></div>
            </form>`, '', 'modal-md');
        document.getElementById('stuForm').onsubmit = (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          S.state.students.unshift(Object.assign({ id: 'stu-' + Date.now(), departmentName: 'Computer Applications', academicYear: '2026–2027', semester: 2, batch: '2025–2028', enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3'], attendancePct: 90, cgpa: 8.1, status: 'Active' }, fd));
          S.pushActivity('Student enrollment updated', `${fd.studentId} — ${fd.name}`, 'Administrator');
          S.closeModal(); S.toast('Student Enrolled', fd.name); rerender();
        };
      };

        document.getElementById('bulkStuBtn').onclick = () => {
          S.openModal('Bulk Student Import (Demo)', 'Paste CSV rows: StudentID, Name, Email, Programme', `
            <textarea id="bulkCsv" class="form-control font-monospace small mb-3" rows="4">BCA2025088, Sneha Verma, sneha.v@abcuniversity.edu, BCA\nBCA2025089, Vignesh M, vignesh.m@abcuniversity.edu, BCA</textarea>
            <div class="text-end"><button class="btn btn-primary btn-sm" id="runBulk">Import Records</button></div>`, '', 'modal-md');
          document.getElementById('runBulk').onclick = () => {
            const csvRows = document.getElementById('bulkCsv').value.split('\n').map((l) => l.trim()).filter(Boolean);
            csvRows.forEach((r, idx) => {
              const [studentId, name, email, programmeCode = 'BCA'] = r.split(',').map((x) => x.trim());
              S.state.students.unshift({ id: 'stu-b-' + Date.now() + idx, studentId, name, email, programmeCode, departmentName: 'Computer Applications', academicYear: '2026–2027', semester: 2, batch: '2025–2028', section: 'A', enrolledSubjectIds: ['sub-1', 'sub-2'], attendancePct: 89, cgpa: 8.0, status: 'Active' });
            });
            S.pushActivity('Bulk student import completed', `${csvRows.length} student records`, 'Administrator');
            S.closeModal(); S.toast('Bulk Import Completed', `${csvRows.length} students imported.`); rerender();
          };
        };
      };
      draw();
    },

      courses(container, rerender) {
      container.innerHTML = `
        <div class="mb-4"><h4 class="fw-bold mb-1">Course Management & Shared Access</h4><p class="text-muted small mb-0">Inspect course structures, publication status, and cross-programme access rules.</p></div>
        <div class="row g-4">
          ${S.state.courses.map((c) => `
            <div class="col-md-6 col-xl-4">
              <div class="saas-card p-4 h-100 d-flex flex-column justify-content-between gap-3">
                <div>
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge bg-primary-subtle text-primary font-monospace">${S.esc(c.subjectCode)}</span>
                    ${S.badgeHtml(c.status)}
                  </div>
                  <h6 class="fw-bold">${S.esc(c.subjectName)}</h6>
                  <p class="text-muted small mb-2">${S.esc(c.description)}</p>
                  <div class="small"><strong>Faculty:</strong> ${S.esc(c.professorName)}</div>
                  <div class="small"><strong>Shared Access:</strong> <span class="text-primary fw-semibold">${c.sharedAccessProgrammes.join(', ')}</span></div>
                </div>
                <div class="d-flex gap-2 border-top pt-3">
                  <button class="btn btn-outline-secondary btn-sm flex-grow-1 view-crs" data-id="${c.id}">Structure (${c.units.length} Units)</button>
                  <button class="btn btn-outline-primary btn-sm arch-crs" data-id="${c.id}">${c.status === 'Archived' ? 'Restore' : 'Archive'}</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>`;

      container.querySelectorAll('.view-crs').forEach((b) => (b.onclick = () => {
        const c = S.state.courses.find((x) => x.id === b.dataset.id);
        S.openModal(`${c.subjectCode} — ${c.subjectName}`, `Faculty: ${c.professorName}`, c.units.map((u) => `
          <div class="border rounded-3 p-3 mb-2 small"><div class="fw-bold">${S.esc(u.title)}</div><div class="text-muted mt-1">${u.topics.map((t) => `• ${S.esc(t.title)}`).join(' &nbsp; ')}</div></div>`).join(''));
      }));
      container.querySelectorAll('.arch-crs').forEach((b) => (b.onclick = () => {
        S.state.courses = S.state.courses.map((c) => (c.id === b.dataset.id ? Object.assign({}, c, { status: c.status === 'Archived' ? 'Published' : 'Archived' }) : c));
        S.save(); S.toast('Course Status Updated', '', 'info'); rerender();
      }));
    },

    library(container, rerender, readOnly) {
      container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-4">
          <div><h4 class="fw-bold mb-1">Academic Reference Library</h4><p class="text-muted small mb-0">Authorized textbooks, ISBN records, unit/chapter mappings, and illustrative excerpts.</p></div>
          ${!readOnly ? '<button class="btn btn-navy btn-sm rounded-3" id="addBookBtn"><i class="bi bi-plus-lg me-1"></i>Add Book</button>' : ''}
        </div>
        <div class="row g-4">
          ${S.state.referenceBooks.map((b) => `
            <div class="col-md-6 col-xl-4">
              <div class="saas-card p-4 h-100 d-flex flex-column justify-content-between gap-3">
                <div>
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge bg-primary-subtle text-primary font-monospace">${S.esc(b.subjectCode)} · ${S.esc(b.programmeCode)}</span>
                    <i class="bi bi-journal-bookmark text-muted"></i>
                  </div>
                  <h6 class="fw-bold mb-1">${S.esc(b.title)}</h6>
                  <p class="text-muted small mb-2">${S.esc(b.author)}</p>
                  <div class="small"><strong>ISBN:</strong> ${S.esc(b.isbn)}</div>
                  <div class="small"><strong>Mapping:</strong> ${S.esc(b.unit)} · ${S.esc(b.chapter)}</div>
                  <div class="small"><strong>Rights:</strong> ${S.esc(b.usageRights)}</div>
                </div>
                <button class="btn btn-outline-primary btn-sm prev-book" data-id="${b.id}"><i class="bi bi-eye me-1"></i>Preview Excerpt</button>
              </div>
            </div>
          `).join('')}
        </div>`;

      container.querySelectorAll('.prev-book').forEach((btn) => (btn.onclick = () => {
        const b = S.state.referenceBooks.find((x) => x.id === btn.dataset.id);
        S.openModal(b.title, `${b.author} · ISBN ${b.isbn}`, `
          <div class="alert alert-info small"><strong>Copyright Compliance:</strong> Only illustrative institutional summaries are displayed.</div>
          <div class="border rounded-3 p-3 bg-light small"><strong>${S.esc(b.unit)} — ${S.esc(b.chapter)}</strong><p class="mt-2 mb-0">${S.esc(b.sampleExcerpt)}</p></div>`);
      }));

      const addBtn = document.getElementById('addBookBtn');
      if (addBtn) {
        addBtn.onclick = () => {
          S.openModal('Add Reference Book', '', `
            <form id="bookForm" class="row g-3 small">
              <div class="col-12"><label class="form-label fw-semibold">Book Title *</label><input class="form-control" name="title" required></div>
              <div class="col-md-6"><label class="form-label fw-semibold">Author *</label><input class="form-control" name="author" required></div>
              <div class="col-md-6"><label class="form-label fw-semibold">Subject Code</label><select class="form-select" name="subjectCode">${S.state.subjects.map((s) => `<option>${s.code}</option>`).join('')}</select></div>
              <div class="col-md-6"><label class="form-label fw-semibold">ISBN</label><input class="form-control" name="isbn" value="978-0130000000"></div>
              <div class="col-md-6"><label class="form-label fw-semibold">Unit / Chapter</label><input class="form-control" name="chapter" value="Ch. 1 Overview"></div>
              <div class="col-12 text-end"><button class="btn btn-navy btn-sm" type="submit">Save Reference</button></div>
            </form>`, '', 'modal-md');
          document.getElementById('bookForm').onsubmit = (e) => {
            e.preventDefault();
            const fd = Object.fromEntries(new FormData(e.target).entries());
            S.state.referenceBooks.unshift(Object.assign({ id: 'book-' + Date.now(), publisher: 'Academic Press', edition: '1st Ed.', publicationYear: 2025, programmeCode: 'BCA', unit: 'Unit 1', referenceUrl: '#', fileName: 'Reference_Summary.pdf', usageRights: 'Institutional License', accessPermissions: 'All Enrolled Students', sampleExcerpt: 'Illustrative academic summary added by faculty/admin.' }, fd));
            S.save(); S.closeModal(); S.toast('Reference Added', fd.title); rerender();
          };
        };
      }
    },

    governance(container, rerender) {
      let statusFilter = 'All';
      const draw = () => {
        const items = S.state.contentItems.filter((c) => statusFilter === 'All' || c.status === statusFilter);
        container.innerHTML = `
          <div class="mb-4"><h4 class="fw-bold mb-1">Academic Content Governance</h4><p class="text-muted small mb-0">Draft → Under Review → Approved → Published → Rejected approval pipeline.</p></div>
          <div class="d-flex flex-wrap gap-2 mb-3">
            ${['All', 'Draft', 'Under Review', 'Approved', 'Published', 'Rejected'].map((st) => `
              <button class="btn btn-sm ${statusFilter === st ? 'btn-navy' : 'btn-outline-secondary'} gov-tab" data-st="${st}">${st} (${st === 'All' ? S.state.contentItems.length : S.state.contentItems.filter((c) => c.status === st).length})</button>
            `).join('')}
          </div>
          <div class="saas-card overflow-hidden">
            <div class="table-responsive"><table class="table table-hover align-middle mb-0 small"><thead class="table-light"><tr><th>Content Title</th><th>Subject</th><th>Professor</th><th>Unit</th><th>Date</th><th>Status</th><th class="text-end">Action</th></tr></thead><tbody>
              ${items.map((c) => `
                <tr>
                  <td><div class="fw-semibold">${S.esc(c.title)}</div><small class="text-muted">${S.esc(c.contentType)}</small></td>
                  <td class="font-monospace fw-bold text-primary">${S.esc(c.subjectCode)}</td>
                  <td>${S.esc(c.professorName)}</td>
                  <td>${S.esc(c.programmeCode)} · ${S.esc(c.unit)}</td>
                  <td>${S.esc(c.generatedDate)}</td>
                  <td>${S.badgeHtml(c.status)}</td>
                  <td class="text-end"><button class="btn btn-outline-primary btn-sm inspect-gov" data-id="${c.id}">Inspect & Decide</button></td>
                </tr>`).join('')}
            </tbody></table></div>
          </div>`;

        container.querySelectorAll('.gov-tab').forEach((b) => (b.onclick = () => { statusFilter = b.dataset.st; draw(); }));
        container.querySelectorAll('.inspect-gov').forEach((b) => (b.onclick = () => {
          const item = S.state.contentItems.find((x) => x.id === b.dataset.id);
          S.openModal(item.title, `${item.subjectCode} · ${item.professorName}`, `
            <div class="border rounded-3 p-3 bg-light small mb-3">${S.esc(item.body)}</div>
            <label class="form-label small fw-semibold">Governance Review Comment</label>
            <input class="form-control form-control-sm mb-3" id="govComment" value="${S.esc(item.reviewComment || '')}" placeholder="Optional feedback...">
            <div class="d-flex justify-content-end gap-2">
              <button class="btn btn-outline-danger btn-sm gov-dec" data-st="Rejected">Reject</button>
              <button class="btn btn-primary btn-sm gov-dec" data-st="Approved">Approve</button>
              <button class="btn btn-success btn-sm gov-dec" data-st="Published">Publish to Students</button>
            </div>`);
          document.querySelectorAll('.gov-dec').forEach((dec) => (dec.onclick = () => {
            const nextSt = dec.dataset.st;
            const note = document.getElementById('govComment').value;
            item.status = nextSt;
            item.reviewComment = note;
            item.history.push({ version: `v1.${item.history.length}`, date: new Date().toISOString().slice(0, 10), actor: 'Academic Admin', action: nextSt });
            S.pushActivity(`AI content ${nextSt.toLowerCase()}`, `${item.subjectCode}: ${item.title}`, 'Academic Admin');
            S.closeModal(); S.toast(`Content ${nextSt}`, item.title); draw();
          }));
        }));
      };
      draw();
    },

    aiConfig(container, rerender) {
      const cfg = S.state.aiConfig;
      container.innerHTML = `
        <div class="mb-4"><h4 class="fw-bold mb-1">AI Platform Configuration (Mock Settings)</h4><p class="text-muted small mb-0">Illustrative LLM, Embedding, Vector Store, and RAG guardrails. No live AI APIs connected.</p></div>
        <form id="aiCfgForm" class="saas-card p-4 row g-3 small">
          <div class="col-md-6"><label class="form-label fw-semibold">LLM Model</label><input class="form-control" name="llmModel" value="${S.esc(cfg.llmModel)}"></div>
          <div class="col-md-6"><label class="form-label fw-semibold">Embedding Model</label><input class="form-control" name="embeddingModel" value="${S.esc(cfg.embeddingModel)}"></div>
          <div class="col-md-6"><label class="form-label fw-semibold">Vector Database</label><input class="form-control" name="vectorDatabase" value="${S.esc(cfg.vectorDatabase)}"></div>
          <div class="col-md-3"><label class="form-label fw-semibold">RAG Chunk Size</label><input type="number" class="form-control" name="ragChunkSize" value="${cfg.ragChunkSize}"></div>
          <div class="col-md-3"><label class="form-label fw-semibold">Daily Faculty Limit</label><input type="number" class="form-control" name="dailyLimit" value="${cfg.dailyLimit}"></div>
          <div class="col-12 text-end"><button class="btn btn-navy btn-sm px-4" type="submit">Save Mock AI Config</button></div>
        </form>`;
      document.getElementById('aiCfgForm').onsubmit = (e) => {
        e.preventDefault();
        Object.assign(S.state.aiConfig, Object.fromEntries(new FormData(e.target).entries()));
        S.save(); S.toast('AI Configuration Saved (Demo)', 'Mock settings updated locally.'); rerender();
      };
    },

    aiAgents(container, rerender) {
      let tab = 'agents';
      const draw = () => {
        container.innerHTML = `
          <div class="d-flex justify-content-between align-items-center mb-4">
            <div><h4 class="fw-bold mb-1">Agentic AI Management & Execution History</h4><p class="text-muted small mb-0">11 specialized academic AI agents (simulated execution telemetry).</p></div>
            <div class="btn-group btn-group-sm">
              <button class="btn ${tab === 'agents' ? 'btn-navy' : 'btn-outline-secondary'} ag-tab" data-tab="agents">Agents (${S.state.aiAgents.length})</button>
              <button class="btn ${tab === 'history' ? 'btn-navy' : 'btn-outline-secondary'} ag-tab" data-tab="history">Execution History (${S.state.agentLogs.length})</button>
            </div>
          </div>
          ${tab === 'agents' ? `
            <div class="row g-3">
              ${S.state.aiAgents.map((ag) => `
                <div class="col-md-6 col-xl-4">
                  <div class="saas-card p-4 h-100 d-flex flex-column justify-content-between gap-3">
                    <div>
                      <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="fw-bold"><i class="bi bi-robot text-primary me-1"></i>${S.esc(ag.name)}</span>
                        ${S.badgeHtml(ag.status)}
                      </div>
                      <p class="text-muted small">${S.esc(ag.purpose)}</p>
                    </div>
                    <div>
                      <div class="d-flex justify-content-between small mb-2"><span>Runs: <strong>${ag.executionCount}</strong></span><span class="text-success fw-bold">${ag.successRate}%</span></div>
                      <button class="btn btn-outline-primary btn-sm w-100 run-ag" data-id="${ag.id}">Simulate Diagnostic Run</button>
                    </div>
                  </div>
                </div>`).join('')}
            </div>` : `
            <div class="saas-card overflow-hidden">
              <div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Agent</th><th>Task</th><th>Initiated By</th><th>Start Time</th><th>Status</th><th>Result</th></tr></thead><tbody>
                ${S.state.agentLogs.map((l) => `<tr><td class="fw-bold text-primary">${S.esc(l.agentName)}</td><td>${S.esc(l.task)}</td><td>${S.esc(l.initiatedBy)}</td><td>${S.esc(l.startTime)}</td><td>${S.badgeHtml(l.status)}</td><td>${S.esc(l.result)}</td></tr>`).join('')}
              </tbody></table></div>
            </div>`}`;
        container.querySelectorAll('.ag-tab').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; draw(); }));
        container.querySelectorAll('.run-ag').forEach((b) => (b.onclick = () => {
          const ag = S.state.aiAgents.find((x) => x.id === b.dataset.id);
          ag.executionCount += 1;
          S.state.agentLogs.unshift({ id: 'alog-' + Date.now(), agentName: ag.name, task: `Simulated diagnostic check (${ag.category})`, initiatedBy: S.state.currentUser.name, startTime: new Date().toISOString().slice(0, 16).replace('T', ' '), status: 'Completed', result: `${ag.name} verified cleanly.` });
          S.save(); S.toast(`${ag.name} Completed`, 'Execution added to history.'); draw();
        }));
      };
      draw();
    },

    materialsAdmin(container, rerender) {
      let statusFilter = 'All';
      const draw = () => {
        const items = S.state.contentItems || [];
        const rows = items.filter((c) => statusFilter === 'All' || c.status === statusFilter);
        const publishedCount = items.filter((c) => c.status === 'Published').length;
        const reviewCount = items.filter((c) => c.status === 'Under Review').length;
        const formatCounts = items.reduce((acc, c) => {
          const k = c.contentType || 'Study Notes';
          acc[k] = (acc[k] || 0) + 1;
          return acc;
        }, {});
        const topFormats = Object.entries(formatCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);

        container.innerHTML = `
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
            <div><h4 class="fw-bold mb-1">Learning Materials & AI Usage Monitoring</h4><p class="text-muted small mb-0">Institutional material repository, publishing controls, and AI generation telemetry.</p></div>
            <div class="d-flex flex-wrap gap-1">
              ${['All', 'Published', 'Approved', 'Under Review', 'Draft', 'Rejected'].map((st) => `<button class="btn btn-sm ${statusFilter === st ? 'btn-navy' : 'btn-outline-secondary'} ma-tab" data-st="${st}">${st}</button>`).join('')}
            </div>
          </div>
          <div class="row g-3 mb-4">
            <div class="col-md-3"><div class="saas-card p-3"><small class="text-muted">Total AI Materials</small><div class="fs-4 fw-bold text-primary">${items.length}</div><small class="text-muted">${publishedCount} Published · ${reviewCount} Pending</small></div></div>
            <div class="col-md-3"><div class="saas-card p-3"><small class="text-muted">Monthly Token Usage</small><div class="fs-4 fw-bold text-success">6.8M / 12.5M</div><small class="text-muted">54.4% Enterprise Quota</small></div></div>
            <div class="col-md-3"><div class="saas-card p-3"><small class="text-muted">Top Content Formats</small><div class="small fw-semibold mt-1">${topFormats.map(([k, v]) => `${S.esc(k)} (${v})`).join(' · ') || 'Notes, MCQ, PPT'}</div></div></div>
            <div class="col-md-3"><div class="saas-card p-3"><small class="text-muted">Approval Turnaround</small><div class="fs-4 fw-bold">94.2%</div><small class="text-success">SLA Compliant (&lt;24h)</small></div></div>
          </div>
          <div class="saas-card overflow-hidden">
            <div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Title</th><th>Subject</th><th>Professor</th><th>Format</th><th>Status</th><th class="text-end">Governance Actions</th></tr></thead><tbody>
              ${rows.map((c) => `
                <tr>
                  <td class="fw-semibold">${S.esc(c.title)}</td>
                  <td class="font-monospace fw-bold text-primary">${S.esc(c.subjectCode)}</td>
                  <td>${S.esc(c.professorName)}</td>
                  <td>${S.esc(c.contentType)}</td>
                  <td>${S.badgeHtml(c.status)}</td>
                  <td class="text-end">
                    <div class="btn-group btn-group-sm">
                      <button class="btn btn-outline-secondary ma-view" data-id="${c.id}">View</button>
                      ${c.status === 'Approved' ? `<button class="btn btn-success ma-pub" data-id="${c.id}">Publish</button>` : ''}
                      ${c.status === 'Published' ? `<button class="btn btn-outline-warning ma-arch" data-id="${c.id}">Unpublish</button>` : ''}
                    </div>
                  </td>
                </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No learning materials match this status filter.</td></tr>'}
            </tbody></table></div>
          </div>`;

        container.querySelectorAll('.ma-tab').forEach((b) => (b.onclick = () => { statusFilter = b.dataset.st; draw(); }));
        container.querySelectorAll('.ma-view').forEach((b) => (b.onclick = () => {
          const item = S.state.contentItems.find((x) => x.id === b.dataset.id);
          if (item) S.openModal(item.title, `${item.subjectCode} · ${item.professorName} · ${item.status}`, `<pre class="small mb-0" style="white-space:pre-wrap;">${S.esc(item.body || 'Syllabus aligned instructional package.')}</pre>`);
        }));
        container.querySelectorAll('.ma-pub').forEach((b) => (b.onclick = () => {
          const item = S.state.contentItems.find((x) => x.id === b.dataset.id);
          if (!item) return;
          item.status = 'Published';
          S.pushActivity('Material published institution-wide', item.title, S.state.currentUser.name);
          S.toast('Material Published', `${item.title} is now live for students.`);
          rerender();
        }));
        container.querySelectorAll('.ma-arch').forEach((b) => (b.onclick = () => {
          const item = S.state.contentItems.find((x) => x.id === b.dataset.id);
          if (!item) return;
          item.status = 'Draft';
          S.pushActivity('Material moved to draft', item.title, S.state.currentUser.name);
          S.toast('Material Unpublished', `${item.title} returned to Draft.`, 'warning');
          rerender();
        }));
      };
      draw();
    },

      aiModelSettings(container, rerender) {
        const cfg = S.state.aiConfig;
        container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">AI Model Settings</h5><p class="text-muted small mb-0">Tune inference temperature, context token ceilings, citation grounding, and safety guardrails (Demo Mode).</p></div>
        <form id="aiModelForm" class="saas-card p-4 row g-3 small">
          <div class="col-md-4"><label class="form-label fw-semibold">Primary Reasoning Model</label><select class="form-select" name="llmModel">${['Gemini 2.5 Pro (Enterprise Demo)', 'Gemini 2.5 Flash (Fast Demo)', 'EduNova AI Academic LLM v4'].map((m) => `<option ${cfg.llmModel === m ? 'selected' : ''}>${S.esc(m)}</option>`).join('')}</select></div>
          <div class="col-md-4"><label class="form-label fw-semibold">Temperature (${cfg.temperature || '0.3'})</label><input type="number" step="0.1" min="0" max="1" class="form-control" name="temperature" value="${S.esc(cfg.temperature || '0.3')}"></div>
          <div class="col-md-4"><label class="form-label fw-semibold">Max Output Tokens</label><input type="number" class="form-control" name="maxTokens" value="${cfg.maxTokens || 4096}"></div>
          <div class="col-md-6"><label class="border rounded-3 p-2.5 d-flex align-items-center gap-2 cursor-pointer"><input type="checkbox" name="strictGrounding" ${cfg.strictGrounding !== false ? 'checked' : ''}><span><strong>Strict Reference Book Grounding:</strong> Cite syllabus & textbook sources</span></label></div>
          <div class="col-md-6"><label class="border rounded-3 p-2.5 d-flex align-items-center gap-2 cursor-pointer"><input type="checkbox" name="academicSafety" ${cfg.academicSafety !== false ? 'checked' : ''}><span><strong>Academic Integrity Filter:</strong> Enforce outcome alignment & moderation</span></label></div>
          <div class="col-12 text-end"><button class="btn btn-navy btn-sm px-4" type="submit">Save Model Settings</button></div>
        </form>`;
        document.getElementById('aiModelForm').onsubmit = (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          Object.assign(S.state.aiConfig, {
            llmModel: fd.llmModel,
            temperature: fd.temperature,
            maxTokens: Number(fd.maxTokens),
            strictGrounding: !!e.target.strictGrounding.checked,
            academicSafety: !!e.target.academicSafety.checked,
          });
          S.save(); S.toast('AI Model Settings Saved', 'Updated model configuration locally.'); rerender();
        };
      },

      agentExecutionSettings(container, rerender) {
        const cfg = S.state.aiConfig;
        container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Agent Execution Settings</h5><p class="text-muted small mb-0">Control multi-agent concurrency, retries, timeouts, and human-in-the-loop governance gates.</p></div>
        <form id="agExecForm" class="saas-card p-4 row g-3 small">
          <div class="col-md-4"><label class="form-label fw-semibold">Max Parallel Agents</label><input type="number" min="1" max="11" class="form-control" name="maxParallelAgents" value="${cfg.maxParallelAgents || 4}"></div>
          <div class="col-md-4"><label class="form-label fw-semibold">Execution Timeout (sec)</label><input type="number" min="10" max="300" class="form-control" name="agentTimeout" value="${cfg.agentTimeout || 60}"></div>
          <div class="col-md-4"><label class="form-label fw-semibold">Retry Policy</label><select class="form-select" name="retryPolicy">${['Auto-Retry (2x)', 'Single Attempt', 'Strict Fail-Fast'].map((r) => `<option ${(cfg.retryPolicy || 'Auto-Retry (2x)') === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
          <div class="col-md-6"><label class="border rounded-3 p-2.5 d-flex align-items-center gap-2 cursor-pointer"><input type="checkbox" name="hitlGate" ${cfg.hitlGate !== false ? 'checked' : ''}><span><strong>Human-in-the-Loop Gate:</strong> Require review before Student publish</span></label></div>
          <div class="col-md-6"><label class="border rounded-3 p-2.5 d-flex align-items-center gap-2 cursor-pointer"><input type="checkbox" name="logTelemetry" ${cfg.logTelemetry !== false ? 'checked' : ''}><span><strong>Audit Execution Telemetry:</strong> Record every agent step in logs</span></label></div>
          <div class="col-12 text-end"><button class="btn btn-navy btn-sm px-4" type="submit">Save Execution Settings</button></div>
        </form>`;
        document.getElementById('agExecForm').onsubmit = (e) => {
          e.preventDefault();
          const fd = Object.fromEntries(new FormData(e.target).entries());
          Object.assign(S.state.aiConfig, {
            maxParallelAgents: Number(fd.maxParallelAgents),
            agentTimeout: Number(fd.agentTimeout),
            retryPolicy: fd.retryPolicy,
            hitlGate: !!e.target.hitlGate.checked,
            logTelemetry: !!e.target.logTelemetry.checked,
          });
          S.save(); S.toast('Execution Settings Saved', 'Updated agent pipeline policies.'); rerender();
        };
      },

      contentRepository(container, rerender) {
        let q = '', prog = 'All';
        const draw = () => {
          const rows = (S.state.contentItems || []).filter((c) => {
            if (prog !== 'All' && c.programmeCode !== prog) return false;
            if (q && !(c.title + ' ' + c.subjectCode + ' ' + c.professorName + ' ' + c.contentType).toLowerCase().includes(q.toLowerCase())) return false;
            return true;
          });
          container.innerHTML = `
          <div class="mb-3"><h5 class="fw-bold mb-1">Institutional Content Repository</h5><p class="text-muted small mb-0">Search across all generated notes, slides, MCQs, and course blueprints across programmes.</p></div>
          <div class="saas-card p-3 mb-3"><div class="row g-2">
            <div class="col-md-8"><input class="form-control form-control-sm" id="repoSearch" placeholder="Search by title, subject code, format, or professor..." value="${S.esc(q)}"></div>
            <div class="col-md-4"><select class="form-select form-select-sm" id="repoProg"><option value="All">All Programmes</option>${S.state.programmes.map((p) => `<option ${prog === p.code ? 'selected' : ''}>${p.code}</option>`).join('')}</select></div>
          </div></div>
          <div class="row g-3">${rows.map((c) => `
            <div class="col-md-6 col-xl-4"><div class="saas-card p-3 h-100 d-flex flex-column justify-content-between gap-2 small">
              <div>
                <div class="d-flex justify-content-between mb-1"><span class="badge bg-primary-subtle text-primary font-monospace">${S.esc(c.subjectCode)} · ${S.esc(c.programmeCode)}</span>${S.badgeHtml(c.status)}</div>
                <div class="fw-bold">${S.esc(c.title)}</div>
                <div class="text-muted">${S.esc(c.contentType)} · ${S.esc(c.professorName)}</div>
              </div>
              <div class="d-flex justify-content-between align-items-center pt-2 border-top">
                <span class="text-muted">${c.generatedDate}</span>
                <button class="btn btn-outline-primary btn-sm repo-open" data-id="${c.id}">Inspect</button>
              </div>
            </div></div>`).join('') || '<div class="col-12"><div class="saas-card p-4 text-center text-muted small">No content matches your query.</div></div>'}
          </div>`;
          document.getElementById('repoSearch').oninput = (e) => { q = e.target.value; draw(); };
          document.getElementById('repoProg').onchange = (e) => { prog = e.target.value; draw(); };
          container.querySelectorAll('.repo-open').forEach((b) => (b.onclick = () => {
            const item = S.state.contentItems.find((x) => x.id === b.dataset.id);
            if (item) S.openModal(item.title, `${item.subjectCode} · ${item.professorName} · ${item.status}`, `<pre class="small mb-0" style="white-space:pre-wrap;">${S.esc(item.body || '')}</pre>`);
          }));
        };
        draw();
      },

      aiUsageMonitoring(container) {
        const items = S.state.contentItems || [];
        const depts = [
          { dept: 'Computer Applications & Science', tokens: '3.2M', items: items.length + 34, avgTurnaround: '14h' },
          { dept: 'Information Technology', tokens: '1.6M', items: 24, avgTurnaround: '16h' },
          { dept: 'Management Studies', tokens: '1.1M', items: 18, avgTurnaround: '18h' },
          { dept: 'Commerce & Mathematics', tokens: '0.9M', items: 14, avgTurnaround: '19h' },
        ];
        container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">AI Usage Monitoring</h5><p class="text-muted small mb-0">Live demonstration telemetry for token utilization, generation throughput, and departmental quotas.</p></div>
        <div class="row g-3 mb-4">
          <div class="col-md-4"><div class="saas-card p-3"><small class="text-muted">Monthly AI Token Quota</small><div class="fs-4 fw-bold text-primary">6.8M / 12.5M</div><div class="progress mt-2" style="height:6px;"><div class="progress-bar bg-primary" style="width:54.4%"></div></div></div></div>
          <div class="col-md-4"><div class="saas-card p-3"><small class="text-muted">Active Faculty Authors</small><div class="fs-4 fw-bold text-success">${S.state.professors.length}</div><small class="text-muted">100% Governance Audited</small></div></div>
          <div class="col-md-4"><div class="saas-card p-3"><small class="text-muted">Total Agent Runs Logged</small><div class="fs-4 fw-bold">${S.state.agentLogs.length + 142}</div><small class="text-success">98.6% Success Rate</small></div></div>
        </div>
        <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Department</th><th>Tokens Consumed</th><th>Generated Assets</th><th>Avg Review SLA</th></tr></thead><tbody>
          ${depts.map((d) => `<tr><td class="fw-semibold">${d.dept}</td><td class="font-monospace fw-bold text-primary">${d.tokens}</td><td>${d.items}</td><td><span class="badge bg-success-subtle text-success">${d.avgTurnaround}</span></td></tr>`).join('')}
        </tbody></table></div></div>`;
      },

          contentReview(container, rerender) {
            const reviewList = S.state.contentItems.filter((c) => c.status === 'Under Review' || c.status === 'Draft');
            let selectedId = reviewList[0]?.id || S.state.contentItems[0]?.id;
            const draw = () => {
              const item = S.state.contentItems.find((x) => x.id === selectedId) || S.state.contentItems[0];
              container.innerHTML = `
          <div class="mb-3"><h5 class="fw-bold mb-1">Content Review Workbench</h5><p class="text-muted small mb-0">Evaluate syllabus accuracy, outcomes, and citation quality before approving for publishing.</p></div>
          <div class="row g-4">
            <div class="col-lg-5"><div class="saas-card overflow-hidden">
              <div class="p-3 border-bottom fw-bold small">Review Queue (${reviewList.length} Pending)</div>
              <div class="list-group list-group-flush small">
                ${S.state.contentItems.map((c) => `
                  <button class="list-group-item list-group-item-action d-flex justify-content-between align-items-center cr-sel ${item && c.id === item.id ? 'active' : ''}" data-id="${c.id}">
                    <div class="text-truncate pe-2"><div class="fw-semibold text-truncate">${S.esc(c.title)}</div><small class="opacity-75">${c.subjectCode} · ${S.esc(c.professorName)}</small></div>
                    ${S.badgeHtml(c.status)}
                  </button>`).join('')}
              </div>
            </div></div>
            <div class="col-lg-7">${item ? `
              <div class="saas-card p-4 small">
                <div class="d-flex justify-content-between align-items-start mb-2"><div><h6 class="fw-bold mb-0">${S.esc(item.title)}</h6><small class="text-muted">${item.subjectCode} · ${S.esc(item.professorName)} · ${S.esc(item.contentType)}</small></div>${S.badgeHtml(item.status)}</div>
                <pre class="border rounded-3 p-3 bg-light small mb-3" style="white-space:pre-wrap;max-height:220px;overflow:auto;">${S.esc(item.body || '')}</pre>
                <div class="row g-2 mb-3">
                  <div class="col-md-4"><label class="d-flex align-items-center gap-2 border rounded-2 p-2"><input type="checkbox" checked> Syllabus Aligned</label></div>
                  <div class="col-md-4"><label class="d-flex align-items-center gap-2 border rounded-2 p-2"><input type="checkbox" checked> Citation Verified</label></div>
                  <div class="col-md-4"><label class="d-flex align-items-center gap-2 border rounded-2 p-2"><input type="checkbox" checked> Bloom Mapped</label></div>
                </div>
                <label class="form-label fw-semibold">Reviewer Remarks</label>
                <textarea class="form-control form-control-sm mb-3" id="crNote" rows="2">${S.esc(item.reviewComment || '')}</textarea>
                <div class="d-flex justify-content-end gap-2">
                  <button class="btn btn-outline-danger btn-sm cr-dec" data-st="Rejected">Reject / Revisions</button>
                  <button class="btn btn-primary btn-sm cr-dec" data-st="Approved">Approve Content</button>
                  <button class="btn btn-success btn-sm cr-dec" data-st="Published">Approve & Publish</button>
                </div>
              </div>` : ''}
            </div>
          </div>`;
              container.querySelectorAll('.cr-sel').forEach((b) => (b.onclick = () => { selectedId = b.dataset.id; draw(); }));
              container.querySelectorAll('.cr-dec').forEach((b) => (b.onclick = () => {
                item.status = b.dataset.st;
                item.reviewComment = document.getElementById('crNote').value;
                item.history.push({ version: `v1.${item.history.length}`, date: new Date().toISOString().slice(0, 10), actor: 'Content Reviewer', action: b.dataset.st });
                S.pushActivity(`Content review: ${b.dataset.st}`, item.title, S.state.currentUser.name);
                S.toast(`Status Updated: ${b.dataset.st}`, item.title);
                rerender();
              }));
            };
            draw();
          },

          publishingManagement(container, rerender) {
            const items = S.state.contentItems || [];
            container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Publishing Management</h5><p class="text-muted small mb-0">Publish approved academic assets to student portals or unpublish live items.</p></div>
        <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Title</th><th>Subject</th><th>Programme</th><th>Status</th><th>Visibility</th><th class="text-end">Publish Control</th></tr></thead><tbody>
          ${items.map((c) => `
            <tr>
              <td class="fw-semibold">${S.esc(c.title)}</td>
              <td class="font-monospace fw-bold text-primary">${S.esc(c.subjectCode)}</td>
              <td>${S.esc(c.programmeCode)}</td>
              <td>${S.badgeHtml(c.status)}</td>
              <td>${c.status === 'Published' ? '<span class="text-success fw-semibold">Live to Students</span>' : '<span class="text-muted">Hidden</span>'}</td>
              <td class="text-end">
                ${c.status !== 'Published' ? `<button class="btn btn-success btn-sm pm-pub" data-id="${c.id}">Publish Now</button>` : `<button class="btn btn-outline-warning btn-sm pm-unpub" data-id="${c.id}">Unpublish</button>`}
              </td>
            </tr>`).join('')}
        </tbody></table></div></div>`;
            container.querySelectorAll('.pm-pub').forEach((b) => (b.onclick = () => {
              const it = S.state.contentItems.find((x) => x.id === b.dataset.id);
              it.status = 'Published';
              it.history.push({ version: `v1.${it.history.length}`, date: new Date().toISOString().slice(0, 10), actor: 'Publisher', action: 'Published' });
              S.save(); S.toast('Published to Students', it.title); rerender();
            }));
            container.querySelectorAll('.pm-unpub').forEach((b) => (b.onclick = () => {
              const it = S.state.contentItems.find((x) => x.id === b.dataset.id);
              it.status = 'Approved';
              S.save(); S.toast('Unpublished', `${it.title} moved back to Approved.`, 'warning'); rerender();
            }));
          },

          contentPermissions(container, rerender) {
            if (!S.state.contentPermissions) {
              S.state.contentPermissions = S.state.courses.map((c) => ({
                id: c.id,
                subjectCode: c.subjectCode,
                subjectName: c.subjectName,
                programmeScope: c.sharedAccessProgrammes.join(', '),
                allowDownload: true,
                allowAiTutor: true,
                restrictedMode: false,
              }));
            }
            container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Content Access Permissions</h5><p class="text-muted small mb-0">Configure programme visibility, downloadable notes access, and AI Tutor grounding permissions.</p></div>
        <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Subject</th><th>Allowed Programmes</th><th class="text-center">PDF Download</th><th class="text-center">AI Tutor Access</th><th class="text-center">Semester Lock</th></tr></thead><tbody>
          ${S.state.contentPermissions.map((p, idx) => `
            <tr>
              <td><span class="font-monospace fw-bold text-primary">${S.esc(p.subjectCode)}</span> — ${S.esc(p.subjectName)}</td>
              <td>${S.esc(p.programmeScope)}</td>
              <td class="text-center"><input type="checkbox" class="form-check-input cp-chk" data-i="${idx}" data-k="allowDownload" ${p.allowDownload ? 'checked' : ''}></td>
              <td class="text-center"><input type="checkbox" class="form-check-input cp-chk" data-i="${idx}" data-k="allowAiTutor" ${p.allowAiTutor ? 'checked' : ''}></td>
              <td class="text-center"><input type="checkbox" class="form-check-input cp-chk" data-i="${idx}" data-k="restrictedMode" ${p.restrictedMode ? 'checked' : ''}></td>
            </tr>`).join('')}
        </tbody></table></div></div>`;
            container.querySelectorAll('.cp-chk').forEach((chk) => (chk.onchange = () => {
              S.state.contentPermissions[Number(chk.dataset.i)][chk.dataset.k] = chk.checked;
              S.save(); S.toast('Permission Updated', 'Content access policy saved locally.'); rerender();
            }));
          },

          versionManagement(container) {
            container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Content Version Management</h5><p class="text-muted small mb-0">Audit revision lineage across authored, approved, and published learning materials.</p></div>
        <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Material Title</th><th>Subject</th><th>Current Version</th><th>Revisions</th><th>Status</th><th class="text-end">History</th></tr></thead><tbody>
          ${S.state.contentItems.map((c) => {
              const hist = c.history || [{ version: 'v1.0', date: c.generatedDate, actor: c.professorName, action: c.status }];
              const latest = hist[hist.length - 1];
              return `<tr><td class="fw-semibold">${S.esc(c.title)}</td><td class="font-monospace fw-bold text-primary">${S.esc(c.subjectCode)}</td><td class="font-monospace">${S.esc(latest.version)}</td><td>${hist.length} entries</td><td>${S.badgeHtml(c.status)}</td><td class="text-end"><button class="btn btn-outline-primary btn-sm vm-open" data-id="${c.id}">View Versions</button></td></tr>`;
            }).join('')}
        </tbody></table></div></div>`;
            container.querySelectorAll('.vm-open').forEach((b) => (b.onclick = () => {
              const it = S.state.contentItems.find((x) => x.id === b.dataset.id);
              const hist = it.history || [{ version: 'v1.0', date: it.generatedDate, actor: it.professorName, action: it.status }];
              S.openModal(`Version History — ${it.title}`, `${it.subjectCode} · ${hist.length} Versions`, hist.map((h) => `<div class="border rounded-3 p-2.5 mb-2 small d-flex justify-content-between"><div><strong class="font-monospace text-primary">${S.esc(h.version)}</strong> · ${S.esc(h.action)} <span class="text-muted">by ${S.esc(h.actor)}</span></div><span class="text-muted">${S.esc(h.date)}</span></div>`).join(''));
            }));
          },

          assessments(container, rerender) {
            let fProg = 'All';
            const draw = () => {
              const list = S.state.assessments.filter((a) => fProg === 'All' || a.programmeCode === fProg);
              container.innerHTML = `
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div><h5 class="fw-bold mb-1">Assessment Administration</h5><p class="text-muted small mb-0">Manage institutional assessments, marks, deadlines, and publication status.</p></div>
            <select class="form-select form-select-sm" id="admAsmtProg" style="width:180px;"><option value="All">All Programmes</option>${S.state.programmes.map((p) => `<option ${fProg === p.code ? 'selected' : ''}>${p.code}</option>`).join('')}</select>
          </div>
          <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Title</th><th>Subject</th><th>Programme</th><th>Professor</th><th>Marks</th><th>Due Date</th><th>Status</th><th class="text-end">Action</th></tr></thead><tbody>
            ${list.map((a) => `<tr><td class="fw-semibold">${S.esc(a.title)}</td><td class="font-monospace fw-bold">${S.esc(a.subjectCode)}</td><td>${S.esc(a.programmeCode)} Sem ${a.semester}</td><td>${S.esc(a.professorName)}</td><td>${a.totalMarks}</td><td>${a.dueDate}</td><td>${S.badgeHtml(a.status)}</td><td class="text-end"><button class="btn btn-outline-primary btn-sm adm-asmt-tog" data-id="${a.id}">${a.status === 'Published' ? 'Set Draft' : 'Publish'}</button></td></tr>`).join('')}
          </tbody></table></div></div>`;
              document.getElementById('admAsmtProg').onchange = (e) => { fProg = e.target.value; draw(); };
              container.querySelectorAll('.adm-asmt-tog').forEach((b) => (b.onclick = () => {
                const a = S.state.assessments.find((x) => x.id === b.dataset.id);
                a.status = a.status === 'Published' ? 'Draft' : 'Published';
                S.save(); S.toast('Assessment Updated', `${a.title} → ${a.status}`); rerender();
              }));
            };
            draw();
          },

          questionBankAdmin(container, rerender) {
            let bloom = 'All', q = '';
            const draw = () => {
              const list = S.state.questionBank.filter((item) => {
                if (bloom !== 'All' && item.bloomLevel !== bloom) return false;
                if (q && !(item.question + ' ' + item.subjectCode).toLowerCase().includes(q.toLowerCase())) return false;
                return true;
              });
              container.innerHTML = `
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div><h5 class="fw-bold mb-1">Question Bank Administration</h5><p class="text-muted small mb-0">Institutional repository of Bloom-tagged MCQ and descriptive items (${S.state.questionBank.length} items).</p></div>
            <button class="btn btn-navy btn-sm" id="admAddQ">+ Add Institutional Question</button>
          </div>
          <div class="saas-card p-3 mb-3"><div class="row g-2">
            <div class="col-md-8"><input class="form-control form-control-sm" id="qbSearch" placeholder="Search question text or subject code..." value="${S.esc(q)}"></div>
            <div class="col-md-4"><select class="form-select form-select-sm" id="qbBloom"><option value="All">All Bloom Levels</option>${['Remember', 'Understand', 'Apply', 'Analyze'].map((bl) => `<option ${bloom === bl ? 'selected' : ''}>${bl}</option>`).join('')}</select></div>
          </div></div>
          <div class="vstack gap-2">${list.map((item) => `
            <div class="saas-card p-3 small">
              <div class="d-flex justify-content-between mb-1"><span><strong class="font-monospace text-primary">${S.esc(item.subjectCode)}</strong> · ${S.esc(item.unit)} · Bloom: <strong>${S.esc(item.bloomLevel)}</strong></span><span class="badge bg-light text-dark border">${item.marks} marks</span></div>
              <div class="fw-semibold">${S.esc(item.question)}</div>
            </div>`).join('')}
          </div>`;
              document.getElementById('qbSearch').oninput = (e) => { q = e.target.value; draw(); };
              document.getElementById('qbBloom').onchange = (e) => { bloom = e.target.value; draw(); };
              document.getElementById('admAddQ').onclick = () => {
                S.openModal('Add Question Bank Item', '', `
            <form id="admQForm" class="row g-3 small">
              <div class="col-6"><label class="form-label fw-semibold">Subject</label><select class="form-select" name="subjectCode">${S.state.subjects.map((s) => `<option>${s.code}</option>`).join('')}</select></div>
              <div class="col-6"><label class="form-label fw-semibold">Bloom Level</label><select class="form-select" name="bloomLevel"><option>Remember</option><option>Understand</option><option>Apply</option><option>Analyze</option></select></div>
              <div class="col-12"><label class="form-label fw-semibold">Question *</label><input class="form-control" name="question" required></div>
              <div class="col-12 text-end"><button class="btn btn-navy btn-sm" type="submit">Save Question</button></div>
            </form>`, '', 'modal-md');
                document.getElementById('admQForm').onsubmit = (e) => {
                  e.preventDefault();
                  const fd = Object.fromEntries(new FormData(e.target).entries());
                  S.state.questionBank.unshift({ id: 'q-' + Date.now(), subjectCode: fd.subjectCode, unit: 'Unit 1', type: 'MCQ', difficulty: 'Medium', bloomLevel: fd.bloomLevel, marks: 2, question: fd.question, options: ['Option A', 'Option B', 'Option C', 'Option D'], correctOptionIndex: 0, explanation: 'Approved by Academic Admin.' });
                  S.save(); S.closeModal(); S.toast('Question Saved', fd.subjectCode); rerender();
                };
              };
            };
            draw();
          },

          assignmentAdmin(container, rerender) {
            container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div><h5 class="fw-bold mb-1">Assignment Administration</h5><p class="text-muted small mb-0">Monitor lab assignments, deadlines, and cohort submission statuses.</p></div>
          <button class="btn btn-navy btn-sm" id="admAddAsgn">+ Create Assignment</button>
        </div>
        <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>Subject</th><th>Assignment Title</th><th>Due Date</th><th>Max Marks</th><th>Submission Status</th></tr></thead><tbody>
          ${S.state.assignments.map((a) => `<tr><td class="font-monospace fw-bold text-primary">${S.esc(a.subjectCode)}</td><td><div class="fw-semibold">${S.esc(a.title)}</div><small class="text-muted">${S.esc(a.instructions)}</small></td><td>${a.dueDate}</td><td>${a.maxMarks}</td><td>${S.badgeHtml(a.submissionStatus)}</td></tr>`).join('')}
        </tbody></table></div></div>`;
            document.getElementById('admAddAsgn').onclick = () => {
              S.openModal('Create Institutional Assignment', '', `
          <form id="admAsgnForm" class="row g-3 small">
            <div class="col-6"><label class="form-label fw-semibold">Subject</label><select class="form-select" name="subjectCode">${S.state.subjects.map((s) => `<option>${s.code}</option>`).join('')}</select></div>
            <div class="col-6"><label class="form-label fw-semibold">Due Date</label><input type="date" class="form-control" name="dueDate" value="2026-12-18"></div>
            <div class="col-12"><label class="form-label fw-semibold">Title *</label><input class="form-control" name="title" required></div>
            <div class="col-12"><label class="form-label fw-semibold">Instructions</label><input class="form-control" name="instructions" value="Upload structured solution PDF."></div>
            <div class="col-12 text-end"><button class="btn btn-navy btn-sm" type="submit">Publish Assignment</button></div>
          </form>`, '', 'modal-md');
              document.getElementById('admAsgnForm').onsubmit = (e) => {
                e.preventDefault();
                const fd = Object.fromEntries(new FormData(e.target).entries());
                S.state.assignments.unshift({ id: 'asgn-' + Date.now(), subjectCode: fd.subjectCode, title: fd.title, instructions: fd.instructions, dueDate: fd.dueDate, maxMarks: 20, submissionStatus: 'Pending' });
                S.save(); S.closeModal(); S.toast('Assignment Created', fd.title); rerender();
              };
            };
          },

          learningActivityMonitoring(container) {
            container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Learning Activity Monitoring</h5><p class="text-muted small mb-0">Student progress snapshots combined with the institutional activity audit stream.</p></div>
        <div class="row g-4">
          <div class="col-lg-7"><div class="saas-card overflow-hidden h-100">
            <div class="p-3 border-bottom fw-bold small">Student Course Progress</div>
            <div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Student</th><th>Subject</th><th>Progress</th><th>Score</th></tr></thead><tbody>
              ${S.state.studentProgress.map((p) => {
              const pct = Math.min(100, Math.round((p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100));
              return `<tr><td class="fw-semibold">${S.esc(p.studentName)}</td><td class="font-monospace">${p.subjectCode}</td><td>${pct}%</td><td class="fw-bold">${p.assessmentScore}%</td></tr>`;
            }).join('')}
            </tbody></table></div>
          </div></div>
          <div class="col-lg-5"><div class="saas-card overflow-hidden h-100">
            <div class="p-3 border-bottom fw-bold small">Recent System Audit Feed</div>
            <div class="p-3 vstack gap-2 small">${S.state.activityLogs.slice(0, 6).map((a) => `<div class="border-bottom pb-2"><div class="fw-semibold">${S.esc(a.action)}</div><div class="text-muted">${S.esc(a.target)} · ${S.esc(a.actor)} (${S.esc(a.time)})</div></div>`).join('')}</div>
          </div></div>
        </div>`;
          },

          exportCsvHelper(filename, headers, rows) {
            const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.click();
            URL.revokeObjectURL(url);
            S.toast('Report Exported', `Downloaded ${filename}`);
          },

          analytics(container) {
            container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Learning Analytics</h5><p class="text-muted small mb-0">Programme completion rates, AI Tutor engagement, and assessment highlights.</p></div>
        <div class="row g-4">
          <div class="col-md-6"><div class="saas-card p-4 h-100">
            <h6 class="fw-bold mb-3">Programme-wise Progress</h6>
            ${[['MCA', 84], ['MBA', 81], ['BCA', 78], ['B.Tech CSE', 75], ['B.Com', 72]].map(([p, v]) => `
              <div class="mb-2 small"><div class="d-flex justify-content-between"><span>${p}</span><strong>${v}%</strong></div><div class="progress mt-1" style="height:8px;"><div class="progress-bar bg-primary" style="width:${v}%"></div></div></div>`).join('')}
          </div></div>
          <div class="col-md-6"><div class="saas-card p-4 h-100">
            <h6 class="fw-bold mb-3">AI Tutor & Assessment Highlights</h6>
            <div class="row g-3 text-center mb-3">
              <div class="col-6"><div class="border rounded-3 p-3"><div class="fs-4 fw-bold text-primary">5,430</div><small class="text-muted">AI Tutor Sessions</small></div></div>
              <div class="col-6"><div class="border rounded-3 p-3"><div class="fs-4 fw-bold text-success">78.4%</div><small class="text-muted">Avg Assessment Score</small></div></div>
            </div>
            <div class="small text-muted">Subjects Tracked: <strong>${S.state.subjects.length}</strong> · Active Students: <strong>${S.state.students.length}</strong> · Assessments: <strong>${S.state.assessments.length}</strong></div>
          </div></div>
        </div>`;
          },

          institutionalReports(container) {
            container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Institutional Reports</h5><p class="text-muted small mb-0">Generate and download audited institutional CSV reports.</p></div>
        <div class="row g-3 small">
          <div class="col-md-4"><div class="saas-card p-4 d-flex flex-column justify-content-between gap-3 h-100"><div><h6 class="fw-bold">Programme Progress Report</h6><p class="text-muted mb-0">Completion rates across UG & PG degrees.</p></div><button class="btn btn-outline-primary btn-sm" id="repProg">Export CSV</button></div></div>
          <div class="col-md-4"><div class="saas-card p-4 d-flex flex-column justify-content-between gap-3 h-100"><div><h6 class="fw-bold">AI Governance Audit</h6><p class="text-muted mb-0">Approval statuses, faculty authors & formats.</p></div><button class="btn btn-outline-primary btn-sm" id="repGov">Export CSV</button></div></div>
          <div class="col-md-4"><div class="saas-card p-4 d-flex flex-column justify-content-between gap-3 h-100"><div><h6 class="fw-bold">Assessment Summary Report</h6><p class="text-muted mb-0">Subjects, total marks, due dates & status.</p></div><button class="btn btn-outline-primary btn-sm" id="repAsmt">Export CSV</button></div></div>
        </div>`;
            document.getElementById('repProg').onclick = () => this.exportCsvHelper('institutional_progress_report.csv', ['Programme', 'Completion %'], [['MCA', 84], ['MBA', 81], ['BCA', 78], ['B.Tech CSE', 75], ['B.Com', 72]]);
            document.getElementById('repGov').onclick = () => this.exportCsvHelper('ai_governance_audit.csv', ['Title', 'Subject', 'Professor', 'Format', 'Status'], S.state.contentItems.map((c) => [c.title, c.subjectCode, c.professorName, c.contentType, c.status]));
            document.getElementById('repAsmt').onclick = () => this.exportCsvHelper('assessment_summary_report.csv', ['Title', 'Subject', 'Programme', 'Marks', 'DueDate', 'Status'], S.state.assessments.map((a) => [a.title, a.subjectCode, a.programmeCode, a.totalMarks, a.dueDate, a.status]));
          },

          aiUsageReports(container) {
            const rows = [
              ['Computer Science', '3.2M Tokens', 42, '96% Approved'],
              ['Information Technology', '1.6M Tokens', 24, '92% Approved'],
              ['Management Studies', '1.1M Tokens', 18, '94% Approved'],
              ['Commerce & Mathematics', '0.9M Tokens', 14, '91% Approved'],
            ];
            container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div><h5 class="fw-bold mb-1">AI Usage Reports</h5><p class="text-muted small mb-0">Departmental AI authoring consumption, token budgets, and approval velocity.</p></div>
          <button class="btn btn-navy btn-sm" id="expAiRep"><i class="bi bi-download me-1"></i>Export AI Usage CSV</button>
        </div>
        <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Department</th><th>Monthly Token Consumption</th><th>Generated Packages</th><th>Approval Velocity</th></tr></thead><tbody>
          ${rows.map((r) => `<tr><td class="fw-semibold">${r[0]}</td><td class="font-monospace fw-bold text-primary">${r[1]}</td><td>${r[2]}</td><td class="text-success fw-semibold">${r[3]}</td></tr>`).join('')}
        </tbody></table></div></div>`;
            document.getElementById('expAiRep').onclick = () => this.exportCsvHelper('ai_usage_report.csv', ['Department', 'TokenConsumption', 'Assets', 'ApprovalRate'], rows);
          },

          academicPerformanceReports(container) {
            const rows = S.state.studentProgress.map((p) => {
              const pct = Math.min(100, Math.round((p.completedTopicIds.length / Math.max(1, p.totalTopics)) * 100));
              return [p.studentId, p.studentName, p.subjectCode, `${pct}%`, `${p.assessmentScore}%`, p.weakTopics.join('; ') || 'On Track'];
            });
            container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div><h5 class="fw-bold mb-1">Academic Performance Reports</h5><p class="text-muted small mb-0">Cross-subject mastery, assessment performance, and flagged weak topics.</p></div>
          <button class="btn btn-navy btn-sm" id="expPerfRep"><i class="bi bi-download me-1"></i>Export Performance CSV</button>
        </div>
        <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Student ID</th><th>Name</th><th>Subject</th><th>Completion</th><th>Score</th><th>Weak Topic Alerts</th></tr></thead><tbody>
          ${rows.map((r) => `<tr><td class="font-monospace fw-bold text-primary">${S.esc(r[0])}</td><td class="fw-semibold">${S.esc(r[1])}</td><td>${S.esc(r[2])}</td><td>${r[3]}</td><td class="fw-bold">${r[4]}</td><td class="text-warning">${S.esc(r[5])}</td></tr>`).join('')}
        </tbody></table></div></div>`;
            document.getElementById('expPerfRep').onclick = () => this.exportCsvHelper('academic_performance_report.csv', ['StudentID', 'Name', 'Subject', 'Completion', 'Score', 'WeakTopics'], rows);
          },

          novaportal(container, rerender) {
            container.innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div><h5 class="fw-bold mb-1">NOVAPORTAL ERP & LMS Integration</h5><p class="text-muted small mb-0">Frontend Demo Mode synchronization — zero external API calls.</p></div>
          <div class="d-flex flex-wrap gap-2">
            <button class="btn btn-outline-secondary btn-sm" id="nvTest">Test Connection</button>
            <button class="btn btn-outline-primary btn-sm" id="nvPrev">Preview Sync</button>
            <button class="btn btn-navy btn-sm" id="nvSync"><i class="bi bi-arrow-repeat me-1"></i>Simulate Synchronization</button>
          </div>
        </div>
        <div class="row g-3 mb-4">
          <div class="col-md-4"><div class="saas-card p-3 d-flex justify-content-between align-items-center"><div><small class="text-muted">Connection Mode</small><div class="fw-bold">Frontend Demo</div></div>${S.badgeHtml('Demo Mode')}</div></div>
          <div class="col-md-4"><div class="saas-card p-3"><small class="text-muted">Connected Systems</small><div class="fw-bold">NOVAPORTAL ERP · NOVAPORTAL LMS</div></div></div>
          <div class="col-md-4"><div class="saas-card p-3"><small class="text-muted">Last Sync</small><div class="fw-bold">${S.esc(S.state.novaLogs[0]?.timestamp || 'Today')}</div></div></div>
        </div>
        <div class="saas-card overflow-hidden mb-4">
          <div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Entity Mapping</th><th>Source</th><th>Local</th><th>Mapped</th><th>Last Synced</th><th>Status</th></tr></thead><tbody>
            ${S.state.novaMappings.map((m) => `<tr><td class="fw-semibold">${S.esc(m.entity)}</td><td class="font-monospace">${S.esc(m.source)}</td><td>${m.local}</td><td>${m.mapped}</td><td>${S.esc(m.lastSynced)}</td><td>${S.badgeHtml(m.status)}</td></tr>`).join('')}
          </tbody></table></div>
        </div>
        <div class="saas-card p-3">
          <h6 class="fw-bold small mb-2">Sync Logs (Simulated)</h6>
          ${S.state.novaLogs.map((l) => `<div class="border-top py-2 small d-flex justify-content-between"><div><strong>${S.esc(l.action)}</strong> — ${S.esc(l.details)}</div><span>${S.badgeHtml(l.status)}</span></div>`).join('')}
        </div>`;

            document.getElementById('nvTest').onclick = () => S.toast('NOVAPORTAL Handshake OK (Demo Mode)', 'Simulated ERP + LMS contract healthy.', 'info');
            document.getElementById('nvPrev').onclick = () => S.toast('Sync Preview Ready', 'All 8 academic & LMS entities aligned for demo sync.', 'info');
            document.getElementById('nvSync').onclick = () => {
              S.state.novaMappings = S.state.novaMappings.map((m) => Object.assign({}, m, { mapped: m.local, lastSynced: 'Just now (Demo)', status: 'Synced' }));
              S.state.novaLogs.unshift({ timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '), action: 'Simulated Full Sync', scope: 'ERP + LMS', status: 'Success (Demo)', details: 'Reconciled all records locally in Demo Mode.' });
              S.pushActivity('NOVAPORTAL sync simulated', 'ERP + LMS Mappings', 'Administrator');
              S.toast('NOVAPORTAL Sync Simulated', 'All 8 entity mappings synced locally.');
              rerender();
            };
          },

          apiConfig(container, rerender) {
            const api = S.state.apiConfig || { erpEndpoint: 'https://sandbox.novaportal.edu/api/v2/sync', lmsWebhook: 'https://sandbox.novaportal.edu/webhooks/edunova', syncInterval: 'Every 6 Hours', apiKeyMask: 'np_demo_••••••••••••84a2' };
            S.state.apiConfig = api;
            container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">API Configuration</h5><p class="text-muted small mb-0">Manage sandbox ERP/LMS endpoints, webhook sync intervals, and credentials (Demo Mode).</p></div>
        <form id="apiCfgForm" class="saas-card p-4 row g-3 small">
          <div class="col-md-6"><label class="form-label fw-semibold">NOVAPORTAL ERP Endpoint</label><input class="form-control font-monospace" name="erpEndpoint" value="${S.esc(api.erpEndpoint)}"></div>
          <div class="col-md-6"><label class="form-label fw-semibold">LMS Webhook Callback</label><input class="form-control font-monospace" name="lmsWebhook" value="${S.esc(api.lmsWebhook)}"></div>
          <div class="col-md-6"><label class="form-label fw-semibold">Sync Cadence</label><select class="form-select" name="syncInterval">${['Manual Only', 'Every 6 Hours', 'Daily 02:00 UTC'].map((s) => `<option ${api.syncInterval === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          <div class="col-md-6"><label class="form-label fw-semibold">Client API Key (Masked)</label><input class="form-control font-monospace" name="apiKeyMask" value="${S.esc(api.apiKeyMask)}" readonly></div>
          <div class="col-12 text-end"><button class="btn btn-navy btn-sm px-4" type="submit">Save API Configuration</button></div>
        </form>`;
            document.getElementById('apiCfgForm').onsubmit = (e) => {
              e.preventDefault();
              Object.assign(S.state.apiConfig, Object.fromEntries(new FormData(e.target).entries()));
              S.save(); S.toast('API Configuration Saved', 'Sandbox endpoints stored locally.'); rerender();
            };
          },

          subscription(container) {
            container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Enterprise Subscription Management</h5><p class="text-muted small mb-0">ABC University SaaS seats and mock AI token quota.</p></div>
        <div class="row g-4">
          <div class="col-md-4"><div class="saas-card p-4"><small class="text-muted">Plan Tier</small><h5 class="fw-bold mt-1">University Enterprise AI</h5><p class="small text-muted mb-0">10,000 Student Seats · Unlimited Courses</p></div></div>
          <div class="col-md-4"><div class="saas-card p-4"><small class="text-muted">Active Seat Utilization</small><h5 class="fw-bold mt-1">4,850 / 10,000</h5><div class="progress mt-2" style="height:8px;"><div class="progress-bar bg-primary" style="width:48.5%"></div></div></div></div>
          <div class="col-md-4"><div class="saas-card p-4"><small class="text-muted">Monthly AI Quota (Mock)</small><h5 class="fw-bold mt-1">6.8M / 12.5M Tokens</h5><p class="small text-success mb-0">Healthy Governance Margin</p></div></div>
        </div>`;
          },

            securityManagement(container, rerender) {
              container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Security Management</h5><p class="text-muted small mb-0">Enforce MFA authentication, password complexity, session policies, and demo reset controls.</p></div>
        <div class="row g-4">
          <div class="col-md-6"><div class="saas-card p-4 small vstack gap-2">
            <h6 class="fw-bold mb-1">Authentication & Session Policies</h6>
            <div class="d-flex justify-content-between align-items-center p-2 bg-light rounded-3"><span>Admin & Faculty MFA Verification</span>${S.badgeHtml('Active')}</div>
            <div class="d-flex justify-content-between align-items-center p-2 bg-light rounded-3"><span>Role-Based Route Isolation</span>${S.badgeHtml('Active')}</div>
            <div class="d-flex justify-content-between align-items-center p-2 bg-light rounded-3"><span>Idle Session Timeout</span><span class="fw-semibold">30 Minutes</span></div>
          </div></div>
          <div class="col-md-6"><div class="saas-card p-4">
            <h6 class="fw-bold text-danger mb-2">Reset Demonstration Data</h6>
            <p class="small text-muted">Restore ABC University default institutions, subjects, courses, and progress in localStorage.</p>
            <button class="btn btn-danger btn-sm" id="resetDemoBtn"><i class="bi bi-arrow-counterclockwise me-1"></i>Reset Demo Data</button>
          </div></div>
        </div>`;
              document.getElementById('resetDemoBtn').onclick = () => {
                if (!confirm('Restore all demo data to initial ABC University state?')) return;
                S.resetDemoData();
                S.toast('Demo Data Restored', 'Initial sample dataset reloaded.');
                rerender();
              };
            },

            userAccessControl(container, rerender) {
              const accounts = S.state.accessAccounts || [
                { email: 'admin@demo.edu', role: 'Administrator', dept: 'Academic Administration', mfa: 'Enabled', status: 'Active' },
                { email: 'professor@demo.edu', role: 'Faculty / Professor', dept: 'Management Studies', mfa: 'Enabled', status: 'Active' },
                { email: 'student@demo.edu', role: 'Student', dept: 'MBA Batch 2025 Cohort', mfa: 'Optional', status: 'Active' },
              ];
              S.state.accessAccounts = accounts;
              container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">User Access Control</h5><p class="text-muted small mb-0">Manage portal account status and login eligibility across institutional roles.</p></div>
        <div class="saas-card overflow-hidden"><div class="table-responsive"><table class="table table-hover mb-0 small align-middle"><thead class="table-light"><tr><th>User Account</th><th>Assigned Role</th><th>Scope</th><th>MFA</th><th>Status</th><th class="text-end">Toggle Access</th></tr></thead><tbody>
          ${accounts.map((a, idx) => `<tr><td class="font-monospace fw-bold">${S.esc(a.email)}</td><td class="fw-semibold">${S.esc(a.role)}</td><td>${S.esc(a.dept)}</td><td>${S.esc(a.mfa)}</td><td>${S.badgeHtml(a.status)}</td><td class="text-end"><button class="btn btn-outline-secondary btn-sm uac-tog" data-i="${idx}">${a.status === 'Active' ? 'Suspend' : 'Activate'}</button></td></tr>`).join('')}
        </tbody></table></div></div>`;
              container.querySelectorAll('.uac-tog').forEach((b) => (b.onclick = () => {
                const acc = S.state.accessAccounts[Number(b.dataset.i)];
                acc.status = acc.status === 'Active' ? 'Suspended' : 'Active';
                S.save(); S.toast('User Access Updated', `${acc.email} → ${acc.status}`); rerender();
              }));
            },

            rolePermissionManagement(container) {
              const rbac = S.state.rbacPolicies || [
                { role: 'Administrator', scope: 'Institution, AI Governance & ERP Settings', mfa: true, aiStudio: true, publish: true },
                { role: 'Faculty / Professor', scope: 'Allocated Courses, AI Studio & Assessments', mfa: true, aiStudio: true, publish: true },
                { role: 'Student', scope: 'Enrolled Courses, AI Tutor & Assessments', mfa: false, aiStudio: false, publish: false },
              ];
              S.state.rbacPolicies = rbac;
              container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Role & Permission Management</h5><p class="text-muted small mb-0">Configure role-based module capabilities across Admin, Faculty, and Student portals.</p></div>
        <div class="saas-card p-4">
          <div class="table-responsive"><table class="table table-sm small align-middle mb-0"><thead class="table-light"><tr><th>Role</th><th>Access Scope</th><th class="text-center">MFA Required</th><th class="text-center">AI Authoring</th><th class="text-center">Publishing</th></tr></thead><tbody>
            ${rbac.map((r, i) => `
              <tr>
                <td class="fw-bold">${S.esc(r.role)}</td>
                <td class="text-muted">${S.esc(r.scope)}</td>
                <td class="text-center"><input type="checkbox" class="form-check-input rbac-chk" data-i="${i}" data-k="mfa" ${r.mfa ? 'checked' : ''}></td>
                <td class="text-center"><input type="checkbox" class="form-check-input rbac-chk" data-i="${i}" data-k="aiStudio" ${r.aiStudio ? 'checked' : ''}></td>
                <td class="text-center"><input type="checkbox" class="form-check-input rbac-chk" data-i="${i}" data-k="publish" ${r.publish ? 'checked' : ''}></td>
              </tr>`).join('')}
          </tbody></table></div>
        </div>`;
              container.querySelectorAll('.rbac-chk').forEach((chk) => (chk.onchange = () => {
                S.state.rbacPolicies[Number(chk.dataset.i)][chk.dataset.k] = chk.checked;
                S.save();
                S.toast('RBAC Policy Updated', 'Role permission matrix saved locally.');
              }));
            },

            institutionSettings(container) {
              const inst = S.state.institutions[0] || { name: 'ABC University', code: 'ABCU' };
              container.innerHTML = `
        <div class="mb-3"><h5 class="fw-bold mb-1">Institution Settings</h5><p class="text-muted small mb-0">Configure university profile defaults, active academic year label, and workspace appearance.</p></div>
        <div class="row g-4">
          <div class="col-lg-7"><form id="instPrefForm" class="saas-card p-4 small vstack gap-3">
            <div><label class="form-label fw-semibold">University / Institution Name</label><input class="form-control form-control-sm" name="instName" value="${S.esc(inst.name)}"></div>
            <div><label class="form-label fw-semibold">Academic Year Label</label><input class="form-control form-control-sm" name="ayLabel" value="${S.esc(S.state.activeAcademicYear || 'AY 2026–2027')}"></div>
            <div class="d-flex justify-content-between align-items-center pt-1">
              <span class="text-muted">Governance Mode: <strong>Human-in-the-Loop</strong></span>
              <button class="btn btn-navy btn-sm" type="submit">Save Institution Settings</button>
            </div>
          </form></div>
          <div class="col-lg-5"><div class="saas-card p-4 small">
            <h6 class="fw-bold mb-3">Interface Appearance</h6>
            <div class="d-flex justify-content-between align-items-center p-2.5 bg-light rounded-3"><span>Portal Theme Mode</span><button class="btn btn-navy btn-sm" id="toggleThemeSettings">Toggle Dark / Light</button></div>
          </div></div>
        </div>`;
              document.getElementById('instPrefForm').onsubmit = (e) => {
                e.preventDefault();
                const fd = Object.fromEntries(new FormData(e.target).entries());
                if (S.state.institutions[0]) S.state.institutions[0].name = fd.instName.trim() || inst.name;
                S.state.activeAcademicYear = fd.ayLabel.trim() || 'AY 2026–2027';
                S.save();
                S.toast('Institution Settings Saved', 'Updated university configuration locally.');
              };
              document.getElementById('toggleThemeSettings').onclick = () => global.EduApp.toggleTheme();
            },

            notifications(container) {
              const list = S.state.notifications.filter((n) => n.role === 'admin' || n.role === 'all');
              container.innerHTML = `<div class="mb-4"><h4 class="fw-bold mb-1">Administrator Notifications</h4></div><div class="saas-card">${list.map((n) => `<div class="p-3 border-bottom small d-flex justify-content-between"><div><strong>${S.esc(n.title)}</strong><div class="text-muted">${S.esc(n.message)}</div></div><small class="text-muted">${n.time}</small></div>`).join('')}</div>`;
            },
          };

          global.AdminModule = AdminModule;
        })(window);
