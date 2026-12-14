import { z } from 'zod';

export const categories = ['SUV', 'Sedán', 'Compacto'] as const;
export const vehicleStates = ['disponible', 'pausado'] as const;
export const appointmentStates = ['solicitada', 'confirmada', 'cancelada'] as const;
export const leadStates = ['nuevo', 'atendido'] as const;
export const slots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] as const;
export const images = ['model-3', 'model-y', 'ioniq-5', 'ev6', 'carga'] as const;

export const vehicleInput = z.strictObject({
  sku: z.string().trim().regex(/^[A-Z0-9-]{3,30}$/),
  brand: z.string().trim().min(2).max(40),
  model: z.string().trim().min(1).max(60),
  year: z.number().int().min(2010).max(2100),
  price: z.number().int().min(1).max(1_000_000_000),
  range: z.number().int().min(1).max(1500),
  battery: z.number().int().min(1).max(300),
  charging: z.number().int().min(1).max(500),
  category: z.enum(categories),
  image: z.enum(images),
  description: z.string().trim().min(10).max(500),
  featured: z.boolean(),
  state: z.enum(vehicleStates),
});

export const filtersInput = z.strictObject({
  q: z.string().trim().max(80).optional(),
  brand: z.string().trim().max(40).optional(),
  category: z.enum(categories).optional(),
  year: z.coerce.number().int().min(2010).max(2100).optional(),
  minBattery: z.coerce.number().int().min(1).max(300).optional(),
  maxPrice: z.coerce.number().int().min(1).max(1_000_000_000).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(6),
  sort: z.enum(['featured', 'price-asc', 'price-desc', 'range']).default('featured'),
});

const demoContact = {
  name: z.string().trim().min(2).max(60),
  email: z.email().max(100).transform(value => value.toLowerCase())
    .refine(value => value.endsWith('@example.com'), 'Usa un correo ficticio @example.com.'),
};
const vehicleId = z.number().int().positive();

export const appointmentInput = z.strictObject({
  ...demoContact,
  vehicleId,
  date: z.iso.date(),
  time: z.enum(slots),
});

export const leadInput = z.strictObject({
  ...demoContact,
  type: z.enum(['cotizacion', 'contacto']),
  vehicleId: vehicleId.optional(),
  message: z.string().trim().min(5).max(240),
}).refine(value => value.type !== 'cotizacion' || value.vehicleId !== undefined, {
  path: ['vehicleId'],
  message: 'Selecciona un vehículo para cotizar.',
});

export const simulationInput = z.strictObject({
  price: z.number().int().min(1).max(1_000_000_000),
  downPayment: z.number().int().min(0).max(1_000_000_000),
  months: z.number().int().min(6).max(84),
  annualRate: z.number().min(0).max(100),
}).refine(input => input.downPayment < input.price, {
  path: ['downPayment'],
  message: 'La cuota inicial debe ser menor que el precio.',
});

export type VehicleInput = z.infer<typeof vehicleInput>;
export type Vehicle = VehicleInput & { id: number };
export type Catalog = { items: Vehicle[]; page: number; pages: number; total: number };
export type Filters = z.infer<typeof filtersInput>;
export type AppointmentInput = z.infer<typeof appointmentInput>;
export type LeadInput = z.infer<typeof leadInput>;
export type Appointment = AppointmentInput & { id: string; status: typeof appointmentStates[number] };
export type Lead = Omit<LeadInput, 'vehicleId'> & { vehicleId: number | null; id: string; status: typeof leadStates[number] };

export function simulate(input: z.infer<typeof simulationInput>) {
  const principal = input.price - input.downPayment;
  const monthlyRate = Math.expm1(Math.log1p(input.annualRate / 100) / 12);
  const payment = monthlyRate === 0
    ? principal / input.months
    : principal * monthlyRate / -Math.expm1(-input.months * Math.log1p(monthlyRate));
  return {
    principal,
    payment: Math.round(payment),
    interest: Math.round(payment * input.months - principal),
    total: Math.round(payment * input.months + input.downPayment),
  };
}
