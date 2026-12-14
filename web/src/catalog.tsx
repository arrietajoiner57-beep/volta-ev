import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { categories, type Catalog, type Vehicle } from '../../shared/contracts';
import { api, cop, errorMessage } from './api';

const imagePath = (key: Vehicle['image']) => '/autos/' + key + '.jpg';

function Card({ car }: { car: Vehicle }) {
  return <article className="car-card">
    <Link className="car-photo" to={'/inventario/' + car.id} aria-label={'Ver ficha de ' + car.brand + ' ' + car.model}>
      <img src={imagePath(car.image)} alt="" width="960" height="600" loading="lazy" />
    </Link>
    <div className="p-5">
      <p className="category">{car.category} · {car.year}</p>
      <h3 className="mt-1 text-2xl">{car.brand} {car.model}</h3>
      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div><dt>Autonomía</dt><dd className="font-bold">{car.range} km</dd></div>
        <div><dt>Batería</dt><dd className="font-bold">{car.battery} kWh</dd></div>
      </dl>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
        <p className="font-bold">{cop(car.price)}</p>
        <Link className="text-link" to={'/inventario/' + car.id}>Ver ficha<span className="sr-only"> de {car.brand} {car.model}</span></Link>
      </div>
    </div>
  </article>;
}

export function Home() {
  const featured = useQuery({
    queryKey: ['featured'], queryFn: ({ signal }) => api<Catalog>('/vehiculos?limit=3', { signal }),
  });
  return <>
    <section className="hero">
      <div className="shell grid items-stretch gap-8 py-9 lg:grid-cols-[0.82fr_1.18fr] lg:py-13">
        <div className="hero-copy">
          <p className="eyebrow">Concesionario eléctrico</p>
          <h1>Tu próximo auto es <em>eléctrico.</em></h1>
          <p>Compara autonomía y batería, explora el inventario y solicita una prueba de manejo en nuestra demostración.</p>
          <div className="flex flex-wrap gap-3">
            <Link className="button primary" to="/inventario">Explorar inventario</Link>
            <Link className="button dark-outline" to="/citas">Agendar prueba</Link>
          </div>
        </div>
        <figure className="hero-photo">
          <img src={imagePath('ev6')} alt="Kia EV6 plateado frente a un edificio" width="960" height="600" fetchPriority="high" />
          <figcaption>Kia EV6 · Imagen de referencia</figcaption>
        </figure>
      </div>
    </section>
    <section className="shell py-10 lg:py-13" aria-labelledby="destacados">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><h2 id="destacados">Explora el inventario</h2><p className="mt-1 text-muted">Precios y fichas ilustrativos, en pesos colombianos.</p></div>
        <Link className="text-link" to="/inventario">Ver todos los vehículos</Link>
      </div>
      {featured.isPending && <p role="status">Cargando vehículos…</p>}
      {featured.isError && <p role="alert">{errorMessage(featured.error)} <button className="text-link" onClick={() => void featured.refetch()}>Reintentar</button></p>}
      {featured.data?.items.length === 0 && <p>El inventario está vacío.</p>}
      <div className="cards">{featured.data?.items.map(car => <Card key={car.id} car={car} />)}</div>
    </section>
    <section className="shell pb-12" aria-labelledby="guia-principal">
      <div className="info-split">
        <img src={imagePath('carga')} alt="Conector de carga enchufado a un auto eléctrico" width="960" height="600" loading="lazy" />
        <div className="p-6 sm:p-9"><h2 id="guia-principal">Entiende lo que estás comparando.</h2>
          <p className="my-4 text-muted">Conoce la diferencia entre autonomía, capacidad de batería y potencia de carga.</p>
          <Link className="button solid" to="/blog">Leer la guía eléctrica</Link>
        </div>
      </div>
    </section>
  </>;
}

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const query = useQuery({
    queryKey: ['catalog', params.toString()], queryFn: ({ signal }) => api<Catalog>('/vehiculos?' + params, { signal }),
  });
  const brands = useQuery({ queryKey: ['brands'], queryFn: ({ signal }) => api<string[]>('/marcas', { signal }) });
  const brand = params.get('brand') ?? '';
  const brandOptions = [...new Set([...(brand ? [brand] : []), ...(brands.data ?? [])])];
  const submitFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (typeof value === 'string' && value.trim()) next.set(key, value.trim());
    }
    setParams(next);
  };
  function page(delta: number) {
    if (!query.data) return;
    const next = new URLSearchParams(params);
    next.set('page', String(query.data.page + delta));
    setParams(next);
    document.querySelector<HTMLElement>('#resultados')?.focus();
  }
  return <div className="shell page">
    <h1>Inventario eléctrico</h1>
    <p className="intro">Compara las opciones de la demostración según tu presupuesto y preferencias.</p>
    <form key={params.toString()} onSubmit={submitFilters} className="panel mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Filtros de inventario">
      <label>Buscar marca o modelo<input name="q" defaultValue={params.get('q') ?? ''} maxLength={80} placeholder="Ej. IONIQ 5" /></label>
      <label>Marca<select name="brand" defaultValue={brand}>
        <option value="">Todas</option>{brandOptions.map(brand => <option key={brand}>{brand}</option>)}
      </select></label>
      <label>Categoría<select name="category" defaultValue={params.get('category') ?? ''}>
        <option value="">Todas</option>{categories.map(category => <option key={category}>{category}</option>)}
      </select></label>
      <label>Año<input name="year" type="number" min="2010" max="2100" defaultValue={params.get('year') ?? ''} /></label>
      <label>Batería mínima (kWh)<input name="minBattery" type="number" min="1" max="300" defaultValue={params.get('minBattery') ?? ''} /></label>
      <label>Precio máximo (COP)<input name="maxPrice" type="number" min="1" max="1000000000" defaultValue={params.get('maxPrice') ?? ''} /></label>
      <label>Ordenar<select name="sort" defaultValue={params.get('sort') ?? 'featured'}>
        <option value="featured">Destacados</option><option value="price-asc">Menor precio</option>
        <option value="price-desc">Mayor precio</option><option value="range">Mayor autonomía</option>
      </select></label>
      <div className="flex flex-wrap items-end gap-3">
        <button className="button solid" type="submit">Filtrar</button>
        <button className="text-link" type="button" onClick={() => setParams({})}>Limpiar</button>
      </div>
    </form>
    <h2 id="resultados" className="mt-7 text-2xl!" tabIndex={-1}>Resultados</h2>
    <p className="mt-2 text-muted" role="status">{query.data && query.data.total + ' vehículos ilustrativos'}</p>
    {query.isPending && <p role="status">Cargando inventario…</p>}
    {query.isError && <p className="feedback error" role="alert">{errorMessage(query.error)}</p>}
    {query.data?.items.length === 0 && <p className="panel mt-3">No hay vehículos en esta página con los filtros seleccionados.</p>}
    <div className="cards mt-4">{query.data?.items.map(car => <Card key={car.id} car={car} />)}</div>
    {query.data && (query.data.pages > 1 || query.data.page > 1) && <nav className="mt-6 flex flex-wrap items-center gap-3" aria-label="Páginas del inventario">
      <button className="button outline" disabled={query.data.page === 1} onClick={() => page(-1)}>Anterior</button>
      <span>Página {query.data.page} de {query.data.pages}</span>
      <button className="button outline" disabled={query.data.page >= query.data.pages} onClick={() => page(1)}>Siguiente</button>
    </nav>}
  </div>;
}

