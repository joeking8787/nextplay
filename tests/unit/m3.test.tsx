import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { VideoTile } from '../../src/components/VideoTile';
import { moments } from '../../src/content/load';
import type { Clip } from '../../src/content/schema';
import {
  chosenLineFor,
  dayKeyFor,
  nextInBook,
  readOn,
  shouldShowWelcomeBack,
} from '../../src/lib/phase1';

const read = (day: number, date: string) => ({
  dayKey: dayKeyFor(day),
  firstOpenedAt: new Date(`${date}T09:00:00`).toISOString(),
});
const clip = (reviewed: boolean): Clip => ({
  youtubeId: 'abcdefghijk',
  sourceTitle: 't',
  speaker: 's',
  startSeconds: 0,
  endSeconds: null,
  reviewed,
});

describe('phase 1 helpers', () => {
  it('formats day keys', () => expect(dayKeyFor(5)).toBe('p1-05'));

  it('the bookmark follows the last day he read, in any order', () => {
    expect(nextInBook([])).toBe(1);
    expect(nextInBook([read(1, '2027-01-01')])).toBe(2);
    // Skipped ahead to 10, so the book carries on from there.
    expect(nextInBook([read(10, '2027-01-02'), read(1, '2027-01-01')])).toBe(11);
    expect(nextInBook([read(11, '2027-01-01'), read(10, '2027-01-02')])).toBe(12);
    // From the last page it goes back to what he hasn't read.
    expect(nextInBook([read(1, '2027-01-01'), read(28, '2027-01-02')])).toBe(2);
    const all = Array.from({ length: 28 }, (_, i) => read(i + 1, '2027-01-01'));
    expect(nextInBook(all)).toBeUndefined();
  });

  it('finds the day he read on a date', () => {
    const rows = [read(20, '2027-01-02'), read(3, '2027-01-01')];
    expect(readOn(rows, '2027-01-01')).toBe(3);
    expect(readOn(rows, '2027-01-03')).toBeUndefined();
  });

  it('rotates the Chosen line by date', () => {
    const four = ['2027-01-15', '2027-01-16', '2027-01-17', '2027-01-18'].map(chosenLineFor);
    expect(new Set(four)).toEqual(new Set(moments.chosenLines));
  });

  it('shows Welcome back once after 3+ days away', () => {
    expect(shouldShowWelcomeBack(undefined, undefined, '2027-02-10')).toBe(false);
    expect(shouldShowWelcomeBack('2027-02-08', undefined, '2027-02-10')).toBe(false);
    expect(shouldShowWelcomeBack('2027-02-07', undefined, '2027-02-10')).toBe(true);
    expect(shouldShowWelcomeBack('2027-02-07', '2027-02-10', '2027-02-10')).toBe(false);
  });
});

describe('VideoTile', () => {
  it('never creates an iframe for an unreviewed clip', () => {
    const { container } = render(<VideoTile clip={clip(false)} title="x" />);
    expect(screen.getByText('Clip coming soon.')).toBeInTheDocument();
    expect(container.querySelector('iframe')).toBeNull();
  });

  it('loads youtube-nocookie only after a tap on a reviewed clip', () => {
    const { container } = render(<VideoTile clip={clip(true)} title="x" />);
    expect(container.querySelector('iframe')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Play x' }));
    expect(container.querySelector('iframe')?.getAttribute('src')).toMatch(
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?/,
    );
  });
});
