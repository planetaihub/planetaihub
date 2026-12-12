export interface KitTemplate { id: string; title: string; when: string; body: string }
export interface KitQuestion { q: string; why: string; tip: string; sample: string }
export interface MockStep { customer: string; options: Array<{ text: string; good: boolean; feedback: string }> }
export interface MockScenario { id: string; title: string; level: string; steps: MockStep[] }

export const BPO_RESUME_TIPS: string[] = [
  'Keep it to one page, in plain black text, with a simple layout. Recruiters and application systems read it quickly.',
  'Put your contact details, city and a professional email at the top. Add your availability for shifts (for example "open to night and weekend shifts") only if it is true.',
  'Write a two-line summary that names the kind of work you want: customer service, technical support, chat support, back office or sales.',
  'List skills the job post asks for, in the same words: active listening, de-escalation, empathy, typing speed, CRM or ticketing tools, English communication, problem solving.',
  'Describe what you did, not just where you worked. Use numbers only if they are real and you can explain them, such as your typing speed from a test or the volume of chats you handled.',
  'If you have no BPO experience, use school, volunteer, retail, restaurant or family-business work to show service, patience and teamwork.',
  'Add a short "Tools" line: Microsoft Office or Google Workspace, email, chat tools, headset and a stable internet connection if you work from home.',
  'Check spelling and grammar twice. Ask a friend to read it. English accuracy matters in this industry.',
];

export const BPO_RESUME_TEMPLATE = `[FULL NAME]
[City, Philippines] · [mobile number] · [professional email]

SUMMARY
Customer-focused [graduate / professional] seeking a [customer service / technical support / chat support] role. Calm under pressure, clear in spoken and written English, and comfortable learning new systems. Open to [shift types, if true].

SKILLS
Active listening · De-escalation · Empathy · Clear English communication · Typing speed: [your tested WPM, if you have one] · Problem solving · Teamwork · [CRM or ticketing tool you have used]

EXPERIENCE
[Job title], [Company], [City] — [Month Year] to [Month Year]
• Helped customers with [what kind of questions] by phone, chat or in person.
• Solved [type of problem] by [what you did], and followed up so the customer was satisfied.
• Recorded each request accurately in [system or notebook] so the next person could continue.

EDUCATION
[Course], [School], [Year]

TRAININGS AND CERTIFICATES
[Any customer service, typing, English or computer training you completed]`;

export const BPO_COVER_LETTERS: KitTemplate[] = [
  {
    id: 'cx',
    title: 'Customer service / voice account',
    when: 'For phone or blended support roles.',
    body: `Dear Hiring Team,

I am applying for the [position] role at [company]. I enjoy helping people solve problems, and I stay calm and polite when a customer is upset.

In my work as [previous role or activity], I [one honest example of helping a customer or team]. I listen first, confirm that I understand the issue, and explain the next step in clear English.

I am comfortable learning new systems and following company processes. I am available for [shift details, if true] and can start on [date].

Thank you for your time. I would welcome the chance to take your assessment or interview.

Sincerely,
[Full name]
[Mobile number] · [Email]`,
  },
  {
    id: 'tech',
    title: 'Technical support / IT help desk',
    when: 'For tech support, helpdesk and troubleshooting roles.',
    body: `Dear Hiring Team,

I would like to apply for the [position] role at [company]. I like finding the cause of a problem and explaining the fix in simple words.

I have [experience, course or self-study] with [devices, software or systems]. When I troubleshoot, I ask clear questions, test one step at a time and write down what I tried so the case can be handed over cleanly.

I can explain technical steps patiently to non-technical customers and I am ready to learn your tools and procedures. I am available for [shift details, if true].

Thank you for considering my application.

Sincerely,
[Full name]
[Mobile number] · [Email]`,
  },
  {
    id: 'fresh',
    title: 'Fresh graduate / no BPO experience',
    when: 'For first-time applicants.',
    body: `Dear Hiring Team,

I am a recent [course] graduate from [school], and I am applying for the [position] role at [company]. I do not have BPO experience yet, but I am a quick learner with strong communication skills.

During [school project, part-time job, volunteer work or family business], I [honest example of serving people, solving a problem or working with a team]. This taught me patience, listening and responsibility.

I am ready for training and open to [shift details, if true]. I would be glad to show my English and typing skills in your assessment.

Respectfully,
[Full name]
[Mobile number] · [Email]`,
  },
  {
    id: 'chat',
    title: 'Chat / email support',
    when: 'For non-voice, written support roles.',
    body: `Dear Hiring Team,

I am applying for the [position] role at [company]. I write clearly and kindly, and I can handle more than one conversation while keeping each customer's details correct.

I type at about [tested speed, if you have a result] words per minute and I proofread before I send. I use short, friendly sentences and always confirm the customer's issue before offering a solution.

I am available for [shift details, if true] and have a stable home setup with [equipment you really have].

Thank you for your time.

Sincerely,
[Full name]
[Mobile number] · [Email]`,
  },
];

