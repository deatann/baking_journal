import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Idea } from "@/lib/types";
import { getViewerCached } from "@/lib/session";
import { profileOf } from "@/lib/profiles";
import IdeaDetailClient from "./IdeaDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const supabase = createClient();
  const { data } = await supabase.from("ideas").select("title").eq("id", params.id).maybeSingle();
  return data ? { title: data.title as string } : {};
}

export default async function IdeaDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const [viewer, { data, error }] = await Promise.all([
    getViewerCached(),
    supabase.from("ideas").select("*").eq("id", params.id).single(),
  ]);
  if (error || !data) notFound();

  const idea = data as Idea;
  const paths = idea.photo_paths ?? [];
  const urlByPath: Record<string, string> = {};
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage.from("idea-photos").createSignedUrls(paths, 60 * 60);
    for (const s of signed ?? []) if (s.path && s.signedUrl) urlByPath[s.path] = s.signedUrl;
  }
  const photos = paths.filter((p) => urlByPath[p]).map((p) => ({ path: p, previewUrl: urlByPath[p] }));

  const isGuest = !viewer.me;
  return (
    <IdeaDetailClient
      idea={idea}
      photos={photos}
      canEdit={!isGuest && idea.user_id === viewer.me!.id}
      ownerName={profileOf(viewer.profiles, idea.user_id).name}
    />
  );
}
