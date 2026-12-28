import {
  Container,
  Head,
  Heading,
  Html,
  Preview,
} from "@react-email/components";
import type React from "react";

interface ParentEmailProps {
  children: React.ReactNode;
  preview: string;
  heading: string;
}

export function ParentEmail({ children, heading, preview }: ParentEmailProps) {
  return (
    <Html>
      <Head />
      {preview && <Preview>{preview}</Preview>}
      <Container>
        {heading && <Heading>{heading}</Heading>}
        {children}
      </Container>
    </Html>
  );
}