export const BPO_SCRIPTS: KitTemplate[] = [
  {
    id: 'greeting',
    title: 'Call opening and closing',
    when: 'Use the same clear structure on every call.',
    body: `OPENING
"Thank you for calling [company]. My name is [name]. How may I help you today?"

CLOSING
"Is there anything else I can help you with today?"
"Thank you for calling [company], [customer name]. Have a great day."`,
  },
  {
    id: 'empathy',
    title: 'Empathy and acknowledgement',
    when: 'When a customer is upset or worried.',
    body: `"I understand how frustrating that must be, and I am sorry for the trouble."
"Thank you for explaining. Let me make sure I have this right: [repeat the issue in one sentence]."
"I will take care of this with you now. It may take a minute while I check the details."`,
  },
  {
    id: 'verify',
    title: 'Verifying a customer',
    when: 'Before sharing any account information.',
    body: `"For your security, I need to verify a few details first. May I have [the details your company requires]?"
"Thank you. I have confirmed your account."

If the details do not match:
"I am sorry, I cannot access the account without verification. For your security, you may try again with the correct details or contact us through the official channel on our website."`,
  },
  {
    id: 'hold',
    title: 'Hold and transfer',
    when: 'When you need time or another team.',
    body: `HOLD
"May I place you on a brief hold while I check this? It should take about [time]. Thank you."
(Return) "Thank you for waiting. I appreciate your patience."

TRANSFER
"To resolve this fully, I will transfer you to our [team]. I will tell them your concern so you do not have to repeat it. Please stay on the line."`,
  },
  {
    id: 'cannot',
    title: 'Saying no politely',
    when: 'When a request is outside the policy.',
    body: `"I understand why you want that. Unfortunately, I am not able to [action] because [short, honest reason]."
"What I can do is [alternative]. Would that work for you?"
"I will also note your feedback on the account."`,
  },
  {
    id: 'chat-open',
    title: 'Chat support lines',
    when: 'For written conversations.',
    body: `OPENING
"Hi [name], thanks for contacting [company]. I am [your name]. I am happy to help."

WAIT
"Thanks for your patience. I am checking this for you now. I will update you in about [time]."

CLOSING
"I have [what you did]. Is there anything else I can help with? Thank you for chatting with us, and have a great day."`,
  },
];

