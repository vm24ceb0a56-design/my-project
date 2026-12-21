// The four effects on one page. Each mounts only while its section is on screen, so one WebGL scene runs at a time.
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ShaderGradientCanvas, ShaderGradient } from '@shadergradient/react';
import { LiquidMetal } from '@paper-design/shaders-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';

const VIOLET = '#5B3FE6', LILAC = '#A48DFF', SILVER = '#ECECF2', GRAPHITE = '#1D1C24';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MARK = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill-rule="evenodd" ' +
  'd="M28 6H72A22 22 0 0 1 94 28V72A22 22 0 0 1 72 94H28A22 22 0 0 1 6 72V28A22 22 0 0 1 28 6ZM40 30L72 50L40 70Z"/></svg>');

function useOnScreen() {
  const ref = useRef(null); const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.35 });
    io.observe(ref.current); return () => io.disconnect();
  }, []);
  return [ref, on];
}

function Section({ n, title, lib, note, dark, keep, children }) {
  const [ref, on] = useOnScreen();
  const seen = useRef(false); if (on) seen.current = true;
  return (
    <section ref={ref} className={dark ? 'dark' : ''}>
      <div className="stage">{(on || (keep && seen.current)) && children}</div>
      <header><span className="tag">{n} · {lib}</span><h2>{title}</h2><p>{note}</p></header>
    </section>
  );
}

function Gradient() {
  return (
    <ShaderGradientCanvas style={{ position: 'absolute', inset: 0 }} pixelDensity={1} fov={45}>
      <ShaderGradient control="props" type="plane" shader="defaults" animate={reduced ? 'off' : 'on'}
        uSpeed={0.2} uStrength={4} uDensity={1.3} uFrequency={5.5} uAmplitude={1} uTime={0}
        cDistance={3.6} cPolarAngle={90} cAzimuthAngle={180} cameraZoom={1}
        positionX={-1.4} positionY={0} positionZ={0} rotationX={0} rotationY={10} rotationZ={50}
        color1="#7B5CFF" color2="#D4CCFA" color3="#ECECF2" grain="on" lightType="3d" brightness={1.2} reflection={0.1} />
    </ShaderGradientCanvas>
  );
}

function Metal() {
  return (
    <div className="metal">
      <LiquidMetal image={MARK} colorBack="#00000000" colorTint={LILAC} repetition={2} softness={0.1} shiftRed={0.15}
        shiftBlue={0.15} distortion={0.07} contour={0.4} angle={70} speed={reduced ? 0 : 1} scale={0.8} fit="contain"
        style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

function Shape() {
  const mesh = useRef(); const target = useRef([0, 0]);
  useEffect(() => {
    const move = (e) => { const p = e.touches ? e.touches[0] : e;
      target.current = [(p.clientY / innerHeight - .5) * .6, (p.clientX / innerWidth - .5) * .8]; };
    addEventListener('pointermove', move); addEventListener('touchmove', move, { passive: true });
    return () => { removeEventListener('pointermove', move); removeEventListener('touchmove', move); };
  }, []);
  useFrame((_, dt) => {
    const m = mesh.current; if (!m) return;
    if (!reduced) m.rotation.z += dt * 0.25;
    m.rotation.x += (target.current[0] + 0.5 - m.rotation.x) * Math.min(1, dt * 3);
    m.rotation.y += (target.current[1] + 0.6 - m.rotation.y) * Math.min(1, dt * 3);
    m.position.y = reduced ? 0 : Math.sin(performance.now() / 1400) * 0.12;
  });
  return (
    <RoundedBox ref={mesh} args={[1.5, 1.5, 1.5]} radius={0.4} smoothness={6}>
      <meshPhysicalMaterial color="#7B5CFF" roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} />
    </RoundedBox>
  );
}

function Fiber() {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 7.5], fov: 40 }} frameloop={reduced ? 'demand' : 'always'}
      style={{ position: 'absolute', inset: 0 }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <pointLight position={[-4, -2, 2]} intensity={30} color={LILAC} />
      <Shape />
    </Canvas>
  );
}

function App() {
  return (
    <>
      <Section n="01" lib="ShaderGradient" title="Soft moving gradient" note="A slow WebGL colour wash in the Reelglass violets, with grain. Lives behind a hero.">
        <Gradient />
      </Section>
      <Section n="02" lib="Paper · LiquidMetal" title="The logo as liquid metal" note="The Reelglass mark run through Paper's liquid-metal shader, the one Liquid Logo is built on.">
        <Metal />
      </Section>
      <Section n="03" lib="Liquid Glass JS" title="Glass that bends the page" note="Drag the glass panel: the stripes and type behind it refract through real WebGL glass." dark keep>
        <GlassStage />
      </Section>
      <Section n="04" lib="React Three Fiber" title="Real 3D, as React" note="One soft rounded shape that floats, turns and leans toward your finger or cursor.">
        <Fiber />
      </Section>
    </>
  );
}

// Liquid Glass is vanilla: html2canvas snapshots the page, then Container draws refracted glass over it.
function GlassStage() {
  const host = useRef();
  useEffect(() => {
    let glass, alive = true;
    const t = setTimeout(() => {
      // container.js declares `class Container` at top level: a global binding, but not a window property
      const Glass = typeof Container === 'undefined' ? null : Container; // eslint-disable-line no-undef
      if (!alive || !Glass) return;
      glass = new Glass({ borderRadius: 36, type: 'rounded', tintOpacity: 0.12 });
      glass.element.classList.add('glass-panel');
      const label = document.createElement('div'); label.className = 'glass-label'; label.textContent = 'drag me';
      glass.element.appendChild(label);
      host.current.appendChild(glass.element);
      drag(glass.element, () => glass.render?.());
    }, 150);
    return () => { alive = false; clearTimeout(t); glass?.element.remove(); };
  }, []);
  return <div ref={host} className="glass-host"><div className="stripes" aria-hidden="true">REELGLASS REELGLASS REELGLASS</div></div>;
}

function drag(el, redraw) {
  let sx, sy, ox = 0, oy = 0;
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (e) => { sx = e.clientX - ox; sy = e.clientY - oy; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    ox = e.clientX - sx; oy = e.clientY - sy; el.style.translate = `${ox}px ${oy}px`;
    redraw();   // the library only redraws on scroll, so ask it directly
  });
}

createRoot(document.getElementById('root')).render(<App />);
