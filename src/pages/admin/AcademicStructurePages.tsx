import React, { useState } from 'react';
import { Building2, Calendar, Edit2, Eye, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { AcademicYear, Department, Institution, Programme, Semester } from '../../types';
import { generateId } from '../../utils/helpers';
import { Card, PageHeader, SearchInput, StatusBadge } from '../../components/common/UI';
import { ConfirmModal, Modal } from '../../components/modals/CommonModals';

export const InstitutionManagementPage: React.FC = () => {
  const { state, saveInstitution, deleteInstitution } = useApp();
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewInst, setViewInst] = useState<Institution | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Institution | null>(null);

  const [form, setForm] = useState<Institution>({
    id: '',
    name: '',
    code: '',
    type: 'University',
    address: '',
    email: '',
    phone: '',
    website: '',
    logoText: 'ABC',
    academicMode: 'Semester',
    gradingScale: '10-Point CGPA',
    status: 'Active',
  });

  const openAdd = () => {
    setForm({
      id: generateId('inst'),
      name: '',
      code: '',
      type: 'University',
      address: '',
      email: '',
      phone: '',
      website: '',
      logoText: 'UNI',
      academicMode: 'Semester',
      gradingScale: '10-Point CGPA',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (inst: Institution) => {
    setForm(inst);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    saveInstitution(form);
    addToast('Institution Saved', `${form.name} (${form.code}) updated in local registry.`, 'success');
    setModalOpen(false);
  };

  const filtered = state.institutions.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Institution Management"
        subtitle="Configure university entities, branding, contact profiles, and academic grading frameworks."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
          >
            <Plus className="h-4 w-4" /> Add Institution
          </button>
        }
      />

      <Card className="p-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search institution by name or code..." className="max-w-sm" />
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((inst) => (
          <Card key={inst.id} className="p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-white font-display font-bold text-sm">
                  {inst.logoText}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{inst.name}</h3>
                  <p className="text-xs text-slate-500">
                    Code: <strong className="text-slate-700 dark:text-slate-300">{inst.code}</strong> · {inst.type}
                  </p>
                </div>
              </div>
              <StatusBadge status={inst.status} />
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 text-xs">
              <div>
                <p className="text-slate-400">Academic Mode</p>
                <p className="font-semibold">{inst.academicMode}</p>
              </div>
              <div>
                <p className="text-slate-400">Grading Scale</p>
                <p className="font-semibold">{inst.gradingScale}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-400">Contact</p>
                <p className="font-medium truncate">{inst.email} · {inst.phone}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setViewInst(inst)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Eye className="h-3.5 w-3.5" /> Details
              </button>
              <button
                type="button"
                onClick={() => openEdit(inst)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Edit2 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(inst)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-800 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Institution Configuration" size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Institution Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Institution Code *</label>
            <input
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Institution Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as Institution['type'] })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            >
              <option>University</option>
              <option>Autonomous College</option>
              <option>Engineering Institute</option>
              <option>Management School</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Logo Monogram (3-4 chars)</label>
            <input
              value={form.logoText}
              onChange={(e) => setForm({ ...form, logoText: e.target.value.toUpperCase().slice(0, 4) })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Website</label>
            <input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as 'Active' | 'Inactive' })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-5 py-2 font-semibold text-white hover:bg-navy-900">
              Save Institution
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!viewInst} onClose={() => setViewInst(null)} title={viewInst?.name || ''} subtitle={viewInst?.code}>
        {viewInst && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <Building2 className="h-5 w-5 text-navy-700" />
              <div>
                <p className="font-semibold">{viewInst.type}</p>
                <p className="text-slate-500">{viewInst.address}</p>
              </div>
            </div>
            <p><strong>Email:</strong> {viewInst.email}</p>
            <p><strong>Phone:</strong> {viewInst.phone}</p>
            <p><strong>Website:</strong> {viewInst.website}</p>
            <p><strong>Academic Config:</strong> {viewInst.academicMode} · {viewInst.gradingScale}</p>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!confirmDelete}
        title="Delete Institution"
        message={`Remove ${confirmDelete?.name} from this demonstration workspace?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteInstitution(confirmDelete.id);
            addToast('Institution Removed', confirmDelete.name, 'info');
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
};

export const DepartmentManagementPage: React.FC = () => {
  const { state, saveDepartment, deleteDepartment } = useApp();
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Department | null>(null);
  const [form, setForm] = useState<Department>({
    id: '',
    code: '',
    name: '',
    institutionId: state.institutions[0]?.id || 'inst-1',
    institutionName: state.institutions[0]?.name || 'ABC University',
    hodName: '',
    facultyCount: 10,
    status: 'Active',
  });

  const openAdd = () => {
    setForm({
      id: generateId('dept'),
      code: '',
      name: '',
      institutionId: state.institutions[0]?.id || 'inst-1',
      institutionName: state.institutions[0]?.name || 'ABC University',
      hodName: '',
      facultyCount: 12,
      status: 'Active',
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const inst = state.institutions.find((i) => i.id === form.institutionId);
    saveDepartment({ ...form, institutionName: inst?.name || 'ABC University' });
    addToast('Department Saved', `${form.code} — ${form.name}`, 'success');
    setModalOpen(false);
  };

  const filtered = state.departments.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.code.toLowerCase().includes(search.toLowerCase()) ||
      d.hodName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Department Management"
        subtitle="Manage university departments, Heads of Department (HODs), and faculty strength."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
          >
            <Plus className="h-4 w-4" /> Add Department
          </button>
        }
      />
      <Card className="p-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search department code, name, or HOD..." className="max-w-md" />
      </Card>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Department Name</th>
                <th className="px-5 py-3">Institution</th>
                <th className="px-5 py-3">HOD Name</th>
                <th className="px-5 py-3">Faculty</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((dept) => (
                <tr key={dept.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3 font-mono font-bold text-navy-800 dark:text-blue-300">{dept.code}</td>
                  <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{dept.name}</td>
                  <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{dept.institutionName}</td>
                  <td className="px-5 py-3">{dept.hodName}</td>
                  <td className="px-5 py-3 font-semibold">{dept.facultyCount}</td>
                  <td className="px-5 py-3"><StatusBadge status={dept.status} /></td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setForm(dept);
                        setModalOpen(true);
                      }}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(dept)}
                      className="text-rose-600 hover:underline font-semibold"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Department Details">
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Department Code *</label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as 'Active' | 'Inactive' })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Department Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Institution</label>
            <select
              value={form.institutionId}
              onChange={(e) => setForm({ ...form, institutionId: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            >
              {state.institutions.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">HOD Name *</label>
            <input
              value={form.hodName}
              onChange={(e) => setForm({ ...form, hodName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">
              Save Department
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!confirmDelete}
        title="Delete Department"
        message={`Delete department ${confirmDelete?.name}?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteDepartment(confirmDelete.id);
            addToast('Department Deleted', confirmDelete.name, 'info');
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
};

export const ProgrammeManagementPage: React.FC = () => {
  const { state, saveProgramme, deleteProgramme } = useApp();
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Programme | null>(null);
  const [form, setForm] = useState<Programme>({
    id: '',
    code: '',
    name: '',
    departmentId: state.departments[0]?.id || 'dept-1',
    departmentName: state.departments[0]?.name || 'Computer Science',
    duration: '3 Years',
    type: 'Undergraduate',
    semesters: 6,
    enrolledStudents: 120,
    status: 'Active',
  });

  const openAdd = () => {
    setForm({
      id: generateId('prog'),
      code: '',
      name: '',
      departmentId: state.departments[0]?.id || 'dept-1',
      departmentName: state.departments[0]?.name || 'Computer Science',
      duration: '3 Years',
      type: 'Undergraduate',
      semesters: 6,
      enrolledStudents: 120,
      status: 'Active',
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = state.departments.find((d) => d.id === form.departmentId);
    saveProgramme({ ...form, departmentName: dept?.name || 'Computer Science' });
    addToast('Programme Saved', `${form.code} — ${form.name}`, 'success');
    setModalOpen(false);
  };

  const filtered = state.programmes.filter(
    (p) =>
      p.code.toLowerCase().includes(search.toLowerCase()) ||
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Programme Management"
        subtitle="Configure degree programmes, durations, semester counts, and departmental ownership."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
          >
            <Plus className="h-4 w-4" /> Add Programme
          </button>
        }
      />

      <Card className="p-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search programme code or name..." className="max-w-md" />
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Programme Name</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">Duration</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Semesters</th>
                <th className="px-5 py-3">Students</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((prog) => (
                <tr key={prog.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3 font-mono font-bold text-navy-800 dark:text-blue-300">{prog.code}</td>
                  <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{prog.name}</td>
                  <td className="px-5 py-3">{prog.departmentName}</td>
                  <td className="px-5 py-3">{prog.duration}</td>
                  <td className="px-5 py-3">{prog.type}</td>
                  <td className="px-5 py-3">{prog.semesters}</td>
                  <td className="px-5 py-3 font-semibold">{prog.enrolledStudents}</td>
                  <td className="px-5 py-3"><StatusBadge status={prog.status} /></td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setForm(prog);
                        setModalOpen(true);
                      }}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(prog)}
                      className="text-rose-600 hover:underline font-semibold"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Programme Configuration">
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Programme Code *</label>
              <input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Programme Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as Programme['type'] })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option>Undergraduate</option>
                <option>Postgraduate</option>
                <option>Diploma</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Programme Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1">Department</label>
              <select
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              >
                {state.departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Duration</label>
              <input
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Semesters</label>
              <input
                type="number"
                min={1}
                max={12}
                value={form.semesters}
                onChange={(e) => setForm({ ...form, semesters: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">
              Save Programme
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!confirmDelete}
        title="Delete Programme"
        message={`Delete programme ${confirmDelete?.name}?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteProgramme(confirmDelete.id);
            addToast('Programme Deleted', confirmDelete.name, 'info');
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
};

export const AcademicCalendarPage: React.FC<{ initialTab?: 'years' | 'semesters' }> = ({
  initialTab = 'years',
}) => {
  const { state, saveAcademicYear, saveSemester } = useApp();
  const { addToast } = useToast();
  const [ayModal, setAyModal] = useState(false);
  const [semModal, setSemModal] = useState(false);

  const [ayForm, setAyForm] = useState<AcademicYear>({
    id: generateId('ay'),
    label: '2027–2028',
    startDate: '2027-07-01',
    endDate: '2028-05-31',
    status: 'Upcoming',
  });

  const [semForm, setSemForm] = useState<Semester>({
    id: generateId('sem'),
    number: 5,
    name: 'Semester 5 (Odd)',
    academicYearId: state.academicYears[0]?.id || 'ay-1',
    academicYearLabel: state.academicYears[0]?.label || '2026–2027',
    startDate: '2027-07-15',
    endDate: '2027-11-30',
    status: 'Upcoming',
  });

  const handleSaveAy = (e: React.FormEvent) => {
    e.preventDefault();
    saveAcademicYear(ayForm);
    addToast('Academic Year Saved', ayForm.label, 'success');
    setAyModal(false);
  };

  const handleSaveSem = (e: React.FormEvent) => {
    e.preventDefault();
    const ay = state.academicYears.find((a) => a.id === semForm.academicYearId);
    saveSemester({ ...semForm, academicYearLabel: ay?.label || '2026–2027' });
    addToast('Semester Saved', semForm.name, 'success');
    setSemModal(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={initialTab === 'years' ? 'Academic Year Management' : 'Semester Management'}
        subtitle="Manage university academic cycles, semester calendars, and active enrollment terms."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setAyForm({
                  id: generateId('ay'),
                  label: '',
                  startDate: '2027-07-01',
                  endDate: '2028-05-31',
                  status: 'Upcoming',
                });
                setAyModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              <Calendar className="h-4 w-4" /> Add Academic Year
            </button>
            <button
              type="button"
              onClick={() => {
                setSemForm({
                  id: generateId('sem'),
                  number: state.semesters.length + 1,
                  name: `Semester ${state.semesters.length + 1}`,
                  academicYearId: state.academicYears[0]?.id || 'ay-1',
                  academicYearLabel: state.academicYears[0]?.label || '2026–2027',
                  startDate: '2027-01-05',
                  endDate: '2027-05-15',
                  status: 'Upcoming',
                });
                setSemModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
            >
              <Plus className="h-4 w-4" /> Add Semester
            </button>
          </div>
        }
      />

      {/* Academic Years */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <h3 className="text-sm font-bold">Academic Years</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Academic Year</th>
                <th className="px-5 py-3">Start Date</th>
                <th className="px-5 py-3">End Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.academicYears.map((ay) => (
                <tr key={ay.id}>
                  <td className="px-5 py-3 font-bold text-slate-900 dark:text-white">{ay.label}</td>
                  <td className="px-5 py-3">{ay.startDate}</td>
                  <td className="px-5 py-3">{ay.endDate}</td>
                  <td className="px-5 py-3"><StatusBadge status={ay.status} /></td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setAyForm(ay);
                        setAyModal(true);
                      }}
                      className="text-blue-600 font-semibold hover:underline"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Semesters */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <h3 className="text-sm font-bold">Semester Schedule</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Sem #</th>
                <th className="px-5 py-3">Semester Name</th>
                <th className="px-5 py-3">Academic Year</th>
                <th className="px-5 py-3">Semester Start</th>
                <th className="px-5 py-3">Semester End</th>
                <th className="px-5 py-3">Active Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.semesters.map((sem) => (
                <tr key={sem.id}>
                  <td className="px-5 py-3 font-mono font-bold">S{sem.number}</td>
                  <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{sem.name}</td>
                  <td className="px-5 py-3">{sem.academicYearLabel}</td>
                  <td className="px-5 py-3">{sem.startDate}</td>
                  <td className="px-5 py-3">{sem.endDate}</td>
                  <td className="px-5 py-3"><StatusBadge status={sem.status} /></td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSemForm(sem);
                        setSemModal(true);
                      }}
                      className="text-blue-600 font-semibold hover:underline"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={ayModal} onClose={() => setAyModal(false)} title="Academic Year Configuration" size="sm">
        <form onSubmit={handleSaveAy} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Academic Year Label *</label>
            <input
              value={ayForm.label}
              onChange={(e) => setAyForm({ ...ayForm, label: e.target.value })}
              placeholder="e.g., 2027–2028"
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Start Date</label>
              <input
                type="date"
                value={ayForm.startDate}
                onChange={(e) => setAyForm({ ...ayForm, startDate: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">End Date</label>
              <input
                type="date"
                value={ayForm.endDate}
                onChange={(e) => setAyForm({ ...ayForm, endDate: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Status</label>
            <select
              value={ayForm.status}
              onChange={(e) => setAyForm({ ...ayForm, status: e.target.value as AcademicYear['status'] })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            >
              <option>Active</option>
              <option>Upcoming</option>
              <option>Archived</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAyModal(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">
              Save
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={semModal} onClose={() => setSemModal(false)} title="Semester Configuration" size="sm">
        <form onSubmit={handleSaveSem} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Semester Number</label>
              <input
                type="number"
                min={1}
                max={12}
                value={semForm.number}
                onChange={(e) => setSemForm({ ...semForm, number: Number(e.target.value) })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Academic Year</label>
              <select
                value={semForm.academicYearId}
                onChange={(e) => setSemForm({ ...semForm, academicYearId: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              >
                {state.academicYears.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Semester Name *</label>
            <input
              value={semForm.name}
              onChange={(e) => setSemForm({ ...semForm, name: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Semester Start</label>
              <input
                type="date"
                value={semForm.startDate}
                onChange={(e) => setSemForm({ ...semForm, startDate: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Semester End</label>
              <input
                type="date"
                value={semForm.endDate}
                onChange={(e) => setSemForm({ ...semForm, endDate: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Status</label>
            <select
              value={semForm.status}
              onChange={(e) => setSemForm({ ...semForm, status: e.target.value as Semester['status'] })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            >
              <option>Active</option>
              <option>Upcoming</option>
              <option>Completed</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSemModal(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
