import { PageWrap } from "@/components/ui";

export default function InfoPage({ title, paragraphs }: { title: string; paragraphs: string[] }) {
  return (
    <PageWrap title={title}>
      <div className="max-w-3xl space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        {paragraphs.map((p, i) => (
          <p key={i} className="leading-7 text-stone-600 dark:text-stone-300">{p}</p>
        ))}
      </div>
    </PageWrap>
  );
}
