export const methods=['PID','MPC','PID-FF','PD']
export const tones=['#a48bff','#34c8bd','#c49037','#53acff']
export const report=null
export function overview(){return '<p>المحاكاة المحلية ثلاثية المحاور. أدخل معاملات التحكم من المحاكاة، ثم اختر المتحكم من الرسم.</p>'+[
 ['PD','Kp e + Kd Δv'],['PID','Kp e + Kd Δv + Ki ∫ e dt'],['PID-FF','PID + m aᵣ + c vᵣ'],['MPC','min Σ(Qp e² + Qv Δv² + R u²)']
].map(([title,f])=>'<div class="box"><h3>'+title+'</h3><p dir="ltr">'+f+'</p></div>').join('')}
export function experiment(){return '<p>نماذج البحث غير المنشورة ونتائجها متاحة في نسخة المدير الخاصة.</p>'}