import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getItemsBySlugs, getItem, listItems } from "@/lib/catalogue";
import { ItemDetail } from "@/components/item/ItemDetail";
import { SITE_URL, naira } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item) return { title: "Not found" };
  return {
    title: `${item.name} — from ${naira(item.priceFrom)}`,
    description: `${item.tagline} ${item.description.slice(0, 130)}…`,
    openGraph: {
      title: `${item.name} | Abby Cakes & More`,
      description: item.tagline,
      images: [{ url: `${SITE_URL}/items/${item.slug}-1.jpg`, width: 1000, height: 1250 }],
    },
  };
}

export default async function ItemPage({ params }: Params) {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item) notFound();

  const [pairs, items] = await Promise.all([
    item.pairsWith?.length ? getItemsBySlugs(item.pairsWith) : Promise.resolve([]),
    listItems(),
  ]);

  const rating =
    item.reviews.length > 0
      ? {
          "@type": "AggregateRating",
          ratingValue: (
            item.reviews.reduce((s, r) => s + r.rating, 0) / item.reviews.length
          ).toFixed(1),
          reviewCount: item.reviews.length,
        }
      : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    description: `${item.tagline} ${item.description}`,
    image: [1, 2, 3].map((n) => `${SITE_URL}/items/${item.slug}-${n}.jpg`),
    brand: { "@type": "Brand", name: "Abby Cakes & More" },
    offers: {
      "@type": "Offer",
      priceCurrency: "NGN",
      price: item.priceFrom,
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/item/${item.slug}`,
    },
    ...(rating ? { aggregateRating: rating } : {}),
    ...(item.reviews.length > 0
      ? {
          review: item.reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.name },
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
            reviewBody: r.text,
            datePublished: r.date,
          })),
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ItemDetail item={item} pairs={pairs} items={items} />
    </>
  );
}
