import type { AuthConfig } from 'convex/server';

// Configure only on a separate Convex development deployment first.
// No provider configured means requests remain unauthenticated.
const domain=process.env.BUDGETIT_AUTH_ISSUER;
const applicationID=process.env.BUDGETIT_AUTH_AUDIENCE;
if(Boolean(domain)!==Boolean(applicationID))throw new Error('Both BUDGETIT_AUTH_ISSUER and BUDGETIT_AUTH_AUDIENCE are required');
export default {providers:domain&&applicationID?[{domain,applicationID}]:[]} satisfies AuthConfig;
