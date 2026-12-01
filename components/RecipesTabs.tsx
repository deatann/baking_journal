import Link from "next/link";

// "Recipes | Ideas" switch shown at the top of both lists.
export default function RecipesTabs({ active }: { active: "recipes" | "ideas" }) {
  const base = "press flex-1 rounded-full py-1.5 text-center text-sm font-extrabold";
  const on = "border-[1.5px] border-line bg-butter-300 text-ink py-[5px]";
  const off = "text-crust-500";
  return (
    <div className="mb-3 flex gap-1 rounded-full border-[1.5px] border-line bg-white p-1 shadow-inkpop md:max-w-xs">
      <Link href="/recipes" className={`${base} ${active === "recipes" ? on : off}`} aria-current={active === "recipes" ? "page" : undefined}>
        Recipes
      </Link>
      <Link href="/recipes/ideas" className={`${base} ${active === "ideas" ? on : off}`} aria-current={active === "ideas" ? "page" : undefined}>
        Ideas 💡
      </Link>
    </div>
  );
}
