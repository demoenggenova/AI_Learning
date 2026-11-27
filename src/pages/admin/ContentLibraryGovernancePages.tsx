import React, { useState } from 'react';
import {
  Archive,
  BookMarked,
  CheckCircle2,
  Eye,
  FileUp,
  History,
  Layers,
  Plus,
  Share2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import { ContentItem, ContentStatus, Course, ReferenceBook } from '../../types';
import { generateId } from '../../utils/helpers';
import { Card, PageHeader, SearchInput, StatusBadge } from '../../components/common/UI';
import { ConfirmModal, Modal } from '../../components/modals/CommonModals';

export const CourseManagementAdminPage: React.FC = () => {
  const { state, updateCourse } = useApp();
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [viewCourse, setViewCourse] = useState<Course | null>(null);
  const [shareModal, setShareModal] = useState<Course | null>(null);
  const [sharedProgs, setSharedProgs] = useState<string[]>([]);

  const filtered = state.courses.filter(
    (c) =>
      c.subjectCode.toLowerCase().includes(search.toLowerCase()) ||
      c.subjectName.toLowerCase().includes(search.toLowerCase()) ||
      c.professorName.toLowerCase().includes(search.toLowerCase())
  );

  const toggleArchive = (course: Course) => {
    const nextStatus = course.status === 'Archived' ? 'Published' : 'Archived';
    updateCourse({ ...course, status: nextStatus });
    addToast(`Course ${nextStatus}`, `${course.subjectCode} — ${course.subjectName}`, 'info');
  };

  const openShareConfig = (course: Course) => {
    setShareModal(course);
    setSharedProgs(course.sharedAccessProgrammes);
  };

  const saveShareConfig = () => {
    if (!shareModal) return;
    updateCourse({ ...shareModal, sharedAccessProgrammes: sharedProgs });
    addToast(
      'Shared Content Access Updated',
      `${shareModal.subjectCode} accessible to: ${sharedProgs.join(', ')}`,
      'success'
    );
    setShareModal(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Course Management & Shared Access"
        subtitle="Inspect course structures, publication states, faculty ownership, and cross-programme shared content rules."
      />

      <Card className="p-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search course by code, title, or professor..." className="max-w-md" />
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((course) => (
          <Card key={course.id} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-navy-50 dark:bg-navy-900/60 px-2.5 py-1 font-mono text-xs font-bold text-navy-800 dark:text-blue-300">
                  {course.subjectCode}
                </span>
                <StatusBadge status={course.status} />
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{course.subjectName}</h3>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2">{course.description}</p>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <p><strong>Primary Programme:</strong> {course.programmeCode} · Sem {course.semester}</p>
                <p><strong>Assigned Professor:</strong> {course.professorName}</p>
                <p><strong>Enrolled Students:</strong> {course.enrolledCount}</p>
                <p><strong>Structure:</strong> {course.units.length} Units</p>
                <p>
                  <strong>Shared Access:</strong>{' '}
                  <span className="text-blue-600 font-semibold">{course.sharedAccessProgrammes.join(', ')}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
              <button
                type="button"
                onClick={() => setViewCourse(course)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Layers className="h-3.5 w-3.5" /> Structure
              </button>
              <button
                type="button"
                onClick={() => openShareConfig(course)}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 dark:border-blue-800 px-2.5 py-1.5 font-semibold text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30"
              >
                <Share2 className="h-3.5 w-3.5" /> Access Rules
              </button>
              <button
                type="button"
                onClick={() => toggleArchive(course)}
                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Archive className="h-3.5 w-3.5" /> {course.status === 'Archived' ? 'Restore' : 'Archive'}
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Course Structure Modal */}
      <Modal
        open={!!viewCourse}
        onClose={() => setViewCourse(null)}
        title={`${viewCourse?.subjectCode} — ${viewCourse?.subjectName}`}
        subtitle={`Lead Faculty: ${viewCourse?.professorName}`}
        size="lg"
      >
        {viewCourse && (
          <div className="space-y-4 text-xs">
            {viewCourse.units.map((u) => (
              <div key={u.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                <p className="font-bold text-slate-900 dark:text-white">{u.title}</p>
                {u.chapters.map((ch) => (
                  <div key={ch.id} className="mt-2 pl-3 border-l-2 border-blue-200 dark:border-blue-800">
                    <p className="font-semibold text-slate-700 dark:text-slate-300">{ch.title}</p>
                    <ul className="mt-1 space-y-1">
                      {ch.topics.map((t) => (
                        <li key={t.id} className="flex items-center justify-between text-slate-500">
                          <span>• {t.title} ({t.durationMinutes} min)</span>
                          <StatusBadge status={t.status} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Shared Access Config Modal */}
      <Modal
        open={!!shareModal}
        onClose={() => setShareModal(null)}
        title="Configure Shared Academic Content Access"
        subtitle={`${shareModal?.subjectCode} — ${shareModal?.subjectName}`}
        size="sm"
      >
        <div className="space-y-3 text-xs">
          <p className="text-slate-500">
            Select which programmes are authorized to view and enroll in this course’s published materials:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {state.programmes.map((p) => {
              const checked = sharedProgs.includes(p.code);
              return (
                <label
                  key={p.id}
                  className={`cursor-pointer flex items-center gap-2 rounded-xl border p-2.5 ${
                    checked ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSharedProgs((prev) =>
                        prev.includes(p.code) ? prev.filter((c) => c !== p.code) : [...prev, p.code]
                      )
                    }
                  />
                  <span className="font-semibold">{p.code}</span>
                </label>
              );
            })}
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setShareModal(null)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="button" onClick={saveShareConfig} className="rounded-xl bg-navy-800 px-4 py-2 font-semibold text-white">
              Save Access Rules
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export const ReferenceLibraryPage: React.FC<{ readOnly?: boolean }> = ({ readOnly = false }) => {
  const { state, saveReferenceBook, deleteReferenceBook } = useApp();
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [progFilter, setProgFilter] = useState('All');
  const [previewBook, setPreviewBook] = useState<ReferenceBook | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<ReferenceBook | null>(null);

  const [form, setForm] = useState<ReferenceBook>({
    id: '',
    title: '',
    author: '',
    publisher: '',
    isbn: '',
    edition: '1st Edition',
    publicationYear: 2024,
    subjectCode: 'BCA202',
    programmeCode: 'BCA',
    unit: 'Unit 1',
    chapter: 'Ch. 1',
    referenceUrl: 'https://library.abcuniversity.edu/refs/sample',
    fileName: 'Sample_Reference_Summary.pdf',
    usageRights: 'Institutional License',
    accessPermissions: 'All Enrolled Students',
    sampleExcerpt: 'Illustrative academic summary aligned with university syllabus learning outcomes.',
  });

  const openAdd = () => {
    setForm({
      id: generateId('book'),
      title: '',
      author: '',
      publisher: '',
      isbn: '',
      edition: '1st Edition',
      publicationYear: 2024,
      subjectCode: state.subjects[0]?.code || 'BCA202',
      programmeCode: 'BCA',
      unit: 'Unit 1',
      chapter: 'Ch. 1',
      referenceUrl: 'https://library.abcuniversity.edu/refs/new-entry',
      fileName: 'Reference_Extract_Demo.pdf',
      usageRights: 'Institutional License',
      accessPermissions: 'All Enrolled Students',
      sampleExcerpt: 'Illustrative academic excerpt uploaded for RAG citation simulation.',
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveReferenceBook(form);
    addToast('Reference Book Saved', form.title, 'success');
    setModalOpen(false);
  };

  const filtered = state.referenceBooks.filter((b) => {
    if (progFilter !== 'All' && b.programmeCode !== progFilter) return false;
    if (
      search &&
      !b.title.toLowerCase().includes(search.toLowerCase()) &&
      !b.author.toLowerCase().includes(search.toLowerCase()) &&
      !b.subjectCode.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Academic Digital Reference Library"
        subtitle="Authorized textbooks, ISBN metadata, unit-chapter mappings, and illustrative document excerpts."
        actions={
          !readOnly && (
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
            >
              <Plus className="h-4 w-4" /> Add Reference Book
            </button>
          )
        }
      />

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search title, author, ISBN, or subject code..." className="sm:w-96" />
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((book) => (
          <Card key={book.id} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-lg bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 font-mono text-xs font-bold text-blue-700 dark:text-blue-300">
                  {book.subjectCode} · {book.programmeCode}
                </span>
                <BookMarked className="h-4 w-4 text-slate-400 shrink-0" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white leading-snug">{book.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{book.author}</p>

              <div className="mt-3 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                <p><strong>Publisher:</strong> {book.publisher} ({book.edition}, {book.publicationYear})</p>
                <p><strong>ISBN:</strong> {book.isbn}</p>
                <p><strong>Mapping:</strong> {book.unit} · {book.chapter}</p>
                <p><strong>Rights:</strong> {book.usageRights}</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
              <button
                type="button"
                onClick={() => setPreviewBook(book)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1.5 font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Eye className="h-3.5 w-3.5" /> Preview Excerpt
              </button>
              {!readOnly && (
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setForm(book);
                      setModalOpen(true);
                    }}
                    className="text-blue-600 font-semibold hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(book)}
                    className="text-rose-600 font-semibold hover:underline"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Preview Modal */}
      <Modal
        open={!!previewBook}
        onClose={() => setPreviewBook(null)}
        title={previewBook?.title || ''}
        subtitle={`${previewBook?.author} · ISBN ${previewBook?.isbn}`}
      >
        {previewBook && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3 text-blue-800 dark:text-blue-200">
              <strong>Copyright & Licensing Compliance:</strong> Full copyrighted books are not redistributed. Only institutional summary excerpts and chapter mappings ({previewBook.fileName}) are displayed.
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 leading-relaxed text-slate-700 dark:text-slate-200">
              <p className="font-bold mb-1.5">{previewBook.unit} — {previewBook.chapter}</p>
              <p>{previewBook.sampleExcerpt}</p>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>Access: {previewBook.accessPermissions}</span>
              <span>Simulated File: {previewBook.fileName}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Add/Edit Book Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Reference Book Metadata & Mapping" size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Book Title *</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Author(s) *</label>
            <input
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Publisher</label>
            <input
              value={form.publisher}
              onChange={(e) => setForm({ ...form, publisher: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">ISBN</label>
            <input
              value={form.isbn}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Subject Code</label>
            <select
              value={form.subjectCode}
              onChange={(e) => setForm({ ...form, subjectCode: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            >
              {state.subjects.map((s) => (
                <option key={s.id} value={s.code}>{s.code} — {s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Unit Mapping</label>
            <input
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Chapter Mapping</label>
            <input
              value={form.chapter}
              onChange={(e) => setForm({ ...form, chapter: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold">Simulated Document Attachment</label>
              <label className="inline-flex items-center gap-1 text-blue-600 font-semibold cursor-pointer">
                <FileUp className="h-3.5 w-3.5" /> Select PDF/Doc
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setForm((prev) => ({ ...prev, fileName: f.name }));
                  }}
                />
              </label>
            </div>
            <input
              value={form.fileName}
              onChange={(e) => setForm({ ...form, fileName: e.target.value })}
              className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border px-4 py-2 font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-navy-800 px-5 py-2 font-semibold text-white">
              Save Book
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!confirmDelete}
        title="Remove Reference Book"
        message={`Delete ${confirmDelete?.title} from digital library?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            deleteReferenceBook(confirmDelete.id);
            addToast('Reference Removed', confirmDelete.title, 'info');
          }
          setConfirmDelete(null);
        }}
      />
    </div>
  );
};

export const ContentGovernancePage: React.FC = () => {
  const { state, updateContentStatus } = useApp();
  const { addToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [reviewItem, setReviewItem] = useState<ContentItem | null>(null);
  const [comment, setComment] = useState('');

  const statuses: (ContentStatus | 'All')[] = [
    'All',
    'Draft',
    'Under Review',
    'Approved',
    'Published',
    'Rejected',
    'Archived',
  ];

  const filtered = state.contentItems.filter((item) => {
    if (statusFilter !== 'All' && item.status !== statusFilter) return false;
    if (
      search &&
      !item.title.toLowerCase().includes(search.toLowerCase()) &&
      !item.subjectCode.toLowerCase().includes(search.toLowerCase()) &&
      !item.professorName.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleDecision = (item: ContentItem, nextStatus: ContentStatus, note?: string) => {
    updateContentStatus(item.id, nextStatus, note);
    addToast(
      `Content ${nextStatus}`,
      `${item.subjectCode}: ${item.title} moved to ${nextStatus}.`,
      nextStatus === 'Rejected' ? 'warning' : 'success'
    );
    setReviewItem(null);
    setComment('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Academic Content Governance"
        subtitle="Controlled publication pipeline: Draft → Under Review → Approved → Published → Revised → Archived."
      />

      <div className="flex flex-wrap gap-2">
        {statuses.map((st) => {
          const count =
            st === 'All'
              ? state.contentItems.length
              : state.contentItems.filter((c) => c.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-navy-800 text-white border-navy-800'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
              }`}
            >
              {st} ({count})
            </button>
          );
        })}
      </div>

      <Card className="p-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search content title, subject code, or professor..." className="max-w-md" />
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Content Title</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Professor</th>
                <th className="px-4 py-3">Programme / Unit</th>
                <th className="px-4 py-3">Generated Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Governance Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="text-[11px] text-slate-500">{item.contentType}</p>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-navy-800 dark:text-blue-300">{item.subjectCode}</td>
                  <td className="px-4 py-3">{item.professorName}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold">{item.programmeCode}</span> · {item.unit}
                  </td>
                  <td className="px-4 py-3">{item.generatedDate}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewItem(item);
                        setComment(item.reviewComment || '');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 text-blue-700 dark:text-blue-300 font-semibold hover:bg-blue-100"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Inspect & Decide
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={!!reviewItem}
        onClose={() => setReviewItem(null)}
        title={reviewItem?.title || ''}
        subtitle={`${reviewItem?.subjectCode} · Authored by ${reviewItem?.professorName}`}
        size="lg"
      >
        {reviewItem && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
              <div>
                <p><strong>Type:</strong> {reviewItem.contentType} · <strong>Difficulty:</strong> {reviewItem.difficulty}</p>
                <p className="text-slate-500 mt-0.5">{reviewItem.unit} → {reviewItem.topic}</p>
              </div>
              <StatusBadge status={reviewItem.status} />
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
              {reviewItem.body}
            </div>

            <div>
              <p className="font-bold flex items-center gap-1.5 mb-2">
                <History className="h-3.5 w-3.5 text-slate-500" /> Governance Audit History
              </p>
              <div className="space-y-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                {reviewItem.history.map((h, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px]">
                    <span><strong>{h.version}</strong> — {h.action} ({h.actor}): {h.note}</span>
                    <span className="text-slate-400">{h.date}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1">Governance Review Comment</label>
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add approval or revision feedback for faculty..."
                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleDecision(reviewItem, 'Rejected', comment || 'Returned for syllabus alignment.')}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3.5 py-2 font-semibold text-rose-600 hover:bg-rose-50"
              >
                <XCircle className="h-3.5 w-3.5" /> Reject
              </button>
              <button
                type="button"
                onClick={() => handleDecision(reviewItem, 'Approved', comment || 'Approved by Academic Governance.')}
                className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-2 font-semibold text-white hover:bg-blue-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Approve
              </button>
              <button
                type="button"
                onClick={() => handleDecision(reviewItem, 'Published', comment || 'Approved and published to student LMS.')}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
              >
                Publish to Students
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
