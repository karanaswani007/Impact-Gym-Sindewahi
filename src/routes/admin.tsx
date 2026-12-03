import { createFileRoute } from "@tanstack/react-router";
import { AdminFrame } from "@/components/admin/frame";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  return <AdminFrame />;
}
