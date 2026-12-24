// The few Cloudflare types the sender uses. The full package clashes with the DOM types.
declare module 'cloudflare:workers' {
  export abstract class DurableObject<E> {
    constructor(ctx: { storage: import('./core.ts').Store }, env: E);
    protected ctx: { storage: import('./core.ts').Store };
    protected env: E;
    fetch(req: Request): Promise<Response>;
  }
}
interface Env {
  APP_URL: string;
  PHONES: {
    idFromName(name: string): unknown;
    get(id: unknown): { fetch(req: Request): Promise<Response>; tick(time: number): Promise<void> };
  };
}
