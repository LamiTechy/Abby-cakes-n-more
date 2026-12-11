import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { FAQS } from "@/lib/config";
import { Accordion } from "@/components/content/Accordion";
import { WHATSAPP_NUMBER, whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Allergies, servings, storage, lead times and setup — everything people ask Abby Cakes & More before they order.",
};

export default function FaqPage() {
  return (
    <div className="grain relative min-h-dvh bg-cream pb-16">
      <div className="blob -right-16 top-16 h-48 w-48 bg-blush" />

      <header className="relative z-10 px-5 pt-7 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="label-caps text-gold-dark">Good to know</p>
          <h1 className="display mt-1.5 text-[2.2rem] leading-tight sm:text-[2.6rem]">
            Frequently asked
          </h1>
          <p className="mt-2 max-w-lg text-cocoa-soft">
            The questions we get in DMs every week — answered properly, so you can order with a
            clear head.
          </p>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-7 max-w-2xl px-5 sm:px-8">
        <Accordion items={FAQS} />

        <div className="mt-8 rounded-sheet border border-champagne-soft bg-blush-soft/70 p-6 text-center">
          <h2 className="display text-[1.3rem]">Still wondering?</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-cocoa-soft">
            Real humans answer the WhatsApp — usually within the hour during studio hours.
          </p>
          <div className="mt-4 flex flex-col items-center gap-3">
            <a
              href={whatsappLink(WHATSAPP_NUMBER, "Hi Abby! I have a quick question before ordering 👋")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <MessageCircle size={16} /> Ask on WhatsApp
            </a>
            <Link href="/policies" className="btn btn-ghost">
              Read delivery &amp; policies
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
