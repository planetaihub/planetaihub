export interface AiLesson {
  id: string;
  level: 'Start here' | 'Go deeper' | 'Stay safe' | 'Use it';
  title: string;
  minutes: number;
  summary: string;
  paragraphs: string[];
  takeaways: string[];
  /** YouTube video id, added once the lesson video is posted. */
  youtubeId?: string;
}

export interface TimelineEntry {
  year: string;
  title: string;
  text: string;
}

export interface ModelEntry {
  name: string;
  maker: string;
  url: string;
  text: string;
  open?: boolean;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export const AI_LESSONS: AiLesson[] = [
  {
    id: 'what-is-ai',
    level: 'Start here',
    title: 'What is AI, in plain words?',
    minutes: 3,
    summary: 'Software that learns patterns from examples instead of following only hand-written rules.',
    paragraphs: [
      'Traditional software follows exact instructions written by a programmer: if this happens, do that. Artificial intelligence (AI) is different. Instead of writing every rule, people show a computer a very large number of examples and let it find the patterns itself.',
      'That is why AI can recognise a face in a photo, turn speech into text, suggest the next word you might type, or write a paragraph about almost any topic. It has seen many examples of each and learned what usually goes with what.',
      'AI is not a thinking person and it does not understand things the way you do. It is a powerful pattern tool. That is useful to know, because it explains both why AI is so capable and why it sometimes makes mistakes.',
    ],
    takeaways: [
      'AI learns from examples rather than only following fixed rules.',
      'It is a pattern tool, not a person.',
      'You already use it: maps, spam filters, photo search, voice assistants.',
    ],
  },
  {
    id: 'how-chatbots-work',
    level: 'Start here',
    title: 'How does a chatbot like ChatGPT or Claude work?',
    minutes: 4,
    summary: 'It predicts a sensible next piece of text, over and over, using patterns from huge amounts of writing.',
    paragraphs: [
      'These assistants are built on large language models (LLMs). A model is first trained on an enormous amount of text so it learns how language fits together. When you send a message, it produces a reply one small piece of text at a time, each piece chosen because it fits well with everything before it.',
      'Because of this, the answers usually sound confident and fluent, even when they are wrong. A wrong answer that sounds convincing is called a hallucination. The assistant is not lying on purpose; it is producing text that fits the pattern.',
      'Newer assistants can also look at images, listen to audio, search the web, or use other tools. The core idea is the same: they turn your request into a useful reply based on what they have learned and what you give them.',
    ],
    takeaways: [
      'Chatbots predict text; they do not look facts up unless a search tool is switched on.',
      'Fluent does not mean correct. Check anything important.',
      'The more clearly you describe what you want, the better the result.',
    ],
  },
  {
    id: 'good-prompts',
    level: 'Go deeper',
    title: 'How to ask AI for what you actually want',
    minutes: 4,
    summary: 'A prompt is just your instruction. Four small habits make it work much better.',
    paragraphs: [
      'A prompt is the message you type to an AI. Vague prompts get vague answers. A reliable way to improve them is to include four things: who the AI should act as, the background it needs, the exact task, and the format you want back.',
      'For example, instead of "Help me with my email", try: "You are a friendly customer support writer. I need to tell a customer their order is delayed by three days. Write a short, polite email of under 100 words with an apology and a new delivery date."',
      'If the first answer is not right, do not start over. Reply with what to change: "Make it shorter", "Use simpler words", "Add a bullet list". Treating it as a conversation is the fastest way to a good result.',
    ],
    takeaways: [
      'Give it a role, background, task and format.',
      'Ask follow-ups to refine instead of starting again.',
      'Show an example of what you like when you can.',
    ],
  },
  {
    id: 'ai-limits',
    level: 'Go deeper',
    title: 'What AI is good at, and what it is not',
    minutes: 3,
    summary: 'Great for drafts, summaries and brainstorming. Weak as the only source for facts, advice or decisions.',
    paragraphs: [
      'AI is strong at first drafts, summarising long text, explaining a topic at your level, translating, brainstorming ideas, and tidying up writing. It saves time on work where you can quickly check the result.',
      'It is weaker when the answer must be exactly right: medical, legal and money decisions, recent news, exact quotes, numbers and sources. It can also repeat biases found in the writing it learned from, and it only knows what it was trained on plus what you tell it.',
      'A good rule: let AI do the first 80 percent, and you do the final check. The more serious the consequence of a mistake, the more carefully you should verify.',
    ],
    takeaways: [
      'Use it for drafts and ideas; verify facts and numbers.',
      'For health, legal and money matters, ask a qualified person.',
      'You stay responsible for what you send or publish.',
    ],
  },
  {
    id: 'stay-safe',
    level: 'Stay safe',
    title: 'Using AI safely: privacy, scams and fake media',
    minutes: 4,
    summary: 'Do not paste secrets, double-check surprising claims, and be careful with voices and videos you cannot verify.',
    paragraphs: [
      'Treat a chat box like a public place by default. Do not paste passwords, bank details, ID numbers, private medical information, or other people\'s personal data. Check the privacy settings of the service you use to see how your conversations may be stored or used.',
      'AI can now create realistic fake photos, voices and videos. Scammers use them, for example a call that sounds like a relative asking for money urgently. If a message creates pressure, hang up and contact the person on a number you already know.',
      'Be careful with job and "earn money with AI" offers. Real employers do not ask you to pay to be hired. Check a company on its official website, and read the terms before you share documents or personal details.',
    ],
    takeaways: [
      'Never share passwords, card numbers or private documents with a chatbot.',
      'Verify urgent requests for money through a second channel.',
      'Be suspicious of anything that asks you to pay to get work.',
    ],
  },
  {
    id: 'ai-for-students',
    level: 'Use it',
    title: 'AI for students: a study helper, not an answer machine',
    minutes: 4,
    summary: 'Use it to understand, practise and organise. Do the thinking yourself.',
    paragraphs: [
      'AI can explain a hard idea in simpler words, give you extra examples, quiz you before a test, or help you plan a study schedule. Ask it, "Explain this like I am 12, then give me three practice questions", and you learn more than from a ready-made answer.',
      'Copying its answer straight into homework is risky. It may be wrong, it teaches you nothing, and many schools have rules about AI use. Check your school\'s policy, and use AI to help you understand rather than to do the work for you.',
      'When you use a fact, a date or a quote from AI, confirm it in your textbook or a trusted source. AI sometimes invents sources that look real.',
    ],
    takeaways: [
      'Ask it to explain, quiz and give examples.',
      'Follow your school\'s rules on AI use.',
      'Confirm facts and sources before you rely on them.',
    ],
  },
  {
    id: 'ai-for-freelancers',
    level: 'Use it',
    title: 'AI for freelancers: work faster without losing your voice',
    minutes: 4,
    summary: 'Use AI for proposals, replies and planning, and keep client data private and the final say yours.',
    paragraphs: [
      'Freelancers wear every hat: sales, delivery, admin and support. AI can take the first pass on the routine writing, such as a proposal outline, a polite reply to a client, a project plan, an invoice reminder or a summary of meeting notes. You still decide what is sent.',
      'Give it real details and ask for a draft in your own tone, for example: "Write a friendly, professional reply to a client asking for a deadline extension. Keep it under 120 words and offer two new dates." Then edit it so it sounds like you and every fact, price and date is right.',
      'Protect your clients. Do not paste confidential documents, private contact details or anything covered by an agreement into a chatbot. Check your contracts and the tool\'s privacy settings, and tell clients when AI is part of the work if they would expect to know. Never present AI-written work as something it is not, and always review it before delivery.',
    ],
    takeaways: [
      'Let AI draft the routine writing; you review and approve everything.',
      'Keep client secrets and personal data out of chats.',
      'Check contracts and disclose AI use where it matters to the client.',
    ],
  },
  {
    id: 'ai-for-small-business',
    level: 'Use it',
    title: 'AI for small business: save time on everyday tasks',
    minutes: 4,
    summary: 'Drafts, replies, product descriptions and ideas, with you reviewing everything before it goes out.',
    paragraphs: [
      'Small business owners often use AI for the routine writing: customer replies, product descriptions, social posts, simple policies, and meeting summaries. It is also handy for brainstorming names, offers and answers to common customer questions.',
      'Give it your real details (what you sell, who your customers are, your tone) and ask for a draft. Then edit it so it sounds like you and the facts are right. Prices, delivery times, legal wording and promises should always be checked by you.',
      'Do not paste customers\' private details into a chatbot. Use general examples instead, and check the privacy settings of the tool you choose.',
    ],
    takeaways: [
      'Great for first drafts and ideas; you approve the final version.',
      'Check prices, dates and legal wording yourself.',
      'Keep customers\' personal details out of chats.',
    ],
  },
  {
    id: 'ai-for-parents',
    level: 'Stay safe',
    title: 'AI for parents: talking to kids about AI',
    minutes: 4,
    summary: 'Explain what AI is, set simple rules, and stay involved.',
    paragraphs: [
      'Children meet AI in homework help, games, video apps and chat tools. A simple explanation helps: AI is a very good pattern tool that can be wrong, and it is not a friend or a doctor.',
      'Useful family rules: use AI together at first, never share full names, addresses, school details or photos, ask an adult before using a new AI app, and check answers against a book or a trusted website. Many AI services have minimum age requirements, so read the terms of each one.',
      'Talk about fake images and voices too. Agree that if anyone, even someone who sounds familiar, asks for money or secrets online, your child tells you first.',
    ],
    takeaways: [
      'Explain that AI can be wrong and is not a person.',
      'Set rules about personal details and photos.',
      'Check each service\'s minimum age and privacy settings.',
    ],
  },
  {
    id: 'ai-and-your-job',
    level: 'Use it',
    title: 'AI and your job: skills that stay useful',
    minutes: 4,
    summary: 'Many jobs will change. Judgement, communication and knowing how to work with AI help.',
    paragraphs: [
      'AI is changing how many jobs are done, mostly by taking on repetitive parts of the work. Nobody can say exactly how every job will change, so be cautious about anyone who promises it will make you rich or replace everyone.',
      'Skills that tend to stay valuable: clear communication, checking quality, understanding customers, and good judgement. Learning to work with AI tools is becoming one more everyday skill, like using a spreadsheet.',
      'There are also work opportunities connected to AI, such as reviewing or rating AI answers. Pay and availability vary a lot, so always check the company\'s own site and terms, and never pay a fee to be hired.',
    ],
    takeaways: [
      'Practise using AI as a helper in your own field.',
      'Build skills AI cannot replace: judgement and communication.',
      'Treat income promises with suspicion and check official sources.',
    ],
  },
  {
    id: 'free-or-paid',
    level: 'Go deeper',
    title: 'Free or paid AI: how to choose',
    minutes: 3,
    summary: 'Start free, test on your real tasks, and pay only if you hit limits.',
    paragraphs: [
      'Most popular assistants offer a free plan. These are usually enough to learn and for everyday questions. Paid plans typically offer higher usage limits, access to more capable models, and extra features, but plans and prices change often, so check the official site.',
      'A simple way to choose: try two or three assistants on the same real task, such as summarising an article or drafting an email, and see which answer you prefer. Switch to paid only if you keep running into limits you care about.',
      'Whichever you use, read how the service handles your data, and avoid putting anything private into it.',
    ],
    takeaways: [
      'Start with free plans and compare on your own tasks.',
      'Pay only for limits or features you actually need.',
      'Check privacy and data settings before you start.',
    ],
  },
  {
    id: 'spot-fake-content',
    level: 'Stay safe',
    title: 'How to spot fake or AI-made content',
    minutes: 4,
    summary: 'Slow down, check the source, and look for a second confirmation.',
    paragraphs: [
      'AI can make convincing pictures, videos and voices. There is no single reliable giveaway, and the tools improve fast, so the best defence is habits rather than tricks.',
      'Ask: who posted this, and is it from a source I recognise? Do other trustworthy outlets report it? Does it push strong emotion or urgency? Does a search for the claim or a reverse image search turn up the original? Be extra careful with shocking news, celebrity endorsements and offers that sound too good to be true.',
      'If something matters, wait before sharing it. A short pause is the most effective check you have.',
    ],
    takeaways: [
      'Check the source and look for a second confirmation.',
      'Be careful with urgent, shocking or too-good-to-be-true content.',
      'When unsure, do not share it.',
    ],
  },
  {
    id: "choose-an-assistant",
    level: "Go deeper",
    title: "ChatGPT, Claude or Gemini? How to choose an AI assistant",
    minutes: 4,
    summary: "There is no single best assistant. Test two or three on your own tasks and compare.",
    paragraphs: [
      "Popular assistants such as ChatGPT, Claude and Gemini can all draft, summarise, explain and brainstorm. They differ in writing style, how they handle long documents, what extra tools they offer (such as web search, file uploads or connections to other apps), and what their free plans allow.",
      "Features and limits change often, so a comparison from last month can be out of date. The most reliable method is a quick test: give each assistant the same real task, such as summarising an article or drafting a reply, and compare accuracy, clarity and tone.",
      "Also compare the practical points: the free plan limits, the privacy settings, whether it can show sources, and how it fits the apps you already use. Choose the one you find most useful and trustworthy, and check the official site before paying for anything.",
    ],
    takeaways: [
      "Test two or three assistants on the same task.",
      "Compare accuracy and tone, and verify the facts.",
      "Check free limits and privacy settings on the official site.",
    ],
  },
  {
    id: "what-not-to-share",
    level: "Stay safe",
    title: "5 things you should never tell a chatbot",
    minutes: 3,
    summary: "Keep passwords, card details, ID numbers, private health details and other people's data out of chats.",
    paragraphs: [
      "A chatbot is a service run by a company, and what you type may be stored, reviewed or used according to that service's settings and policies. The simple rule is to treat the chat box like a public place by default.",
      "Five things to keep out of it: passwords and login codes; bank, card and payment details; ID, passport and tax numbers; private medical or legal details you would not want shared; and other people's personal information or your employer's confidential files.",
      "If you need help with something sensitive, replace real details with made-up ones, for example \"Customer A\" instead of a name. Review the privacy and data settings of the assistant you use, and use the option to turn off history or training where one exists.",
    ],
    takeaways: [
      "Never share passwords, card numbers or ID numbers.",
      "Use made-up details in place of real names and data.",
      "Check the privacy settings of every assistant you use.",
    ],
  },
  {
    id: "ai-agents",
    level: "Go deeper",
    title: "What is an AI agent?",
    minutes: 3,
    summary: "An AI that can take several steps and use tools to finish a task, not just answer a question.",
    paragraphs: [
      "A normal chatbot answers a message and waits. An AI agent is set up to pursue a goal: it can plan steps, use tools such as search, files or other apps, check its progress and keep going until the task is done or it needs your input.",
      "For example, you might ask an agent to research three options, compare them in a table and draft an email. Along the way it may search the web, read pages and write the document, instead of you doing each step.",
      "Agents can still make mistakes, and because they can take actions, mistakes can matter more. Give them narrow tasks, review what they produce, and be careful about the permissions you give, such as access to your email, files or payments.",
    ],
    takeaways: [
      "An agent plans steps and uses tools; a chatbot mostly replies.",
      "They can still be wrong, so review the results.",
      "Give only the access a task really needs.",
    ],
  },
  {
    id: "tokens-and-limits",
    level: "Go deeper",
    title: "What is a token, and why does AI have limits?",
    minutes: 3,
    summary: "AI reads and writes small chunks of text called tokens, and can only handle so much at one time.",
    paragraphs: [
      "AI models do not read whole words the way you do. They break text into small pieces called tokens, which can be a word, part of a word or a punctuation mark. A short word is often one token, and a long or unusual word can be several.",
      "Models can handle only a limited amount of text at one time. This is often called the context window, and it covers what you send and what the assistant writes back. In a very long chat, early details can be missed or dropped.",
      "Usage limits and prices for some services are also counted in tokens. Practical tips: keep requests focused, start a new chat for a new topic, and repeat key details if a long conversation drifts.",
    ],
    takeaways: [
      "Tokens are small chunks of text that AI reads and writes.",
      "There is a limit to how much it can handle at once.",
      "Start fresh chats for new topics and restate key facts.",
    ],
  },
  {
    id: "image-generators",
    level: "Start here",
    title: "How do AI image generators work?",
    minutes: 4,
    summary: "They learn from huge numbers of images and descriptions, then build a new picture from your prompt.",
    paragraphs: [
      "AI image generators are trained on very large collections of images paired with text descriptions. They learn which visual patterns go with which words. When you describe a picture, they build a new image that matches the description rather than copying a single existing photo.",
      "Many systems start from random visual noise and refine it step by step until it matches the prompt. Clear prompts help: describe the subject, the style, the lighting and the mood. Details such as hands, text inside images and exact counts can still go wrong.",
      "Because the results can look very real, be careful with images you see online, and label AI-made images when you share them. Rules about copyright and permitted use differ by country and by tool, so read each tool's terms before using images for work.",
    ],
    takeaways: [
      "They create new images from patterns learned in training.",
      "Clear prompts describe subject, style and mood.",
      "Label AI images and check the tool's terms before commercial use.",
    ],
  },
  {
    id: "ai-at-work",
    level: "Use it",
    title: "Is it safe to use AI at work?",
    minutes: 4,
    summary: "Often yes for low-risk tasks, if you follow your employer's rules and keep confidential data out.",
    paragraphs: [
      "Many workplaces now allow AI for tasks such as drafting, summarising public information and brainstorming. Others restrict it. The first step is to read your employer's policy, or ask your manager, before you use any AI tool for work.",
      "Do not paste confidential company data, customer details, passwords or unreleased plans into a public chatbot unless your organisation has approved that tool for it. Company-approved tools sometimes have different data protections than free consumer apps.",
      "Treat AI output as a draft. Check facts, numbers and tone, and remember you remain responsible for what you send. Where it matters, tell colleagues or clients that AI helped, and keep a record of how you used it.",
    ],
    takeaways: [
      "Check your employer's AI policy first.",
      "Keep confidential and customer data out of public tools.",
      "Review everything; you are responsible for the final result.",
    ],
  },
  {
    id: "ai-resume-cover-letter",
    level: "Use it",
    youtubeId: "xUlNSGy76tk",
    title: "Use AI to write a resume and cover letter (safely)",
    minutes: 3,
    summary: "Give the AI your real facts, ask for clear wording, then check every line yourself.",
    paragraphs: [
      "AI writing tools can turn rough notes into clear resume lines and a short cover letter. They work best when you give them real facts and clear instructions. Start by writing your facts first: job titles, dates, tasks, tools, and any numbers you can prove, such as \"handled about 60 calls a day\".",
      "Then ask the AI to rewrite those facts as short bullet points that start with action verbs, and tell it not to add anything you did not say. Paste the job post and ask which of your skills match it and which keywords you can honestly use. For a cover letter, ask for three short paragraphs: why this role, what you did that is relevant, and how to contact you.",
      "Read everything aloud and fix anything that does not sound like you or is not true. Keep private details out of the prompt: government ID numbers, bank or card details, passwords and your full home address. A resume needs your name, email and city, not these. You are responsible for every line you send, and tools differ in how they treat your data, so read each tool's privacy terms before you paste personal details.",
    ],
    takeaways: [
      "Facts come from you, wording can come from AI, and the final check is yours.",
      "Tell the AI not to invent anything, then delete any line that is not true.",
      "Never paste ID numbers, bank details, passwords or your full address.",
    ],
  },
  {
    id: "spot-ai-fake-job-posts",
    level: "Stay safe",
    title: "How to spot fake job posts written by AI",
    minutes: 3,
    summary: "Clean English no longer proves a job is real. Check the company, the contact, the pay, the request and the pressure.",
    paragraphs: [
      "AI tools make it easy to write clean, professional job posts and messages. Spelling mistakes used to give scams away. They no longer do, so you need to check the facts, not just the writing. Five checks help.",
      "First, the company: find its own website and a careers page, and make sure the job appears there. Second, the contact: a real recruiter normally uses the company's email domain, so be careful with free email addresses and recruiters who only use a chat app. Third, the pay and promises: be careful with high pay for simple work, \"guaranteed\" income and hiring with no interview.",
      "Fourth, the request: a real employer does not charge fees for training or equipment, and does not ask for your bank login or one-time codes. Fifth, the pressure: very short deadlines and secrecy are warning signs. If you already shared something, stop replying, keep screenshots, contact your bank or e-wallet provider if money or logins were involved, and report the account to the platform. The Scam Message Scanner on this site can point out warning signs, but it cannot prove a job is real or fake.",
    ],
    takeaways: [
      "Good English does not prove a job is real; check the company, contact, pay, request and pressure.",
      "Real employers do not charge fees or ask for logins or one-time codes.",
      "If you shared something, stop replying, save screenshots and contact your bank or e-wallet provider.",
    ],
  },
  {
    id: "ai-english-interview-practice",
    level: "Use it",
    title: "Practise English and interviews with an AI chatbot",
    minutes: 3,
    summary: "A chatbot is a patient practice partner. Use it for ten minutes a day, and check important grammar elsewhere.",
    paragraphs: [
      "A chatbot never gets tired and it does not judge you, which makes it a good practice partner. It does not replace a teacher or a real interview, but it helps you build confidence. Choose a role, such as call center agent or virtual assistant, and ask the AI to interview you one question at a time.",
      "Try prompts like: \"Ask me five common interview questions, one at a time\", \"Rewrite my answer in simple, polite English and explain the changes\", and \"What are three phrases I can use when I do not understand a customer?\" Answer out loud first, then type your answer. Ask for corrections, repeat the improved answer in your own words, and save two new words or phrases in a notebook each day.",
      "AI can give a wrong correction with great confidence, so check important grammar in a dictionary or with a teacher. Do not paste private details into a prompt, and rely on a teacher or an official test for anything important.",
    ],
    takeaways: [
      "Ask for one question at a time, answer out loud, then ask for corrections.",
      "Ten minutes a day with two new phrases adds up.",
      "AI can be wrong about grammar; double-check anything important.",
    ],
  },
  {
    id: "free-ai-tools-for-freelancers",
    level: "Use it",
    title: "Everyday AI uses for freelancers and virtual assistants",
    minutes: 3,
    summary: "Writing, summaries, research starts and planning, with care for client privacy.",
    paragraphs: [
      "Many AI assistants offer a free plan with limits. Which features are free, and for how long, changes often, so check each provider's current plan and terms before you rely on one. Four everyday uses fit most virtual assistant and freelance work.",
      "Writing: ask for a first draft of an email or reply, then edit it so it sounds like you. Summaries: paste long notes and ask for key points and action items, but read the original for anything important. Research starts: ask for an overview, then confirm names, dates and figures on reliable sources. Planning: ask for a checklist, template or simple daily schedule for a task you repeat.",
      "Protect your clients. Ask permission before you paste their documents or customer details into any AI tool, and keep passwords, payment details and ID numbers out of prompts. If a client asks how you work, answer honestly. AI saves time on a first draft, but you are still the professional who checks the result.",
    ],
    takeaways: [
      "Use AI for first drafts, summaries, research starts and planning, then check the result.",
      "Ask your client before pasting their private information into a tool.",
      "Free plans change; read each tool's current limits and terms.",
    ],
  },
  {
    id: "check-ai-answers",
    level: "Go deeper",
    title: "How to check an AI answer in one minute",
    minutes: 3,
    summary: "AI can sound sure and still be wrong. Pick the key fact, look it up, and test any sources.",
    paragraphs: [
      "AI chatbots predict likely words. That makes them fluent, and it also means they can state wrong facts with confidence, sometimes called a hallucination. A smooth answer is not a true answer, so a quick check is a good habit.",
      "Find the one claim that matters most, such as a number, a date, a law or a price. Look it up on an official site or a trusted source that you open yourself. If the AI gave a link or a study, open it and make sure it exists and says what the AI claims, because some tools make up sources. Ask the question a second way; different answers mean you need more checking.",
      "For health, money, legal and tax decisions, confirm with a qualified person or the official agency. Keep the original source and note where you checked. The PH Tax & BIR Desk on this site is an example: it shows rates and tells you to verify them on the official sites before you act.",
    ],
    takeaways: [
      "Check the one fact that matters most on an official or trusted source.",
      "Open any source the AI gives you; some links and studies do not exist.",
      "For health, money, legal and tax decisions, confirm with a qualified person.",
    ],
  },
  {
    id: "ai-call-center-practice",
    level: "Use it",
    title: "Practice call-center calls with AI",
    minutes: 3,
    summary: "Ask a chatbot to play the customer, so you can practice before the real call.",
    paragraphs: [
      "Many people feel nervous on their first calls. A chatbot can play the customer so you can practice at home for free. Type a short setup, for example: \"Act as a customer who is upset about a late delivery. I am a support agent. Reply one message at a time and wait for me.\"",
      "Answer as you would on a call. When you finish, ask: \"Give me feedback on my tone, clarity and politeness, and show me one better way to say my weakest line.\" Then try again with a different customer, such as one who is confused, in a hurry, or asks for a refund.",
      "Practice with made-up cases only. Do not paste real customer details or private company information into a chatbot. The AI is not your trainer or a promise of a job, but it is a safe place to repeat the hard parts until they feel easier.",
    ],
    takeaways: [
      "Ask the chatbot to play the customer, one message at a time.",
      "End each round by asking for feedback on tone, clarity and politeness.",
      "Use made-up cases only; never paste real customer or company information.",
    ],
  },
  {
    id: "ai-job-profile-writing",
    level: "Use it",
    title: "Write a stronger online job profile with AI",
    minutes: 3,
    summary: "Turn your real experience into a clear profile summary, then check it before you post.",
    paragraphs: [
      "A clear profile summary helps an employer understand you in a few seconds. Start with your real facts: the jobs you have done, the tools you can use, your languages and any numbers you can prove. Then ask the AI: \"Write a three-sentence profile summary from these facts. Keep it honest and simple.\"",
      "Ask for two or three versions and pick the one that sounds like you. Remove anything you cannot explain in an interview. If the AI adds a skill, a title or a number you do not have, delete it. An honest profile is safer than an impressive one, because employers do check.",
      "Before you post, read it out loud, check spelling and dates, and leave out private details such as your home address, ID numbers and your full birth date. Update the profile whenever you learn something new.",
    ],
    takeaways: [
      "Give the AI your real facts, then ask for a short, honest summary.",
      "Delete any skill, title or number you cannot explain in an interview.",
      "Keep private details such as your address and ID numbers off your profile.",
    ],
  },
  {
    id: "learn-a-skill-with-ai",
    level: "Go deeper",
    title: "Use AI as a free tutor to learn a new skill",
    minutes: 3,
    summary: "Ask for a 7-day plan, short lessons and practice questions, then check the facts.",
    paragraphs: [
      "A chatbot can act like a patient tutor. Tell it what you want to learn, how much time you have, and your level. For example: \"I am a beginner. Make me a 7-day plan to learn basic spreadsheet skills, 30 minutes a day, with one small exercise each day.\"",
      "Each day, ask it to explain one idea in simple words, give you three practice questions, and then check your answers. If you do not understand something, say so and ask for an example. Teaching the idea back in your own words is a strong way to remember it.",
      "AI can make mistakes, so confirm important facts in the tool's own help pages or a trusted course. Finish by making something real, such as a small sheet or a short document, and keep it as proof of what you can do.",
    ],
    takeaways: [
      "Tell the AI your goal, your level and your daily time, and ask for a 7-day plan.",
      "Ask for practice questions and explain the idea back in your own words.",
      "Confirm important facts in official help pages, then make something real.",
    ],
  },
  {
    id: "ai-simple-budget-helper",
    level: "Use it",
    title: "Use AI to organize a simple monthly budget",
    minutes: 3,
    summary: "Let AI sort your own numbers into a clear list. It does not replace financial advice.",
    paragraphs: [
      "A budget is easier when your numbers are in a clear list. Write your income and your regular costs, such as rent, food, transport, load, bills and savings. Do not include account numbers or passwords. Then ask: \"Organize these into a monthly budget table and show what is left each month.\"",
      "Ask follow-up questions, such as \"Which three costs are the biggest?\" or \"What happens if I set aside 10 percent each month?\" Use the answers as ideas to think about, and check the arithmetic yourself, because AI can get sums wrong.",
      "This is general information, not financial advice. For decisions about loans, investments or taxes, ask a qualified person or the official agency. The Finance Desk on this site has calculators you can use to double-check your numbers.",
    ],
    takeaways: [
      "Give the AI your income and regular costs, but never account numbers or passwords.",
      "Check the sums yourself, since AI can get arithmetic wrong.",
      "For loans, investments and taxes, ask a qualified person or the official agency.",
    ],
  },
  {
    id: "ai-understand-job-offer",
    level: "Stay safe",
    title: "Use AI to understand a job offer, and know when to ask a person",
    minutes: 3,
    summary: "AI can explain hard words in an offer letter, but it cannot confirm that a job is real.",
    paragraphs: [
      "Offer letters and contracts can use hard English. You can ask a chatbot to explain a term in simple words, for example \"What does probationary period mean?\" or \"Explain this sentence like I am new to work.\" This helps you know what to ask the employer.",
      "Remove your name, address, ID numbers and the salary details before you paste anything. Ask the AI to list questions you should ask, such as pay dates, working hours, benefits and how to end the job. Then ask the employer or HR those questions in writing.",
      "AI cannot tell you whether a company or an offer is real, and it is not a lawyer. A real employer does not ask you to pay to get hired. For legal doubts, ask a lawyer, a labor office or a trusted person. If anything feels rushed or unclear, pause and check it first.",
    ],
    takeaways: [
      "Ask AI to explain hard terms in simple words and to list questions to ask.",
      "Remove your name, ID numbers and pay details before pasting any text.",
      "AI cannot confirm a job is real or give legal advice; never pay to get hired.",
    ],
  },
];

export interface AiVideo {
  id: string;
  title: string;
  seconds: number;
  file: string;
  poster: string;
  summary: string;
}

export const AI_VIDEOS: AiVideo[] = [
  { id: 'what-is-ai', title: 'What is AI? In 30 seconds', seconds: 24, file: '/videos/ai-what-is-ai.mp4', poster: '/videos/ai-what-is-ai.jpg', summary: 'AI learns patterns from many examples. It is a powerful pattern tool, not a thinking person.' },
  { id: 'good-prompts', title: 'How to ask AI better', seconds: 28, file: '/videos/ai-good-prompts.mp4', poster: '/videos/ai-good-prompts.jpg', summary: 'Four habits for a better prompt: role, background, task and format. Then refine with follow-ups.' },
  { id: 'stay-safe', title: 'Using AI safely', seconds: 24, file: '/videos/ai-stay-safe.mp4', poster: '/videos/ai-stay-safe.jpg', summary: 'Keep secrets out of chats, verify urgent money requests, check facts, and never pay to get hired.' },
  { id: 'meet-assistants', title: 'Who makes the big AI assistants?', seconds: 20, file: '/videos/ai-meet-assistants.mp4', poster: '/videos/ai-meet-assistants.jpg', summary: 'Six well-known assistants and who makes them: ChatGPT, Claude, Gemini, Copilot, Perplexity and Llama.' },
  { id: 'ai-timeline', title: 'How AI started in 5 dates', seconds: 28, file: '/videos/ai-ai-timeline.mp4', poster: '/videos/ai-ai-timeline.jpg', summary: 'From Alan Turing in 1950 to the launch of ChatGPT in 2022.' },
  { id: 'why-ai-wrong', title: 'Why AI gets things wrong', seconds: 24, file: '/videos/ai-why-ai-wrong.mp4', poster: '/videos/ai-why-ai-wrong.jpg', summary: 'AI predicts likely text, so confident answers can still be wrong. Check what matters.' },
  { id: 'ai-for-students', title: 'AI for students: 3 smart ways', seconds: 24, file: '/videos/ai-ai-for-students.mp4', poster: '/videos/ai-ai-for-students.jpg', summary: 'Use AI to explain, quiz and plan, not to copy answers.' },
  { id: 'spot-fake', title: 'Spot fake AI content', seconds: 24, file: '/videos/ai-spot-fake.mp4', poster: '/videos/ai-spot-fake.jpg', summary: 'Four habits: check the source, find a second report, try a reverse image search, and pause before sharing.' },
  { id: 'free-or-paid', title: 'Free or paid AI?', seconds: 24, file: '/videos/ai-free-or-paid.mp4', poster: '/videos/ai-free-or-paid.jpg', summary: 'Start free, compare on the same task, and pay only for limits you actually hit.' },
  { id: 'ai-and-jobs', title: 'AI and your job', seconds: 24, file: '/videos/ai-ai-and-jobs.mp4', poster: '/videos/ai-ai-and-jobs.jpg', summary: 'Three skills that stay valuable: communication, checking quality and judgement.' },
  { id: 'choose-assistant', title: 'ChatGPT, Claude or Gemini? How to choose', seconds: 24, file: '/videos/ai-choose-assistant.mp4', poster: '/videos/ai-choose-assistant.jpg', summary: 'Test two or three assistants on the same task and compare accuracy, tone and limits.' },
  { id: 'never-tell-chatbot', title: '5 things never to tell a chatbot', seconds: 20, file: '/videos/ai-never-tell-chatbot.mp4', poster: '/videos/ai-never-tell-chatbot.jpg', summary: 'Keep passwords, card details, ID numbers, private details and other people\'s data out of chats.' },
  { id: 'what-is-agent', title: 'What is an AI agent?', seconds: 24, file: '/videos/ai-what-is-agent.mp4', poster: '/videos/ai-what-is-agent.jpg', summary: 'An AI that plans steps and uses tools to finish a task, not just answer a question.' },
  { id: 'what-is-token', title: 'What is a token?', seconds: 20, file: '/videos/ai-what-is-token.mp4', poster: '/videos/ai-what-is-token.jpg', summary: 'AI reads in small chunks of text and can only handle so much at once.' },
  { id: 'ai-glossary', title: 'AI words made simple', seconds: 28, file: '/videos/ai-ai-glossary.mp4', poster: '/videos/ai-ai-glossary.jpg', summary: 'Prompt, model, LLM, hallucination and agent, each explained in one line.' },
  { id: 'image-generators', title: 'How AI makes images', seconds: 24, file: '/videos/ai-image-generators.mp4', poster: '/videos/ai-image-generators.jpg', summary: 'AI learns from many images, then builds a brand-new picture from your description.' },
  { id: 'why-answers-change', title: 'Why AI answers differently each time', seconds: 20, file: '/videos/ai-why-answers-change.mp4', poster: '/videos/ai-why-answers-change.jpg', summary: 'AI builds text with some variety, so check facts against a source.' },
  { id: 'ai-memory', title: 'Does AI remember you?', seconds: 20, file: '/videos/ai-ai-memory.mp4', poster: '/videos/ai-ai-memory.jpg', summary: 'It depends on the assistant. Check memory and history settings, and never share secrets.' },
  { id: 'ai-at-work', title: 'Is AI safe to use at work?', seconds: 20, file: '/videos/ai-ai-at-work.mp4', poster: '/videos/ai-ai-at-work.jpg', summary: 'Read your employer\'s policy, keep confidential data out and review everything.' },
  { id: 'five-uses', title: '5 ways to use AI this week', seconds: 28, file: '/videos/ai-five-uses.mp4', poster: '/videos/ai-five-uses.jpg', summary: 'Draft, summarise, explain, plan and brainstorm, with you checking the result.' },
];

export const AI_CHANNELS = {
  youtube: 'https://youtube.com/@planetaihub',
  tiktok: 'https://www.tiktok.com/@planetai_hub',
};

export const AI_EDU_UPDATED = 'December 2026';
export const AI_EDU_BYLINE = 'Written and reviewed by the PlanetAI Hub editorial team';

export const lessonPath = (id: string) => `/ai-education/${id}`;

export const lessonSeo = (l: AiLesson) => ({
  title: `${l.title} | AI Education | PlanetAI Hub`,
  description: l.summary.length > 150 ? `${l.summary.slice(0, 147)}...` : l.summary,
});

export const findLesson = (id: string | undefined | null) => AI_LESSONS.find((l) => l.id === id);

export const lessonIdFromPath = (pathname: string): string | null => {
  const m = pathname.replace(/\/+$/, '').toLowerCase().match(/^\/ai-education\/([a-z0-9-]+)$/);
  return m && findLesson(m[1]) ? m[1] : null;
};

export const AI_TIMELINE: TimelineEntry[] = [
  { year: '1950', title: 'Can machines think?', text: 'Alan Turing publishes "Computing Machinery and Intelligence" and proposes a test of whether a machine can hold a conversation that is hard to tell from a human\'s.' },
  { year: '1956', title: 'The name is born', text: 'At a summer workshop at Dartmouth College, researchers including John McCarthy launch the field and the term "artificial intelligence".' },
  { year: '1966', title: 'The first chatbot', text: 'Joseph Weizenbaum at MIT creates ELIZA, a simple program that imitates a conversation by rephrasing what you type. People were surprised how real it felt.' },
  { year: '1997', title: 'A computer beats the chess champion', text: 'IBM\'s Deep Blue defeats world champion Garry Kasparov in a match.' },
  { year: '2012', title: 'Deep learning takes off', text: 'A neural network called AlexNet wins a major image-recognition contest by a wide margin, starting the modern deep learning boom.' },
  { year: '2016', title: 'AlphaGo beats a Go master', text: 'Google DeepMind\'s AlphaGo defeats Lee Sedol at Go, a game long considered too complex for computers.' },
  { year: '2017', title: 'The Transformer', text: 'Google researchers publish "Attention Is All You Need", introducing the Transformer design that today\'s chatbots are built on.' },
  { year: '2020', title: 'GPT-3 shows what scale can do', text: 'OpenAI releases GPT-3, a language model able to write, summarise and answer questions with very little instruction.' },
  { year: '2022', title: 'ChatGPT goes mainstream', text: 'OpenAI launches ChatGPT in November. A chatbot anyone can use reaches a huge audience within weeks.' },
  { year: '2023', title: 'A race of assistants', text: 'Many assistants arrive or expand, including Claude, Google\'s Gemini and Meta\'s Llama models, and AI starts appearing inside everyday apps.' },
  { year: 'Today', title: 'Assistants that see, hear and act', text: 'Modern assistants work with text, images, audio and files, search the web, and can carry out multi-step tasks. Features change quickly, so check each tool\'s own site for what it can do now.' },
];

export const AI_MODELS: ModelEntry[] = [
  { name: 'ChatGPT', maker: 'OpenAI', url: 'https://chatgpt.com', text: 'The assistant that made AI chat famous. A good all-round starting point for writing, learning and brainstorming.' },
  { name: 'Claude', maker: 'Anthropic', url: 'https://claude.ai', text: 'An assistant known for careful writing and handling long documents. Useful for summaries, drafting and analysis.' },
  { name: 'Gemini', maker: 'Google', url: 'https://gemini.google.com', text: 'Google\'s assistant, connected to Google services such as Search, Gmail and Docs for people who already use them.' },
  { name: 'Microsoft Copilot', maker: 'Microsoft', url: 'https://copilot.microsoft.com', text: 'Microsoft\'s assistant, available on the web and built into Windows and Microsoft 365 apps.' },
  { name: 'Perplexity', maker: 'Perplexity AI', url: 'https://www.perplexity.ai', text: 'An answer engine that searches the web and shows its sources, handy when you want to check where something came from.' },
  { name: 'Llama', maker: 'Meta', url: 'https://www.llama.com', text: 'A family of models with openly downloadable weights, which developers can run and adapt themselves.', open: true },
];

export const AI_GLOSSARY: Array<{ term: string; meaning: string }> = [
  { term: 'Model', meaning: 'The trained AI system that turns your input into an output.' },
  { term: 'LLM (large language model)', meaning: 'A model trained on huge amounts of text so it can read and write language.' },
  { term: 'Prompt', meaning: 'The instruction or question you give to an AI.' },
  { term: 'Hallucination', meaning: 'A confident answer that is wrong or made up.' },
  { term: 'Training data', meaning: 'The examples a model learned from before you used it.' },
  { term: 'Generative AI', meaning: 'AI that creates new text, images, audio or video.' },
  { term: 'Multimodal', meaning: 'Able to work with more than one kind of input, such as text and images.' },
  { term: 'Token', meaning: 'A small chunk of text (part of a word) that models read and write. Usage limits are often counted in tokens.' },
  { term: 'AI agent', meaning: 'An AI that can take several steps or use tools to finish a task, not only chat.' },
  { term: 'Open weights', meaning: 'A model whose trained settings are published so others can run and adapt it.' },
];

export const AI_QUIZ: QuizQuestion[] = [
  { q: 'What is a "hallucination" in AI?', options: ['A confident answer that is wrong or made up', 'A slow internet connection', 'A picture the AI draws'], answer: 0, why: 'Chatbots can produce fluent text that is not true, so important facts should be checked.' },
  { q: 'Which is the safest thing to type into a chatbot?', options: ['Your bank password', 'A request to explain a topic simply', 'A photo of your ID'], answer: 1, why: 'Keep passwords, card numbers and private documents out of chats.' },
  { q: 'Who coined the term "artificial intelligence" at the 1956 Dartmouth workshop?', options: ['John McCarthy and colleagues', 'Steve Jobs', 'Bill Gates'], answer: 0, why: 'John McCarthy and fellow researchers launched the field and the name in 1956.' },
  { q: 'What makes a prompt work better?', options: ['Keeping it as short as possible', 'Giving role, background, task and format', 'Writing in capital letters'], answer: 1, why: 'Clear context and a described output format give the AI more to work with.' },
  { q: 'A caller who sounds like your relative urgently asks for money. What should you do?', options: ['Send it quickly', 'Hang up and call them on a number you already know', 'Reply with your card details'], answer: 1, why: 'AI voices can be faked. Verify through a second channel you trust.' },
];
