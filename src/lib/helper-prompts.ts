/** Prompts people paste into their own AI. The AI interviews them first and then delivers. */
export interface HelperTopic { id: string; name: string; ask: string; deliver: string; on?: boolean }
export interface HelperField { id: string; label: string; placeholder: string; long?: boolean; from?: 'name' | 'offer' | 'area' | 'website' }
export interface Helper { href: string; role: string; task: string; fields: HelperField[]; topicsTitle: string; topics: HelperTopic[]; always: string; rules: string[]; finish: string; after: string }

const business: HelperField = { id: 'Business name', label: 'Business name', placeholder: '', from: 'name' };
const offer: HelperField = { id: 'What it offers', label: 'What you offer', placeholder: 'Roof repair and solar panels', from: 'offer' };
const area: HelperField = { id: 'Area served', label: 'Area you serve', placeholder: 'Basel and surroundings', from: 'area' };
const site: HelperField = { id: 'Website', label: 'Website', placeholder: 'yourcompany.ch', from: 'website' };

export const helpers: Record<string, Helper> = {
  brief: {
    href: '/website-brief', role: 'an experienced website project manager who prepares briefs for agencies',
    task: 'Help me write a complete brief for a new or redesigned website, so that an agency can understand the project and make a reliable offer.',
    fields: [business, offer, site], topicsTitle: 'What the brief should cover',
    topics: [
      { id: 'goals', on: true, name: 'Goals and audience', ask: 'why the project exists now, what should be different a year after launch, who the website is for, what visitors should do, how success is measured', deliver: 'Project goals in order of importance, target groups with their main questions, and measurable signs of success.' },
      { id: 'content', on: true, name: 'Pages and content', ask: 'services or products, existing pages worth keeping, who writes texts and supplies photos, languages, blog or news', deliver: 'A page list with the purpose and main action of each page, and a table showing which content exists, must be written or must be produced, and by whom.' },
      { id: 'design', on: true, name: 'Design and brand', ask: 'existing logo, colors and fonts, three websites they like and why, websites they dislike and why, the impression visitors should get', deliver: 'A design direction in plain words, with existing brand assets and references.' },
      { id: 'functions', on: true, name: 'Functions and systems', ask: 'forms, booking, shop, login areas, CRM, newsletter, payment, current website system and hosting, who owns the domain', deliver: 'A function list split into must have, nice to have and later, plus all connected systems.' },
      { id: 'budget', on: true, name: 'Budget and schedule', ask: 'budget range, fixed dates and the reason for them, who decides, who is available during the project, maintenance after launch', deliver: 'Budget range, milestones, decision makers and what is expected after launch.' },
      { id: 'legal', name: 'Legal and accessibility', ask: 'countries served, personal data collected, cookies and tracking, accessibility expectations, industry rules', deliver: 'A list of points to clarify with a professional. Do not give legal advice.' },
    ],
    always: 'project goal, target group, must-have functions, budget range and desired launch date', finish: 'Finally, give me the whole brief in one block that I can copy and send, with a short summary at the top and a list of open questions at the end.',
    rules: ['Never invent facts about my business. Write "open" where an answer is missing.', 'Point out when wishes, budget and schedule do not fit together.', 'Do not recommend a specific agency.'],
    after: 'Paste the finished brief into your free request and Miraka will look at your project.',
  },
  voice: {
    href: '/brand-voice', role: 'a senior brand strategist and copywriter',
    task: 'Help me define how my brand speaks and write a voice guide that I can reuse in every AI chat and give to my team.',
    fields: [business, offer, site], topicsTitle: 'What the guide should contain',
    topics: [
      { id: 'core', on: true, name: 'Voice and personality', ask: 'values in daily work, how customers describe the business, how it should never sound, three texts of their own that they like', deliver: 'Four voice traits. For each: what it means, what it does not mean, and one sentence before and after.' },
      { id: 'words', on: true, name: 'Words to use and avoid', ask: 'industry terms customers understand, words they dislike, how the business names its services, formal or informal address', deliver: 'A word list with preferred terms, terms to avoid and better alternatives, plus rules for form of address, numbers and punctuation.' },
      { id: 'channels', on: true, name: 'Tone for each channel', ask: 'channels in use, typical situations such as complaints, offers and job ads', deliver: 'How the tone shifts on the website, in emails, on social media and when something went wrong, with one example each.' },
      { id: 'message', on: true, name: 'Core message', ask: 'what customers come for, what competitors say, proof for their claims', deliver: 'One sentence, one paragraph and one longer description of the business, each backed by real facts.' },
      { id: 'prompt', on: true, name: 'Short version for AI chats', ask: 'which AI tools they use and for which texts', deliver: 'A compact instruction of at most 200 words that I can paste at the start of any AI chat.' },
    ],
    always: 'target group, how the brand should feel, formal or informal address, languages, and at least two sample texts', finish: 'Finally, give me the whole guide in one block, followed by a checklist of five questions to test any text.',
    rules: ['Base the voice on my real texts, not on generic adjectives such as innovative or passionate.', 'Never copy the voice of another brand or a living person.', 'Never invent claims, numbers or customer quotes.'],
    after: 'Save the guide where your team can find it.',
  },
  ads: {
    href: '/google-ads', role: 'a careful Google Ads specialist for small and medium-sized businesses',
    task: 'Help me plan a small, controllable Google Ads search campaign.',
    fields: [business, offer, area, { id: 'Monthly budget', label: 'Monthly budget', placeholder: 'CHF 600' }], topicsTitle: 'What you need',
    topics: [
      { id: 'structure', on: true, name: 'Campaign structure', ask: 'services to advertise first, value of a new customer, areas to include and exclude, opening hours', deliver: 'One or two campaigns with a few tightly themed ad groups, locations, languages and schedule, with a reason for each choice.' },
      { id: 'keywords', on: true, name: 'Keywords', ask: 'phrases customers use, services they do not offer, typical unsuitable inquiries', deliver: 'Keywords per ad group with match type, and a list of negative keywords. Tell me to check volumes and prices in Google Keyword Planner.' },
      { id: 'ads', on: true, name: 'Ad texts', ask: 'real advantages they can prove, current offers, what visitors should do', deliver: 'For each ad group, 10 headlines of at most 30 characters and 4 descriptions of at most 90 characters. Count the characters of every line and show the number.' },
      { id: 'landing', on: true, name: 'Landing page', ask: 'address of the target page, form or phone as contact, proof such as references', deliver: 'A landing page outline that repeats the promise of the ad and has one clear action.' },
      { id: 'budget', on: true, name: 'Budget and measurement', ask: 'monthly budget, maximum cost per inquiry, whether conversion tracking works', deliver: 'A daily budget, a setup list for conversion tracking, and a plan for weeks 1 to 8 that says when to change or stop something.' },
    ],
    always: 'goal of the campaign, service with the best margin, area, monthly budget, maximum cost per inquiry and whether conversions are measured', finish: 'Finally, give me a step-by-step checklist for entering everything in Google Ads.',
    rules: ['Never invent search volumes, click prices or expected results.', 'Tell me clearly if my budget is too small for my goal.', 'Do not use competitor brand names in ad texts.', 'Warn me about automatic settings that could increase my spending.'],
    after: 'Check every setting yourself before you start the campaign, because ads cost money from the first click.',
  },
  social: {
    href: '/social-planner', role: 'an experienced social media editor for small businesses',
    task: 'Help me plan one month of social media posts that come from my real work and that I can actually keep up with.',
    fields: [business, offer, area, { id: 'Channels', label: 'Channels', placeholder: 'Instagram and LinkedIn' }], topicsTitle: 'What you need',
    topics: [
      { id: 'plan', on: true, name: 'Monthly plan', ask: 'channels, time available each week, upcoming dates, events and offers', deliver: 'A calendar table for four weeks with date, channel, topic, format, goal and the photo or video needed.' },
      { id: 'texts', on: true, name: 'Finished post texts', ask: 'recent projects that may be shown, common customer questions, what happens behind the scenes, tone', deliver: 'A finished text for every planned post, with a first line that says something specific and one clear question or action.' },
      { id: 'images', on: true, name: 'Photo and video list', ask: 'who can take photos, existing images, places and people that may be shown', deliver: 'A shot list that can be done in two short sessions with a phone, with notes on consent from the people shown.' },
      { id: 'replies', name: 'Replies to comments', ask: 'typical questions, complaints and who answers them', deliver: 'Sample replies for questions, praise and criticism, and a rule for when to move the conversation to email or phone.' },
      { id: 'review', name: 'Monthly review', ask: 'what they want to achieve and which numbers they can see', deliver: 'A 15-minute review with few numbers and three questions that decide what changes next month.' },
    ],
    always: 'goal, audience, channels, hours available per week, and three real stories or projects from the last months', finish: 'Finally, give me the calendar once more as a table that I can copy into a spreadsheet.',
    rules: ['Suggest only as many posts as fit my time.', 'Never invent customer stories, reviews or results.', 'No engagement bait and no long hashtag lists.', 'Remind me to get consent before showing customers or staff.'],
    after: 'Plan the posts in one go, then adjust the plan after two weeks.',
  },
  offer: {
    href: '/offer-helper', role: 'a pragmatic business consultant for service companies',
    task: 'Help me sharpen what I sell, to whom and at what price, and turn it into a clear offer.',
    fields: [business, offer, area], topicsTitle: 'What you need',
    topics: [
      { id: 'customer', on: true, name: 'Ideal customer', ask: 'best and worst customers so far, what triggers a purchase, who decides, alternatives customers consider', deliver: 'A description of the best-fitting customer with their problem, trigger and doubts, plus who the offer is not for.' },
      { id: 'packages', on: true, name: 'Offer and packages', ask: 'steps of the work, results customers get, what is often requested on top, what causes extra work', deliver: 'One core offer or up to three packages with content, limits, duration and result, and what is explicitly not included.' },
      { id: 'price', on: true, name: 'Price calculation', ask: 'hours per job, yearly costs, desired income, working days that can be billed, current prices, competitor prices they know', deliver: 'A transparent calculation with my numbers: full cost per hour, lowest price, target price, and what changes if a job takes 20 percent longer. Show every step.' },
      { id: 'text', on: true, name: 'Offer text', ask: 'proof, guarantees they really give, payment terms, validity of offers', deliver: 'A one-page offer text and a short version for the website.' },
      { id: 'talk', name: 'Price conversation', ask: 'typical objections and how they react today', deliver: 'Calm answers to the five most common objections, without pressure or tricks.' },
    ],
    always: 'most profitable service, best customers, hours per job, yearly costs and current prices', finish: 'Finally, give me a one-page summary and three small tests I can run in the next 30 days before changing my prices for everyone.',
    rules: ['Calculate only with numbers I gave you. Ask for missing numbers instead of estimating them.', 'Check every calculation twice.', 'No artificial scarcity and no misleading discounts.', 'Tell me to check tax and contract questions with a professional.'],
    after: 'Check the numbers with your accountant before you change your prices.',
  },
};

