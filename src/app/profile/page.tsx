import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Abby Cakes corner — orders, saved designs, notifications and help.",
  robots: { index: false },
};

export default function ProfilePage() {
  return <ProfileView />;
}
