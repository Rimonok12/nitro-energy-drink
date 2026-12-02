import { HeroScroll } from "@/components/hero/hero-scroll";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Preloader } from "@/components/layout/preloader";
import { Contact } from "@/components/sections/contact";
import { Features } from "@/components/sections/features";
import { Gallery } from "@/components/sections/gallery";
import { Marquee } from "@/components/sections/marquee";

export default function Home() {
  return (
    <>
      <Preloader />
      <Navbar />
      <main>
        <HeroScroll />
        <Marquee />
        <Features />
        <Gallery />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
