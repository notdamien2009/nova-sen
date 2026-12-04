import NovaAccountGate from "../../components/NovaAccountGate";
import type { Metadata } from "next";
import PrintView from "../../components/PrintView";

export const metadata: Metadata = {
  title: "Print your routine",
  description:
    "Print your picture routine on A4: a list, a strip, cut-out cards or a First / Then board.",
  robots: { index: false },
};

export default function PrintPage() {
  return <NovaAccountGate><PrintView /></NovaAccountGate>;
}
