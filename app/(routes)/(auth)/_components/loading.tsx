import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { Separator } from "~/components/shadcn/separator";
import { Skeleton } from "~/components/shadcn/skeleton";
import type { SchemaKey } from "~/lib/validators";

export const AuthLoading: React.FC<{ type: SchemaKey }> = ({ type }) => {
  const isForgot = type === "forgot-password";
  const isVerify = type === "verify-email";
  const isSignUp = type === "sign-up";
  const isSignIn = type === "sign-in";
  const isSocialAllowed = !isForgot && !isVerify;

  return (
    <Frame stacked className="w-full rounded-2xl shadow-2xl">
      <FramePanel className="rounded-[20px] p-6 sm:p-8">
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-3.5 w-32" />
              {isSignIn && <Skeleton className="h-3.5 w-24" />}
            </div>
            <Skeleton className="mt-2 h-9 w-56 max-w-full" />
            <Skeleton className="h-5 w-72 max-w-full" />
          </div>

          {/* Google OAuth + divider */}
          {isSocialAllowed && (
            <>
              <Skeleton className="h-12 w-full rounded-md" />

              <div className="flex items-center gap-4">
                <Separator orientation="horizontal" className="flex-1" />
                <Skeleton className="h-3 w-24" />
                <Separator orientation="horizontal" className="flex-1" />
              </div>
            </>
          )}

          {/* Fields */}
          <div className="flex flex-col gap-3">
            {isSignUp && (
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-12 w-full rounded-md" />
                <Skeleton className="h-12 w-full rounded-md" />
              </div>
            )}

            {/* Email input */}
            <Skeleton className="h-12 w-full rounded-md" />

            {/* OTP input */}
            {isVerify && <Skeleton className="h-12 w-full rounded-md" />}

            {/* Password input */}
            {(isSignIn || isSignUp) && (
              <Skeleton className="h-12 w-full rounded-md" />
            )}

            {/* Privacy consent checkbox (sign-up) */}
            {isSignUp && (
              <div className="flex items-start gap-2.5 pt-1">
                <Skeleton className="mt-0.5 size-4 shrink-0 rounded-sm" />
                <Skeleton className="h-4 w-64 max-w-full" />
              </div>
            )}

            {/* Submit button */}
            <Skeleton className="h-12 w-full rounded-md" />

            {/* Resend code link */}
            {isVerify && (
              <div className="mt-1 flex justify-center">
                <Skeleton className="h-3.5 w-20" />
              </div>
            )}
          </div>
        </div>
      </FramePanel>

      <FrameFooter className="text-muted-foreground flex-col items-center gap-1.5 px-6 py-4 text-center text-xs sm:px-8 sm:text-[13px]">
        <Skeleton className="h-3.5 w-44" />
        {(isForgot || isVerify) && <Skeleton className="h-3.5 w-36" />}
      </FrameFooter>
    </Frame>
  );
};
