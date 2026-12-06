import names from '../../content/delivery-city-list.mjs';
import reference from '../../content/delivery-locations.mjs';
const normalize=s=>s.normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ی]/g,'ي').replace(/\s+/g,' ').trim();
// Geographic IDs restore cities saved before the owner-supplied list was adopted.
const qualified=new Map([
 ['الرس ( منطقة القصيم )',2421],['بريدة منطقة القصيم',11],['( عنيزة منطقة القصيم )',80],
 ['( أبو عريش منطقة جيزان )',3525],['( أحد المسارحة منطقة جيزان )',3652],
 ['الأسياح (منطقة القصيم)',1986],['البدائع (منطقة القصيم)',2481],['البكيرية (منطقة القصيم)',2630],
 ['العويقلية (منطقة الحدود الشمالية)',2215],['العيون (منطقة الشرقية)',2038],
 ['العيينة (منطقة الرياض)',830],['القصب (منطقة الرياض)',574],['القويعية (منطقة الرياض)',880],
 ['القيصومة (منطقة الشرقية)',55],['المجمعة (منطقة الرياض)',24],['المذنب (منطقة القصيم)',2448],
 ['الهفوف (منطقة الشرقية)',12],['السليل (منطقة الرياض)',1361],['تربه (منطقة مكة المكرمة)',2156],
 ['صامطه (منطقة جيزان)',3542],['صبيا (منطقة جيزان)',3479],['رياض الخبرا (منطقة القصيم)',2467],
 ['محايل عسير',1801],['مدينة الملك عبد الله الإقتصادية',3666],['رنيه',2800],['بلحمر',3689],['بلسمر',3275],['سبت العلايا',1627],['جيزان',17]
]);
const referenceById=new Map(reference.map(c=>[c.id,c]));
const referenceByName=new Map();
for(const city of reference){
 const key=normalize(city.name);
 const list=referenceByName.get(key)||[];
 list.push(city);referenceByName.set(key,list);
}
export const deliveryCities=names.map((name,index)=>{
 let source=referenceById.get(qualified.get(name));
 if(!source&&!/[()\-]|منطقة|المنطقة/.test(name)){
  const candidates=referenceByName.get(normalize(name))||[];
  if(candidates.length===1)source=candidates[0];
 }
 // Riyadh was prepended later; retain every existing city ID for saved selections.
 return {id:index===0?99999:100000+index-1,name,referenceId:source?.id||null};
});
export function currentDeliveryLocation(location){
 if(!Number.isInteger(location?.cityId))return null;
 const city=deliveryCities.find(c=>c.id===location.cityId)
  ||deliveryCities.find(c=>c.referenceId===location.cityId&&c.name===location.city)
  ||deliveryCities.find(c=>c.referenceId===location.cityId);
 if(!city)return null;
 return {cityId:city.id,city:city.name};
}
