import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  listMailPlans,
  createMailPlan,
  duplicateMailPlan,
  deleteMailPlan,
  updateMailPlan,
  triggerMailPlan,
} from '../api/mailPlans';

export default function MailPlanList() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  const fetchPlans = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listMailPlans();
      setPlans(data);
    } catch (e) {
      setError(e.response?.data?.error ?? 'Could not load plans.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const createNew = async () => {
    setError('');
    try {
      const plan = await createMailPlan({ name: 'New Mail Plan', status: 'draft' });
      setPlans((p) => [plan, ...p]);
      navigate(`/builder/${plan.id}`);
    } catch (e) {
      setError(e.response?.data?.error ?? 'Could not create plan.');
    }
  };

  const duplicate = async (id) => {
    setError('');
    try {
      const plan = await duplicateMailPlan(id);
      setPlans((p) => [plan, ...p]);
    } catch (e) {
      setError(e.response?.data?.error ?? 'Could not duplicate.');
    }
  };

  const remove = async (id) => {
    setError('');
    try {
      await deleteMailPlan(id);
      setPlans((p) => p.filter((x) => x.id !== id));
      setDeleteId(null);
    } catch (e) {
      setError(e.response?.data?.error ?? 'Could not delete.');
    }
  };

  const startEdit = (plan) => {
    setEditingId(plan.id);
    setEditName(plan.name);
  };

  const saveRename = async () => {
    if (!editingId) return;
    setError('');
    try {
      await updateMailPlan(editingId, { name: editName });
      setPlans((p) => p.map((x) => (x.id === editingId ? { ...x, name: editName } : x)));
      setEditingId(null);
    } catch (e) {
      setError(e.response?.data?.error ?? 'Could not update name.');
    }
  };

  const triggerNow = async (id) => {
    setError('');
    try {
      const { sent } = await triggerMailPlan(id);
      setSuccessMsg(`Sent to ${sent} recipient(s).`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e) {
      setError(e.response?.data?.error ?? 'Trigger failed.');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const next = currentStatus === 'active' ? 'draft' : 'active';
    setError('');
    try {
      await updateMailPlan(id, { status: next });
      setPlans((p) => p.map((x) => (x.id === id ? { ...x, status: next } : x)));
    } catch (e) {
      setError(e.response?.data?.error ?? 'Could not update status.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <span className="text-slate-500 text-sm">Loading plans…</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Mail Plans</h1>
          <p className="text-slate-500 text-sm mt-0.5">Create and schedule automated email flows.</p>
        </div>
        <button type="button" onClick={createNew} className="btn-primary shrink-0">
          New plan
        </button>
      </div>

      {error && (
        <div className="mb-4 text-sm text-rose-700 bg-rose-50 border border-rose-100 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="mb-4 text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 px-4 py-3 rounded-lg">
          {successMsg}
        </div>
      )}

      {plans.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-slate-500 mb-4">No mail plans yet.</p>
          <button type="button" onClick={createNew} className="btn-primary">
            Create your first plan
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="text-left py-3.5 px-4 font-medium text-slate-700">Name</th>
                  <th className="text-left py-3.5 px-4 font-medium text-slate-700">Subject</th>
                  <th className="text-left py-3.5 px-4 font-medium text-slate-700">Schedule</th>
                  <th className="text-left py-3.5 px-4 font-medium text-slate-700">Status</th>
                  <th className="text-right py-3.5 px-4 font-medium text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => (
                  <tr
                    key={plan.id}
                    className="border-b border-slate-100 last:border-0 table-row-hover transition-colors"
                  >
                    <td className="py-3 px-4">
                      {editingId === plan.id ? (
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onBlur={saveRename}
                          onKeyDown={(e) => e.key === 'Enter' && saveRename()}
                          className="border border-slate-200 rounded-lg px-2.5 py-1.5 w-48 text-sm focus:input-focus"
                          autoFocus
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate(`/builder/${plan.id}`)}
                          className="font-medium text-teal-600 hover:text-teal-700 hover:underline text-left"
                        >
                          {plan.name}
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{plan.subject || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{plan.schedule ? String(plan.schedule) : '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          plan.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {plan.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex flex-wrap justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/builder/${plan.id}`)}
                          className="btn-ghost"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStatus(plan.id, plan.status)}
                          className="btn-ghost"
                        >
                          {plan.status === 'active' ? 'Pause' : 'Activate'}
                        </button>
                        <button type="button" onClick={() => triggerNow(plan.id)} className="btn-ghost">
                          Send now
                        </button>
                        <button type="button" onClick={() => startEdit(plan)} className="btn-ghost">
                          Rename
                        </button>
                        <button type="button" onClick={() => duplicate(plan.id)} className="btn-ghost">
                          Duplicate
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(plan.id)}
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-lg px-3 py-2 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-30 p-4">
          <div className="card p-6 max-w-sm w-full shadow-soft-lg">
            <p className="text-slate-700 mb-5">Delete this mail plan? This can&apos;t be undone.</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteId(null)} className="btn-ghost">
                Cancel
              </button>
              <button type="button" onClick={() => remove(deleteId)} className="btn-danger">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
