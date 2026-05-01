/**
 * Contenedor del video YouTube extraído del hero.
 * Listo para reutilizar en otra vista.
 */
export function LandingVideoContainer() {
  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black/25 p-6 shadow-2xl shadow-black/25 backdrop-blur-sm">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(208,186,147,0.18),transparent_45%)]" />
      <div className="relative mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold/80">Video presentativo</p>
        <h3 className="mt-3 text-2xl font-semibold text-white">Tu respaldo legal en el bolsillo</h3>
        <p className="mt-2 text-sm leading-6 text-white/65">Conoce mas sobre nuestra cobertura y como te acompanamos en cada paso.</p>
      </div>
      <div className="relative aspect-[9/10] w-full overflow-hidden rounded-2xl bg-black">
        <iframe
          className="absolute inset-0 h-full w-full"
          src="https://www.youtube.com/embed/DTTxE2MI-u8?rel=0&modestbranding=1"
          title="Video presentativo de Legal Contigo"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </div>
  );
}
