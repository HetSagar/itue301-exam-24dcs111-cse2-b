import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Package, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../api/axiosInstance.js';
import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const benefits = ['Live parcel updates', 'Simple, upfront pricing', 'Care at every handoff'];

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  if (token) return <Navigate to={role === 'agent' || role === 'admin' ? '/agent' : '/my-parcels'} replace />;

  function update(event) { setForm({ ...form, [event.target.name]: event.target.value }); }
  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      if (isRegister) {
        await api.post('/auth/register', form);
        setIsRegister(false);
        setError('Account created. Sign in to book your first parcel.');
      } else {
        const { data } = await api.post('/auth/login', { email: form.email, password: form.password });
        login(data.token, data.customer);
        navigate(data.customer.role === 'agent' || data.customer.role === 'admin' ? '/agent' : '/my-parcels');
      }
    } catch (requestError) { setError(requestError.response?.data?.message || 'We could not reach the service. Please try again.'); }
    finally { setLoading(false); }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-12 px-5 py-12 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-16">
      <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }} className="max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-moss"><Sparkles size={14} /> A smoother way to send</div>
        <h1 className="display-font mt-7 text-5xl font-extrabold leading-[1.05] tracking-[-.055em] sm:text-6xl">A little less<br />shipping <span className="text-moss">stress.</span></h1>
        <p className="mt-6 max-w-md text-lg leading-8 text-ink/60">From the first booking to the final doorstep, keep every delivery moving with confidence.</p>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">{benefits.map((benefit) => <span key={benefit} className="flex items-center gap-2 text-sm font-medium text-ink/65"><Check size={15} className="text-moss" />{benefit}</span>)}</div>
        <div className="mt-12 grid max-w-md grid-cols-3 gap-3">
          {[['01', 'Book'], ['02', 'Follow'], ['03', 'Delivered']].map(([step, label]) => <div key={step} className="rounded-2xl border border-line bg-white/60 p-4"><span className="text-xs font-bold text-moss">STEP {step}</span><p className="mt-2 font-semibold">{label}</p></div>)}
        </div>
      </motion.section>
      <motion.section initial={{ opacity: 0, scale: .98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .45, delay: .1 }} className="surface mx-auto w-full max-w-md rounded-[2rem] p-6 sm:p-9">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-moss"><Package size={22} /></div>
        <p className="text-sm font-semibold text-moss">WELCOME TO SWIFTPARCEL</p>
        <h2 className="display-font mt-2 text-3xl font-extrabold tracking-tight">{isRegister ? 'Create your account' : 'Good to see you.'}</h2>
        <p className="mt-2 text-sm text-ink/55">{isRegister ? 'A few details and you’re ready to ship.' : 'Sign in to manage your deliveries.'}</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <AnimatePresence initial={false}>{isRegister && <motion.div key="extra" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden"><label className="block text-sm font-medium">Full name<input className="field mt-2" name="name" autoComplete="name" placeholder="Your name" value={form.name} onChange={update} required /></label><label className="block text-sm font-medium">Phone <span className="font-normal text-ink/40">(optional)</span><input className="field mt-2" name="phone" autoComplete="tel" placeholder="+91 98765 43210" value={form.phone} onChange={update} /></label></motion.div>}</AnimatePresence>
          <label className="block text-sm font-medium">Email address<input className="field mt-2" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={update} required /></label>
          <label className="block text-sm font-medium">Password<input className="field mt-2" name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} minLength={isRegister ? 8 : undefined} value={form.password} onChange={update} required /></label>
          {error && <p role="alert" className={`rounded-xl px-4 py-3 text-sm ${error.startsWith('Account created') ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>{error}</p>}
          <button type="submit" disabled={loading} className="group flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 font-semibold text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60">{loading ? <LoadingSpinner label="Please wait" small /> : <>{isRegister ? 'Create account' : 'Sign in'}<ArrowRight size={17} className="transition group-hover:translate-x-1" /></>}</button>
        </form>
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-ink/45"><ShieldCheck size={14} />Your account details stay secure.</div>
        <p className="mt-6 text-center text-sm text-ink/55">{isRegister ? 'Already have an account?' : 'New to SwiftParcel?'} <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }} className="font-bold text-moss hover:underline">{isRegister ? 'Sign in' : 'Create account'}</button></p>
      </motion.section>
      <div className="lg:col-span-2"><p className="text-center text-xs text-ink/40">Delivery made more human. <Link to="/" className="underline-offset-2 hover:underline">SwiftParcel</Link></p></div>
    </main>
  );
}
