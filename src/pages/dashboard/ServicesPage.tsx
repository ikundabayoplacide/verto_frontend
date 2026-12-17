import { useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import {
  useCreateServiceMutation,
  useDeleteServiceMutation,
  useGetServicesQuery,
  useUpdateServiceMutation,
} from '../../app/api';
import { selectIsAdmin } from '../../app/authSlice';
import { useAppSelector } from '../../app/hooks';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ImageUpload } from '../../components/ui/ImageUpload';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';
import { Table } from '../../components/ui/Table';
import { CapabilityIcon } from '../../components/common/CapabilityIcon';
import { CAPABILITY_ICONS, normalizeCapabilities } from '../../data/capabilities';
import type { Capability } from '../../data/capabilities';
import type { TableColumn } from '../../types';

type Row = Record<string, unknown>;

const EMPTY = { title: '', slug: '', short: '', img: '', description: '', highlights: [] as Capability[] };

export default function ServicesPage() {
  const isAdmin = useAppSelector(selectIsAdmin);
  const { data: services = [], isLoading } = useGetServicesQuery();
  const [create, { isLoading: creating }] = useCreateServiceMutation();
  const [update, { isLoading: updating }] = useUpdateServiceMutation();
  const [remove] = useDeleteServiceMutation();

  const [open, setOpen]   = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm]   = useState(EMPTY);
  const [saveError, setSaveError] = useState('');

  const openCreate = () => { setEditing(null); setForm(EMPTY); setSaveError(''); setOpen(true); };
  const openEdit = (row: any) => { setEditing(row); setForm({ title: row.title, slug: row.slug, short: row.short, img: row.img ?? '', description: Array.isArray(row.description) ? row.description.join('\n') : (row.description ?? ''), highlights: normalizeCapabilities(row.highlights) }); setSaveError(''); setOpen(true); };

  const updateCapability = (index: number, changes: Partial<Capability>) => {
    setForm((current) => ({ ...current, highlights: current.highlights.map((item, i) => i === index ? { ...item, ...changes } : item) }));
  };

  const handleSave = async () => {
    setSaveError('');
    if (form.highlights.some((item) => !item.label.trim())) {
      setSaveError('Enter a name for each capability, or remove empty capabilities.');
      return;
    }
    const payload = {
      ...form,
      description: form.description ? form.description.split('\n').map((s: string) => s.trim()).filter(Boolean) : [],
      highlights: form.highlights.map((item) => ({ ...item, label: item.label.trim() })),
    };
    try {
      if (editing) await update({ id: editing.id, body: payload }).unwrap();
      else await create(payload).unwrap();
      setOpen(false);
    } catch {
      setSaveError('Could not save the service. Please try again.');
    }
  };

  const cols: TableColumn<Row>[] = [
    { key: 'title',  header: 'Title',  render: (r) => <span className="font-medium text-secondary-800">{String(r.title ?? '—')}</span> },
    { key: 'slug',   header: 'Slug',   render: (r) => <span className="text-xs text-secondary-400 font-mono">{String(r.slug ?? '—')}</span> },
    { key: 'short',  header: 'Summary',render: (r) => <span className="text-xs text-secondary-500 truncate max-w-[200px] block">{String(r.short ?? '—')}</span> },
    { key: 'active', header: 'Status', render: (r) => <Badge label={r.active ? 'Active' : 'Inactive'} variant={r.active ? 'success' : 'error'} dot size="sm" /> },
    {
      key: 'actions', header: '',
      render: (r) => (
        <div className="flex items-center gap-2 justify-end">
          <button onClick={() => openEdit(r)} className="p-1.5 rounded hover:bg-secondary-100 text-secondary-400 hover:text-primary-600 transition-colors"><FiEdit2 size={14} /></button>
          {isAdmin && <button onClick={() => remove(r.id as number)} className="p-1.5 rounded hover:bg-error-50 text-secondary-400 hover:text-error-500 transition-colors"><FiTrash2 size={14} /></button>}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-secondary-800">Services</h1>
          <p className="text-sm text-secondary-400">Manage your service offerings</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={<FiPlus />} onClick={openCreate}>Add Service</Button>
      </div>

      <div className="bg-white rounded-xl border border-secondary-200">
        {isLoading ? <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          : <Table columns={cols} data={services as Row[]} keyField="id" emptyText="No services yet." />}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Service' : 'Add Service'} size="full">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Title"   value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} fullWidth />
          <Input label="Slug"    value={form.slug}  onChange={(e) => setForm({ ...form, slug: e.target.value })}  fullWidth />
          <Input label="Summary" value={form.short} onChange={(e) => setForm({ ...form, short: e.target.value })} fullWidth />
          <Textarea label="Description (one paragraph per line)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} fullWidth />
          <ImageUpload label="Image" value={form.img} onChange={(url) => setForm({ ...form, img: url })} />
          <div className="col-span-2 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-secondary-200">Capabilities</p>
                <p className="text-xs text-secondary-400">Choose an icon or upload a custom logo for each capability.</p>
              </div>
              <Button variant="outline" size="sm" leftIcon={<FiPlus />} onClick={() => setForm((current) => ({ ...current, highlights: [...current.highlights, { label: '', icon: '', logo: '' }] }))}>Add capability</Button>
            </div>
            {form.highlights.map((capability, index) => (
              <div key={index} className="rounded-xl border border-primary-700 p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <CapabilityIcon capability={capability} />
                  <Input id={`capability-${index}`} label={`Capability ${index + 1}`} value={capability.label} onChange={(e) => updateCapability(index, { label: e.target.value })} fullWidth placeholder="e.g. Investor Engagement" />
                  <button type="button" aria-label={`Remove capability ${index + 1}`} className="p-2 text-secondary-400 hover:text-error-400" onClick={() => setForm((current) => ({ ...current, highlights: current.highlights.filter((_, i) => i !== index) }))}><FiTrash2 size={16} /></button>
                </div>
                <label className="flex flex-col gap-1 text-sm text-secondary-200">
                  Icon
                  <select value={capability.icon ?? ''} onChange={(e) => updateCapability(index, { icon: e.target.value })} className="rounded-lg border border-primary-700 bg-primary-900 px-3 py-2 text-secondary-100">
                    <option value="">Automatic (based on name)</option>
                    {CAPABILITY_ICONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                </label>
                <details>
                  <summary className="cursor-pointer text-xs text-secondary-400">Custom logo (optional){capability.logo ? ' - added' : ''}</summary>
                  <div className="mt-3"><ImageUpload value={capability.logo ?? ''} onChange={(logo) => updateCapability(index, { logo })} /></div>
                  <p className="mt-2 text-xs text-secondary-400">A custom logo replaces the icon. Remove it to use the icon again.</p>
                </details>
              </div>
            ))}
          </div>
          {saveError && <p role="alert" className="col-span-2 text-sm text-error-400">{saveError}</p>}
          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" loading={creating || updating} onClick={handleSave}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
