// Cloudflare Worker entry (wrangler.jsonc). All the logic is in core.ts.
import { DurableObject } from 'cloudflare:workers';

import { Sender } from './core.ts';

export class Phones extends DurableObject<Env> {
  private sender = new Sender(this.ctx.storage, this.env.APP_URL);
  override fetch(req: Request): Promise<Response> {
    return this.sender.handle(req);
  }
  tick(time: number): Promise<void> {
    return this.sender.tick(time);
  }
}

const phones = (env: Env) => env.PHONES.get(env.PHONES.idFromName('phones'));

export default {
  fetch: (req: Request, env: Env): Promise<Response> => phones(env).fetch(req),
  scheduled: (event: { scheduledTime: number }, env: Env): Promise<void> =>
    phones(env).tick(event.scheduledTime),
};
