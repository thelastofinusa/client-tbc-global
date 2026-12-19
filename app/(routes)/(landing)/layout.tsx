import React from "react";

export default function LandingLayout(props: Readonly<LayoutProps<"/">>) {
  return <div>{props.children}</div>;
}
