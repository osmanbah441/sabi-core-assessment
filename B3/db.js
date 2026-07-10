import { PrismaClient } from "./prisma/generated/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

import dotenv from 'dotenv';
dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("CRITICAL: DATABASE_URL variable is missing from your environment setup.");
}

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });

const rlsConnectionString = process.env.APP_DATABASE_URL || process.env.DATABASE_URL;
const rlsAdapter = new PrismaPg({ connectionString: rlsConnectionString });

export const rlsPrisma = new PrismaClient({ adapter: rlsAdapter });

/**
 * Wraps a list of records in a standard { meta, data } envelope.
 *
 * @param {Array}  items      - The records to return.
 * @param {Object} [extra={}] - Extra computed fields merged into meta.
 * @returns {{ meta: Object, data: Array }}
 */
function buildListResponse(items, extra = {}) {
  return {
    meta: { total: items.length, ...extra },
    data: items
  };
}

// ---------------------------------------------------------------------------
// DB interface
//
// Every method below accepts a Prisma transactional client (`tx`) as its
// first argument. `tx` is created and RLS-configured once per request by the
// `rlsContext` middleware (middleware/rls.js) and attached to `req.tx`.
//
// Exception: getUserByEmail runs on the bare prisma client because the login
// route has no tenant context yet — permitted by the RLS bootstrap policy.
// ---------------------------------------------------------------------------

export const db = {
  prisma, // exposed for use by the rlsContext middleware
  rlsPrisma,


  // ── Auth ──────────────────────────────────────────────────────────────────

  /**
   * Find a user by email. Runs without tenant context (login bootstrap).
   */
  async getUserByEmail(email) {
    return await prisma.user.findUnique({ where: { email } });
  },

  // ── Syntheses ─────────────────────────────────────────────────────────────

  /**
   * List all syntheses for the active tenant, ordered by priority then title.
   * Returns { meta: { total, priorityCount, totalStudies }, data }.
   */
  async getSyntheses(tx) {
    const syntheses = await tx.synthesis.findMany({
      include: {
        _count: { select: { studies: true } },
        studies: true
      },
      orderBy: [{ isPriority: 'desc' }, { title: 'asc' }]
    });

    return buildListResponse(syntheses, {
      priorityCount: syntheses.filter(s => s.isPriority).length,
      totalStudies:  syntheses.reduce((sum, s) => sum + s._count.studies, 0)
    });
  },

  /**
   * Fetch a single synthesis (must belong to the active tenant).
   */
  async getSynthesisById(tx, id) {
    return await tx.synthesis.findUnique({
      where: { id },
      include: {
        _count: { select: { studies: true } },
        studies: true
      }
    });
  },

  /**
   * Create a synthesis under the active tenant.
   */
  async createSynthesis(tx, userContext, data) {
    return await tx.synthesis.create({
      data: {
        title:      data.title,
        isPriority: data.isPriority ?? false,
        clientId:   userContext.clientId
      }
    });
  },

  /**
   * Partial update of a synthesis (title and/or isPriority).
   */
  async updateSynthesis(tx, id, data) {
    return await tx.synthesis.update({
      where: { id },
      data: {
        ...(data.title      !== undefined && { title:      data.title }),
        ...(data.isPriority !== undefined && { isPriority: data.isPriority })
      }
    });
  },

  /**
   * Delete a synthesis (cascades to its studies).
   */
  async deleteSynthesis(tx, id) {
    return await tx.synthesis.delete({ where: { id } });
  },

  // ── Studies ───────────────────────────────────────────────────────────────

  /**
   * List studies for the active tenant.
   * Optional filters: { synthesisId, status }
   * Returns { meta: { total, byStatus }, data }.
   */
  async getStudies(tx, filters = {}) {
    const studies = await tx.study.findMany({
      where: {
        ...(filters.synthesisId && { synthesisId: filters.synthesisId }),
        ...(filters.status      && { status:      filters.status })
      },
      orderBy: [{ year: 'desc' }, { title: 'asc' }]
    });

    const byStatus = studies.reduce((acc, s) => {
      acc[s.status] = (acc[s.status] || 0) + 1;
      return acc;
    }, {});

    return buildListResponse(studies, { byStatus });
  },

  /**
   * Fetch a single study (must belong to the active tenant).
   */
  async getStudyById(tx, id) {
    return await tx.study.findUnique({ where: { id } });
  },

  /**
   * Create a study linked to a synthesis under the active tenant.
   * RLS also validates that synthesis_id belongs to the same tenant.
   */
  async createStudy(tx, userContext, data) {
    return await tx.study.create({
      data: {
        title:       data.title,
        authors:     data.authors,
        year:        parseInt(data.year, 10),
        abstract:    data.abstract,
        status:      data.status || 'undecided',
        synthesisId: data.synthesisId,
        clientId:    userContext.clientId
      }
    });
  },

  /**
   * Partial update of a study.
   */
  async updateStudy(tx, id, data) {
    return await tx.study.update({
      where: { id },
      data: {
        ...(data.title    !== undefined && { title:    data.title }),
        ...(data.authors  !== undefined && { authors:  data.authors }),
        ...(data.year     !== undefined && { year:     parseInt(data.year, 10) }),
        ...(data.abstract !== undefined && { abstract: data.abstract }),
        ...(data.status   !== undefined && { status:   data.status })
      }
    });
  },

  /**
   * Delete a study.
   */
  async deleteStudy(tx, id) {
    return await tx.study.delete({ where: { id } });
  }
};

