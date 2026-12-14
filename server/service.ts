import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
import type { Appointment, AppointmentInput, Catalog, Filters, Lead, LeadInput, VehicleInput } from '../shared/contracts';
import { VehicleRow, AppointmentRow, LeadRow } from './entities';
import { appointmentDateError } from './rules';

function sqlCode(error: unknown) {
  return error instanceof QueryFailedError
    ? (error.driverError as { code?: string }).code
    : undefined;
}

@Injectable()
export class Dealership {
  constructor(private readonly db: DataSource) {}

  async health() {
    await this.db.query('SELECT 1');
    return { status: 'ok' };
  }

  async catalog(filters: Filters): Promise<Catalog> {
    const query = this.db.getRepository(VehicleRow).createQueryBuilder('car')
      .where('car.state = :state', { state: 'disponible' });
    if (filters.q) query.andWhere('INSTR(CONCAT_WS(\' \', car.brand, car.model, car.year), :q) > 0', { q: filters.q });
    if (filters.brand) query.andWhere('car.brand = :brand', { brand: filters.brand });
    if (filters.category) query.andWhere('car.category = :category', { category: filters.category });
    if (filters.year) query.andWhere('car.year = :year', { year: filters.year });
    if (filters.maxPrice) query.andWhere('car.price <= :maxPrice', { maxPrice: filters.maxPrice });
    if (filters.minBattery) query.andWhere('car.battery >= :minBattery', { minBattery: filters.minBattery });
    const orders = {
      featured: ['car.featured', 'DESC'],
      'price-asc': ['car.price', 'ASC'],
      'price-desc': ['car.price', 'DESC'],
      range: ['car.range', 'DESC'],
    } as const;
    query.orderBy(orders[filters.sort][0], orders[filters.sort][1]).addOrderBy('car.id', 'ASC');
    const [items, total] = await query.skip((filters.page - 1) * filters.limit).take(filters.limit).getManyAndCount();
    return { items, page: filters.page, pages: Math.max(1, Math.ceil(total / filters.limit)), total };
  }

  async brands() {
    const cars = await this.db.getRepository(VehicleRow).find({
      where: { state: 'disponible' }, select: { brand: true }, order: { brand: 'ASC' },
    });
    return [...new Set(cars.map(car => car.brand))];
  }

  async vehicle(id: number) {
    const car = await this.db.getRepository(VehicleRow).findOneBy({ id, state: 'disponible' });
    if (!car) throw new NotFoundException('Vehículo no encontrado.');
    return car;
  }

  async appointment(input: AppointmentInput) {
    const error = appointmentDateError(input.date, input.time);
    if (error) throw new BadRequestException(error);
    try {
      return await this.db.transaction(async tx => {
        const car = await tx.findOne(VehicleRow, {
          where: { id: input.vehicleId, state: 'disponible' }, lock: { mode: 'pessimistic_write' },
        });
        if (!car) throw new NotFoundException('El vehículo ya no está disponible.');
        const row = { ...input, id: randomUUID(), status: 'solicitada' as const };
        await tx.insert(AppointmentRow, { ...row, activeSlot: input.date + 'T' + input.time });
        return { id: row.id, status: row.status };
      });
    } catch (error) {
      if (sqlCode(error) === 'ER_DUP_ENTRY') throw new ConflictException('Ese horario ya tiene una solicitud.');
      throw error;
    }
  }

  async lead(input: LeadInput) {
    return this.db.transaction(async tx => {
      if (input.vehicleId) {
        const car = await tx.findOne(VehicleRow, {
          where: { id: input.vehicleId, state: 'disponible' }, lock: { mode: 'pessimistic_write' },
        });
        if (!car) throw new NotFoundException('El vehículo ya no está disponible.');
      }
      const id = randomUUID();
      await tx.insert(LeadRow, { ...input, id, vehicleId: input.vehicleId ?? null, status: 'nuevo' });
      return { id, status: 'nuevo' };
    });
  }

  allVehicles() {
    return this.db.getRepository(VehicleRow).find({ order: { id: 'DESC' }, take: 200 });
  }

  async saveVehicle(input: VehicleInput, id?: number) {
    const repo = this.db.getRepository(VehicleRow);
    try {
      if (id !== undefined) {
        const result = await repo.update(id, input);
        if (!result.affected) throw new NotFoundException('Vehículo no encontrado.');
        return { id, ...input };
      }
      const result = await repo.insert(input);
      const car = await repo.findOneByOrFail({ id: Number(result.identifiers[0].id) });
      return car;
    } catch (error) {
      if (sqlCode(error) === 'ER_DUP_ENTRY') throw new ConflictException('Ya existe un vehículo con ese SKU.');
      throw error;
    }
  }

  async deleteVehicle(id: number) {
    try {
      const deleted = await this.db.getRepository(VehicleRow).delete(id);
      if (!deleted.affected) throw new NotFoundException('Vehículo no encontrado.');
    } catch (error) {
      if (sqlCode(error) === 'ER_ROW_IS_REFERENCED_2') {
        throw new ConflictException('El vehículo tiene solicitudes asociadas. Puedes pausarlo.');
      }
      throw error;
    }
  }

  appointments() {
    return this.db.getRepository(AppointmentRow).find({ order: { date: 'DESC', time: 'DESC' }, take: 200 });
  }

  leads() {
    return this.db.getRepository(LeadRow).find({ take: 200 });
  }

  async changeAppointment(id: string, status: Appointment['status']) {
    await this.db.transaction(async tx => {
      const row = await tx.findOne(AppointmentRow, { where: { id }, lock: { mode: 'pessimistic_write' } });
      if (!row) throw new NotFoundException('Solicitud no encontrada.');
      if (row.status === status) return;
      if (row.status === 'cancelada' || (row.status === 'confirmada' && status === 'solicitada')) {
        throw new ConflictException('El cambio de estado no está permitido.');
      }
      if (status === 'confirmada') {
        const error = appointmentDateError(row.date, row.time);
        if (error) throw new ConflictException(error);
      }
      await tx.update(AppointmentRow, id, status === 'cancelada' ? { status, activeSlot: null } : { status });
    });
    return { status };
  }

  async changeLead(id: string, status: Lead['status']) {
    const result = await this.db.getRepository(LeadRow).update(id, { status });
    if (!result.affected) throw new NotFoundException('Solicitud no encontrada.');
    return { status };
  }
}
