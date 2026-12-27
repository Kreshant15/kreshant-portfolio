// DripHiveProject.tsx
// DripHive case study, in DripHive's own street language (lime, orange, electric
// blue, purple on black) and connected to the night-sky homepage.
// - Remotion brand intro in the hero
// - Three.js merch showroom
// - Images drip lime paint on hover, like the project's card on the homepage
// - The website screens in a browser window with tabs; social posts in a phone feed
// Text comes from src/data/projects.ts; nothing here is invented.

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Player } from "@remotion/player";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { projects } from "../data/projects";
import { DripHiveIntro, DH, INTRO_FPS, INTRO_FRAMES } from "./driphive/DripHiveIntro";
import { CardFx } from "../components/home/cardEffects";
import { HomeFooter } from "../components/home/HomeFooter";
import "./driphive/driphive.css";

const MerchRack = lazy(() => import("./driphive/MerchRack"));

const project = projects.find((p) => p.id === "driphive")!;
const next = projects.find((p) => p.id === "vexel");

/** Web-sized copy of a DripHive image (see public/images/projects/driphive/web). */
const web = (src: string) => src.replace("/driphive/", "/driphive/web/").replace(/\.(png|jpe?g)$/i, ".webp");
const section = (title: string) => project.sections?.find((s) => s.title === title);
const paras = (text?: string) => (text ?? "").split("\n\n").filter(Boolean);

type Shot = { src: string; alt: string };

