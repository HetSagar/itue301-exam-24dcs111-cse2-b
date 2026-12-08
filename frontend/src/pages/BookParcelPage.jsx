import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Boxes, CheckCircle2, MapPin, PackagePlus, Sparkles } from 'lucide-react';
import api from '../api/axiosInstance.js';
import { formatCurrency } from '../lib/utils.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const charge = Math.round((50 + 20 * Number(weightKg || 0)) * (serviceType === 'express' ? 1.5 : 1));

  useEffect(() => {
    api.get('/hubs').then(({ data }) => {
      const availableHubs = data.hubs.filter((hub) => hub.isOperational);
      setHubs(availableHubs);
      setOriginHubId(availableHubs[0]?._id || '');
    }).catch(() => setError('We could not load origin hubs. Please refresh and try again.')).finally(() => setLoading(false));
  }, []);

  async function submit(event) {
    event.preventDefault(); setError(''); setTrackingId(''); setSubmitting(true);
    try {
      const { data } = await api.post('/parcels', { originHubId, destinationCity, weightKg: Number(weightKg), serviceType });
      setTrackingId(data.parcel.trackingId);
      setDestinationCity('');
    } catch (requestError) { setError(requestError.response?.data?.message || 'We could not book your parcel. Please try again.'); }
    finally { setSubmitting(false); }
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div className="grid gap-8 lg:grid-cols-[1fr_.8fr]">
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-flex items-center gap-2 rounded-full bg-sage px-3 py-1.5 text-xs font-bold text-moss"><PackagePlus size={14} /> NEW SHIPMENT</div>
          <h1 className="display-font mt-5 text-4xl font-extrabold tracking-[-.04em] sm:text-5xl">Let’s get it <span className="text-moss">moving.</span></h1>
          <p className="mt-3 max-w-lg text-ink/55">Tell us where it’s going. We’ll take care of the rest.</p>
          <form onSubmit={submit} className="surface mt-8 rounded-[2rem] p-6 sm:p-8">
            <div className="flex items-center gap-3 border-b border-line pb-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sage text-moss"><MapPin size={18} /></span><div><h2 className="font-bold">Parcel details</h2><p className="text-xs text-ink/45">All fields are required to calculate your quote.</p></div></div>
            {loading ? <div className="py-8"><LoadingSpinner label="Finding nearby hubs" /></div> : <div className="mt-6 space-y-5">
              <label className="block text-sm font-semibold">Origin hub<select required className="field mt-2" value={originHubId} onChange={(event) => setOriginHubId(event.target.value)}><option value="" disabled>Select an operational hub</option>{hubs.map((hub) => <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>)}</select></label>
              <label className="block text-sm font-semibold">Destination city<input required className="field mt-2" placeholder="Where should we deliver?" value={destinationCity} onChange={(event) => setDestinationCity(event.target.value)} /></label>
              <div className="grid gap-5 sm:grid-cols-2"><label className="block text-sm font-semibold">Weight in kg<input required className="field mt-2" type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} /></label><label className="block text-sm font-semibold">Service speed<select className="field mt-2" value={serviceType} onChange={(event) => setServiceType(event.target.value)}><option value="standard">Standard delivery</option><option value="express">Express delivery</option></select></label></div>
            </div>}
            {error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
            {trackingId && <div role="status" className="mt-5 flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-900"><CheckCircle2 className="mt-0.5 shrink-0" size={19} /><div><p className="font-bold">Your parcel is booked!</p><p className="mt-1 text-sm">Tracking number: <strong>{trackingId}</strong></p></div></div>}
            <button type="submit" disabled={loading || submitting || !hubs.length} className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 font-semibold text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-50">{submitting ? <LoadingSpinner label="Booking parcel" small /> : <>Confirm booking <ArrowRight size={17} /></>}</button>
          </form>
        </motion.section>
        <motion.aside initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .12 }} className="space-y-5 lg:pt-14">
          <div className="relative overflow-hidden rounded-[2rem] bg-ink p-7 text-white sm:p-9"><div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-moss/50 blur-2xl" /><div className="relative"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-lime"><Sparkles size={22} /></span><div className="mt-7 flex flex-wrap items-baseline gap-x-3"><p className="text-sm font-medium text-white/55">Estimated charge:</p><p className="display-font text-5xl font-extrabold tracking-tight text-lime">{formatCurrency(charge)}</p></div><p className="mt-4 max-w-xs text-sm leading-6 text-white/60">Your price updates as you choose the parcel weight and service speed.</p><div className="mt-7 border-t border-white/15 pt-5 text-sm text-white/65">Base ₹50 + ₹20 per kg{serviceType === 'express' && <span className="mt-1 block text-lime">Express service · 1.5× rate</span>}</div></div></div>
          <div className="surface rounded-[2rem] p-6"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sage text-moss"><Boxes size={18} /></span><div><h3 className="font-bold">A good journey starts here</h3><p className="text-sm text-ink/50">Every parcel gets its own tracking ID.</p></div></div><div className="mt-5 flex gap-2">{['Booked', 'In transit', 'Delivered'].map((status, index) => <div key={status} className="flex-1"><div className={`mb-2 h-1 rounded-full ${index === 0 ? 'bg-moss' : 'bg-line'}`} /><span className="text-[11px] text-ink/50">{status}</span></div>)}</div></div>
        </motion.aside>
      </div>
    </main>
  );
}
