export const env = {
  nodeEnv: process.env.NODE_ENV,
  isProduction: process.env.NODE_ENV === 'production',

  clientUrl: process.env.CLIENT_URL,
  adminUrl: process.env.ADMIN_URL,
  prodClientUrl: process.env.PRODUCTION_CLIENT_URL,
  prodAdminUrl: process.env.PRODUCTION_ADMIN_URL,
  internalApiKey: process.env.INTERNAL_API_KEY,
  databaseUrl: process.env.DATABASR_URL,
  databaseUnpooledUrl: process.env.DATABASR_URL_UNPOOLED

}