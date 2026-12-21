// The h1 of each built screen (placeholders show their screen name).
import phase1 from '../content/phase1.json' with { type: 'json' };

const built: Record<string, string> = {
  '/day/:n': phase1.days[0]?.title ?? '',
  '/day/:n/reset': 'Ball · Blow · Next',
  '/day/:n/done': 'STONE GATHERED',
  '/days': 'Days',
  '/journal': 'Journal',
};

export function headingFor(path: string, stub: string): string {
  return built[path] ?? stub;
}
