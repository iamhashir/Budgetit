import type { AuthConfig } from 'convex/server';

// Require deliberate configuration before pushing this auth config anywhere.
// An empty providers array could replace the existing deployment's providers.
const domain=process.env.BUDGETIT_AUTH_ISSUER;
const applicationID=process.env.BUDGETIT_AUTH_AUDIENCE;
if(!domain||!applicationID||domain.trim()!==domain||applicationID.trim()!==applicationID)throw new Error('Configure BUDGETIT_AUTH_ISSUER and BUDGETIT_AUTH_AUDIENCE on the intended Convex deployment before deploying');
const issuer=new URL(domain);
if(issuer.protocol!=='https:'||issuer.username||issuer.password||issuer.search||issuer.hash)throw new Error('BUDGETIT_AUTH_ISSUER must be an HTTPS issuer URL');
export default {providers:[{domain,applicationID}]} satisfies AuthConfig;
