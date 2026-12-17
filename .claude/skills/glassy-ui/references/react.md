# Glassy UI in React + Tailwind + Framer Motion

The reels' own stack. Keep `glass.css` for the tokens and the three tiers (import it once in the
app's global CSS); use Framer Motion for the moves. Do not re-create the tiers as long Tailwind
class strings: the lit edge and gradients live in the CSS.

```tsx
import { AnimatePresence, LayoutGroup, motion, animate, useMotionValue, useTransform } from 'framer-motion';
import { useEffect } from 'react';

const ease = [0.22, 1, 0.36, 1] as const;

// Page change: out 280 ms with blur, in with stagger (swapView)
const page = {
  initial: {},
  animate: { transition: { staggerChildren: 0.06 } },
  exit: { opacity: 0, filter: 'blur(14px)', y: 6, transition: { duration: 0.28, ease } },
};
const rise = {
  initial: { opacity: 0, filter: 'blur(10px)', y: 10 },
  animate: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.5, ease } },
};

export function View({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.section key={id} variants={page} initial="initial" animate="animate" exit="exit">
        {children /* wrap each row in <motion.div variants={rise}> */}
      </motion.section>
    </AnimatePresence>
  );
}

// Sliding nav pill (slidePill): one shared layoutId, rendered only under the active item
export function NavItem({ active, label, onSelect }: { active: boolean; label: string; onSelect: () => void }) {
  return (
    <button className="nav-item relative" aria-current={active ? 'page' : undefined} onClick={onSelect}>
      {active && <motion.span layoutId="nav-pill" className="pill absolute inset-0 -z-10"
        transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
      {label}
    </button>
  );
}
// Wrap the list in <LayoutGroup> and give .nav-track { isolation: isolate }.

// Counting number (countUp)
export function Count({ value, prefix = '' }: { value: number; prefix?: string }) {
  const mv = useMotionValue(value * 0.82);
  const text = useTransform(mv, v => prefix + Math.round(v).toLocaleString('en-US'));
  useEffect(() => { const c = animate(mv, value, { duration: 0.9, ease, delay: 0.12 }); return c.stop; }, [value]);
  return <motion.span className="t-value">{text}</motion.span>;
}

// Bars growing in a wave (growData)
export function Bars({ values }: { values: number[] }) {
  const max = Math.max(...values);
  return (
    <div className="bars">
      {values.map((v, i) => (
        <motion.span key={i} style={{ height: `${(v / max) * 100}%`, originY: 1 }}
          initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
          transition={{ duration: 0.7, ease, delay: 0.18 + i * 0.045 }} />
      ))}
    </div>
  );
}

// Card hover (the reel's snippet): lift 4-5px
export const Card = (props: React.ComponentProps<typeof motion.article>) =>
  <motion.article whileHover={{ y: -4 }} transition={{ duration: 0.3, ease }} className="glass-card" {...props} />;
```

- Theme reveal: call `revealTheme` from `assets/motion.js` (it is framework-free), passing a
  function that sets the theme state with `flushSync` so the view transition captures the change.
- `useReducedMotion()` from Framer Motion: when true, skip `initial` and render final values.
- Icons: `lucide-react` at 16px, stroke 1.75, in a 30px round white well (`.ico`).