export function DetailPage() {
  const { id } = useParams();
  const validId = /^[1-9]\d{0,9}$/.test(id ?? '');
  const query = useQuery({
    queryKey: ['vehicle', id], enabled: validId,
    queryFn: ({ signal }) => api<Vehicle>('/vehiculos/' + id, { signal }),
  });
  if (!validId || query.isError || query.isPending) return <div className="shell page">
    <h1>Ficha del vehículo</h1>
    <p className="intro" role="status">{!validId ? 'Vehículo no encontrado.' : query.isError ? errorMessage(query.error) : 'Cargando ficha…'}</p>
    <Link className="text-link" to="/inventario">Volver al inventario</Link>
  </div>;

  const car = query.data;
  return <VehicleDetail key={car.id} car={car} />;
}

function VehicleDetail({ car }: { car: Vehicle }) {
  const [view, setView] = useState<'vehicle' | 'charge'>('vehicle');
  const [zoom, setZoom] = useState(false);
  const charge = view === 'charge';
  return <article className="shell page">
    <Link className="text-link mb-3" to="/inventario">Volver al inventario</Link>
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div>
        <figure className="detail-photo">
          <img className={zoom ? 'scale-125' : ''} src={imagePath(charge ? 'carga' : car.image)} alt={charge ? 'Referencia general de un conector de carga' : car.brand + ' ' + car.model + ', imagen de referencia'} width="960" height="600" />
        </figure>
        <div className="mt-2 flex flex-wrap gap-3" role="group" aria-label="Galería">
          <button type="button" className="text-link" aria-pressed={!charge} onClick={() => { setView('vehicle'); setZoom(false); }}>Vehículo</button>
          <button type="button" className="text-link" aria-pressed={charge} onClick={() => { setView('charge'); setZoom(false); }}>Referencia de carga</button>
        </div>
        <button className="text-link" type="button" aria-pressed={zoom} onClick={() => setZoom(value => !value)}>Ampliar fotografía</button>
      </div>
      <div>
        <p className="category">{car.category} · {car.year}</p>
        <h1 className="mt-2">{car.brand} {car.model}</h1>
        <p className="intro">{car.description}</p>
        <p className="mt-5 font-display text-3xl font-bold">{cop(car.price)}</p>
        <p className="mt-1 text-sm text-muted">Precio ilustrativo.</p>
        <dl className="specs">
          <div><dt>Autonomía</dt><dd>{car.range} km</dd></div>
          <div><dt>Batería</dt><dd>{car.battery} kWh</dd></div>
          <div><dt>Carga rápida</dt><dd>{car.charging} kW</dd></div>
        </dl>
        <div className="flex flex-wrap gap-3">
          <Link className="button solid" to={'/citas?vehiculo=' + car.id}>Agendar prueba</Link>
          <Link className="button outline" to={'/cotizacion?vehiculo=' + car.id}>Solicitar cotización</Link>
        </div>
        <Link className="text-link mt-3" to={'/financiacion?vehiculo=' + car.id}>Simular financiación</Link>
      </div>
    </div>
  </article>;
}
