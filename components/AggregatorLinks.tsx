import { aggregators } from "@/lib/aggregators";

export default function AggregatorLinks({
  query,
  title = "Де купити зараз — реальні майданчики України",
  subtitle,
}: {
  query: string;
  title?: string;
  subtitle?: string;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        {subtitle && <p className="text-sm text-zinc-400 mt-1">{subtitle}</p>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {aggregators.map((a) => (
          <a
            key={a.slug}
            href={a.searchUrl(query)}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="bg-white/[0.04] border rounded-2xl p-4 hover:border-[#C6FF3D]/60 transition flex flex-col justify-between gap-3 group"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold group-hover:text-[#C6FF3D] transition">{a.name}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 whitespace-nowrap">
                  {a.focusLabel}
                </span>
              </div>
              <div className="text-xs text-[#C6FF3D] mt-1">{a.catalogSize}</div>
              <p className="text-xs text-zinc-400 mt-2 line-clamp-2">{a.description}</p>
            </div>
            <div className="text-xs font-medium text-black bg-[#C6FF3D] group-hover:bg-[#d8ff6e] rounded-xl px-3 py-2 text-center transition">
              Шукати «{query.length > 26 ? query.slice(0, 26) + "…" : query}» ↗
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
