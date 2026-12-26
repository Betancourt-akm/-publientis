import './Logo.css';

// Arco del favicon de Publientis, dibujado en vector para que no pierda nitidez.
export const LogoMark = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M0 32V16a16 16 0 0 1 32 0v16h-9V16a7 7 0 0 0-14 0v16Z" />
    <path d="M11.5 32V23.5a4.5 4.5 0 0 1 9 0V32Z" />
  </svg>
);

const Logo = () => (
  <span className="brand-logo">
    <LogoMark size={26} />
    <span className="brand-logo__word">Publientis</span>
  </span>
);

export default Logo;
