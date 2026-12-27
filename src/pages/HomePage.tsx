import { useEffect } from "react";
import { NightNav } from "../components/home/NightNav";
import { Hero } from "../components/Hero";
import { SelectedWork } from "../components/home/SelectedWork";
import { About } from "../components/About";
import { InstagramGallery } from "../components/home/InstagramGallery";
import { Contact } from "../components/Contact";
import { HomeFooter } from "../components/home/HomeFooter";
import { Scenery } from "../components/home/Scenery";
import { useSmoothScroll } from "../components/home/smoothScroll";

// Homepage: a night in the hills above Dharamshala.
// The shared Navbar and Footer are still used by the project pages.
export const HomePage = () => {
  useSmoothScroll();
  // Lets shared, fixed elements (like the back-to-top button) match the night theme.
  useEffect(() => {
    // Arriving from another page with a #section in the link: scroll to it once laid out.
    const id = window.location.hash.slice(1);
    if (id) window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 120);
    document.body.classList.add("is-night");
    return () => document.body.classList.remove("is-night");
  }, []);

  return (
  <div className="night">
    <a href="#main" className="nt-skip">Skip to content</a>
    <NightNav />
    <main id="main" tabIndex={-1} aria-label="Kreshant Kumar, graphic designer portfolio">
      <Hero />
      <Scenery kind="meadow" className="nt-meadowrun" />
      <SelectedWork />
      <About />
      <InstagramGallery />
      <Contact />
    </main>
    <HomeFooter />
    {/* Static grain over the whole page; no animation, so no repaints. */}
    <div className="nt-grain" aria-hidden />
  </div>
  );
};
