// Spinner "carita moneda" — portado del diseño de Claude Design
// "Spinner Carita.html" (variante 2, `.sp2`): la carita gira sobre su eje
// vertical como una moneda. Es el indicador de carga único del proyecto: sitio
// público y panel de novios.
//
// Los estilos viven en `app/globals.css` (bloque "SPINNER CARITA"), que se
// carga en el layout raíz y por tanto aplica también en /novios.
//
//   <CoinSpinner />                      -> 120px (pantalla completa)
//   <CoinSpinner size={64} />            -> bloque / sección
//   <CoinSpinner size={18} />            -> dentro de un botón
//
// `label` es el texto para lectores de pantalla; si se pasa `decorative` el
// spinner se marca como aria-hidden (útil cuando el botón ya dice "Creando…").
export default function CoinSpinner({ size = 120, label = 'Cargando', decorative = false, className = '' }) {
  return (
    <span
      className={`coin ${className}`.trim()}
      style={{ '--coin': `${size}px` }}
      role={decorative ? undefined : 'status'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <img src="/images/carita.webp" alt="" draggable="false" />
    </span>
  )
}

// Bloque de carga centrado con la carita y un texto debajo. Para estados de
// "estamos trayendo los datos" que ocupan una sección entera.
export function CoinLoader({ size = 88, children = 'Cargando…' }) {
  return (
    <div className="coin-loader">
      <CoinSpinner size={size} label={typeof children === 'string' ? children : 'Cargando'} />
      <p className="coin-loader-txt">{children}</p>
    </div>
  )
}
