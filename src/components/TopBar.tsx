import logoIkbi from '../assets/logo-ikbi.svg';

interface Props {
  sub: string;
}

export default function TopBar({ sub }: Props) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <img src={logoIkbi} alt="IKBi" className="brand-logo" />
          <div className="brand-text">
            <span className="brand-name">Section Library</span>
            <span className="brand-sub">// ikb_innovations · {sub}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
