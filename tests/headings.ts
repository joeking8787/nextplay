// The h1 of each built screen (placeholders show their screen name).
import phase1 from '../content/phase1.json' with { type: 'json' };
import phase2 from '../content/phase2.json' with { type: 'json' };

const built: Record<string, string> = {
  '/day/:n': phase1.days[0]?.title ?? '',
  '/day/:n/reset': 'Ball · Blow · Next',
  '/day/:n/done': 'STONE GATHERED',
  '/days': 'Days',
  '/journal': 'Journal',
  '/sos': 'Reset',
  '/reset': 'Reset',
  '/rough': 'Rough day',
  '/stones': 'My stones',
  '/stones/drill': 'Reset drill',
  '/stones/play/:id': 'GOLIATH play 01',
  '/lockin/:kind': 'LOCK IN',
  '/reflect/:kind': 'WHAT I CONTROLLED',
  '/rest/:date': phase2.restDays[0]?.title ?? '',
  '/huddle': 'One question for the family',
};

export function headingFor(path: string, stub: string): string {
  return built[path] ?? stub;
}
