import { z } from 'zod'
import { HttpError } from './utils.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
const PHONE_RE = /^[+()\-.\d\s]{6,40}$/
const WEBSITE_RE = /^https?:\/\/[^\s]+\.[^\s]+$/i

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .max(160, 'Email is too long')
  .regex(EMAIL_RE, 'Enter a valid email address')
  .transform((value) => value.toLowerCase())

const optionalText = (max: number) => z.string().trim().max(max).optional().default('')

const optionalPhone = z
  .string()
  .trim()
  .max(40)
  .refine((value) => value === '' || PHONE_RE.test(value), 'Enter a valid phone number')
  .optional()
  .default('')

const optionalWebsite = z
  .string()
  .trim()
  .max(240)
  .refine((value) => value === '' || WEBSITE_RE.test(value), 'Enter a full URL starting with http:// or https://')
  .optional()
  .default('')

const requiredText = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(min, min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} must be under ${max} characters`)

export const addressSchema = z.object({
  addressLine1: requiredText('Address', 3, 160),
  addressLine2: optionalText(160),
  city: requiredText('City', 2, 80),
  region: optionalText(80),
  postalCode: requiredText('Postal code', 2, 24),
  country: requiredText('Country', 2, 60),
})

const acceptTerms = z.boolean().refine((value) => value === true, {
  message: 'Please accept the terms to continue',
})

export const orderSchema = z
  .object({
    customer: z.object({
      customerType: z.enum(['practice', 'private']).optional().default('practice'),
      firstName: requiredText('First name', 1, 80),
      lastName: requiredText('Last name', 1, 80),
      email: emailSchema,
      phone: optionalPhone,
      company: optionalText(120),
      vatNumber: optionalText(40),
    }),
    shipping: addressSchema,
    project: z
      .object({
        name: optionalText(120),
        stage: optionalText(80),
        notes: optionalText(2000),
      })
      .optional()
      .default({ name: '', stage: '', notes: '' }),
    deliveryMethod: z.enum(['standard', 'priority', 'collect']),
    paymentMethod: z.enum(['invoice', 'trade_credit']),
    items: z
      .array(
        z.object({
          productId: requiredText('Product', 1, 60),
          finishId: requiredText('Finish', 1, 80),
          quantity: z
            .number({ error: 'Quantity is required' })
            .int('Quantity must be a whole number')
            .min(1, 'Quantity must be at least 1')
            .max(99999, 'Quantity is too large'),
        }),
      )
      .min(1, 'Your order is empty')
      .max(50, 'Orders are limited to 50 lines — contact the trade desk for larger packages'),
    acceptTerms,
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === 'trade_credit' && data.customer.company.trim() === '') {
      ctx.addIssue({
        code: 'custom',
        path: ['customer', 'company'],
        message: 'A practice or company name is required for trade credit',
      })
    }
  })

export const sampleRequestSchema = z.object({
  contact: z.object({
    firstName: requiredText('First name', 1, 80),
    lastName: requiredText('Last name', 1, 80),
    email: emailSchema,
    phone: optionalPhone,
    company: optionalText(120),
  }),
  shipping: addressSchema,
  projectNotes: optionalText(1500),
  items: z
    .array(
      z.object({
        productId: requiredText('Product', 1, 60),
        finishId: requiredText('Finish', 1, 80),
      }),
    )
    .min(1, 'Choose at least one sample')
    .max(6, 'Sample boxes are limited to six finishes')
    .refine(
      (items) => new Set(items.map((item) => `${item.productId}:${item.finishId}`)).size === items.length,
      'Each finish can only be added once',
    ),
  acceptTerms: z.boolean().optional().default(true),
})

export const tradeApplicationSchema = z.object({
  firstName: requiredText('First name', 1, 80),
  lastName: requiredText('Last name', 1, 80),
  email: emailSchema,
  phone: optionalPhone,
  practiceName: requiredText('Practice name', 2, 140),
  website: optionalWebsite,
  country: requiredText('Country', 2, 60),
  role: requiredText('Role', 2, 80),
  annualSpend: requiredText('Annual material spend', 1, 40),
  projectTypes: optionalText(1000),
  message: optionalText(2000),
  acceptTerms,
})

export const contactSchema = z.object({
  name: requiredText('Name', 1, 100),
  email: emailSchema,
  company: optionalText(120),
  topic: optionalText(80),
  message: requiredText('Message', 10, 4000),
})

export const newsletterSchema = z.object({
  email: emailSchema,
})

export function validate<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  const result = schema.safeParse(data)
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }))
    throw new HttpError(400, details[0]?.message ?? 'Please check the highlighted fields.', 'validation_error', details)
  }
  return result.data
}
