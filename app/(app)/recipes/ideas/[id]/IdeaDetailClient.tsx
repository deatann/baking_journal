"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Idea } from "@/lib/types";
import { saveIdeaAsRecipeDraft } from "@/lib/recipeDraft";
import PageHeader from "@/components/PageHeader";
import PhotoSlider from "@/components/PhotoSlider";
import ShareSwitch from "@/components/ShareSwitch";
import IdeaForm, { IdeaFormValues } from "@/components/IdeaForm";

export default function IdeaDetailClient({
  idea,
  photos,
  canEdit,
  ownerName,
}: {
  idea: Idea;
  photos: { path: string; previewUrl: string }[];
  canEdit: boolean;
  ownerName: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPublic, setIsPublic] = useState(idea.is_public);
  const [deleting, setDeleting] = useState(false);

  async function togglePublic(next: boolean) {
    setIsPublic(next);
    const { error } = await createClient().from("ideas").update({ is_public: next }).eq("id", idea.id);
    if (error) {
      setIsPublic(!next);
      alert(`Couldn't change sharing: ${error.message}`);
      return;
    }
    router.refresh();
  }

  async function handleUpdate(values: IdeaFormValues) {
    const { error } = await createClient()
      .from("ideas")
      .update({
        title: values.title,
        description: values.description,
        photo_paths: values.photos.map((p) => p.path),
        is_public: values.is_public,
      })
      .eq("id", idea.id);
    if (error) throw error;
    setIsPublic(values.is_public);
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(`Delete "${idea.title}"? This can't be undone.`)) return;
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase.from("ideas").delete().eq("id", idea.id);
    if (error) {
      setDeleting(false);
      alert(`Couldn't delete: ${error.message}`);
      return;
    }
    if (idea.photo_paths?.length) await supabase.storage.from("idea-photos").remove(idea.photo_paths);
    router.push("/recipes/ideas");
    router.refresh();
  }

  function turnIntoRecipe() {
    saveIdeaAsRecipeDraft(idea.title, idea.description ?? "");
    router.push("/recipes/new?fromIdea=1");
  }

  if (editing) {
    return (
      <div className="max-w-xl">
        <PageHeader title="Edit idea" hand="tweak away">
          <button onClick={() => setEditing(false)} className="text-sm font-extrabold text-crust-500 underline">
            Cancel
          </button>
        </PageHeader>
        <IdeaForm
          initial={{ title: idea.title, description: idea.description ?? "", photos, is_public: isPublic }}
          submitLabel="Save changes"
          onSubmit={handleUpdate}
        />
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <div className="relative mb-4 aspect-[4/3] w-full overflow-hidden rounded-[20px] border-[1.5px] border-line bg-sky-100 shadow-pop">
        {photos.length > 0 ? (
          <PhotoSlider urls={photos.map((p) => p.previewUrl)} />
        ) : (
          <div className="grid h-full w-full place-items-center text-7xl">💡</div>
        )}
      </div>

      <h1 className="font-display text-[26px] font-bold leading-tight text-ink md:text-3xl">{idea.title}</h1>
      <p className="mb-4 mt-1 text-[13px] font-bold text-crust-500">
        Added by {canEdit ? "you" : ownerName}
        {canEdit && isPublic && (
          <span className="ml-2 rounded-full border-[1.5px] border-line bg-sage-100 px-2 py-0.5 text-[11px] font-extrabold text-sage-700">
            Public
          </span>
        )}
      </p>

      {idea.description && (
        <div className="card whitespace-pre-wrap p-4 text-[15px] leading-relaxed text-ink">{idea.description}</div>
      )}

      {canEdit && (
        <>
          <div className="card mt-4 p-4">
            <ShareSwitch
              checked={isPublic}
              onChange={togglePublic}
              label="Share on the guest page"
              hint="Anyone can see this idea, your name and the photos."
            />
          </div>
          <div className="mt-4 flex gap-2.5">
            <button onClick={turnIntoRecipe} className="btn btn-primary flex-1">
              Turn into recipe
            </button>
            <button onClick={() => setEditing(true)} className="btn btn-ghost">
              Edit
            </button>
          </div>
          <p className="mt-2 text-xs text-crust-500">
            Turn into recipe opens the new-recipe form with this title and description. Photos stay here, and the idea is kept.
          </p>
          <div className="mt-8 text-center">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-xs font-bold text-red-600 underline disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete idea"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
