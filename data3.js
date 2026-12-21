/* Systems, enzyme lab pathways, terminology from the class sheet */
window.SYSTEMS = [
{id:"skeletal",n:"Skeletal",col:"#e9f4ff",
 ov:"206 bones in adults (about 270 at birth) give the body its frame, protect organs, store calcium and make blood cells in red marrow.",
 how:["Bones act as levers that muscles pull on at joints.","Red marrow (hematopoiesis) makes red cells, white cells and platelets.","Osteoblasts build bone; osteoclasts break it down; osteocytes maintain it.","Divided into axial skeleton (skull, spine, ribs, sternum) and appendicular (limbs and girdles)."],
 terms:["oste/o = bone","arthr/o = joint","chondr/o = cartilage","myel/o = bone marrow","-malacia = softening"],
 dis:["Osteoporosis: porous, fragile bone","Osteoarthritis: cartilage wear in joints","Scoliosis: sideways spinal curve","Fractures: closed, open (compound), greenstick, comminuted"]},
{id:"muscular",n:"Muscular",col:"#ff6b6b",
 ov:"Over 600 skeletal muscles move the body, hold posture and produce heat. There are three muscle types: skeletal, cardiac and smooth.",
 how:["A motor neuron releases acetylcholine at the neuromuscular junction.","Calcium is released inside the fiber; actin and myosin slide past each other (sliding filament theory).","ATP is needed both to contract and to relax.","Muscles work in pairs: agonist (prime mover) and antagonist (e.g. biceps vs triceps)."],
 terms:["my/o = muscle","my/o + -algia = myalgia (muscle pain)","-asthenia = weakness","ten/o, tendin/o = tendon","flexion / extension, abduction / adduction"],
 dis:["Muscular dystrophy: genetic muscle wasting","Myasthenia gravis: antibodies block ACh receptors","Strains (muscle) vs sprains (ligament)","Rhabdomyolysis: muscle breakdown releasing myoglobin"]},
{id:"cardiovascular",n:"Cardiovascular",col:"#ff4d5e",
 ov:"The heart pumps about 5 L of blood a minute through roughly 100,000 km of vessels, delivering oxygen and nutrients and removing waste.",
 how:["Body → vena cavae → right atrium → tricuspid → right ventricle → pulmonary valve → pulmonary arteries → lungs.","Lungs → pulmonary veins → left atrium → mitral → left ventricle → aortic valve → aorta → body.","Arteries carry blood away from the heart; veins carry it back; capillaries exchange gases and nutrients.","The SA node fires each beat; the AV node delays it so the atria finish emptying."],
 terms:["cardi/o = heart","angi/o, vas/o = vessel","arteri/o = artery; phleb/o, ven/o = vein","hem/o, hemat/o = blood","-emia = blood condition (anemia)"],
 dis:["Hypertension: BP ≥ 130/80","Myocardial infarction (heart attack)","Atherosclerosis","Arrhythmias such as atrial fibrillation","Anemia: low red cells or hemoglobin"]},
{id:"respiratory",n:"Respiratory",col:"#7fd8ff",
 ov:"Moves air in and out so oxygen enters the blood and carbon dioxide leaves; also helps control blood pH.",
 how:["The diaphragm contracts and flattens; the chest expands and air rushes in.","Air path: nose → pharynx → larynx → trachea → bronchi → bronchioles → alveoli.","O₂ diffuses from alveoli into capillaries; CO₂ diffuses out.","The brainstem's breathing centers respond mostly to rising CO₂."],
 terms:["pulmon/o, pneum/o = lung","bronch/o = bronchus","alveol/o = air sac","-pnea = breathing (apnea, dyspnea, tachypnea)","rhin/o, nas/o = nose"],
 dis:["Asthma","COPD (emphysema, chronic bronchitis)","Pneumonia","Pneumothorax (collapsed lung)","Cystic fibrosis"]},
{id:"nervous",n:"Nervous",col:"#ffd75e",
 ov:"The body's control network: the central nervous system (brain, spinal cord) processes information; the peripheral nervous system (nerves) carries it.",
 how:["Sensory (afferent) neurons bring signals in; motor (efferent) neurons send commands out.","An action potential travels down the axon; myelin makes it faster.","At a synapse, neurotransmitters cross the gap to the next cell.","Autonomic system: sympathetic = fight or flight; parasympathetic = rest and digest."],
 terms:["neur/o = nerve","cerebr/o, encephal/o = brain","myel/o = spinal cord","mening/o = meninges","-plegia = paralysis (hemiplegia, paraplegia)"],
 dis:["Stroke (CVA)","Multiple sclerosis: myelin damage","Epilepsy: seizures","Parkinson disease: dopamine loss","Concussion"]},
{id:"endocrine",n:"Endocrine",col:"#c58bff",
 ov:"Glands release hormones into the blood to control growth, metabolism, stress, blood sugar, water balance and reproduction.",
 how:["The hypothalamus senses the body's needs and signals the pituitary.","The pituitary releases tropic hormones that tell other glands what to do.","Most hormones use negative feedback: high levels shut off further release (like a thermostat).","Hormones travel in the blood and act only on cells with matching receptors."],
 terms:["endo- = within; crin/o = secrete","aden/o = gland","thyr/o = thyroid","adren/o = adrenal","glyc/o = sugar"],
 dis:["Diabetes mellitus type 1 and 2","Hyper- and hypothyroidism","Cushing syndrome / Addison disease","Growth hormone disorders"],
 hormones:[["Hypothalamus","Releasing hormones, ADH, oxytocin","Controls the pituitary"],["Pituitary (anterior)","GH, TSH, ACTH, FSH, LH, prolactin","Growth, thyroid, adrenals, gonads, milk"],["Pituitary (posterior)","ADH, oxytocin","Water retention; labor and milk release"],["Pineal","Melatonin","Sleep-wake cycle"],["Thyroid","T3, T4, calcitonin","Metabolism; lowers Ca²⁺"],["Parathyroid","PTH","Raises Ca²⁺"],["Thymus","Thymosin","T-cell maturation"],["Adrenal cortex","Cortisol, aldosterone, androgens","Stress, salt balance"],["Adrenal medulla","Epinephrine, norepinephrine","Fight or flight"],["Pancreas (islets)","Insulin, glucagon","Lower / raise blood sugar"],["Testes","Testosterone","Male traits, sperm"],["Ovaries","Estrogen, progesterone","Female traits, menstrual cycle"]]},
{id:"digestive",n:"Digestive",col:"#ffa95e",
 ov:"Breaks food into nutrients the body can absorb, then removes the waste. The GI tract is about 9 m long from mouth to anus.",
 how:["Mouth: chewing and salivary amylase start starch digestion.","Stomach: acid and pepsin start protein digestion.","Small intestine: pancreatic enzymes and bile finish digestion; villi absorb nutrients.","Large intestine: absorbs water and forms feces.","Accessory organs: liver, gallbladder, pancreas."],
 terms:["gastr/o = stomach","enter/o = intestines","hepat/o = liver","col/o = colon","or/o = mouth"],
 dis:["GERD (acid reflux)","Peptic ulcer","Hepatitis, cirrhosis","Crohn disease, ulcerative colitis","Gallstones"]},
{id:"urinary",n:"Urinary",col:"#ffe28a",
 ov:"Filters blood, removes waste as urine, and controls water, salt, pH and blood pressure.",
 how:["Filtration: blood pressure pushes plasma into the glomerulus.","Reabsorption: useful water, glucose and salts return to the blood.","Secretion: extra waste is added to the urine.","Urine: kidney → ureter → bladder → urethra."],
 terms:["nephr/o, ren/o = kidney","cyst/o = bladder","ur/o = urine","-uria = urine condition (hematuria, polyuria)","lith/o = stone"],
 dis:["Kidney stones (nephrolithiasis)","UTI / cystitis","Chronic kidney disease","Kidney failure needing dialysis"]},
{id:"reproductive",n:"Reproductive",col:"#ff8ad8",
 ov:"Produces sex cells (gametes) and hormones and, in females, supports pregnancy. Switch Male / Female to see each set of organs.",
 how:["Male: testes make sperm → epididymis → vas deferens → urethra; testosterone drives male traits.","Female: ovaries release an egg about every 28 days; fertilization usually occurs in the fallopian tube.","The endometrium thickens each cycle and sheds if no implantation (menstruation).","FSH and LH from the pituitary control both systems."],
 terms:["orchi/o = testis; oophor/o = ovary","hyster/o, uter/o = uterus","salping/o = fallopian tube","mamm/o, mast/o = breast","-arche = beginning (menarche)"],
 dis:["Infertility","Endometriosis","PCOS","BPH and prostate cancer","STIs"]},
{id:"lymphatic",n:"Lymphatic & immune",col:"#8affc1",
 ov:"Returns leaked fluid to the blood, absorbs fats, and defends the body against infection.",
 how:["Fluid that leaks from capillaries becomes lymph.","Lymph vessels carry it through lymph nodes, where it is filtered.","Lymphocytes: B cells make antibodies; T cells attack infected cells.","The thoracic duct drains lymph into the left subclavian vein."],
 terms:["lymph/o = lymph","lymphaden/o = lymph node","splen/o = spleen","thym/o = thymus","immun/o = protection"],
 dis:["Lymphoma","Lymphedema (swelling)","Mononucleosis","Autoimmune diseases","HIV / AIDS"]},
{id:"integumentary",n:"Integumentary",col:"#f3c9a8",
 ov:"Skin, hair, nails and glands: the body's protective outer layer and temperature regulator.",
 how:["The epidermis constantly renews; old cells flake off about every 4 weeks.","Sweat glands cool you; blood vessels in the dermis widen or narrow to release or keep heat.","Melanocytes make melanin, which protects against UV.","UV light helps skin make vitamin D."],
 terms:["derm/o, dermat/o, cutane/o = skin","onych/o = nail","trich/o = hair","melan/o = black","kerat/o = hard / horny tissue"],
 dis:["Burns","Acne","Eczema (dermatitis)","Melanoma: check moles with ABCDE (Asymmetry, Border, Color, Diameter, Evolving)"]}
];

