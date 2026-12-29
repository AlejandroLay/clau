/* Iconos pequeños del panel (trazo de 2 px, como el resto de la interfaz). */

export function IconoCorazon({ lleno, className }: { lleno: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill={lleno ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" className={className} aria-hidden>
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
    </svg>
  );
}
