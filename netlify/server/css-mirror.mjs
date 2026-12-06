// Cache only immutable presentation CSS; never customer data.
const mirroredStyles=new Map();
let mirroredStyleBytes=0;
export function mirrorCss(css){
 if(mirroredStyles.has(css))return mirroredStyles.get(css);
 const swap=s=>s.replace(/\b(left|right|rtl|ltr)\b/g,w=>({left:'right',right:'left',rtl:'ltr',ltr:'rtl'}[w]));
 const result=css.replace(/([^{}]*)\{([^{}]*)\}/g,(_,selector,body)=>{
  const declarations=body.replace(/(^|;)\s*([\w-]+)\s*:\s*([^;]*)/g,(all,separator,property,value)=>{
   const tokens=value.trim().split(/\s+/);
   if(/^(margin|padding|border-width|border-color|border-style)$/.test(property)&&tokens.length===4)value=[tokens[0],tokens[3],tokens[2],tokens[1]].join(' ');
   if(property==='border-radius'){if(tokens.length===4)value=[tokens[1],tokens[0],tokens[3],tokens[2]].join(' ');else if(tokens.length===2)value=[tokens[1],tokens[0]].join(' ');else if(tokens.length===3)value=[tokens[1],tokens[0],tokens[1],tokens[2]].join(' ');}
   value=value.replace(/url\([^)]*\)|"[^"\n]*"|'[^'\n]*'|\b(left|right|rtl|ltr)\b/g,(part,word)=>word?(property==='direction'&&word==='ltr'?'ltr':swap(word)):part);
   value=value.replace(/translateX\(\s*(-?)([\d.]+)(%|px|rem|em)\s*\)/g,(_m,sign,n,unit)=>'translateX('+(sign?'':'-')+n+unit+')');
   value=value.replace(/(translate(?:3d)?\(\s*)(-?)([\d.]+)(%|px|rem|em)(\s*,)/g,(_m,start,sign,n,unit,end)=>start+(sign?'':'-')+n+unit+end);
   return separator+swap(property)+':'+value;
  });
  return selector.replace(/(\[dir\s*=\s*["']?)(rtl|ltr)(["']?\])/g,(_m,start,dir,end)=>start+swap(dir)+end)+'{'+declarations+'}';
 });
 if(css.length+result.length<2000000){
  while(mirroredStyles.size&&(mirroredStyles.size>=128||mirroredStyleBytes+css.length+result.length>2000000)){const first=mirroredStyles.keys().next().value;mirroredStyleBytes-=first.length+mirroredStyles.get(first).length;mirroredStyles.delete(first);}
  mirroredStyles.set(css,result);mirroredStyleBytes+=css.length+result.length;
 }
 return result;
}
