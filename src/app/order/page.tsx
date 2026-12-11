import type { Metadata } from "next";
import { listItems } from "@/lib/catalogue";
import { OrderFlow } from "@/components/order/OrderFlow";

export const metadata: Metadata = {
  title: "Make It Abby",
  description: "Configure your cake, decor or surprise package, pick a date and pay a deposit.",
  robots: { index: false },
};

export default async function OrderPage() {
  const items = await listItems();
  return <OrderFlow items={items} mode="page" />;
}
