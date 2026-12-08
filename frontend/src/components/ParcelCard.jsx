import { motion } from 'motion/react';
import { ArrowUpRight, MapPin, Scale, Tag } from 'lucide-react';
import { formatCurrency } from '../lib/utils.js';
import StatusTimeline from './ui/StatusTimeline.jsx';
import StatusProgress from './ui/StatusProgress.jsx';

const statusColors = {
  booked: 'bg-blue-50 text-blue-700 ring-blue-200',
  'in-transit': 'bg-orange-50 text-orange-700 ring-orange-200',
  'out-for-delivery': 'bg-purple-50 text-purple-700 ring-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-gray-100 text-gray-600 ring-gray-200'
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, statusHistory = [], onCancel }) {
  return (
    <motion.article layout whileHover={{ y: -3 }} className="surface rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-ink/40">Tracking number</p><h3 className="display-font mt-1 text-lg font-extrabold tracking-tight">{trackingId}</h3></div>
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusColors[status] || statusColors.cancelled}`}>{status?.replaceAll('-', ' ')}</span>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="col-span-2"><p className="text-xs text-ink/45">Destination</p><p className="mt-1 flex items-center gap-1.5 font-semibold"><MapPin size={15} className="text-moss" />{destinationCity}</p></div>
        <div><p className="text-xs text-ink/45">Weight</p><p className="mt-1 flex items-center gap-1.5 font-semibold"><Scale size={15} className="text-moss" />{weightKg} kg</p></div>
        <div><p className="text-xs text-ink/45">Charge</p><p className="mt-1 font-semibold">{formatCurrency(charge)}</p></div>
      </div>
      <div className="mt-6"><StatusProgress status={status} /></div>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <span className="inline-flex items-center gap-1.5 text-sm capitalize text-ink/65"><Tag size={14} />{serviceType}{serviceType === 'express' && <span className="ml-1 rounded-full bg-lime px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-ink">EXPRESS</span>}</span>
        {status === 'booked' && <button onClick={() => onCancel(trackingId)} className="inline-flex items-center gap-1 text-sm font-semibold text-rose-700 hover:text-rose-900">Cancel <ArrowUpRight size={14} /></button>}
      </div>
      <details className="mt-4 border-t border-line pt-3">
        <summary className="cursor-pointer text-sm font-semibold text-moss">Delivery timeline <span className="font-normal text-ink/45">({statusHistory.length} updates)</span></summary>
        <div className="py-4 pl-1"><StatusTimeline history={statusHistory} /></div>
      </details>
    </motion.article>
  );
}
