import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import adminApi from '../utils/adminApi';

const RARITY_OPTIONS = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];

function ImageUpload({ currentUrl, onUpload }: { currentUrl: string | null; onUpload: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await adminApi.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onUpload(data.url);
      toast.success('Image uploaded');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="flex items-center gap-3">
      <div className="w-12 h-12 rounded-xl bg-zen-darker/50 border border-zen-border flex items-center justify-center overflow-hidden">
        {currentUrl ? (
          <img src={currentUrl} alt="" className="w-full h-full object-contain p-1" />
        ) : (
          <span className="text-zen-foreground-muted text-xs">No img</span>
        )}
      </div>
      <div>
        <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        <button onClick={() => inputRef.current?.click()} disabled={uploading} className="text-xs text-zen-green hover:underline font-medium">
          {uploading ? 'Uploading...' : currentUrl ? 'Change image' : 'Upload image'}
        </button>
        {currentUrl && (
          <button onClick={() => onUpload('')} className="text-xs text-red-400 hover:underline font-medium ml-2">Remove</button>
        )}
      </div>
    </div>
  );
}

function DeliverablesManager({ itemId, itemName }: { itemId: string; itemName: string }) {
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const { data: deliverables } = useQuery({
    queryKey: ['admin-deliverables', itemId],
    queryFn: () => adminApi.get(`/items/${itemId}/deliverables`).then((r) => r.data),
  });

  const addDeliverables = useMutation({
    mutationFn: (contents: string[]) => adminApi.post(`/items/${itemId}/deliverables`, { contents }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-deliverables', itemId] });
      toast.success(`Added ${res.data.count} deliverables`);
      setBulkText('');
      setShowAdd(false);
    },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Failed'),
  });

  const deleteDeliverable = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/deliverables/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-deliverables', itemId] }),
  });

  const available = deliverables?.filter((d: any) => d.status === 'AVAILABLE').length || 0;
  const delivered = deliverables?.filter((d: any) => d.status !== 'AVAILABLE').length || 0;

  return (
    <div className="mt-3 border-t border-zen-border/30 pt-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-zen-foreground-muted">
          Deliverables: <span className="text-zen-green font-medium">{available} available</span> &middot; <span className="font-medium">{delivered} delivered</span>
        </p>
        <button onClick={() => setShowAdd(!showAdd)} className="text-xs text-zen-green hover:underline font-medium">
          + Add deliverables
        </button>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="bg-zen-darker/30 rounded-xl p-3 mb-3">
              <p className="text-xs text-zen-foreground-muted mb-2">Paste deliverables — one per line (e.g., email:password, license key, etc.)</p>
              <textarea
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                className="input-field text-sm w-full h-32 font-mono resize-none"
                placeholder={"user@mail.com:pass123\nKEY-XXXX-YYYY-ZZZZ\nanother@account.com:mypassword"}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => {
                    const lines = bulkText.split('\n').filter((l) => l.trim());
                    if (!lines.length) return toast.error('Add at least one line');
                    addDeliverables.mutate(lines);
                  }}
                  disabled={addDeliverables.isPending}
                  className="bg-zen-green text-zen-dark px-4 py-1.5 rounded-xl text-xs font-medium hover:bg-zen-green-light transition-all"
                >
                  {addDeliverables.isPending ? 'Adding...' : `Add ${bulkText.split('\n').filter((l) => l.trim()).length} items`}
                </button>
                <button onClick={() => { setShowAdd(false); setBulkText(''); }} className="btn-ghost text-xs">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {deliverables && deliverables.length > 0 && (
        <div className="max-h-40 overflow-y-auto space-y-1">
          {deliverables.map((d: any) => (
            <div key={d.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg bg-zen-darker/20 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                  d.status === 'AVAILABLE' ? 'bg-green-500' : d.status === 'DELIVERED' ? 'bg-yellow-500' : 'bg-blue-500'
                }`} />
                <span className="font-mono truncate">{d.content}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                {d.user && <span className="text-zen-foreground-muted">{d.user.username}</span>}
                {d.status === 'AVAILABLE' && (
                  <button onClick={() => deleteDeliverable.mutate(d.id)} className="text-red-400 hover:underline">x</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminCases() {
  const queryClient = useQueryClient();
  const [editingCase, setEditingCase] = useState<any>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [showNewCase, setShowNewCase] = useState(false);
  const [newItemCaseId, setNewItemCaseId] = useState<string | null>(null);
  const [expandedDeliverables, setExpandedDeliverables] = useState<string | null>(null);

  const [caseForm, setCaseForm] = useState({ name: '', slug: '', description: '', price: '', color: '#2ecc71' });
  const [itemForm, setItemForm] = useState({ name: '', rarity: 'COMMON', value: '', weight: '', imageUrl: '' });

  const { data: cases, isLoading } = useQuery({
    queryKey: ['admin-cases'],
    queryFn: () => adminApi.get('/cases').then((r) => r.data),
  });

  const updateCase = useMutation({
    mutationFn: (data: any) => adminApi.put(`/cases/${data.id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-cases'] }); toast.success('Case updated'); },
  });

  const createCase = useMutation({
    mutationFn: (data: any) => adminApi.post('/cases', data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-cases'] }); setShowNewCase(false); toast.success('Case created'); setCaseForm({ name: '', slug: '', description: '', price: '', color: '#2ecc71' }); },
  });

  const deleteCase = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/cases/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-cases'] }); toast.success('Case deleted'); },
    onError: (err: any) => toast.error(err.response?.data?.error?.message || 'Cannot delete'),
  });

  const createItem = useMutation({
    mutationFn: (data: any) => adminApi.post(`/cases/${data.caseId}/items`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-cases'] }); setNewItemCaseId(null); setItemForm({ name: '', rarity: 'COMMON', value: '', weight: '', imageUrl: '' }); toast.success('Item added'); },
  });

  const updateItem = useMutation({
    mutationFn: (data: any) => adminApi.put(`/items/${data.id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-cases'] }); setEditingItem(null); toast.success('Item updated'); },
  });

  const deleteItem = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/items/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-cases'] }); toast.success('Item deleted'); },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Cases</h1>
        <button onClick={() => setShowNewCase(!showNewCase)} className="bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-400 transition-all">
          + New Case
        </button>
      </div>

      {showNewCase && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card p-6 mb-6">
          <h3 className="font-semibold mb-4">Create New Case</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <input placeholder="Name" value={caseForm.name} onChange={(e) => setCaseForm({ ...caseForm, name: e.target.value })} className="input-field text-sm" />
            <input placeholder="slug-url" value={caseForm.slug} onChange={(e) => setCaseForm({ ...caseForm, slug: e.target.value })} className="input-field text-sm" />
            <input placeholder="Description" value={caseForm.description} onChange={(e) => setCaseForm({ ...caseForm, description: e.target.value })} className="input-field text-sm" />
            <input type="number" placeholder="Price" value={caseForm.price} onChange={(e) => setCaseForm({ ...caseForm, price: e.target.value })} className="input-field text-sm" />
            <input type="color" value={caseForm.color} onChange={(e) => setCaseForm({ ...caseForm, color: e.target.value })} className="input-field text-sm h-[42px] p-1 cursor-pointer" />
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={() => createCase.mutate({ ...caseForm, price: parseFloat(caseForm.price) })} className="bg-zen-green text-zen-dark px-4 py-2 rounded-xl text-sm font-medium hover:bg-zen-green-light transition-all">Create</button>
            <button onClick={() => setShowNewCase(false)} className="btn-ghost text-sm">Cancel</button>
          </div>
        </motion.div>
      )}

      <div className="space-y-4">
        {cases?.map((c: any) => (
          <motion.div key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden" style={{ backgroundColor: c.color + '20' }}>
                  {c.imageUrl ? (
                    <img src={c.imageUrl} alt={c.name} className="w-full h-full object-contain p-1" />
                  ) : (
                    <span className="font-bold" style={{ color: c.color }}>{c.name.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold">{c.name}</h3>
                  <p className="text-xs text-zen-foreground-muted">{c.slug} &middot; ${c.price} &middot; {c.items.length} items</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setEditingCase(editingCase?.id === c.id ? null : c)} className="text-xs text-blue-400 hover:underline px-2">Edit</button>
                <button onClick={() => setNewItemCaseId(newItemCaseId === c.id ? null : c.id)} className="text-xs text-zen-green hover:underline px-2">+ Add Item</button>
                <button onClick={() => { if (confirm('Delete this case?')) deleteCase.mutate(c.id); }} className="text-xs text-red-400 hover:underline px-2">Delete</button>
              </div>
            </div>

            {editingCase?.id === c.id && (
              <div className="bg-zen-darker/30 rounded-xl p-4 mb-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                  <input placeholder="Name" defaultValue={c.name} onChange={(e) => setEditingCase({ ...editingCase, name: e.target.value })} className="input-field text-sm" />
                  <input placeholder="Description" defaultValue={c.description || ''} onChange={(e) => setEditingCase({ ...editingCase, description: e.target.value })} className="input-field text-sm" />
                  <input type="number" placeholder="Price" defaultValue={c.price} onChange={(e) => setEditingCase({ ...editingCase, price: parseFloat(e.target.value) })} className="input-field text-sm" />
                  <input type="color" defaultValue={c.color} onChange={(e) => setEditingCase({ ...editingCase, color: e.target.value })} className="input-field text-sm h-[42px] p-1 cursor-pointer" />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <button onClick={() => updateCase.mutate(editingCase)} className="bg-zen-green text-zen-dark px-4 py-2 rounded-xl text-sm font-medium hover:bg-zen-green-light transition-all">Save</button>
                    <label className="flex items-center gap-2 text-sm ml-2">
                      <input type="checkbox" checked={editingCase.active} onChange={(e) => setEditingCase({ ...editingCase, active: e.target.checked })} className="accent-zen-green" /> Active
                    </label>
                  </div>
                </div>
              </div>
            )}

            {newItemCaseId === c.id && (
              <div className="bg-zen-darker/30 rounded-xl p-4 mb-4">
                <h4 className="text-sm font-medium mb-3">Add Item to {c.name}</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
                  <input placeholder="Item name" value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} className="input-field text-sm" />
                  <select value={itemForm.rarity} onChange={(e) => setItemForm({ ...itemForm, rarity: e.target.value })} className="input-field text-sm">
                    {RARITY_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <input type="number" placeholder="Value ($)" value={itemForm.value} onChange={(e) => setItemForm({ ...itemForm, value: e.target.value })} className="input-field text-sm" />
                  <input type="number" placeholder="Weight" value={itemForm.weight} onChange={(e) => setItemForm({ ...itemForm, weight: e.target.value })} className="input-field text-sm" />
                </div>
                <ImageUpload currentUrl={itemForm.imageUrl || null} onUpload={(url) => setItemForm({ ...itemForm, imageUrl: url })} />
                <div className="flex gap-2 mt-3">
                  <button onClick={() => createItem.mutate({ ...itemForm, caseId: c.id, value: parseFloat(itemForm.value), weight: parseFloat(itemForm.weight) })} className="bg-zen-green text-zen-dark px-4 py-2 rounded-xl text-sm font-medium hover:bg-zen-green-light transition-all">Add Item</button>
                  <button onClick={() => { setNewItemCaseId(null); setItemForm({ name: '', rarity: 'COMMON', value: '', weight: '', imageUrl: '' }); }} className="btn-ghost text-sm">Cancel</button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {c.items.map((item: any) => (
                <div key={item.id} className="rounded-xl bg-zen-darker/30 p-3">
                  {editingItem?.id === item.id ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <input defaultValue={item.name} onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })} className="input-field text-sm flex-1" />
                        <select defaultValue={item.rarity} onChange={(e) => setEditingItem({ ...editingItem, rarity: e.target.value })} className="input-field text-sm w-28">
                          {RARITY_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                        <input type="number" defaultValue={item.value} onChange={(e) => setEditingItem({ ...editingItem, value: parseFloat(e.target.value) })} className="input-field text-sm w-24" />
                        <input type="number" defaultValue={item.weight} onChange={(e) => setEditingItem({ ...editingItem, weight: parseFloat(e.target.value) })} className="input-field text-sm w-24" />
                      </div>
                      <div className="flex items-center justify-between">
                        <ImageUpload currentUrl={editingItem.imageUrl || null} onUpload={(url) => setEditingItem({ ...editingItem, imageUrl: url })} />
                        <div className="flex gap-2">
                          <button onClick={() => updateItem.mutate(editingItem)} className="text-xs text-zen-green hover:underline font-medium">Save</button>
                          <button onClick={() => setEditingItem(null)} className="text-xs text-zen-foreground-muted hover:underline">Cancel</button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-zen-darker/50 flex items-center justify-center overflow-hidden">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-0.5" />
                            ) : (
                              <span className="text-xs font-medium text-zen-foreground-muted">{item.name.charAt(0)}</span>
                            )}
                          </div>
                          <span className="text-sm">{item.name}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                            item.rarity === 'COMMON' ? 'bg-gray-500/20 text-gray-400' :
                            item.rarity === 'UNCOMMON' ? 'bg-green-500/20 text-green-400' :
                            item.rarity === 'RARE' ? 'bg-blue-500/20 text-blue-400' :
                            item.rarity === 'EPIC' ? 'bg-purple-500/20 text-purple-400' :
                            item.rarity === 'LEGENDARY' ? 'bg-orange-500/20 text-orange-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>{item.rarity}</span>
                          <span className="text-xs text-zen-foreground-muted">${item.value} &middot; w:{item.weight}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setEditingItem(item)} className="text-xs text-blue-400 hover:underline">Edit</button>
                          <button onClick={() => setExpandedDeliverables(expandedDeliverables === item.id ? null : item.id)} className="text-xs text-purple-400 hover:underline">
                            Deliverables
                          </button>
                          <button onClick={() => { if (confirm('Delete item?')) deleteItem.mutate(item.id); }} className="text-xs text-red-400 hover:underline">Del</button>
                        </div>
                      </div>
                      <AnimatePresence>
                        {expandedDeliverables === item.id && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            <DeliverablesManager itemId={item.id} itemName={item.name} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
