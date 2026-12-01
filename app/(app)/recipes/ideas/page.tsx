import { createClient } from "@/lib/supabase/server";
import { Idea } from "@/lib/types";
import { getViewerCached } from "@/lib/session";
import PageHeader from "@/components/PageHeader";
import RecipesTabs from "@/components/RecipesTabs";
import IdeasBrowser from "./IdeasBrowser";

export const dynamic = "force-dynamic";

export default async function IdeasPage() {
  const supabase = createClient();
  const [viewer, { data, error }] = await Promise.all([
    getViewerCached(),
    supabase.from("ideas").select("*").order("created_at", { ascending: false }),
  ]);

  if (error) {
    return (
      <div>
        <PageHeader title="Our Recipes" hand="what's baking today?" />
        <RecipesTabs active="ideas" />
        <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          Couldn&apos;t load ideas: {error.message}
        </div>
      </div>
    );
  }

  const ideas = (data ?? []) as Idea[];

  // One request signs the (up to) 3 collage photos of every idea.
  const paths = Array.from(new Set(ideas.flatMap((i) => (i.photo_paths ?? []).slice(0, 3))));
  const urls: Record<string, string> = {};
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage.from("idea-photos").createSignedUrls(paths, 60 * 60);
    for (const s of signed ?? []) if (s.path && s.signedUrl) urls[s.path] = s.signedUrl;
  }

  const people: Record<string, { name: string; avatarUrl: string | null }> = {};
  for (const [id, p] of Object.entries(viewer.profiles)) people[id] = { name: p.name, avatarUrl: p.avatarUrl };

  return (
    <div>
      <PageHeader title="Our Recipes" hand="what's baking today?" />
      <RecipesTabs active="ideas" />
      <IdeasBrowser ideas={ideas} urls={urls} people={people} meId={viewer.me?.id ?? ""} isGuest={!viewer.me} />
    </div>
  );
}