/* ---------- Enzyme lab ---------- */
window.PATHWAYS = [
{id:"raas",n:"Blood pressure (RAAS)",sys:"cardiovascular",
 intro:"When blood pressure drops, the kidneys release renin. A chain of reactions makes angiotensin II, which squeezes blood vessels and tells the adrenals to release aldosterone (holds salt and water).",
 enz:[{id:"A",n:"Renin",drug:"aliskiren"},{id:"B",n:"ACE (angiotensin-converting enzyme)",drug:"lisinopril, enalapril"}],
 nodes:[["Angiotensinogen\n(from liver)",70,70],["Angiotensin I",300,70],["Angiotensin II",530,70],["Vasoconstriction\n+ aldosterone",530,200],["Bradykinin",70,200],["Inactive\nfragments",300,200]],
 edges:[[0,1,"A"],[1,2,"B"],[2,3,null],[4,5,"B"]],
 organs:["kidneys","liver","lungs","adrenal","aorta"],
 calc:(a,b)=>{const ang2=(1-a)*(1-b);const bp=Math.round(95+30*ang2);const brady=1+b*1.6;
  const m=[["Angiotensin II",ang2,1],["Blood pressure (mean, mmHg)",bp/125,0.96,bp],["Bradykinin",brady/2.6,0.38]];
  const e=[];if(ang2>0.8)e.push("Normal: angiotensin II keeps vessels toned and blood pressure steady.");
  if(ang2<0.6)e.push("Lower angiotensin II → vessels relax and less aldosterone, so the body keeps less salt and water. Blood pressure falls: this is how ACE inhibitors treat hypertension.");
  if(ang2<0.25)e.push("Very low angiotensin II: risk of low blood pressure (hypotension), dizziness, and high potassium (hyperkalemia), since aldosterone normally removes potassium.");
  if(b>0.4)e.push("Blocking ACE also stops it from breaking down bradykinin. Built-up bradykinin causes the famous dry cough of ACE inhibitors and, rarely, swelling (angioedema).");
  if(a>0.4&&b<0.2)e.push("Blocking renin lowers the whole chain from the very first step, without the bradykinin cough.");
  return {m,e};}},
{id:"ach",n:"Nerve → muscle signal (acetylcholine)",sys:"nervous",
 intro:"At the neuromuscular junction a nerve releases acetylcholine (ACh) to make a muscle contract. Acetylcholinesterase then breaks ACh down so the muscle can relax.",
 enz:[{id:"A",n:"Choline acetyltransferase (makes ACh)",drug:"(no common drug; toxins)"},{id:"B",n:"Acetylcholinesterase (breaks down ACh)",drug:"neostigmine, donepezil; organophosphate pesticides"}],
 nodes:[["Choline +\nacetyl-CoA",70,90],["Acetylcholine\n(in synapse)",300,90],["Muscle\ncontraction",530,90],["Choline +\nacetate",300,210]],
 edges:[[0,1,"A"],[1,2,null],[1,3,"B"]],
 organs:["brain","spinal_cord","biceps","diaphragm","heart"],
 calc:(a,b)=>{const ach=Math.min(2.5,(1-a)/Math.max(0.08,1-b));const m=[["ACh in synapse",ach/2.5,0.4],["Muscle stimulation",Math.min(1,ach/2.5),0.4],["Heart rate (vagal slowing)",Math.max(0.15,0.72-0.2*(ach-1)),0.72]];
  const e=[];if(ach>0.8&&ach<1.3)e.push("Normal: each nerve impulse gives one clean muscle twitch, then ACh is cleared.");
  if(ach<0.6)e.push("Too little ACh → weak muscle contractions and fatigue, similar to what patients feel in myasthenia gravis.");
  if(ach>=1.3&&ach<2)e.push("Mild buildup of ACh strengthens weak signals. Low-dose cholinesterase inhibitors treat myasthenia gravis and Alzheimer memory loss.");
  if(ach>=2)e.push("Massive ACh buildup → muscle twitching then paralysis, slow heart rate, constricted pupils, drooling and sweating (SLUDGE). This is organophosphate or nerve-agent poisoning; atropine is the antidote.");
  return {m,e};}},
{id:"cox",n:"Pain & inflammation (COX enzymes)",sys:"muscular",
 intro:"Cyclooxygenase enzymes turn arachidonic acid into prostaglandins. COX-1 makes 'housekeeping' prostaglandins (stomach lining, platelets); COX-2 makes ones that cause pain, fever and swelling.",
 enz:[{id:"A",n:"COX-1",drug:"aspirin, ibuprofen (both COX)"},{id:"B",n:"COX-2",drug:"celecoxib (selective), ibuprofen"}],
 nodes:[["Arachidonic acid\n(cell membranes)",70,140],["Protective PGs\n+ thromboxane",420,60],["Inflammatory\nprostaglandins",420,220]],
 edges:[[0,1,"A"],[0,2,"B"]],
 organs:["stomach","kidneys","heart","brain"],
 calc:(a,b)=>{const p1=1-a,p2=1-b;const m=[["Stomach protection",p1,1],["Platelet clotting",p1,1],["Pain / fever / swelling",p2,1]];
  const e=[];if(a<0.2&&b<0.2)e.push("Normal: prostaglandins protect the stomach and help platelets clot, while COX-2 drives pain and swelling at an injury.");
  if(b>0.4)e.push("Less COX-2 activity → reduced pain, fever and inflammation. This is why ibuprofen helps a sprained ankle.");
  if(a>0.4)e.push("Less COX-1 activity → thinner stomach mucus (risk of ulcers and GI bleeding) and less platelet clumping. Low-dose aspirin uses this to prevent heart attacks.");
  if(a>0.6)e.push("Heavy COX-1 blockade can also reduce blood flow to the kidneys in dehydrated people.");
  if(b>0.6&&a<0.2)e.push("Selective COX-2 blockers spare the stomach but can slightly raise heart attack risk by tipping the clotting balance.");
  return {m,e};}},
{id:"carb",n:"Carbohydrate digestion",sys:"digestive",
 intro:"Amylase (from saliva and pancreas) breaks starch into maltose; brush-border enzymes finish the job. Lactase splits milk sugar (lactose) so it can be absorbed.",
 enz:[{id:"A",n:"Amylase",drug:"acarbose (diabetes drug)"},{id:"B",n:"Lactase",drug:"naturally declines in many adults"}],
 nodes:[["Starch",70,70],["Maltose → glucose",330,70],["Blood glucose",560,140],["Lactose (milk)",70,210],["Glucose +\ngalactose",330,210]],
 edges:[[0,1,"A"],[1,2,null],[3,4,"B"],[4,2,null]],
 organs:["pancreas","small_int","large_int","stomach"],
 calc:(a,b)=>{const g=0.75*(1-a)+0.25*(1-b);const gas=Math.min(1,0.1+0.5*a+0.8*b);const m=[["Glucose absorbed",g,1],["Undigested sugar reaching colon",gas,0.1],["Blood sugar spike after a meal",g,1]];
  const e=[];if(a<0.2&&b<0.2)e.push("Normal: sugars are absorbed in the small intestine, blood sugar rises gently after eating, and insulin brings it back down.");
  if(a>0.3)e.push("Slower starch digestion → smaller blood-sugar spikes. Acarbose uses this to help people with type 2 diabetes.");
  if(b>0.4)e.push("Without lactase, lactose passes to the colon where bacteria ferment it: gas, bloating, cramps and diarrhea. This is lactose intolerance.");
  if(gas>0.6)e.push("Lots of undigested sugar pulls water into the colon (osmotic diarrhea).");
  return {m,e};}},
{id:"clot",n:"Blood clotting cascade",sys:"cardiovascular",
 intro:"Damage to a vessel starts a cascade. Factor Xa turns prothrombin into thrombin, and thrombin turns fibrinogen into a fibrin mesh that seals the wound.",
 enz:[{id:"A",n:"Factor Xa",drug:"rivaroxaban, apixaban"},{id:"B",n:"Thrombin (factor IIa)",drug:"dabigatran, heparin (indirect)"}],
 nodes:[["Prothrombin\n(made in liver)",70,90],["Thrombin",300,90],["Fibrin clot\n(from fibrinogen)",540,90],["Platelet plug",300,220]],
 edges:[[0,1,"A"],[1,2,"B"],[3,2,null]],
 organs:["liver","heart","spleen","femoral_v"],
 calc:(a,b)=>{const clot=(1-a)*(1-b);const m=[["Thrombin generated",1-a,1],["Fibrin clot strength",clot,1],["Bleeding time",Math.min(1,0.25+0.75*(1-clot)),0.25]];
  const e=[];if(clot>0.8)e.push("Normal: a cut seals in a few minutes; clots stay where they are needed.");
  if(clot<0.7)e.push("Weaker clotting prevents dangerous clots such as DVT, pulmonary embolism and strokes from atrial fibrillation. This is how anticoagulants ('blood thinners') work.");
  if(clot<0.3)e.push("Too little clotting → easy bruising, nosebleeds and risk of serious internal bleeding. Doctors balance dose carefully.");
  return {m,e};}}
];