export const DripHiveProject = () => {
  const [box, setBox] = useState<{ list: Shot[]; i: number } | null>(null);
  const [reduced, setReduced] = useState(false);
  const [tall, setTall] = useState(false);

  useEffect(() => {
    document.title = "DripHive, brand identity: Kreshant Kumar";
    document.body.classList.add("is-night");
    // Page-only fonts: Poppins (the brand's body face) and Rubik Wet Paint (dripping display)
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;800;900&family=Rubik+Wet+Paint&display=swap";
    document.head.appendChild(link);
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mq = window.matchMedia("(max-width: 700px)");
    const apply = () => { setReduced(rm.matches); setTall(mq.matches); };
    apply();
    rm.addEventListener("change", apply);
    mq.addEventListener("change", apply);
    window.scrollTo(0, 0);
    return () => { document.body.classList.remove("is-night"); link.remove(); rm.removeEventListener("change", apply); mq.removeEventListener("change", apply); };
  }, []);

  const open = (list: Shot[], i: number) => setBox({ list, i });

  const brand = section("Brand Direction");
  const explore = section("Design Exploration");
  const merch = section("Merch & Applications");
  const social = section("Social Media");
  const site = section("Website & Digital");
  const mock = section("Mockups & Real-World Presence");
  const concept = section("Concept");
  const end = section("Conclusion");

  const merchItems = useMemo(() => {
    const names: Record<string, string> = {
      "black-hoodie": "Hoodie", "black-shirt": "Oversized tee", "Hanging-tshirt-1": "Graphic tee",
      "Free-Skateboard": "Skateboard", "Nike-Mockup": "Sneakers", sweatshirt: "Sweatshirt",
    };
    return (merch?.images ?? []).map((src) => {
      const key = src.split("/").pop()!.replace(/\.[a-z]+$/i, "");
      return { src: web(src), name: names[key] ?? key };
    });
  }, [merch]);

  // The site screens, including the homepage screen that's in the project folder
  const screens = useMemo(() => {
    const list = [{ src: "/images/projects/driphive/web/site-home.webp", name: "Home" }];
    (site?.images ?? []).forEach((s) => {
      const key = s.split("/").pop()!.replace(/^site-|\.[a-z]+$/gi, "");
      list.push({ src: web(s), name: key.charAt(0).toUpperCase() + key.slice(1) });
    });
    return list;
  }, [site]);

  return (
    <div className="dh">
      <a href="#dh-main" className="nt-skip">Skip to content</a>
      <header className="dh-bar">
        <Link to="/#work" className="dh-bar-back"><ArrowLeft className="h-4 w-4" aria-hidden /> All work</Link>
        <span className="dh-bar-title" aria-hidden>DRIP<b>HIVE</b></span>
        {next && <Link to={`/projects/${next.id}`} className="dh-bar-next">Next: {next.title} <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>}
      </header>

      <main id="dh-main">
        {/* ── Hero: Remotion brand intro ── */}
        <section className="dh-hero" aria-labelledby="dh-title">
          <div className={`dh-film ${tall ? "is-tall" : ""}`}>
            <Player
              component={DripHiveIntro}
              inputProps={{ image: web(project.hero ?? project.image) }}
              durationInFrames={INTRO_FRAMES}
              fps={INTRO_FPS}
              compositionWidth={tall ? 1080 : 1600}
              compositionHeight={tall ? 1350 : 900}
              style={{ width: "100%", height: "100%" }}
              autoPlay={!reduced}
              loop
              initialFrame={reduced ? 110 : 0}
              controls={false}
              clickToPlay={false}
              initiallyMuted
              acknowledgeRemotionLicense
            />
            <span className="sr-only">Animated intro: lime paint drips down to reveal a DripHive campaign image, and the DripHive wordmark appears with the line "The pulse of street culture."</span>
          </div>
          <div className="dh-intro">
            <h1 id="dh-title" className="dh-title">DripHive</h1>
            <p className="dh-lede">{project.description}</p>
            <dl className="dh-tags">
              {[["Client", project.client], ["Category", project.category], ["Year", project.date], ["Type", project.tags.join(", ")]].map(([k, v]) => (
                <div key={k} className="dh-hangtag"><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── Overview ── */}
        <Block label="Overview">
          <div className="dh-overview">
            {paras(project.fullDescription).map((p, i) => <p key={i} className={i === 0 ? "dh-pull" : ""}>{p}</p>)}
          </div>
          <div className="dh-duo">
            {(project.gallery ?? []).slice(2, 4).map((src, i, arr) => (
              <DripImage key={src} src={web(src)} alt={`DripHive model poster ${i + 1}`} onOpen={() => open(arr.map((s, k) => ({ src: web(s), alt: `DripHive model poster ${k + 1}` })), i)} />
            ))}
          </div>
        </Block>

        {concept && (
          <Block label={concept.title} title="Raw, loud and unapologetic.">
            <div className="dh-columns">{paras(concept.content).map((p, i) => <p key={i}>{p}</p>)}</div>
          </Block>
        )}

        {brand && (
          <Block label={brand.title} title="Contrast is the system.">
            <div className="dh-columns">{paras(brand.content).map((p, i) => <p key={i}>{p}</p>)}</div>
            <ul className="dh-stickers">
              {brand.images.map((src, i) => {
                const list = brand.images.map((s) => ({ src: web(s), alt: `DripHive ${label(s)}` }));
                return <li key={src} style={{ ["--r" as string]: `${[-2.5, 1.8, -1.2][i % 3]}deg` }}><DripImage src={web(src)} alt={list[i].alt} onOpen={() => open(list, i)} sticker /></li>;
              })}
            </ul>
          </Block>
        )}

        {explore && (
          <Block label={explore.title} title="Push it, then pull it back.">
            <div className="dh-columns">{paras(explore.content).map((p, i) => <p key={i}>{p}</p>)}</div>
            <div className="dh-stack">
              {explore.images.map((src, i) => {
                const list = explore.images.map((s, k) => ({ src: web(s), alt: `DripHive design exploration ${k + 1}` }));
                return <DripImage key={src} src={web(src)} alt={list[i].alt} onOpen={() => open(list, i)} />;
              })}
            </div>
          </Block>
        )}

        {merch && (
          <Block label={merch.title} title="Every piece is a statement." wide>
            <div className="dh-columns">{paras(merch.content).map((p, i) => <p key={i}>{p}</p>)}</div>
            <Suspense fallback={<div className="dh-rack-stage" />}>
              <MerchRack items={merchItems} onOpen={(i) => open(merchItems.map((m) => ({ src: m.src, alt: `DripHive ${m.name}` })), i)} />
            </Suspense>
          </Block>
        )}

        {social && (
          <Block label={social.title} title="Made to stop the scroll.">
            <div className="dh-social">
              <div className="dh-columns">{paras(social.content).map((p, i) => <p key={i}>{p}</p>)}</div>
              <div className="dh-phone" aria-label="Social posts in a phone feed">
                <div className="dh-phone-notch" aria-hidden />
                <div className="dh-feed">
                  <ul className={reduced ? "" : "is-rolling"}>
                    {[...social.images, ...social.images].map((src, i) => {
                      const k = i % social.images.length;
                      const list = social.images.map((s, j) => ({ src: web(s), alt: `DripHive social post ${j + 1}` }));
                      return (
                        <li key={i} aria-hidden={i >= social.images.length ? true : undefined}>
                          <span className="dh-post-head" aria-hidden><i />driphive</span>
                          <button type="button" tabIndex={i >= social.images.length ? -1 : 0} onClick={() => open(list, k)} aria-label={`Open ${list[k].alt}`}>
                            <img src={web(src)} alt="" loading="lazy" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </Block>
        )}

        {site && <Block label={site.title} title="The same voice, on screen." wide><Browser screens={screens} intro={paras(site.content)} onOpen={(i) => open(screens.map((s) => ({ src: s.src, alt: `DripHive website, ${s.name} page` })), i)} /></Block>}

        {mock && (
          <Block label={mock.title} title="Out on the street." wide>
            <div className="dh-columns">{paras(mock.content).map((p, i) => <p key={i}>{p}</p>)}</div>
            <div className="dh-street">
              {[...mock.images, "/images/projects/driphive/ad-banner-skateboard.webp"].map((src, i, arr) => {
                const list = arr.map((s) => ({ src: web(s), alt: `DripHive ${label(s)}` }));
                return <DripImage key={src} src={web(src)} alt={list[i].alt} onOpen={() => open(list, i)} className={i === 0 ? "is-big" : ""} />;
              })}
            </div>
          </Block>
        )}

        {end && (
          <Block label={end.title}>
            <div className="dh-outro">{paras(end.content).map((p, i) => <p key={i} className={i === 0 ? "dh-pull" : ""}>{p}</p>)}</div>
            {next && (
              <Link to={`/projects/${next.id}`} className="dh-next">
                <span><small>Next project</small><b>{next.title}</b><em>{next.description}</em></span>
                <img src={next.image} alt="" loading="lazy" />
              </Link>
            )}
          </Block>
        )}
      </main>
      <HomeFooter />

      <Lightbox box={box} setBox={setBox} />
      <div className="nt-grain" aria-hidden />
    </div>
  );
};

/** "Logos.webp" → "logos" */
function label(src: string) {
  return src.split("/").pop()!.replace(/\.[a-z]+$/i, "").replace(/[-_]/g, " ").toLowerCase();
}

/* ── A section with a dripping label ─────────────────────────── */
function Block({ label, title, children, wide }: { label: string; title?: string; children: ReactNode; wide?: boolean }) {
  const id = `dh-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section className={`dh-block ${wide ? "is-wide" : ""}`} aria-labelledby={id}>
      <div className="dh-wrap">
        <div className="dh-block-head">
          <h2 id={id} className="dh-label">{label}</h2>
          <svg className="dh-drips" viewBox="0 0 120 40" aria-hidden focusable="false">
            {[8, 30, 52, 77, 101].map((x, i) => (
              <motion.path
                key={x}
                d={`M${x - 4} 0 L${x + 4} 0 L${x + 3} ${12 + (i % 3) * 7} A4 4 0 1 1 ${x - 3} ${12 + (i % 3) * 7} Z`}
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 1 }}
                transition={{ duration: 0.9, delay: i * 0.08, ease: [0.5, 0, 0.75, 0] }}
                style={{ transformOrigin: "50% 0" }}
              />
            ))}
          </svg>
          {title && <p className="dh-head">{title}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

/* ── An image that drips lime paint on hover (the homepage card effect) ── */
function DripImage({ src, alt, onOpen, sticker, className = "" }: { src: string; alt: string; onOpen: () => void; sticker?: boolean; className?: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const fx = useRef<CardFx | null>(null);
  useEffect(() => {
    const c = cv.current;
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try { fx.current = new CardFx(c, "drips", DH.lime); fx.current.resize(); } catch { /* no canvas */ }
    const ro = new ResizeObserver(() => fx.current?.resize());
    ro.observe(c);
    return () => { ro.disconnect(); fx.current?.destroy(); };
  }, []);
  const pos = (e: React.PointerEvent) => { const b = cv.current!.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] as const; };
  return (
    <button
      type="button"
      className={`dh-img ${sticker ? "is-sticker" : ""} ${className}`}
      onClick={onOpen}
      aria-label={`Open ${alt}`}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") fx.current?.enter(...pos(e)); }}
      onPointerMove={(e) => { if (e.pointerType === "mouse") fx.current?.move(...pos(e)); }}
      onPointerLeave={() => fx.current?.leave()}
    >
      <img src={src} alt="" loading="lazy" decoding="async" />
      <canvas ref={cv} aria-hidden />
    </button>
  );
}

/* ── Website screens in a browser window with tabs ── */
function Browser({ screens, intro, onOpen }: { screens: { src: string; name: string }[]; intro: string[]; onOpen: (i: number) => void }) {
  const [tab, setTab] = useState(0);
  return (
    <div className="dh-site">
      <div className="dh-columns">{intro.map((p, i) => <p key={i}>{p}</p>)}</div>
      <div className="dh-browser">
        <div className="dh-browser-top">
          <span className="dh-dots" aria-hidden><i /><i /><i /></span>
          <div className="dh-browser-tabs" role="tablist" aria-label="Website pages">
            {screens.map((s, i) => (
              <button key={s.src} type="button" role="tab" id={`dh-tab-${i}`} aria-selected={tab === i} aria-controls="dh-screen" tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                  if (d) { e.preventDefault(); const n = (i + d + screens.length) % screens.length; setTab(n); document.getElementById(`dh-tab-${n}`)?.focus(); }
                }}>
                {s.name}
              </button>
            ))}
          </div>
          <span className="dh-url" aria-hidden>driphive.com/{tab === 0 ? "" : screens[tab].name.toLowerCase()}</span>
        </div>
        <div id="dh-screen" role="tabpanel" aria-labelledby={`dh-tab-${tab}`} className="dh-screen">
          <button type="button" onClick={() => onOpen(tab)} aria-label={`Open the ${screens[tab].name} page full size`}>
            <motion.img key={screens[tab].src} src={screens[tab].src} alt="" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Lightbox ── */
function Lightbox({ box, setBox }: { box: { list: Shot[]; i: number } | null; setBox: (b: { list: Shot[]; i: number } | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const from = useRef<Element | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (box && !d.open) { from.current = document.activeElement; d.showModal(); }
    if (!box && d.open) d.close();
  }, [box]);
  const close = () => { setBox(null); (from.current as HTMLElement | null)?.focus(); };
  const step = (k: number) => box && setBox({ list: box.list, i: (box.i + k + box.list.length) % box.list.length });
  const cur = box?.list[box.i];
  return (
    <dialog ref={ref} className="dh-box" aria-label={cur?.alt ?? "Image"} onClose={close}
      onClick={(e) => { if (e.target === ref.current) close(); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
      {cur && <img src={cur.src} alt={cur.alt} />}
      <div className="dh-box-ctl">
        {box && box.list.length > 1 && <span className="dh-box-count">{box.i + 1} / {box.list.length}</span>}
        {box && box.list.length > 1 && <button type="button" className="nt-iconbtn" onClick={() => step(-1)} aria-label="Previous image"><ChevronLeft className="h-5 w-5" aria-hidden /></button>}
        {box && box.list.length > 1 && <button type="button" className="nt-iconbtn" onClick={() => step(1)} aria-label="Next image"><ChevronRight className="h-5 w-5" aria-hidden /></button>}
        <button type="button" className="nt-iconbtn" onClick={close} aria-label="Close" autoFocus><X className="h-5 w-5" aria-hidden /></button>
      </div>
    </dialog>
  );
}

export default DripHiveProject;
