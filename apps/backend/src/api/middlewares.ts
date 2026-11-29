import {
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
  type MedusaNextFunction,
  type MedusaRequest,
  type MedusaResponse,
} from '@medusajs/framework/http'

import {
  AdminCreateVintage,
  AdminSetVariantVintage,
  AdminUpdateVintage,
  AdminUpsertCuvee,
} from './admin/products/[id]/cuvee/validators'
import { AdminUpdateVisitRequest } from './admin/visit-requests/validators'
import { StoreCreateVisitRequest } from './store/visit-requests/validators'

/**
 * Wine relations the storefront may request on the store product routes, e.g.
 * `fields=*cuvee,*cuvee.grapes,*cuvee.vintages,*variants.vintage`.
 *
 * Those routes validate `fields` against an allow-list before any application
 * middleware runs, so the wine relations are stripped. This middleware runs
 * right after and adds back only the wine relations that were asked for.
 */
const WINE_STORE_RELATIONS = [
  'cuvee',
  'cuvee.grapes',
  'cuvee.vintages',
  'variants.vintage',
]

function addRequestedWineFields(
  req: MedusaRequest,
  _res: MedusaResponse,
  next: MedusaNextFunction
) {
  const raw = typeof req.query.fields === 'string' ? req.query.fields : ''
  const requested = raw
    .split(',')
    .map((token) => token.trim().replace(/^[+*-]/, '').replace(/\.\*$/, ''))
  const extra = WINE_STORE_RELATIONS.filter((relation) =>
    requested.includes(relation)
  ).map((relation) => `${relation}.*`)
  if (extra.length && req.queryConfig) {
    req.queryConfig.fields = [
      ...new Set([...req.queryConfig.fields, ...extra]),
    ]
  }
  next()
}

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
  routes: [
    {
      method: ['POST'],
      matcher: '/store/search',
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    {
      method: ['GET'],
      matcher: '/store/products',
      middlewares: [addRequestedWineFields],
    },
    {
      method: ['GET'],
      matcher: '/store/products/:id',
      middlewares: [addRequestedWineFields],
    },
    // Wine data of a product (admin routes are authenticated by default).
    {
      method: ['POST'],
      matcher: '/admin/products/:id/cuvee',
      middlewares: [validateAndTransformBody(AdminUpsertCuvee)],
    },
    {
      method: ['POST'],
      matcher: '/admin/products/:id/cuvee/vintages',
      middlewares: [validateAndTransformBody(AdminCreateVintage)],
    },
    {
      method: ['POST'],
      matcher: '/admin/products/:id/cuvee/vintages/:vintage_id',
      middlewares: [validateAndTransformBody(AdminUpdateVintage)],
    },
    {
      method: ['POST'],
      matcher: '/admin/products/:id/variants/:variant_id/vintage',
      middlewares: [validateAndTransformBody(AdminSetVariantVintage)],
    },
    // Visit requests: sent from the storefront, handled in the admin.
    {
      method: ['POST'],
      matcher: '/store/visit-requests',
      middlewares: [validateAndTransformBody(StoreCreateVisitRequest)],
    },
    {
      method: ['POST'],
      matcher: '/admin/visit-requests/:id',
      middlewares: [validateAndTransformBody(AdminUpdateVisitRequest)],
    },
  ],
})
