// MerchRack.tsx
// A 3D showroom for the DripHive merch, made with Three.js. Products hang
// from a circular rail that turns slowly; drag to spin it (with momentum),
// hover to lift a piece, click to open it. A faint mirror image on the floor
// and black fog give depth. Accessible buttons below the canvas do the same.
// Falls back to a plain grid without WebGL; holds still with reduced motion.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type MerchItem = { src: string; name: string };

type Props = { items: MerchItem[]; onOpen: (i: number) => void };

export const MerchRack = ({ items, onOpen }: Props) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const api = useRef<{ goTo: (i: number) => void } | null>(null);
  const [ok, setOk] = useState(true);
  const [front, setFront] = useState(0);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      setOk(false);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const canvas = renderer.domElement;
    canvas.setAttribute("aria-hidden", "true");
    wrap.prepend(canvas);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x060606, 7, 13);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0.35, 8.2);
    camera.lookAt(0, 0.1, 0);

    const rack = new THREE.Group();
    scene.add(rack);
    const n = items.length;
    const R = 3.1;
    const loader = new THREE.TextureLoader();
    const meshes: THREE.Mesh[] = [];

    // The rail
    const rail = new THREE.Mesh(
      new THREE.TorusGeometry(R, 0.018, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0x8c8c8c }),
    );
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 1.7;
    rack.add(rail);

    const fade = (() => {
      const c = document.createElement("canvas");
      c.width = 4; c.height = 64;
      const g = c.getContext("2d")!;
      const gr = g.createLinearGradient(0, 0, 0, 64);
      gr.addColorStop(0, "#fff"); gr.addColorStop(0.55, "#000");
      g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
      return new THREE.CanvasTexture(c);
    })();

    items.forEach((it, i) => {
      const a = (i / n) * Math.PI * 2;
      const holder = new THREE.Group();
      holder.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
      holder.rotation.y = a;
      rack.add(holder);
      const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 });
      const geo = new THREE.PlaneGeometry(2.4, 2.4);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.index = i;
      holder.add(mesh);
      meshes.push(mesh);
      // hanger wire up to the rail
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 4), new THREE.MeshBasicMaterial({ color: 0x9a9a9a }));
      wire.position.y = 1.45;
      holder.add(wire);
      // floor reflection
      const refl = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, alphaMap: fade, depthWrite: false }));
      refl.scale.y = -1;
      refl.position.y = -2.5;
      holder.add(refl);
      loader.load(it.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        const img = tex.image as HTMLImageElement;
        const asp = img.width / img.height;
        const h = 2.4, w = h * asp;
        mesh.geometry.dispose();
        mesh.geometry = new THREE.PlaneGeometry(w, h);
        refl.geometry = mesh.geometry;
        mat.map = tex; mat.opacity = 1; mat.needsUpdate = true;
        const rm = refl.material as THREE.MeshBasicMaterial;
        rm.map = tex; rm.opacity = 0.22; rm.needsUpdate = true;
        wake();
      });
    });

    // State
    let rot = 0, vel = 0, target: number | null = null, hover = -1, raf = 0, visible = false, w = 1, h = 1;
    let drag: { x: number; rot: number; t: number; last: number } | null = null;
    let moved = 0;
    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2(-9, -9);

    const resize = () => {
      w = wrap.clientWidth; h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 8.6 : 8.2;
      camera.fov = w < 640 ? 44 : 34;
      camera.updateProjectionMatrix();
      wake();
    };

    const frontIndex = () => {
      const k = Math.round((-rot / (Math.PI * 2)) * n);
      return ((k % n) + n) % n;
    };

    const tick = () => {
      raf = 0;
      if (!drag) {
        if (target !== null) {
          const d = target - rot;
          rot += d * 0.1;
          if (Math.abs(d) < 0.001) { rot = target; target = null; }
        } else {
          rot += vel;
          vel *= 0.95;
          if (!reduced && Math.abs(vel) < 0.0012) vel += ((vel >= 0 ? 0.0012 : -0.0012) - vel) * 0.05; // slow idle turn
        }
      }
      rack.rotation.y = rot;
      // hover lift
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects(meshes)[0];
      const hi = hit ? (hit.object.userData.index as number) : -1;
      if (hi !== hover) { hover = hi; canvas.style.cursor = hi >= 0 ? "pointer" : drag ? "grabbing" : "grab"; }
      meshes.forEach((m, i) => {
        const s = i === hover ? 1.08 : 1;
        m.scale.x += (s - m.scale.x) * 0.15;
        m.scale.y += (s - m.scale.y) * 0.15;
        m.position.y += ((i === hover ? 0.12 : 0) - m.position.y) * 0.15;
      });
      renderer.render(scene, camera);
      const f = frontIndex();
      setFront((p) => (p === f ? p : f));
      const moving = drag || target !== null || Math.abs(vel) > 0.0002 || !reduced;
      if (visible && moving) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && visible) raf = requestAnimationFrame(tick); else if (!visible) renderer.render(scene, camera); };

    const toNdc = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    };
    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, rot, t: performance.now(), last: e.clientX };
      moved = 0; target = null; vel = 0;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      wake();
    };
    const move = (e: PointerEvent) => {
      toNdc(e);
      if (drag) {
        const dx = e.clientX - drag.last;
        drag.last = e.clientX;
        moved += Math.abs(dx);
        rot += dx * 0.006;
        vel = dx * 0.006;
      }
      wake();
    };
    const up = () => {
      if (!drag) return;
      const wasClick = moved < 6;
      drag = null;
      if (reduced) vel = 0;
      if (wasClick && hover >= 0) onOpen(hover);
      wake();
    };
    const leave = () => { ptr.set(-9, -9); wake(); };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", leave);

    api.current = {
      goTo: (i: number) => {
        // nearest rotation that brings item i to the front
        const base = (-i / n) * Math.PI * 2;
        const turns = Math.round((rot - base) / (Math.PI * 2));
        target = base + turns * Math.PI * 2;
        vel = 0;
        wake();
      },
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    io.observe(wrap);
    resize();

    return () => {
      ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.MeshBasicMaterial | undefined;
        if (mat) { mat.map?.dispose(); mat.dispose(); }
      });
      fade.dispose();
      renderer.dispose();
      canvas.remove();
    };
    // items and onOpen are stable for this page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!ok) {
    return (
      <ul className="dh-merch-grid">
        {items.map((it, i) => (
          <li key={it.src}><button type="button" onClick={() => onOpen(i)} aria-label={`Open ${it.name}`}><img src={it.src} alt="" loading="lazy" /></button></li>
        ))}
      </ul>
    );
  }

  return (
    <div className="dh-rack">
      <div ref={wrapRef} className="dh-rack-stage" />
      <p className="dh-rack-hint">Drag to spin the rail, click a piece to look closer.</p>
      <ul className="dh-rack-list" aria-label="Merch on the rail">
        {items.map((it, i) => (
          <li key={it.src}>
            <button
              type="button"
              className="dh-tag"
              aria-current={front === i ? "true" : undefined}
              onClick={() => { if (front === i) onOpen(i); else api.current?.goTo(i); }}
              onDoubleClick={() => onOpen(i)}
            >
              {it.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MerchRack;
