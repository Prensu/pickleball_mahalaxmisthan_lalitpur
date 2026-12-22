import { AdminNav } from "@/components/admin/AdminNav";

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <AdminNav />
      <main className="admin-main">{children}</main>
    </>
  );
}
