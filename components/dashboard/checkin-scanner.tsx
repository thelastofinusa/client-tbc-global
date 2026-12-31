"use client";

import { track } from "@vercel/analytics";
import { format } from "date-fns";
import jsQR from "jsqr";
import {
  ArrowRightIcon,
  CameraIcon,
  CameraOffIcon,
  CheckCircle2Icon,
  CircleAlertIcon,
  RotateCcwIcon,
  ScanLineIcon,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { submitCheckIn } from "~/lib/dashboard/attendance";
import {
  type CheckInData,
  CODE_ROTATE_SECONDS,
  isExpired,
  parseCheckIn,
} from "~/lib/dashboard/checkin";
import { cn } from "~/lib/utils";
import { Button } from "../shadcn/button";
import { Input } from "../shadcn/input";

type Result =
  | { kind: "success"; data: CheckInData; at: number }
  | { kind: "duplicate"; data: CheckInData }
  | { kind: "error"; message: string };

function trackCheckIn(status: "success" | "duplicate" | "error") {
  track("checkin_submitted", { status });
}

export function CheckInScanner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const frameRef = React.useRef<number | null>(null);

  const [scanning, setScanning] = React.useState(false);
  const [submittingManual, setSubmittingManual] = React.useState(false);
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<Result | null>(null);
  const [manual, setManual] = React.useState("");

  const stopCamera = React.useCallback(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    for (const track of streamRef.current?.getTracks() ?? []) track.stop();
    streamRef.current = null;
    setScanning(false);
  }, []);

  const handleData = React.useCallback(
    (data: CheckInData) => {
      stopCamera();

      if (isExpired(data)) {
        trackCheckIn("error");
        setResult({
          kind: "error",
          message:
            "This code has expired. Ask the usher to show the current one.",
        });
        return;
      }

      void submitCheckIn({ serviceId: data.serviceId, code: data.code })
        .then((outcome) => {
          if (outcome.status === "error") {
            trackCheckIn("error");
            setResult({ kind: "error", message: outcome.message });
            return;
          }
          const confirmed: CheckInData = {
            sessionId: data.sessionId,
            serviceId: outcome.service.id,
            service: outcome.service.name,
            day: outcome.service.day,
            time: outcome.service.time,
            code: outcome.code,
            expiresAt: data.expiresAt,
            rotateSeconds: data.rotateSeconds ?? CODE_ROTATE_SECONDS,
          };
          if (outcome.status === "added") {
            trackCheckIn("success");
            setResult({ kind: "success", data: confirmed, at: outcome.at });
          } else {
            trackCheckIn("duplicate");
            setResult({ kind: "duplicate", data: confirmed });
          }
        })
        .catch(() => {
          trackCheckIn("error");
          setResult({
            kind: "error",
            message:
              "Something went wrong. Check your connection and try again.",
          });
        });
    },
    [stopCamera],
  );

  const handleText = React.useCallback(
    (text: string) => {
      const data = parseCheckIn(text);
      if (!data) {
        stopCamera();
        trackCheckIn("error");
        setResult({
          kind: "error",
          message: "That QR code isn’t a church check-in code.",
        });
        return;
      }
      handleData(data);
    },
    [handleData, stopCamera],
  );

  React.useEffect(() => {
    if (!searchParams.get("code")) return;
    const data = parseCheckIn(`?${searchParams.toString()}`);
    router.replace("/dashboard/scan");
    if (data) handleData(data);
  }, [searchParams, router, handleData]);

  React.useEffect(() => stopCamera, [stopCamera]);

  const startCamera = async () => {
    setResult(null);
    setCameraError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("This browser can’t open the camera.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play();
      setScanning(true);

      const tick = () => {
        const canvas = canvasRef.current;
        const el = videoRef.current;
        if (!canvas || !el) return;

        if (el.readyState === el.HAVE_ENOUGH_DATA && el.videoWidth > 0) {
          const scale = Math.min(1, 640 / el.videoWidth);
          canvas.width = Math.round(el.videoWidth * scale);
          canvas.height = Math.round(el.videoHeight * scale);
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(el, 0, 0, canvas.width, canvas.height);
            const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(image.data, image.width, image.height, {
              inversionAttempts: "dontInvert",
            });
            if (code?.data) {
              handleText(code.data);
              return;
            }
          }
        }
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    } catch {
      setCameraError(
        "Camera access was blocked. Allow it in your browser, or enter the code on the right.",
      );
    }
  };

  const submitManual = (e: React.FormEvent) => {
    e.preventDefault();
    const value = manual.trim();
    if (!value || submittingManual) return;

    const parsed = parseCheckIn(value);
    if (parsed) {
      handleData(parsed);
      setManual("");
      return;
    }

    setSubmittingManual(true);
    void submitCheckIn({ code: value })
      .then((outcome) => {
        if (outcome.status === "error") {
          trackCheckIn("error");
          setResult({ kind: "error", message: outcome.message });
          return;
        }
        const confirmed: CheckInData = {
          sessionId: "",
          serviceId: outcome.service.id,
          service: outcome.service.name,
          day: outcome.service.day,
          time: outcome.service.time,
          code: outcome.code,
          expiresAt: 0,
          rotateSeconds: CODE_ROTATE_SECONDS,
        };
        if (outcome.status === "added") {
          trackCheckIn("success");
          setResult({ kind: "success", data: confirmed, at: outcome.at });
        } else {
          trackCheckIn("duplicate");
          setResult({ kind: "duplicate", data: confirmed });
        }
        setManual("");
      })
      .catch(() => {
        trackCheckIn("error");
        setResult({
          kind: "error",
          message: "Something went wrong. Check your connection and try again.",
        });
      })
      .finally(() => setSubmittingManual(false));
  };

  if (result) {
    return <ResultStrip result={result} onReset={() => setResult(null)} />;
  }

  return (
    <Frame stacked className="rounded-2xl">
      <FramePanel className="grid grid-cols-1 gap-6 rounded-xl p-5 sm:grid-cols-[260px_1fr] sm:items-start sm:p-6">
        {/* Left: Square viewfinder */}
        <div
          className={cn(
            "relative aspect-square w-full overflow-hidden rounded-xl border transition-colors",
            scanning
              ? "bg-navy border-border"
              : "bg-muted/25 border-border/80 border-dashed",
          )}
        >
          <video
            ref={videoRef}
            playsInline
            muted
            className={cn(
              "size-full object-cover transition-opacity duration-200",
              !scanning && "opacity-0",
            )}
          />
          <canvas ref={canvasRef} className="hidden" />

          {!scanning ? (
            <button
              type="button"
              onClick={startCamera}
              className="text-muted-foreground hover:text-foreground hover:bg-muted/40 absolute inset-0 flex flex-col items-center justify-center gap-2.5 p-6 text-center transition-colors"
            >
              <ScanLineIcon className="size-7 opacity-70" aria-hidden="true" />
              <span className="text-xs font-medium">Click to start camera</span>
            </button>
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-8"
            >
              <span className="absolute top-0 left-0 size-6 rounded-tl-md border-t-2 border-l-2 border-white/90" />
              <span className="absolute top-0 right-0 size-6 rounded-tr-md border-t-2 border-r-2 border-white/90" />
              <span className="absolute bottom-0 left-0 size-6 rounded-bl-md border-b-2 border-l-2 border-white/90" />
              <span className="absolute right-0 bottom-0 size-6 rounded-br-md border-r-2 border-b-2 border-white/90" />
            </div>
          )}
        </div>

        {/* Right: Editorial controls */}
        <div className="flex flex-col gap-6 sm:pt-1">
          <div className="space-y-2">
            <p className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">
              01 · Camera scan
            </p>
            <p className="text-sm leading-relaxed">
              Point your camera at the QR code shown by an usher. It records
              your attendance automatically as soon as it’s in frame.
            </p>
            <div className="pt-1">
              {scanning ? (
                <Button variant="outline" size="sm" onClick={stopCamera}>
                  <CameraOffIcon className="size-3.5" />
                  Stop camera
                </Button>
              ) : (
                <Button size="sm" onClick={startCamera}>
                  <CameraIcon className="size-3.5" />
                  Open camera
                </Button>
              )}
            </div>
            {cameraError && (
              <p className="text-destructive pt-1 text-xs leading-relaxed">
                {cameraError}
              </p>
            )}
          </div>

          <div className="border-border/70 border-t pt-6">
            <p className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">
              02 · Enter code instead
            </p>
            <form onSubmit={submitManual} className="mt-3 flex gap-2">
              <Input
                aria-label="Check-in code or link"
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="e.g. 7K2M9QX4TB"
                autoComplete="off"
                className="bg-background font-mono text-xs tracking-[0.12em] uppercase placeholder:tracking-normal placeholder:normal-case"
              />
              <Button
                type="submit"
                variant="dark"
                size="sm"
                className="h-9 shrink-0 px-4"
                disabled={submittingManual || !manual.trim()}
                isLoading={submittingManual}
                loadingTxt="Checking.."
              >
                Check in
                <ArrowRightIcon className="size-3.5" />
              </Button>
            </form>
            <p className="text-muted-foreground mt-2 text-[11px]">
              You can also paste the full check-in link.
            </p>
          </div>
        </div>
      </FramePanel>

      <FrameFooter className="flex-row items-center justify-between gap-3 px-5 py-3 text-xs sm:px-6">
        <span className="text-muted-foreground">
          Codes rotate every {CODE_ROTATE_SECONDS}s
        </span>
        <span className="text-muted-foreground font-mono text-[10px] uppercase">
          {scanning ? "Scanner active" : "Ready"}
        </span>
      </FrameFooter>
    </Frame>
  );
}

