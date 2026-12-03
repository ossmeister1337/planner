import { NavBar } from "@/components/ui/NavBar";
import { getCurrentUser } from "@/lib/auth/session";

/** Layout for the product pages (trips, login, share links, demo): nav bar + main. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const navUser = user ? { username: user.username, displayName: user.display_name } : null;
  return (
    <>
      <NavBar user={navUser} />
      <main id="main">{children}</main>
    </>
  );
}
