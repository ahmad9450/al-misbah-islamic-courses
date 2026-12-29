import {betterAuth, type BetterAuthOptions, type BetterAuthPlugin} from 'better-auth';
import {createAuthEndpoint, APIError} from 'better-auth/api';
import {setSessionCookie} from 'better-auth/cookies';
import {mongodbAdapter} from '@better-auth/mongo-adapter';
import type {Db,MongoClient} from 'mongodb';

// Only the server can call this endpoint. The public Worker exposes no /api/auth routes.
// The existing owner password is verified against a Cloudflare Secret before invocation.
// Better Auth owns session creation, signing, expiry, lookup and revocation.
export function ownerAuthPlugin(owner:string){
 return {
  id:'almisbah-owner',
  endpoints:{
   ownerSignIn:createAuthEndpoint.serverOnly({method:'POST'},async ctx=>{
    let user=(await ctx.context.internalAdapter.findUserByEmail(owner))?.user;
    if(!user){
     try{user=await ctx.context.internalAdapter.createUser({name:'Al Misbah Admin',email:owner,emailVerified:false},{method:'admin'})}
     catch(e){user=(await ctx.context.internalAdapter.findUserByEmail(owner))?.user;if(!user)throw e}
    }
    if(!user||user.email!==owner)throw new APIError('UNAUTHORIZED');
    const session=await ctx.context.internalAdapter.createSession(user.id,false);
    if(!session)throw new APIError('INTERNAL_SERVER_ERROR');
    await setSessionCookie(ctx,{session,user});
    return ctx.json({ok:true});
   })
  }
 } satisfies BetterAuthPlugin;
}

export function authOptions(owner:string,secret:string,baseURL:string){
 return {
  appName:'Al Misbah Admin',
  baseURL,
  secret,
  trustedOrigins:[baseURL],
  emailAndPassword:{enabled:false,disableSignUp:true},
  session:{modelName:'auth_session',expiresIn:8*3600,disableSessionRefresh:true,cookieCache:{enabled:false}},
  user:{modelName:'auth_user'},
  account:{modelName:'auth_account'},
  verification:{modelName:'auth_verification'},
  rateLimit:{enabled:false},
  advanced:{
   cookiePrefix:'almisbah',
   useSecureCookies:baseURL.startsWith('https:'),
   defaultCookieAttributes:{sameSite:'strict',httpOnly:true},
   ipAddress:{ipAddressHeaders:['cf-connecting-ip'],disableIpTracking:true},
  },
  logger:{disabled:true},telemetry:{enabled:false},
  plugins:[ownerAuthPlugin(owner)]
 } satisfies BetterAuthOptions;
}

export function createOwnerAuth(db:Db,client:MongoClient,owner:string,secret:string,baseURL:string){
 return betterAuth({
  ...authOptions(owner,secret,baseURL),
  database:mongodbAdapter(db,{client,transaction:false}),
 });
}

export async function ensureAuthIndexes(db:Db){
 await Promise.all([
  db.collection('auth_user').createIndex({email:1},{unique:true}),
  db.collection('auth_session').createIndex({token:1},{unique:true}),
  db.collection('auth_session').createIndex({expiresAt:1},{expireAfterSeconds:0}),
 ]);
}
