import CrewRoll, { bountyOf } from "@/components/crew/CrewRoll";
import Footer from "@/components/ui/Footer";
import Navbar from "@/components/ui/Navbar";
import { strawHatCrew } from "@/data/strawhat";
import { withImages } from "@/lib/images";

export const metadata = {
  title: "Straw Hat Pirates",
  description: "The crew that brought down Baroque Works, ranked by bounty.",
};

export default function StrawHatPage() {
  const crew = withImages(strawHatCrew);
  const total = crew.reduce((sum, person) => sum + bountyOf(person), 0);
  return (
    <>
      <Navbar />
      <main id="main-content" className="deck">
        <header className="page-head wrap">
          <h1 className="shout">Nothing to hide</h1>
          <p>Ten people, real names, known to the whole world. Together they are worth {total.toLocaleString("en-US")} Berries.</p>
        </header>
        <div className="wrap"><CrewRoll characters={crew} /></div>
      </main>
      <Footer />
    </>
  );
}
