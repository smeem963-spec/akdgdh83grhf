import { signupPasswordPattern } from '../signup-password.mjs';

export default async function validateSignupPassword(request: Request) {
 const payload = await request.clone().json().catch(() => null);
 const password = payload?.password;
 const passwordPattern = new RegExp(signupPasswordPattern, 'u');
 if (typeof password !== 'string' || !passwordPattern.test(password) ||
     Object.keys(payload).some(key => key !== 'password' && key.toLowerCase() === 'password')) {
  return Response.json({ msg: 'Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number.' }, {
   status: 422,
   headers: { 'Cache-Control': 'no-store' },
  });
 }
}

export const config = {
 method: 'POST',
 path: ['/.netlify/identity/signup', '/.netlify/identity/signup/'],
};
