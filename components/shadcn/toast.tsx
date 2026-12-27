"use client";

import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { cn } from "cn";
import {
  CircleCheckIcon,
  InfoIcon,
  LoaderIcon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import * as React from "react";
import { Button } from "./button";

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

const ToastPositionContext = React.createContext<ToastPosition>("bottom-right");

function useToastPosition() {
  return React.useContext(ToastPositionContext);
}

const VIEWPORT_POSITION_CLASSES: Record<ToastPosition, string> = {
  "top-left": "top-4 left-4 right-4 sm:right-auto sm:w-full",
  "top-center": "top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] sm:w-full",
  "top-right": "top-4 right-4 left-4 sm:left-auto sm:w-full",
  "bottom-left": "bottom-4 left-4 right-4 sm:right-auto sm:w-full",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] sm:w-full",
  "bottom-right": "bottom-4 right-4 left-4 sm:left-auto sm:w-full",
};

const ROOT_ANCHOR_CLASSES: Record<ToastPosition, string> = {
  "top-left": "top-0 left-0 origin-top",
  "top-center": "top-0 left-1/2 -translate-x-1/2 origin-top",
  "top-right": "top-0 right-0 origin-top",
  "bottom-left": "bottom-0 left-0 origin-bottom",
  "bottom-center": "bottom-0 left-1/2 -translate-x-1/2 origin-bottom",
  "bottom-right": "bottom-0 right-0 origin-bottom",
};

const toast = ToastPrimitive.createToastManager();

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />;
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />;
}

function ToastViewport({
  className,
  position = "bottom-right",
  ...props
}: ToastPrimitive.Viewport.Props & { position?: ToastPosition }) {
  const contextPosition = useToastPosition();
  const resolvedPosition = position ?? contextPosition;

  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      data-position={resolvedPosition}
      className={cn(
        "pointer-events-none fixed z-50 max-w-xs outline-none",
        VIEWPORT_POSITION_CLASSES[resolvedPosition],
        className,
      )}
      {...props}
    />
  );
}

function Toast({
  className,
  position,
  ...props
}: ToastPrimitive.Root.Props & { position?: ToastPosition }) {
  const contextPosition = useToastPosition();
  const resolvedPosition = position ?? contextPosition;
  const isTop = resolvedPosition.startsWith("top");

  return (
    <ToastPrimitive.Root
      data-slot="toast"
      data-position={resolvedPosition}
      className={cn(
        "group/toast pointer-events-auto absolute z-[calc(1000-var(--toast-index))] w-full select-none rounded-lg border bg-popover text-popover-foreground shadow-sm outline-none will-change-transform focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        ROOT_ANCHOR_CLASSES[resolvedPosition],
        "[--gap:0.625rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--peek:0.625rem] [--scale:calc(max(0,1-(var(--toast-index)*0.08)))] [--shrink:calc(1-var(--scale))]",
        isTop
          ? [
              "[--offset-y:calc(var(--toast-offset-y)+calc(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))]",
              "transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek))+(var(--shrink)*var(--height))))_scale(var(--scale))]",
              "after:absolute after:bottom-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
              "data-starting-style:transform-[translateY(-150%)]",
              "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:transform-[translateY(-150%)]",
            ]
          : [
              "[--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))]",
              "transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]",
              "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
              "data-starting-style:transform-[translateY(150%)]",
              "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:transform-[translateY(150%)]",
            ],
        "h-(--height) [transition:transform_450ms_cubic-bezier(0.22,1,0.36,1),opacity_450ms,height_150ms]",
        "data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))] data-expanded:h-(--toast-height)",
        "data-limited:opacity-0",
        "data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-150%))]",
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
        "flex h-full items-center gap-2.5 overflow-hidden px-3.5 py-2.5 transition-opacity duration-200 ease-out data-behind:opacity-0 data-expanded:opacity-100",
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
      className={cn("text-xs leading-tight font-medium text-foreground", className)}
      {...props}
    />
  );
}

function ToastDescription({ className, ...props }: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("text-[11.5px] leading-normal text-muted-foreground", className)}
      {...props}
    />
  );
}

function ToastAction({
  className,
  render = <Button variant="ghost" size="xs" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("h-6 shrink-0 px-2 text-xs font-medium", className)}
      {...props}
    />
  );
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-xs" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "relative -mr-1 size-6 shrink-0 text-muted-foreground/70 transition-colors after:absolute after:-inset-2 after:content-[''] hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </ToastPrimitive.Close>
  );
}

function ToastIcon({ type }: { type: string | undefined }) {
  const icons: Record<string, React.ReactNode> = {
    success: (
      <CircleCheckIcon
        className="size-4 text-emerald-600 dark:text-emerald-400"
        aria-hidden="true"
      />
    ),
    info: <InfoIcon className="size-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />,
    warning: (
      <TriangleAlertIcon className="size-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
    ),
    error: <OctagonXIcon className="text-destructive size-4" aria-hidden="true" />,
    loading: (
      <LoaderIcon className="text-muted-foreground size-4 animate-spin" aria-hidden="true" />
    ),
  };

  if (!type || !icons[type]) {
    return null;
  }

  return (
    <span
      data-slot="toast-icon"
      className="flex shrink-0 items-center justify-center [&_svg]:pointer-events-none"
    >
      {icons[type]}
    </span>
  );
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager();

  return toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      <ToastContent>
        <ToastIcon type={toastItem.type} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastAction />
        <ToastClose />
      </ToastContent>
    </Toast>
  ));
}

function Toaster({
  children,
  toastManager = toast,
  position = "bottom-right",
  ...props
}: ToastPrimitive.Provider.Props & { position?: ToastPosition }) {
  return (
    <ToastPositionContext.Provider value={position}>
      <ToastProvider toastManager={toastManager} {...props}>
        {children}
        <ToastPortal>
          <ToastViewport position={position}>
            <ToastList />
          </ToastViewport>
        </ToastPortal>
      </ToastProvider>
    </ToastPositionContext.Provider>
  );
}

const createToastManager = ToastPrimitive.createToastManager;
const useToastManager = ToastPrimitive.useToastManager;

export {
  createToastManager,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  Toaster,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  toast,
  useToastManager,
};
