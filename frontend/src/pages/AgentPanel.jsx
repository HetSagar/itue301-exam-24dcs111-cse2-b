import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MapPin, PackageCheck, RefreshCw, Search, Warehouse } from 'lucide-react';
import api from '../api/axiosInstance.js';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import StatusTimeline from '../components/ui/StatusTimeline.jsx';
import StatusProgress from '../components/ui/StatusProgress.jsx';

const nextStatus = { booked: 'in-transit', 'in-transit': 'out-for-delivery', 'out-for-delivery': 'delivered' };
const nextLabel = { booked: 'Mark in transit', 'in-transit': 'Mark out for delivery', 'out-for-delivery': 'Mark delivered' };
const statusFilters = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];
const statusSummary = [
  { key: 'booked', label: 'Booked', dot: 'bg-blue-500' },
  { key: 'in-transit', label: 'In transit', dot: 'bg-orange-500' },
  { key: 'out-for-delivery', label: 'Out for delivery', dot: 'bg-purple-500' },
  { key: 'delivered', label: 'Delivered', dot: 'bg-emerald-500' },
  { key: 'cancelled', label: 'Cancelled', dot: 'bg-gray-400' }
];

export default function AgentPanel() {
  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  async function load() {
    setMessage('');
    const [hubResponse, parcelResponse] = await Promise.all([api.get('/hubs'), api.get('/parcels/agent')]);
    setHubs(hubResponse.data.hubs);
    setParcels(parcelResponse.data.parcels);
  }
  useEffect(() => {
    load().catch(() => setMessage('Could not load agent operations. Please refresh and try again.'))
      .finally(() => setLoading(false));
  }, []);

  async function toggleHub(hub) {
    setBusy(hub._id); setMessage('');
    try { const { data } = await api.patch(`/hubs/${hub._id}`); setHubs((current) => current.map((item) => item._id === hub._id ? data.hub : item)); }
    catch (error) { setMessage(error.response?.data?.message || 'Could not update hub availability.'); }
    finally { setBusy(''); }
  }

  async function advanceParcel(parcel) {
    setBusy(parcel._id); setMessage('');
    try { const { data } = await api.patch(`/parcels/${parcel._id}/status`, { status: nextStatus[parcel.status] }); setParcels((current) => current.map((item) => item._id === parcel._id ? data.parcel : item)); }
    catch (error) { setMessage(error.response?.data?.message || 'Could not advance parcel status.'); }
    finally { setBusy(''); }
  }

  async function refresh() {
    setLoading(true);
    try { await load(); }
    catch (error) { setMessage(error.response?.data?.message || 'Could not refresh agent operations.'); }
    finally { setLoading(false); }
  }

  const visibleParcels = useMemo(() => {
    const query = search.trim().toLowerCase();
    return parcels.filter((parcel) => {
      const matchesStatus = statusFilter === 'all' || parcel.status === statusFilter;
      const matchesSearch = !query || [parcel.trackingId, parcel.destinationCity, parcel.originHubId?.city, parcel.originHubId?.name]
        .some((value) => value?.toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [parcels, search, statusFilter]);
  const statusCounts = useMemo(() => parcels.reduce((counts, parcel) => {
    counts[parcel.status] = (counts[parcel.status] || 0) + 1;
    return counts;
  }, {}), [parcels]);

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[.16em] text-moss">OPERATIONS</p><h1 className="display-font mt-3 text-4xl font-extrabold tracking-[-.04em]">Agent <span className="text-moss">desk.</span></h1><p className="mt-2 text-ink/55">Keep hubs open and parcels moving along their route.</p></div><button onClick={refresh} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold disabled:opacity-50"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</button></div>
      {message && <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{message}</p>}
      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" aria-label="Parcel counts by status">{statusSummary.map((item) => <button key={item.key} type="button" aria-pressed={statusFilter === item.key} onClick={() => setStatusFilter((current) => current === item.key ? 'all' : item.key)} className={`surface rounded-2xl p-4 text-left transition hover:-translate-y-0.5 ${statusFilter === item.key ? 'ring-2 ring-moss' : ''}`}><span className="flex items-center gap-2 text-xs font-semibold text-ink/55"><span className={`h-2 w-2 rounded-full ${item.dot}`} />{item.label}</span><span className="display-font mt-2 block text-2xl font-extrabold">{loading ? '—' : statusCounts[item.key] || 0}</span></button>)}</section>
      <section className="mt-8"><div className="mb-4 flex items-center justify-between"><h2 className="display-font text-xl font-extrabold">Hub availability</h2><span className="text-sm text-ink/45">{hubs.length} hubs</span></div><div className="grid gap-4 md:grid-cols-2">{hubs.map((hub, index) => <motion.article key={hub._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .05 }} className="surface flex items-center justify-between gap-4 rounded-3xl p-5"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-sage text-moss"><Warehouse size={19} /></span><div><h3 className="font-bold">{hub.name}</h3><p className="text-sm text-ink/50">{hub.city} · {hub.pincode}</p></div></div><button disabled={busy === hub._id} onClick={() => toggleHub(hub)} className={`rounded-full px-4 py-2 text-sm font-bold transition disabled:opacity-50 ${hub.isOperational ? 'bg-emerald-50 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>{busy === hub._id ? 'Saving…' : hub.isOperational ? 'Operational' : 'Closed'}</button></motion.article>)}</div></section>
      <section className="mt-10"><div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="display-font text-xl font-extrabold">Parcel status</h2><p className="mt-1 text-sm text-ink/50">Search shipments, inspect their timeline, and advance delivery status.</p></div><span className="text-sm text-ink/45">Showing {visibleParcels.length} of {parcels.length}</span></div>
        <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]"><label className="relative block"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" /><input className="field field-with-leading-icon" type="text" inputMode="search" aria-label="Search agent parcel queue" placeholder="Search tracking ID, city, or hub" value={search} onChange={(event) => setSearch(event.target.value)} /></label><select className="field" aria-label="Filter parcels by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>{statusFilters.map((status) => <option key={status} value={status}>{status === 'all' ? 'All' : status.replaceAll('-', ' ')}</option>)}</select></div>
        {loading ? <div className="surface rounded-3xl p-8 text-center text-sm text-ink/55">Loading parcel queue…</div> : visibleParcels.length ? <div className="grid gap-4 lg:grid-cols-2">{visibleParcels.map((parcel, index) => <motion.article key={parcel._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * .035 }} className="surface rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sage text-moss"><PackageCheck size={18} /></span><div><p className="text-[11px] font-bold uppercase tracking-[.14em] text-ink/40">Tracking number</p><h3 className="mt-0.5 font-extrabold">{parcel.trackingId}</h3></div></div><StatusBadge status={parcel.status} /></div>
          <div className="mt-5"><StatusProgress status={parcel.status} /></div>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div><p className="text-xs text-ink/45">Destination</p><p className="mt-1 flex items-center gap-1 font-semibold"><MapPin size={14} className="text-moss" />{parcel.destinationCity}</p></div><div><p className="text-xs text-ink/45">Origin hub</p><p className="mt-1 font-semibold">{parcel.originHubId?.city || 'Hub'}{parcel.originHubId?.name ? ` · ${parcel.originHubId.name}` : ''}</p></div><div><p className="text-xs text-ink/45">Weight</p><p className="mt-1 font-semibold">{parcel.weightKg} kg</p></div><div><p className="text-xs text-ink/45">Service</p><p className="mt-1 font-semibold capitalize">{parcel.serviceType}</p></div></div>
          <details className="mt-5 border-t border-line pt-3"><summary className="cursor-pointer text-sm font-semibold text-moss">Status history <span className="font-normal text-ink/45">({parcel.statusHistory?.length || 0} updates)</span></summary><div className="py-4 pl-1"><StatusTimeline history={parcel.statusHistory || []} /></div></details>
          {nextStatus[parcel.status] ? <button onClick={() => advanceParcel(parcel)} disabled={busy === parcel._id} className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-moss disabled:opacity-50">{busy === parcel._id ? 'Updating…' : nextLabel[parcel.status]} <ArrowRight size={14} /></button> : <p className="mt-5 text-xs font-medium text-ink/45">{parcel.status === 'cancelled' ? 'This parcel was cancelled.' : 'Delivery complete.'}</p>}
        </motion.article>)}</div> : <div className="surface rounded-3xl px-6 py-10 text-center"><PackageCheck size={24} className="mx-auto text-moss" /><h3 className="mt-3 font-bold">{parcels.length ? 'No parcels match these filters' : 'No parcels in the queue yet'}</h3><p className="mt-1 text-sm text-ink/50">{parcels.length ? 'Try another tracking ID, city, hub, or status.' : 'New customer bookings will appear here with their current status.'}</p></div>}
      </section>
    </main>
  );
}
