import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';
import type { Appointment, Lead, Vehicle } from '../shared/contracts';

@Entity('vehicles')
export class VehicleRow implements Vehicle {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ type: 'varchar', length: 30, unique: true }) sku!: string;
  @Column({ type: 'varchar', length: 40 }) brand!: string;
  @Column({ type: 'varchar', length: 60 }) model!: string;
  @Column({ type: 'smallint', unsigned: true }) year!: number;
  @Column({ type: 'int', unsigned: true }) price!: number;
  @Column({ type: 'smallint', unsigned: true }) range!: number;
  @Column({ type: 'smallint', unsigned: true }) battery!: number;
  @Column({ type: 'smallint', unsigned: true }) charging!: number;
  @Column({ type: 'varchar', length: 15 }) category!: Vehicle['category'];
  @Column({ type: 'varchar', length: 20 }) image!: Vehicle['image'];
  @Column({ type: 'varchar', length: 500 }) description!: string;
  @Column({ type: 'boolean', default: false }) featured!: boolean;
  @Column({ type: 'varchar', length: 15 }) state!: Vehicle['state'];
}

@Entity('appointments')
export class AppointmentRow implements Appointment {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ type: 'varchar', length: 60 }) name!: string;
  @Column({ type: 'varchar', length: 100 }) email!: string;
  @Column({ type: 'int' }) vehicleId!: number;
  @ManyToOne(() => VehicleRow, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'vehicleId' }) vehicle!: VehicleRow;
  @Column({ type: 'date' }) date!: string;
  @Column({ type: 'char', length: 5 }) time!: Appointment['time'];
  @Column({ type: 'varchar', length: 15 }) status!: Appointment['status'];
  @Column({ type: 'varchar', length: 16, unique: true, nullable: true, select: false }) activeSlot!: string | null;
}

@Entity('leads')
export class LeadRow implements Lead {
  @PrimaryColumn({ type: 'char', length: 36 }) id!: string;
  @Column({ type: 'varchar', length: 60 }) name!: string;
  @Column({ type: 'varchar', length: 100 }) email!: string;
  @Column({ type: 'varchar', length: 12 }) type!: Lead['type'];
  @Column({ type: 'int', nullable: true }) vehicleId!: number | null;
  @ManyToOne(() => VehicleRow, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'vehicleId' }) vehicle?: VehicleRow;
  @Column({ type: 'varchar', length: 240 }) message!: string;
  @Column({ type: 'varchar', length: 12 }) status!: Lead['status'];
}
