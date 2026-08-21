import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getUserWithProfile } from "@/lib/data/profile";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const record = await getUserWithProfile(session.user.id);
  if (!record) {
    redirect("/login");
  }
  if (!record.profile?.onboardingComplete) {
    redirect("/onboarding");
  }

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar userName={record.user.name || record.user.email} streak={record.profile.currentStreak} />
        <main className="flex-1 px-4 pb-24 pt-6 lg:px-8 lg:pb-10">{children}</main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
