import { faqs } from "@/features/public/lib/landing-content";

export function LandingFaqs() {
  return (
    <section id="faqs" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold/80">Preguntas frecuentes</p>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Respuestas claras antes de afiliarte</h2>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {faqs.map((faq) => (
          <article key={faq.number} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/15">
            <div className="flex items-center gap-4">
              <span className="text-3xl font-semibold tracking-tight text-gold">{faq.number}</span>
              <h3 className="text-xl font-semibold text-white">{faq.question}</h3>
            </div>
            <div className="mt-5 h-px bg-white/10" />
            <p className="mt-5 text-sm leading-7 text-white/65">{faq.answer}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
