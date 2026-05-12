import { LawyerCaseWorkspacePage } from "@/features/lawyer/cases/components";

interface LawyerCaseWorkspaceRouteProps {
  params: Promise<{ id: string }>;
}

export default async function LawyerCaseWorkspaceRoute({ params }: LawyerCaseWorkspaceRouteProps) {
  const { id } = await params;

  return <LawyerCaseWorkspacePage caseId={id} />;
}