export const BPO_QUESTIONS: KitQuestion[] = [
  { q: 'Tell me about yourself.', why: 'They check your English, confidence and how clearly you organise your thoughts.', tip: 'Keep it to about a minute: who you are, your background, why customer service.', sample: 'Good morning. I am [name], a [course] graduate from [school]. I have [experience, or "I have been preparing for this field"]. I enjoy helping people and I communicate clearly, so I believe customer support suits me. I am excited to learn here.' },
  { q: 'Why do you want to work in a BPO?', why: 'They want a real reason and a plan to stay.', tip: 'Mention learning, teamwork and growth. Avoid answering only with money.', sample: 'I want to build communication and problem-solving skills and grow in a company with structured training. I like helping customers and I see this role as a long-term start in my career.' },
  { q: 'How do you handle an angry customer?', why: 'This is the core skill of the job.', tip: 'Show steps: listen, empathise, take ownership, solve or escalate, confirm.', sample: 'I stay calm and let the customer finish. I apologise for the trouble, repeat the issue to confirm I understand it, and explain what I can do. If it is beyond my authority, I escalate and tell the customer what to expect.' },
  { q: 'Tell me about a time you solved a problem.', why: 'A behavioural question. They look for a real example.', tip: 'Use STAR: Situation, Task, Action, Result. Use a true story only.', sample: 'Situation: [short context]. Task: [what you needed to do]. Action: [what you did step by step]. Result: [what changed, and what you learned].' },
  { q: 'Are you willing to work night shifts or on holidays?', why: 'Many accounts serve other time zones.', tip: 'Be honest. Say what you can really do and how you will manage rest and travel.', sample: 'Yes, I am open to [shift types]. I have planned my sleep and transport, and I understand it is part of the schedule for international accounts.' },
  { q: 'What would you do if you do not know the answer?', why: 'They check honesty and use of resources.', tip: 'Never guess. Check the knowledge base, ask a team lead, then follow up.', sample: 'I would tell the customer I want to give them the correct information, check our knowledge base, and ask my team lead if needed. I would give an honest time frame and follow up.' },
  { q: 'How do you handle pressure and targets?', why: 'Calls have metrics such as handling time and quality.', tip: 'Talk about organisation and quality first, then speed.', sample: 'I focus on doing the call correctly first, then I improve my speed with practice and feedback. I take coaching well and I track my own results.' },
  { q: 'What are your strengths and weaknesses?', why: 'They check self-awareness.', tip: 'Pick a real weakness you are improving. Do not say you have none.', sample: 'My strength is staying calm and listening. I used to talk too fast when nervous, so I practise slowing down and checking that the customer understood.' },
  { q: 'Where do you see yourself in a few years?', why: 'They want people who will stay and grow.', tip: 'Mention growth in the company and skills, not leaving soon.', sample: 'I hope to become a strong agent first, then grow toward a senior or team lead role by learning the process well and helping teammates.' },
  { q: 'Describe a time you worked in a team.', why: 'Support work depends on handovers and cooperation.', tip: 'Show your own part and the result for the group.', sample: 'In [project or job], our team had to [goal]. I [your part], we shared updates daily, and we finished [result]. I learned that clear communication keeps everyone moving.' },
  { q: 'How is your home setup? (for remote accounts)', why: 'Work-from-home roles need reliable equipment.', tip: 'Be exact and honest about internet, power backup, headset and a quiet space.', sample: 'I have a dedicated workspace, [type of] internet at [speed if known], a headset, and a backup plan for power or connection issues.' },
  { q: 'Do you have any questions for us?', why: 'It shows interest.', tip: 'Ask about training, the schedule, the account and growth. Do not ask only about pay.', sample: 'What does the training period look like? How is performance coached? What growth paths do agents usually follow here?' },
];

export const BPO_ASSESSMENT_TIPS: string[] = [
  'Many BPOs use a typing test, a spoken English or grammar test and a short call simulation. Practise all three before you apply.',
  'For the voice test: speak slowly, smile while you talk, use the customer\'s name, and repeat important details back.',
  'For written tests: read each question twice, keep sentences short, and check spelling before you submit.',
  'Test your headset, internet and quiet space before a remote interview. Join a few minutes early.',
  'Dress neatly even for a video interview, and keep a pen and paper beside you.',
];

