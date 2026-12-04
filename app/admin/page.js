import Dashboard from "@/components/admin/Dashboard";
import Login from "@/components/admin/Login";
import { isAdmin, isConfigured } from "@/lib/auth";
import { getContent, getMessages } from "@/lib/content";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) return <Login configured={isConfigured()} />;
  const [content, messages] = await Promise.all([getContent(), getMessages()]);
  return <Dashboard initial={content} messages={messages} />;
}
