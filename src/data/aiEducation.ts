export interface AiLesson {
  id: string;
  level: 'Start here' | 'Go deeper' | 'Stay safe';
  title: string;
  minutes: number;
  summary: string;
  paragraphs: string[];
  takeaways: string[];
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
];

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
