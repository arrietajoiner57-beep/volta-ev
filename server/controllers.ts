import {
  BadRequestException, Body, Controller, Delete, Get, Header, HttpCode, Param,
  ParseIntPipe, ParseUUIDPipe, Post, Put, Query, ServiceUnavailableException, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { appointmentInput, appointmentStates, filtersInput, leadInput, leadStates, vehicleInput } from '../shared/contracts';
import { AdminAuth, AdminGuard } from './auth';
import { Dealership } from './service';

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const field = result.error.issues[0];
  throw new BadRequestException(field.path.length ? field.path.join('.') + ' · ' + field.message : field.message);
}

const loginInput = z.strictObject({
  email: z.email().max(100).transform(value => value.toLowerCase()),
  password: z.string().min(1).refine(value => Buffer.byteLength(value) <= 72, 'Contraseña demasiado larga.'),
});
const appointmentStatus = z.strictObject({ status: z.enum(appointmentStates) });
const leadStatus = z.strictObject({ status: z.enum(leadStates) });
type SwaggerBody = Extract<NonNullable<Parameters<typeof ApiBody>[0]>, { schema: unknown }>;
const doc = (schema: z.ZodType) => {
  const { properties, required } = z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' });
  return ApiBody({ schema: { type: 'object', properties, required } as SwaggerBody['schema'] });
};
const formLimit = { default: { limit: 8, ttl: 60_000 } };

@ApiTags('Público')
@Controller()
export class PublicController {
  constructor(private readonly service: Dealership, private readonly auth: AdminAuth) {}

  @Get('health')
  @ApiOperation({ summary: 'Comprueba la conexión con MySQL' })
  async health() {
    try { return await this.service.health(); }
    catch { throw new ServiceUnavailableException('Base de datos no disponible.'); }
  }

  @Get('vehiculos')
  @ApiOperation({ summary: 'Lista el inventario activo con filtros y paginación' })
  @ApiQuery({ name: 'q', required: false, type: String })
  @ApiQuery({ name: 'brand', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'minBattery', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sort', required: false, enum: ['featured', 'price-asc', 'price-desc', 'range'] })
  list(@Query() input: unknown) { return this.service.catalog(parse(filtersInput, input)); }

  @Get('marcas')
  brands() { return this.service.brands(); }

  @Get('vehiculos/:id')
  detail(@Param('id', ParseIntPipe) id: number) { return this.service.vehicle(id); }

  @Post('citas')
  @Throttle(formLimit)
  @doc(appointmentInput)
  appointment(@Body() input: unknown) { return this.service.appointment(parse(appointmentInput, input)); }

  @Post('leads')
  @Throttle(formLimit)
  @doc(leadInput)
  lead(@Body() input: unknown) { return this.service.lead(parse(leadInput, input)); }

  @Post('auth/login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @doc(loginInput)
  login(@Body() input: unknown) {
    const { email, password } = parse(loginInput, input);
    return this.auth.login(email, password);
  }

  @Get('auth/me')
  @UseGuards(AdminGuard)
  @ApiBearerAuth()
  me() { return { role: 'admin' }; }
}

@ApiTags('Administración')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly service: Dealership) {}

  @Get('vehiculos')
  cars() { return this.service.allVehicles(); }
  @Post('vehiculos')
  @doc(vehicleInput)
  create(@Body() input: unknown) { return this.service.saveVehicle(parse(vehicleInput, input)); }
  @Put('vehiculos/:id')
  @doc(vehicleInput)
  update(@Param('id', ParseIntPipe) id: number, @Body() input: unknown) {
    return this.service.saveVehicle(parse(vehicleInput, input), id);
  }
  @Delete('vehiculos/:id')
  @HttpCode(204)
  delete(@Param('id', ParseIntPipe) id: number) { return this.service.deleteVehicle(id); }

  @Get('citas')
  appointments() { return this.service.appointments(); }
  @Put('citas/:id')
  @doc(appointmentStatus)
  appointment(@Param('id', ParseUUIDPipe) id: string, @Body() input: unknown) {
    return this.service.changeAppointment(id, parse(appointmentStatus, input).status);
  }
  @Get('leads')
  leads() { return this.service.leads(); }
  @Put('leads/:id')
  @doc(leadStatus)
  lead(@Param('id', ParseUUIDPipe) id: string, @Body() input: unknown) {
    return this.service.changeLead(id, parse(leadStatus, input).status);
  }
}
