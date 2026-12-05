import NovaAccountGate from "../../components/NovaAccountGate";
import type { Metadata } from "next";
import StudioApp from "../../components/StudioApp";
import NovaStudioControls from "../../components/NovaStudioControls";
import { PackProvider } from "../../components/PackContext";
export const metadata: Metadata = { title: "Routine Studio · NOVA Golden Steps", description: "Your full-page visual routine workspace." };
export default function StudioPage() {
  return <NovaAccountGate><PackProvider><div id="main"><NovaStudioControls /><StudioApp /></div></PackProvider></NovaAccountGate>;
}
