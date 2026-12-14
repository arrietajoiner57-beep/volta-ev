import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  categories, images, vehicleInput, vehicleStates,
  type Appointment, type Lead, type Vehicle,
} from '../../shared/contracts';
import { api, ApiError, cop, errorMessage } from './api';

type Section = 'vehiculos' | 'citas' | 'leads';
const sections: { key: Section; label: string }[] = [
  { key: 'vehiculos', label: 'Vehículos' }, { key: 'citas', label: 'Pruebas de manejo' },
  { key: 'leads', label: 'Cotizaciones y contacto' },
];

export function AdminPage() {
  const [token, setToken] = useState('');
  const [expired, setExpired] = useState(false);
  const login = useMutation({
    mutationFn: (body: unknown) => api<{ token: string }>('/auth/login', { method: 'POST', body }),
    onSuccess: data => { setToken(data.token); setExpired(false); },
  });

  function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    login.mutate(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return <section className="shell page">
    <h1>Administración</h1>
    {token
      ? <Workspace token={token} close={wasExpired => { setToken(''); setExpired(wasExpired); login.reset(); }} />
      : <form className="panel mt-6 grid max-w-lg gap-4" onSubmit={authenticate}>
        <p>Ingresa con el administrador configurado para este despliegue.</p>
        {expired && <p role="status" className="feedback">Tu sesión venció. Ingresa de nuevo.</p>}
        <label>Correo de administrador<input type="email" name="email" autoComplete="username" maxLength={100} required /></label>
        <label>Contraseña<input type="password" name="password" autoComplete="current-password" required /></label>
        {login.isError && <p className="feedback error" role="alert">{errorMessage(login.error)}</p>}
        <div><button className="button solid" disabled={login.isPending}>{login.isPending ? 'Ingresando…' : 'Ingresar'}</button></div>
      </form>}
  </section>;
}

function Workspace({ token, close }: { token: string; close: (expired: boolean) => void }) {
  const cache = useQueryClient();
  const [section, setSection] = useState<Section>('vehiculos');
  const [editing, setEditing] = useState<Vehicle | 'new' | null>(null);
  const [formError, setFormError] = useState('');
  const list = useQuery({
    queryKey: ['admin', section],
    queryFn: ({ signal }) => api<Vehicle[] | Appointment[] | Lead[]>('/admin/' + section, { token, signal }),
    staleTime: 0,
  });
  const update = useMutation({
    mutationFn: (command: { route: string; method: string; body?: unknown }) => api('/admin/' + command.route, { ...command, token }),
    onSuccess: () => {
      setEditing(null);
      for (const key of ['admin', 'catalog', 'featured', 'vehicle', 'brands', 'request-vehicles']) {
        void cache.invalidateQueries({ queryKey: [key] });
      }
    },
  });
  const error = list.error ?? update.error;

  useEffect(() => {
    if (error instanceof ApiError && error.status === 401) endSession(true);
  });

  function endSession(expired: boolean) {
    cache.removeQueries({ queryKey: ['admin'] });
    close(expired);
  }

  function select(next: Section) {
    setSection(next);
    setEditing(null);
    setFormError('');
    update.reset();
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = vehicleInput.safeParse({
      ...fields, featured: fields.featured === 'on', year: Number(fields.year), price: Number(fields.price),
      range: Number(fields.range), battery: Number(fields.battery), charging: Number(fields.charging),
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setFormError(issue.path.join('.') + ' · ' + issue.message);
      return;
    }
    setFormError('');
    if (!editing) return;
    update.mutate({ route: editing === 'new' ? 'vehiculos' : 'vehiculos/' + editing.id,
      method: editing === 'new' ? 'POST' : 'PUT', body: parsed.data });
  }

  return <>
    <div className="mt-5 flex flex-wrap items-center gap-3">
      {sections.map(item => <button type="button" key={item.key} aria-pressed={section === item.key}
        className={'button ' + (section === item.key ? 'solid' : 'outline')} onClick={() => select(item.key)} disabled={update.isPending}>{item.label}</button>)}
      <button type="button" className="text-link ml-auto" onClick={() => endSession(false)}>Cerrar sesión</button>
    </div>
    {list.isPending && <p role="status" className="mt-4">Cargando registros…</p>}
    {error && <p className="feedback error mt-4" role="alert">{errorMessage(error)}</p>}
    {update.isSuccess && <p className="feedback mt-4" role="status">Cambio guardado.</p>}
    {section === 'vehiculos' && <>
      <button type="button" className="text-link mt-4" onClick={() => { setEditing('new'); setFormError(''); update.reset(); }} disabled={update.isPending}>Añadir vehículo</button>
      {editing && <VehicleEditor key={editing === 'new' ? 'new' : editing.id} car={editing === 'new' ? undefined : editing} save={save}
        cancel={() => setEditing(null)} pending={update.isPending} error={formError} />}
      <div className="admin-list">
        {(list.data as Vehicle[] | undefined)?.map(car => <article className="panel min-w-0" key={car.id}>
          <h2 className="text-2xl! wrap-anywhere">{car.brand} {car.model}</h2>
          <p className="mt-1 text-muted">{car.sku} · {car.state} · {cop(car.price)}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="button outline" disabled={update.isPending} onClick={() => { setEditing(car); setFormError(''); update.reset(); }}>Editar<span className="sr-only"> {car.brand} {car.model}</span></button>
            <button type="button" className="text-link" disabled={update.isPending} onClick={() => {
              if (window.confirm('¿Eliminar este vehículo de la demostración?')) update.mutate({ route: 'vehiculos/' + car.id, method: 'DELETE' });
            }}>Eliminar<span className="sr-only"> {car.brand} {car.model}</span></button>
          </div>
        </article>)}
      </div>
    </>}
    {section === 'citas' && <div className="admin-list">
      {(list.data as Appointment[] | undefined)?.map(row => <article className="panel min-w-0 wrap-anywhere" key={row.id}>
        <h2 className="text-2xl!">{row.name}</h2><p>{row.email}</p>
        <p className="mt-2">{row.date} · {row.time} · Vehículo #{row.vehicleId}</p>
        <p className="category mt-2">{row.status}</p>
        {row.status !== 'cancelada' && <div className="mt-3 flex flex-wrap gap-2">
          {row.status === 'solicitada' && <button className="button solid" disabled={update.isPending} onClick={() => update.mutate({
            route: 'citas/' + row.id, method: 'PUT', body: { status: 'confirmada' },
          })}>Confirmar cita</button>}
          <button className="button outline" disabled={update.isPending} onClick={() => update.mutate({
            route: 'citas/' + row.id, method: 'PUT', body: { status: 'cancelada' },
          })}>Cancelar cita</button>
        </div>}
      </article>)}
    </div>}
    {section === 'leads' && <div className="admin-list">
      {(list.data as Lead[] | undefined)?.map(row => <article className="panel min-w-0 wrap-anywhere" key={row.id}>
        <h2 className="text-2xl!">{row.name}</h2><p>{row.email}</p>
        <p className="category mt-2">{row.type} · {row.status}</p>
        {row.vehicleId !== null && <p>Vehículo #{row.vehicleId}</p>}
        <p className="my-2">{row.message}</p>
        {row.status === 'nuevo' && <button className="button outline" disabled={update.isPending} onClick={() => update.mutate({
          route: 'leads/' + row.id, method: 'PUT', body: { status: 'atendido' },
        })}>Marcar atendido</button>}
      </article>)}
    </div>}
    {list.data?.length === 0 && <p className="panel mt-3">Todavía no hay registros en esta sección.</p>}
  </>;
}

function VehicleEditor({ car, save, cancel, pending, error }: {
  car?: Vehicle; save: (e: FormEvent<HTMLFormElement>) => void; cancel: () => void; pending: boolean; error: string;
}) {
  return <form className="panel mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" onSubmit={save}>
    <h2 className="text-2xl! sm:col-span-full">{car ? 'Editar vehículo' : 'Añadir vehículo'}</h2>
    <label>SKU<input name="sku" required minLength={3} maxLength={30} pattern={"[A-Z0-9\\-]+"} defaultValue={car?.sku} /></label>
    <label>Marca<input name="brand" required minLength={2} maxLength={40} defaultValue={car?.brand} /></label>
    <label>Modelo<input name="model" required maxLength={60} defaultValue={car?.model} /></label>
    <label>Año<input name="year" type="number" min="2010" max="2100" required defaultValue={car?.year} /></label>
    <label>Precio (COP)<input name="price" type="number" min="1" max="1000000000" required defaultValue={car?.price} /></label>
    <label>Autonomía (km)<input name="range" type="number" min="1" max="1500" required defaultValue={car?.range} /></label>
    <label>Batería (kWh)<input name="battery" type="number" min="1" max="300" required defaultValue={car?.battery} /></label>
    <label>Carga (kW)<input name="charging" type="number" min="1" max="500" required defaultValue={car?.charging} /></label>
    <label>Categoría<select name="category" defaultValue={car?.category}>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
    <label>Imagen de muestra<select name="image" defaultValue={car?.image}>{images.map(value => <option key={value}>{value}</option>)}</select></label>
    <label>Estado<select name="state" defaultValue={car?.state}>{vehicleStates.map(value => <option key={value}>{value}</option>)}</select></label>
    <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={car?.featured} />Destacado</label>
    <label className="sm:col-span-full">Descripción<textarea name="description" rows={3} required minLength={10} maxLength={500} defaultValue={car?.description} /></label>
    {error && <p className="feedback error sm:col-span-full" role="alert">{error}</p>}
    <div className="flex flex-wrap gap-3 sm:col-span-full">
      <button className="button solid" disabled={pending}>{pending ? 'Guardando…' : 'Guardar vehículo'}</button>
      <button className="text-link" type="button" onClick={cancel}>Cerrar formulario</button>
    </div>
  </form>;
}
