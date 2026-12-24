"use client";

import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { cn } from "cn";
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import type * as React from "react";
import { Button } from "~/components/shadcn/button";

const toast = ToastPrimitive.createToastManager();

type ToastTone = {
  kicker: string;
  strip: string;
  icon: React.ReactNode;
};

const TONE_MAP: Record<string, ToastTone> = {
  success: {
    kicker: "Confirmed",
    strip: "bg-green text-white",
    icon: <CircleCheckIcon aria-hidden="true" />,
  },
  info: {
    kicker: "Dispatch",
    strip: "bg-navy text-white",
    icon: <InfoIcon aria-hidden="true" />,
  },
  warning: {
    kicker: "Caution",
    strip: "bg-accent text-navy",
    icon: <TriangleAlertIcon aria-hidden="true" />,
  },
  error: {
    kicker: "Alert",
    strip: "bg-maroon text-white",
    icon: <OctagonXIcon aria-hidden="true" />,
  },
  loading: {
    kicker: "In Progress",
    strip: "bg-primary text-primary-foreground",
    icon: <Loader2Icon className="animate-spin" aria-hidden="true" />,
  },
};

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />;
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />;
}

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto w-auto max-w-[420px] outline-none sm:right-6 sm:bottom-6 sm:left-auto sm:mx-0 sm:w-full",
        className,
      )}
      {...props}
    />
  );
}

function Toast({ className, ...props }: ToastPrimitive.Root.Props) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      className={cn(
        "group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom overflow-visible rounded-sm border border-border bg-card text-foreground shadow-[4px_4px_0_var(--border)] will-change-transform outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40",
        "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.7rem] [--scale:calc(max(0,1-(var(--toast-index)*0.07)))] [--shrink:calc(1-var(--scale))]",
        "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_460ms_cubic-bezier(0.22,1,0.36,1),opacity_240ms_ease,height_160ms_ease]",
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+2px)] after:w-full after:content-['']",
        "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
        "data-limited:opacity-0 data-starting-style:[transform:translateY(150%)]",
        "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
        "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        className,
      )}
      {...props}
    />
  );
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex min-w-0 flex-1 flex-col transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:opacity-0 data-expanded:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn(
        "font-serif text-[16px] leading-snug font-extrabold tracking-[-0.025em] text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function ToastDescription({ className, ...props }: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("mt-0.5 text-xs leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

function ToastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn(
        "mt-2.5 h-7 self-start rounded-sm border-border bg-background px-2.5 text-[11px] font-semibold tracking-[0.04em] text-foreground hover:bg-muted",
        className,
      )}
      {...props}
    />
  );
}

function ToastClose({
  className,
  children,
  render = <Button variant="outline" size="icon-sm" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "relative -mr-1.5 size-6 shrink-0 rounded-sm text-muted-foreground after:absolute after:-inset-1.5 after:content-[''] hover:bg-muted hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children ?? <XIcon className="size-3.5" aria-hidden="true" />}
    </ToastPrimitive.Close>
  );
}

function ToastDispatchStrip({ type }: { type: string | undefined }) {
  const tone = type ? TONE_MAP[type] : undefined;
  const stripClass = tone?.strip ?? "bg-muted text-foreground";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex w-10 shrink-0 items-center justify-center self-stretch border-r border-border [&_svg]:size-4",
        stripClass,
      )}
    >
      {tone?.icon ?? <InfoIcon aria-hidden="true" />}
    </div>
  );
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager();

  return toasts.map((toastItem) => {
    const kicker = toastItem.type ? TONE_MAP[toastItem.type]?.kicker : "Notice";
    const hasAction = Boolean(toastItem.actionProps);

    return (
      <Toast key={toastItem.id} toast={toastItem}>
        <div className="flex h-full overflow-hidden rounded-sm">
          <ToastDispatchStrip type={toastItem.type} />
          <ToastContent>
            <div className="flex items-center justify-between gap-2 border-b border-border/70 px-3.5 py-1.5">
              <span className="text-[9px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                {kicker}
              </span>
              <ToastClose />
            </div>
            <div className="flex flex-1 flex-col px-3.5 py-2.5">
              <ToastTitle />
              <ToastDescription />
              {hasAction && <ToastAction />}
            </div>
          </ToastContent>
        </div>
      </Toast>
    );
  });
}

function Toaster({ children, toastManager = toast, ...props }: ToastPrimitive.Provider.Props) {
  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  );
}

const createToastManager = ToastPrimitive.createToastManager;
const useToastManager = ToastPrimitive.useToastManager;

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastList,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
  toast,
  useToastManager,
};
