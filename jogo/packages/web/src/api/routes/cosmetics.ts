import { z } from 'zod';
import { authed } from '../middleware/auth';
import { inventory } from '../cosmetics/service';
import { pixCheckout, pixStatus } from '../cosmetics/mercadopago';
export const cosmetics = {
  inventory:authed.handler(({context})=>inventory(context.user)),
  checkout:authed.input(z.object({id:z.string().min(1).max(40)})).handler(({context,input})=>pixCheckout(context.user,input.id)),
  payment:authed.input(z.object({id:z.string().uuid()})).handler(({context,input})=>pixStatus(context.user,input.id)),
};
