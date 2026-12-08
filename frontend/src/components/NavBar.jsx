import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LogOut, Menu, PackageCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAgent = role === 'agent' || role === 'admin';
  const linkClass = ({ isActive }) => `rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-sage text-moss' : 'text-ink/65 hover:bg-white hover:text-ink'}`;
  const mobileLinkClass = ({ isActive }) => `block rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? 'bg-sage text-moss' : 'text-ink/70 hover:bg-sage/70'}`;

  useEffect(() => setMenuOpen(false), [location.pathname]);

  function signOut() {
    setMenuOpen(false);
    logout();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8" aria-label="Main navigation">
        <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="SwiftParcel home">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-ink text-lime"><PackageCheck size={21} /></span>
          <span className="display-font text-lg font-extrabold tracking-tight">swift<span className="text-moss">parcel</span></span>
        </Link>
        {customer ? <div className="hidden items-center gap-1 md:flex">
          {isAgent ? <NavLink to="/agent" className={linkClass}>Agent desk</NavLink> : <>
            <NavLink to="/book" className={linkClass}>Book parcel</NavLink>
            <NavLink to="/my-parcels" className={linkClass}>My parcels</NavLink>
          </>}
        </div> : <div className="hidden text-sm text-ink/55 md:block">Thoughtful delivery, from here to there.</div>}
        {customer ? <>
          <button onClick={signOut} className="hidden items-center gap-1 rounded-full px-3 py-2 text-sm text-ink/65 transition hover:bg-white md:flex">{customer.name?.split(' ')[0]} <ArrowUpRight size={15} /></button>
          <button type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white text-ink transition hover:bg-sage md:hidden">{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        </> : <Link to="/" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-moss">Sign in <span aria-hidden="true">↗</span></Link>}
      </nav>
      <AnimatePresence>
        {customer && menuOpen && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .16 }} className="absolute left-0 right-0 top-full border-b border-line bg-paper px-5 pb-5 pt-2 shadow-soft md:hidden">
          <div className="mx-auto max-w-7xl space-y-1">
            <p className="px-4 pb-2 pt-1 text-xs font-semibold uppercase tracking-[.12em] text-ink/40">{customer.name || 'Your account'}</p>
            {isAgent ? <NavLink to="/agent" className={mobileLinkClass}>Agent desk</NavLink> : <>
              <NavLink to="/book" className={mobileLinkClass}>Book parcel</NavLink>
              <NavLink to="/my-parcels" className={mobileLinkClass}>My parcels</NavLink>
            </>}
            <button onClick={signOut} className="mt-2 flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold text-rose-700 transition hover:bg-rose-50"><LogOut size={16} /> Sign out</button>
          </div>
        </motion.div>}
      </AnimatePresence>
    </header>
  );
}
