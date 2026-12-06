export const orderStates=Object.freeze({
 pending:'awaiting_payment_connection',
 completed:'payment_confirmed',
 failed:'payment_failed',
});

export const orderStateValues=Object.values(orderStates);
export const orderTab=value=>typeof value==='string'&&Object.hasOwn(orderStates,value)?value:'all';
export const orderItems=order=>Array.isArray(order.items)?order.items:[];

export function ordersUrl({tab='all',fromProfile=false,language}={}){
 const params=new URLSearchParams();
 if(tab!=='all')params.set('tab',tab);
 if(fromProfile)params.set('back','/profile.php');
 if(language)params.set('lang',language);
 return `/orders.php${params.size?'?'+params:''}`;
}
