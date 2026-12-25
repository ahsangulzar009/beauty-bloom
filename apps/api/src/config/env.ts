export const env = {
  nodeEnv: process.env.NODE_ENV,
  isProduction: process.env.NODE_ENV === 'production',

  clientUrl: process.env.CLIENT_URL,
  adminUrl: process.env.ADMIN_URL,
  internalApiKey: process.env.INTERNAL_API_KEY
}