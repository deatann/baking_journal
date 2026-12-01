"use client";

import { useState } from "react";
import Link from "next/link";
import { Idea } from "@/lib/types";
import Avatar from "@/components/Avatar";
import EmptyState from "@/components/EmptyState";

function Collage({ urls }: { urls: string[] }) {
  if (urls.length === 0) {
    return <div className="grid h-full w-full place-items-center bg-sky-100 text-6xl">💡</div>;
  }
  const img = "h-full w-full object-cover";
  if (urls.length === 1) return <img src={urls[0]} alt="" loading="lazy" className={img} />;
  if (urls.length === 2) {
    return (
      <div className="grid h-full grid-cols-2 gap-0.5">
        <img src={urls[0]} alt="" loading="lazy" className={img} />
        <img src={urls[1]} alt="" loading="lazy" className={img} />
      </div>
    );
  }
  return (
    <div className="grid h-full grid-cols-[2fr_1fr] grid-rows-2 gap-0.5">
      <img src={urls[0]} alt="" loading="lazy" className={`${img} row-span-2`} />
      <img src={urls[1]} alt="" loading="lazy" className={img} />
      <img src={urls[2]} alt="" loading="lazy" className={img} />
    </div>
  );
}

export default function IdeasBrowser({
  ideas,
  urls,
  people,
  meId,
  isGuest,
}: {
  ideas: Idea[];
  urls: Record<string, string>;
  people: Record<string, { name: string; avatarUrl: string | null }>;
  meId: string;
  isGuest: boolean;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = ideas.filter(
    (i) => q === "" || i.title.toLowerCase().includes(q) || (i.description ?? "").toLowerCase().includes(q),
  );

  return (
    <div>
      <div className="mb-3 flex gap-2.5">
        <input
          type="search"
          placeholder="Search ideas..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="field min-w-0 flex-1"
        />
        {!isGuest && (
          <Link href="/recipes/ideas/new" className="btn btn-primary shrink-0 whitespace-nowrap">
            + Idea
          </Link>
        )}
      </div>

      {ideas.length === 0 ? (
        <EmptyState
          title={isGuest ? "Nothing shared yet" : "No ideas yet"}
          text={
            isGuest
              ? "Check back soon. The family hasn't shared any ideas yet."
              : "Got something you want to try? Add the first idea."
          }
        >
          {!isGuest && (
            <Link href="/recipes/ideas/new" className="btn btn-primary mt-2">
              Add idea
            </Link>
          )}
        </EmptyState>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-crust-500">No ideas match.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((idea) => {
            const photoUrls = (idea.photo_paths ?? []).slice(0, 3).map((p) => urls[p]).filter(Boolean);
            const own = !isGuest && idea.user_id === meId;
            const by = !own ? people[idea.user_id] : undefined;
            const count = idea.photo_paths?.length ?? 0;
            return (
              <Link
                key={idea.id}
                href={`/recipes/ideas/${idea.id}`}
                className="press relative block overflow-hidden rounded-[20px] border-[1.5px] border-line bg-white shadow-pop md:hover:-translate-y-0.5"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b-[1.5px] border-line bg-crust-100">
                  <Collage urls={photoUrls} />
                  {own && idea.is_public && (
                    <span className="absolute right-2.5 top-2.5 rounded-full border-[1.5px] border-line bg-sage-100 px-2 py-0.5 text-[11px] font-extrabold text-sage-700">
                      Public
                    </span>
                  )}
                  {count > 1 && (
                    <span className="absolute bottom-2.5 right-2.5 rounded-full bg-ink/65 px-2 py-0.5 text-[11px] font-extrabold text-white">
                      {count} photos
                    </span>
                  )}
                </div>
                <div className="px-4 pb-3.5 pt-3">
                  <h2 className="font-display text-[19px] font-bold leading-tight text-ink">{idea.title}</h2>
                  {idea.description && (
                    <p className="mt-1 line-clamp-2 text-[13px] text-crust-500">{idea.description}</p>
                  )}
                  {by && (
                    <p className="mt-2 flex items-center gap-1.5 text-[12px] font-extrabold text-crust-600">
                      <Avatar name={by.name} url={by.avatarUrl} size={20} />
                      by {by.name}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
