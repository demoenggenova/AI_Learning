(function (global) {
  const S = global.EduStore;

  const App = {
    activePage: 'dashboard',
    activeTab: null,

    init() {
      this.render();
    },

    loginAs(role) {
      S.state.currentUser = S.DEMO_USERS[role];
      S.save();
      this.activePage = 'dashboard';
      this.activeTab = null;
      S.toast(`Signed in as ${role.toUpperCase()}`, 'Frontend demo session initialized.');
      this.render();
    },

    logout() {
      S.state.currentUser = null;
      this.activePage = 'dashboard';
      this.activeTab = null;
      S.save();
      this.render();
    },

    toggleTheme() {
      S.state.darkMode = !S.state.darkMode;
      S.save();
      this.render();
    },

      navigate(pageId, tabId) {
        if (pageId === 'logout') return this.logout();
        let nextPage = pageId;
        let nextTab = tabId || null;
        if (typeof pageId === 'string' && pageId.includes(':')) {
          const parts = pageId.split(':');
          nextPage = parts[0];
          nextTab = nextTab || parts[1] || null;
        }
        const u = S.state.currentUser;
        if (u && u.role !== 'student') {
          const mod = u.role === 'admin' ? global.AdminModule : global.ProfessorModule;
          if (mod && typeof mod.resolveRoute === 'function') {
            const resolved = mod.resolveRoute(nextPage, nextTab);
            nextPage = resolved.page;
            nextTab = resolved.tab || null;
          }
          if (mod && typeof mod.navCategories === 'function') {
            const parentCat = mod.navCategories().find((cat) => cat.id === nextPage || (cat.children || []).some((ch) => ch.id === nextPage));
            if (parentCat) this.expandedSidebarCat = parentCat.id;
          }
        }
        this.activePage = nextPage;
        this.activeTab = nextTab;
        this.render();
      },

      renderTabbedPage(container, cfg) {
        const tabs = cfg.tabs || [];
        const currentTab = tabs.find((t) => t.id === (this.activeTab || cfg.activeTab)) || tabs[0];
        this.activeTab = currentTab ? currentTab.id : null;
        container.innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div>
            <h4 class="fw-bold mb-1">${S.esc(cfg.title)}</h4>
            <p class="text-muted small mb-0">${S.esc(cfg.subtitle || '')}</p>
          </div>
          ${cfg.headerActions || ''}
        </div>
        <div class="portal-tabs-wrap">
          <div class="portal-tabs-bar" role="tablist" aria-label="${S.esc(cfg.title)} Tabs">
            ${tabs.map((t) => `
              <button class="portal-tab-btn ${currentTab && t.id === currentTab.id ? 'active' : ''}" role="tab" aria-selected="${currentTab && t.id === currentTab.id}" data-tab-id="${t.id}">
                ${t.icon ? `<i class="bi ${t.icon}"></i>` : ''}
                <span>${S.esc(t.label)}</span>
                ${t.badge ? `<span class="badge bg-warning text-dark rounded-pill" style="font-size:10px;">${t.badge}</span>` : ''}
              </button>
            `).join('')}
          </div>
        </div>
        <div id="consolidatedTabBody"></div>`;

        container.querySelectorAll('.portal-tab-btn').forEach((btn) => {
          btn.onclick = () => this.navigate(this.activePage, btn.dataset.tabId);
        });
        if (cfg.bindHeaderActions) cfg.bindHeaderActions(container);
        const body = document.getElementById('consolidatedTabBody');
        if (currentTab && typeof currentTab.render === 'function') {
          currentTab.render(body, () => this.render());
        }
      },

      render() {
        const root = document.getElementById('appRoot');
        if (!S.state.currentUser) {
          this.renderLogin(root);
          this.renderSupportAI(false);
        } else {
          this.renderShell(root);
          this.renderSupportAI(true);
        }
      },

      supportOpen: false,
        supportMessages: [
          {
            role: 'ai',
            text: 'Hello! I am EduNova Support AI (Demo). Ask me how to navigate courses, access study materials, attempt assessments, or understand programme permissions.',
          },
        ],

          renderSupportAI(visible) {
        const mount = document.getElementById('supportAiRoot');
        if (!mount) return;
        if (!visible) {
          mount.innerHTML = '';
          return;
        }

        const u = S.state.currentUser;
        const prompts =
          u.role === 'student'
            ? [
              'How do I open my course materials?',
              'Where are assessments & assignments?',
              'Why is a B.Tech subject restricted?',
            ]
            : [
              'How does content governance work?',
              'How is NOVAPORTAL synced?',
              'How do I reset demo data?',
            ];

        mount.innerHTML = `
        ${this.supportOpen ? `
          <div class="support-ai-panel">
            <div class="bg-navy-hero px-3 py-2.5 d-flex justify-content-between align-items-center">
              <div class="d-flex align-items-center gap-2">
                <i class="bi bi-headset text-info fs-5"></i>
                <div class="lh-sm">
                  <div class="fw-bold small">EduNova Support AI</div>
                  <div class="opacity-75" style="font-size:10px;">Common Assistant · Demo Mode</div>
                </div>
              </div>
              <button class="btn btn-sm text-white p-0" id="closeSupportAi" aria-label="Close Support AI"><i class="bi bi-x-lg"></i></button>
            </div>
            <div class="p-3 d-flex flex-column gap-2">
              <div class="d-flex flex-wrap gap-1">
                ${prompts.map((p) => `<button class="btn btn-light border btn-sm support-q-btn" data-q="${S.esc(p)}" style="font-size:11px;">${S.esc(p)}</button>`).join('')}
              </div>
              <div class="chat-scroll border rounded-3 p-2 vstack gap-2" id="supportChatScroll" style="height:210px;">
                ${this.supportMessages.map((m) => `<div class="${m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}" style="font-size:12px;">${S.esc(m.text)}</div>`).join('')}
              </div>
              <form id="supportAiForm" class="input-group input-group-sm">
                <input class="form-control" id="supportAiInput" placeholder="Ask Support AI anything...">
                <button class="btn btn-navy" type="submit"><i class="bi bi-send"></i></button>
              </form>
            </div>
          </div>` : ''}
        <button class="support-ai-fab" id="toggleSupportAi" title="Open Common Support AI">
          <i class="bi bi-robot fs-5"></i>
          <span>Support AI</span>
        </button>
      `;

        document.getElementById('toggleSupportAi').onclick = () => {
          this.supportOpen = !this.supportOpen;
          this.renderSupportAI(true);
        };

        if (this.supportOpen) {
          const scroll = document.getElementById('supportChatScroll');
          if (scroll) scroll.scrollTop = scroll.scrollHeight;
          document.getElementById('closeSupportAi').onclick = () => {
            this.supportOpen = false;
            this.renderSupportAI(true);
          };
          const askSupport = (q) => {
            if (!q.trim()) return;
            this.supportMessages.push({ role: 'user', text: q });
            const ql = q.toLowerCase();
            let ans = '';
            if (ql.includes('material') || ql.includes('course')) {
              ans = 'Click "Continue Learning" on any course card under My Courses on your Dashboard, then use the Learning Materials, Video Lessons, Reference Books, or AI Tutor tabs inside that course.';
            } else if (ql.includes('assessment') || ql.includes('assignment')) {
              ans = 'Upcoming Assessments and Pending Assignments appear directly on your Dashboard, or inside each course under the Assessments and Assignments tabs.';
            } else if (ql.includes('restrict') || ql.includes('b.tech') || ql.includes('access')) {
              ans = 'Course access is governed by your enrolled programme (BCA). Cross-programme subjects without shared access display an administrator restriction notice.';
            } else if (ql.includes('governance')) {
              ans = 'Faculty submit drafts via AI Content Studio; Admins review and publish items in Content Governance before students can view them.';
            } else if (ql.includes('novaportal')) {
              ans = 'NOVAPORTAL ERP & LMS sync runs in Frontend Demo Mode inside the Admin Portal with simulated entity mappings and logs.';
            } else if (ql.includes('reset')) {
              ans = 'Administrators can restore initial ABC University data anytime via Security & Settings → Reset Demo Data.';
            } else {
              ans = `Support AI (Demo): You are logged in as ${u.name} (${u.role.toUpperCase()}). Use the Dashboard sections or course tabs to explore all workflows.`;
            }
            this.supportMessages.push({ role: 'ai', text: ans });
            this.renderSupportAI(true);
          };
          mount.querySelectorAll('.support-q-btn').forEach((b) => (b.onclick = () => askSupport(b.dataset.q)));
          document.getElementById('supportAiForm').onsubmit = (e) => {
            e.preventDefault();
            askSupport(document.getElementById('supportAiInput').value);
          };
        }
      },

      loginRole: 'student', // 'student' | 'professor' | 'admin'
        loginStep: 1, // 1 = credentials, 2 = role verification (faculty/admin)

          renderLogin(root) {
        const role = this.loginRole || 'student';
        const step = this.loginStep || 1;

        const defaultId =
          role === 'admin' ? 'admin@demo.edu' : role === 'professor' ? 'professor@demo.edu' : 'student@demo.edu';
        const defaultPass =
          role === 'admin' ? 'Admin@123' : role === 'professor' ? 'Professor@123' : 'Student@123';

        root.innerHTML = `
        <div class="min-vh-100 d-flex flex-column">
          <header class="bg-white border-bottom py-3">
            <div class="student-container px-3 px-lg-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div class="d-flex align-items-center gap-2.5">
                <div class="kpi-icon bg-navy-hero"><i class="bi bi-stars text-info"></i></div>
                <div>
                  <div class="fw-bold fs-5 font-display lh-1">EduNova AI</div>
                  <small class="text-muted">AI-Powered Academic Course Content Delivery & Intelligent Learning Platform</small>
                </div>
              </div>
              <span class="badge rounded-pill bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                <i class="bi bi-building me-1"></i>ABC University · Enterprise SaaS Demo
              </span>
            </div>
          </header>

          <main class="student-container px-3 px-lg-4 py-4 py-lg-5 flex-grow-1 w-100">
            <div class="row g-4 align-items-start mb-4">
              <!-- Left Hero & Role Credential Reference -->
              <div class="col-lg-6 vstack gap-3">
                <div class="saas-card bg-navy-hero p-4 p-sm-5 border-0">
                  <span class="badge bg-white bg-opacity-10 text-info mb-3 px-3 py-2 rounded-pill"><i class="bi bi-stars me-1"></i>Welcome to ABC University Academic Cloud</span>
                  <h2 class="fw-bold mb-3">Intelligent Course Authoring, Governance & Personalized Learning</h2>
                  <p class="opacity-75 small mb-4">Role-tailored authentication for Students, Faculty & Institutional Administrators — supporting Campus SSO, 2-step governance verification, and simulated WebAuthn biometrics.</p>
                  <div class="row border-top border-white border-opacity-10 pt-3 text-center">
                    <div class="col-4"><div class="fs-4 fw-bold">12</div><small class="opacity-75">Programmes</small></div>
                    <div class="col-4"><div class="fs-4 fw-bold">186</div><small class="opacity-75">Subjects</small></div>
                    <div class="col-4"><div class="fs-4 fw-bold">4,850</div><small class="opacity-75">Scholars</small></div>
                  </div>
                </div>

                <div class="saas-card p-3 p-sm-4">
                  <div class="fw-bold small text-uppercase text-muted mb-2.5"><i class="bi bi-info-circle text-primary me-1"></i>Demo Credentials (Click to Switch & Autofill)</div>
                  <div class="row g-2 small">
                    <div class="col-sm-4"><button class="btn btn-light border w-100 text-start p-2.5 fill-cred ${role === 'student' ? 'border-primary' : ''}" data-role="student" data-e="student@demo.edu" data-p="Student@123"><div class="fw-bold text-success">Student</div><div class="font-monospace text-truncate" style="font-size:11px;">student@demo.edu</div><div class="font-monospace text-muted" style="font-size:11px;">Student@123</div></button></div>
                    <div class="col-sm-4"><button class="btn btn-light border w-100 text-start p-2.5 fill-cred ${role === 'professor' ? 'border-primary' : ''}" data-role="professor" data-e="professor@demo.edu" data-p="Professor@123"><div class="fw-bold text-primary">Faculty</div><div class="font-monospace text-truncate" style="font-size:11px;">professor@demo.edu</div><div class="font-monospace text-muted" style="font-size:11px;">Professor@123</div></button></div>
                    <div class="col-sm-4"><button class="btn btn-light border w-100 text-start p-2.5 fill-cred ${role === 'admin' ? 'border-primary' : ''}" data-role="admin" data-e="admin@demo.edu" data-p="Admin@123"><div class="fw-bold" style="color:var(--navy-900);">Admin</div><div class="font-monospace text-truncate" style="font-size:11px;">admin@demo.edu</div><div class="font-monospace text-muted" style="font-size:11px;">Admin@123</div></button></div>
                  </div>
                </div>
              </div>

              <!-- Right Role-Aware Sign-In Process -->
              <div class="col-lg-6">
                <div class="saas-card p-4 p-sm-5">
                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <h4 class="fw-bold mb-0">Sign in to EduNova AI</h4>
                      <small class="text-muted">Select your portal role to begin authentication</small>
                    </div>
                    ${S.badgeHtml('Demo Mode')}
                  </div>

                  <!-- Role Selector Tabs -->
                  <div class="segmented-nav w-100 mb-4">
                    <button type="button" class="segmented-btn flex-grow-1 justify-content-center ${role === 'student' ? 'active' : ''} login-role-tab" data-role="student">
                      <i class="bi bi-person"></i><span>Student</span>
                    </button>
                    <button type="button" class="segmented-btn flex-grow-1 justify-content-center ${role === 'professor' ? 'active' : ''} login-role-tab" data-role="professor">
                      <i class="bi bi-mortarboard"></i><span>Faculty</span>
                    </button>
                    <button type="button" class="segmented-btn flex-grow-1 justify-content-center ${role === 'admin' ? 'active' : ''} login-role-tab" data-role="admin">
                      <i class="bi bi-shield-lock"></i><span>Admin</span>
                    </button>
                  </div>

                  ${role === 'student' ? `
                    <!-- STUDENT LOGIN (Preserved Clean Flow) -->
                    <form id="loginForm" class="vstack gap-3">
                      <div>
                        <label class="form-label small fw-semibold">Student Email / Roll Number</label>
                        <div class="input-group"><span class="input-group-text"><i class="bi bi-envelope"></i></span><input type="text" class="form-control" id="loginUser" value="${defaultId}" required></div>
                      </div>
                      <div>
                        <label class="form-label small fw-semibold">Password</label>
                        <div class="input-group">
                          <span class="input-group-text"><i class="bi bi-lock"></i></span>
                          <input type="password" class="form-control" id="loginPass" value="${defaultPass}" required>
                          <button class="btn btn-outline-secondary" type="button" id="togglePass"><i class="bi bi-eye"></i></button>
                        </div>
                      </div>
                      <div class="d-flex justify-content-between align-items-center small">
                        <label class="form-check-label"><input type="checkbox" class="form-check-input me-1" checked>Remember Me</label>
                        <button type="button" class="btn btn-link btn-sm p-0" id="forgotBtn">Forgot Password?</button>
                      </div>
                      <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                      <button type="submit" class="btn btn-success py-2.5 fw-semibold">Sign In as Student <i class="bi bi-arrow-right ms-1"></i></button>
                    </form>
                  ` : role === 'professor' ? (step === 1 ? `
                    <!-- REDESIGNED FACULTY LOGIN STEP 1: Clean Credentials (No Department Selection) -->
                    <div class="d-flex justify-content-between align-items-center small mb-3 px-3 py-2 rounded-3 bg-primary-subtle text-primary fw-semibold">
                      <span><i class="bi bi-mortarboard me-1"></i>Faculty Authentication · Step 1 of 2</span>
                      <span>ABC University</span>
                    </div>
                    <form id="facultyStep1Form" class="vstack gap-3">
                      <div>
                        <label class="form-label small fw-semibold">Faculty Email / Staff ID</label>
                        <div class="input-group"><span class="input-group-text"><i class="bi bi-person-badge"></i></span><input type="text" class="form-control" id="loginUser" value="${defaultId}" required></div>
                      </div>
                      <div>
                        <label class="form-label small fw-semibold">Password</label>
                        <div class="input-group">
                          <span class="input-group-text"><i class="bi bi-lock"></i></span>
                          <input type="password" class="form-control" id="loginPass" value="${defaultPass}" required>
                          <button class="btn btn-outline-secondary" type="button" id="togglePass"><i class="bi bi-eye"></i></button>
                        </div>
                      </div>
                      <div class="d-flex justify-content-between align-items-center small">
                        <label class="form-check-label"><input type="checkbox" class="form-check-input me-1" checked>Remember Me</label>
                        <button type="button" class="btn btn-link btn-sm p-0" id="forgotBtn">Forgot Password?</button>
                      </div>
                      <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                      <button type="submit" class="btn btn-primary py-2.5 fw-semibold">Continue to MFA Verification <i class="bi bi-arrow-right ms-1"></i></button>
                      <button type="button" class="btn btn-outline-primary btn-sm py-2" id="facSsoBtn"><i class="bi bi-building-check me-1"></i>Sign in via Campus SSO (Demo)</button>
                    </form>
                  ` : `
                    <!-- REDESIGNED FACULTY LOGIN STEP 2: Workspace & Verification -->
                    <div class="d-flex justify-content-between align-items-center small mb-3 px-3 py-2 rounded-3 bg-primary-subtle text-primary fw-semibold">
                      <span><i class="bi bi-shield-check me-1"></i>Faculty Verification · Step 2 of 2</span>
                      <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" id="stepBackBtn">← Change Account</button>
                    </div>
                    <div class="border rounded-3 p-3 bg-light mb-3 small">
                      <div class="d-flex justify-content-between align-items-center">
                        <div>
                          <div class="fw-bold">Dr. Priya Sharma <span class="badge bg-primary-subtle text-primary ms-1">FAC-1042</span></div>
                          <div class="text-muted">Computer Science · 5 Allocated Subjects · AI Curriculum Lead</div>
                        </div>
                        <i class="bi bi-check-circle-fill text-success fs-5"></i>
                      </div>
                    </div>
                    <form id="facultyStep2Form" class="vstack gap-3">
                      <div>
                        <label class="form-label small fw-semibold">Faculty Verification Code (Demo OTP: <code>482910</code>)</label>
                        <div class="input-group"><span class="input-group-text"><i class="bi bi-key"></i></span><input type="text" class="form-control font-monospace" id="facOtp" value="482910" required></div>
                      </div>
                      <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                      <button type="submit" class="btn btn-primary py-2.5 fw-semibold">Verify & Enter Faculty Studio <i class="bi bi-arrow-right ms-1"></i></button>
                    </form>
                  `) : (step === 1 ? `
                    <!-- REDESIGNED ADMIN LOGIN STEP 1: Institutional Governance Credentials -->
                    <div class="d-flex justify-content-between align-items-center small mb-3 px-3 py-2 rounded-3 bg-light border fw-semibold" style="color:var(--navy-900);">
                      <span><i class="bi bi-shield-lock me-1 text-primary"></i>Administrator Security · Step 1 of 2</span>
                      <span>Governance Auth</span>
                    </div>
                    <form id="adminStep1Form" class="vstack gap-3">
                      <div>
                        <label class="form-label small fw-semibold">Governance Scope</label>
                        <select class="form-select form-select-sm" id="adminScope">
                          <option>University-Wide ERP & Academic Governance</option>
                          <option>Content Governance & AI Configuration</option>
                          <option>NOVAPORTAL Integration Operations</option>
                        </select>
                      </div>
                      <div>
                        <label class="form-label small fw-semibold">Administrator Email / Admin ID</label>
                        <div class="input-group"><span class="input-group-text"><i class="bi bi-shield-check"></i></span><input type="text" class="form-control" id="loginUser" value="${defaultId}" required></div>
                      </div>
                      <div>
                        <label class="form-label small fw-semibold">Password</label>
                        <div class="input-group">
                          <span class="input-group-text"><i class="bi bi-lock"></i></span>
                          <input type="password" class="form-control" id="loginPass" value="${defaultPass}" required>
                          <button class="btn btn-outline-secondary" type="button" id="togglePass"><i class="bi bi-eye"></i></button>
                        </div>
                      </div>
                      <div class="d-flex justify-content-between align-items-center small">
                        <label class="form-check-label"><input type="checkbox" class="form-check-input me-1" checked>Remember Me</label>
                        <button type="button" class="btn btn-link btn-sm p-0" id="forgotBtn">Forgot Password?</button>
                      </div>
                      <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                      <button type="submit" class="btn btn-navy py-2.5">Verify Admin Credentials <i class="bi bi-arrow-right ms-1"></i></button>
                    </form>
                  ` : `
                    <!-- REDESIGNED ADMIN LOGIN STEP 2: 2FA / Security Key Check -->
                    <div class="d-flex justify-content-between align-items-center small mb-3 px-3 py-2 rounded-3 bg-light border fw-semibold" style="color:var(--navy-900);">
                      <span><i class="bi bi-key me-1 text-primary"></i>2-Factor Security Verification · Step 2 of 2</span>
                      <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" id="stepBackBtn">← Back</button>
                    </div>
                    <div class="border rounded-3 p-3 bg-light mb-3 small">
                      <div class="fw-bold">Dr. Anand Krishnan <span class="badge bg-primary-subtle text-primary ms-1">ADM-001</span></div>
                      <div class="text-muted">Scope: University-Wide ERP, Content Governance & NOVAPORTAL</div>
                    </div>
                    <form id="adminStep2Form" class="vstack gap-3">
                      <div>
                        <label class="form-label small fw-semibold">Authenticator 2FA Code (Demo Code: <code>640128</code>)</label>
                        <div class="input-group"><span class="input-group-text"><i class="bi bi-shield-check"></i></span><input type="text" class="form-control font-monospace" id="admin2fa" value="640128" required></div>
                      </div>
                      <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                      <button type="submit" class="btn btn-navy py-2.5">Authorize & Enter Admin Control Center <i class="bi bi-arrow-right ms-1"></i></button>
                    </form>
                  `)}

                  <hr class="my-4">
                  <div class="text-center small text-muted mb-2">Biometric / Passkey Login (Illustrative Frontend Demo)</div>
                  <div class="row g-2">
                    <div class="col-6"><button class="btn btn-outline-secondary btn-sm w-100 py-2 bio-btn" data-mode="fingerprint"><i class="bi bi-fingerprint text-primary me-1"></i>Fingerprint Login</button></div>
                    <div class="col-6"><button class="btn btn-outline-secondary btn-sm w-100 py-2 bio-btn" data-mode="face"><i class="bi bi-person-bounding-box text-primary me-1"></i>Face Recognition</button></div>
                  </div>
                  <p class="text-center text-muted mt-2 mb-0" style="font-size:11px;">Actual biometric verification requires device-supported WebAuthn/passkeys and backend authentication.</p>
                </div>
              </div>
            </div>

            <!-- Instant Role-Based Demo Access Cards -->
            <div class="mb-3"><h5 class="fw-bold mb-1">Instant Role-Based Demo Access</h5><p class="text-muted small mb-0">Launch any portal directly for demonstrations, or use the 2-step Faculty/Admin sign-in above.</p></div>
            <div class="row g-3">
              <div class="col-md-4"><div class="saas-card saas-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                <div><div class="kpi-icon bg-navy-hero mb-3"><i class="bi bi-shield-check text-info"></i></div><h5 class="fw-bold">Administrator</h5><p class="small text-muted">Manage institution, academic structure, faculty, students, courses, AI configuration and reports.</p></div>
                <div class="d-flex gap-2">
                  <button class="btn btn-navy btn-compact-action flex-grow-1 role-card-btn" data-role="admin">Quick Demo Login →</button>
                  <button class="btn btn-outline-secondary btn-compact-action px-3 role-flow-btn" data-role="admin" title="Open 2-Step Admin Flow">2FA Flow</button>
                </div>
              </div></div>
              <div class="col-md-4"><div class="saas-card saas-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                <div><div class="kpi-icon bg-primary text-white mb-3"><i class="bi bi-mortarboard"></i></div><h5 class="fw-bold">Professor / Faculty</h5><p class="small text-muted">Manage allocated subjects, generate AI course content, customize teaching materials and monitor student learning.</p></div>
                <div class="d-flex gap-2">
                  <button class="btn btn-primary btn-compact-action flex-grow-1 role-card-btn" data-role="professor">Quick Demo Login →</button>
                  <button class="btn btn-outline-primary btn-compact-action px-3 role-flow-btn" data-role="professor" title="Open Campus SSO Flow">SSO Flow</button>
                </div>
              </div></div>
              <div class="col-md-4"><div class="saas-card saas-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                <div><div class="kpi-icon bg-success text-white mb-3"><i class="bi bi-person"></i></div><h5 class="fw-bold">Student</h5><p class="small text-muted">Access assigned courses, study materials, AI Tutor, assessments and personalized learning.</p></div>
                <button class="btn btn-success btn-compact-action w-100 role-card-btn" data-role="student">Login as Student →</button>
              </div></div>
            </div>
          </main>
        </div>`;

        root.querySelectorAll('.login-role-tab, .role-flow-btn').forEach((b) => (b.onclick = () => {
          this.loginRole = b.dataset.role;
          this.loginStep = 1;
          this.renderLogin(root);
        }));

        root.querySelectorAll('.fill-cred').forEach((b) => (b.onclick = () => {
          this.loginRole = b.dataset.role;
          this.loginStep = 1;
          this.renderLogin(root);
        }));

        const togglePass = document.getElementById('togglePass');
        if (togglePass) {
          togglePass.onclick = () => {
            const inp = document.getElementById('loginPass');
            inp.type = inp.type === 'password' ? 'text' : 'password';
          };
        }

        const backBtn = document.getElementById('stepBackBtn');
        if (backBtn) {
          backBtn.onclick = () => {
            this.loginStep = 1;
            this.renderLogin(root);
          };
        }

        const studentForm = document.getElementById('loginForm');
        if (studentForm) {
          studentForm.onsubmit = (e) => {
            e.preventDefault();
            const u = document.getElementById('loginUser').value.trim().toLowerCase();
            const p = document.getElementById('loginPass').value;
            if ((u === 'student@demo.edu' || u === 'bca2025001') && p === 'Student@123') {
              this.loginAs('student');
            } else {
              const err = document.getElementById('loginErr');
              err.textContent = 'Invalid Student credentials. Use student@demo.edu / Student@123.';
              err.classList.remove('d-none');
            }
          };
        }

        const facForm1 = document.getElementById('facultyStep1Form');
        if (facForm1) {
          facForm1.onsubmit = (e) => {
            e.preventDefault();
            const u = document.getElementById('loginUser').value.trim().toLowerCase();
            const p = document.getElementById('loginPass').value;
            if ((u === 'professor@demo.edu' || u === 'fac-1042') && p === 'Professor@123') {
              this.loginStep = 2;
              this.renderLogin(root);
              S.toast('Faculty Credentials Verified', 'Enter demo OTP 482910 to launch Faculty Studio.', 'info');
            } else {
              const err = document.getElementById('loginErr');
              err.textContent = 'Invalid Faculty credentials. Use professor@demo.edu / Professor@123.';
              err.classList.remove('d-none');
            }
          };
        }

        const facSso = document.getElementById('facSsoBtn');
        if (facSso) {
          facSso.onclick = () => {
            this.loginStep = 2;
            this.renderLogin(root);
            S.toast('ABC Faculty SSO Verified (Demo)', 'Complete Step 2 to enter Faculty Studio.', 'info');
          };
        }

        const facForm2 = document.getElementById('facultyStep2Form');
        if (facForm2) {
          facForm2.onsubmit = (e) => {
            e.preventDefault();
            if (document.getElementById('facOtp').value.trim() !== '482910') {
              const err = document.getElementById('loginErr');
              err.textContent = 'Enter demo Faculty OTP 482910.';
              err.classList.remove('d-none');
              return;
            }
            this.loginStep = 1;
            this.loginAs('professor');
          };
        }

        const admForm1 = document.getElementById('adminStep1Form');
        if (admForm1) {
          admForm1.onsubmit = (e) => {
            e.preventDefault();
            const u = document.getElementById('loginUser').value.trim().toLowerCase();
            const p = document.getElementById('loginPass').value;
            if ((u === 'admin@demo.edu' || u === 'adm-001') && p === 'Admin@123') {
              this.loginStep = 2;
              this.renderLogin(root);
              S.toast('Admin Credentials Verified', 'Complete Demo 2FA (640128) to open Control Center.', 'info');
            } else {
              const err = document.getElementById('loginErr');
              err.textContent = 'Invalid Admin credentials. Use admin@demo.edu / Admin@123.';
              err.classList.remove('d-none');
            }
          };
        }

        const admForm2 = document.getElementById('adminStep2Form');
        if (admForm2) {
          admForm2.onsubmit = (e) => {
            e.preventDefault();
            if (document.getElementById('admin2fa').value.trim() !== '640128') {
              const err = document.getElementById('loginErr');
              err.textContent = 'Enter demo Admin 2FA code 640128.';
              err.classList.remove('d-none');
              return;
            }
            this.loginStep = 1;
            this.loginAs('admin');
          };
        }

        root.querySelectorAll('.role-card-btn').forEach((b) => (b.onclick = () => {
          this.loginStep = 1;
          this.loginAs(b.dataset.role);
        }));

        const forgotBtn = document.getElementById('forgotBtn');
        if (forgotBtn) {
          forgotBtn.onclick = () => {
            S.openModal('Reset Password (Demo)', 'Frontend-only recovery flow', `
            <div id="fpBody" class="small">
              <p>Enter your university email. Demo verification code <code>482910</code> will be simulated.</p>
              <input class="form-control mb-3" id="fpEmail" value="${defaultId}">
              <button class="btn btn-primary btn-sm" id="fpSend">Send Demo Code</button>
            </div>`, '', 'modal-md');
            document.getElementById('fpSend').onclick = () => {
              document.getElementById('fpBody').innerHTML = `
              <div class="alert alert-info">Demo OTP for <strong>${S.esc(document.getElementById('fpEmail').value)}</strong>: <strong>482910</strong></div>
              <input class="form-control mb-2" id="fpOtp" placeholder="Enter 482910">
              <input type="password" class="form-control mb-3" id="fpNew" placeholder="New password">
              <button class="btn btn-success btn-sm" id="fpVerify">Verify & Reset</button>`;
              document.getElementById('fpVerify').onclick = () => {
                if (document.getElementById('fpOtp').value.trim() !== '482910') return S.toast('Enter Demo OTP 482910', '', 'warning');
                S.closeModal(); S.toast('Password Reset Simulated', 'Use demo credentials to sign in.');
              };
            };
          };
        }

        root.querySelectorAll('.bio-btn').forEach((b) => (b.onclick = () => {
          const mode = b.dataset.mode;
          S.openModal(mode === 'fingerprint' ? 'Fingerprint Login (Demo)' : 'Face Recognition (Demo)', 'Illustrative Biometric Modal', `
          <div class="alert alert-warning small"><strong>Notice:</strong> Actual biometric verification requires device-supported WebAuthn/passkeys and backend verification.</div>
          <select class="form-select form-select-sm mb-3" id="bioRole">
            <option value="admin" ${role === 'admin' ? 'selected' : ''}>Administrator (admin@demo.edu)</option>
            <option value="professor" ${role === 'professor' ? 'selected' : ''}>Professor — Dr. Priya Sharma</option>
            <option value="student" ${role === 'student' ? 'selected' : ''}>Student — Arun Kumar</option>
          </select>
          <div id="bioState" class="border rounded-4 p-4 text-center bg-light mb-3">
            <i class="bi ${mode === 'fingerprint' ? 'bi-fingerprint' : 'bi-person-bounding-box'} fs-1 text-primary"></i>
            <div class="fw-bold mt-2">Choose simulated outcome below</div>
          </div>
          <div class="d-flex justify-content-end gap-2">
            <button class="btn btn-outline-danger btn-sm" id="bioFail">Simulate Failure</button>
            <button class="btn btn-navy btn-sm" id="bioPass">Simulate Success</button>
          </div>`, '', 'modal-md');
          document.getElementById('bioFail').onclick = () => {
            document.getElementById('bioState').innerHTML = `<i class="bi bi-x-circle fs-1 text-danger"></i><div class="fw-bold text-danger mt-2">Simulated Verification Failed</div><small class="text-muted">Passkey mismatch or timeout. Try password login.</small>`;
          };
          document.getElementById('bioPass').onclick = () => {
            const bioRole = document.getElementById('bioRole').value;
            document.getElementById('bioState').innerHTML = `<i class="bi bi-check-circle fs-1 text-success"></i><div class="fw-bold text-success mt-2">Simulated Verification Passed</div><button class="btn btn-success btn-sm mt-3" id="bioGo">Enter ${bioRole.toUpperCase()} Portal</button>`;
            document.getElementById('bioGo').onclick = () => { S.closeModal(); this.loginAs(bioRole); };
          };
        }));
      },

      renderShell(root) {
        const u = S.state.currentUser;

        // Student Portal: NO sidebar, NO separate navigation menu — premium full-width layout
        if (u.role === 'student') {
          const isCourseView = this.activePage === 'course-learning';
          const isTopicView = this.activePage === 'topic-learning';
          const unread = S.state.notifications.filter((n) => (n.role === 'student' || n.role === 'all') && !n.read).length;
          const activeCourse = S.state.courses.find((c) => c.subjectCode === global.StudentModule.activeCourseCode);
          const activeTopicTitle = global.StudentModule.getActiveTopicTitle();

          root.innerHTML = `
          <div class="min-vh-100 d-flex flex-column">
            <header class="student-header py-2.5">
              <div class="student-container px-3 px-lg-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div class="d-flex align-items-center gap-3">
                  <div class="d-flex align-items-center gap-2.5 cursor-pointer" id="studBrandHome" title="Return to Dashboard">
                    <div class="kpi-icon bg-navy-hero" style="width:36px;height:36px;font-size:1rem;"><i class="bi bi-stars text-info"></i></div>
                    <div class="lh-sm">
                      <div class="fw-bold font-display d-flex align-items-center gap-2" style="font-size:0.95rem;">
                        <span>EduNova AI</span>
                        <span class="badge bg-primary-subtle text-primary" style="font-size:10px;">Student Portal</span>
                      </div>
                      <div class="text-muted" style="font-size:11px;">ABC University · AY 2026–2027</div>
                    </div>
                  </div>
                  ${(isCourseView || isTopicView) && activeCourse ? `
                    <nav class="d-none d-md-flex align-items-center gap-2 small text-muted border-start ps-3" aria-label="breadcrumb">
                      <button class="btn btn-link btn-sm p-0 text-decoration-none lh-1" id="crumbDash">Dashboard</button>
                      <span class="text-muted">›</span>
                      <button class="btn btn-link btn-sm p-0 text-decoration-none lh-1 ${!isTopicView ? 'fw-semibold text-primary' : ''}" id="crumbCourse">${S.esc(activeCourse.subjectCode)} – ${S.esc(activeCourse.subjectName)}</button>
                      ${isTopicView && activeTopicTitle ? `<span class="text-muted">›</span><strong class="text-primary lh-1">${S.esc(activeTopicTitle)}</strong>` : ''}
                    </nav>` : ''}
                </div>

                <div class="d-flex align-items-center gap-2">
                  <button class="btn btn-outline-secondary btn-sm" id="themeBtn" title="Toggle Dark / Light Mode"><i class="bi ${S.state.darkMode ? 'bi-sun text-warning' : 'bi-moon'}"></i></button>
                  <button class="btn btn-outline-secondary btn-sm" id="helpBtn" title="Help"><i class="bi bi-question-circle"></i></button>
                  <button class="btn btn-outline-secondary btn-sm position-relative" id="notifBtn" title="Notifications">
                    <i class="bi bi-bell"></i>
                    ${unread ? `<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size:9px;">${unread}</span>` : ''}
                  </button>
                  <button class="btn btn-light border btn-sm d-none d-sm-inline-flex align-items-center gap-2" id="studProfileBtn" title="Student Profile">
                    <span class="rounded-circle bg-navy-hero d-inline-flex align-items-center justify-content-center fw-bold" style="width:24px;height:24px;font-size:10px;">${u.initials}</span>
                    <span class="text-start lh-1">
                      <span class="d-block fw-semibold" style="font-size:11.5px;">${S.esc(u.name)}</span>
                      <span class="d-block text-muted" style="font-size:9.5px;">${u.staffOrStudentId}</span>
                    </span>
                  </button>
                  <button class="btn btn-outline-danger btn-sm" id="topLogout"><i class="bi bi-box-arrow-right"></i> <span class="d-none d-md-inline">Logout</span></button>
                </div>
              </div>
            </header>

            <main class="w-100 flex-grow-1 py-4">
              <div class="student-container px-3 px-lg-4" id="pageContent"></div>
            </main>

            <footer class="border-top bg-white py-3 mt-auto mb-2">
              <div class="student-container px-3 px-lg-4 student-footer-safe d-flex flex-wrap justify-content-between align-items-center gap-2 small text-muted">
                <span><strong>EduNova AI</strong> · ABC University Academic Learning Platform</span>
                <span>Academic Year 2026–2027 · Frontend Demo</span>
              </div>
            </footer>
            <div style="height: 36px;"></div>
          </div>`;

          document.getElementById('studBrandHome').onclick = () => this.navigate('dashboard');
          const cd = document.getElementById('crumbDash');
          if (cd) cd.onclick = () => this.navigate('dashboard');
          const cc = document.getElementById('crumbCourse');
          if (cc) cc.onclick = () => this.navigate('course-learning');
          document.getElementById('topLogout').onclick = () => this.logout();
          document.getElementById('themeBtn').onclick = () => this.toggleTheme();
          document.getElementById('helpBtn').onclick = () => S.openModal('Student Portal Help', 'EduNova AI Learning Workspace', '<p class="small mb-2"><strong>Single-Dashboard Navigation:</strong> Access your courses, AI recommendations, progress, assessments, assignments, and notifications directly from the Dashboard.</p><p class="small mb-0">Click any course to enter its 5-category Course Workspace (<strong>Overview</strong>, <strong>Learn</strong>, <strong>AI & Practice</strong>, <strong>Assessments</strong>, <strong>Progress</strong>), or ask the bottom-right <strong>Support AI</strong> anytime.</p>', '', 'modal-md');
          document.getElementById('studProfileBtn').onclick = () => global.StudentModule.openProfileModal();
          document.getElementById('notifBtn').onclick = () => {
            if (this.activePage !== 'dashboard') {
              this.activePage = 'dashboard';
              this.render();
            }
            setTimeout(() => {
              const el = document.getElementById('dashboardNotificationsSection');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
          };

          global.StudentModule.render(this.activePage, document.getElementById('pageContent'), () => this.render());
          return;
        }

        if (u.role === 'professor') {
          const unreadProf = S.state.notifications.filter((n) => (n.role === 'professor' || n.role === 'all') && !n.read).length;
          const activeCode = global.ProfessorModule.activeCourseCode || '';
          const activeCrs = S.state.courses.find((c) => c.subjectCode === activeCode);
          const isMat = this.activePage === 'materials-upload';
          const isAsmt = this.activePage === 'manage-assessments';
          const isSyl = this.activePage === 'course-syllabus';
          const subLabel = isMat ? 'Materials Upload' : isAsmt ? 'Manage Assessments' : isSyl ? 'Course Syllabus' : '';

          root.innerHTML = `
            <div class="min-vh-100 d-flex flex-column">
              <header class="student-header py-2.5">
                <div class="student-container px-3 px-lg-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                  <div class="d-flex align-items-center gap-3">
                    <div class="d-flex align-items-center gap-2.5 cursor-pointer" id="profBrandHome" title="Return to Faculty Dashboard">
                      <div class="kpi-icon bg-navy-hero" style="width:36px;height:36px;font-size:1rem;"><i class="bi bi-stars text-info"></i></div>
                      <div class="lh-sm">
                        <div class="fw-bold font-display d-flex align-items-center gap-2" style="font-size:0.95rem;">
                          <span>EduNova AI</span>
                          <span class="badge bg-primary-subtle text-primary" style="font-size:10px;">Faculty Portal</span>
                        </div>
                        <div class="text-muted" style="font-size:11px;">ABC University · ${S.esc(S.state.activeAcademicYear || 'AY 2026–2027')}</div>
                      </div>
                    </div>
                    ${(isMat || isAsmt || isSyl) && activeCrs ? `
                      <nav class="d-none d-md-flex align-items-center gap-2 small text-muted border-start ps-3" aria-label="breadcrumb">
                        <button class="btn btn-link btn-sm p-0 text-decoration-none lh-1" id="profCrumbDash">Dashboard</button>
                        <span class="text-muted">›</span>
                        <span>${S.esc(activeCrs.subjectCode)} – ${S.esc(activeCrs.subjectName)}</span>
                        <span class="text-muted">›</span>
                        <strong class="text-primary lh-1">${S.esc(subLabel)}</strong>
                      </nav>` : ''}
                  </div>

                  <div class="d-flex align-items-center gap-2">
                    <button class="btn btn-outline-secondary btn-sm" id="themeBtn" title="Toggle Dark / Light Mode"><i class="bi ${S.state.darkMode ? 'bi-sun text-warning' : 'bi-moon'}"></i></button>
                    <button class="btn btn-outline-secondary btn-sm" id="helpBtn" title="Help"><i class="bi bi-question-circle"></i></button>
                    <button class="btn btn-outline-secondary btn-sm position-relative" id="notifBtn" title="Notifications">
                      <i class="bi bi-bell"></i>
                      ${unreadProf ? `<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size:9px;">${unreadProf}</span>` : ''}
                    </button>
                    <button class="btn btn-light border btn-sm d-none d-sm-inline-flex align-items-center gap-2" id="profProfileBtn" title="Faculty Profile">
                      <span class="rounded-circle bg-navy-hero d-inline-flex align-items-center justify-content-center fw-bold" style="width:24px;height:24px;font-size:10px;">${u.initials}</span>
                      <span class="text-start lh-1">
                        <span class="d-block fw-semibold" style="font-size:11.5px;">${S.esc(u.name)}</span>
                        <span class="d-block text-muted" style="font-size:9.5px;">${u.staffOrStudentId}</span>
                      </span>
                    </button>
                    <button class="btn btn-outline-danger btn-sm" id="topLogout"><i class="bi bi-box-arrow-right"></i> <span class="d-none d-md-inline">Logout</span></button>
                  </div>
                </div>
              </header>

              <main class="w-100 flex-grow-1 py-4">
                <div class="student-container px-3 px-lg-4" id="pageContent"></div>
              </main>

              <footer class="border-top bg-white py-3 mt-auto mb-2">
                <div class="student-container px-3 px-lg-4 student-footer-safe d-flex flex-wrap justify-content-between align-items-center gap-2 small text-muted">
                  <span><strong>EduNova AI</strong> · ABC University Faculty Teaching Workspace</span>
                  <span>Academic Year 2026–2027 · Frontend Demo</span>
                </div>
              </footer>
              <div style="height: 36px;"></div>
            </div>`;

          document.getElementById('profBrandHome').onclick = () => this.navigate('dashboard');
          const pcd = document.getElementById('profCrumbDash');
          if (pcd) pcd.onclick = () => this.navigate('dashboard');
          document.getElementById('topLogout').onclick = () => this.logout();
          document.getElementById('themeBtn').onclick = () => this.toggleTheme();
          document.getElementById('helpBtn').onclick = () => S.openModal('Faculty Portal Help', 'EduNova AI Teaching Workspace', '<p class="small mb-2"><strong>Direct Course Actions:</strong> Manage all allocated courses, syllabus units, material uploads, AI training, and assessments directly from your Faculty Dashboard.</p><p class="small mb-0">Changes made in <strong>Materials Upload</strong> and <strong>Manage Assessments</strong> sync immediately with enrolled Student portals in local demo state.</p>', '', 'modal-md');
          document.getElementById('profProfileBtn').onclick = () => global.ProfessorModule.openProfileModal();
          document.getElementById('notifBtn').onclick = () => global.ProfessorModule.openNotificationsModal(() => this.render());

          global.ProfessorModule.render(this.activePage, document.getElementById('pageContent'), () => this.render());
          return;
        }

        const mod = global.AdminModule;
        const categories = mod.navCategories();
        const activeCat = categories.find((cat) => cat.id === this.activePage || (cat.children || []).some((ch) => ch.id === this.activePage)) || categories[0];
        if (!this.expandedSidebarCat || !categories.some((c) => c.id === this.expandedSidebarCat)) {
          this.expandedSidebarCat = activeCat.id;
        }
        const activeChild = (activeCat.children || []).find((ch) => ch.id === this.activePage);
        const tabMeta = typeof mod.getTabMeta === 'function' ? mod.getTabMeta(this.activePage, this.activeTab) : null;
        const pageTitle = tabMeta ? `${activeChild ? activeChild.label : activeCat.label} · ${tabMeta}` : (activeChild ? activeChild.label : (this.activePage === 'notifications' ? 'Notifications' : this.activePage === 'profile' ? 'My Profile' : activeCat.label));

        root.innerHTML = `
        <div class="app-shell">
          <div class="sidebar-backdrop" id="sbBackdrop"></div>
          <aside class="app-sidebar" id="appSidebar">
            <div class="brand-box">
              <div class="d-flex align-items-center gap-2.5">
                <div class="brand-icon"><i class="bi bi-stars"></i></div>
                <div><div class="fw-bold small font-display text-white">EduNova AI</div><div class="text-info" style="font-size:11px;">${u.role === 'professor' ? 'FACULTY STUDIO' : 'ADMIN CONTROL'}</div></div>
              </div>
              <button class="btn btn-sm text-white d-lg-none" id="sbClose"><i class="bi bi-x-lg"></i></button>
            </div>
            <div class="inst-strip">
              <div class="text-uppercase opacity-50" style="font-size:10px;">Institution</div>
              <div class="fw-semibold text-white">ABC University · AY 2026–2027</div>
            </div>

            <!-- Strictly 4 Main Sidebar Categories with Consolidated Submenu Pages -->
            <nav class="sidebar-nav" aria-label="Primary 4-Category Navigation">
              ${categories.map((cat) => {
          const hasChildren = !!(cat.children && cat.children.length);
          const isCatActive = cat.id === activeCat.id;
          const isExpanded = hasChildren && this.expandedSidebarCat === cat.id;
          return `
                  <div class="mb-1">
                    <button class="sidebar-btn ${!hasChildren && isCatActive ? 'active' : isCatActive ? 'parent-active' : ''} sb-cat-btn" data-cat="${cat.id}" data-has-children="${hasChildren}">
                      <span class="d-flex align-items-center gap-2 text-truncate"><i class="bi ${cat.icon}"></i><span class="text-truncate">${cat.label}</span></span>
                      <span class="d-flex align-items-center gap-1.5">
                        ${cat.badge ? `<span class="badge bg-warning text-dark rounded-pill">${cat.badge}</span>` : ''}
                        ${hasChildren ? `<i class="bi ${isExpanded ? 'bi-chevron-up' : 'bi-chevron-down'}" style="font-size:11px;"></i>` : ''}
                      </span>
                    </button>
                    ${isExpanded ? `
                      <div class="sidebar-submenu">
                        ${cat.children.map((ch) => `
                          <button class="sidebar-subbtn ${this.activePage === ch.id ? 'active' : ''} sb-sub-btn" data-id="${ch.id}">
                            <span class="text-truncate">${ch.label}</span>
                            ${ch.badge ? `<span class="badge bg-warning text-dark rounded-pill">${ch.badge}</span>` : ''}
                          </button>
                        `).join('')}
                      </div>` : ''}
                  </div>`;
        }).join('')}
            </nav>

            <!-- Bottom Profile & Logout Dock -->
            <div class="sidebar-footer-user">
              <div class="d-flex align-items-center justify-content-between gap-2">
                <div class="d-flex align-items-center gap-2 min-w-0 cursor-pointer" id="sbProfileBtn" title="Profile & Settings">
                  <div class="rounded-circle bg-primary d-flex align-items-center justify-content-center fw-bold text-white shrink-0" style="width:32px;height:32px;font-size:11px;">${u.initials}</div>
                  <div class="lh-sm min-w-0">
                    <div class="fw-semibold text-white text-truncate" style="font-size:12px;">${S.esc(u.name)}</div>
                    <div class="text-info text-truncate" style="font-size:10px;">${S.esc(u.staffOrStudentId)}</div>
                  </div>
                </div>
                <button class="btn btn-sm btn-outline-danger py-1 px-2" id="sbLogoutBtn" title="Logout"><i class="bi bi-box-arrow-right"></i></button>
              </div>
            </div>
          </aside>

          <div class="app-main">
            <header class="app-topbar d-flex justify-content-between align-items-center gap-3">
              <div class="d-flex align-items-center gap-3">
                <button class="btn btn-outline-secondary btn-sm d-lg-none" id="sbOpen"><i class="bi bi-list"></i></button>
                <div>
                  <div class="text-muted" style="font-size:11px;">ABC University › <span class="text-capitalize">${u.role === 'professor' ? 'Faculty' : 'Admin'}</span> › ${S.esc(activeCat.label)}${activeChild ? ` › <span class="fw-semibold">${S.esc(activeChild.label)}</span>` : ''}${tabMeta ? ` › <strong class="text-primary">${S.esc(tabMeta)}</strong>` : ''}</div>
                  <div class="fw-bold small">${S.esc(pageTitle)}</div>
                </div>
              </div>
              <div class="d-flex align-items-center gap-2">
                <button class="btn btn-outline-secondary btn-sm" id="themeBtn" title="Toggle Dark/Light"><i class="bi ${S.state.darkMode ? 'bi-sun text-warning' : 'bi-moon'}"></i></button>
                <button class="btn btn-outline-secondary btn-sm" id="helpBtn" title="Help"><i class="bi bi-question-circle"></i></button>
                <button class="btn btn-outline-secondary btn-sm" id="notifBtn" title="Notifications"><i class="bi bi-bell"></i></button>
                <div class="d-none d-sm-flex align-items-center gap-2 ps-2 border-start cursor-pointer" id="topProfileChip" title="View User Profile">
                  <div class="rounded-circle bg-navy-hero d-flex align-items-center justify-content-center fw-bold" style="width:32px;height:32px;font-size:11px;">${u.initials}</div>
                  <div class="lh-sm"><div class="fw-semibold" style="font-size:12px;">${S.esc(u.name)}</div><div class="text-muted" style="font-size:10px;">${u.staffOrStudentId}</div></div>
                </div>
                <button class="btn btn-outline-danger btn-sm" id="topLogout"><i class="bi bi-box-arrow-right"></i> <span class="d-none d-md-inline">Logout</span></button>
              </div>
            </header>
            <main class="app-content" id="pageContent"></main>
          </div>
        </div>`;

        root.querySelectorAll('.sb-cat-btn').forEach((b) => (b.onclick = () => {
          const catId = b.dataset.cat;
          const hasChildren = b.dataset.hasChildren === 'true';
          if (!hasChildren) {
            this.expandedSidebarCat = catId;
            this.navigate(catId);
          } else {
            this.expandedSidebarCat = this.expandedSidebarCat === catId ? '' : catId;
            if (this.expandedSidebarCat === catId) {
              const cat = categories.find((c) => c.id === catId);
              if (cat && cat.children && cat.children.length && !cat.children.some((ch) => ch.id === this.activePage)) {
                this.navigate(cat.children[0].id);
                return;
              }
            }
            this.render();
          }
        }));
        root.querySelectorAll('.sb-sub-btn').forEach((b) => (b.onclick = () => this.navigate(b.dataset.id)));
        document.getElementById('sbLogoutBtn').onclick = () => this.logout();
        document.getElementById('sbProfileBtn').onclick = () => this.navigate(u.role === 'professor' ? 'profile' : 'security-settings');
        document.getElementById('topLogout').onclick = () => this.logout();
        document.getElementById('themeBtn').onclick = () => this.toggleTheme();
        document.getElementById('helpBtn').onclick = () => S.openModal('EduNova AI Help', `Role: ${u.role.toUpperCase()}`, '<p class="small mb-0">Navigate all portal workflows through the 4 organized sidebar categories and horizontal page tabs. All updates persist in browser localStorage.</p>', '', 'modal-md');
        document.getElementById('notifBtn').onclick = () => this.navigate('notifications');
        document.getElementById('topProfileChip').onclick = () => this.navigate(u.role === 'professor' ? 'profile' : 'security-settings');

        const sb = document.getElementById('appSidebar');
        const bd = document.getElementById('sbBackdrop');
        document.getElementById('sbOpen').onclick = () => { sb.classList.add('open'); bd.classList.add('open'); };
        document.getElementById('sbClose').onclick = () => { sb.classList.remove('open'); bd.classList.remove('open'); };
        bd.onclick = () => { sb.classList.remove('open'); bd.classList.remove('open'); };

        mod.render(this.activePage, document.getElementById('pageContent'), () => this.render(), this.activeTab);
      },
    };

    global.EduApp = App;
    document.addEventListener('DOMContentLoaded', () => App.init());
  })(window);
