const eye=(paths)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const eyeIcon=eye('<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>');
const hiddenEyeIcon=eye('<path d="m3 3 18 18M10.58 10.59a2 2 0 0 0 2.83 2.83M9.88 5.09a10.94 10.94 0 0 1 12.06 6.56 1 1 0 0 1 0 .7 11 11 0 0 1-2.13 3.24M6.61 6.61a11 11 0 0 0-4.55 5.04 1 1 0 0 0 0 .7A10.75 10.75 0 0 0 17.39 17.39"/>');

export function passwordEye(id,text){
 const show=text('إظهار كلمة المرور','Show password');
 const hide=text('إخفاء كلمة المرور','Hide password');
 return `<button class="auth-eye" type="button" aria-controls="${id}" aria-label="${show}" data-show="${show}" data-hide="${hide}"><span>${hiddenEyeIcon}</span><span hidden>${eyeIcon}</span></button>`;
}

export const signupRulesStyles='<link rel="stylesheet" href="/store-password-rules.css">';
export const signupRulesList=(id,text)=>`<ul class="auth-register-rules" id="${id}">
 <li>${text('يجب أن تكون كلمة المرور مكونة من 8 أحرف','Use at least 8 characters')}</li>
 <li>${text('يجب أن تحتوي على حرف واحد كبير على الأقل','Use at least one uppercase letter')}</li>
 <li>${text('يجب أن تحتوى على حرف واحد صغير على الأقل','Use at least one lowercase letter')}</li>
 <li>${text('يجب أن تحتوي على رقم واحد على الأقل','Use at least one number')}</li>
</ul>`;
