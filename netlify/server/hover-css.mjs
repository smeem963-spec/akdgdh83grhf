import postcss, { list } from 'postcss';

const finePointer='(hover: hover) and (pointer: fine)';
const hoverAlternative=/:(?:is|where)\([^()]*:hover[^()]*\)/;

export function gateHoverCss(css){
 if(!css.includes(':hover'))return css;
 const root=postcss.parse(css);
 const rules=[];
 root.walkRules(/:hover/,rule=>rules.push(rule));
 for(const rule of rules){
  const selectors=list.comma(rule.selector);
  const hover=selectors.filter(selector=>selector.includes(':hover'));
  const rest=selectors.filter(selector=>!selector.includes(':hover'));
  for(const selector of hover){
   if(hoverAlternative.test(selector)){
    rest.push(selector.replace(/:hover\b/g,':not(*):hover'));
   }
  }
  const media=postcss.atRule({name:'media',params:finePointer});
  media.append(rule.clone({selector:hover.join(', ')}));
  rule.before(media);
  if(rest.length)rule.selector=rest.join(', ');else rule.remove();
 }
 return root.toString();
}
