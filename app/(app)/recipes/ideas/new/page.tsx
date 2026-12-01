"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PageHeader from "@/components/PageHeader";
import IdeaForm, { IdeaFormValues } from "@/components/IdeaForm";

const EMPTY: IdeaFormValues = { title: "", description: "", photos: [], is_public: false };

export default function NewIdeaPage() {
  const router = useRouter();

  async function handleSubmit(values: IdeaFormValues) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Not signed in.");
    const { data, error } = await supabase
      .from("ideas")
      .insert({
        user_id: user.id,
        title: values.title,
        description: values.description,
        photo_paths: values.photos.map((p) => p.path),
        is_public: values.is_public,
      })
      .select("id")
      .single();
    if (error) throw error;
    router.push(`/recipes/ideas/${data.id}`);
  }

  return (
    <div className="max-w-xl">
      <PageHeader title="New idea" hand="jot it down" />
      <IdeaForm initial={EMPTY} submitLabel="Save idea" onSubmit={handleSubmit} />
    </div>
  );
}
