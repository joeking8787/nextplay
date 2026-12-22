import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { VideoTile } from '../../src/components/VideoTile';
import { moments } from '../../src/content/load';
import type { Clip } from '../../src/content/schema';
import { defaultSettings } from '../../src/lib/settings';
import {
  chosenLineFor,
  dayKeyFor,
  lastOpenableDay,
  shouldShowWelcomeBack,
} from '../../src/lib/phase1';

const s = { ...defaultSettings(), phase1Start: '2027-02-01' };
const clip = (reviewed: boolean): Clip => ({
  youtubeId: 'abcdefghijk',
  sourceTitle: 't',
  speaker: 's',
  format: 'wide',
  startSeconds: 0,
  endSeconds: null,
  reviewed,
});

describe('phase 1 helpers', () => {
  it('formats day keys', () => expect(dayKeyFor(5)).toBe('p1-05'));

  it('opens Day 1 as a preview before the start, then up to today, then all', () => {
    expect(lastOpenableDay(s, '2027-01-20')).toBe(1);
    expect(lastOpenableDay(s, '2027-02-05')).toBe(5);
    expect(lastOpenableDay(s, '2027-04-01')).toBe(28);
  });

  it('rotates the Chosen line by date, also before the start', () => {
    expect(moments.chosenLines).toContain(chosenLineFor(s, '2027-01-15'));
    expect(chosenLineFor(s, '2027-02-01')).toBe(moments.chosenLines[0]);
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
    expect(container.querySelector('img')).toBeNull();
  });

  it('shows the thumbnail first, and the court graphic if it fails to load', () => {
    const { container } = render(<VideoTile clip={clip(true)} title="x" />);
    const img = container.querySelector('img');
    expect(img?.getAttribute('src')).toBe('https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg');
    if (img) fireEvent.error(img);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('button', { name: 'Play x' })).toBeInTheDocument();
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
