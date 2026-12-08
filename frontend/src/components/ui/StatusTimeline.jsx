import { Clock3 } from 'lucide-react';

function formatTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Time unavailable';
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export default function StatusTimeline({ history = [] }) {
  if (!history.length) return <p className="text-sm text-ink/50">No status history is available yet.</p>;

  return <ol className="ml-1 space-y-4 border-l border-line pl-5">
    {history.map((event, index) => <li key={`${event.status}-${event.timestamp}-${index}`} className="relative">
      <span className={`absolute -left-[25px] top-1 h-3 w-3 rounded-full ring-4 ring-white ${index === history.length - 1 ? 'bg-moss' : 'bg-sage ring-1 ring-line'}`} />
      <p className="text-sm font-semibold capitalize text-ink">{event.status?.replaceAll('-', ' ')}</p>
      <p className="mt-0.5 flex items-center gap-1 text-xs text-ink/45"><Clock3 size={12} />{formatTimestamp(event.timestamp)}</p>
    </li>)}
  </ol>;
}
