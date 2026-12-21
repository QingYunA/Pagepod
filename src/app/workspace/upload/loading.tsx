import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageContainer } from "@/components/page-container";

export default function UploadLoading() {
  return (
    <PageContainer as="main" size="narrow" className="min-h-screen py-8 antialiased">
      <div className="flex flex-col gap-3 pb-6">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <Card className="border-border p-6 space-y-6">
        <div className="flex gap-2 border-b border-border pb-3">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
        <Skeleton className="h-44 w-full rounded-lg" />
        <div className="space-y-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </Card>
    </PageContainer>
  );
}
