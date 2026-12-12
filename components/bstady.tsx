import { isSafeHttpUrl, type BsSubtopic } from "@/lib/bs-study";

export interface BsStudyCardData {
  id: string;
  header: string;
  imageUrl: string;
  description: string;
  subtopics: unknown;
  updatedAt: Date | string;
}

function readSubtopics(value: unknown): BsSubtopic[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is BsSubtopic => !!item && typeof item === "object" && typeof item.title === "string");
}

export default function BsStudySection({ cards }: { cards: BsStudyCardData[] }) {
  return (
    <section aria-labelledby="bs-study-heading" className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-7 sm:mb-9">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-fellowship-blue/70 sm:text-sm">Study and grow</p>
        <h2 id="bs-study-heading" className="flex items-center gap-3 text-2xl font-bold tracking-tight text-fellowship-blue sm:text-3xl">
          <span aria-hidden="true" className="h-8 w-1.5 shrink-0 rounded-full bg-fellowship-gold sm:h-9" />
          BS Study Materials
        </h2>
        <p className="ml-4 mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">Explore study notes and resources prepared for our fellowship.</p>
      </div>
      {cards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center sm:py-16">
          <p className="font-semibold text-slate-700">No study materials have been published yet.</p>
          <p className="mt-2 text-sm text-slate-500">Please check back soon for new resources.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 sm:gap-7">
          {cards.map((card) => {
            const subtopics = readSubtopics(card.subtopics);
            return (
              <article key={card.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-shadow hover:shadow-lg">
                <h3 className="break-words px-5 pb-4 pt-5 text-lg font-bold leading-snug text-slate-900 sm:px-6 sm:pt-6">{card.header}</h3>
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <img src={card.imageUrl} alt={`Study material: ${card.header}`} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="whitespace-pre-line break-words text-sm leading-7 text-slate-600 sm:text-base">{card.description}</p>
                  {subtopics.length > 0 && <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                    {subtopics.map((topic, index) => {
                      const url = typeof topic.url === "string" && isSafeHttpUrl(topic.url) ? topic.url : "";
                      return <li key={`${topic.title}-${index}`} className="flex items-start gap-2 text-sm leading-6 text-slate-700">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-fellowship-gold" />
                        {url ? <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-fellowship-blue underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{topic.linkLabel?.trim() || topic.title}</a> : <span>{topic.title}</span>}
                      </li>;
                    })}
                  </ul>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
