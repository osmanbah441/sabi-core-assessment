import { prismaAdmin } from './client.js';
import { hashSync } from 'bcryptjs';
import { existsSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();


const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  console.log('Starting database seeding...');

  // 1. Load the dataset from F1
  const datasetPath = resolve(__dirname, '../../mock_data.json');
  if (!existsSync(datasetPath)) {
    throw new Error(`Dataset file not found at ${datasetPath}`);
  }
  const dataset = JSON.parse(readFileSync(datasetPath, 'utf8'));

  // Extract the two syntheses and their studies
  const alphaDataset = dataset.find(d => d.id === 'q3-clinical-trials');
  const betaDataset = dataset.find(d => d.id === 'metabolic-health-synthesis');

  if (!alphaDataset || !betaDataset) {
    throw new Error('Could not find both required datasets in the source json file.');
  }

  // 2. Clear existing data.
  // Because of cascading deletes configured in Prisma and PostgreSQL schema, 
  // deleting all clients will automatically delete all users, syntheses, and studies.
  console.log('Clearing existing data...');
  await prismaAdmin.client.deleteMany({});

  const commonPasswordHash = hashSync('password123', 10);

  // 3. Populate Client 1: Alpha Health Group
  console.log('Seeding Client 1: Alpha Health Group...');
  const client1 = await prismaAdmin.client.create({
    data: {
      name: 'Alpha Health Group',
      users: {
        create: [
          {
            email: 'admin@alpha.com',
            passwordHash: commonPasswordHash,
            role: 'OWNER'
          },
          {
            email: 'analyst@alpha.com',
            passwordHash: commonPasswordHash,
            role: 'VIEWER'
          }
        ]
      }
    }
  });

  const synthesis1 = await prismaAdmin.synthesis.create({
    data: {
      title: alphaDataset.title,
      isPriority: alphaDataset.isPriority,
      clientId: client1.id
    }
  });

  console.log(`Seeding ${alphaDataset.studies.length} studies for Alpha Health Group...`);
  for (const study of alphaDataset.studies) {
    await prismaAdmin.study.create({
      data: {
        title: study.title,
        authors: study.authors,
        year: study.year,
        abstract: study.abstract,
        status: study.status || 'undecided',
        synthesisId: synthesis1.id,
        clientId: client1.id
      }
    });
  }

  // 4. Populate Client 2: Beta Metabolic Lab
  console.log('Seeding Client 2: Beta Metabolic Lab...');
  const client2 = await prismaAdmin.client.create({
    data: {
      name: 'Beta Metabolic Lab',
      users: {
        create: [
          {
            email: 'boss@beta.com',
            passwordHash: commonPasswordHash,
            role: 'OWNER'
          }
        ]
      }
    }
  });

  const synthesis2 = await prismaAdmin.synthesis.create({
    data: {
      title: betaDataset.title,
      isPriority: betaDataset.isPriority,
      clientId: client2.id
    }
  });

  console.log(`Seeding ${betaDataset.studies.length} studies for Beta Metabolic Lab...`);
  for (const study of betaDataset.studies) {
    await prismaAdmin.study.create({
      data: {
        title: study.title,
        authors: study.authors,
        year: study.year,
        abstract: study.abstract,
        status: study.status || 'undecided',
        synthesisId: synthesis2.id,
        clientId: client2.id
      }
    });
  }

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prismaAdmin.$disconnect();
  });
