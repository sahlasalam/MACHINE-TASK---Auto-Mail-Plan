import { useState, useEffect } from 'react';
import { listRecipients, createRecipient } from '../api/recipients';

export default function Recipients() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [tags, setTags] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = tagFilter ? { tag: tagFilter } : {};
      const data = await listRecipients(params);
      setList(data);
    } catch (e) {
      setError(e.response?.data?.error ?? 'Could not load recipients.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [tagFilter]);

  const addRecipient = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createRecipient({
        email,
        name,
        tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      });
      setEmail('');
      setName('');
      setTags('');
      setShowForm(false);
      load();
    } catch (e) {
      setError(e.response?.data?.error ?? 'Could not add recipient.');
    }
  };

  const allTags = [...new Set(list.flatMap((r) => r.tags || []).concat(tagFilter ? [tagFilter] : []))].filter(Boolean).sort();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <span className="text-slate-500 text-sm">Loading recipients…</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Recipients</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage who receives your automated emails.</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:input-focus bg-white"
          >
            <option value="">All tags</option>
            {allTags.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            Add recipient
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 text-sm text-rose-700 bg-rose-50 border border-rose-100 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={addRecipient} className="card p-5 mb-6 space-y-4">
          <h3 className="font-medium text-slate-800">New recipient</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:input-focus"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
              <input
                type="text"
                placeholder="Optional"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:input-focus"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tags</label>
              <input
                type="text"
                placeholder="tag1, tag2"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:input-focus"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">
              Cancel
            </button>
          </div>
        </form>
      )}

      {list.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-slate-500">No recipients yet. Add some to use in your mail plan filters.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="text-left py-3.5 px-4 font-medium text-slate-700">Email</th>
                  <th className="text-left py-3.5 px-4 font-medium text-slate-700">Name</th>
                  <th className="text-left py-3.5 px-4 font-medium text-slate-700">Tags</th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 last:border-0 table-row-hover">
                    <td className="py-3 px-4 font-medium text-slate-800">{r.email}</td>
                    <td className="py-3 px-4 text-slate-600">{r.name || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{(r.tags || []).join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
