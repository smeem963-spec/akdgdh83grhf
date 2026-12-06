import { eq } from 'drizzle-orm';
import { createHash } from 'node:crypto';
import { db } from '../../db/index.mjs';
import { deliveryRules } from '../../db/schema.ts';
import catalog from '../../content/catalog.mjs';
import { currentDeliveryLocation } from './delivery-cities.mjs';

const productsById=new Map(catalog.map(product=>[product.id,product]));
const badgeRank=new Map(catalog.map(({id})=>[id,createHash('sha256').update(`tomorrow-delivery:${id}`).digest('hex')]));
const rankedIds=[...badgeRank.keys()].sort((left,right)=>badgeRank.get(left).localeCompare(badgeRank.get(right))||left-right);
const sharedRuleId=0;
const everyDay=[0,1,2,3,4,5,6];
const defaultRule={enabled:true,allProductsEligible:true,cutoffMinute:1440,orderDays:everyDay,deliveryDays:everyDay,closedDates:[],products:[]};
const riyadhClock=new Intl.DateTimeFormat('en-GB',{
 timeZone:'Asia/Riyadh',year:'numeric',month:'numeric',day:'numeric',
 hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'
});

export async function readSharedDeliveryRule(){
 const [rule]=await db.select().from(deliveryRules).where(eq(deliveryRules.cityId,sharedRuleId));
 return rule??defaultRule;
}

export async function saveSharedDeliveryRule(rule){
 await db.insert(deliveryRules).values({...rule,cityId:sharedRuleId}).onConflictDoUpdate({target:deliveryRules.cityId,set:rule});
}

export async function readDeliveryRule(location){
 const city=currentDeliveryLocation(location);
 if(!city)return null;
 try{
  const rule=await readSharedDeliveryRule();
  return {...rule,cityId:city.cityId};
 }catch{return null;}
}

export function deliveryEligibility(rule,now=new Date()){
 const limits=new Map();
 if(!rule?.enabled||![rule.orderDays,rule.deliveryDays,rule.closedDates,rule.products].every(Array.isArray))return {limits};
 const local=Object.fromEntries(riyadhClock.formatToParts(now).filter(part=>part.type!=='literal').map(part=>[part.type,Number(part.value)]));
 const today=new Date(Date.UTC(local.year,local.month-1,local.day));
 const tomorrow=new Date(Date.UTC(local.year,local.month-1,local.day+1));
 const minutes=local.hour*60+local.minute;
 if(minutes>=rule.cutoffMinute||!rule.orderDays.includes(today.getUTCDay())||!rule.deliveryDays.includes(tomorrow.getUTCDay()))return {limits};
 if([today,tomorrow].some(day=>rule.closedDates.includes(day.toISOString().slice(0,10))))return {limits};
 const overrides=new Map();
 for(const entry of rule.products){
  const {id,maxQuantity}=entry??{};
  if(!productsById.has(id)||!Number.isInteger(maxQuantity)||maxQuantity<0||maxQuantity>99)continue;
  overrides.set(id,Math.min(overrides.get(id)??maxQuantity,maxQuantity));
 }
 const sectionCounts=new Map();
 for(const id of rankedIds){
  const maxQuantity=overrides.get(id)??null;
  if(maxQuantity===0||(!rule.allProductsEligible&&maxQuantity===null))continue;
  const product=productsById.get(id);
  const sections=product.categories?.length?[...new Set(product.categories)]:[product.category||'other'];
  if(sections.some(section=>(sectionCounts.get(section)||0)>=7))continue;
  limits.set(id,maxQuantity);
  for(const section of sections)sectionCounts.set(section,(sectionCounts.get(section)||0)+1);
 }
 return {limits,cityId:rule.cityId,expiresAt:now.getTime()+(rule.cutoffMinute-minutes)*60000-local.second*1000-now.getUTCMilliseconds()};
}

export function confirmedCartDelivery({limits,cityId,expiresAt},productId,quantity){
 const maxQuantity=limits.get(productId);
 return maxQuantity===null||Number.isInteger(maxQuantity)&&quantity<=maxQuantity?{productId,cityId,expiresAt}:null;
}

export function deliveryBadgeState({limits,expiresAt}){
 return limits.size?{ids:[...limits.keys()],expiresAt}:null;
}

export function renderDeliveryBadgeState($,location,eligibility){
 if(location)$('html').attr('data-delivery-selected',location.cityId);
 const state=deliveryBadgeState(eligibility);
 if(state)$('html').attr('data-delivery-badges',JSON.stringify(state));
}
