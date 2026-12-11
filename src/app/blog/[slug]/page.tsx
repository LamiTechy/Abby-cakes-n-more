import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { getPost, posts } from "@/data/posts";
import { ItemImg } from "@/components/ItemImg";
import { formatDate, SITE_URL } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Not found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [{ url: `${SITE_URL}${post.image}` }],
      type: "article",
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const more = posts.filter((p) => p.slug !== post.slug).slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: { "@type": "Organization", name: "Abby Cakes & More" },
    image: `${SITE_URL}${post.image}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="grain relative min-h-dvh bg-cream pb-16">
        <header className="px-5 pt-6 sm:px-8">
          <div className="mx-auto max-w-2xl">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-cocoa-faint transition hover:text-raspberry"
            >
              <ArrowLeft size={15} /> Journal
            </Link>
          </div>
        </header>

        <article className="relative z-10 mx-auto mt-5 max-w-2xl px-5 sm:px-8">
          <span className="flex items-center gap-3 text-[0.66rem] font-bold uppercase tracking-widest text-gold-dark">
            {post.tag}
            <span className="text-cocoa-faint">{formatDate(post.date)}</span>
            <span className="flex items-center gap-1 text-cocoa-faint">
              <Clock size={11} /> {post.readMins} min read
            </span>
          </span>
          <h1 className="display mt-2 text-[2rem] leading-[1.1] sm:text-[2.5rem]">{post.title}</h1>
          <p className="mt-3 text-[1.05rem] italic leading-relaxed text-raspberry">
            {post.excerpt}
          </p>

          <span className="mt-6 block aspect-[16/10] overflow-hidden rounded-sheet bg-blush-soft ring-1 ring-champagne-soft">
            <ItemImg
              src={post.image}
              alt={post.title}
              sizes="(max-width: 768px) 100vw, 720px"
              priority
              className="h-full w-full"
            />
          </span>

          <div className="mt-7 space-y-5">
            {post.body.map((para, i) => (
              <p key={i} className="text-[1rem] leading-[1.75] text-cocoa-soft">
                {para}
              </p>
            ))}
          </div>

          <div className="mt-10 rounded-sheet border border-champagne-soft bg-blush-soft/70 p-6 text-center">
            <h2 className="display text-[1.35rem]">Hungry now?</h2>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-cocoa-soft">
              Theory is nice. Cake is better — the whole catalogue is one tap away.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/explore" className="btn btn-primary">
                Explore designs
              </Link>
              <Link href="/order" className="btn btn-secondary">
                Make It Abby
              </Link>
            </div>
          </div>

          {more.length > 0 && (
            <div className="mt-10">
              <h2 className="label-caps text-gold-dark">Keep reading</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {more.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/blog/${p.slug}`}
                    className="rounded-2xl border border-champagne-soft bg-white/75 p-4 transition hover:-translate-y-0.5 hover:border-raspberry/40 hover:shadow-soft"
                  >
                    <span className="text-[0.62rem] font-bold uppercase tracking-widest text-gold-dark">
                      {p.tag}
                    </span>
                    <span className="display mt-1 block text-[1.05rem] leading-snug">
                      {p.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    </>
  );
}
