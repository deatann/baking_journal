"use client";

import { useState } from "react";
import PhotoUploader, { UploadedPhoto } from "./PhotoUploader";
import ShareSwitch from "./ShareSwitch";
import { IDEA_MAX_PHOTOS } from "@/lib/types";

export interface IdeaFormValues {
  title: string;
  description: string;
  photos: UploadedPhoto[];
  is_public: boolean;
}

export default function IdeaForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial: IdeaFormValues;
  submitLabel: string;
  onSubmit: (values: IdeaFormValues) => Promise<void>;
}) {
  const [values, setValues] = useState<IdeaFormValues>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!values.title.trim()) {
      setError("Give the idea a title.");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() });
    } catch (err: any) {
      setError(err?.message ?? "Couldn't save this idea.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="card space-y-4 p-4">
        <div>
          <label className="label">Title</label>
          <input
            type="text"
            value={values.title}
            onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
            className="field"
            placeholder="Ube cheesecake bars"
          />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            value={values.description}
            onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
            rows={5}
            className="field resize-y"
            placeholder="What is it, what would you try, what do you want to test?"
          />
        </div>
      </div>

      <div className="card p-4">
        <label className="label">Photos (up to {IDEA_MAX_PHOTOS})</label>
        <PhotoUploader
          photos={values.photos}
          onChange={(photos) => setValues((v) => ({ ...v, photos }))}
          bucket="idea-photos"
          maxPhotos={IDEA_MAX_PHOTOS}
          cropAspect={4 / 3}
        />
      </div>

      <div className="card p-4">
        <ShareSwitch
          checked={values.is_public}
          onChange={(v) => setValues((s) => ({ ...s, is_public: v }))}
          label="Share on the guest page"
          hint="Off by default. Only family see this idea until you switch it on. Anyone can then see it, your name and the photos."
        />
      </div>

      {error && <p className="text-sm font-bold text-red-600">{error}</p>}
      <button type="submit" disabled={saving} className="btn btn-primary w-full sm:w-auto">
        {saving ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
