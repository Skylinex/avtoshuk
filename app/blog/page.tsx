import type { Metadata } from "next";
import Link from "next/link";
import { posts } from "@/lib/posts";

export const metadata: Metadata = { title: "Блог: поради щодо запчастин і обслуговування авто" };

export default function Page() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">Блог</h1>
      <div className="space-y-3">
        {posts.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="block bg-white/[0.04] border rounded-2xl p-4 hover:border-[#C6FF3D]/60">
            <div className="font-semibold">{p.title}</div>
            <div className="text-sm text-zinc-400">{p.description}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
