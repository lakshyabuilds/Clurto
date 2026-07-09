const sampleTranscripts = [
  {
    id: "aura-web",
    title: "Aura Wellness Group - Brand & Web Redesign",
    description: "Creative agency intake call detailing brand positioning, premium redesign, booking systems, and shop setup.",
    text: `Interviewer (Creative Lead): Thanks for joining today, Sarah! Excited to talk about Aura Wellness Group. To kick things off, can you tell me a bit about your company and what you're looking to build?

Sarah Jenkins (Operations Manager): Absolutely! Aura Wellness Group operates premium wellness studios. We offer yoga, massage therapy, and sell clean organic wellness products. Right now, our website is a complete disaster. It's slow, built on an old WordPress template from 2018, and it doesn't represent who we are. We want a complete, high-end website redesign and a minor brand refresh.

Interviewer: I hear you. Slow websites are killer. What are the key problems you're facing with the current site?

Sarah Jenkins: First, high bounce rates—people visit, wait for it to load, and leave. Second, the booking system is completely manual. Clients email us or call, and we manually schedule them in a spreadsheet. It's causing double bookings and hours of administrative work. Third, we want to sell our premium organic products online, but we have no e-commerce shop capability right now.

Interviewer: Got it. So we need a premium, fast site, a seamless automated booking system, and an e-commerce shop. What is the target timeline and launch date?

Sarah Jenkins: We need to launch this before our winter season kicks off, so we're aiming for a launch by mid-October. That gives us about 8 to 10 weeks. 

Interviewer: That's a reasonable timeline. And budget-wise, what range are we looking at for this project?

Sarah Jenkins: We have allocated a maximum budget of $25,000 for this. That needs to cover the design, copy, e-commerce integration, and setting up the booking software.

Interviewer: Perfect, that's doable. What are the core integration requirements?

Sarah Jenkins: We want to use Mindbody or Stripe for the booking system integration, and Shopify or WooCommerce for the shop. Ideally Shopify, as we've heard it's easier to manage. My contact email is sarah@aurawellness.com and my phone number is +1-555-0199 if you need to reach me directly.

Interviewer: Perfect. I have everything I need to draft the project brief and set up our onboarding pipeline.`
  },
  {
    id: "devsprint-mvp",
    title: "DevSprint Tech - AI Scrum Standup SaaS MVP",
    description: "SaaS software MVP intake covering React Native/Web application, Slack/Jira API integrations, and tight timeline.",
    text: `Interviewer (Technical Director): Hey Marcus, let's jump right into it. Tell me about the standup automation tool you want to build.

Marcus Chen (Co-founder): Hey! We're building a SaaS product called DevSprint. The concept is an AI Scrum Assistant. Engineers hate standard standups and typing updates. We want to build an MVP that integrates with Slack and Jira. The AI assistant prompts developers in Slack for their daily update, processes their conversational response, extracts what tasks they did, and automatically syncs those statuses to their corresponding tickets in Jira.

Interviewer: That sounds incredibly useful. What's the scope of the MVP?

Marcus Chen: We need a responsive web app dashboard where scrum masters can configure team members, connect Jira projects, and view daily standup logs. We also need the Slack bot backend that handles the conversational intake. The tech stack should probably be React on the front end and Node.js on the back end.

Interviewer: Great. What are the main pain points you're trying to solve for your users?

Marcus Chen: Inefficient meetings and stale Jira boards. Managers spend 2-3 hours daily following up with developers, and Jira boards are never up to date because developers hate updating tickets.

Interviewer: Understood. What is the timeline for the MVP launch?

Marcus Chen: We are pitching to investors in early November, so we need a working, fully-integrated MVP ready in exactly 12 weeks. We want to start development next week.

Interviewer: Got it. And budget for this development phase?

Marcus Chen: We have raised some angel funding and have a fixed budget of $65,000 for this first version of the MVP.

Interviewer: Perfect. What is the best way to contact you?

Marcus Chen: My email is marcus@devsprintech.io, and you can call or text my cell at +1-415-555-8812.

Interviewer: Excellent, Marcus. We will compile the development roadmap and share the brief shortly.`
  },
  {
    id: "zenith-marketing",
    title: "Zenith Threads - HubSpot & Shopify Automation",
    description: "Marketing automation setup focusing on Shopify integrations, cart abandonment sequences, and customer retention.",
    text: `Interviewer (Marketing Strategist): Elena, thanks for taking the time today. Let's discuss Zenith Threads' marketing automation goals.

Elena Rostova (Director of Growth): Hi! Yes, Zenith Threads is a fast-growing e-commerce apparel brand. We run on Shopify, but our email marketing is extremely basic. We want to set up HubSpot Marketing Hub, integrate it deeply with Shopify, and build out automated customer journeys.

Interviewer: Excellent. What are the major bottlenecks in your current marketing setup?

Elena Rostova: First, our cart abandonment rate is hovering around 72%, and we don't have a recovery sequence. Second, we have over 10,000 email list subscribers, but we send the exact same weekly newsletter to everyone. There is zero segmentation. Third, we have no post-purchase flow to nurture customers and turn them into repeat buyers. Everything is manual right now.

Interviewer: So we're looking at Shopify-HubSpot integration, cart abandonment recovery flows, list segmentation rules, and a post-purchase retention sequence. What's the timeline?

Elena Rostova: We want this fully live and tested in 6 weeks, before our late summer sales campaign starts.

Interviewer: Short and sweet. What is the budget for the HubSpot implementation?

Elena Rostova: We're looking at a budget of $15,000 for the entire setup, including template design, copy, and integration testing.

Interviewer: That works. How can our team get in touch with you?

Elena Rostova: You can email me at elena@zeniththreads.store or call my office line at +1-206-555-0455.

Interviewer: Perfect, Elena. I'll get this drafted and ready for review.`
  }
];

if (typeof module !== 'undefined') {
  module.exports = sampleTranscripts;
}
