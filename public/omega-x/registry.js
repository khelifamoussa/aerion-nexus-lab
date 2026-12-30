// Public journal links and example articles. Re-check before submission.
export const profiles=[
  {
    "id": "NATURE",
    "title": "Nature",
    "format": "Article",
    "focus": "نتيجة أصلية ذات أهمية علمية استثنائية تصل إلى باحثين خارج التخصص وتبيّن أثر المبدأ المكتشف.",
    "author_guide": "https://www.nature.com/nature/for-authors/editorial-criteria-and-processes",
    "format_guide": "https://www.nature.com/nature/for-authors/initial-submission",
    "review": "check",
    "guidance": [
      "جهّز تقديمًا أوليًا واضحًا. يفضّل جمع النص والأشكال في ملف PDF أو Word واحد وشروح الأشكال معها. رقّم سطور PDF والتزم بصيغة PDF عند استخدام LaTeX في هذه المرحلة.",
      "وضّح في المقدمة السؤال العلمي العام. بيّن في رسالة التغطية الاختيارية لماذا تتجاوز أهمية الاستنتاج تطبيقًا هندسيًا بعينه. راجع إرشادات التنسيق قبل النسخة النهائية."
    ],
    "design": "اجعل الشكل الأول يوضح الظاهرة والقضية العامة، ثم اختبر تفسيرًا بديلًا، ثم قدّم تنبؤًا في بيئة مستقلة، واذكر الحالة التي يزول فيها الأثر.",
    "examples": [
      {
        "title": "Efficient robot navigation inspired by honeybee learning flights",
        "doi": "10.1038/s41586-026-10461-3",
        "year": 2026,
        "doi_url": "https://doi.org/10.1038/s41586-026-10461-3",
        "source_url": "https://www.nature.com/articles/s41586-026-10461-3",
        "read_for_ar": "افحص كيف انتقلت الفرضية من ملاحظة بيولوجية إلى طريقة ملاحة روبوتية قابلة للقياس."
      },
      {
        "title": "Champion-level drone racing using deep reinforcement learning",
        "doi": "10.1038/s41586-023-06419-4",
        "year": 2023,
        "doi_url": "https://doi.org/10.1038/s41586-023-06419-4",
        "source_url": "https://www.nature.com/articles/s41586-023-06419-4",
        "read_for_ar": "تتبع كيف عرّف الباحثون معيار أداء خارجيًا وحددوا ظروف المقارنة والفارق بين نتائج المحاكي والواقع."
      }
    ]
  },
  {
    "id": "SCIENCE",
    "title": "Science",
    "format": "Research Article",
    "focus": "فكرة أو بيانات أو استنتاج ذو أثر واسع يغيّر فهم ظاهرة علمية، مع دليل يسمح لمجتمع أوسع بفحص النتيجة.",
    "author_guide": "https://spj.science.org/content/page/science-information-authors",
    "format_guide": "https://spj.science.org/content/page/preparing-manuscripts-using-latex",
    "review": "check",
    "guidance": [
      "استهدف في المسار القياسي متنًا في حدود 3000 كلمة و3 إلى 5 أشكال أو جداول مع شروح موجزة. تحقّق من تعليمات المسار الرقمي الممتد على حدة.",
      "نظّم المتن بعناوين قصيرة. أدرج تفاصيل المنهج القابلة للإعادة والبيانات الداعمة وفق تعليمات نوع التقديم، واستشهد بمستودع البيانات عند استخدامه."
    ],
    "design": "ابدأ بالتفسير العلمي وسبب أهميته، واعرض الدليل الذي يستبعد التفسير المنافس الأقوى. راعِ اختلاف الطائرات ذات الأجنحة الرفرافة عن الرباعية عند الاستفادة من نماذج العرض.",
    "examples": [
      {
        "title": "Leaping out of the water: Aerial-aquatic locomotion with flapping wings",
        "doi": "10.1126/science.aeb6744",
        "year": 2026,
        "doi_url": "https://doi.org/10.1126/science.aeb6744",
        "source_url": "https://spj.science.org/doi/10.1126/science.aeb6744",
        "read_for_ar": "راجع كيف استخدم الباحثون منصة روبوتية لاختبار تفسير عام للحركة بين وسطين مختلفين. هذا مثال تحريري في الطيران بأجنحة رفرافة.",
        "research_links": [
          "https://doi.org/10.5281/zenodo.19378356"
        ]
      },
      {
        "title": "Controlled flight of a biologically inspired, insect-scale robot",
        "doi": "10.1126/science.1231806",
        "year": 2013,
        "doi_url": "https://doi.org/10.1126/science.1231806",
        "source_url": "https://pubmed.ncbi.nlm.nih.gov/23641114/",
        "read_for_ar": "اقرأ كيف ارتبطت حدود التصغير بعرض تجربة قابلة للقياس. استخدمه لتعلّم بناء الحجة، وحدث المصادر التقنية قبل تقرير الجِدّة."
      }
    ]
  },
  {
    "id": "T-RO",
    "title": "IEEE Transactions on Robotics",
    "format": "Regular Paper",
    "focus": "مساهمة في الروبوتات تربط التحليل الرياضي بالتجارب وتدرس حدود التعميم.",
    "author_guide": "https://www.ieee-ras.org/publications/t-ro/t-ro-information-for-authors/",
    "format_guide": "https://journals.ieeeauthorcenter.ieee.org/create-your-ieee-journal-article/authoring-tools-and-templates/tools-for-ieee-authors/ieee-article-templates/",
    "review": "anonymous",
    "guidance": [
      "جهّز ملف التحكيم الأولي بعمودين دون أسماء المؤلفين أو صفحة غلاف. راجع إخفاء الهوية في المواد المرفقة.",
      "للمقال العادي استخدم فئة IEEEtran بخيار journal وحجم 10 نقاط في LaTeX. افحص حدود الصفحات الخاصة بنوع المقال قبل التصدير."
    ],
    "design": "اعرض بنية الحل، ثم الشروط النظرية، ثم المقارنة مع أقرب نموذج، وأدرج تجربة تبيّن حدود التعميم على ظروف مختلفة.",
    "examples": [
      {
        "title": "Robust Optimal Agile Flight of Quadrotors: An Internal Model-Based Nonlinear Model Predictive Optimization Approach",
        "doi": "10.1109/TRO.2026.3721737",
        "year": 2026,
        "doi_url": "https://doi.org/10.1109/TRO.2026.3721737",
        "source_url": "https://ieeexplore.ieee.org/abstract/document/11644314",
        "read_for_ar": "افحص طريقة ربط رفض الاضطرابات بتجارب الحمولة والرياح المختلفة، وكيف يحدّد الباحثون نطاق صلاحية النموذج."
      },
      {
        "title": "Actor–Critic Model Predictive Control: Differentiable Optimization Meets Reinforcement Learning for Agile Flight",
        "doi": "10.1109/TRO.2025.3644945",
        "year": 2025,
        "doi_url": "https://doi.org/10.1109/TRO.2025.3644945",
        "source_url": "https://ieeexplore.ieee.org/document/11301631/",
        "read_for_ar": "تتبّع الصلة بين دالة القيمة وكلفة MPC، وكيف تُفصل التجارب الواقعية عن المحاكاة.",
        "year_note": "تاريخ النشر الإلكتروني 16 ديسمبر 2025، المجلد 42. تحقّق من سنة المجلد عند بناء الاستشهاد النهائي."
      }
    ]
  },
  {
    "id": "RA-L",
    "title": "IEEE Robotics and Automation Letters",
    "format": "Letter",
    "focus": "فكرة روبوتية محددة ونتيجة تجريبية يمكن توضيحهما في ورقة قصيرة.",
    "author_guide": "https://www.ieee-ras.org/publications/ra-l/ra-l-information-for-authors/",
    "format_guide": "https://www.ieee-ras.org/publications/ra-l/ra-l-information-for-authors/",
    "review": "anonymous",
    "guidance": [
      "أعدّ نسخة التحكيم مجهّلة من دون غلاف، بعمودين على ورق US Letter. تتبع النسخة الأولى نمط IEEE للمؤتمرات باستخدام ieeeconf.",
      "الطول الأساسي 6 صفحات، مع إمكانية صفحتين إضافيتين برسوم. تدخل الأشكال والجداول والملاحق ضمن العدد. راعِ اختلاف النسخة المقبولة."
    ],
    "design": "اختر شكلًا لبنية الطريقة ونتيجة رئيسية وجدول مقارنة موجزًا. أبقِ الشروط اللازمة لفهم النتيجة ضمن الورقة.",
    "examples": [
      {
        "title": "Corridor-Driven Topological Planning With Nonlinear MPC for Agile Quadrotor Flight",
        "doi": "10.1109/LRA.2026.3700428",
        "year": 2026,
        "doi_url": "https://doi.org/10.1109/LRA.2026.3700428",
        "source_url": "https://ieeexplore.ieee.org/abstract/document/11551303",
        "read_for_ar": "تتبّع كيف يسلّم المخطط مرجع المسار إلى المتحكم وكيف تُقاس جدوى القيود وزمن الحساب."
      },
      {
        "title": "Real-Time Neural MPC: Deep Learning Model Predictive Control for Quadrotors and Agile Robotic Platforms",
        "doi": "10.1109/LRA.2023.3246839",
        "year": 2023,
        "doi_url": "https://doi.org/10.1109/LRA.2023.3246839",
        "source_url": "https://ieeexplore.ieee.org/abstract/document/10049101/media",
        "read_for_ar": "افحص طريقة الإبلاغ عن التعقيد وزمن التنفيذ ومقارنة خطأ التتبع مع MPC السابق."
      }
    ]
  },
  {
    "id": "ACCESS",
    "title": "IEEE Access",
    "format": "Research Article",
    "focus": "مقارنات هندسية تفصيلية قابلة للإعادة، مع عرض النماذج والإعدادات والقيود.",
    "author_guide": "https://ieeeaccess.ieee.org/authors/submission-guidelines/",
    "format_guide": "https://ieeeaccess.ieee.org/authors/preparing-your-article/",
    "review": "named",
    "guidance": [
      "استخدم قالب IEEE Access الرسمي بعمودين، وأرفق المصدر Word أو LaTeX وملف PDF مطابقًا له.",
      "أدرج أسماء المؤلفين في الملفين وسيرة مختصرة لكل مؤلف بعد المراجع. اطلب بيانات المؤلفين إذا نقصت، وراجع إرشادات الطول والإفصاح."
    ],
    "design": "أظهر تصميم المقارنة وخطوات إعادة التجربة وقيم المعاملات. خصص جدولًا لتأثير حذف المكوّنات وآخر لمقايضة الدقة بالكلفة.",
    "examples": [
      {
        "title": "Residual Disturbance Learning for Robust Quadrotor Trajectory Tracking Under Multi-Frequency Aerodynamic Perturbations",
        "doi": "10.1109/ACCESS.2026.3729957",
        "year": 2026,
        "doi_url": "https://doi.org/10.1109/ACCESS.2026.3729957",
        "source_url": "https://ieeexplore.ieee.org/abstract/document/11675801",
        "read_for_ar": "قارن تعلّم المتبقي بعد مراقب الاضطراب مع فرضية الدراسة. راجع البرهان وحدود الدليل العددي قبل ادعاء الجِدّة."
      },
      {
        "title": "Adaptive Data-Driven Model Predictive Control for Quadrotor UAVs Subject to Model Uncertainties and Gust Disturbances",
        "doi": "10.1109/ACCESS.2026.3742699",
        "year": 2026,
        "doi_url": "https://doi.org/10.1109/ACCESS.2026.3742699",
        "source_url": "https://ieeexplore.ieee.org/abstract/document/11733761",
        "read_for_ar": "افحص كيفية فصل تغير المعاملات عن هبّات الرياح وبيان حدود المحاكاة."
      }
    ]
  },
  {
    "id": "NMI",
    "title": "Nature Machine Intelligence",
    "format": "Article",
    "focus": "مساهمة عامة في ذكاء الآلة مع دليل على التعميم يتجاوز تحسن حالة عددية واحدة.",
    "author_guide": "https://www.nature.com/natmachintell/content",
    "format_guide": "https://www.nature.com/natmachintell/submission-guidelines/initial-formatting",
    "review": "check",
    "guidance": [
      "لنوع Article، المتن حتى 3500 كلمة باستثناء الملخص والمنهج والمراجع وشروح الأشكال. الملخص حتى 150 كلمة دون مراجع. حتى 6 عناصر عرض من الأشكال والجداول معًا.",
      "مقدمة دون عنوان، ثم Results وDiscussion وMethods. للتقديم الأولي تنسيق مرن، ويُرفق PDF مبنيّ عند استخدام TeX. راجع خيارات التحكيم عند التقديم."
    ],
    "design": "وضّح فرضية التعلّم وما يفسّر تحسّنها عبر بيئات مختلفة. افصل النتيجة الأساسية عن تحليل المكوّنات، وأدرج بيانات إتاحة الشيفرة والبيانات.",
    "examples": [
      {
        "title": "AeroACE achieves UAV control with temporal force-gated encoding and an expert dictionary network",
        "doi": "10.1038/s42256-026-01348-z",
        "year": 2026,
        "doi_url": "https://doi.org/10.1038/s42256-026-01348-z",
        "source_url": "https://www.nature.com/articles/s42256-026-01348-z",
        "read_for_ar": "افحص فصل أداء التنبؤ بالقوة عن دقة الموضع، والتمييز بين المحاكاة ونفق الرياح والتجارب الخارجية.",
        "research_links": [
          "https://github.com/Ulricall/AeroACE",
          "https://doi.org/10.5281/zenodo.23295768"
        ]
      },
      {
        "title": "Learning vision-based agile flight via differentiable physics",
        "doi": "10.1038/s42256-025-01048-0",
        "year": 2025,
        "doi_url": "https://doi.org/10.1038/s42256-025-01048-0",
        "source_url": "https://www.nature.com/articles/s42256-025-01048-0",
        "read_for_ar": "راجع تسلسل الأشكال من تصميم التدريب إلى المقارنات ودراسة حذف المكونات، ثم موضع بيان إتاحة البيانات.",
        "research_links": [
          "https://doi.org/10.6084/m9.figshare.26298379",
          "https://doi.org/10.5281/zenodo.15250256"
        ]
      }
    ]
  },
  {
    "id": "SR",
    "title": "Science Robotics",
    "format": "Research Article",
    "focus": "تقدّم روبوتي يفسّر آلية النجاح ويختبر حدودها بأدلة ملائمة لحجم الادعاء.",
    "author_guide": "https://spj.science.org/content/page/science-robotics-information-authors",
    "format_guide": "https://spj.science.org/content/page/preparing-manuscripts-using-latex",
    "review": "check",
    "guidance": [
      "لنوع Research Article، حتى 8000 كلمة باستثناء المراجع، وحتى 8 عناصر تشمل الأشكال والجداول والأفلام معًا. راجع قواعد الملحق.",
      "نظّم البحث في Abstract وIntroduction وResults وDiscussion وMaterials and Methods ثم المراجع والأشكال والجداول والملحق. راجع تعليمات Word أو LaTeX وخيار التحكيم وقت التقديم."
    ],
    "design": "أبرز ما تثبته التجارب الروبوتية وما يبقى مقصورًا على النموذج. وضّح منصة القياس وحدود النقل من بيئة إلى أخرى.",
    "examples": [
      {
        "title": "RAPTOR: A foundation policy for quadrotor control",
        "doi": "10.1126/scirobotics.aec1481",
        "year": 2026,
        "doi_url": "https://doi.org/10.1126/scirobotics.aec1481",
        "source_url": "https://pubmed.ncbi.nlm.nih.gov/42127208/",
        "read_for_ar": "ادرس كيفية تعريف منصة لم تُستخدم في التدريب، وما يلزم لإثبات التعميم بين طائرات مختلفة.",
        "research_links": [
          "https://spj.science.org/toc/scirobotics/11/114"
        ]
      },
      {
        "title": "Neural-Fly enables rapid learning for agile flight in strong winds",
        "doi": "10.1126/scirobotics.abm6597",
        "year": 2022,
        "doi_url": "https://doi.org/10.1126/scirobotics.abm6597",
        "source_url": "https://authors.library.caltech.edu/records/q3grb-3vz72",
        "read_for_ar": "راجع تصميم تجارب التكيف مع الرياح. تحقق من قيود إعادة استخدام الشيفرة والسجلات قبل إدخالها في أي منتج بحثي.",
        "research_links": [
          "https://github.com/aerorobotics/neural-fly#citation"
        ]
      }
    ]
  }
]
function https(url){try{return new URL(url).protocol==='https:'}catch{return false}}
for(const p of profiles){
 if(!p.title||!p.format||!https(p.author_guide)||!https(p.format_guide)||!p.examples.length||
   p.examples.some(a=>!a.title||!Number.isInteger(a.year)||!/^10\.\d{4,9}\//.test(a.doi)||a.doi_url!=='https://doi.org/'+a.doi||!https(a.source_url)))
   throw Error('Check the journal profile '+p.id)
}
export const profileOf=title=>profiles.find(p=>p.title===title);
export async function discovery(terms,historic=false,offset=0){
 if(!terms.trim())throw Error('Enter public search terms');
 const url=new URL('https://api.crossref.org/works'),now=new Date(),start=new Date(now);
 start.setUTCFullYear(start.getUTCFullYear()-2);
 const date=x=>x.toISOString().slice(0,10);
 const filter='type:journal-article,'+(historic?'until-pub-date:'+date(start):'from-pub-date:'+date(start)+',until-pub-date:'+date(now));
 url.search=new URLSearchParams({'query.bibliographic':terms,rows:'20',offset:String(offset),filter,select:'DOI,title,published,container-title'});
 const result=await fetch(url,{signal:AbortSignal.timeout(17500)});
 if(!result.ok)throw Error('Crossref HTTP '+result.status);
 const {message}=await result.json();
 return {next:offset+message.items.length<Math.min(message['total-results'],10000)&&message.items.length?offset+message.items.length:null,items:message.items.filter(x=>x.DOI&&x.title?.[0]).map(x=>({doi:x.DOI,title:x.title[0],year:x.published?.['date-parts']?.[0]?.[0],source:x['container-title']?.[0],selected:false,note:''}))}
}

profiles.push(...[
 ['Nature Communications','https://www.nature.com/ncomms/submit/how-to-submit','علوم متعددة التخصصات'],
 ['Automatica','https://www.sciencedirect.com/journal/automatica/publish/guide-for-authors','نظرية التحكم وتطبيقاتها'],
 ['Control Engineering Practice','https://www.sciencedirect.com/journal/control-engineering-practice/publish/guide-for-authors','التطبيق العملي لهندسة التحكم']
].map(([title,url,focus])=>({id:title,title,format:'Guide',author_guide:url,format_guide:url,focus,examples:[]})))
