export const signupPasswordMinLength = 8;
export const signupPasswordMaxBytes = 72;
export const signupPasswordPattern = String.raw`^(?=[\s\S]*\p{Lu})(?=[\s\S]*\p{Ll})(?=[\s\S]*\p{Nd})[\s\S]{${signupPasswordMinLength},}$`;
const signupPasswordRule = new RegExp(signupPasswordPattern,'u');
export const signupPasswordValid = value => typeof value==='string' && signupPasswordRule.test(value) && Buffer.byteLength(value)<=signupPasswordMaxBytes;
