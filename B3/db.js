function buildListResponse(items, extra = {}) {
  return {
    meta: { total: items.length, ...extra },
    data: items
  };
}

export const db = {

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

  async getSynthesisById(tx, id) {
    return await tx.synthesis.findUnique({
      where: { id },
      include: {
        _count: { select: { studies: true } },
        studies: true
      }
    });
  },

  async createSynthesis(tx, userContext, data) {
    return await tx.synthesis.create({
      data: {
        title:      data.title,
        isPriority: data.isPriority ?? false,
        clientId:   userContext.clientId
      }
    });
  },

  async updateSynthesis(tx, id, data) {
    return await tx.synthesis.update({
      where: { id },
      data: {
        ...(data.title      !== undefined && { title:      data.title }),
        ...(data.isPriority !== undefined && { isPriority: data.isPriority })
      }
    });
  },

  async deleteSynthesis(tx, id) {
    return await tx.synthesis.delete({ where: { id } });
  },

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

  async getStudyById(tx, id) {
    return await tx.study.findUnique({ where: { id } });
  },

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

  async deleteStudy(tx, id) {
    return await tx.study.delete({ where: { id } });
  }
};

