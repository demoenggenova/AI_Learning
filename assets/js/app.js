(function (global) {
  const S = global.EduStore;

  const App = {
    activePage: 'dashboard',
    activeTab: null,

    init() {
      this.render();
    },

    loginAs(role, matchedStudent = null) {
      if (role === 'student' && matchedStudent) {
        const parts = String(matchedStudent.name || 'S').trim().split(/\s+/);
        const initials = parts.length >= 2 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : parts[0].slice(0, 2).toUpperCase();
        S.state.currentUser = {
          id: matchedStudent.id,
          role: 'student',
          name: matchedStudent.name,
          email: matchedStudent.email || `${matchedStudent.studentId}@kvimis.edu`,
          staffOrStudentId: matchedStudent.studentId,
          title: `MBA Scholar · Batch ${matchedStudent.batch || '2025'}`,
          department: matchedStudent.departmentName || 'Management Studies',
          programme: matchedStudent.programmeCode || 'MBA',
          semester: matchedStudent.semester || 2,
          initials,
        };
      } else {
        S.state.currentUser = S.DEMO_USERS[role];
      }
      S.save();
      this.activePage = 'dashboard';
      this.activeTab = null;
      S.toast(`Signed in as ${S.state.currentUser.name}`, `${role === 'professor' ? 'Faculty' : role.toUpperCase()} portal session initialized.`);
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
      showAdminLogin: false, // Hidden for now; toggle true later to re-enable Admin login UI
      showInstantDemoAccess: false, // Hidden for now; toggle true later to re-enable bottom quick-access cards

      renderLogin(root) {
        const role = !this.showAdminLogin && this.loginRole === 'admin' ? 'student' : (this.loginRole || 'student');
        const step = this.loginStep || 1;

        const defaultId =
          role === 'admin' ? 'admin@demo.edu' : role === 'professor' ? 'professor@demo.edu' : 'student@demo.edu';
        const defaultPass =
          role === 'admin' ? 'Admin@123' : role === 'professor' ? 'Professor@123' : 'Student@123';

        root.innerHTML = `
        <div class="login-split-shell">
          <!-- Left Charcoal & Crimson Brand Panel (Zero Watermark) -->
          <section class="login-left-pane">
            <div class="login-left-block">
              <div class="d-flex align-items-center gap-3 mb-2">
                <img src="assets/img/enova-mark.png" alt="ENOVA Logo" class="login-brand-mark">
                <div class="lh-sm">
                  <div class="fw-bold font-display text-white" style="font-size:clamp(1.25rem, 2.4vh, 1.6rem);letter-spacing:-0.02em;">EduNova AI</div>
                  <div class="text-white-50" style="font-size:clamp(0.72rem, 1.3vh, 0.82rem);">Intelligent Learning &amp; Academic Content Creation</div>
                </div>
              </div>
              <p class="mb-0" style="color:#d1d5db;font-size:clamp(0.82rem, 1.48vh, 0.94rem);line-height:1.4;">
                One intelligent platform for academic excellence, teaching and institutional management.
              </p>
            </div>

            <div class="login-hero-wrap">
              <div class="login-hero-art-box">
                <img src="assets/img/edunova-cap-hero.png" alt="EduNova AI Intelligent Learning Platform" class="login-hero-art-img">
              </div>
            </div>

            <div class="login-feature-grid">
              <div class="login-feature-item">
                <span class="login-feature-icon"><i class="bi bi-cpu"></i></span>
                <span>AI-Powered Learning</span>
              </div>
              <div class="login-feature-item">
                <span class="login-feature-icon"><i class="bi bi-file-earmark-richtext"></i></span>
                <span>Digital Content &amp; Resources</span>
              </div>
              <div class="login-feature-item">
                <span class="login-feature-icon"><i class="bi bi-clipboard2-check"></i></span>
                <span>Assessments &amp; Evaluation</span>
              </div>
              <div class="login-feature-item">
                <span class="login-feature-icon"><i class="bi bi-bar-chart-line"></i></span>
                <span>Learning Analytics &amp; Insights</span>
              </div>
              <div class="login-feature-item centered-span">
                <span class="login-feature-icon"><i class="bi bi-mortarboard"></i></span>
                <span>Academic Management</span>
              </div>
            </div>
          </section>

          <!-- Right Sign-In Panel (KV Institute + Auth Card, Zero Watermark) -->
          <section class="login-right-pane">
            <!-- Subtle Geometric Background Accent (No Sparkle Watermark) -->
            <svg class="login-right-pattern" viewBox="0 0 700 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <g fill="none" stroke="#d1d5db" stroke-width="1">
                <circle cx="0" cy="210" r="145" stroke-opacity="0.55"/>
                <circle cx="0" cy="210" r="220" stroke-opacity="0.35"/>
                <circle cx="700" cy="175" r="130" stroke-opacity="0.5"/>
                <circle cx="700" cy="175" r="215" stroke-opacity="0.32"/>
                <line x1="0" y1="210" x2="170" y2="115" stroke="#c8102e" stroke-opacity="0.18"/>
                <line x1="0" y1="210" x2="180" y2="275" stroke="#c8102e" stroke-opacity="0.16"/>
                <line x1="700" y1="175" x2="525" y2="90" stroke-opacity="0.4"/>
              </g>
              <g fill="#c8102e" fill-opacity="0.22">
                <circle cx="76" cy="167" r="3"/><circle cx="110" cy="252" r="2.5"/>
              </g>
            </svg>

            <div class="login-right-center">
              <!-- Institution Crest & Heading -->
              <div class="login-inst-header">
                <div class="d-flex align-items-center justify-content-center gap-2.5 mb-1">
                  <img src="assets/img/kvim-logo.png" alt="KVIM Business School Logo" class="login-kvim-logo">
                  <div class="text-start">
                    <div class="login-inst-title font-display">KV Institute of Management<br>and Information Studies</div>
                  </div>
                </div>
                <div class="text-muted fw-medium" style="font-size:clamp(0.72rem, 1.3vh, 0.82rem);">An Autonomous Institution, Coimbatore</div>
              </div>

              <!-- Centered White Auth Card -->
              <div class="login-auth-card">
                <div class="text-center mb-2">
                  <h4 class="fw-bold font-display mb-0" style="color:#111827;font-size:clamp(1.12rem, 2.1vh, 1.35rem);">Welcome Back!</h4>
                  <p class="text-muted mb-0" style="font-size:0.82rem;">Sign in to access your academic workspace.</p>
                </div>

                <!-- Role Selector Tabs (Admin temporarily hidden via showAdminLogin) -->
                <div class="login-role-pills mb-2">
                  <button type="button" class="login-role-pill ${role === 'student' ? 'active' : ''} login-role-tab" data-role="student">
                    <span>Student</span>
                  </button>
                  <button type="button" class="login-role-pill ${role === 'professor' ? 'active' : ''} login-role-tab" data-role="professor">
                    <span>Faculty</span>
                  </button>
                  ${this.showAdminLogin ? `
                    <button type="button" class="login-role-pill ${role === 'admin' ? 'active' : ''} login-role-tab" data-role="admin">
                      <span>Admin</span>
                    </button>` : ''}
                </div>

                ${role === 'student' ? `
                  <!-- STUDENT LOGIN (Preserved Clean Flow) -->
                  <form id="loginForm" class="vstack gap-2">
                    <div>
                      <label class="form-label small fw-semibold mb-1 text-dark">Student Email / Register Number</label>
                      <div class="input-group">
                        <span class="input-group-text bg-white border-end-0 text-muted"><i class="bi bi-envelope"></i></span>
                        <input type="text" class="form-control border-start-0 ps-1" id="loginUser" value="${defaultId}" required>
                      </div>
                    </div>
                    <div>
                      <label class="form-label small fw-semibold mb-1 text-dark">Password</label>
                      <div class="input-group">
                        <span class="input-group-text bg-white border-end-0 text-muted"><i class="bi bi-lock"></i></span>
                        <input type="password" class="form-control border-start-0 border-end-0 ps-1" id="loginPass" value="${defaultPass}" required>
                        <button class="btn bg-white border border-start-0 text-muted" type="button" id="togglePass" aria-label="Toggle Password Visibility"><i class="bi bi-eye-slash"></i></button>
                      </div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center small my-1">
                      <label class="form-check-label text-dark"><input type="checkbox" class="form-check-input me-1" checked>Remember Me</label>
                      <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none fw-medium" id="forgotBtn">Forgot Password?</button>
                    </div>
                    <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                    <button type="submit" class="btn login-submit-btn w-100 d-flex align-items-center justify-content-center gap-2">
                      <span>Sign In as Student</span>
                      <i class="bi bi-arrow-right"></i>
                    </button>
                  </form>
                ` : role === 'professor' ? (step === 1 ? `
                  <!-- FACULTY LOGIN STEP 1 -->
                  <div class="d-flex justify-content-between align-items-center small mb-2 px-3 py-1 rounded-3 bg-primary-subtle text-primary fw-semibold">
                    <span><i class="bi bi-mortarboard me-1"></i>Faculty Authentication · Step 1 of 2</span>
                    <span>KV Institute</span>
                  </div>
                  <form id="facultyStep1Form" class="vstack gap-2">
                    <div>
                      <label class="form-label small fw-semibold mb-1 text-dark">Faculty Email / Staff ID</label>
                      <div class="input-group">
                        <span class="input-group-text bg-white border-end-0 text-muted"><i class="bi bi-person-badge"></i></span>
                        <input type="text" class="form-control border-start-0 ps-1" id="loginUser" value="${defaultId}" required>
                      </div>
                    </div>
                    <div>
                      <label class="form-label small fw-semibold mb-1 text-dark">Password</label>
                      <div class="input-group">
                        <span class="input-group-text bg-white border-end-0 text-muted"><i class="bi bi-lock"></i></span>
                        <input type="password" class="form-control border-start-0 border-end-0 ps-1" id="loginPass" value="${defaultPass}" required>
                        <button class="btn bg-white border border-start-0 text-muted" type="button" id="togglePass" aria-label="Toggle Password Visibility"><i class="bi bi-eye-slash"></i></button>
                      </div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center small my-1">
                      <label class="form-check-label text-dark"><input type="checkbox" class="form-check-input me-1" checked>Remember Me</label>
                      <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none fw-medium" id="forgotBtn">Forgot Password?</button>
                    </div>
                    <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                    <button type="submit" class="btn login-submit-btn w-100 d-flex align-items-center justify-content-center gap-2">
                      <span>Continue to MFA Verification</span>
                      <i class="bi bi-arrow-right"></i>
                    </button>
                    <button type="button" class="btn btn-outline-primary btn-sm py-1 rounded-3" id="facSsoBtn"><i class="bi bi-building-check me-1"></i>Sign in via Campus SSO (Demo)</button>
                  </form>
                ` : `
                  <!-- FACULTY LOGIN STEP 2 -->
                  <div class="d-flex justify-content-between align-items-center small mb-2.5 px-3 py-2 rounded-3 bg-primary-subtle text-primary fw-semibold">
                    <span><i class="bi bi-shield-check me-1"></i>Faculty Verification · Step 2 of 2</span>
                    <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" id="stepBackBtn">← Change Account</button>
                  </div>
                  <div class="border rounded-3 p-2.5 bg-light mb-2.5 small">
                    <div class="d-flex justify-content-between align-items-center">
                      <div>
                        <div class="fw-bold">Mrs. GOKILAPRIYA K <span class="badge bg-primary-subtle text-primary ms-1">FAC-1042</span></div>
                        <div class="text-muted">MBA · Management Studies · 5 Allocated Subjects</div>
                      </div>
                      <i class="bi bi-check-circle-fill text-success fs-5"></i>
                    </div>
                  </div>
                  <form id="facultyStep2Form" class="vstack gap-2.5">
                    <div>
                      <label class="form-label small fw-semibold mb-1">Faculty Verification Code (Demo OTP: <code>482910</code>)</label>
                      <div class="input-group"><span class="input-group-text"><i class="bi bi-key"></i></span><input type="text" class="form-control font-monospace" id="facOtp" value="482910" required></div>
                    </div>
                    <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                    <button type="submit" class="btn login-submit-btn w-100">Verify &amp; Enter Faculty Portal <i class="bi bi-arrow-right ms-1"></i></button>
                  </form>
                `) : (step === 1 ? `
                  <!-- ADMIN LOGIN STEP 1 (Re-enable via showAdminLogin: true) -->
                  <form id="adminStep1Form" class="vstack gap-2.5">
                    <div><label class="form-label small fw-semibold">Administrator Email</label><input type="text" class="form-control" id="loginUser" value="${defaultId}" required></div>
                    <div><label class="form-label small fw-semibold">Password</label><input type="password" class="form-control" id="loginPass" value="${defaultPass}" required></div>
                    <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                    <button type="submit" class="btn login-submit-btn w-100">Verify Admin Credentials</button>
                  </form>` : `
                  <form id="adminStep2Form" class="vstack gap-2.5">
                    <div><label class="form-label small fw-semibold">Authenticator 2FA Code (<code>640128</code>)</label><input type="text" class="form-control font-monospace" id="admin2fa" value="640128" required></div>
                    <div class="alert alert-danger py-2 small d-none mb-0" id="loginErr"></div>
                    <button type="submit" class="btn login-submit-btn w-100">Authorize &amp; Enter Admin Control Center</button>
                  </form>`)}

                <div class="login-divider">Or sign in with</div>
                <div class="row g-2">
                  <div class="col-6"><button type="button" class="btn btn-outline-secondary btn-sm w-100 py-2 rounded-3 bio-btn" data-mode="fingerprint"><i class="bi bi-fingerprint me-1"></i>Fingerprint</button></div>
                  <div class="col-6"><button type="button" class="btn btn-outline-secondary btn-sm w-100 py-2 rounded-3 bio-btn" data-mode="face"><i class="bi bi-person-bounding-box me-1"></i>Face Recognition</button></div>
                </div>
              </div>
            </div>

            ${this.showInstantDemoAccess ? `
              <!-- Instant Role-Based Demo Access Cards (Hidden via showInstantDemoAccess: false) -->
              <div class="row g-3 mt-3"></div>` : ''}
          </section>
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
            const isHidden = inp.type === 'password';
            inp.type = isHidden ? 'text' : 'password';
            const icon = togglePass.querySelector('i');
            if (icon) icon.className = isHidden ? 'bi bi-eye' : 'bi bi-eye-slash';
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
            const matchedStu = (S.state.students || []).find(
              (st) => st.studentId.toLowerCase() === u || (st.email && st.email.toLowerCase() === u)
            );
            if ((u === 'student@demo.edu' || matchedStu) && p === 'Student@123') {
              this.loginAs('student', matchedStu || null);
            } else {
              const err = document.getElementById('loginErr');
              err.textContent = 'Invalid Student credentials. Use student@demo.edu (or Register No e.g. 711925631053) / Student@123.';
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
            S.toast('KV Institute SSO Verified (Demo)', 'Complete Step 2 to enter Faculty Portal.', 'info');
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
            ${this.showAdminLogin ? `<option value="admin" ${role === 'admin' ? 'selected' : ''}>Administrator (admin@demo.edu)</option>` : ''}
            <option value="professor" ${role === 'professor' ? 'selected' : ''}>Faculty — Mrs. GOKILAPRIYA K</option>
            <option value="student" ${role === 'student' ? 'selected' : ''}>Student — PACKIYARAJ S (711925631053)</option>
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
                    <span class="enova-logo-wrap"><img src="assets/img/kvim-logo.png" alt="KVIM" class="enova-logo-img-sm"></span>
                    <div class="lh-sm">
                      <div class="fw-bold font-display" style="font-size:0.95rem;color:var(--accent-blue);">
                        KV Institute of Management and Information Studies
                      </div>
                      <div class="text-muted" style="font-size:11px;">MBA Batch 2025 · AY 2026–2027</div>
                    </div>
                  </div>
                </div>

                <div class="d-flex align-items-center gap-2">
                  <button class="btn btn-header-red" id="themeBtn" title="Toggle Dark / Light Mode"><i class="bi ${S.state.darkMode ? 'bi-sun-fill text-warning' : 'bi-moon-fill'}"></i></button>
                  <button class="btn btn-header-red" id="helpBtn" title="Help"><i class="bi bi-question-circle-fill"></i></button>
                  <button class="btn btn-header-red position-relative" id="notifBtn" title="Notifications">
                    <i class="bi bi-bell-fill"></i>
                    ${unread ? `<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark text-white border border-white" style="font-size:9px;">${unread}</span>` : ''}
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
                <span><strong>EduNova AI</strong> · KV Institute of Management and Information Studies · MBA Batch 2025</span>
              </div>
            </footer>
            <div style="height: 36px;"></div>
          </div>`;

          document.getElementById('studBrandHome').onclick = () => this.navigate('dashboard');
          document.getElementById('topLogout').onclick = () => this.logout();
          document.getElementById('themeBtn').onclick = () => this.toggleTheme();
          document.getElementById('helpBtn').onclick = () => S.openModal('Student Portal Help', 'EduNova AI Learning Workspace', '<p class="small mb-2"><strong>Single-Dashboard Navigation:</strong> Access your courses, AI recommendations, upcoming assessments, and pending assignments directly from the Dashboard.</p><p class="small mb-0">Click <strong>Continue Learning</strong> on any course to open the 5-tab Course Learning Workspace, or ask the bottom-right <strong>Support AI</strong> anytime.</p>', '', 'modal-md');
          document.getElementById('studProfileBtn').onclick = () => global.StudentModule.openProfileModal();
          const openStudentNotifsModal = () => {
            const list = S.state.notifications.filter((n) => n.role === 'student' || n.role === 'all');
            S.openModal(
              'Notifications',
              'Academic & Course Alerts',
              `<div class="d-flex justify-content-end mb-2"><button type="button" class="btn btn-primary btn-sm" id="modalMarkAllNotif">Mark All Read</button></div>
              <div class="vstack gap-2 small">
                ${list.map((n) => `
                  <div class="notif-card-clean ${!n.read ? 'notif-unread' : ''} p-2.5">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <span class="d-inline-flex align-items-center gap-1.5">${!n.read ? '<span class="unread-dot"></span>' : ''}<span class="badge bg-light text-dark border" style="font-size:10.5px;">${S.esc(n.category || 'Academic')}</span></span>
                      <div class="d-flex align-items-center gap-2">
                        <small class="text-muted">${S.esc(n.time)}</small>
                        ${!n.read ? `<button type="button" class="btn btn-outline-primary btn-sm py-0 px-1.5 modal-mark-one-notif" data-id="${n.id}" style="font-size:10.5px;">Mark Read</button>` : ''}
                      </div>
                    </div>
                    <div class="fw-semibold">${S.esc(n.title)}</div>
                    <div class="text-muted mt-0.5">${S.esc(n.message)}</div>
                  </div>
                `).join('') || '<p class="text-muted mb-0">No notifications available.</p>'}
              </div>`,
              '',
              'modal-md'
            );
            const allBtn = document.getElementById('modalMarkAllNotif');
            if (allBtn) {
              allBtn.onclick = () => {
                S.state.notifications.forEach((n) => { if (n.role === 'student' || n.role === 'all') n.read = true; });
                S.save();
                S.toast('All Notifications Marked Read', '', 'info');
                this.render();
                openStudentNotifsModal();
              };
            }
            document.querySelectorAll('.modal-mark-one-notif').forEach((b) => {
              b.onclick = () => {
                const nt = S.state.notifications.find((x) => x.id === b.dataset.id);
                if (nt) nt.read = true;
                S.save();
                this.render();
                openStudentNotifsModal();
              };
            });
          };
          document.getElementById('notifBtn').onclick = openStudentNotifsModal;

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
                      <span class="enova-logo-wrap"><img src="assets/img/kvim-logo.png" alt="KVIM" class="enova-logo-img-sm"></span>
                      <div class="lh-sm">
                        <div class="fw-bold font-display" style="font-size:0.95rem;color:var(--accent-blue);">
                          KV Institute of Management and Information Studies
                        </div>
                        <div class="text-muted" style="font-size:11px;">Faculty Workspace · ${S.esc(S.state.activeAcademicYear || 'AY 2026–2027')}</div>
                      </div>
                    </div>
                  </div>

                  <div class="d-flex align-items-center gap-2">
                    <button class="btn btn-header-red" id="themeBtn" title="Toggle Dark / Light Mode"><i class="bi ${S.state.darkMode ? 'bi-sun-fill text-warning' : 'bi-moon-fill'}"></i></button>
                    <button class="btn btn-header-red" id="helpBtn" title="Help"><i class="bi bi-question-circle-fill"></i></button>
                    <button class="btn btn-header-red position-relative" id="notifBtn" title="Notifications">
                      <i class="bi bi-bell-fill"></i>
                      ${unreadProf ? `<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark text-white border border-white" style="font-size:9px;">${unreadProf}</span>` : ''}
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
                  <span><strong>EduNova AI</strong> · KV Institute of Management and Information Studies · Faculty Workspace</span>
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