function ResultStrip({
  result,
  onReset,
}: {
  result: Result;
  onReset: () => void;
}) {
  if (result.kind === "error") {
    return (
      <Frame className="border-destructive/50 ring-destructive/30 rounded-2xl ring-1">
        <FramePanel className="flex flex-col justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3">
            <CircleAlertIcon
              className="text-destructive mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <h2 className="font-serif text-lg font-extrabold tracking-[-0.02em]">
                Couldn’t check you in
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {result.message}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onReset}>
            <RotateCcwIcon className="size-3.5" />
            Try again
          </Button>
        </FramePanel>
      </Frame>
    );
  }

  const { data } = result;
  const when = [data.day, data.time].filter(Boolean).join(" · ");
  const checkedAt = format(
    result.kind === "success" ? result.at : Date.now(),
    "h:mm:ss a",
  );

  return (
    <Frame
      stacked
      className={cn(
        "rounded-2xl ring-1",
        result.kind === "success"
          ? "border-emerald-500/40 ring-emerald-500/20"
          : "border-border/80 ring-border/40",
      )}
    >
      <FramePanel className="flex flex-col gap-5 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <CheckCircle2Icon
              className={cn(
                "size-5 shrink-0",
                result.kind === "success"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground",
              )}
              aria-hidden="true"
            />
            <div>
              <h2 className="font-serif text-lg font-extrabold tracking-[-0.02em]">
                {result.kind === "success"
                  ? "You’re checked in"
                  : "Already checked in today"}
              </h2>
              <p className="text-muted-foreground text-xs">
                {result.kind === "success"
                  ? "Welcome. Your attendance has been recorded."
                  : "You’d already scanned in for this service."}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onReset}>
            Scan another
          </Button>
        </div>

        <dl className="border-border/60 grid grid-cols-2 gap-4 border-t pt-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-muted-foreground font-mono text-[10px] uppercase">
              Service
            </dt>
            <dd className="mt-0.5 font-medium">{data.service}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground font-mono text-[10px] uppercase">
              When
            </dt>
            <dd className="mt-0.5 font-medium">{when || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground font-mono text-[10px] uppercase">
              Code
            </dt>
            <dd className="mt-0.5 font-mono text-xs font-medium">
              {data.code}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground font-mono text-[10px] uppercase">
              Time
            </dt>
            <dd className="mt-0.5 font-medium tabular-nums">{checkedAt}</dd>
          </div>
        </dl>
      </FramePanel>
    </Frame>
  );
}
