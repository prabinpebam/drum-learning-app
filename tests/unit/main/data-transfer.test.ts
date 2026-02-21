import { describe, it, expect } from 'vitest';

/**
 * Data Transfer — Unit tests for export data validation.
 */

interface ExportData {
  version: number;
  exportedAt: string;
  settings?: unknown;
  practice?: {
    sessions?: unknown[];
    progress?: Record<string, unknown>;
  };
  videos?: unknown[];
  conversations?: unknown[];
}

/** Validates the structure of an export data object. */
function validateExportData(data: unknown): { valid: boolean; error?: string } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Data must be an object' };
  }

  const obj = data as ExportData;

  if (typeof obj.version !== 'number' || obj.version < 1) {
    return { valid: false, error: 'Missing or invalid version' };
  }

  if (typeof obj.exportedAt !== 'string' || !obj.exportedAt) {
    return { valid: false, error: 'Missing exportedAt timestamp' };
  }

  // Validate date format
  const dateMs = Date.parse(obj.exportedAt);
  if (isNaN(dateMs)) {
    return { valid: false, error: 'Invalid exportedAt date format' };
  }

  return { valid: true };
}

describe('Data Transfer', () => {
  describe('validateExportData', () => {
    it('should accept valid export data', () => {
      const data = {
        version: 1,
        exportedAt: '2024-01-15T10:00:00.000Z',
        settings: {},
        practice: { sessions: [], progress: {} },
        videos: [],
        conversations: [],
      };
      expect(validateExportData(data)).toEqual({ valid: true });
    });

    it('should reject null data', () => {
      expect(validateExportData(null)).toEqual({ valid: false, error: 'Data must be an object' });
    });

    it('should reject non-object data', () => {
      expect(validateExportData('string')).toEqual({ valid: false, error: 'Data must be an object' });
    });

    it('should reject missing version', () => {
      const data = { exportedAt: '2024-01-15T10:00:00.000Z' };
      expect(validateExportData(data)).toEqual({ valid: false, error: 'Missing or invalid version' });
    });

    it('should reject version 0', () => {
      const data = { version: 0, exportedAt: '2024-01-15T10:00:00.000Z' };
      expect(validateExportData(data)).toEqual({ valid: false, error: 'Missing or invalid version' });
    });

    it('should reject missing exportedAt', () => {
      const data = { version: 1 };
      expect(validateExportData(data)).toEqual({ valid: false, error: 'Missing exportedAt timestamp' });
    });

    it('should reject invalid date format', () => {
      const data = { version: 1, exportedAt: 'not-a-date' };
      expect(validateExportData(data)).toEqual({ valid: false, error: 'Invalid exportedAt date format' });
    });

    it('should accept data with only required fields', () => {
      const data = { version: 1, exportedAt: '2024-06-01T00:00:00Z' };
      expect(validateExportData(data)).toEqual({ valid: true });
    });
  });
});
