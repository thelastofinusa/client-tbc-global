import { Skeleton } from "~/components/shadcn/skeleton";

export const AuthLoading = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="mt-2 h-9 w-56" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>

      <Skeleton className="h-12 w-full" />
    </div>
  );
};
