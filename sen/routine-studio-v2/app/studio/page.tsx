import type { Metadata } from "next";
import StudioApp from "../../components/StudioApp";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "Build a picture routine, run it in Child mode or First / Then, and print it. Free and saved only on this device.",
  alternates: { canonical: "/studio" },
};

export default function StudioPage() {
  return (
    <div id="main">
      <StudioApp />
    </div>
  );
}
