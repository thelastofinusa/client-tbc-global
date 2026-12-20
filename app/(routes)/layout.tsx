import RoutesLayoutClient from "./client";

export default function RoutesLayout(props: Readonly<LayoutProps<"/">>) {
  return <RoutesLayoutClient>{props.children}</RoutesLayoutClient>;
}
