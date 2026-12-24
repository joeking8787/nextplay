// Every route in SPEC §6. Each is a placeholder until its milestone builds the screen.
export interface RouteStub {
  path: string;
  screen: string;
}

export const routeStubs: readonly RouteStub[] = [
  { path: '/install', screen: 'Install' },
  { path: '/welcome', screen: 'Welcome' },
  { path: '/setup/parent', screen: 'Parent setup' },
  { path: '/setup/athlete', screen: 'Athlete setup' },
  { path: '/', screen: 'Today' },
  { path: '/day/:n', screen: 'Day page' },
  { path: '/day/:n/stones', screen: 'Stone moment' },
  { path: '/day/:n/reset', screen: 'Reset rep' },
  { path: '/day/:n/done', screen: 'Done' },
  { path: '/rest/:date', screen: 'Rest day' },
  { path: '/lockin/:kind', screen: 'Lock in' },
  { path: '/reflect/:kind', screen: 'Reflect' },
  { path: '/sos', screen: 'SOS reset' },
  { path: '/rough', screen: 'Rough day' },
  { path: '/huddle', screen: 'Huddle' },
  { path: '/days', screen: 'Days' },
  { path: '/videos', screen: 'Videos' },
  { path: '/stones', screen: 'Stones' },
  { path: '/stones/drill', screen: 'Reset drill' },
  { path: '/stones/play/:id', screen: 'Play card' },
  { path: '/stones/stone/:id', screen: 'Stone detail' },
  { path: '/journal', screen: 'Journal' },
  { path: '/journal/stones', screen: 'My Stones' },
  { path: '/settings', screen: 'Settings' },
  { path: '/reminders', screen: 'Reminders' },
  { path: '/settings/car-ride', screen: 'Car-ride card' },
];
