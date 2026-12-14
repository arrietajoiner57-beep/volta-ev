import type { MigrationInterface, QueryRunner } from 'typeorm';
import type { VehicleInput } from '../shared/contracts';

const base = {
  year: 2025, state: 'disponible', featured: true,
} as const;

const inventory: VehicleInput[] = [
  { ...base, sku: 'VE-M3', brand: 'Tesla', model: 'Model 3', category: 'Sedán', price: 179900000,
    range: 513, battery: 60, charging: 170, image: 'model-3',
    description: 'Sedán eléctrico para explorar una conducción ágil y una cabina con mandos centralizados.' },
  { ...base, sku: 'VE-MY', brand: 'Tesla', model: 'Model Y', category: 'SUV', price: 199900000,
    range: 533, battery: 75, charging: 250, image: 'model-y',
    description: 'SUV eléctrico con una configuración pensada para viajes, pasajeros y equipaje.' },
  { ...base, sku: 'VE-I5', brand: 'Hyundai', model: 'IONIQ 5', category: 'SUV', price: 219900000,
    range: 507, battery: 77, charging: 220, image: 'ioniq-5',
    description: 'SUV eléctrico de diseño anguloso, con una cabina amplia y una ficha orientada a carga rápida.' },
  { ...base, sku: 'VE-E6', brand: 'Kia', model: 'EV6', category: 'SUV', price: 209900000,
    range: 528, battery: 77, charging: 233, image: 'ev6', featured: false,
    description: 'SUV eléctrico de líneas deportivas para comparar equipamiento, autonomía y potencia de carga.' },
];

export class InitialInventory1770000000000 implements MigrationInterface {
  async up(query: QueryRunner) {
    await query.query(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id INT PRIMARY KEY AUTO_INCREMENT, sku VARCHAR(30) NOT NULL UNIQUE,
        brand VARCHAR(40) NOT NULL, model VARCHAR(60) NOT NULL, year SMALLINT UNSIGNED NOT NULL,
        price INT UNSIGNED NOT NULL, \`range\` SMALLINT UNSIGNED NOT NULL,
        battery SMALLINT UNSIGNED NOT NULL, charging SMALLINT UNSIGNED NOT NULL,
        category VARCHAR(15) NOT NULL, image VARCHAR(20) NOT NULL,
        description VARCHAR(500) NOT NULL, featured BOOLEAN NOT NULL DEFAULT FALSE,
        state VARCHAR(15) NOT NULL, INDEX idx_catalog (state, brand, category, price)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await query.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id CHAR(36) PRIMARY KEY, name VARCHAR(60) NOT NULL, email VARCHAR(100) NOT NULL,
        vehicleId INT NOT NULL, date DATE NOT NULL, time CHAR(5) NOT NULL,
        status VARCHAR(15) NOT NULL, activeSlot VARCHAR(16) UNIQUE,
        CONSTRAINT fk_appointment_vehicle FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE RESTRICT,
        INDEX idx_appointment_date (date, time)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    await query.query(`
      CREATE TABLE IF NOT EXISTS leads (
        id CHAR(36) PRIMARY KEY, name VARCHAR(60) NOT NULL, email VARCHAR(100) NOT NULL,
        type VARCHAR(12) NOT NULL, vehicleId INT NULL, message VARCHAR(240) NOT NULL,
        status VARCHAR(12) NOT NULL,
        CONSTRAINT fk_lead_vehicle FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    for (const car of inventory) {
      await query.query(
        `INSERT INTO vehicles (sku, brand, model, year, price, \`range\`, battery, charging,
        category, image, description, featured, state) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE sku = sku`,
        [car.sku, car.brand, car.model, car.year, car.price, car.range, car.battery, car.charging,
          car.category, car.image, car.description, car.featured, car.state],
      );
    }
  }

  async down(query: QueryRunner) {
    await query.query('DROP TABLE leads');
    await query.query('DROP TABLE appointments');
    await query.query('DROP TABLE vehicles');
  }
}
