import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Say hello",
  description: "Report a bug, suggest a tool or just say hi.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-display text-4xl font-bold text-primary">Knock knock. 👋</h1>
      <p className="mb-7 mt-2 text-muted">
        Found a bug, dreaming of a tool, or just passing through? Leave a note.
      </p>
      <ContactForm />
      <p className="mt-5 text-xs leading-relaxed text-muted">
        Unlike the tools, this form sends what you type to us by email. See the{" "}
        <Link href="/disclaimer" className="underline">disclaimer</Link>.
      </p>
    </div>
  );
}
