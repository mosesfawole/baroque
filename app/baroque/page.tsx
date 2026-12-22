import CommandChain from "@/components/agents/CommandChain";
import Footer from "@/components/ui/Footer";
import Navbar from "@/components/ui/Navbar";
import { baroqueAgents } from "@/data/baroque";
import { strawHatCrew } from "@/data/strawhat";
import { withImages } from "@/lib/images";

export const metadata = {
  title: "The Agents",
  description: "The Baroque Works chain of command, with every real name hidden until you uncover it.",
};

export default function BaroquePage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="desk">
        <header className="page-head wrap">
          <h1 className="shout">The chain of command</h1>
          <p>The lower the number, the higher the rank. Most agents worked in pairs and knew each other only by codename.</p>
        </header>
        <CommandChain characters={withImages([...baroqueAgents, ...strawHatCrew])} />
      </main>
      <Footer />
    </>
  );
}
