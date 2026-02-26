import { useState, useEffect } from 'react';
import { listRecipients } from '../api/recipients';

const TRIGGERS = [
  { value: 'on_signup', label: 'On signup' },
  { value: 'after_1_day', label: 'After 1 day' },
  { value: 'on_button_click', label: 'On button click' },
  { value: 'scheduled', label: 'Scheduled time' },
];

export default function NodeConfigPanel({ node, onUpdate, onClose }) {
  const [trigger, setTrigger] = useState(node?.data?.trigger ?? 'on_signup');
  const [subject, setSubject] = useState(node?.data?.subject ?? '');
  const [body, setBody] = useState(node?.data?.body ?? '');
  const [recipientFilterTag, setRecipientFilterTag] = useState(node?.data?.recipientFilterTag ?? '');
  const [scheduledTime, setScheduledTime] = useState(node?.data?.scheduledTime ?? '');
  const [recipientCount, setRecipientCount] = useState(null);
  const [tags, setTags] = useState([]);

  useEffect(() => {
    if (!node) return;
    setTrigger(node.data?.trigger ?? 'on_signup');
    setSubject(node.data?.subject ?? '');
    setBody(node.data?.body ?? '');
    setRecipientFilterTag(node.data?.recipientFilterTag ?? '');
    setScheduledTime(node.data?.scheduledTime ?? '');
  }, [node?.id]);

  useEffect(() => {
    let cancelled = false;
    listRecipients()
      .then((list) => {
        const tagSet = new Set();
        list.forEach((r) => (r.tags || []).forEach((t) => tagSet.add(t)));
        if (!cancelled) setTags([...tagSet].sort());
      })
      .catch(() => {
        if (!cancelled) setTags([]);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!recipientFilterTag) {
      setRecipientCount(null);
      return;
    }
    let cancelled = false;
    listRecipients({ tag: recipientFilterTag })
      .then((list) => { if (!cancelled) setRecipientCount(list.length); })
      .catch(() => { if (!cancelled) setRecipientCount(null); });
    return () => { cancelled = true; };
  }, [recipientFilterTag]);

  const apply = () => {
    onUpdate({
      trigger,
      subject,
      body,
      recipientFilterTag: recipientFilterTag || undefined,
      scheduledTime: trigger === 'scheduled' ? scheduledTime : undefined,
    });
  };

  if (!node) return null;

  return (
    <div className="absolute top-4 right-4 w-80 card shadow-soft-lg z-20 overflow-hidden">
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/80">
        <span className="font-medium text-slate-800">Edit step</span>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 rounded p-1 transition-colors"
          aria-label="Close"
        >
          ✕
        </button>
      </div>
      <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Trigger</label>
          <select
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:input-focus bg-white"
          >
            {TRIGGERS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        {trigger === 'scheduled' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Scheduled time</label>
            <input
              type="datetime-local"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:input-focus"
            />
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:input-focus"
            placeholder="Email subject"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:input-focus resize-y"
            placeholder="Plain text body"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Recipients (by tag)</label>
          <select
            value={recipientFilterTag}
            onChange={(e) => setRecipientFilterTag(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 focus:input-focus bg-white"
          >
            <option value="">All recipients</option>
            {tags.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {recipientCount != null && (
            <p className="text-xs text-slate-500 mt-1">{recipientCount} recipient(s)</p>
          )}
        </div>
      </div>
      <div className="p-4 border-t border-slate-200 bg-slate-50/50">
        <button type="button" onClick={apply} className="btn-primary w-full">
          Apply
        </button>
      </div>
    </div>
  );
}
