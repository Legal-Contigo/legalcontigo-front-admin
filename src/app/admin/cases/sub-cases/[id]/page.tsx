import { AdminSubCaseDetailPage } from "@/features/admin/cases/components/admin-sub-case-detail-page";

interface AdminSubCaseDetailRouteProps {
    params: Promise<{ id: string }>;
}

export default async function AdminSubCaseDetailRoute({ params }: AdminSubCaseDetailRouteProps) {
    const { id } = await params;

    return <AdminSubCaseDetailPage subCaseId={id} />;
}