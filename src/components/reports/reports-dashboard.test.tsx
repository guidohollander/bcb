// Test for ReportsDashboard component
// Verifies Quality Review section renders correctly

import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ReportsDashboard } from './reports-dashboard';

// Mock fetch globally
global.fetch = vi.fn();

describe('ReportsDashboard - Quality Review Section', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show "Reports unavailable" when API returns non-OK response', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      status: 500,
    });

    render(<ReportsDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Reports unavailable')).toBeInTheDocument();
    });
  });

  it('should show "Reports unavailable" when fetch throws', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Network error'));

    render(<ReportsDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Reports unavailable')).toBeInTheDocument();
    });
  });

  it('should render reports when API returns valid data', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          specimenRejectionsPareto: {
            totalRejectedCases: 2,
            items: [
              {
                reason: 'CLOTS_OBSERVED',
                count: 2,
                cases: [{ caseId: '1', patientId: 'P001' }],
                cumulativePercentage: 100,
              },
            ],
          },
          criticalCallRunChart: {
            points: [
              { caseId: '1', patientId: 'P001', turnaroundMinutes: 30, recordedAt: '2024-01-01' },
            ],
            averageMinutes: 30,
          },
          skippedRecords: 0,
        },
      }),
    });

    render(<ReportsDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Specimen rejection Pareto')).toBeInTheDocument();
      expect(screen.getByText('Critical call turnaround')).toBeInTheDocument();
    });
  });

  it('should show skipped records warning when some cases failed validation', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          specimenRejectionsPareto: {
            totalRejectedCases: 0,
            items: [],
          },
          criticalCallRunChart: {
            points: [],
            averageMinutes: 0,
          },
          skippedRecords: 3,
        },
      }),
    });

    render(<ReportsDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId('skipped-records-warning')).toBeInTheDocument();
      expect(screen.getByText(/skipped 3 record/i)).toBeInTheDocument();
    });
  });

  it('should render Quality Review header and subtitle', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          specimenRejectionsPareto: { totalRejectedCases: 0, items: [] },
          criticalCallRunChart: { points: [], averageMinutes: 0 },
        },
      }),
    });

    render(<ReportsDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Reports and quality insights')).toBeInTheDocument();
      expect(screen.getByText('Secondary analytics for quality review and trend monitoring.')).toBeInTheDocument();
    });
  });
});
