import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, PackageSearch, Search } from 'lucide-react';
import api from '../api/axiosInstance.js';
import ParcelCard from '../components/ParcelCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import SkeletonLoader from '../components/ui/SkeletonLoader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const filters = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancelling, setCancelling] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/parcels/my').then(({ data }) => setParcels(data.parcels))
      .catch((requestError) => {
        if (requestError.response?.status === 401) { logout(); navigate('/', { replace: true }); }
        else setError('Unable to load your parcels. Please try again.');
      }).finally(() => setLoading(false));
  }, [logout, navigate]);

  const visibleParcels = useMemo(() => {
    const query = search.trim().toLowerCase();
    return parcels.filter((parcel) => {
      const matchesStatus = filter === 'all' || parcel.status === filter;
      const matchesSearch = !query || [parcel.trackingId, parcel.destinationCity].some((value) => value?.toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [parcels, filter, search]);
  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;
    setActionError(''); setCancelling(trackingId);
    try {
      const { data } = await api.patch(`/parcels/${parcel._id}/cancel`);
      setParcels((current) => current.map((item) => item._id === parcel._id ? { ...item, ...data.parcel } : item));
    } catch (requestError) { setActionError(requestError.response?.data?.message || 'Could not cancel this parcel. Try again.'); }
    finally { setCancelling(''); }
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[.16em] text-moss">YOUR SHIPMENTS</p><h1 className="display-font mt-3 text-4xl font-extrabold tracking-[-.04em]">Every parcel, <span className="text-moss">in view.</span></h1><p className="mt-2 text-ink/55">Follow a delivery from the hub all the way to its destination.</p></div><Link to="/book" className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 font-semibold text-white transition hover:bg-moss">Book a parcel <ArrowRight size={16} /></Link></div>
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><label className="block w-full text-sm font-semibold sm:max-w-xs">Filter by status<select className="field mt-2 capitalize" aria-label="Filter parcels by status" value={filter} onChange={(event) => setFilter(event.target.value)}>{filters.map((option) => <option key={option} value={option}>{option === 'all' ? 'All' : option.replaceAll('-', ' ')}</option>)}</select></label><div className="flex w-full flex-col gap-3 sm:max-w-sm sm:flex-row sm:items-center"><label className="relative block w-full"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" /><input className="field field-with-leading-icon" type="text" inputMode="search" aria-label="Search parcels" placeholder="Search tracking ID or destination" value={search} onChange={(event) => setSearch(event.target.value)} /></label><span className="shrink-0 text-sm text-ink/45">{visibleParcels.length} of {parcels.length}</span></div></div>
      {actionError && <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{actionError}</p>}
      {loading ? <div className="mt-7 space-y-3"><LoadingSpinner label="Loading your parcels" /><SkeletonLoader rows={3} /></div> : error ? <div role="alert" className="surface mt-7 rounded-3xl p-8 text-center text-rose-800">{error}</div> : visibleParcels.length ? <motion.div layout className="mt-6 grid gap-4 md:grid-cols-2">{visibleParcels.map((parcel) => <div key={parcel._id} className="relative"><ParcelCard trackingId={parcel.trackingId} destinationCity={parcel.destinationCity} weightKg={parcel.weightKg} serviceType={parcel.serviceType} status={parcel.status} charge={parcel.charge} statusHistory={parcel.statusHistory} onCancel={cancelParcel} />{cancelling === parcel.trackingId && <div className="absolute inset-0 grid place-items-center rounded-3xl bg-white/70"><LoadingSpinner label="Cancelling parcel" small /></div>}</div>)}</motion.div> : <AnimatePresence mode="wait"><motion.div key="empty" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="surface mt-7 rounded-[2rem] px-6 py-14 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sage text-moss"><PackageSearch size={24} /></span><h2 className="display-font mt-5 text-xl font-extrabold">{parcels.length ? 'No parcels match your search.' : 'Your parcel list is clear.'}</h2><p className="mt-2 text-sm text-ink/55">{parcels.length ? 'Try another tracking ID, destination, or status.' : 'Book a delivery and it’ll show up here.'}</p>{parcels.length ? <button onClick={() => { setSearch(''); setFilter('all'); }} className="mt-5 font-bold text-moss">Clear search and filters</button> : <Link to="/book" className="mt-5 inline-flex items-center gap-2 font-bold text-moss">Book your first parcel <ArrowRight size={15} /></Link>}</motion.div></AnimatePresence>}
    </main>
  );
}
