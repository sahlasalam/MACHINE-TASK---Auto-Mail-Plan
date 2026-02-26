import { memo } from 'react';
import { Handle, Position } from 'reactflow';

const TRIGGER_LABELS = {
  on_signup: 'On signup',
  after_1_day: 'After 1 day',
  on_button_click: 'On button click',
  scheduled: 'Scheduled',
};

function SendEmailNode({ data, selected }) {
  const trigger = data?.trigger ?? 'on_signup';
  const subject = data?.subject || '(No subject)';

  return (
    <div
      className={`px-4 py-3 rounded-xl border-2 min-w-[200px] bg-white shadow-soft transition-shadow ${
        selected ? 'border-teal-500 shadow-soft-lg ring-2 ring-teal-500/20' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <Handle type="target" position={Position.Top} className="!w-2.5 !h-2.5 !bg-teal-500 !border-2 !border-white" />
      <div className="font-semibold text-slate-800">Send email</div>
      <div className="text-xs text-teal-600 mt-0.5 font-medium">{TRIGGER_LABELS[trigger] || trigger}</div>
      <div className="text-xs text-slate-500 truncate mt-0.5" title={subject}>{subject}</div>
      <Handle type="source" position={Position.Bottom} className="!w-2.5 !h-2.5 !bg-teal-500 !border-2 !border-white" />
    </div>
  );
}

export default memo(SendEmailNode);