export const MOCK_SCENARIOS: MockScenario[] = [
  {
    id: 'billing', title: 'Billing complaint', level: 'Voice · Beginner',
    steps: [
      { customer: '"I was charged twice this month! This is ridiculous. Fix it right now!"', options: [
        { text: '"Sir, please calm down. I will check."', good: false, feedback: 'Telling a customer to calm down often makes them angrier. Acknowledge the feeling first.' },
        { text: '"I am sorry about the double charge. I understand how frustrating that is. Let me look into it with you right now."', good: true, feedback: 'Good. You apologise, show empathy and take ownership in one go.' },
        { text: '"That is not possible. Our system does not make mistakes."', good: false, feedback: 'Never argue or dismiss. Check the account first.' },
      ] },
      { customer: '"Fine. What do you need from me?"', options: [
        { text: '"Give me your account number."', good: false, feedback: 'Too abrupt. Explain why you need the information.' },
        { text: '"For your security, I need to verify a few details first. May I have the details we use for verification, please?"', good: true, feedback: 'Correct. You explain the reason and ask politely.' },
        { text: '"I can see it already, no need to verify."', good: false, feedback: 'Never skip verification before discussing an account.' },
      ] },
      { customer: '"Okay, I can see the charge is duplicated. What happens now?"', options: [
        { text: '"It will be fixed soon."', good: false, feedback: 'Too vague. Give a clear next step and time frame, according to your company\'s process.' },
        { text: '"Thank you for your patience. I will file the correction request now, and you will receive confirmation by [the channel your company uses]. Is there anything else I can help with?"', good: true, feedback: 'Good. A clear action, expectation and a check for other needs.' },
        { text: '"You should have checked your statement earlier."', good: false, feedback: 'Never blame the customer.' },
      ] },
    ],
  },
  {
    id: 'delivery', title: 'Delayed order', level: 'Chat · Beginner',
    steps: [
      { customer: '"My order was supposed to arrive last week and nothing! Where is it?"', options: [
        { text: '"I understand the wait is worrying. I am sorry for the delay. Let me check the status for you."', good: true, feedback: 'Good start. Empathy, then action.' },
        { text: '"Deliveries are sometimes late. Please wait."', good: false, feedback: 'This does not help or show care.' },
        { text: '"Why did you not contact us earlier?"', good: false, feedback: 'This blames the customer.' },
      ] },
      { customer: '"Well? What does it say?"', options: [
        { text: '"Thanks for waiting. The tracking shows [status]. Here is what we can do next: [option]. Would you like me to arrange that?"', good: true, feedback: 'You report facts and offer a choice.' },
        { text: '"It says delayed."', good: false, feedback: 'Too little. Explain and offer a next step.' },
        { text: '"I do not know. Please contact the courier."', good: false, feedback: 'Do not pass the problem on without trying to help. Check your options and escalate properly.' },
      ] },
      { customer: '"Okay. Do that. Will I be notified?"', options: [
        { text: '"Yes, you will receive an update by [channel] within [timeframe, per company policy]. Is there anything else I can help you with today?"', good: true, feedback: 'Clear expectation and a proper close.' },
        { text: '"Maybe."', good: false, feedback: 'Customers need clear information.' },
        { text: '"Bye."', good: false, feedback: 'Always confirm and close politely.' },
      ] },
    ],
  },
  {
    id: 'tech', title: 'Internet not working', level: 'Voice · Tech support',
    steps: [
      { customer: '"My internet has been down all morning and I work from home!"', options: [
        { text: '"Restart your modem."', good: false, feedback: 'Do not jump into steps before acknowledging and understanding the issue.' },
        { text: '"I am sorry, I know how important your connection is. I will help you get back online. First, may I ask which lights you see on your modem?"', good: true, feedback: 'Empathy, ownership and a clear diagnostic question.' },
        { text: '"This is normal, wait for it to return."', good: false, feedback: 'Never dismiss. Troubleshoot.' },
      ] },
      { customer: '"The red light is blinking."', options: [
        { text: '"Thank you. Let us try one step: please unplug the modem for 30 seconds, then plug it back in. I will stay on the line."', good: true, feedback: 'One clear step at a time, and you stay with the customer.' },
        { text: '"Do a reset, reconfigure, replace the cables, and call the provider."', good: false, feedback: 'Too many steps at once confuses people.' },
        { text: '"That is your problem, not ours."', good: false, feedback: 'Never be rude or blame.' },
      ] },
      { customer: '"It is still red."', options: [
        { text: '"Thank you for trying that. I will create a technician visit request and give you a reference number so you will not need to repeat yourself. May I confirm your address?"', good: true, feedback: 'Escalate properly, give a reference and keep the customer informed.' },
        { text: '"Try again."', good: false, feedback: 'Repeating a failed step does not help.' },
        { text: '"I cannot help."', good: false, feedback: 'If you cannot fix it, escalate and explain the next step.' },
      ] },
    ],
  },
  {
    id: 'lockout', title: 'Account locked', level: 'Chat · Security',
    steps: [
      { customer: '"I am locked out of my account. Just reset my password for me!"', options: [
        { text: '"Sure, what should the new password be?"', good: false, feedback: 'Never take or set passwords for a customer, and never skip verification.' },
        { text: '"I understand, I will help you regain access. For your security, I need to verify your identity first."', good: true, feedback: 'You help while protecting the account.' },
        { text: '"I cannot help with that."', good: false, feedback: 'Explain the safe process instead of refusing flatly.' },
      ] },
      { customer: '"I do not have the email anymore. Can you make an exception?"', options: [
        { text: '"I am sorry, I cannot bypass verification because it protects your account. What I can do is explain the account recovery steps and how to submit a request. Would you like that?"', good: true, feedback: 'Polite no, with a real alternative.' },
        { text: '"Okay, just this once."', good: false, feedback: 'Never break security rules. It is how accounts get stolen.' },
        { text: '"Rules are rules."', good: false, feedback: 'Correct but cold. Offer another route.' },
      ] },
      { customer: '"Fine. What do I do?"', options: [
        { text: '"Here are the steps: [recovery steps from the official process]. I will also add a note to your case. Is there anything else I can help you with?"', good: true, feedback: 'Clear steps, documentation and a close.' },
        { text: '"Search online."', good: false, feedback: 'Always guide customers to the official process.' },
        { text: '"Good luck."', good: false, feedback: 'Close with care and a clear next step.' },
      ] },
    ],
  },
];
