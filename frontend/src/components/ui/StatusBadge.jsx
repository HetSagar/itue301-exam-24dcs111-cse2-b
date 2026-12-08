const colors = {
  booked: 'bg-blue-50 text-blue-700 ring-blue-200',
  'in-transit': 'bg-orange-50 text-orange-700 ring-orange-200',
  'out-for-delivery': 'bg-purple-50 text-purple-700 ring-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-gray-100 text-gray-600 ring-gray-200'
};

export default function StatusBadge({ status }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${colors[status] || colors.cancelled}`}>{status?.replaceAll('-', ' ')}</span>;
}
