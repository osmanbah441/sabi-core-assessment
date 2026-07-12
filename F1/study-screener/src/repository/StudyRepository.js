import initialData from '../../../../mock_data.json';

const STORAGE_KEY = 'study_screener_data';

/**
 * @typedef {Object} Study
 * @property {string} id - Unique identifier for the study.
 * @property {string} title - The title of the study.
 * @property {string} authors - Author list.
 * @property {number} year - Publication year.
 * @property {string} abstract - The abstract description.
 * @property {'include' | 'exclude' | 'flagged' | 'undecided'} status - Decision status.
 */

/**
 * @typedef {Object} StudyBatch
 * @property {string} id - Unique identifier for the batch.
 * @property {string} title - The title of the batch.
 * @property {boolean} isPriority - If this batch is a high priority.
 * @property {Study[]} studies - List of studies belonging to this batch.
 */

/**
 * Interface definition for the Study Repository.
 * 
 * @interface IStudyRepository
 */
export class StudyRepository {
  constructor() {
    this._initialize();
  }

  /**
   * Initializes localStorage data if not already set.
   * @private
   */
  _initialize() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
      }
    } catch (e) {
      console.error('Failed to initialize StudyRepository in localStorage:', e);
    }
  }

  /**
   * Helper to retrieve all raw batches from localStorage.
   * @private
   * @returns {StudyBatch[]}
   */
  _getRawData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : initialData;
    } catch (e) {
      console.error('Failed to read from localStorage:', e);
      return initialData;
    }
  }

  /**
   * Helper to write raw batches to localStorage.
   * @private
   * @param {StudyBatch[]} data
   */
  _saveRawData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  /**
   * Fetches all study batches with their nested studies.
   * 
   * @returns {Promise<StudyBatch[]>}
   */
  async getBatches() {
    // Simulate slight async delay to mimic a database repository
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(this._getRawData());
      }, 50);
    });
  }

  /**
   * Fetches a specific study batch by ID.
   * 
   * @param {string} id - The batch identifier.
   * @returns {Promise<StudyBatch | null>}
   */
  async getBatchById(id) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const data = this._getRawData();
        const batch = data.find((b) => b.id === id) || null;
        resolve(batch);
      }, 30);
    });
  }

  /**
   * Updates the status of a specific study in a batch.
   * 
   * @param {string} batchId - The batch identifier.
   * @param {string} studyId - The study identifier.
   * @param {'include' | 'exclude' | 'flagged' | 'undecided'} status - The new status.
   * @returns {Promise<StudyBatch>} - The updated batch.
   */
  async updateStudyStatus(batchId, studyId, status) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const data = this._getRawData();
        const batchIndex = data.findIndex((b) => b.id === batchId);
        
        if (batchIndex === -1) {
          reject(new Error(`Batch with ID '${batchId}' not found.`));
          return;
        }

        const batch = data[batchIndex];
        const studyIndex = batch.studies.findIndex((s) => s.id === studyId);

        if (studyIndex === -1) {
          reject(new Error(`Study with ID '${studyId}' not found in batch '${batchId}'.`));
          return;
        }

        batch.studies[studyIndex].status = status;
        data[batchIndex] = batch;

        this._saveRawData(data);
        resolve(JSON.parse(JSON.stringify(batch))); // Return deep copy
      }, 20);
    });
  }

  /**
   * Resets all study statuses in a batch back to 'undecided'.
   * 
   * @param {string} batchId - The batch identifier.
   * @returns {Promise<StudyBatch>} - The reset batch.
   */
  async resetBatch(batchId) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const data = this._getRawData();
        const batchIndex = data.findIndex((b) => b.id === batchId);

        if (batchIndex === -1) {
          reject(new Error(`Batch with ID '${batchId}' not found.`));
          return;
        }

        const batch = data[batchIndex];
        batch.studies = batch.studies.map((study) => ({
          ...study,
          status: 'undecided',
        }));

        data[batchIndex] = batch;
        this._saveRawData(data);
        resolve(JSON.parse(JSON.stringify(batch)));
      }, 20);
    });
  }

  /**
   * Resets all data in localStorage back to the initial json dataset.
   * 
   * @returns {Promise<StudyBatch[]>} - The reset datasets.
   */
  async resetAll() {
    return new Promise((resolve) => {
      setTimeout(() => {
        this._saveRawData(initialData);
        resolve(JSON.parse(JSON.stringify(initialData)));
      }, 30);
    });
  }
}
