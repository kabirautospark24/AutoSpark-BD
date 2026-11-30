import { Car, Fuel, Cog, Check } from 'lucide-react';
import type { DemoVehicle } from '../types';
import { vehiclePriceLabel } from '../data/demo';
import { useDark, Card, SButton } from './ui';
import { buildWhatsAppUrl, SPARKPILOT_CONFIG } from '../config';

export function VehicleCard({
  v,
  onAsk,
  onCompare,
  onExpert,
}: {
  v: DemoVehicle;
  onAsk: (v: DemoVehicle) => void;
  onCompare: (v: DemoVehicle) => void;
  onExpert: (v: DemoVehicle) => void;
}) {
  const dark = useDark();
  const stockLabel =
    v.stock === 'ready' ? 'Ready stock' : v.stock === 'preorder' ? 'Pre-order' : 'Featured';
  return (
    <Card className="overflow-hidden w-[min(270px,72vw)] lg:w-[270px] shrink-0 snap-start">
      <div
        className={`h-24 flex items-center justify-center relative ${dark ? 'bg-gradient-to-br from-cyan-950 to-blue-950' : 'bg-gradient-to-br from-cyan-50 to-blue-100'}`}
      >
        <Car className="w-12 h-12 text-cyan-400" strokeWidth={1.4} aria-hidden />
        <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider bg-black/50 text-white px-2 py-0.5 rounded-full">
          {stockLabel}
        </span>
      </div>
      <div className="p-3.5">
        <p className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>{v.model}</p>
        <p className="text-xs opacity-70">
          {v.variant} · {v.bodyType}
        </p>
        <div className="flex flex-wrap gap-1.5 mt-2 text-[11px]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20">
            <Fuel className="w-3 h-3" />
            {v.fuel}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-500/10 border border-slate-500/20 opacity-80">
            <Cog className="w-3 h-3" />
            {v.transmission}
          </span>
        </div>
        <p className="mt-2 font-extrabold text-cyan-700 dark:text-cyan-300">
          {vehiclePriceLabel(v)}{' '}
          <span className="text-[10px] font-medium opacity-60">
            {v.priceKnown === false ? 'expert quotes' : 'ask expert'}
          </span>
        </p>
        <ul className="mt-1.5 space-y-0.5 text-xs opacity-80">
          {v.features.slice(0, 3).map((f) => (
            <li key={f} className="flex gap-1.5 items-start">
              <Check className="w-3.5 h-3.5 mt-0.5 text-emerald-500 shrink-0" />
              {f}
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-3 gap-1.5 mt-3">
          <button
            onClick={() => onAsk(v)}
            className="text-xs font-semibold rounded-full bg-cyan-500 text-white py-2.5 min-h-[44px] hover:bg-primary"
          >
            Ask
          </button>
          <button
            onClick={() => onCompare(v)}
            className={`text-xs font-semibold rounded-full border py-2.5 min-h-[44px] ${dark ? 'border-white/15 hover:bg-white/5' : 'border-slate-300 hover:bg-slate-100'}`}
          >
            Compare
          </button>
          <button
            onClick={() => onExpert(v)}
            aria-label={`Request expert for ${v.model}`}
            className={`text-xs font-semibold rounded-full border py-2.5 min-h-[44px] ${dark ? 'border-white/15 hover:bg-white/5' : 'border-slate-300 hover:bg-slate-100'}`}
          >
            Expert
          </button>
        </div>
      </div>
    </Card>
  );
}

export function VehicleComparison({
  items,
  onRemove,
}: {
  items: DemoVehicle[];
  onRemove: (id: string) => void;
}) {
  const dark = useDark();
  if (!items.length)
    return (
      <p className="text-sm opacity-60 p-4">
        Select up to 3 vehicles with “Compare” to see differences side by side.
      </p>
    );
  const rows: [string, (v: DemoVehicle) => string][] = [
    ['Price', (v) => vehiclePriceLabel(v)],
    [
      'Stock',
      (v) =>
        v.stock === 'ready' ? 'Ready Stock' : v.stock === 'preorder' ? 'Pre-order' : 'Featured',
    ],
    ['Fuel', (v) => v.fuel],
    ['Transmission', (v) => v.transmission],
    ['Body', (v) => v.bodyType],
    ['Year', (v) => v.modelYears ?? String(v.year)],
    ['Grade', (v) => v.grade ?? '-'],
  ];
  return (
    <div
      className={`overflow-x-auto rounded-2xl border ${dark ? 'border-white/10' : 'border-slate-200'}`}
    >
      <table className="w-full text-sm min-w-[420px]">
        <caption className="sr-only">Vehicle comparison</caption>
        <thead>
          <tr>
            <th scope="col" className="text-left p-3 text-xs uppercase tracking-wider opacity-60">
              Spec
            </th>
            {items.map((v) => (
              <th key={v.id} scope="col" className="p-3 text-left text-xs">
                {v.model}
                <br />
                <button
                  onClick={() => onRemove(v.id)}
                  className="text-cyan-500 font-semibold min-h-[44px]"
                >
                  Remove
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, fn]) => (
            <tr key={label} className={`border-t ${dark ? 'border-white/5' : 'border-slate-100'}`}>
              <td className="p-3 font-semibold text-xs opacity-70">{label}</td>
              {items.map((v) => (
                <td key={v.id} className="p-3">
                  {fn(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[11px] opacity-60 px-3 pb-3">
        Confirm specs and availability with an expert before booking.
      </p>
    </div>
  );
}

export function ExpertHandoff({ interest }: { interest?: string }) {
  const msg = `Hello AutoSpark! I'm contacting via SparkPilot${interest ? ` about: ${interest}` : ''}. Please have an expert call me back.`;
  return (
    <div className="flex flex-col gap-2">
      <SButton onClick={() => window.open(buildWhatsAppUrl(msg), '_blank', 'noopener')}>
        Open WhatsApp , {SPARKPILOT_CONFIG.phoneDisplay}
      </SButton>
      <p className="text-[11px] opacity-60">
        Opens WhatsApp with a pre-filled message. Submitting the lead form below is a separate step
        and notifies our team directly.
      </p>
    </div>
  );
}
