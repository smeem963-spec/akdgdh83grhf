import { and,eq,sql } from 'drizzle-orm';
import { db } from '../../db/index.mjs';
import { carts,orders } from '../../db/schema.ts';
import { canViewDemoOrders,demoOrders,isDemoOrderId } from './order-demo.mjs';
import { orderItems,orderStates,orderStateValues } from './order-state.mjs';

export function registerOrderActions(app,{productById,sessionId,getCart,cartResponse,addedCartItems,readFinalInvoice=async()=>null}){
 const ownedOrder=(req)=>and(eq(orders.id,req.params.id),eq(orders.sessionId,req.storeSession));

 app.get('/api/orders/:id/invoice',async(req,res)=>{
  if(!sessionId(req.params.id))return res.sendStatus(404);
  const [order]=await db.select({id:orders.id}).from(orders).where(and(ownedOrder(req),eq(orders.status,orderStates.completed)));
  if(!order)return res.sendStatus(404);
  const pdf=await readFinalInvoice(order.id);
  if(!pdf)return res.sendStatus(404);
  return res.attachment(`invoice-${order.id}.pdf`).type('application/pdf').send(Buffer.from(pdf));
 });

 app.post('/api/orders/:id/reorder',async(req,res)=>{
  const id=req.params.id;
  const demo=isDemoOrderId(id);
  if(demo?!canViewDemoOrders(req.accountUser):!sessionId(id))return res.sendStatus(404);
  const result=await db.transaction(async tx=>{
   const [order]=demo?demoOrders({productById,states:orderStateValues,id,language:req.storeLanguage})
    :await tx.select({items:orders.items}).from(orders).where(ownedOrder(req));
   if(!order)return demo?{cart:null}:null;
   const added=[];
   let partial=false;
   const items=orderItems(order).slice().sort((left,right)=>Number(left.id)-Number(right.id));
   for(const item of items){
    const productId=Number(item.id),product=productById.get(productId),quantity=Number(item.quantity);
    const variant=item.variant??'';
    if(!product||!Number.isInteger(quantity)||quantity<1||quantity>99||(product.variants.length?!product.variants.includes(variant):variant!=='')){
     partial=true;
     continue;
    }
    const [saved]=await tx.insert(carts).values({sessionId:req.storeSession,productId,quantity,variant}).onConflictDoUpdate({
     target:[carts.sessionId,carts.productId],
     set:{quantity:sql`${carts.quantity} + ${quantity}`,variant},
     setWhere:sql`${carts.quantity} + ${quantity} <= 99 AND (${carts.variant} = '' OR ${carts.variant} = ${variant})`,
    }).returning({quantity:carts.quantity});
    if(saved)added.push({product,quantity,totalQuantity:saved.quantity});
    else partial=true;
   }
   return {added,partial,cart:added.length?await getCart(req,tx):null};
  });
  if(!result)return res.sendStatus(404);
  if(!result.cart)return res.status(409).json({reason:'no_items_added'});
  const items=await addedCartItems(req,result.added);
  return res.json({...cartResponse(result.cart),added:items.length,partial:result.partial,added_item:items[0],added_items:items});
 });
}
