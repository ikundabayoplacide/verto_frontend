import { useRef, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2, FiUpload } from 'react-icons/fi';
import { useCreateHeroSlideMutation, useDeleteHeroSlideMutation, useGetHeroSlidesQuery, useUpdateHeroSlideMutation } from '../../app/api';
import { API_BASE_URL } from '../../app/config';
import { selectIsAdmin } from '../../app/authSlice';
import { useAppSelector } from '../../app/hooks';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';

interface Slide {
  id: string | number;
  title: string;
  imageUrl?: string;
  videoUrl?: string;
  order?: number;
  active?: boolean;
}

const EMPTY = { title: '', imageUrl: '', videoUrl: '', order: 0, active: true };
const MAX_SIZE = 50 * 1024 * 1024;

export default function HeroSlidesPage() {
  const isAdmin = useAppSelector(selectIsAdmin);
  const { data: slides = [], isLoading, isError } = useGetHeroSlidesQuery();
  const [create, { isLoading: creating }] = useCreateHeroSlideMutation();
  const [update, { isLoading: updating }] = useUpdateHeroSlideMutation();
  const [remove] = useDeleteHeroSlideMutation();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Slide | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const busy = uploading || creating || updating;
  const mediaUrl = form.videoUrl || form.imageUrl;

  const openEditor = (slide?: Slide) => {
    setEditing(slide ?? null);
    setError('');
    setForm(slide ? { title: slide.title, imageUrl: slide.imageUrl ?? '', videoUrl: slide.videoUrl ?? '', order: slide.order ?? 0, active: slide.active !== false } : { ...EMPTY, order: slides.length });
    setOpen(true);
  };

  const uploadFile = async (file: File) => {
    if (busy) return;
    setError('');
    const isVideo = /^video\/(mp4|webm)$/.test(file.type);
    if (!isVideo && !/^image\/(jpeg|png|gif|webp)$/.test(file.type)) {
      setError('Choose a JPG, PNG, GIF, WebP, MP4 or WebM file.');
      return;
    }
    if (file.size > MAX_SIZE) { setError('Choose a file smaller than 50 MB.'); return; }
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await fetch(`${API_BASE_URL}/upload/hero`, { method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token') ?? ''}` }, body });
      const data = await response.json();
      if (!response.ok || !data.url) throw new Error(data.error || 'Upload failed. Please try again.');
      const url = /^https?:\/\//i.test(data.url) ? data.url : `${API_BASE_URL.replace(/\/api\/?$/, '')}${data.url}`;
      setForm((current) => ({ ...current, title: current.title || file.name.replace(/\.[^.]+$/, ''), imageUrl: isVideo ? '' : url, videoUrl: isVideo ? url : '' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const save = async () => {
    setError('');
    if (!mediaUrl) { setError('Upload an image or video first.'); return; }
    if (!form.title.trim()) { setError('Enter a name for this slide.'); return; }
    if (!Number.isInteger(form.order) || form.order < 0) { setError('Order must be a whole number of zero or more.'); return; }
    try {
      const body = { ...form, title: form.title.trim() };
      if (editing) await update({ id: editing.id, body }).unwrap();
      else await create(body).unwrap();
      setOpen(false);
    } catch { setError('Could not save this slide. Please try again.'); }
  };

  const deleteSlide = async (id: string | number) => {
    setPageError('');
    try { await remove(id).unwrap(); }
    catch { setPageError('Could not remove this slide. Please try again.'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-xl font-bold text-secondary-800">Home Slides</h1><p className="mt-1 text-sm leading-6 text-secondary-500">Upload background images and videos for the homepage hero.</p></div>
        <Button variant="primary" size="sm" leftIcon={<FiPlus />} onClick={() => openEditor()}>Upload slide</Button>
      </div>
      <p className="rounded-xl border border-primary-100 bg-primary-50 px-4 py-3 text-sm leading-6 text-primary-700">These slides appear only in the homepage hero. The hero heading, description and buttons stay the same. Active slides play in order.</p>
      {(pageError || isError) && <p role="alert" className="text-sm text-error-600">{pageError || 'Slides could not be loaded. Refresh to try again.'}</p>}
      {isLoading ? <div className="flex justify-center py-12"><Spinner size="lg" /></div> : !slides.length && !isError ? <div className="rounded-2xl border border-dashed border-secondary-200 bg-white px-6 py-16 text-center"><FiUpload className="mx-auto mb-4 text-accent-600" size={28} /><h2 className="text-base font-semibold text-secondary-800">Upload your first hero slide</h2><p className="mt-2 text-sm text-secondary-500">Use a wide image or a short video. The current hero videos display until you add active slides.</p></div> : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {(slides as Slide[]).map((slide) => <article key={slide.id} className="overflow-hidden rounded-2xl border border-secondary-100 bg-white shadow-sm">
          <div className="relative aspect-video bg-primary-900">{slide.videoUrl ? <video src={slide.videoUrl} muted playsInline controls preload="metadata" className="h-full w-full object-cover" /> : slide.imageUrl ? <img src={slide.imageUrl} alt={slide.title} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-sm text-white/70">Upload media to use this slide</div>}</div>
          <div className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="truncate text-sm font-semibold text-secondary-800">{slide.title}</h2><p className="mt-1 text-xs text-secondary-500">{slide.videoUrl ? 'Video' : 'Image'} / Order {slide.order ?? 0}</p></div><span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${slide.active !== false ? 'bg-accent-50 text-accent-700' : 'bg-secondary-100 text-secondary-600'}`}>{slide.active !== false ? 'Active' : 'Inactive'}</span></div><div className="mt-4 flex items-center gap-3 border-t border-secondary-100 pt-3"><button type="button" onClick={() => openEditor(slide)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600"><FiEdit2 /> Edit</button>{isAdmin && <button type="button" onClick={() => deleteSlide(slide.id)} className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-error-600"><FiTrash2 /> Remove</button>}</div></div>
        </article>)}
      </div>}
      <Modal open={open} onClose={() => { if (!busy) setOpen(false); }} title={editing ? 'Edit home slide' : 'Upload home slide'} size="lg">
        <div className="space-y-5">
          {mediaUrl && <div className="aspect-video overflow-hidden rounded-xl bg-primary-800">{form.videoUrl ? <video src={mediaUrl} controls muted playsInline className="h-full w-full object-cover" /> : <img src={mediaUrl} alt="Hero background preview" className="h-full w-full object-cover" />}</div>}
          <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file) void uploadFile(file); }} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-primary-600 bg-primary-800/50 px-4 py-7 text-sm text-secondary-100 transition hover:border-accent-400 disabled:opacity-50"><FiUpload size={22} />{uploading ? 'Uploading...' : mediaUrl ? 'Replace image or video' : 'Click or drag an image or video here'}<span className="text-xs text-secondary-400">JPG, PNG, GIF, WebP, MP4 or WebM. Up to 50 MB.</span></button>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadFile(file); }} />
          <Input label="Slide name" helperText="Used to identify this slide in the dashboard." value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} fullWidth />
          <Input label="Display order" type="number" min={0} step={1} value={form.order} onChange={(event) => setForm({ ...form, order: Number(event.target.value) })} fullWidth />
          <label className="flex items-center gap-2 text-sm text-secondary-200"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} className="accent-accent-500" />Show in homepage hero</label>
          {error && <p role="alert" className="text-sm text-error-400">{error}</p>}
          <div className="flex justify-end gap-2"><Button variant="outline" size="sm" disabled={busy} onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" size="sm" disabled={busy || !mediaUrl} loading={creating || updating} onClick={save}>Save slide</Button></div>
        </div>
      </Modal>
    </div>
  );
}
