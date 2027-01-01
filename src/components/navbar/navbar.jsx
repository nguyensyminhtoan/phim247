'use client'
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './navbar.module.css';
import Search from '../search/search';
import { mainLinks, genres, countries } from '@/config/menu';

const Chevron = () => (
  <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

function Dropdown({ label, items, active, onNavigate })
{
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`${styles.dropdown} ${open ? styles.dropdownOpen : ''}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className={`${styles.link} ${active ? styles.active : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {label} <Chevron />
      </button>
      <div className={styles.panel}>
        {items.map((item) => (
          <Link key={item.href} href={item.href} onClick={() => { setOpen(false); onNavigate(); }}>
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Navbar()
{
  const pathname = usePathname() || '';
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Đổi trang thì đóng menu
  useEffect(() =>
  {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Khoá cuộn trang khi mở menu trên điện thoại
  useEffect(() =>
  {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const closeAll = () =>
  {
    setMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <button
          type="button"
          className={`${styles.iconBtn} ${styles.mobileOnly}`}
          aria-label="Mở menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>

        <Link href="/" className={styles.logo} onClick={closeAll}>
          <img src="/phim247.vn.png" alt="phim247" />
        </Link>

        <div className={styles.links}>
          {mainLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.link} ${pathname.startsWith(item.href) ? styles.active : ''}`}
            >
              {item.label}
            </Link>
          ))}
          <Dropdown label="Thể loại" items={genres} active={pathname.startsWith('/the-loai')} onNavigate={closeAll} />
          <Dropdown label="Quốc gia" items={countries} active={pathname.startsWith('/quoc-gia')} onNavigate={closeAll} />
        </div>

        <div className={`${styles.searchWrap} ${searchOpen ? styles.searchOpen : ''}`}>
          <Search setMenu={closeAll} />
        </div>

        <button
          type="button"
          className={`${styles.iconBtn} ${styles.mobileOnly}`}
          aria-label="Tìm phim"
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen((o) => !o)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </nav>

      {/* Menu trượt từ trái trên điện thoại */}
      <div className={`${styles.backdrop} ${menuOpen ? styles.backdropShow : ''}`} onClick={() => setMenuOpen(false)} />
      <aside className={`${styles.drawer} ${menuOpen ? styles.drawerOpen : ''}`} aria-hidden={!menuOpen}>
        <div className={styles.drawerHead}>
          <Link href="/" className={styles.logo} onClick={closeAll}>
            <img src="/phim247.vn.png" alt="phim247" />
          </Link>
          <button type="button" className={styles.iconBtn} aria-label="Đóng menu" onClick={() => setMenuOpen(false)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className={styles.drawerBody}>
          {mainLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.drawerLink} ${pathname.startsWith(item.href) ? styles.active : ''}`}
              onClick={closeAll}
            >
              {item.label}
            </Link>
          ))}
          <details className={styles.group} open={pathname.startsWith('/the-loai')}>
            <summary className={styles.drawerLink}>Thể loại <Chevron /></summary>
            <div className={styles.chips}>
              {genres.map((item) => (
                <Link key={item.href} href={item.href} onClick={closeAll} className={pathname === item.href ? styles.active : ''}>{item.label}</Link>
              ))}
            </div>
          </details>
          <details className={styles.group} open={pathname.startsWith('/quoc-gia')}>
            <summary className={styles.drawerLink}>Quốc gia <Chevron /></summary>
            <div className={styles.chips}>
              {countries.map((item) => (
                <Link key={item.href} href={item.href} onClick={closeAll} className={pathname === item.href ? styles.active : ''}>{item.label}</Link>
              ))}
            </div>
          </details>
        </div>
      </aside>
    </header>
  );
}
