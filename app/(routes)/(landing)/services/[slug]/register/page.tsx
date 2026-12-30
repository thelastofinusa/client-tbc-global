import type { Metadata } from "next";
import EventRegisterClient from "./client";

export const instant = false;

export const metadata: Metadata = {
  title: "Event Registration",
  description: "Register for an upcoming Living Flames event.",
};

export default function EventRegisterPage() {
  return <EventRegisterClient />;
}
