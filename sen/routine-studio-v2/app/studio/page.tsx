import type { Metadata } from "next";
import StudioApp from "../../components/StudioApp";
import NovaStudioControls from "../../components/NovaStudioControls";
export const metadata: Metadata = { title: "Routine Studio · NOVA Golden Steps", description: "Your full-page visual routine workspace." };
export default function StudioPage() {
  return <div id="main"><NovaStudioControls /><StudioApp /></div>;
}
