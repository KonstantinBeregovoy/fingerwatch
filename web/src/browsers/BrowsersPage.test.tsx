import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BrowsersPage } from './BrowsersPage';
import { formatDate } from './formatDate';
import { MeasurementTables } from './MeasurementTables';
import { MEASUREMENTS, type Measurement } from './measurements';

describe('MEASUREMENTS', () => {
  it('has the newest one first', () => {
    const dates = MEASUREMENTS.map(({ date }) => date);
    expect(dates).toEqual([...new Set(dates)].toSorted().reverse());
  });

  it('does not count a protected signal as one that can track', () => {
    for (const { browsers, signalCount } of MEASUREMENTS) {
      for (const { normal, private: inPrivate } of browsers) {
        for (const { canTrack, protectedSignals } of [normal, inPrivate]) {
          expect(canTrack + protectedSignals.length).toBeLessThanOrEqual(
            signalCount,
          );
        }
      }
    }
  });

  it('keeps the browsers in alphabetical order, so it is not a rating', () => {
    for (const { browsers } of MEASUREMENTS) {
      const names = browsers.map(({ name }) => name);
      expect(names).toEqual(names.toSorted());
    }
  });
});

describe('MeasurementTables', () => {
  it('shows the counts, the protection and the request not to sell', () => {
    const html = renderToStaticMarkup(
      <MeasurementTables measurement={createMeasurement('2030-01-02')} />,
    );
    const cells = [...html.matchAll(/<td[^>]*>([^<]*)/g)].map(
      ([, text]) => text,
    );

    expect(cells).toEqual([
      '9 of 9',
      '6 of 9',
      'No',
      'None',
      'Canvas, Screen',
      'Only in private',
    ]);
  });
});

describe('BrowsersPage', () => {
  const [newest] = MEASUREMENTS;

  it('shows the newest measurement and asks to check it', () => {
    const html = renderToStaticMarkup(<BrowsersPage measurements={[newest]} />);

    expect(html).toContain(`Results of ${formatDate(newest.date)}`);
    expect(html).toContain('Always check it yourself');
    expect(html).not.toContain('Earlier results');
  });

  it('keeps earlier measurements under the newest one', () => {
    const html = renderToStaticMarkup(
      <BrowsersPage measurements={[createMeasurement('2030-01-02'), newest]} />,
    );

    expect(html).toContain('Results of 2 January 2030');
    expect(html).toContain('Earlier results');
    expect(html).toContain(`<summary>${formatDate(newest.date)}</summary>`);
  });
});

describe('formatDate', () => {
  it('writes the month as a word', () => {
    expect(formatDate('2026-12-30')).toBe('30 December 2026');
  });
});

function createMeasurement(date: string): Measurement {
  return {
    date,
    device: 'a test device',
    signalCount: 9,
    notes: [],
    browsers: [
      {
        name: 'Test',
        version: '1',
        normal: { canTrack: 9, protectedSignals: [], asksNotToSell: false },
        private: {
          canTrack: 6,
          protectedSignals: ['canvas', 'screen'],
          asksNotToSell: true,
        },
        hasSameNickname: false,
        difference: 'Something.',
      },
    ],
  };
}
