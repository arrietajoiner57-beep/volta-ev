import { useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import {
  appointmentInput, leadInput, simulationInput, simulate, slots,
  type Catalog, type Vehicle,
} from '../../shared/contracts';
import { api, cop, errorMessage, todayInColombia } from './api';

type RequestKind = 'cita' | 'cotizacion' | 'contacto';
const requestCopy = {
  cita: { title: 'Agenda una prueba de manejo', action: 'Solicitar prueba', detail: 'La sede de demostración recibe solicitudes de lunes a sábado en horario de Colombia.' },
  cotizacion: { title: 'Solicita una cotización', action: 'Enviar cotización', detail: 'Elige un vehículo y dinos qué quieres incluir en tu cotización de prueba.' },
  contacto: { title: 'Contacto', action: 'Enviar mensaje', detail: 'Envía una consulta de demostración sobre el catálogo o las pruebas de manejo.' },
};

export function ContactPage() { return <RequestPage kind="contacto" />; }

export function RequestPage({ kind }: { kind: RequestKind }) {
  const copy = requestCopy[kind];
  const [params] = useSearchParams();
  const selection = params.get('vehiculo') ?? '';
  const [error, setError] = useState('');
  const cars = useQuery({
    queryKey: ['request-vehicles'], enabled: kind !== 'contacto',
    queryFn: ({ signal }) => api<Catalog>('/vehiculos?limit=24', { signal }),
  });
  const selectedCar = useQuery({
    queryKey: ['vehicle', selection], enabled: kind !== 'contacto' && /^[1-9]\d{0,9}$/.test(selection),
    queryFn: ({ signal }) => api<Vehicle>('/vehiculos/' + selection, { signal }),
  });
  const mutation = useMutation({
    mutationFn: (body: unknown) => api<{ id: string; status: string }>(kind === 'cita' ? '/citas' : '/leads', { method: 'POST', body }),
  });
  const available = cars.data?.items ?? [];
  const options = selectedCar.data && !available.some(car => car.id === selectedCar.data.id)
    ? [selectedCar.data, ...available] : available;

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const result = kind === 'cita'
      ? appointmentInput.safeParse({ ...data, vehicleId: Number(data.vehicleId) })
      : leadInput.safeParse({ ...data, type: kind, vehicleId: data.vehicleId ? Number(data.vehicleId) : undefined });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    mutation.mutate(result.data);
  }

  return <section className="shell page">
    <h1>{copy.title}</h1>
    <p className="intro">{copy.detail}</p>
    <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
      <div className="panel">
        {mutation.isSuccess ? <div role="status" className="feedback">
          <h2 className="text-2xl!">Solicitud guardada</h2>
          <p className="mt-2 wrap-anywhere">Referencia {mutation.data.id}</p>
          {kind === 'cita' && <p className="mt-1">Estado: solicitada. Puedes confirmar o cancelar desde Administración.</p>}
          <Link className="text-link mt-3" to="/inventario">Volver al inventario</Link>
        </div> : <form className="grid gap-4 sm:grid-cols-2" onSubmit={send} aria-describedby="demo-aviso">
          {kind !== 'contacto' && <label className="sm:col-span-2">Vehículo
            <select name="vehicleId" required key={options.some(car => String(car.id) === selection) ? selection : 'no-selection'} defaultValue={selection}>
              <option value="">Selecciona un vehículo</option>
              {options.map(car => <option key={car.id} value={car.id}>{car.brand} {car.model}</option>)}
            </select>
          </label>}
          {kind !== 'contacto' && cars.isError && <p role="alert" className="feedback error sm:col-span-2">{errorMessage(cars.error)}</p>}
          <label>Nombre ficticio<input name="name" minLength={2} maxLength={60} required placeholder="Ej. Alex Demo" /></label>
          <label>Correo de prueba<input name="email" type="email" maxLength={100} required placeholder="alex@example.com" /></label>
          {kind === 'cita' ? <>
            <label>Fecha<input name="date" type="date" min={todayInColombia()} required /></label>
            <label>Hora<select name="time" required><option value="">Selecciona la hora</option>
              {slots.map(slot => <option key={slot}>{slot}</option>)}</select></label>
          </> : <label className="sm:col-span-2">Mensaje de prueba<textarea name="message" rows={4} minLength={5} maxLength={240} required /></label>}
          {(error || mutation.isError) && <p role="alert" className="feedback error sm:col-span-2">{error || errorMessage(mutation.error)}</p>}
          <div className="sm:col-span-2"><button type="submit" className="button solid" disabled={mutation.isPending}>{mutation.isPending ? 'Guardando…' : copy.action}</button></div>
        </form>}
      </div>
      <aside className="panel demo">
        <h2 className="text-2xl!">Demostración académica</h2>
        <p id="demo-aviso" className="mt-2">Usa datos inventados y un correo terminado en <strong>@example.com</strong>. Las solicitudes se guardan en el proyecto de prueba.</p>
      </aside>
    </div>
  </section>;
}

