// Explicit supported MathML subset. Unknown constructs fail rather than silently dropping semantics.
export function nativeMath(node,d){
 const name=node.localName, kids=Array.from(node.children), recurse=n=>nativeMath(n,d), flat=ns=>ns.flatMap(recurse), run=t=>new d.MathRun(t);
 switch(name){
 case 'math':case 'mrow':case 'mstyle':case 'mpadded': return flat(kids);
 case 'semantics':return kids.length?recurse(kids[0]):[];
 case 'mi':case 'mn':case 'mo':case 'mtext':return [run(node.textContent)];
 case 'mspace':return [run(' ')];
 case 'mfrac':return [new d.MathFraction({numerator:recurse(kids[0]),denominator:recurse(kids[1])})];
 case 'msqrt':return [new d.MathRadical({children:flat(kids)})];
 case 'mroot':return [new d.MathRadical({children:recurse(kids[0]),degree:recurse(kids[1])})];
 case 'msub':return [new d.MathSubScript({children:recurse(kids[0]),subScript:recurse(kids[1])})];
 case 'msup':return [new d.MathSuperScript({children:recurse(kids[0]),superScript:recurse(kids[1])})];
 case 'msubsup':return [new d.MathSubSuperScript({children:recurse(kids[0]),subScript:recurse(kids[1]),superScript:recurse(kids[2])})];
 case 'mover':case 'munder':case 'munderover':throw Error('Accent or limit layout requires visual fallback');
 default:throw Error('Unsupported native equation element: '+name);
 }
}
export function mathFromTex(tex,k,d){const html=k.renderToString(tex,{displayMode:true,throwOnError:true,trust:false,output:'mathml'});const doc=new DOMParser().parseFromString(html,'text/html');const math=doc.querySelector('math');if(!math)throw Error('MathML absent');return new d.Math({children:nativeMath(math,d)})}
