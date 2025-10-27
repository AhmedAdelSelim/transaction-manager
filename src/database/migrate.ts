import { Sequelize } from 'sequelize-typescript';
import { Transaction } from '../shared/models/transaction.model';
import { Card } from '../shared/models/card.model';

async function migrate() {
  const sequelize = new Sequelize({
    dialect: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'pemo_transactions',
    models: [Transaction, Card],
    logging: console.log,
  });

  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    await sequelize.sync({ force: true });
    console.log('Database synchronized successfully.');

    // Create some sample cards for testing
    await Card.findOrCreate({
      where: { card_number: '4111111111111111' },
      defaults: {
        card_number: '4111111111111111',
        card_limit: 5000,
        current_utilization: 0,
        cardholder_id: 'cardholder_1',
      },
    });

    await Card.findOrCreate({
      where: { card_number: '4222222222222222' },
      defaults: {
        card_number: '4222222222222222',
        card_limit: 10000,
        current_utilization: 0,
        cardholder_id: 'cardholder_2',
      },
    });

    console.log('Sample data created successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await sequelize.close();
  }
}

migrate();