/* ---------- Terminology (from the class Google Sheet) ---------- */
window.TERMS = {
plurals:[
 ["-a","-ae","vertebra → vertebrae","Add an 'e': the a gets a partner."],
 ["-ax","-aces","thorax → thoraces","x turns into 'ces' like 'faces'."],
 ["-ex","-ices","cortex → cortices","ex → ices: 'ex-wife gets the ices'."],
 ["-is","-es","diagnosis → diagnoses","Swap i for e: 'is' becomes 'es'."],
 ["-ix","-ices","appendix → appendices","Like matrix → matrices."],
 ["-yx","-yces","calyx → calyces","Keep the y, add 'ces'."],
 ["-ma","-mata","carcinoma → carcinomata","'Ma' has more 'mata' (add -ta)."],
 ["-on","-a","ganglion → ganglia","Like criterion → criteria."],
 ["-um","-a","bacterium → bacteria","Like datum → data."],
 ["-us","-i","bronchus → bronchi","Like cactus → cacti."],
 ["-y","-ies","biopsy → biopsies","Same as regular English: baby → babies."],
 ["-nx","-nges","phalanx → phalanges","The x splits into 'ges': larynx → larynges."],
 ["-itis","-itides","arthritis → arthritides","Inflammations multiply: add 'des'."]],
roots:[
 ["alveol/o","alveolus; air sac","alveolar","Alveoli look like tiny bunches of grapes: 'al-VEE-oh-lie, all the vineyard'."],
 ["arthr/o","joint","arthritis","'ART-hur' bends his joints to paint."],
 ["aur/o","ear","aural","An aura you hear: aur = ear."],
 ["bi/o","life","biology","Biology = study of life."],
 ["cardi/o","heart","cardiology","Cardio workouts train the heart."],
 ["caud/o","tail","caudal","'Caught by the tail'."],
 ["cephal/o","head","cephalgia","'Chef-al': a chef wears a hat on his head."],
 ["cervic/o","neck; cervix","cervical","Cervical collar goes on the neck; the cervix is the neck of the uterus."],
 ["col/o","colon (large intestine)","colitis","Colon = col."],
 ["colon/o","colon (large intestine)","colonoscopy","Colonoscopy looks into the colon."],
 ["cost/o","rib","intercostal","Ribs 'cost' a lot at a BBQ joint."],
 ["cutane/o","skin","subcutaneous","'Cute skin' = cutaneous."],
 ["enter/o","intestines (usually small)","gastroenteritis","Food 'enters' the intestines."],
 ["gastr/o","stomach","gastritis","Gastric = stomach; think 'gas'."],
 ["glyc/o","sugar; glucose","hyperglycemia","Glycerin and glucose are sweet."],
 ["hem/o","blood","hemorrhage","Hemoglobin carries oxygen in blood."],
 ["hepat/o","liver","hepatitis","'Hep, a tit-bit of liver': hepatitis vaccine protects the liver."],
 ["lip/o","fat","liposuction","Lipids are fats."],
 ["log/o","study","biology","Every '-logy' is a study."],
 ["my/o","muscle","myalgia","'MY muscles!'"],
 ["nas/o","nose","nasal","Nasal spray goes in the nose."],
 ["nephr/o","kidney","nephritis","Nephrons are the kidney's filters."],
 ["neur/o","nerve","neurology","Neurons are nerve cells."],
 ["or/o","mouth","oral","Oral = by mouth; O is shaped like an open mouth."],
 ["oste/o","bone","osteoporosis","'Ostrich bones': oste = bone."],
 ["path/o","disease","pathology","A pathologist studies disease."],
 ["pulmon/o","lung","pulmonary","Pull-mon: you pull air into your lungs."],
 ["rhin/o","nose","rhinoplasty","A rhino has a giant horn on its nose."],
 ["sarc/o","flesh; connective tissue","sarcoma","Sarcasm 'tears flesh' (Greek sarkazein)."],
 ["thorac/o","chest","thoracic","Thor beats his chest."],
 ["uter/o","uterus","uterine","Uterus = uter."]],
prefixes:[
 ["a-","not; without","apnea","A = absent."],
 ["an-","not; without","anemia","An before vowels: an-emia = without (enough) blood."],
 ["ante-","before","antepartum","ANTE comes before: ante up before the game."],
 ["anti-","against","antibiotic","Anti = against (antivirus)."],
 ["bi-","two; both","bilateral","Bicycle = two wheels."],
 ["brady-","slow","bradycardia","'Brady the sloth' moves slowly."],
 ["endo-","in; within","endoscopy","Endo = inside (the end is in)."],
 ["epi-","on; over; upon","epidermis","Epi sits on top, like an epic crown."],
 ["hyper-","above; excessive","hypertension","Hyper kids have too much energy."],
 ["hypo-","below; deficient","hypoglycemia","HypO = lOw (O for low)."],
 ["inter-","between","intercostal","Interstate highways run between states."],
 ["intra-","within; into","intravenous","IntrA = Inside (intramural sports are within one school)."],
 ["peri-","around; surrounding","pericardium","Perimeter goes around."],
 ["sub-","below; under","subcutaneous","Submarine goes under water."],
 ["supra-","above","suprapubic","Supra = super, up above."],
 ["tachy-","fast","tachycardia","'Tachy-' sounds like 'tacky racecar': fast."],
 ["trans-","across","transdermal","Transatlantic = across the Atlantic."],
 ["ultra-","beyond; excess","ultrasound","Ultrasound = beyond hearing range."]],
suffixes:[
 ["-ac, -al, -ar, -ary, -iac, -ial, -ic, -ical, -ior","pertaining to","cardiac, neural, ulnar","These all just turn a root into an adjective: 'pertaining to'."],
 ["-algia","pain","myalgia","'Al-GEE-a, that hurts!'"],
 ["-cyte","cell","erythrocyte","'Sight' a cell under the microscope."],
 ["-ectomy","surgical removal; excision","appendectomy","'Ec-TOMB-y': the part is gone for good."],
 ["-emia","blood condition","anemia","'Emia' sounds like 'hem' blood."],
 ["-gen","substance that produces","carcinogen","Generator: it produces something."],
 ["-ia","condition","pneumonia","Condition: 'I have an -ia'."],
 ["-ine","a substance (noun); pertaining to (adj.)","epinephrine, uterine","Medicine and caffeine are substances."],
 ["-itis","inflammation","appendicitis","'It is' red, hot and swollen."],
 ["-logist","specialist; one who studies","cardiologist","-ist = a person (artist, dentist)."],
 ["-logy","study of","neurology","Biology, geology: the study of."],
 ["-megaly","enlargement","cardiomegaly","Mega = huge."],
 ["-oma","tumor; mass","carcinoma","'Oh ma, a lump!'"],
 ["-osis","process; abnormal condition","osteoporosis","'Oh-sis, something's off.'"],
 ["-pathy","disease","neuropathy","Path/o = disease, so -pathy = disease of."],
 ["-plasty","surgical repair","rhinoplasty","Plastic surgery reshapes."],
 ["-stomy","surgical opening","colostomy","Stoma = mouth: a new 'mouth' opening."],
 ["-tomy","cutting; incision","tracheotomy","'Tom' cuts with a knife (-tomy = cut, -ectomy = cut OUT)."],
 ["-um","structure; tissue; thing","pericardium","-um names a thing (pericardium, endometrium)."]],
abbr:[
 ["b.i.d.","twice a day","Amoxicillin 500 mg b.i.d.","'bi' = two (Latin bis in die)."],
 ["NPO","nothing by mouth","NPO after midnight before surgery","Nil Per Os: 'No Pizza, Officially'."],
 ["t.i.d.","three times a day","Ibuprofen 400 mg t.i.d.","'t' = three (ter in die)."]]
};
