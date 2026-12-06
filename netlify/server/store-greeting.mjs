const copy=(ar,en)=>`<span data-copy-ar="${ar}" data-copy-en="${en}">${ar}</span>`;

export const guestGreeting=copy('مرحباً بك في برق','Welcome to Barq');

export function accountGreeting(account,esc,header=false){
 const name=account.firstName;
 const greeting=header?copy('مرحباً بعودتك','Welcome back'):copy('مرحباً','Hello');
 return `<span data-sd-unnamed${name?' hidden':''}>${greeting}</span><span data-sd-named${name?'':' hidden'}>${greeting} <bdi data-no-translate data-sd-first-name>${esc(name)}</bdi></span>`;
}
