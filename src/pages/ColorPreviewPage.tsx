import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface VehicleColor {
  name: string;
  hex: string;
  rgb: string;
  filterClass: string;
  image?: string;
}

export const ColorPreviewPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state || {}) as {
    vehicleModel?: string;
    selectedColor?: VehicleColor;
    availableColors?: VehicleColor[];
    displayImage?: string;
  };

  const query = new URLSearchParams(location.search);
  const fallbackModel = query.get('model') || state.vehicleModel || 'Vehicle';
  const fallbackColorName = query.get('color') || state.selectedColor?.name || '';
  const fallbackImage = query.get('image') || state.displayImage || '';

  const [vehicleModel] = useState<string>(fallbackModel);
  const [selectedColor, setSelectedColor] = useState<VehicleColor | null>(
    state.selectedColor || (fallbackColorName ? { name: fallbackColorName, hex: '#999', rgb: '', filterClass: '', image: fallbackImage } : null)
  );
  const [availableColors] = useState<VehicleColor[]>(state.availableColors || (selectedColor ? [selectedColor] : []));
  const [displayImage, setDisplayImage] = useState<string>(state.displayImage || fallbackImage || '');
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    availableColors.forEach((c) => {
      if (c.image) { const img = new Image(); img.src = c.image; }
    });
  }, [availableColors]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') navigate(-1); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate]);

  const handleColorClick = (c: VehicleColor) => {
    setSelectedColor(c);
    if (c.image) setDisplayImage(c.image);
  };

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <section className="border-b border-border bg-black py-20 text-white sm:py-28">
        <div className="container">
          <p className="mb-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/70 sm:text-[11px]">
            <span className="h-px w-10 bg-primary" aria-hidden="true" />
            Color preview
          </p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white">
            {selectedColor?.name ? `${vehicleModel} — ${selectedColor.name}` : vehicleModel}
          </h1>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container">
          <button onClick={() => { if (window.history.length > 1) navigate(-1); else navigate('/'); }}
            className="mb-8 inline-flex min-h-[44px] items-center border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary" aria-label="Go back">
            Back
          </button>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="flex min-h-[320px] items-center justify-center border border-border bg-muted">
              {!displayImage ? (
                <div role="status" className="p-8 text-center">
                  <p className="font-display text-xl font-semibold text-foreground">No color selected</p>
                  <p className="mt-2 text-sm text-muted-foreground">Pick a vehicle color from inventory first.</p>
                  <button onClick={() => navigate('/inventory')} className="mt-6 inline-flex h-11 items-center bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                    Browse Inventory
                  </button>
                </div>
              ) : !imageLoaded ? (
                <div className="h-80 w-full animate-pulse bg-muted md:h-[520px]" />
              ) : null}
              {displayImage && (
                <img src={displayImage} alt={`${vehicleModel} ${selectedColor?.name || ''}`} className={`h-full w-full object-contain p-6 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`} onLoad={() => setImageLoaded(true)} loading="lazy" />
              )}
            </div>

            <div>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Choose a color</p>
              <div className="mb-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
                {availableColors.map((c) => (
                  <button key={c.name} onClick={() => handleColorClick(c)} aria-label={`Select color: ${c.name}`} aria-pressed={selectedColor?.name === c.name}
                    className={`aspect-square w-full border-2 transition ${selectedColor?.name === c.name ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/50'}`}
                    style={{ backgroundColor: c.hex }} />
                ))}
              </div>
              <p className="mb-6 text-sm text-foreground">{selectedColor?.name}</p>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => navigate(`/inventory?model=${encodeURIComponent(vehicleModel)}&color=${encodeURIComponent(selectedColor?.name || '')}`)}
                  className="inline-flex h-11 items-center bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                  Open in Inventory
                </button>
                <button onClick={() => navigate(-1)} className="inline-flex h-11 items-center border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ColorPreviewPage;
