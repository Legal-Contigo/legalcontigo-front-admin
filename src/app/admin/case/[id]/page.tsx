import { AdminCaseDetailPage } from "@/features/admin/cases/components";

interface AdminCaseDetailRouteProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function AdminCaseDetailRoute({ params }: AdminCaseDetailRouteProps) {
    const { id } = await params;

    return <AdminCaseDetailPage caseId={id} />;
}