export function FinancePage() {
  const [params] = useSearchParams();
  const id = params.get('vehiculo');
  const vehicle = useQuery({
    queryKey: ['vehicle', id], enabled: Boolean(id && /^[1-9]\d{0,9}$/.test(id)),
    queryFn: ({ signal }) => api<Vehicle>('/vehiculos/' + id, { signal }),
  });
  const [result, setResult] = useState<ReturnType<typeof simulate> | null>(null);
  const [error, setError] = useState('');
  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = Object.fromEntries(Array.from(new FormData(event.currentTarget), ([key, value]) => [key, Number(value)]));
    const parsed = simulationInput.safeParse(payload);
    if (!parsed.success) {
      setResult(null);
      setError(parsed.error.issues[0].message);
      return;
    }
    setResult(simulate(parsed.data));
    setError('');
  }
  return <section className="shell page">
    <h1>Simula tu financiación</h1>
    <p className="intro">Calcula un escenario de cuota fija en COP con una tasa efectiva anual que tú eliges. Ejercicio ilustrativo sin seguros, impuestos ni cargos.</p>
    <div className="mt-6 grid gap-5 lg:grid-cols-2">
      <form className="panel grid gap-4 sm:grid-cols-2" onSubmit={calculate}>
        <label>Precio (COP)<input name="price" type="number" min="1" max="1000000000" required
          key={vehicle.data?.id ?? 'manual'} defaultValue={vehicle.data?.price} /></label>
        <label>Cuota inicial (COP)<input name="downPayment" type="number" min="0" max="1000000000" defaultValue="0" required /></label>
        <label>Plazo (meses)<input name="months" type="number" min="6" max="84" defaultValue="48" required /></label>
        <label>Tasa efectiva anual (%)<input name="annualRate" type="number" min="0" max="100" step="0.01" placeholder="Elige una tasa de prueba" required /></label>
        <div className="sm:col-span-2"><button className="button solid">Calcular cuota</button></div>
        {error && <p className="feedback error sm:col-span-2" role="alert">{error}</p>}
      </form>
      <div className="panel demo" aria-live="polite">
        <h2 className="text-2xl!">Resultado estimado</h2>
        {result ? <dl className="totals mt-4">
          <div><dt>Cuota mensual</dt><dd>{cop(result.payment)}</dd></div>
          <div><dt>Monto financiado</dt><dd>{cop(result.principal)}</dd></div>
          <div><dt>Intereses estimados</dt><dd>{cop(result.interest)}</dd></div>
          <div><dt>Desembolso total con cuota inicial</dt><dd>{cop(result.total)}</dd></div>
        </dl> : <p className="mt-3">Completa los datos de un escenario para ver la cuota y el total.</p>}
      </div>
    </div>
  </section>;
}
