import { StrictMode, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { CatalogPage, DetailPage, Home } from './catalog';
import { ContactPage, FinancePage, RequestPage } from './forms';
import { AdminPage } from './admin';
import { Blog, About, NotFound } from './information';
import './styles.css';

const query = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 30_000 } } });

function Site() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (location.hash) return;
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('#contenido')?.focus({ preventScroll: true });
  }, [pathname]);

  return <>
    <a className="skip" href="#contenido">Saltar al contenido</a>
    <header className="site-header">
      <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-3">
        <Link className="brand" to="/" aria-label="Volta EV, inicio"><img src="/volt.svg" alt="" width="34" height="34" />Volta <span>EV</span></Link>
        <nav aria-label="Navegación principal" className="flex flex-wrap gap-x-5 gap-y-1">
          <NavLink to="/inventario">Inventario</NavLink>
          <NavLink to="/financiacion">Financiación</NavLink>
          <NavLink to="/blog">Guía eléctrica</NavLink>
          <NavLink to="/contacto">Contacto</NavLink>
        </nav>
        <Link className="button primary hidden md:inline-flex" to="/citas">Prueba de manejo</Link>
      </div>
    </header>
    <main className="grow" id="contenido" tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/inventario" element={<CatalogPage />} />
        <Route path="/inventario/:id" element={<DetailPage />} />
        <Route path="/citas" element={<RequestPage key="cita" kind="cita" />} />
        <Route path="/cotizacion" element={<RequestPage key="cotizacion" kind="cotizacion" />} />
        <Route path="/contacto" element={<ContactPage />} />
        <Route path="/financiacion" element={<FinancePage />} />
        <Route path="/nosotros" element={<About />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<Blog />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <footer className="site-footer">
      <div className="shell flex flex-wrap items-center justify-between gap-4 py-7">
        <div><Link className="brand" to="/"><img src="/volt.svg" alt="" width="32" height="32" />Volta <span>EV</span></Link>
        <p className="mt-2 text-sm text-[#cbd5ca]">Concesionario ficticio · Proyecto académico SENA</p></div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Enlaces del pie">
          <Link to="/nosotros">Nosotros</Link><Link to="/contacto">Contacto</Link><Link to="/admin">Administración</Link>
        </nav>
      </div>
    </footer>
  </>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><QueryClientProvider client={query}><BrowserRouter><Site /></BrowserRouter></QueryClientProvider></StrictMode>,
);
