// WATTLE_TEMPLATES v3.0.0 — 200 Offline Australian English Templates across 10 Categories
const WATTLE_TEMPLATES=(()=>{
 const CATEGORIES=[
  'Letters & Correspondence',
  'NDIS & Health',
  'Work & Career',
  'Checklists & Planning',
  'Journals & Reflection',
  'Outlines & Study',
  'Consumer, Legal & Housing',
  'Community, Clubs & School',
  'Prose & Creative Writing',
  'Personal, Family & Household'
 ];

 const printCss='@page{size:A4;margin:20mm}@media print{html,body{background:#fff;color:#111827;font:11.5pt/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Georgia,serif;margin:0;padding:0}h1{font-size:18pt;margin:0 0 8pt}h2{font-size:13pt;margin:14pt 0 6pt}p,li{orphans:3;widows:3}a{color:#111827;text-decoration:none}}';

 const dateAU=()=>new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'});
 const hdr='{{FULL_NAME}}\n{{ADDRESS}}\n{{PHONE}} · {{EMAIL}}\n{{DATE_AU}}\n\n';
 const sig='\n\nKind regards,\n\n{{FULL_NAME}}\n{{PHONE}} · {{EMAIL}}';
 const formalSig='\n\nYours sincerely,\n\n{{FULL_NAME}}\n{{PHONE}} · {{EMAIL}}';

 const T=[];
 const add=(id,title,category,kind,summary,tags,body,apps=['wattlewrite'])=>T.push({id,title,category,kind,summary,tags,body,apps});

 // 1. Letters & Correspondence (20)
 const C1=CATEGORIES[0];
 add('formal-letter','Formal Letter',C1,'letter','Standard Australian formal letter with sender and recipient blocks.',['formal','letter','official'],
  hdr+'[Recipient Name]\n[Title / Organisation]\n[Street Address]\n[Suburb, State Postcode]\n\nDear [Name],\n\nRe: [Subject]\n\nI am writing to [state the purpose of your letter clearly].\n\n[Provide key dates, reference numbers, and relevant context in plain Australian English.]\n\nThank you for your time and assistance. Please contact me on {{PHONE}} or {{EMAIL}} if you need further information.'+formalSig);
 add('business-letter','Business Letter',C1,'letter','Clear organisation correspondence with key summary points.',['business','work','memo'],
  hdr+'[Recipient Name]\n[Organisation]\n[Email / Address]\n\nSubject: [Clear Business Subject]\n\nDear [Name],\n\nFollowing our discussion on [date], I am writing to confirm [key agreement or update].\n\nKey details:\n- Scope: [summary]\n- Timeline: [dates]\n- Next step: [action]\n\nPlease let me know if any details need adjustment.'+sig);
 add('cover-letter','Cover Letter',C1,'letter','Australian job application cover letter.',['job','career','application'],
  hdr+'Hiring Manager\n[Organisation Name]\n\nDear Hiring Manager,\n\nRe: Application for [Role Title]\n\nI am writing to apply for the [Role Title] position at [Organisation Name]. With experience in [relevant area], I bring a practical, organised approach and strong communication skills.\n\nIn my previous role at [Organisation], I [describe a concrete achievement].\n\nI would welcome the opportunity to discuss how I can contribute to your team.'+sig);
 add('resignation-letter','Resignation Letter',C1,'letter','Polite two- or four-week notice resignation letter.',['work','notice','resign'],
  hdr+'[Manager Name]\n[Organisation Name]\n\nDear [Manager Name],\n\nPlease accept this letter as formal notice of my resignation from my position as [Role Title], with my final working day being [Last Day, e.g. Friday DD Month YYYY].\n\nThank you for the opportunities and support during my time with [Organisation Name]. Over the coming weeks I will complete a thorough handover and help ensure a smooth transition.'+sig);
 add('complaint-accc','Consumer Complaint Letter',C1,'letter','Australian Consumer Law complaint requesting repair, replacement, or refund.',['accc','refund','faulty','consumer'],
  hdr+'Customer Care / Complaints Team\n[Business Name]\n\nDear Sir or Madam,\n\nRe: Consumer Guarantee Claim — [Product / Service], Receipt #[Number]\n\nOn [Purchase Date] I purchased [item/service] for $[Amount]. The item has developed the following fault: [describe issue].\n\nUnder the Australian Consumer Law, goods must be of acceptable quality and fit for purpose. As this is a [major / minor] failure, I am requesting a [refund / replacement / free repair] within 14 days.\n\nPlease reply in writing to {{EMAIL}} or call {{PHONE}}.'+formalSig);
 add('rental-maintenance','Rental Maintenance Request',C1,'letter','Written request to property manager for urgent or routine repairs.',['rent','repair','landlord','property'],
  hdr+'[Property Manager Name]\n[Real Estate Agency]\n\nDear [Property Manager Name],\n\nRe: Maintenance Request — {{ADDRESS}}\n\nI am writing to report a maintenance issue at the above property:\n- Issue: [describe fault clearly]\n- Urgency: [Urgent / Routine]\n- Access: [preferred days/times for tradesperson]\n\nPlease confirm when a tradesperson will be scheduled to attend.'+sig);
 add('strata-notice','Strata / Body Corporate Notice',C1,'letter','Enquiry or maintenance notice to strata committee.',['strata','owners','building'],
  hdr+'Strata Manager / Owners Corporation\n[Plan Number / Building Name]\n\nDear Strata Committee,\n\nRe: [Lot / Unit Number] — [Topic]\n\nI am writing regarding [common property repair / by-law enquiry / parking issue]. [Provide clear details and photos if attached.]\n\nThank you for adding this to the next committee review.'+sig);
 add('neighbour-note','Neighbour Polite Note',C1,'letter','Friendly note regarding fencing, trees, or noise.',['neighbour','fence','friendly'],
  'Hi [Neighbour Name],\n\nHope you are going well.\n\nI wanted to drop a quick note about [our shared fence / overhanging branches / upcoming Saturday gathering]. [Explain briefly and suggest a practical time to chat.]\n\nFeel free to text or call me on {{PHONE}} anytime.\n\nCheers,\n{{FULL_NAME}}');
 add('thank-you-letter','Thank You Letter',C1,'letter','Warm thank-you letter for help, hospitality, or mentorship.',['thanks','gratitude','personal'],
  hdr+'Dear [Name],\n\nThank you so much for [specific kindness or support]. It made a genuine difference and I really appreciate the time and care you put in.\n\n[Add a personal detail or next catch-up plan.]'+sig);
 add('condolence-letter','Condolence Letter',C1,'letter','Thoughtful message of sympathy and practical support.',['sympathy','condolence','support'],
  '{{DATE_AU}}\n\nDear [Name],\n\nI was deeply saddened to hear about [Person Name]. Please accept my heartfelt condolences to you and your family.\n\n[Share a warm memory or quality you admired.]\n\nThere is no need to reply. If I can drop off a meal or help with errands this week, please let me know.\n\nWith warmest sympathy,\n{{FULL_NAME}}');
 add('reference-request','Reference Request',C1,'letter','Ask a former manager or colleague to act as a referee.',['referee','job','work'],
  'Hi [Name],\n\nI hope you are well. I am currently applying for [Role Title] at [Organisation], and I would be grateful if I could list you as a professional referee.\n\nIf you are happy to do so, the recruiter may contact you over the next week or two. I can send through the position description and my updated resume.\n\nThank you for your support!'+sig);
 add('character-reference','Character Reference',C1,'letter','Australian character reference for employment, rental, or community.',['reference','character','support'],
  hdr+'To Whom It May Concern,\n\nRe: Character Reference for [Applicant Name]\n\nI have known [Applicant Name] for [number] years in my capacity as [relationship]. Throughout this time, I have consistently found [him/her/them] to be reliable, honest, and considerate.\n\n[Include one or two specific examples of responsibility or community contribution.]\n\nI happily recommend [Applicant Name] and can be contacted on {{PHONE}}.'+formalSig);
 add('invitation-letter','Event Invitation Letter',C1,'letter','Formal or community event invitation.',['invite','event','rsvp'],
  hdr+'Dear [Name],\n\nYou are warmly invited to [Event Name] on [Day, Date] at [Time], held at [Venue / Address].\n\n[Brief details on dress code, catering, or agenda.]\n\nPlease RSVP by [RSVP Date] to {{EMAIL}} or {{PHONE}}.'+sig);
 add('apology-letter','Sincere Apology Letter',C1,'letter','Clear, accountable apology without excuses.',['apology','sorry','personal'],
  hdr+'Dear [Name],\n\nI am writing to apologise sincerely for [what happened] on [date]. I understand how this affected you and I take full responsibility.\n\nMoving forward, I will [concrete step to prevent it happening again]. Thank you for your patience.'+sig);
 add('insurance-claim','Insurance Claim Cover Letter',C1,'letter','Summary letter accompanying receipts and photos for an insurance claim.',['insurance','claim','policy'],
  hdr+'Claims Department\n[Insurer Name]\nPolicy Number: [Policy #]\n\nDear Claims Team,\n\nPlease find attached supporting documentation for Claim #[Claim #] following [event] on [date] at {{ADDRESS}}.\n\nEnclosed items:\n1. [Itemised repair quote / receipt]\n2. [Photos / incident report]\n\nPlease contact me on {{PHONE}} or {{EMAIL}} if you require any further details.'+formalSig);
 add('council-submission','Local Council Submission',C1,'letter','Feedback on a local council DA, park, or community consultation.',['council','submission','community'],
  hdr+'Chief Executive Officer / Planning Team\n[Local Council Name]\n\nRe: Submission on [DA Number / Proposal Name]\n\nDear Council Team,\n\nI am a resident at {{ADDRESS}} and write to [support / raise concerns regarding] the above proposal.\n\nKey points:\n1. [Traffic / parking / amenity impact]\n2. [Environmental or accessibility consideration]\n\nThank you for considering local resident feedback.'+formalSig);
 add('mp-letter','Local MP / Senator Letter',C1,'letter','Raise a local issue or policy request with your elected representative.',['mp','parliament','policy'],
  hdr+'[Title & Full Name] MP\n[Electorate Office Address]\n\nDear [Name],\n\nAs a constituent living at {{ADDRESS}}, I am writing to share my concern regarding [issue].\n\n[Explain the local impact clearly and respectfully, and state what action you would like to see.]\n\nI look forward to your response.'+formalSig);
 add('school-absence','School Absence Note',C1,'letter','Parent/carer note explaining a student absence.',['school','absence','parent'],
  '{{DATE_AU}}\n\nDear [Teacher / Attendance Office],\n\nPlease excuse [Student Name] (Class [Class]) from school on [Date(s)] due to [illness / family commitment / medical appointment].\n\nKind regards,\n{{FULL_NAME}}\n{{PHONE}}');
 add('bank-dispute','Bank Transaction Dispute',C1,'letter','Formal dispute for an unrecognised or duplicate card charge.',['bank','dispute','chargeback'],
  hdr+'Disputes Team\n[Bank Name]\n\nRe: Disputed Transaction — Account ending [XXXX]\n\nDear Disputes Team,\n\nI am writing to dispute a transaction of $[Amount] to [Merchant] on [Date], which I [did not authorise / already cancelled / was charged twice for].\n\nI have contacted the merchant on [Date] without resolution. Please investigate and process a chargeback.'+formalSig);
 add('donation-receipt','Charity Receipt Request',C1,'letter','Request a tax-deductible DGR donation receipt.',['charity','tax','ato','receipt'],
  hdr+'Supporter Care\n[Charity Name]\n\nDear Team,\n\nOn [Date] I made a donation of $[Amount] via [method]. Could you please email an official tax-deductible receipt to {{EMAIL}} for my ATO records?'+sig);

 // 2. NDIS & Health (20)
 const C2=CATEGORIES[1];
 add('ndis-summary','Medical/NDIS Summary',C2,'ndis','Participant & support overview for coordinators and practitioners.',['ndis','medical','support','summary'],
  '# Medical / NDIS Support Summary\nDate: {{DATE_AU}}\nParticipant: {{FULL_NAME}}\nAddress: {{ADDRESS}}\nContact: {{PHONE}} · {{EMAIL}}\nNDIS Number: [NDIS Number]\nDate of Birth: [DD/MM/YYYY]\n\n## Overview & Functional Impact\n[Summarise primary diagnoses, daily functional impact, and key communication or mobility needs.]\n\n## Current Supports & Goals\n- Core supports: [details]\n- Capacity building: [details]\n- Short-term goal: [goal]\n- Medium-term goal: [goal]\n\n## Recommendations & Next Steps\n- [Action / equipment / therapy request]\n- Review date: [Date]');
 add('ndis-plan-review','NDIS Plan Review Prep',C2,'ndis','Prepare evidence, goals, and funding changes before an NDIS review.',['ndis','plan','review','goals'],
  '# NDIS Plan Review Preparation\nDate: {{DATE_AU}}\nParticipant: {{FULL_NAME}} (NDIS #[Number])\n\n## What Worked Well This Plan\n- \n\n## Challenges & Unmet Needs\n- \n\n## Goals for Next Plan\n1. Home & living: \n2. Community participation: \n3. Health & wellbeing: \n\n## Reports & Quotes to Bring\n- [ ] OT Functional Capacity Assessment\n- [ ] Support Coordinator report\n- [ ] Assistive technology quotes');
 add('ndis-progress','NDIS Goal Progress Report',C2,'ndis','Track progress against NDIS plan goals over the quarter.',['ndis','progress','report'],
  '# NDIS Goal Progress Report\nDate: {{DATE_AU}}\nParticipant: {{FULL_NAME}}\n\n## Goal 1: [Goal wording]\n- Progress: [Achieved / In progress / Modified]\n- Evidence & milestones: \n\n## Goal 2: [Goal wording]\n- Progress: \n- Next steps: ');
 add('allied-health-ref','Allied Health Referral Summary',C2,'ndis','Clear summary for OT, physio, speech, or psychology intake.',['ot','physio','speech','referral'],
  '# Allied Health Referral Summary\nDate: {{DATE_AU}}\nClient: {{FULL_NAME}} · {{PHONE}} · {{EMAIL}}\nAddress: {{ADDRESS}}\n\n## Reason for Referral\n[Key functional goals or safety concerns.]\n\n## Relevant History & Communication Preferences\n- Preferred contact: [Phone / Email / Support person]\n- Mobility / sensory notes: ');
 add('gp-prep','GP Appointment Prep',C2,'health','Organise symptoms, medications, and top 3 questions before seeing your GP.',['gp','doctor','medicare','appointment'],
  '# GP Appointment Notes\nDate: {{DATE_AU}} · Patient: {{FULL_NAME}}\n\n## Top 3 Questions for Today\n1. \n2. \n3. \n\n## Symptoms & Timeline\n- Started: \n- Triggers / what helps: \n\n## Scripts & Referrals Needed\n- [ ] Repeat prescriptions\n- [ ] Pathology / imaging referral\n- [ ] Medical certificate');
 add('med-log','Medication & Dosage Log',C2,'health','Track daily medications, doses, and side effects.',['medication','pharmacy','health'],
  '# Medication & Dosage Log\nName: {{FULL_NAME}} · Updated: {{DATE_AU}}\nEmergency Contact: [Name & Phone]\n\n## Current Medications\n- [Medication] — [Dose] — [Time(s)] — [Prescriber]\n- [Medication] — [Dose] — [Time(s)]\n\n## Allergies & Reactions\n- [None known / List]');
 add('carer-handover','Carer Shift Handover',C2,'ndis','Structured handover note between support workers or family carers.',['carer','handover','shift','support'],
  '# Support Shift Handover\nDate: {{DATE_AU}} · Client: {{FULL_NAME}}\nShift: [Start] – [Finish] · Worker: [Name]\n\n## Mood, Energy & Wellbeing\n\n## Meals, Hydration & Medications\n\n## Activities Completed\n\n## Notes for Next Shift\n');
 add('hospital-discharge','Hospital Discharge Checklist',C2,'health','Ensure scripts, discharge summary, and follow-ups are ready.',['hospital','discharge','checklist'],
  '# Hospital Discharge Checklist\nDate: {{DATE_AU}} · Patient: {{FULL_NAME}}\n\n- [ ] Written discharge summary received\n- [ ] New medications & Webster-pak explained\n- [ ] GP follow-up booked within 7 days\n- [ ] Transport home arranged\n- [ ] Support services / meals notified');
 add('safety-plan','Mental Health Safety Plan',C2,'health','Personalised warning signs, calming strategies, and Australian support contacts.',['wellbeing','safety','crisis','lifeline'],
  '# Personal Safety & Support Plan\nName: {{FULL_NAME}} · Updated: {{DATE_AU}}\n\n## Early Warning Signs\n- \n\n## Grounding & Calming Steps I Can Try\n1. \n2. \n\n## People I Can Reach Out To\n- [Name] — [Phone]\n\n## Free Australian 24/7 Support\n- Lifeline: 13 11 14\n- Beyond Blue: 1300 22 4636\n- Emergency: 000');
 add('sensory-profile','Sensory & Communication Profile',C2,'ndis','Share sensory needs and preferred communication style with new teams.',['sensory','autism','accessibility','communication'],
  '# Sensory & Communication Profile\nName: {{FULL_NAME}} · Updated: {{DATE_AU}}\n\n## How I Communicate Best\n- Preferred format: [Written / Plain English / Visuals / Extra processing time]\n\n## Sensory Comforts & Triggers\n- Noise / lighting: \n- Helpful adjustments: ');
 add('support-worker-brief','Support Worker Briefing',C2,'ndis','Welcome guide for a new support worker covering routines and preferences.',['support','ndis','routine'],
  '# Support Worker Briefing\nClient: {{FULL_NAME}} · Address: {{ADDRESS}}\nEmergency Contact: [Name & Phone]\n\n## Daily Routine & Preferences\n\n## Important Boundaries & Safety\n\n## Goals We Are Working On\n');
 add('incident-report','Incident & Near-Miss Report',C2,'ndis','Objective record of an incident, immediate action, and follow-up.',['incident','safety','ndis','report'],
  '# Incident Report\nDate & Time: {{DATE_AU}} [Time]\nReported by: {{FULL_NAME}} ({{PHONE}})\nLocation: [Address / Venue]\n\n## What Happened (Factual Summary)\n\n## Immediate Action Taken\n\n## Follow-Up Required\n- [ ] Notify supervisor / coordinator\n- [ ] Review risk plan');
 add('at-justification','Assistive Technology Justification',C2,'ndis','Outline why an AT item is reasonable and necessary for NDIS funding.',['ndis','equipment','assistive'],
  '# Assistive Technology Request Summary\nDate: {{DATE_AU}} · Participant: {{FULL_NAME}}\nItem Requested: [Product Name & Quote $]\n\n## Functional Need & Safety Benefit\n\n## Alternatives Trialled\n\n## Link to NDIS Goals\n');
 add('home-mod-request','Home Modification Request',C2,'ndis','Summary of home accessibility needs for OT assessment.',['ndis','home','accessibility'],
  '# Home Modification Summary\nDate: {{DATE_AU}} · Resident: {{FULL_NAME}}\nProperty: {{ADDRESS}}\n\n## Areas of Difficulty\n- Bathroom / entry / stairs: \n\n## Proposed Modifications\n- Grab rails / ramp / widening: ');
 add('emergency-med','Emergency Medical Summary',C2,'health','One-page wallet/fridge summary for paramedics or hospital visits.',['emergency','ambulance','medical'],
  '# Emergency Medical Summary\nName: {{FULL_NAME}} · DOB: [DD/MM/YYYY]\nAddress: {{ADDRESS}} · Phone: {{PHONE}}\nMedicare #: [Number] · Ambulance Cover: [Yes/No]\n\n## Conditions & Allergies\n- \n\n## Regular Medications\n- \n\n## Next of Kin\n- [Name & Phone]');
 add('symptom-diary','Symptom & Pain Diary',C2,'health','Log daily symptoms, severity (1-10), and triggers for specialist review.',['pain','symptom','diary'],
  '# Symptom & Pain Diary\nName: {{FULL_NAME}} · Week of: {{DATE_AU}}\n\n- Date / Time: \n- Symptom & Severity (1–10): \n- Possible Trigger / Relief: ');
 add('hydration-log','Diet & Hydration Log',C2,'health','Simple daily food, water, and energy tracker.',['diet','hydration','health'],
  '# Daily Diet & Hydration Log\nDate: {{DATE_AU}} · {{FULL_NAME}}\n\n- Morning: \n- Midday: \n- Evening: \n- Water (glasses): [0/8]');
 add('sleep-tracker','Sleep & Fatigue Tracker',C2,'health','Track bedtime, wake time, and daytime energy.',['sleep','fatigue','log'],
  '# Sleep & Fatigue Log\nDate: {{DATE_AU}} · {{FULL_NAME}}\n\n- Bedtime / Wake time: \n- Night wakings: \n- Morning energy (1–10): \n- Notes: ');
 add('specialist-followup','Specialist Follow-Up Notes',C2,'health','Record diagnosis, test results, and next steps after a specialist visit.',['specialist','notes','health'],
  '# Specialist Consultation Notes\nDate: {{DATE_AU}} · Specialist: [Dr Name]\nPatient: {{FULL_NAME}}\n\n## Key Takeaways\n\n## Tests / Scans Ordered\n\n## Next Appointment\n');
 add('telehealth-notes','Telehealth Consultation Notes',C2,'health','Quick checklist and notes for phone or video medical appointments.',['telehealth','doctor','notes'],
  '# Telehealth Notes\nDate: {{DATE_AU}} · Clinician: [Name]\nPatient: {{FULL_NAME}} · {{PHONE}}\n\n- Questions to ask: \n- Advice given: \n- eScript / referral sent to: {{EMAIL}}');

 // 3. Work & Career (20)
 const C3=CATEGORIES[2];
 add('resume-au','Resume (Australian CV)',C3,'resume','Clean Australian resume with summary, skills, experience, and referees.',['resume','cv','job','career'],
  '# {{FULL_NAME}}\n{{ADDRESS}} · {{PHONE}} · {{EMAIL}}\n\n## Professional Summary\nReliable and detail-focused professional with experience in [field]. Skilled at [strengths] and delivering practical outcomes.\n\n## Key Skills\n- [Skill 1] · [Skill 2] · [Skill 3]\n- [Skill 4] · [Skill 5]\n\n## Experience\n### [Role Title] — [Organisation] ([Month Year] – Present)\n- [Key achievement or responsibility]\n- [Measurable outcome]\n\n## Education & Licences\n- [Qualification], [Institution] ([Year])\n\n## Referees\nAvailable on request.');
 add('selection-criteria','Selection Criteria (STAR)',C3,'resume','Structure public-sector or corporate selection criteria using STAR.',['star','government','aps','criteria'],
  '# Selection Criteria Response\nApplicant: {{FULL_NAME}} · Date: {{DATE_AU}}\nCriterion: [Paste exact criterion]\n\n## Situation\n[Context, team, and timeframe.]\n\n## Task\n[What you were responsible for delivering.]\n\n## Action\n[Specific steps you took, tools used, and stakeholders engaged.]\n\n## Result\n[Measurable outcome and what you learned.]');
 add('perf-review','Performance Review Self-Assessment',C3,'work','Summarise achievements, growth areas, and goals for the next cycle.',['review','performance','work'],
  '# Performance Self-Assessment\nName: {{FULL_NAME}} · Date: {{DATE_AU}}\n\n## Key Achievements\n- \n\n## Collaboration & Values\n- \n\n## Areas for Development\n- \n\n## Goals for Next 6 Months\n- ');
 add('weekly-status','Weekly Status Update',C3,'work','Concise team update: completed, in progress, and blockers.',['status','weekly','update'],
  '# Weekly Status Update — {{DATE_AU}}\nAuthor: {{FULL_NAME}}\n\n## Completed This Week\n- \n\n## In Progress Next Week\n- \n\n## Blockers / Support Needed\n- None at this stage.');
 add('project-brief','Project Brief',C3,'work','One-page project overview covering objective, scope, and milestones.',['project','brief','scope'],
  '# Project Brief: [Project Name]\nOwner: {{FULL_NAME}} ({{EMAIL}}) · Date: {{DATE_AU}}\n\n## Objective\n\n## In Scope / Out of Scope\n- In: \n- Out: \n\n## Key Milestones & Dates\n- ');
 add('meeting-agenda','Meeting Agenda',C3,'work','Time-boxed meeting agenda with clear outcomes.',['meeting','agenda','work'],
  '# Meeting Agenda: [Topic]\nDate: {{DATE_AU}} · Facilitator: {{FULL_NAME}}\n\n## Purpose\n\n## Agenda Items\n1. Welcome & check-in (5 min)\n2. [Main topic] (15 min)\n3. Decisions & action owners (10 min)');
 add('meeting-minutes','Meeting Minutes',C3,'work','Capture attendees, decisions, and action items with owners.',['minutes','meeting','actions'],
  '# Meeting Minutes: [Topic]\nDate: {{DATE_AU}} · Minute-taker: {{FULL_NAME}}\nAttendees: [Names]\n\n## Decisions Made\n- \n\n## Action Items\n- [Action] — Owner: [Name] — Due: [Date]\n\n## Next Meeting\n[Date & Time]');
 add('onboarding-list','New Starter Onboarding',C3,'checklist','First-week setup checklist for a new team member.',['onboarding','hr','checklist'],
  '# Onboarding Checklist\nStaff Member: {{FULL_NAME}} · Start Date: {{DATE_AU}}\n\n- [ ] Email, laptop, and building access active\n- [ ] WHS & privacy induction completed\n- [ ] Meet key team contacts\n- [ ] Review 30-60-90 day goals');
 add('handover-doc','Role / File Handover',C3,'work','Clear handover document before leave or role transition.',['handover','leave','work'],
  '# Handover Notes\nFrom: {{FULL_NAME}} ({{PHONE}} / {{EMAIL}}) · Date: {{DATE_AU}}\n\n## Active Tasks & Deadlines\n- \n\n## Key Contacts & Passwords/Locations (Do not store secrets here)\n- \n\n## Recurring Weekly Checks\n- ');
 add('ooo-reply','Out-of-Office Auto-Reply',C3,'work','Polite Australian out-of-office email message.',['ooo','leave','email'],
  'Thank you for your email. I am currently out of the office from [Start Date] and will return on [Return Date], with limited access to emails.\n\nFor urgent matters, please contact [Colleague Name] at [Email] or [Phone].\n\nKind regards,\n{{FULL_NAME}}');
 add('flex-work','Flexible Work Request',C3,'letter','Formal request for hybrid, compressed, or flexible hours.',['flexible','wfh','hr'],
  hdr+'[Manager Name]\n[Organisation]\n\nDear [Manager Name],\n\nI am writing to request a flexible work arrangement starting [Date], proposing [days/hours].\n\nThis arrangement supports [productivity / family responsibilities] while ensuring all core deliverables and team meetings remain covered.'+sig);
 add('leave-app','Leave Application',C3,'letter','Simple annual or personal leave request email.',['leave','holiday','work'],
  'Hi [Manager Name],\n\nI would like to request [annual / personal] leave from [Start Date] to [End Date] inclusive, returning on [Return Date].\n\nI will complete a handover for [key tasks] before I finish on [Last Day].\n\nThanks,\n{{FULL_NAME}}');
 add('expense-memo','Expense Reimbursement Memo',C3,'work','Itemised work expense claim summary.',['expenses','reimbursement','finance'],
  '# Expense Reimbursement Claim\nClaimant: {{FULL_NAME}} ({{EMAIL}}) · Date: {{DATE_AU}}\n\n- [Date] — [Description] — $[Amount]\n- Total Claimed: $[Total]\n\nTax invoices attached.');
 add('pd-request','Training & PD Request',C3,'letter','Request approval for a course, workshop, or conference.',['training','pd','course'],
  hdr+'[Manager Name]\n\nDear [Manager Name],\n\nI would like to request approval to attend [Course / Conference Name] on [Date(s)] at a cost of $[Amount].\n\nKey benefits to our team:\n- [Skill or efficiency gain]\n- [Knowledge sharing session on return]'+sig);
 add('client-proposal','Client Proposal',C3,'work','Clean service proposal with deliverables, timeline, and fee.',['proposal','client','consulting'],
  '# Proposal: [Project Title]\nPrepared by: {{FULL_NAME}} ({{EMAIL}} · {{PHONE}})\nDate: {{DATE_AU}}\n\n## Understanding Your Needs\n\n## Proposed Approach & Deliverables\n1. \n2. \n\n## Timeline & Investment\n- Estimated timeframe: [Weeks]\n- Fee: $[Amount] (excl./incl. GST)');
 add('scope-of-work','Scope of Work (SOW)',C3,'work','Define deliverables, assumptions, and sign-off criteria.',['sow','contract','work'],
  '# Scope of Work\nPrepared by: {{FULL_NAME}} · Date: {{DATE_AU}}\n\n## Deliverables\n- \n\n## Assumptions & Exclusions\n- \n\n## Acceptance Criteria\n- ');
 add('risk-log','Risk & Issue Log',C3,'work','Track likelihood, impact, and mitigation owners.',['risk','project','log'],
  '# Project Risk & Issue Log\nUpdated: {{DATE_AU}} by {{FULL_NAME}}\n\n1. Risk: [Description] | Likelihood: [Low/Med/High] | Mitigation: [Action] | Owner: [Name]');
 add('post-review','Post-Implementation Review',C3,'work','What went well, what slipped, and lessons learned.',['retrospective','review','project'],
  '# Post-Implementation Review\nProject: [Name] · Date: {{DATE_AU}} · Author: {{FULL_NAME}}\n\n## What Went Well\n- \n\n## What Could Improve\n- \n\n## Concrete Actions for Next Time\n- ');
 add('exit-notes','Exit Interview Notes',C3,'work','Constructive feedback notes before an exit conversation.',['exit','hr','feedback'],
  '# Exit Interview Preparation\nName: {{FULL_NAME}} · Date: {{DATE_AU}}\n\n## Highlights of My Time Here\n\n## Constructive Suggestions for the Team\n');
 add('linkedin-bio','Professional Bio / About',C3,'prose','Short 3-sentence professional bio for LinkedIn or speaker intros.',['bio','profile','linkedin'],
  '{{FULL_NAME}} is a [role/discipline] based in [City/Region] with [X] years of experience in [industry]. [He/She/They] specialises in [key strengths] and has helped teams deliver [notable outcome]. Outside work, {{FULL_NAME}} enjoys [interest].');

 // 4. Checklists & Planning (20)
 const C4=CATEGORIES[3];
 add('make-list','Make a List (Daily)',C4,'checklist','Simple daily priorities and quick checklist.',['list','todo','daily','tasks'],
  '# Today’s List — {{DATE_AU}}\n\n- [ ] Top priority task\n- [ ] Reply to important messages\n- [ ] Prepare items for tomorrow\n\n## Notes\n');
 add('meal-plan','Weekly Meal Plan & Groceries',C4,'checklist','Plan dinners Monday–Sunday plus grouped grocery list.',['meal','groceries','shopping','food'],
  '# Weekly Meal Plan — {{DATE_AU}}\n- Mon: \n- Tue: \n- Wed: \n- Thu: \n- Fri: \n- Sat: \n- Sun: \n\n## Grocery List\n- Fresh produce: \n- Pantry & dairy: ');
 add('moving-house','Moving House Checklist',C4,'checklist','Utilities, redirection, packing, and bond clean.',['moving','house','rental','checklist'],
  '# Moving House Checklist\nNew Address: {{ADDRESS}} · Date: {{DATE_AU}}\n\n- [ ] Book removalists / van\n- [ ] Connect electricity, gas & NBN\n- [ ] Set up Australia Post mail redirection\n- [ ] Update licence, rego, Medicare & bank\n- [ ] Complete exit condition report & photos');
 add('holiday-pack','Holiday & Packing List',C4,'checklist','Essentials, clothes, meds, and chargers for any trip.',['travel','packing','holiday'],
  '# Packing List — {{DATE_AU}}\n- [ ] ID, cards, Medicare card & tickets\n- [ ] Phone, charger & power bank\n- [ ] Medications & toiletries\n- [ ] Weather-appropriate layers & hat/sunscreen');
 add('bushfire-kit','Bushfire / Emergency Kit',C4,'checklist','Australian emergency grab-and-go kit checklist.',['emergency','bushfire','flood','kit'],
  '# Emergency Grab-and-Go Kit\nHousehold: {{FULL_NAME}} · {{ADDRESS}} · Updated: {{DATE_AU}}\n\n- [ ] Torch, spare batteries & battery radio\n- [ ] First aid kit & essential medications\n- [ ] Copies of ID, insurance & Medicare\n- [ ] 3L water per person, non-perishable snacks\n- [ ] Phone power bank & woollen blanket\n- [ ] Pet carrier, lead & food');
 add('car-service','Car Service & Rego Check',C4,'checklist','Prepare for rego renewal, pink slip, or service.',['car','rego','service'],
  '# Car Service & Rego Checklist\nDate: {{DATE_AU}} · Owner: {{FULL_NAME}}\n\n- [ ] Tyre tread & pressure checked\n- [ ] Wipers, lights & fluids checked\n- [ ] CTP Green Slip & comprehensive insurance current\n- [ ] Service logbook in glovebox');
 add('ato-tax','Tax Time (ATO) Checklist',C4,'checklist','Gather income statements, deductions, and private health info.',['tax','ato','finance'],
  '# Tax Time Checklist (ATO)\nName: {{FULL_NAME}} · Date: {{DATE_AU}}\n\n- [ ] Income statements finalised in myGov\n- [ ] Bank interest & dividend statements\n- [ ] Work-from-home hours log & receipts\n- [ ] Private health insurance statement\n- [ ] Charity DGR donation receipts');
 add('end-of-lease','End-of-Lease Clean',C4,'checklist','Room-by-room bond clean checklist.',['cleaning','bond','lease'],
  '# End-of-Lease Cleaning Checklist\nProperty: {{ADDRESS}} · Date: {{DATE_AU}}\n\n- [ ] Oven, rangehood & cupboards wiped\n- [ ] Bathroom tiles, grout & exhaust fan\n- [ ] Windows, tracks & skirting boards\n- [ ] Carpets steam-cleaned (keep receipt)\n- [ ] Lawns mowed & bins emptied');
 add('event-planner','Event & Party Planner',C4,'checklist','Guest list, catering, timeline, and supplies.',['party','event','planner'],
  '# Event Planner\nHost: {{FULL_NAME}} ({{PHONE}}) · Date: {{DATE_AU}}\n\n## Guests & RSVPs\n- \n\n## Food, Drinks & Dietary Needs\n- \n\n## Run Sheet\n- ');
 add('home-maint','Seasonal Home Maintenance',C4,'checklist','Gutters, smoke alarms, and seals before storm or fire season.',['home','maintenance','safety'],
  '# Seasonal Home Maintenance\nAddress: {{ADDRESS}} · Checked: {{DATE_AU}}\n\n- [ ] Test smoke alarms & replace batteries\n- [ ] Clear gutters & downpipes\n- [ ] Clean air-con filters\n- [ ] Check hoses & outdoor taps');
 add('school-prep','School Term Prep',C4,'checklist','Uniforms, stationery, and lunchbox prep.',['school','term','kids'],
  '# School Term Prep — {{DATE_AU}}\n\n- [ ] Uniforms & shoes labelled\n- [ ] Stationery & library bag packed\n- [ ] Excursion forms & bus pass ready');
 add('pet-care','Pet Care & Vet Checklist',C4,'checklist','Vaccinations, microchip details, and parasite schedule.',['pet','vet','dog','cat'],
  '# Pet Care Log\nOwner: {{FULL_NAME}} ({{PHONE}}) · Updated: {{DATE_AU}}\n\n- Microchip #: \n- Annual vaccination due: \n- Flea/worming next due: ');
 add('baby-bag','Baby / Toddler Outing Bag',C4,'checklist','Nappies, spare clothes, snacks, and sun hat.',['baby','toddler','bag'],
  '# Outing Bag Checklist\n- [ ] Nappies, wipes & change mat\n- [ ] Spare outfit & sun hat\n- [ ] Bottle / water & snacks\n- [ ] Favourite comforter');
 add('camping-gear','Camping Gear Checklist',C4,'checklist','Tent, sleep system, camp kitchen, and safety gear.',['camping','outdoors','gear'],
  '# Camping Gear — {{DATE_AU}}\n- [ ] Tent, pegs, mallet & tarp\n- [ ] Sleeping bags, mats & pillows\n- [ ] Stove, gas, lighter, esky & water\n- [ ] Headlamps, mozzie spray & first aid');
 add('first-aid-inv','First Aid Kit Inventory',C4,'checklist','Restock bandages, antiseptic, and expiry dates.',['first aid','safety','health'],
  '# First Aid Kit Check — {{DATE_AU}}\n- [ ] Adhesive strips & sterile gauze\n- [ ] Saline, antiseptic & burn gel\n- [ ] Compression bandage & tweezers\n- [ ] Check expiry dates');
 add('digital-audit','Digital Backup & Account Audit',C4,'checklist','Quarterly backup check for photos, drafts, and 2FA.',['backup','security','digital'],
  '# Digital Backup Audit — {{DATE_AU}}\n- [ ] Export WattleWrite JSON backup\n- [ ] Back up family photos to external drive\n- [ ] Verify 2FA recovery codes stored safely');
 add('reno-scope','Renovation Scope Checklist',C4,'checklist','Room measurements, quotes, and council/strata approvals.',['renovation','quotes','home'],
  '# Renovation Scope\nProperty: {{ADDRESS}} · Date: {{DATE_AU}}\n\n- [ ] Measurements & photos taken\n- [ ] 3 written quotes compared\n- [ ] Council / strata approval checked');
 add('new-job-week1','New Job First Week',C4,'checklist','Questions to ask, people to meet, and setup notes.',['job','career','first week'],
  '# New Job — Week 1 ({{DATE_AU}})\n- [ ] Superannuation & TFN forms submitted\n- [ ] Key team rituals & meeting times noted\n- [ ] Clarify 30-day priorities with manager');
 add('volunteer-roster','Volunteer Roster Checklist',C4,'checklist','Shift times, briefing notes, and sign-in.',['volunteer','roster','community'],
  '# Volunteer Roster — {{DATE_AU}}\nCoordinator: {{FULL_NAME}} ({{PHONE}})\n- [ ] Shift leads confirmed\n- [ ] First aid & sign-in sheet ready');
 add('weekend-errands','Weekend Errands List',C4,'checklist','Group local errands by suburb to save trips.',['errands','weekend','list'],
  '# Weekend Errands — {{DATE_AU}}\n- [ ] Hardware / garden\n- [ ] Pharmacy / groceries\n- [ ] Post office / returns');

 // 5. Journals & Reflection (20)
 const C5=CATEGORIES[4];
 add('journal-daily','Daily Journal',C5,'journal','Reflect on highlights, thoughts, gratitude, and tomorrow.',['journal','daily','reflection'],
  '# {{DATE_AU}}\n\n## Highlights\nWhat stood out today?\n\n## Reflections\nWhat is on my mind right now?\n\n## Gratitude\n- \n- \n\n## Tomorrow’s Small Step\n');
 add('morning-pages','Morning Pages',C5,'journal','Unfiltered morning brain-dump to clear your head.',['morning','journal','writing'],
  '# Morning Pages — {{DATE_AU}}\n\nRight now I am feeling…\n\nToday would feel successful if…\n');
 add('evening-winddown','Evening Wind-Down',C5,'journal','Close the day calmly and park tomorrow’s tasks.',['evening','sleep','reflection'],
  '# Evening Wind-Down — {{DATE_AU}}\n\n- One thing that went well today: \n- One thing I can let go of tonight: \n- First small task for tomorrow: ');
 add('gratitude-log','Gratitude Log',C5,'journal','Three specific things you appreciated today.',['gratitude','mindfulness'],
  '# Gratitude Log — {{DATE_AU}}\n1. \n2. \n3. ');
 add('mood-checkin','Mood & Energy Check-In',C5,'journal','Quick check on energy, stress, and what you need.',['mood','wellbeing','checkin'],
  '# Check-In — {{DATE_AU}}\n- Energy (1–10): \n- Main feeling word: \n- What would help right now (rest, water, walk, chat)? ');
 add('weekly-review','Weekly Review & Reset',C5,'journal','Celebrate wins, clear loose ends, and set 3 priorities.',['weekly','review','planning'],
  '# Weekly Review — {{DATE_AU}}\n\n## Wins & Progress\n- \n\n## Loose Ends to Clear\n- \n\n## Top 3 Priorities for Next Week\n1. \n2. \n3. ');
 add('monthly-goals','Monthly Goals & Wins',C5,'journal','Monthly check-in on health, work, and personal projects.',['monthly','goals'],
  '# Monthly Reflection — {{DATE_AU}}\n\n## What I Achieved\n\n## Focus for Next Month\n');
 add('book-notes','Reading & Book Notes',C5,'journal','Capture key ideas, favourite quotes, and takeaways.',['books','reading','notes'],
  '# Book Notes\nTitle & Author: \nFinished: {{DATE_AU}}\n\n## Key Ideas\n- \n\n## Favourite Quote\n> ');
 add('film-review','Film & TV Review',C5,'journal','Record what worked, rating, and spoiler notes.',['film','movie','review'],
  '# Film / Series Review\nTitle: \nWatched on: {{DATE_AU}}\nRating: /5\n\n## What Worked\n\n## Who Might Enjoy It\n');
 add('travel-diary','Travel & Road Trip Diary',C5,'journal','Places visited, best coffee/food stops, and memories.',['travel','roadtrip','diary'],
  '# Travel Diary — {{DATE_AU}}\nLocation: \n\n## Today’s Route & Stops\n\n## Memorable Moment\n');
 add('freewrite','Creative Freewrite',C5,'journal','10-minute timed freewrite without editing.',['creative','freewrite'],
  '# Freewrite — {{DATE_AU}}\n\nStart writing and keep the cursor moving for 10 minutes…\n');
 add('idea-capture','Dream & Idea Capture',C5,'journal','Jot down fleeting ideas before they disappear.',['ideas','notes'],
  '# Idea Capture — {{DATE_AU}}\n- Core spark: \n- Why it matters: \n- Tiny next experiment: ');
 add('grounding-log','Mindfulness & Grounding',C5,'journal','5-4-3-2-1 sensory grounding exercise.',['calm','mindfulness','grounding'],
  '# Grounding — {{DATE_AU}}\n- 5 things I can see: \n- 4 things I can feel: \n- 3 things I can hear: \n- 2 things I can smell: \n- 1 slow breath.');
 add('habit-reflection','Habit Streak Reflection',C5,'journal','Notice what makes a habit stick without guilt.',['habits','reflection'],
  '# Habit Check — {{DATE_AU}}\n- Habit: \n- What made it easier this week: \n- Small tweak for tomorrow: ');
 add('family-moments','Family Moments Log',C5,'journal','Save funny quotes and milestones from family life.',['family','memories'],
  '# Family Moments — {{DATE_AU}}\n\n- Who & what happened: \n');
 add('garden-log','Garden & Weather Log',C5,'journal','Track planting dates, rainfall, and seasonal blooms.',['garden','weather','australia'],
  '# Garden Log — {{DATE_AU}}\n- Weather / rainfall: \n- Planted or pruned: \n- Next job: ');
 add('walk-log','Fitness & Walk Log',C5,'journal','Simple log of walks, swims, or movement.',['fitness','walk','health'],
  '# Movement Log — {{DATE_AU}}\n- Activity & duration: \n- How I felt after: ');
 add('budget-reflection','Budget & Spending Check',C5,'journal','Non-judgemental check on spending aligned with values.',['budget','money','reflection'],
  '# Money Check-In — {{DATE_AU}}\n- Best-value spend this week: \n- Subscription or habit to pause: ');
 add('year-review','Year-in-Review Letter',C5,'journal','Annual reflection letter to yourself.',['year','reflection','letter'],
  '# Year in Review — {{DATE_AU}}\nDear {{FULL_NAME}},\n\n## Moments I Want to Remember\n\n## What I Learned About Myself\n');
 add('values-check','Values & Priorities Check',C5,'journal','Check whether your calendar matches your core values.',['values','priorities'],
  '# Priorities Check — {{DATE_AU}}\n- Top 3 values right now: \n- One commitment to say no to: ');

 // 6. Outlines & Study (20)
 const C6=CATEGORIES[5];
 add('doc-outline','Document Outline',C6,'outline','Clean numbered outline with headings for fast navigation.',['outline','structure','headings'],
  '# Document Title\nAuthor: {{FULL_NAME}} · {{DATE_AU}}\n\n## 1. Purpose\nState the main objective in one sentence.\n\n## 2. Background\nKey context and decisions so far.\n\n## 3. Key Points\n- Point A\n- Point B\n- Point C\n\n## 4. Next Actions\n- Owner and due date');
 add('peel-essay','Essay Outline (PEEL)',C6,'outline','Point, Evidence, Explanation, Link paragraph planner.',['essay','study','peel','uni'],
  '# Essay Plan\nTopic: [Prompt] · {{FULL_NAME}} · {{DATE_AU}}\n\n## Thesis Statement\n\n## Body Paragraph 1 (PEEL)\n- Point: \n- Evidence: \n- Explanation: \n- Link: \n\n## Body Paragraph 2 (PEEL)\n- Point: \n\n## Conclusion\nRestate thesis and broader significance.');
 add('lit-review','Literature Review Outline',C6,'outline','Group sources by theme rather than one-by-one summaries.',['research','literature','academic'],
  '# Literature Review Outline\nResearch Question: \n\n## Theme 1: [Consensus]\n- Key studies & findings:\n\n## Theme 2: [Debates / Gaps]\n- Contrasting views:\n\n## Synthesis & Gap Addressed\n');
 add('research-prop','Research Proposal',C6,'outline','Aim, significance, methodology, and ethics considerations.',['research','proposal','academic'],
  '# Research Proposal\nAuthor: {{FULL_NAME}} ({{EMAIL}}) · {{DATE_AU}}\n\n## 1. Research Question\n## 2. Significance\n## 3. Methodology\n## 4. Ethics & Timeline');
 add('speech-outline','Speech / Presentation Outline',C6,'outline','Hook, 3 core messages, story, and memorable close.',['speech','presentation','talk'],
  '# Presentation Outline\nSpeaker: {{FULL_NAME}} · {{DATE_AU}}\n\n## Opening Hook (30 sec)\n\n## 3 Key Messages\n1. \n2. \n3. \n\n## Closing Call to Action\n');
 add('video-script','Podcast / Video Script',C6,'outline','Intro, talking points, cues, and outro.',['podcast','video','script'],
  '# Episode Script\nHost: {{FULL_NAME}} · {{DATE_AU}}\n\n## Intro Hook\n## Segment 1\n## Segment 2\n## Outro & Links');
 add('lesson-plan','Workshop / Lesson Plan',C6,'outline','Learning outcomes, timing, and materials.',['teaching','workshop','lesson'],
  '# Lesson Plan\nFacilitator: {{FULL_NAME}} · {{DATE_AU}}\n\n## Learning Outcomes\n- \n\n## Timing & Activities\n- 0–10 min: Warm-up\n- 10–35 min: Core activity\n- 35–45 min: Wrap-up');
 add('chapter-outline','Book Chapter Outline',C6,'outline','Plan scenes, tension, and chapter ending hook.',['book','novel','chapter'],
  '# Chapter [Number]: [Working Title]\n\n- POV & Setting: \n- Chapter Goal: \n- Turning Point: \n- Closing Hook: ');
 add('case-study','Case Study Analysis',C6,'outline','Problem, options evaluated, recommendation, and risks.',['case study','analysis'],
  '# Case Study Analysis\nAuthor: {{FULL_NAME}} · {{DATE_AU}}\n\n## Core Problem\n## Options Evaluated\n## Recommendation & Implementation');
 add('lab-report','Lab / Practical Report',C6,'outline','Aim, hypothesis, method, results, and discussion.',['science','lab','report'],
  '# Practical Report\nName: {{FULL_NAME}} · {{DATE_AU}}\n\n## Aim & Hypothesis\n## Method\n## Results & Observations\n## Discussion & Conclusion');
 add('exec-summary','Executive Summary',C6,'outline','One-page brief for busy decision makers.',['executive','summary','brief'],
  '# Executive Summary\nPrepared by: {{FULL_NAME}} · {{DATE_AU}}\n\n## Bottom Line Up Front\n\n## Key Findings\n- \n\n## Recommended Decision\n');
 add('policy-brief','Policy Brief',C6,'outline','Issue context, evidence, options, and Australian policy recommendation.',['policy','government','brief'],
  '# Policy Brief\nAuthor: {{FULL_NAME}} · {{DATE_AU}}\n\n## Issue Summary\n## Current Policy Context\n## Options & Trade-Offs\n## Recommendation');
 add('pros-cons','Comparative Pros & Cons',C6,'outline','Weigh two options side by side clearly.',['decision','comparison','pros'],
  '# Decision Comparison — {{DATE_AU}}\n\n## Option A: [Name]\n- Pros: \n- Cons: \n\n## Option B: [Name]\n- Pros: \n- Cons: \n\n## Decision\n');
 add('five-whys','Root Cause Analysis (5 Whys)',C6,'outline','Dig past symptoms to find the underlying process fix.',['root cause','5 whys','quality'],
  '# 5 Whys Analysis — {{DATE_AU}}\nProblem Statement: \n1. Why? \n2. Why? \n3. Why? \n4. Why? \n5. Why? \n\n## Root Fix\n');
 add('swot','SWOT Analysis',C6,'outline','Strengths, Weaknesses, Opportunities, and Threats.',['swot','strategy'],
  '# SWOT Analysis — {{DATE_AU}}\nSubject: \n- Strengths: \n- Weaknesses: \n- Opportunities: \n- Threats: ');
 add('argument-map','Argument & Counterargument',C6,'outline','Test your main claim against the strongest objection.',['essay','debate','argument'],
  '# Argument Map\nClaim: \n- Supporting evidence: \n- Strongest counterargument: \n- Rebuttal: ');
 add('study-schedule','Study Revision Schedule',C6,'outline','Spaced-repetition study blocks leading up to exams.',['study','exam','schedule'],
  '# Revision Plan — {{DATE_AU}}\n- Subject 1: \n- Subject 2: \n- Practice papers due: ');
 add('cornell-notes','Lecture Notes (Cornell)',C6,'outline','Cues on top, detailed notes, and 2-sentence summary.',['notes','lecture','cornell'],
  '# Lecture Notes: [Subject]\nDate: {{DATE_AU}}\n\n## Key Questions / Cues\n- \n\n## Notes\n- \n\n## 2-Sentence Summary\n');
 add('formula-sheet','Exam Prep Key Concepts',C6,'outline','High-yield definitions and formulas on one page.',['exam','revision','study'],
  '# Key Concepts Summary — {{DATE_AU}}\nTopic: \n- Definition / Formula 1: \n- Common pitfalls to watch: ');
 add('group-plan','Group Assignment Plan',C6,'outline','Divide sections, set internal deadlines, and agree on tone.',['group','uni','assignment'],
  '# Group Assignment Plan\nCoordinator: {{FULL_NAME}} ({{EMAIL}}) · {{DATE_AU}}\n\n## Section Owners & Due Dates\n- \n\n## Final Merge & Proofread Date\n');

 // 7. Consumer, Legal & Housing (20)
 const C7=CATEGORIES[6];
 add('lease-renewal','Lease Renewal Request',C7,'letter','Request a fixed-term or periodic lease renewal.',['lease','rental','housing'],
  hdr+'[Property Manager]\n[Agency]\n\nDear [Name],\n\nRe: Lease Renewal — {{ADDRESS}}\n\nMy current lease ends on [Date], and I would love to renew for another [12 months]. Please let me know the proposed terms.'+sig);
 add('bond-followup','Bond Return Follow-Up',C7,'letter','Polite follow-up on rental bond release.',['bond','rental','housing'],
  hdr+'[Property Manager]\n\nDear [Name],\n\nRe: Bond Release — {{ADDRESS}}\n\nWe returned the keys on [Date] and completed the exit clean. Could you please confirm the bond release has been lodged?'+sig);
 add('fair-trading','Fair Trading Complaint',C7,'letter','Escalate an unresolved consumer issue to state Fair Trading.',['fair trading','consumer','complaint'],
  hdr+'NSW / VIC / QLD Fair Trading\n\nRe: Consumer Complaint against [Business Name]\n\nSummary of purchase, fault, and attempts to resolve directly: [Details].'+formalSig);
 add('acl-refund','Faulty Product Refund (ACL)',C7,'letter','Assert Australian Consumer Law rights for a major fault.',['acl','refund','warranty'],
  hdr+'[Store / Manufacturer]\n\nUnder the Australian Consumer Law, [Product] failed within [timeframe] and constitutes a major failure. I request a full refund to my original payment method.'+formalSig);
 add('airline-claim','Travel Delay / Refund Claim',C7,'letter','Request compensation or refund for a cancelled flight.',['airline','travel','refund'],
  hdr+'Customer Relations\n[Airline Name]\nBooking Ref: [Ref]\n\nFlight [Number] on [Date] was [cancelled / delayed]. Please confirm my [refund / accommodation reimbursement].'+formalSig);
 add('tio-complaint','Telco / NBN Complaint (TIO)',C7,'letter','Formal telco complaint referencing TIO escalation if unresolved.',['nbn','telco','tio'],
  hdr+'Complaints Team\n[Provider Name]\nAccount #: [Number]\n\nMy NBN/mobile service has been [faulty / overbilled] since [Date]. If not resolved within 10 business days, I will escalate to the Telecommunications Industry Ombudsman (TIO).'+formalSig);
 add('utility-hardship','Energy / Utility Hardship Request',C7,'letter','Request a payment plan or hardship support from an energy retailer.',['energy','electricity','hardship'],
  hdr+'Customer Support Team\n[Retailer Name]\nAccount #: [Number]\n\nI am experiencing temporary financial difficulty and would like to arrange an affordable payment plan and check eligibility for state energy concessions.'+sig);
 add('insurance-nego','Insurance Renewal Review',C7,'letter','Ask your insurer to match a competitor quote on renewal.',['insurance','renewal','save'],
  'Hi [Insurer] Team,\n\nMy renewal for Policy #[Number] increased to $[Amount]. I have a comparable quote for $[Lower Amount]. Could you review my premium so I can stay with you?\n\nRegards,\n{{FULL_NAME}} ({{PHONE}})');
 add('warranty-claim','Warranty Claim Letter',C7,'letter','Formal manufacturer warranty claim.',['warranty','repair'],
  hdr+'Warranty Department\n[Brand]\nSerial #: [Serial]\n\nPurchased on [Date]. Fault description: [Details]. Please advise authorised repairer.'+formalSig);
 add('strata-parking','Strata Parking / Noise Note',C7,'letter','Log a strata by-law breach constructively.',['strata','noise','parking'],
  hdr+'Strata Manager\n\nRe: By-law Enquiry — [Building]\n\nPlease note recurring [visitor parking / late-night noise] on [dates].'+sig);
 add('quote-request','Tradesperson Quote Request',C7,'letter','Request an itemised written quote for home work.',['tradie','quote','home'],
  'Hi [Name / Business],\n\nCould you please provide an itemised written quote for [job description] at {{ADDRESS}}?\n\nPreferred inspection times: [Days/Times].\n\nThanks,\n{{FULL_NAME}}\n{{PHONE}}');
 add('contractor-scope','Contractor Scope Agreement',C7,'outline','Simple plain-English job scope before work starts.',['contractor','scope','agreement'],
  '# Agreed Scope of Work — {{DATE_AU}}\nClient: {{FULL_NAME}} ({{ADDRESS}})\nContractor: [Business & ABN]\n\n- Work included: \n- Materials supplied by: \n- Total price (incl. GST): $\n- Expected completion: ');
 add('iou-record','Simple Personal Loan Record',C7,'outline','Clear written record of a personal loan between family or friends.',['loan','iou','record'],
  '# Personal Loan Record — {{DATE_AU}}\nLender: {{FULL_NAME}}\nBorrower: [Name]\nAmount: $[Amount]\nRepayment plan: [Details]\nSigned: ______________________');
 add('sharehouse-rules','Sharehouse Rules & Bills',C7,'outline','Agree on bill splits, cleaning, and quiet hours.',['sharehouse','bills','house'],
  '# Sharehouse Agreement — {{ADDRESS}}\nUpdated: {{DATE_AU}}\n- Rent & bills split: \n- Cleaning roster: \n- Quiet hours & guests: ');
 add('nhw-note','Neighbourhood Watch Note',C7,'letter','Share non-urgent street safety updates with neighbours.',['neighbourhood','safety'],
  'Hi neighbours,\n\nQuick heads-up from {{ADDRESS}}: [describe observation]. Police Assistance Line is 131 444 for non-emergencies.\n\nStay safe,\n{{FULL_NAME}}');
 add('lost-property','Lost Property Report',C7,'outline','Item description, location, and contact details.',['lost','property'],
  '# Lost Property Details — {{DATE_AU}}\nOwner: {{FULL_NAME}} ({{PHONE}} · {{EMAIL}})\nItem lost: [Description]\nWhere & when last seen: ');
 add('app12-privacy','Privacy Data Access Request (APP 12)',C7,'letter','Request personal information held under Australian Privacy Principle 12.',['privacy','oaic','data'],
  hdr+'Privacy Officer\n[Organisation]\n\nUnder Australian Privacy Principle 12 of the Privacy Act 1988, I request a copy of the personal information you hold about me ({{FULL_NAME}}, {{EMAIL}}).'+formalSig);
 add('do-not-contact','Unsubscribe / Stop Contact Notice',C7,'letter','Formal request to remove your details from marketing lists.',['spam','privacy','unsubscribe'],
  hdr+'Privacy / Marketing Team\n[Organisation]\n\nPlease remove {{EMAIL}} and {{PHONE}} from all marketing lists under the Spam Act 2003 and confirm within 5 business days.'+formalSig);
 add('car-sale-receipt','Private Vehicle Bill of Sale',C7,'outline','Receipt for a private car sale in Australia.',['car','sale','receipt'],
  '# Private Motor Vehicle Receipt — {{DATE_AU}}\nSeller: {{FULL_NAME}} ({{ADDRESS}})\nBuyer: [Name & Licence #]\nVehicle: [Make/Model/Year] · Rego: [Plate] · VIN: [VIN]\nSale Price: $[Amount] (sold as inspected, without statutory warranty unless stated).');
 add('pet-sit-agree','Pet Sitting Agreement',C7,'outline','Dates, feeding, vet authorisation, and emergency contact.',['pet','sitting','agreement'],
  '# Pet Sitting Instructions — {{DATE_AU}}\nOwner: {{FULL_NAME}} ({{PHONE}})\nAddress: {{ADDRESS}}\nVet: [Clinic & Phone]\nFeeding & walks: ');

 // 8. Community, Clubs & School (20)
 const C8=CATEGORIES[7];
 add('pc-minutes','P&C / School Committee Minutes',C8,'work','Structured minutes for school P&C or parent groups.',['school','pc','minutes'],
  '# P&C Meeting Minutes — {{DATE_AU}}\nChair: [Name] · Secretary: {{FULL_NAME}}\n\n## Principal’s Report\n## Treasurer’s Balance\n## Fundraising & Motions Passed\n');
 add('club-newsletter','Sports Club Newsletter',C8,'prose','Friendly weekend wrap-up, fixture times, and volunteer shout-outs.',['sport','club','newsletter'],
  '# [Club Name] Weekly Wrap — {{DATE_AU}}\n\n## Weekend Results\n## Upcoming Fixtures\n## Volunteer Thank You\n');
 add('vol-thanks','Volunteer Thank You Note',C8,'letter','Warm appreciation note for community volunteers.',['volunteer','thanks'],
  'Dear [Name],\n\nThank you for giving your time to [Event / Club] on [Date]. Community groups run on people like you, and your help made the day a huge success.\n\nWarm regards,\n{{FULL_NAME}}');
 add('fundraising-appeal','Fundraising Appeal Letter',C8,'letter','Local club or school fundraising request to businesses.',['fundraising','donation','club'],
  hdr+'[Business Name]\n\nDear [Name],\n\n[Club / School Name] is raising funds for [specific equipment or programme]. Any prize or sponsorship contribution would be gratefully acknowledged in our newsletter.'+sig);
 add('grant-summary','Grant Application Summary',C8,'outline','Clear community grant pitch: need, budget, and community benefit.',['grant','community','funding'],
  '# Grant Application Summary\nApplicant: {{FULL_NAME}} ({{EMAIL}}) · {{DATE_AU}}\nProject: [Title] · Amount Requested: $[Amount]\n\n## Community Need\n## Project Activities & Budget\n## Measurable Outcomes');
 add('event-risk','Community Event Risk Plan',C8,'outline','Identify hazards, first aid, and weather backups.',['event','whs','risk'],
  '# Event Risk Assessment — {{DATE_AU}}\nOrganiser: {{FULL_NAME}} ({{PHONE}})\n- Weather / heat plan: \n- First aid & emergency access: \n- Food safety / allergens: ');
 add('venue-hire','Venue Hire Request',C8,'letter','Enquire about hiring a community hall or oval.',['venue','hall','booking'],
  hdr+'Venue Bookings\n[Council / Hall Committee]\n\nI would like to enquire about hiring [Venue] on [Date] from [Time] to [Time] for [Event]. Please advise rates and public liability requirements.'+sig);
 add('wwcc-log','WWCC / Blue Card Register',C8,'checklist','Track volunteer Working With Children Check expiry dates.',['wwcc','volunteer','compliance'],
  '# WWCC / Screening Register — {{DATE_AU}}\nMaintained by: {{FULL_NAME}}\n- [Volunteer Name] — [WWCC #] — [Expiry Date]');
 add('coach-welcome','Coach / Team Welcome Email',C8,'letter','Season welcome email with training times and expectations.',['sport','coach','team'],
  'Hi families,\n\nWelcome to the [Season] season! Training is on [Day/Time] at [Oval]. Please bring a water bottle, boots, and shin pads.\n\nCheers,\n{{FULL_NAME}} ({{PHONE}})');
 add('canteen-roster','Canteen / BBQ Roster',C8,'checklist','Simple shift roster for Saturday sport.',['canteen','roster','sport'],
  '# Saturday Canteen Roster — {{DATE_AU}}\nCoordinator: {{FULL_NAME}}\n- 8:00–10:00: \n- 10:00–12:00: \n- 12:00–2:00: ');
 add('excursion-note','Excursion Permission Note',C8,'letter','Parent permission and emergency contact slip.',['school','excursion'],
  'I give permission for [Student Name] to attend [Excursion] on [Date].\nParent/Carer: {{FULL_NAME}} · Phone: {{PHONE}}\nMedical notes: ');
 add('teacher-card','Teacher Thank You Card',C8,'letter','End-of-year thank you message for a teacher or educator.',['teacher','thanks','school'],
  'Dear [Teacher Name],\n\nThank you for your patience, encouragement, and care for [Student Name] this year. We wish you a restful summer break!\n\nWarmly,\n{{FULL_NAME}}');
 add('street-party','Neighbourhood Street Party Flyer',C8,'prose','Friendly invite for neighbours to bring a plate.',['community','neighbours','flyer'],
  '# Street Catch-Up!\nWhen: [Day, Date, Time]\nWhere: [Street / Park]\nBring: A chair and a small plate to share.\nRSVP: {{FULL_NAME}} on {{PHONE}}');
 add('book-club','Book Club Discussion Guide',C8,'outline','5 starter questions for any book club night.',['book club','discussion'],
  '# Book Club Notes — {{DATE_AU}}\nBook: [Title]\n1. Which character stayed with you most?\n2. Did the ending feel earned?\n3. What would you ask the author?');
 add('agm-notice','AGM Notice & Agenda',C8,'work','Formal notice of Annual General Meeting for an incorporated association.',['agm','committee','minutes'],
  '# Notice of Annual General Meeting\nDate: {{DATE_AU}} · Secretary: {{FULL_NAME}}\n\n1. Attendance & apologies\n2. Previous AGM minutes\n3. President & Treasurer reports\n4. Election of office bearers');
 add('treasurer-sum','Committee Treasurer Summary',C8,'work','Monthly cash-at-bank, income, and upcoming bills.',['treasurer','finance','club'],
  '# Treasurer’s Report — {{DATE_AU}}\nPrepared by: {{FULL_NAME}}\n- Opening balance: $\n- Income: $\n- Expenses: $\n- Closing balance: $');
 add('sponsorship','Sponsorship Proposal',C8,'letter','Offer local business signage and newsletter recognition.',['sponsor','club','community'],
  hdr+'[Business Owner]\n\nWe invite [Business Name] to partner with [Club] for the upcoming season. Packages start at $[Amount] and include [benefits].'+sig);
 add('new-member','New Member Welcome Pack',C8,'prose','Warm welcome explaining club communication and key dates.',['welcome','club','member'],
  '# Welcome to [Club Name]!\nWe are thrilled to have you join us. Key contacts: {{FULL_NAME}} ({{EMAIL}}).');
 add('roster-swap','Roster Swap Request',C8,'letter','Polite message to swap a volunteer or work shift.',['roster','shift','swap'],
  'Hi team,\n\nIs anyone able to swap my [Day, Time] shift with me? Happy to cover a shift for you next week.\n\nThanks,\n{{FULL_NAME}} ({{PHONE}})');
 add('feedback-survey','Community Feedback Questions',C8,'outline','Short 5-question survey to gather member feedback.',['survey','feedback','community'],
  '# Member Feedback — {{DATE_AU}}\n1. What did you enjoy most?\n2. What one thing could we improve?\n3. Would you recommend us to a friend?');

 // 9. Prose & Creative Writing (20)
 const C9=CATEGORIES[8];
 add('short-story','Short Story Starter',C9,'prose','Opening hook, character want, and setting sketch.',['story','fiction','creative'],
  '# [Working Story Title]\nBy {{FULL_NAME}} · {{DATE_AU}}\n\n## Opening Hook\n[Start in the middle of a moment or sensory detail.]\n\n## Core Tension\nWhat does the protagonist want, and what stands in the way?\n');
 add('character-sheet','Character Profile Sheet',C9,'prose','Voice, flaw, motivation, and backstory.',['character','fiction','writing'],
  '# Character Profile\nName: \nAge & Role: \nWhat they want most: \nWhat they fear: \nSpeech quirks / mannerisms: ');
 add('world-note','World-Building Note',C9,'prose','Rules, geography, culture, and sensory atmosphere.',['worldbuilding','fiction'],
  '# Setting / World Note — {{DATE_AU}}\nPlace: \nClimate & Landscape: \nLocal Customs & Tension: ');
 add('scene-beat','Scene Beat Sheet',C9,'prose','Goal, conflict, and outcome for a single scene.',['scene','fiction','beats'],
  '# Scene Beat Sheet\n- POV Character: \n- Scene Goal: \n- Obstacle / Twist: \n- Emotional shift by the end: ');
 add('flash-fiction','Flash Fiction (300-word frame)',C9,'prose','Tight beginning, turn, and resonant final line.',['flash fiction','short story'],
  '# Flash Fiction Draft — {{DATE_AU}}\n\n[Paragraph 1: Establish character and setting in 2 sentences.]\n\n[Paragraph 2: Introduce the unexpected turn.]\n\n[Paragraph 3: Land on a sharp, memorable final image.]');
 add('memoir-vignette','Memoir / Family History',C9,'prose','Capture a vivid personal or family memory.',['memoir','family','story'],
  '# Memory Vignette — {{DATE_AU}}\nAuthor: {{FULL_NAME}}\n\n## Where We Were\n## What I Remember Seeing & Hearing\n## Why It Still Matters Today\n');
 add('personal-essay','Personal Essay Draft',C9,'prose','Blend personal story with a broader observation.',['essay','creative nonfiction'],
  '# [Essay Title]\nBy {{FULL_NAME}} · {{DATE_AU}}\n\n## The Moment That Sparked This\n## The Bigger Question\n## Where I Land Now\n');
 add('op-ed','Opinion / Op-Ed Piece',C9,'prose','Punchy 600-word opinion article with clear stance.',['opinion','article','journalism'],
  '# [Headline]\nBy {{FULL_NAME}} · {{DATE_AU}}\n\n## News Hook (First 50 words)\n## Main Argument & Evidence\n## Call to Action\n');
 add('blog-post','Blog Post Draft',C9,'prose','Reader-friendly structure with scannable subheadings.',['blog','article','writing'],
  '# [Clear, Honest Title]\nBy {{FULL_NAME}} · {{DATE_AU}}\n\n## Why This Matters\n## 3 Practical Takeaways\n1. \n2. \n3. \n\n## Over to You\n');
 add('newsletter-ed','Newsletter Edition',C9,'prose','Warm intro, main story, and 3 curated links.',['newsletter','email'],
  '# [Newsletter Name] — {{DATE_AU}}\n\nHello friends,\n\n## Main Note\n\n## Three Things Worth Sharing\n- \n- \n- \n\nUntil next time,\n{{FULL_NAME}}');
 add('brand-story','Product / Service Story',C9,'prose','Explain who you help, the problem, and your values.',['story','business','copywriting'],
  '# Our Story\nContact: {{FULL_NAME}} ({{EMAIL}})\n- Who we help: \n- Why we started: \n- What makes our approach different: ');
 add('eulogy','Eulogy / Tribute Speech',C9,'prose','Honour a loved one with warmth, stories, and gratitude.',['eulogy','speech','tribute'],
  '# Tribute for [Name]\nDelivered by {{FULL_NAME}} · {{DATE_AU}}\n\nThank you all for being here today to remember [Name].\n\n[Share 2–3 specific stories that show their humour, kindness, and character.]\n\nWe will carry [Name] with us in [specific way].');
 add('wedding-toast','Wedding / Milestone Toast',C9,'prose','Warm, funny, and heartfelt 3-minute speech.',['wedding','speech','toast'],
  '# Toast for [Names] — {{DATE_AU}}\n\nGood evening everyone! For those who don’t know me, I’m {{FULL_NAME}}.\n\n[Warm opening story + what you admire about the couple + raise a glass.]');
 add('birthday-speech','Birthday Speech',C9,'prose','Short celebratory speech with a warm toast.',['birthday','speech'],
  '# Happy Birthday [Name]!\nBy {{FULL_NAME}} · {{DATE_AU}}\n\n- Favourite memory together: \n- Wish for the year ahead: \n- Cheers!');
 add('poem-draft','Poem / Verse Draft',C9,'prose','Clean space for stanzas, imagery, and rhythm.',['poem','poetry','creative'],
  '# [Poem Title]\nBy {{FULL_NAME}} · {{DATE_AU}}\n\n[Stanza 1]\n\n[Stanza 2]\n');
 add('dialogue-scene','Dialogue Practice Scene',C9,'prose','Two characters talking at cross-purposes.',['dialogue','fiction'],
  '# Dialogue Scene — {{DATE_AU}}\n“First line,” [Name] said.\n“[Reply],”\n');
 add('setting-sketch','Descriptive Setting Sketch',C9,'prose','Use all five senses to bring a place to life.',['setting','description','prose'],
  '# Place Sketch — {{DATE_AU}}\n- Sight & light: \n- Sounds: \n- Smells & texture: ');
 add('podcast-intro','Podcast Intro & Outro',C9,'prose','30-second intro and clear listener call-to-action.',['podcast','intro'],
  '# Podcast Intro\nWelcome to [Show Name], hosted by {{FULL_NAME}}. Today we are exploring [topic].');
 add('press-release','Media / Press Release (AU)',C9,'prose','Who, what, when, where, why, plus media contact.',['media','press','pr'],
  '# MEDIA RELEASE — FOR IMMEDIATE RELEASE\nDate: {{DATE_AU}}\nMedia Contact: {{FULL_NAME}} · {{PHONE}} · {{EMAIL}}\n\n## [Headline]\n[City] — [Lead paragraph answering who, what, when, where, why.]\n\n###');
 add('book-blurb','Book Blurb & Pitch',C9,'prose','One-sentence hook plus 120-word back-cover blurb.',['book','pitch','blurb'],
  '# Book Pitch — {{DATE_AU}}\nAuthor: {{FULL_NAME}}\n\n## One-Sentence Hook\n## Back-Cover Blurb\n');

 // 10. Personal, Family & Household (20)
 const C10=CATEGORIES[9];
 add('family-sched','Family Weekly Schedule',C10,'checklist','School runs, activities, and dinner responsibilities.',['family','schedule','week'],
  '# Family Schedule — Week of {{DATE_AU}}\nAddress: {{ADDRESS}}\n- Mon: \n- Tue: \n- Wed: \n- Thu: \n- Fri: \n- Weekend: ');
 add('babysitter-info','Babysitter / Carer Info',C10,'checklist','Allergies, bedtime routine, and parent phone numbers.',['babysitter','carer','emergency'],
  '# Carer & Babysitter Info\nParents: {{FULL_NAME}} ({{PHONE}})\nAddress: {{ADDRESS}}\nEmergency Backup: [Name & Phone]\n\n## Allergies / Medications\n## Bedtime & Routine\n');
 add('housesitter','House Sitter Instructions',C10,'checklist','Bin night, plants, pets, and Wi-Fi details.',['housesitter','home','pets'],
  '# House Sitter Guide — {{DATE_AU}}\nOwner: {{FULL_NAME}} ({{PHONE}})\nAddress: {{ADDRESS}}\n- Bin collection day: \n- Plant watering: \n- Pet feeding: ');
 add('recipe-card','Recipe & Method Card',C10,'prose','Metric Australian ingredients (g, mL, °C) and method.',['recipe','cooking','metric'],
  '# [Recipe Name]\nAdded: {{DATE_AU}}\nPrep: [min] · Cook: [min] · Oven: [°C fan-forced]\n\n## Ingredients\n- \n\n## Method\n1. ');
 add('chore-roster','Household Chore Roster',C10,'checklist','Fair weekly division of kitchen, laundry, and bins.',['chores','home','roster'],
  '# Household Roster — {{DATE_AU}}\n- Kitchen & dishes: \n- Bathrooms: \n- Vacuum & mop: \n- Bins & recycling: ');
 add('gift-list','Gift Ideas & Occasions',C10,'checklist','Keep year-round gift ideas for family and friends.',['gifts','birthdays','christmas'],
  '# Gift Ideas — {{DATE_AU}}\n- [Name] — [Occasion / Date] — [Idea]\n');
 add('sub-audit','Subscription Audit',C10,'checklist','Review streaming, apps, and memberships to cut waste.',['subscriptions','budget'],
  '# Subscription Audit — {{DATE_AU}}\n- [Service] — $[/month] — [Keep / Cancel]');
 add('emergency-contacts','Emergency Contacts Card',C10,'checklist','Fridge-ready list of family, GP, vet, and SES.',['emergency','contacts','fridge'],
  '# Emergency Contacts — {{ADDRESS}}\nUpdated: {{DATE_AU}}\n- Emergency: 000 · SES: 132 500 · Poisons: 13 11 26\n- Primary: {{FULL_NAME}} ({{PHONE}})\n- GP Clinic: \n- Vet: ');
 add('family-meeting','Family Meeting Agenda',C10,'outline','Check-in, upcoming calendar, and weekend fun.',['family','meeting'],
  '# Family Meeting — {{DATE_AU}}\n1. Good news from this week\n2. Upcoming calendar & transport\n3. Weekend plan');
 add('holiday-budget','Holiday Budget Planner',C10,'checklist','Flights, accommodation, food, and activities.',['holiday','budget','travel'],
  '# Holiday Budget — {{DATE_AU}}\n- Transport / fuel: $\n- Accommodation: $\n- Food & activities: $');
 add('school-hols','School Holiday Activity Plan',C10,'checklist','Mix free local outings with quiet home days.',['school holidays','kids','activities'],
  '# School Holidays Plan — {{DATE_AU}}\n- Free outings (library, park, beach): \n- Quiet home projects: ');
 add('reno-notes','Renovation Ideas & Quotes',C10,'prose','Track paint colours, tile codes, and tradie quotes.',['renovation','paint','home'],
  '# Renovation Notes — {{ADDRESS}} ({{DATE_AU}})\n- Room: \n- Paint colour / finish: \n- Quote $: ');
 add('garden-plan','Garden Planting Plan',C10,'outline','Australian seasonal veggies, herbs, and native plants.',['garden','planting','australia'],
  '# Garden Plan — {{DATE_AU}}\n- Sunny beds: \n- Shady spots: \n- Compost & mulch notes: ');
 add('vehicle-log','Vehicle Maintenance Log',C10,'outline','Service dates, odometer readings, and tyre changes.',['car','log','maintenance'],
  '# Vehicle Log — {{DATE_AU}}\nRego: [Plate] · Owner: {{FULL_NAME}}\n- [Date] — [Odometer km] — [Work done] — $[Cost]');
 add('warranty-log','Appliance Warranty & Serials',C10,'outline','Store purchase dates, retailers, and serial numbers.',['warranty','appliances','home'],
  '# Appliance Warranty Log — {{DATE_AU}}\n- [Appliance] — [Brand/Model] — Purchased: [Date] at [Store] — Serial: ');
 add('home-inventory','Home Inventory (Insurance)',C10,'checklist','Room-by-room list of valuables for contents insurance.',['insurance','inventory','home'],
  '# Home Contents Inventory — {{ADDRESS}}\nUpdated: {{DATE_AU}}\n- Living room: \n- Study / electronics: \n- Bedrooms: ');
 add('pet-care-guide','Pet Sitter Care Guide',C10,'prose','Diet, favourite walks, and quirks for your pet sitter.',['pet','dog','cat','sitter'],
  '# Pet Care Guide — {{DATE_AU}}\nOwner: {{FULL_NAME}} ({{PHONE}})\n- Feeding times & portions: \n- Walk routine & recall cues: ');
 add('address-change','Change of Address Checklist',C10,'checklist','Tick off everyone to notify after moving.',['moving','address','checklist'],
  '# Change of Address — New: {{ADDRESS}} ({{DATE_AU}})\n- [ ] Medicare & Centrelink / myGov\n- [ ] Electoral roll (AEC)\n- [ ] Driver licence & rego\n- [ ] Bank, super & insurer');
 add('important-docs','Important Documents Locator',C10,'outline','Note where wills, birth certificates, and titles are kept (no passwords).',['will','documents','family'],
  '# Important Documents Locator — {{FULL_NAME}}\nUpdated: {{DATE_AU}}\n- Birth certificates & passports: [Location]\n- Will & enduring power of attorney: [Solicitor / Location]\n- Property / insurance policies: [Folder]');
 add('bucket-list','Personal Bucket List',C10,'checklist','Places in Australia and skills to explore.',['goals','travel','personal'],
  '# Personal Bucket List — {{DATE_AU}}\n- [ ] Place to visit in Australia: \n- [ ] Skill to learn: \n- [ ] Creative project to finish: ');

 function forApp(appName){
  const a=String(appName||'wattlewrite').toLowerCase();
  return T.filter(t=>t.apps.includes(a));
 }

 function search(query='',opts={}){
  const q=String(query||'').trim().toLowerCase();
  const cat=opts.category||'';
  const appFilter=opts.app?String(opts.app).toLowerCase():'';
  return T.filter(t=>{
   if(appFilter&&!t.apps.includes(appFilter))return false;
   if(cat&&cat!=='All'&&t.category!==cat)return false;
   if(!q)return true;
   return (t.title+' '+t.category+' '+t.kind+' '+t.summary+' '+t.tags.join(' ')+' '+t.body).toLowerCase().includes(q);
  });
 }

 function render(id,profile={}){
  const tpl=T.find(t=>t.id===id)||T[0];
  const p=profile||{};
  const map={
   '{{FULL_NAME}}':(p.fullName||'').trim()||'[Full Name]',
   '{{ADDRESS}}':(p.address||'').trim()||'[Address]',
   '{{PHONE}}':(p.phone||'').trim()||'[Phone]',
   '{{EMAIL}}':(p.email||'').trim()||'[Email]',
   '{{DATE_AU}}':dateAU()
  };
  let text=tpl.body;
  for(const [k,v] of Object.entries(map))text=text.replaceAll(k,v);
  return {id:tpl.id,title:tpl.title,category:tpl.category,kind:tpl.kind,text,html:null};
 }

 return {version:'3.0.0',categories:CATEGORIES,templates:T,forApp,search,render,printCss};
})();
if(typeof window!=='undefined')window.WATTLE_TEMPLATES=WATTLE_TEMPLATES;
