import React, { useMemo, useState } from 'react';
import {
  Eye,
  FileUp,
  Plus,
  UserPlus,
  Users,
  Link2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { Professor, Student, Subject } from '../../types';
import { generateId } from '../../utils/helpers';
import { Card, PageHeader, PaginationBar, SearchInput, StatusBadge } from '../../components/common/UI';
import { ConfirmModal, Modal } from '../../components/modals/CommonModals';

export const SubjectManagementPage: React.FC = () => {
  const { state, saveSubject, deleteSubject } = useApp();
  const { addToast } = useToast();

  const [codeSearch, setCodeSearch] = useState('');
  const [nameSearch, setNameSearch] = useState('');
  const [progFilter, setProgFilter] = useState('All');
  const [semFilter, setSemFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [viewSub, setViewSub] = useState<Subject | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Subject | null>(null);

  const [form, setForm] = useState<Subject>({
    id: '',
    code: '',
    name: '',
    shortName: '',
    departmentId: 'dept-1',
    departmentName: 'Computer Science',
    programmeId: 'prog-1',
    programmeCode: 'BCA',
    academicYear: '2026–2027',
    semester: 2,
    credits: 4,
    subjectType: 'Core',
    syllabus: '',
    learningOutcomes: [''],
    allocatedProfessorIds: [],
    status: 'Active',
  });
  const [outcomesText, setOutcomesText] = useState('');
  const [syllabusFileName, setSyllabusFileName] = useState('');

  const filtered = useMemo(() => {
    return state.subjects.filter((s) => {
      if (codeSearch && !s.code.toLowerCase().includes(codeSearch.toLowerCase())) return false;
      if (nameSearch && !s.name.toLowerCase().includes(nameSearch.toLowerCase())) return false;
      if (progFilter !== 'All' && s.programmeCode !== progFilter) return false;
      if (semFilter !== 'All' && String(s.semester) !== semFilter) return false;
      if (deptFilter !== 'All' && s.departmentName !== deptFilter) return false;
      return true;
    });
  }, [state.subjects, codeSearch, nameSearch, progFilter, semFilter, deptFilter]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openAdd = () => {
    setForm({
      id: generateId('sub'),
      code: '',
      name: '',
      shortName: '',
      departmentId: state.departments[0]?.id || 'dept-1',
      departmentName: state.departments[0]?.name || 'Computer Science',
      programmeId: state.programmes[0]?.id || 'prog-1',
      programmeCode: state.programmes[0]?.code || 'BCA',
      academicYear: '2026–2027',
      semester: 2,
      credits: 4,
      subjectType: 'Core',
      syllabus: '',
      learningOutcomes: [],
      allocatedProfessorIds: ['prof-1'],
      status: 'Active',
    });
    setOutcomesText('Understand foundational concepts.\nApply theory to real-world academic problems.');
    setSyllabusFileName('');
    setModalOpen(true);
  };

  const openEdit = (sub: Subject) => {
    setForm(sub);
    setOutcomesText(sub.learningOutcomes.join('\n'));
    setSyllabusFileName('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = state.departments.find((d) => d.id === form.departmentId);
    const prog = state.programmes.find((p) => p.id === form.programmeId);
    saveSubject({
      ...form,
      departmentName: dept?.name || form.departmentName,
      programmeCode: prog?.code || form.programmeCode,
      learningOutcomes: outcomesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
    });
    addToast('Subject Saved', `${form.code} — ${form.name} synced across Professor & Student catalogs.`, 'success');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Subject Management"
        subtitle="Master curriculum registry with syllabus upload, learning outcomes, and multi-programme filters."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
          >
            <Plus className="h-4 w-4" /> Add Subject
          </button>
        }
      />

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <SearchInput value={codeSearch} onChange={(v) => { setCodeSearch(v); setPage(1); }} placeholder="Search Subject Code..." />
          <SearchInput value={nameSearch} onChange={(v) => { setNameSearch(v); setPage(1); }} placeholder="Search Subject Name..." />
          <select
            value={progFilter}
            onChange={(e) => { setProgFilter(e.target.value); setPage(1); }}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
          >
            <option value="All">All Programmes</option>
            {state.programmes.map((p) => (
              <option key={p.id} value={p.code}>{p.code}</option>
            ))}
          </select>
          <select
            value={semFilter}
            onChange={(e) => { setSemFilter(e.target.value); setPage(1); }}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
          >
            <option value="All">All Semesters</option>
            {[1, 2, 3, 4, 5, 6].map((s) => (
              <option key={s} value={String(s)}>Semester {s}</option>
            ))}
          </select>
          <select
            value={deptFilter}
            onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
          >
            <option value="All">All Departments</option>
            {state.departments.map((d) => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Subject Name</th>
                <th className="px-4 py-3">Programme</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Sem / Credits</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Faculty</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginated.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono font-bold text-navy-800 dark:text-blue-300">{sub.code}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">{sub.name}</p>
                    <p className="text-[11px] text-slate-400">{sub.shortName}</p>
                  </td>
                  <td className="px-4 py-3 font-medium">{sub.programmeCode}</td>
                  <td className="px-4 py-3">{sub.departmentName}</td>
                  <td className="px-4 py-3">Sem {sub.semester} · {sub.credits} Cr</td>
                  <td className="px-4 py-3">{sub.subjectType}</td>
                  <td className="px-4 py-3">
                    {sub.allocatedProfessorIds.length > 0 ? (
                      <span className="text-slate-700 dark:text-slate-300">
                        {state.professors
                          .filter((p) => sub.allocatedProfessorIds.includes(p.id))
                          .map((p) => p.name)
                          .join(', ')}
                      </span>
                    ) : (
                      <span className="text-amber-600">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={sub.status} /></td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    <button type="button" onClick={() => setViewSub(sub)} className="text-slate-600 dark:text-slate-300 hover:underline font-semibold">
                      View
                    </button>
                    <button type="button" onClick={() => openEdit(sub)} className="text-blue-600 hover:underline font-semibold">
                      Edit
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(sub)} className="text-rose-600 hover:underline font-semibold">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
      </Card>

      {/* Add/Edit Subject Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Subject & Syllabus Configuration" size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div>
            <label className="block font-semibold mb-1">Subject Code *</label>
            <input
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="e.g., BCA405"
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Short Name</label>
            <input
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              placeholder="e.g., Cloud Comp."
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Subject Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Department</label>
            <select
              value={form.departmentId}
              onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            >
              {state.departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Programme</label>
            <select
              value={form.programmeId}
              onChange={(e) => setForm({ ...form, programmeId: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            >
              {state.programmes.map((p) => (
                <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:col-span-2">
            <div>
              <label className="block font-semibold mb-1">Semester</label>
              <input
                type="number"
                min={1}
                max={8}
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Credits</label>
              <input
                type="number"
                min={1}
                max={6}
                value={form.credits}
                onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Subject Type</label>
              <select
                value={form.subjectType}
                onChange={(e) => setForm({ ...form, subjectType: e.target.value as Subject['subjectType'] })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Core</option>
                <option>Elective</option>
                <option>Lab</option>
                <option>Management Core</option>
              </select>
            </div>
          </div>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold">Syllabus & Upload Simulation</label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-blue-600 font-semibold hover:underline">
                <FileUp className="h-3.5 w-3.5" />
                <span>Upload Syllabus PDF (Demo)</span>
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.txt,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSyllabusFileName(file.name);
                      setForm((f) => ({
                        ...f,
                        syllabus: f.syllabus || `Imported syllabus outline from ${file.name}: Unit 1 Foundations, Unit 2 Core Structures, Unit 3 Applied Labs.`,
                      }));
                      addToast('Syllabus Parsed (Demo)', `${file.name} loaded into syllabus field.`, 'info');
                    }
                  }}
                />
              </label>
            </div>
            {syllabusFileName && <p className="mb-1 text-[11px] text-emerald-600">Selected file: {syllabusFileName}</p>}
            <textarea
              rows={3}
              value={form.syllabus}
              onChange={(e) => setForm({ ...form, syllabus: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              placeholder="Paste unit-wise syllabus outline..."
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Learning Outcomes (one per line)</label>
            <textarea
              rows={3}
              value={outcomesText}
              onChange={(e) => setOutcomesText(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-5 py-2 font-semibold text-white">
              Save Subject
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!viewSub} onClose={() => setViewSub(null)} title={`${viewSub?.code} — ${viewSub?.name}`} subtitle={`${viewSub?.programmeCode} · Semester ${viewSub?.semester}`}>
        {viewSub && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <div><span className="text-slate-400">Department</span><p className="font-semibold">{viewSub.departmentName}</p></div>
              <div><span className="text-slate-400">Credits</span><p className="font-semibold">{viewSub.credits} Credits</p></div>
              <div><span className="text-slate-400">Type</span><p className="font-semibold">{viewSub.subjectType}</p></div>
            </div>
            <div>
              <p className="font-bold mb-1">Syllabus Overview</p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{viewSub.syllabus}</p>
            </div>
            <div>
              <p className="font-bold mb-1">Course Learning Outcomes</p>
              <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
                {viewSub.learningOutcomes.map((lo, idx) => (
                  <li key={idx}>{lo}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!confirmDelete}
        title="Delete Subject"
        message={`Delete ${confirmDelete?.code} — ${confirmDelete?.name}?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteSubject(confirmDelete.id);
            addToast('Subject Removed', confirmDelete.code, 'info');
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
};

export const ProfessorManagementPage: React.FC = () => {
  const { state, saveProfessor, deleteProfessor, allocateProfessorToSubject } = useApp();
  const { addToast } = useToast();
  const [tab, setTab] = useState<'directory' | 'allocation'>('directory');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewProf, setViewProf] = useState<Professor | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Professor | null>(null);

  const [selectedSubjectId, setSelectedSubjectId] = useState(state.subjects[1]?.id || state.subjects[0]?.id || '');
  const currentSubject = state.subjects.find((s) => s.id === selectedSubjectId);
  const [selectedProfIds, setSelectedProfIds] = useState<string[]>(currentSubject?.allocatedProfessorIds || []);

  const [form, setForm] = useState<Professor>({
    id: '',
    staffId: '',
    name: '',
    email: '',
    designation: 'Assistant Professor',
    departmentId: 'dept-1',
    departmentName: 'Computer Science',
    specialization: '',
    allocatedSubjectIds: [],
    allocatedProgrammes: ['BCA'],
    allocatedSemesters: [2],
    status: 'Active',
  });

  const handleSelectSubjectForAllocation = (subId: string) => {
    setSelectedSubjectId(subId);
    const s = state.subjects.find((item) => item.id === subId);
    setSelectedProfIds(s?.allocatedProfessorIds || []);
  };

  const toggleProfAlloc = (profId: string) => {
    setSelectedProfIds((prev) =>
      prev.includes(profId) ? prev.filter((id) => id !== profId) : [...prev, profId]
    );
  };

  const saveAllocation = () => {
    if (!selectedSubjectId) return;
    allocateProfessorToSubject(selectedSubjectId, selectedProfIds);
    addToast(
      'Faculty Allocation Updated',
      `${selectedProfIds.length} professor(s) assigned to ${currentSubject?.code}. Professor "My Subjects" updated automatically.`,
      'success'
    );
  };

  const openAdd = () => {
    setForm({
      id: generateId('prof'),
      staffId: `FAC-${Math.floor(1200 + Math.random() * 800)}`,
      name: '',
      email: '',
      designation: 'Associate Professor',
      departmentId: state.departments[0]?.id || 'dept-1',
      departmentName: state.departments[0]?.name || 'Computer Science',
      specialization: '',
      allocatedSubjectIds: [],
      allocatedProgrammes: ['BCA'],
      allocatedSemesters: [2],
      status: 'Active',
    });
    setModalOpen(true);
  };

  const handleSaveProf = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = state.departments.find((d) => d.id === form.departmentId);
    saveProfessor({ ...form, departmentName: dept?.name || form.departmentName });
    addToast('Professor Saved', `${form.name} (${form.staffId})`, 'success');
    setModalOpen(false);
  };

  const filtered = state.professors.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.staffId.toLowerCase().includes(search.toLowerCase()) ||
      p.departmentName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Professor & Faculty Allocation"
        subtitle="Manage faculty profiles and assign multiple professors to university subjects across programmes."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('directory')}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold border ${
                tab === 'directory' ? 'bg-navy-800 text-white border-navy-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              Faculty Directory
            </button>
            <button
              type="button"
              onClick={() => setTab('allocation')}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold border inline-flex items-center gap-1.5 ${
                tab === 'allocation' ? 'bg-navy-800 text-white border-navy-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" /> Subject Allocation
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" /> Add Professor
            </button>
          </div>
        }
      />

      {tab === 'directory' ? (
        <>
          <Card className="p-4">
            <SearchInput value={search} onChange={setSearch} placeholder="Search professor name, Staff ID, or department..." className="max-w-md" />
          </Card>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Staff ID</th>
                    <th className="px-4 py-3">Professor</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Allocated Subjects</th>
                    <th className="px-4 py-3">Programmes</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map((prof) => (
                    <tr key={prof.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-mono font-bold text-navy-800 dark:text-blue-300">{prof.staffId}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{prof.name}</p>
                        <p className="text-[11px] text-slate-500">{prof.designation}</p>
                      </td>
                      <td className="px-4 py-3">{prof.departmentName}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {prof.allocatedSubjectIds.map((sid) => {
                            const s = state.subjects.find((sub) => sub.id === sid);
                            return s ? (
                              <span key={sid} className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                                {s.code}
                              </span>
                            ) : null;
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3">{prof.allocatedProgrammes.join(', ')}</td>
                      <td className="px-4 py-3"><StatusBadge status={prof.status} /></td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button type="button" onClick={() => setViewProf(prof)} className="text-slate-600 dark:text-slate-300 hover:underline font-semibold">
                          Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForm(prof);
                            setModalOpen(true);
                          }}
                          className="text-blue-600 hover:underline font-semibold"
                        >
                          Edit
                        </button>
                        <button type="button" onClick={() => setConfirmDelete(prof)} className="text-rose-600 hover:underline font-semibold">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-5 p-5 space-y-3">
            <h3 className="text-sm font-bold">1. Select Subject for Faculty Allocation</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {state.subjects.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSelectSubjectForAllocation(sub.id)}
                  className={`w-full rounded-xl border p-3 text-left transition-all ${
                    selectedSubjectId === sub.id
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-300">{sub.code}</span>
                    <span className="text-[11px] text-slate-500">{sub.programmeCode} · Sem {sub.semester}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">{sub.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Assigned: {sub.allocatedProfessorIds.length} faculty member(s)
                  </p>
                </button>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-7 p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">
                  2. Assign Multiple Professors to {currentSubject?.code} — {currentSubject?.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Assigning multiple professors demonstrates shared syllabus governance with personalized teaching outputs.
                </p>
              </div>
              <button
                type="button"
                onClick={saveAllocation}
                className="rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900 shrink-0"
              >
                Save Allocation
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.professors.map((prof) => {
                const checked = selectedProfIds.includes(prof.id);
                return (
                  <label
                    key={prof.id}
                    className={`cursor-pointer rounded-xl border p-3.5 flex items-start gap-3 transition-colors ${
                      checked
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleProfAlloc(prof.id)}
                      className="mt-1 rounded border-slate-300 text-blue-600"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-slate-900 dark:text-white">{prof.name}</p>
                      <p className="text-slate-500">{prof.departmentName}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{prof.specialization}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Professor Profile">
        <form onSubmit={handleSaveProf} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Staff ID *</label>
              <input
                value={form.staffId}
                onChange={(e) => setForm({ ...form, staffId: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
                required
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Professor['status'] })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              >
                <option>Active</option>
                <option>On Leave</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Full Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
                required
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Department</label>
              <select
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              >
                {state.departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Designation</label>
            <input
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Specialization</label>
            <input
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">
              Save Professor
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!viewProf} onClose={() => setViewProf(null)} title={viewProf?.name || ''} subtitle={viewProf?.staffId}>
        {viewProf && (
          <div className="space-y-3 text-xs">
            <p><strong>Designation:</strong> {viewProf.designation}</p>
            <p><strong>Department:</strong> {viewProf.departmentName}</p>
            <p><strong>Email:</strong> {viewProf.email}</p>
            <p><strong>Specialization:</strong> {viewProf.specialization}</p>
            <p><strong>Programmes:</strong> {viewProf.allocatedProgrammes.join(', ')}</p>
            <p><strong>Semesters:</strong> {viewProf.allocatedSemesters.map((s) => `Sem ${s}`).join(', ')}</p>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!confirmDelete}
        title="Delete Professor"
        message={`Remove ${confirmDelete?.name} from faculty directory?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteProfessor(confirmDelete.id);
            addToast('Professor Removed', confirmDelete.name, 'info');
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
};

export const StudentManagementPage: React.FC = () => {
  const { state, saveStudent, bulkImportStudents, deleteStudent } = useApp();
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [progFilter, setProgFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Student | null>(null);
  const [bulkText, setBulkText] = useState(
    'BCA2025088, Sneha Verma, sneha.v@abcuniversity.edu, BCA, 2, A\nBCA2025089, Vignesh M, vignesh.m@abcuniversity.edu, BCA, 2, B'
  );

  const [form, setForm] = useState<Student>({
    id: '',
    studentId: '',
    name: '',
    email: '',
    programmeId: 'prog-1',
    programmeCode: 'BCA',
    departmentName: 'Computer Applications',
    academicYear: '2026–2027',
    semester: 2,
    batch: '2025–2028',
    section: 'A',
    enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3'],
    attendancePct: 90,
    cgpa: 8.1,
    status: 'Active',
  });

  const openAdd = () => {
    setForm({
      id: generateId('stu'),
      studentId: `BCA20250${Math.floor(40 + Math.random() * 50)}`,
      name: '',
      email: '',
      programmeId: 'prog-1',
      programmeCode: 'BCA',
      departmentName: 'Computer Applications',
      academicYear: '2026–2027',
      semester: 2,
      batch: '2025–2028',
      section: 'A',
      enrolledSubjectIds: ['sub-1', 'sub-2', 'sub-3'],
      attendancePct: 92,
      cgpa: 8.2,
      status: 'Active',
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const prog = state.programmes.find((p) => p.id === form.programmeId);
    saveStudent({
      ...form,
      programmeCode: prog?.code || form.programmeCode,
      departmentName: prog?.departmentName || form.departmentName,
    });
    addToast('Student Saved', `${form.studentId} — ${form.name}`, 'success');
    setModalOpen(false);
  };

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const created: Student[] = lines.map((line, i) => {
      const [studentId, name, email, progCode = 'BCA', sem = '2', sec = 'A'] = line.split(',').map((p) => p.trim());
      const prog = state.programmes.find((p) => p.code.toLowerCase() === progCode.toLowerCase()) || state.programmes[0];
      return {
        id: generateId(`stu-${i}`),
        studentId: studentId || `STU-${Date.now()}-${i}`,
        name: name || 'Imported Student',
        email: email || `student${i}@abcuniversity.edu`,
        programmeId: prog.id,
        programmeCode: prog.code,
        departmentName: prog.departmentName,
        academicYear: '2026–2027',
        semester: Number(sem) || 2,
        batch: '2025–2028',
        section: sec || 'A',
        enrolledSubjectIds: state.subjects.filter((s) => s.programmeCode === prog.code).map((s) => s.id),
        attendancePct: 89,
        cgpa: 8.0,
        status: 'Active',
      };
    });
    bulkImportStudents(created);
    addToast('Bulk Import Completed (Demo)', `${created.length} student records imported cleanly.`, 'success');
    setBulkOpen(false);
  };

  const filtered = state.students.filter((st) => {
    if (progFilter !== 'All' && st.programmeCode !== progFilter) return false;
    if (
      search &&
      !st.name.toLowerCase().includes(search.toLowerCase()) &&
      !st.studentId.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Student Management"
        subtitle="Manage student enrollments, batch/section cohorts, and bulk CSV import demonstrations."
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setBulkOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              <Users className="h-4 w-4" /> Bulk Student Import
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
            >
              <UserPlus className="h-4 w-4" /> Add Student
            </button>
          </div>
        }
      />

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search Student ID or Name..." className="sm:w-80" />
        <select
          value={progFilter}
          onChange={(e) => setProgFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
        >
          <option value="All">All Programmes</option>
          {state.programmes.map((p) => (
            <option key={p.id} value={p.code}>{p.code}</option>
          ))}
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Student ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Programme</th>
                <th className="px-4 py-3">Sem / Batch / Sec</th>
                <th className="px-4 py-3">Enrolled Subjects</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono font-bold text-navy-800 dark:text-blue-300">{st.studentId}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">{st.name}</p>
                    <p className="text-[11px] text-slate-500">{st.email}</p>
                  </td>
                  <td className="px-4 py-3">{st.programmeCode}</td>
                  <td className="px-4 py-3">Sem {st.semester} · {st.batch} · Sec {st.section}</td>
                  <td className="px-4 py-3 font-semibold">{st.enrolledSubjectIds.length} Subjects</td>
                  <td className="px-4 py-3"><StatusBadge status={st.status} /></td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button type="button" onClick={() => setViewStudent(st)} className="text-slate-600 dark:text-slate-300 hover:underline font-semibold">
                      <Eye className="inline h-3.5 w-3.5 mr-0.5" />Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(st);
                        setModalOpen(true);
                      }}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      Edit
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(st)} className="text-rose-600 hover:underline font-semibold">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Student Enrollment Record">
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Student ID *</label>
              <input
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
                required
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Full Name *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
                required
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Programme</label>
              <select
                value={form.programmeId}
                onChange={(e) => setForm({ ...form, programmeId: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              >
                {state.programmes.map((p) => (
                  <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1">Semester</label>
              <input
                type="number"
                min={1}
                max={8}
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Batch</label>
              <input
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Section</label>
              <input
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })}
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">
              Save Student
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk Import Modal */}
      <Modal open={bulkOpen} onClose={() => setBulkOpen(false)} title="Bulk Student Import (Demo)" subtitle="Paste CSV rows: StudentID, Name, Email, Programme, Semester, Section">
        <form onSubmit={handleBulkImport} className="space-y-4 text-xs">
          <textarea
            rows={5}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            className="w-full rounded-xl border p-3 font-mono text-xs dark:bg-slate-800 dark:border-slate-700"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setBulkOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
              Import Records
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!viewStudent} onClose={() => setViewStudent(null)} title={viewStudent?.name || ''} subtitle={viewStudent?.studentId}>
        {viewStudent && (
          <div className="space-y-2.5 text-xs">
            <p><strong>Programme:</strong> {viewStudent.programmeCode} ({viewStudent.departmentName})</p>
            <p><strong>Academic Year:</strong> {viewStudent.academicYear} · Semester {viewStudent.semester}</p>
            <p><strong>Batch / Section:</strong> {viewStudent.batch} · Section {viewStudent.section}</p>
            <p><strong>Attendance:</strong> {viewStudent.attendancePct}% · <strong>CGPA:</strong> {viewStudent.cgpa}</p>
            <p><strong>Enrolled Subjects:</strong></p>
            <div className="flex flex-wrap gap-1.5">
              {viewStudent.enrolledSubjectIds.map((id) => {
                const s = state.subjects.find((sub) => sub.id === id);
                return s ? (
                  <span key={id} className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-semibold">
                    {s.code} — {s.name}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!confirmDelete}
        title="Remove Student"
        message={`Delete student record ${confirmDelete?.name} (${confirmDelete?.studentId})?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteStudent(confirmDelete.id);
            addToast('Student Removed', confirmDelete.studentId, 'info');
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
};