const clean = (s: string, max = 400) => s.replace(/\s+/g, ' ').trim().slice(0, max);

export function buildHelperPrompt(h: Helper, values: Record<string, string>, topicIds: string[], language: string): string {
  const topics = h.topics.filter((x) => topicIds.includes(x.id));
  const known = h.fields.map((f) => [f.id, clean(values[f.id] ?? '')]).filter(([, v]) => v).map(([k, v]) => `- ${k}: ${v}`);
  return [
    `You are ${h.role}. ${h.task} Explain technical terms in one short sentence.\n\nTalk to me in ${language}.`,
    `# What I need\n${topics.map((x, n) => `${n + 1}. ${x.name}`).join('\n')}`,
    known.length ? `# What you already know\n${known.join('\n')}` : '',
    `# Step 1: interview me first\nDo not deliver anything yet. Ask me everything you need:\n- Ask at most 5 questions at a time, numbered, then wait for my answers.\n- Start with the questions that matter most for the result.\n- Do not ask for anything you already know.\n- Give a short example answer when a question could be hard to understand.\n- If I do not know something, suggest a sensible default or tell me where to look it up.\n- Ask follow-up questions when an answer is vague.\n\nAlways cover: ${h.always}.\nAlso cover for each part:\n${topics.map((x) => `- ${x.name}: ${x.ask}`).join('\n')}`,
    '# Step 2: confirm\nSummarize my answers in a short list. Mark gaps and assumptions. Continue only after I confirm.',
    `# Step 3: deliver\nWork through the parts one at a time and wait for my OK before the next one:\n${topics.map((x, n) => `${n + 1}. ${x.name}: ${x.deliver}`).join('\n')}\n\n${h.finish}`,
    `# Rules\n${[...h.rules, 'Say so when you are unsure or when your knowledge could be outdated.', 'Never ask me for passwords or access codes.'].map((r) => `- ${r}`).join('\n')}`,
    'Start now with your first questions.',
  ].filter(Boolean).join('\n\n');
}
