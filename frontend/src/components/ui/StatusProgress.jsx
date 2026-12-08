const steps = [
  { value: 'booked', label: 'Booked' },
  { value: 'in-transit', label: 'In transit' },
  { value: 'out-for-delivery', label: 'Out for delivery' },
  { value: 'delivered', label: 'Delivered' }
];

export default function StatusProgress({ status }) {
  if (status === 'cancelled') {
    return <p className="rounded-xl bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-600">This parcel was cancelled.</p>;
  }

  const currentIndex = Math.max(steps.findIndex((step) => step.value === status), 0);
  const progress = `${(currentIndex / (steps.length - 1)) * 100}%`;

  return <div className="py-1" role="img" aria-label={`Delivery progress: ${steps[currentIndex].label}`}>
    <div className="relative flex justify-between">
      <div className="absolute left-0 right-0 top-[5px] h-0.5 rounded-full bg-line" />
      <div className="absolute left-0 top-[5px] h-0.5 rounded-full bg-moss transition-all duration-300" style={{ width: progress }} />
      {steps.map((step, index) => <span key={step.value} className={`relative z-10 h-3 w-3 rounded-full ring-2 ring-white ${index <= currentIndex ? 'bg-moss' : 'bg-line ring-1 ring-line'}`} />)}
    </div>
    <div className="mt-2 grid grid-cols-4 gap-1">
      {steps.map((step, index) => <span key={step.value} className={`text-center text-[10px] leading-tight ${index === currentIndex ? 'font-bold text-moss' : index < currentIndex ? 'font-medium text-ink/55' : 'text-ink/35'}`}>{step.label}</span>)}
    </div>
  </div>;
}
