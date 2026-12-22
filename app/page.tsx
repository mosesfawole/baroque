import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import CaseFolder from "@/components/landing/CaseFolder";
import Briefing from "@/components/landing/Briefing";
import Matchups from "@/components/landing/Matchups";
import { baroqueAgents } from "@/data/baroque";
import { strawHatCrew } from "@/data/strawhat";
import { withImages } from "@/lib/images";

export default function HomePage() {
  const characters = withImages([...baroqueAgents, ...strawHatCrew]);
  const files = ["mr-1", "mr-0", "mr-3"].map((id) => characters.find((entry) => entry.id === id)!);
  return (
    <>
      <Navbar />
      <main id="main-content">
        <section className="opening">
          <h1><span>Baroque</span> <span>Works</span></h1>
          <CaseFolder files={files} />
          <p className="opening-text">
            A secret company where nobody used a real name, and the pirate crew that broke it open.
          </p>
        </section>
        <Briefing />
        <Matchups characters={characters} />
      </main>
      <Footer />
    </>
  );
}
