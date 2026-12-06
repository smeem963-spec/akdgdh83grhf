import { orderStates } from './order-state.mjs';

const fixtures=[
 {id:'demo-001',status:orderStates.completed,productId:307,payMode:'full'},
 {id:'demo-002',status:orderStates.failed,productId:303,payMode:'installments'},
];

const demoAccountId=process.env.STORE_DEMO_ORDERS_ACCOUNT_ID?.trim().toLowerCase();
export const canViewDemoOrders=account=>Boolean(demoAccountId&&account?.id===demoAccountId);
export const isDemoOrderId=id=>fixtures.some(fixture=>fixture.id===id);

export function demoOrders({productById,states,id,language}){
 return fixtures.filter(fixture=>states.includes(fixture.status)&&(!id||fixture.id===id)&&productById.has(fixture.productId)).map(({id,status,productId,payMode})=>{
  const product=productById.get(productId);
  const installments=payMode==='installments';
  return {
   id,status,payMode,demo:true,
   items:[{id:product.id,name:product.name,price:product.price,quantity:1,variant:'نسخة دولية'}],
   total:Math.round(product.price*100),downPayment:installments?100000:0,months:installments?24:0,
   address:language==='en'?'Sample address, Al Yasmin, Riyadh':'عنوان تجريبي، حي الياسمين، الرياض',
  };
 });
}
