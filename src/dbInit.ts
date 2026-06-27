/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DbSchema, ProductDesignWeeklyPlanner, CalendarEvent } from "./types.js";

export function getInitialDbState(): DbSchema {
  const commDaysList = [
    { day: 1, objective: "Introduce yourself and your goals", speakingTopic: "Introduce yourself, what you study, interests, holiday goals, and why you want communication skills.", readingExercise: "Read aloud a news article or book for 5 minutes. Maintain slow pace, full stops.", recordingReminder: "Record a 2-3 minute presentation introducing yourself.", reflectionQuestions: ["Was I clear?", "Did I rush?", "Did I explain properly?", "Did I sound confident?"], unlocked: true },
    { day: 2, objective: "Describe your daily routine", speakingTopic: "Talk about your typical day: wake up, daily activities, what you enjoy, and areas you want to improve.", readingExercise: "Read aloud your favorite article or document for 5 minutes. Keep eye level up.", recordingReminder: "Record 2 minutes detailing your daily routine.", reflectionQuestions: ["Was I clear?", "Did I use too many fillers (um, eh, you know)?", "Did I pause naturally?"], unlocked: false },
    { day: 3, objective: "Why I want to improve communication", speakingTopic: "Discuss school, presentations, product design, career goals, and how confidence helps you.", readingExercise: "Read aloud school or product design notes for 5 minutes.", recordingReminder: "Record a short speech about the value of communication in your career.", reflectionQuestions: ["Was I clear?", "Did I rush?", "Did I explain properly?", "Did I sound confident?"], unlocked: false },
    { day: 4, objective: "My strengths and weaknesses", speakingTopic: "Talk about what you do well, areas you want to improve, and how you plan to tackle them.", readingExercise: "Read aloud any text with high enthusiasm and energy for 5 minutes.", recordingReminder: "Record a 2-minute overview of your core skills and improvement plan.", reflectionQuestions: ["Was I clear?", "Did I sound honest and composed?", "Did I rush?"], unlocked: false },
    { day: 5, objective: "My ideal future", speakingTopic: "Describe your career goals, the skills you want to master, and the life you want to build.", readingExercise: "Read aloud a visionary text or quote collection for 5 minutes.", recordingReminder: "Record a 2-minute presentation about your ideal future.", reflectionQuestions: ["Was I clear?", "Did I show confidence?", "Did I pause properly?"], unlocked: false },
    { day: 6, objective: "What I learned this year", speakingTopic: "Reflect on school lessons, life lessons, and personal growth achieved over the year.", readingExercise: "Read aloud reflections or notes for 5 minutes.", recordingReminder: "Record 2-3 minutes summarizing key lessons learned this year.", reflectionQuestions: ["Was I clear?", "Did I explain my ideas properly?", "Did I sound confident?"], unlocked: false },
    { day: 7, objective: "Free speaking day (Week 1 Review)", speakingTopic: "Choose any topic you like and speak out loud for 3-5 minutes without any notes.", readingExercise: "Read aloud your favorite passage from a book for 5 minutes.", recordingReminder: "Record a 3-minute free speech on a hobby or passion.", reflectionQuestions: ["Was I clear?", "Did I explain my ideas properly?", "Did I sound confident?"], unlocked: false },
    
    { day: 8, objective: "Explain product design to a beginner", speakingTopic: "Explain what product design is in simple terms, as if explaining to someone with no background.", readingExercise: "Read aloud basic definitions of user experience and interface design for 5 minutes.", recordingReminder: "Record a 2-minute introductory talk on Product Design.", reflectionQuestions: ["Did I use simple English?", "Did I finish sentences?", "One idea at a time?"], unlocked: false },
    { day: 9, objective: "Explain your school experience", speakingTopic: "Talk about your school, major courses, what you liked, what was challenging, and your achievements.", readingExercise: "Read aloud technical notes or academic texts for 5 minutes.", recordingReminder: "Record 2-3 minutes explaining your school journey.", reflectionQuestions: ["Was I clear?", "Did I pause naturally?", "Did I sound confident?"], unlocked: false },
    { day: 10, objective: "Describe a challenge and how you solved it", speakingTopic: "Detail a specific school or design hurdle, your thinking process, and the final resolution.", readingExercise: "Read aloud a problem-solving case study or article for 5 minutes.", recordingReminder: "Record a 2-minute summary of the challenge and solution.", reflectionQuestions: ["Was I clear?", "Did I structure the explanation (Problem -> Actions -> Outcome)?"], unlocked: false },
    { day: 11, objective: "Explain your favorite app", speakingTopic: "Talk about your favorite app, why you use it, how it solves problems, and what makes its design great.", readingExercise: "Read aloud product reviews or design critiques for 5 minutes.", recordingReminder: "Record 2 minutes presenting your favorite app's UX.", reflectionQuestions: ["Was I clear?", "Did I structure my thoughts?", "Did I sound confident?"], unlocked: false },
    { day: 12, objective: "Teach someone how to do something simple", speakingTopic: "Explain a simple, step-by-step process (e.g., brewing coffee, wireframing, creating a layer style).", readingExercise: "Read aloud a tutorial or standard operating procedure for 5 minutes.", recordingReminder: "Record a 2-minute instruction guide.", reflectionQuestions: ["Were the steps logical?", "Did I rush?", "Did I sound clear?"], unlocked: false },
    { day: 13, objective: "Talk about a mistake you made and learned from", speakingTopic: "Detail a personal or academic mistake, what went wrong, and the valuable lessons you extracted.", readingExercise: "Read aloud mistake reflections or journal notes for 5 minutes.", recordingReminder: "Record a 2-minute personal lesson speech.", reflectionQuestions: ["Was I clear?", "Did I sound reflective?", "Did I pause properly?"], unlocked: false },
    { day: 14, objective: "Free explanation day (Week 2 Review)", speakingTopic: "Choose any technical or design topic and explain it as clearly and simply as possible.", readingExercise: "Read aloud from a text of your choice for 5 minutes.", recordingReminder: "Record a 3-minute clear explanation on your chosen topic.", reflectionQuestions: ["Was I clear?", "Did I use too many filler words?", "Did I speak slowly?"], unlocked: false },
    
    { day: 15, objective: "A memorable day", speakingTopic: "Tell a compelling story about a specific memorable day in your life. Beginning -> Problem -> Result.", readingExercise: "Read aloud a narrative or descriptive passage for 5 minutes.", recordingReminder: "Record a 3-minute personal narrative.", reflectionQuestions: ["Did I use storytelling formulas?", "Was there a clear beginning, middle, and end?"], unlocked: false },
    { day: 16, objective: "A time you felt proud", speakingTopic: "Share a story about an achievement that made you proud. Detail the effort and final victory.", readingExercise: "Read aloud a motivational speech or triumph story for 5 minutes.", recordingReminder: "Record a 2-minute victory story.", reflectionQuestions: ["Did I show natural enthusiasm?", "Was I clear?", "Did I rush?"], unlocked: false },
    { day: 17, objective: "A time you failed", speakingTopic: "Describe a significant failure, how you felt, and how you recovered. Emphasize learning.", readingExercise: "Read aloud failure-to-success articles or essays for 5 minutes.", recordingReminder: "Record a 3-minute speech on failure and recovery.", reflectionQuestions: ["Was I authentic?", "Did I speak slowly?", "Did I finish sentences?"], unlocked: false },
    { day: 18, objective: "A lesson you learned recently", speakingTopic: "Tell a story about a valuable lesson life, design, or school taught you recently.", readingExercise: "Read aloud personal development books or notes for 5 minutes.", recordingReminder: "Record a 2-minute explanation of the lesson.", reflectionQuestions: ["Was I clear?", "Did I pause naturally?", "Did I sound confident?"], unlocked: false },
    { day: 19, objective: "A difficult decision you made", speakingTopic: "Tell the story of a hard choice you faced, how you weighed options, and the eventual impact.", readingExercise: "Read aloud decision-making frameworks or texts for 5 minutes.", recordingReminder: "Record a 2-3 minute narrative on your decision.", reflectionQuestions: ["Was I clear?", "Did I structure my thoughts?", "Did I sound confident?"], unlocked: false },
    { day: 20, objective: "A person who inspired you", speakingTopic: "Talk about an inspiring person (designer, teacher, relative) and tell a story about their influence.", readingExercise: "Read aloud biography excerpts or profile articles for 5 minutes.", recordingReminder: "Record a 2-minute tribute speech.", reflectionQuestions: ["Was I clear?", "Did I sound passionate?", "Did I avoid filler words?"], unlocked: false },
    { day: 21, objective: "Free storytelling day (Week 3 Review)", speakingTopic: "Choose any prompt and tell a structured story with a clear hook, conflict, and resolution.", readingExercise: "Read aloud from a storytelling masterpiece for 5 minutes.", recordingReminder: "Record a 3-minute custom story.", reflectionQuestions: ["Was I clear?", "Did I keep the listener's attention?", "Did I pause naturally?"], unlocked: false },
    
    { day: 22, objective: "Give a short presentation about yourself", speakingTopic: "Present your skills, career vision, and values as a Product Designer. Speak while standing.", readingExercise: "Read aloud a cover letter or professional profile for 5 minutes.", recordingReminder: "Record a 2-minute professional pitch.", reflectionQuestions: ["Did I sound professional?", "Was my pacing slow and clear?", "Did I stand upright?"], unlocked: false },
    { day: 23, objective: "Present a topic from school", speakingTopic: "Present a concept from your Computer Science studies as if presenting to a class of peers.", readingExercise: "Read aloud standard CS topics or glossary notes for 5 minutes.", recordingReminder: "Record a 3-minute tutorial presentation.", reflectionQuestions: ["Was I clear?", "Did I sound authoritative?", "Did I explain terms properly?"], unlocked: false },
    { day: 24, objective: "Present a product design topic", speakingTopic: "Present a key design concept (e.g. design systems, accessibility) to a professional panel.", readingExercise: "Read aloud design principles and rules for 5 minutes.", recordingReminder: "Record a 3-minute design system presentation.", reflectionQuestions: ["Was I clear?", "Did I present with conviction?", "Did I rush?"], unlocked: false },
    { day: 25, objective: "Mock interview: Tell me about yourself", speakingTopic: "Give a flawless answer to the classic interview question: 'Tell me about yourself'.", readingExercise: "Read aloud interview preparation notes or guides for 5 minutes.", recordingReminder: "Record a 2-minute mock interview answer.", reflectionQuestions: ["Was my answer concise?", "Did I connect my CS studies with Product Design?"], unlocked: false },
    { day: 26, objective: "Explain a difficult idea simply", speakingTopic: "Explain a complex concept (like algorithms, databases, or typography grids) using an analogy.", readingExercise: "Read aloud educational articles or science guides for 5 minutes.", recordingReminder: "Record a 3-minute simplified explanation.", reflectionQuestions: ["Did the analogy make sense?", "Was it clear?", "Did I sound confident?"], unlocked: false },
    { day: 27, objective: "Give a 3-minute speech: Why learning never stops", speakingTopic: "Give an inspiring, structured speech on lifelong learning and continuous adaptation.", readingExercise: "Read aloud philosophy essays or graduation speeches for 5 minutes.", recordingReminder: "Record a 3-minute persuasive speech.", reflectionQuestions: ["Was my speech moving?", "Did I hold eye contact?", "Did I stand upright?"], unlocked: false },
    { day: 28, objective: "Give a TED-style talk: A skill I want to master", speakingTopic: "Deliver a high-impact, personal talk about a design or technical skill you want to master.", readingExercise: "Read aloud popular TED transcripts or outlines for 5 minutes.", recordingReminder: "Record a 3-minute TED-style pitch.", reflectionQuestions: ["Was my voice dynamic?", "Did I start with a hook?", "Did I finish strong?"], unlocked: false },
    { day: 29, objective: "Repeat your weakest day and improve it", speakingTopic: "Pick the day where you felt most stuck or rushed, and repeat the prompt with full clarity.", readingExercise: "Read aloud a challenging text or document for 5 minutes.", recordingReminder: "Record a 2-3 minute improved version of your selected prompt.", reflectionQuestions: ["Did I improve?", "Was it clearer?", "Did I feel more comfortable?"], unlocked: false },
    { day: 30, objective: "Final speech: Who I am becoming", speakingTopic: "Reflect on your 30-day journey. Describe who you are today, who you are becoming, and your design goal.", readingExercise: "Read aloud Oluchi's Mastery Guide reminders for 5 minutes.", recordingReminder: "Record your 3-4 minute graduation speech.", reflectionQuestions: ["Did I speak with confidence?", "Was my pacing perfect?", "Did I express my thoughts clearly?"], unlocked: false }
  ];

  const financeDaysList = [
    { day: 1, topic: "What is Money?", wordOfTheDay: "Money", wordDefinition: "A medium of exchange, a unit of account, and a store of value. It has value because people trust it.", practiceExercise: "Explain money in your own words as if teaching a 10-year-old.", completed: false },
    { day: 2, topic: "Income", wordOfTheDay: "Income", wordDefinition: "Money received, especially on a regular basis, for work or through investments.", practiceExercise: "List all the ways a student can earn money (e.g. freelancing, part-time jobs, tutor).", completed: false },
    { day: 3, topic: "Expenses", wordOfTheDay: "Expense", wordDefinition: "The cost required for something; the money spent on utilities, foods, and other items.", practiceExercise: "Write down every single expense you can remember from the last week.", completed: false },
    { day: 4, topic: "Needs vs Wants", wordOfTheDay: "Opportunity Cost", wordDefinition: "The loss of potential gain from other alternatives when one alternative is chosen.", practiceExercise: "List 10 things you bought recently. Label each as either a Need or a Want.", completed: false },
    { day: 5, topic: "Budgeting", wordOfTheDay: "Budget", wordDefinition: "An estimation of revenue and expenses over a specified future period of time.", practiceExercise: "Create a simple weekly budget based on your real or simulated income.", completed: false },
    { day: 6, topic: "Saving", wordOfTheDay: "Saving", wordDefinition: "The portion of income not spent on current consumption, kept for future use.", practiceExercise: "Set one savings goal with a clear target, budget allocation, and date.", completed: false },
    { day: 7, topic: "Review Week 1", wordOfTheDay: "Emergency Fund", wordDefinition: "An easily accessible stash of money set aside to cover unexpected life expenses.", practiceExercise: "Without looking at your notes, explain Money, Income, Expenses, Needs vs Wants, Budgeting, and Saving to yourself out loud.", completed: false },
    
    { day: 8, topic: "Inflation", wordOfTheDay: "Inflation", wordDefinition: "The general increase in prices and fall in the purchasing value of money over time.", practiceExercise: "Compare prices of 3 common items (milk, bread, rent) today versus 5 years ago.", completed: false },
    { day: 9, topic: "Interest", wordOfTheDay: "Interest", wordDefinition: "Money paid regularly at a particular rate for the use of money lent, or for delaying the repayment of a debt.", practiceExercise: "Explain interest and how banks use interest in one short paragraph.", completed: false },
    { day: 10, topic: "Emergency Funds", wordOfTheDay: "Emergency Fund", wordDefinition: "Financial safety net. Usually 3 to 6 months of living expenses set aside in a secure account.", practiceExercise: "Calculate and estimate exactly how much money you would need for one month of basic expenses.", completed: false },
    { day: 11, topic: "Debt", wordOfTheDay: "Debt", wordDefinition: "Something, typically money, that is owed or due to be paid back.", practiceExercise: "List 3 examples of good debt (e.g. education, mortgage) and bad debt (e.g. high-interest credit card).", completed: false },
    { day: 12, topic: "Assets", wordOfTheDay: "Asset", wordDefinition: "A useful or valuable quality, person, or thing; items of ownership convertible into cash.", practiceExercise: "List all physical, digital, or financial assets you currently own or plan to own.", completed: false },
    { day: 13, topic: "Liabilities", wordOfTheDay: "Liability", wordDefinition: "A person or thing whose presence or behavior is likely to cause embarrassment or disadvantage; debts.", practiceExercise: "Explain the difference between assets and liabilities using a simple example.", completed: false },
    { day: 14, topic: "Review Week 2", wordOfTheDay: "Net Worth", wordDefinition: "The total wealth of an individual, calculated as total assets minus total liabilities.", practiceExercise: "Write a summary explaining Inflation, Interest, Emergency Funds, Debt, Assets, and Liabilities.", completed: false },
    
    { day: 15, topic: "Active Income", wordOfTheDay: "Active Income", wordDefinition: "Income for which services are performed (wages, tips, salaries, commission).", practiceExercise: "List active income sources available to Computer Science and Product Design students.", completed: false },
    { day: 16, topic: "Passive Income", wordOfTheDay: "Passive Income", wordDefinition: "Earnings derived from a rental property, limited partnership, or other enterprise in which a person is not actively involved.", practiceExercise: "Research and outline three realistic examples of passive income (e.g., templates, course, stock dividends).", completed: false },
    { day: 17, topic: "Freelancing", wordOfTheDay: "Freelancer", wordDefinition: "A person who is self-employed and not committed to a particular employer long-term.", practiceExercise: "Research one major freelancing platform (e.g., Upwork, Fiverr, Toptal) and list its fee structures.", completed: false },
    { day: 18, topic: "Entrepreneurship", wordOfTheDay: "Entrepreneur", wordDefinition: "The activity of setting up a business or businesses, taking on financial risks in the hope of profit.", practiceExercise: "List three small business ideas you could realistically launch with less than $200.", completed: false },
    { day: 19, topic: "Revenue", wordOfTheDay: "Revenue", wordDefinition: "The total amount of money brought in by a company's operations, measured before any expenses are subtracted.", practiceExercise: "Explain revenue in your own words, using a lemonade stand analogy.", completed: false },
    { day: 20, topic: "Profit", wordOfTheDay: "Profit", wordDefinition: "A financial gain, especially the difference between the amount earned and the amount spent in buying, operating, or producing.", practiceExercise: "Explain the difference between revenue and profit using a real-world example.", completed: false },
    { day: 21, topic: "Review Week 3", wordOfTheDay: "Cash Flow", wordDefinition: "The total amount of money being transferred into and out of a business, especially affecting liquidity.", practiceExercise: "Describe how active income, passive income, freelancing, and entrepreneurship create profit.", completed: false },
    
    { day: 22, topic: "Investing", wordOfTheDay: "Investment", wordDefinition: "The action or process of investing money for profit or material result.", practiceExercise: "Explain why people invest and how it beats standard cash inflation.", completed: false },
    { day: 23, topic: "Stocks", wordOfTheDay: "Stock", wordDefinition: "A share which entitles the holder to a fixed dividend or to a share of the profits of a company.", practiceExercise: "Research a publicly traded tech company (e.g., Apple, Google) and list what a stock represents.", completed: false },
    { day: 24, topic: "Bonds", wordOfTheDay: "Bond", wordDefinition: "A fixed-income instrument that represents a loan made by an investor to a borrower (typically corporate or governmental).", practiceExercise: "Create a brief table comparing Stocks vs Bonds in terms of risk and returns.", completed: false },
    { day: 25, topic: "ETFs", wordOfTheDay: "ETF", wordDefinition: "Exchange-Traded Fund. A type of investment fund that is traded on a stock exchange and holds multiple underlying assets.", practiceExercise: "Explain ETFs in simple language to someone who has never invested.", completed: false },
    { day: 26, topic: "Mutual Funds", wordOfTheDay: "Mutual Fund", wordDefinition: "An investment program funded by shareholders that trades in diversified holdings and is professionally managed.", practiceExercise: "Write a comparison detailing the difference between index ETFs and actively-managed mutual funds.", completed: false },
    { day: 27, topic: "Diversification", wordOfTheDay: "Diversification", wordDefinition: "The practice of spreading investments around so that exposure to any one type of asset is limited.", practiceExercise: "Explain why putting all your savings into a single cryptocurrency or stock is extremely risky.", completed: false },
    { day: 28, topic: "Compound Interest", wordOfTheDay: "Compound Interest", wordDefinition: "Interest calculated on the initial principal and also on the accumulated interest of previous periods.", practiceExercise: "Explain why compound interest is called the eighth wonder of the world.", completed: false },
    { day: 29, topic: "Financial Scams", wordOfTheDay: "Ponzi Scheme", wordDefinition: "A form of fraud in which belief in the success of a nonexistent enterprise is fostered by the payment of quick returns to the first investors.", practiceExercise: "List five scam warning signs (e.g. guaranteed high returns, pressure, lack of registration).", completed: false },
    { day: 30, topic: "Final Test", wordOfTheDay: "Financial Independence", wordDefinition: "The status of having enough personal wealth to live without having to work actively for basic necessities.", practiceExercise: "Without notes, explain Money, Budgeting, Saving, Inflation, Interest, Emergency Funds, Debt, Assets, Liabilities, Earning, Investing, and Scams.", completed: false }
  ];

  const designConceptsList = [
    // Phase 1: Foundation
    { id: 1, title: "Introduction to Product Design", phase: "Phase 1: Foundation", completed: false },
    { id: 2, title: "Design Thinking", phase: "Phase 1: Foundation", completed: false },
    { id: 3, title: "Human-Centered Design", phase: "Phase 1: Foundation", completed: false },
    { id: 4, title: "Creativity and Problem Solving", phase: "Phase 1: Foundation", completed: false },
    { id: 5, title: "Digital Product Fundamentals", phase: "Phase 1: Foundation", completed: false },
    // Phase 2: UX Design
    { id: 6, title: "User Experience (UX) Fundamentals", phase: "Phase 2: UX Design", completed: false },
    { id: 7, title: "User Research", phase: "Phase 2: UX Design", completed: false },
    { id: 8, title: "Information Architecture", phase: "Phase 2: UX Design", completed: false },
    { id: 9, title: "User Flows", phase: "Phase 2: UX Design", completed: false },
    { id: 10, title: "Wireframing", phase: "Phase 2: UX Design", completed: false },
    { id: 11, title: "Usability Testing", phase: "Phase 2: UX Design", completed: false },
    // Phase 3: UI Design
    { id: 12, title: "Visual Design Principles", phase: "Phase 3: UI Design", completed: false },
    { id: 13, title: "Typography", phase: "Phase 3: UI Design", completed: false },
    { id: 14, title: "Color Theory", phase: "Phase 3: UI Design", completed: false },
    { id: 15, title: "Layout and Spacing", phase: "Phase 3: UI Design", completed: false },
    { id: 16, title: "User Interface Design", phase: "Phase 3: UI Design", completed: false },
    { id: 17, title: "Responsive Design", phase: "Phase 3: UI Design", completed: false },
    // Phase 4: Design Tools
    { id: 18, title: "Accessibility Design", phase: "Phase 4: Design Tools", completed: false },
    { id: 19, title: "Figma Fundamentals", phase: "Phase 4: Design Tools", completed: false },
    { id: 20, title: "Advanced Figma", phase: "Phase 4: Design Tools", completed: false },
    { id: 21, title: "Prototyping", phase: "Phase 4: Design Tools", completed: false },
    { id: 22, title: "Design Systems", phase: "Phase 4: Design Tools", completed: false },
    // Phase 5: Product Thinking
    { id: 23, title: "Product Strategy", phase: "Phase 5: Product Thinking", completed: false },
    { id: 24, title: "Product Discovery", phase: "Phase 5: Product Thinking", completed: false },
    { id: 25, title: "Product Management for Designers", phase: "Phase 5: Product Thinking", completed: false },
    { id: 26, title: "Feature Prioritization", phase: "Phase 5: Product Thinking", completed: false },
    { id: 27, title: "Product Metrics and Analytics", phase: "Phase 5: Product Thinking", completed: false },
    { id: 28, title: "Business Thinking", phase: "Phase 5: Product Thinking", completed: false },
    // Phase 6: Psychology
    { id: 29, title: "Design Psychology", phase: "Phase 6: Psychology", completed: false },
    { id: 30, title: "Cognitive Psychology", phase: "Phase 6: Psychology", completed: false },
    { id: 31, title: "Behavioral Design", phase: "Phase 6: Psychology", completed: false },
    { id: 32, title: "Persuasion and Habit Formation", phase: "Phase 6: Psychology", completed: false },
    // Phase 7: Tech for Designers
    { id: 33, title: "Web Technologies for Designers", phase: "Phase 7: Tech for Designers", completed: false },
    { id: 34, title: "Mobile Technologies for Designers", phase: "Phase 7: Tech for Designers", completed: false },
    { id: 35, title: "Software Development Process", phase: "Phase 7: Tech for Designers", completed: false },
    { id: 36, title: "Databases and APIs for Designers", phase: "Phase 7: Tech for Designers", completed: false },
    { id: 37, title: "AI for Product Designers", phase: "Phase 7: Tech for Designers", completed: false },
    // Phase 8: Communication
    { id: 38, title: "Design Communication", phase: "Phase 8: Communication", completed: false },
    { id: 39, title: "Presentation Skills", phase: "Phase 8: Communication", completed: false },
    { id: 40, title: "Storytelling for Designers", phase: "Phase 8: Communication", completed: false },
    { id: 41, title: "Stakeholder Management", phase: "Phase 8: Communication", completed: false },
    { id: 42, title: "Team Collaboration", phase: "Phase 8: Communication", completed: false },
    // Phase 9: Professional Design
    { id: 43, title: "Design Critique", phase: "Phase 9: Professional Design", completed: false },
    { id: 44, title: "Design Leadership", phase: "Phase 9: Professional Design", completed: false },
    { id: 45, title: "Ethical Design", phase: "Phase 9: Professional Design", completed: false },
    { id: 46, title: "Inclusive Design", phase: "Phase 9: Professional Design", completed: false },
    { id: 47, title: "Design Operations", phase: "Phase 9: Professional Design", completed: false },
    // Phase 10: Career Development
    { id: 48, title: "Portfolio Development", phase: "Phase 10: Career Development", completed: false },
    { id: 49, title: "Case Study Writing", phase: "Phase 10: Career Development", completed: false },
    { id: 50, title: "Freelancing", phase: "Phase 10: Career Development", completed: false },
    { id: 51, title: "Personal Branding", phase: "Phase 10: Career Development", completed: false },
    { id: 52, title: "Interview Preparation", phase: "Phase 10: Career Development", completed: false },
    { id: 53, title: "Job Search Strategy", phase: "Phase 10: Career Development", completed: false },
    // Phase 11: Real-World Product Design
    { id: 54, title: "SaaS Product Design", phase: "Phase 11: Real-World", completed: false },
    { id: 55, title: "Mobile App Design", phase: "Phase 11: Real-World", completed: false },
    { id: 56, title: "Fintech Product Design", phase: "Phase 11: Real-World", completed: false },
    { id: 57, title: "E-commerce Product Design", phase: "Phase 11: Real-World", completed: false },
    { id: 58, title: "EdTech Product Design", phase: "Phase 11: Real-World", completed: false },
    // Phase 12: Mastery
    { id: 59, title: "Advanced Product Thinking", phase: "Phase 12: Mastery", completed: false },
    { id: 60, title: "Systems Thinking", phase: "Phase 12: Mastery", completed: false },
    { id: 61, title: "Innovation Design", phase: "Phase 12: Mastery", completed: false },
    { id: 62, title: "Strategic Design", phase: "Phase 12: Mastery", completed: false },
    { id: 63, title: "Senior Product Design Practice", phase: "Phase 12: Mastery", completed: false }
  ];

  const initialPlanners: ProductDesignWeeklyPlanner[] = [
    {
      weekId: "initial-week",
      guideName: "Product Design Foundation Week Guide",
      uploadedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
      goals: ["Understand the UX Design Thinking Process", "Practice copying 3 beautiful mobile login screens in Figma", "Analyze the usability layout of your favorite app"],
      schedule: [
        {
          dayIndex: 1,
          dayName: "Monday",
          type: "Theory Day",
          title: "Introduction to User-Centered Product Design",
          tasks: [
            { id: "p1", title: "Read the Intro to Product Design guide", completed: true, description: "Focus on human-centric problem solving." },
            { id: "p2", title: "Summarize the 5 stages of Design Thinking", completed: true, description: "Empathize, Define, Ideate, Prototype, Test." }
          ],
          estimatedStudyTime: 60,
          scheduleDetails: "9:00 AM - Learn principles (Intro to PD). 10:00 AM - App study. 10:30 AM - Learning Summary.",
          completed: true
        },
        {
          dayIndex: 2,
          dayName: "Tuesday",
          type: "Figma Practice Day",
          title: "Recreating Apple's Standard Login Screen",
          tasks: [
            { id: "p3", title: "Study Apple's iOS layout and spacing guides", completed: true, description: "Check status bar heights and padding rules." },
            { id: "p4", title: "Recreate the Apple ID sign-in screen in Figma", completed: true, description: "Focus heavily on layout, typography, and clean tracking." }
          ],
          estimatedStudyTime: 120,
          scheduleDetails: "1:00 PM - Figma basics. 2:00 PM - Recreate Apple Login layout. 3:00 PM - Spacing audit.",
          completed: true
        },
        {
          dayIndex: 3,
          dayName: "Wednesday",
          type: "Hybrid Day",
          title: "Usability Audit of Spotify Playlists Layout",
          tasks: [
            { id: "p5", title: "Analyze how Spotify guides user attention with typography sizes", completed: false, description: "Understand visual hierarchy on mobile headers." },
            { id: "p6", title: "Sketch 2 improvements for the playlist adding flow", completed: false, description: "Propose an alternative, simpler modal layout." }
          ],
          estimatedStudyTime: 90,
          scheduleDetails: "10:00 AM - Analyze Spotify app. 11:00 AM - Sketching on paper. 11:30 AM - Summary doc.",
          completed: false
        },
        {
          dayIndex: 4,
          dayName: "Thursday",
          type: "Theory Day",
          title: "Information Architecture & Card Sorting",
          tasks: [
            { id: "p7", title: "Learn the core concepts of Information Architecture (IA)", completed: false, description: "Study hierarchical vs sequential site layouts." },
            { id: "p8", title: "Define a simple navigation tree for an e-commerce app", completed: false, description: "Outline category paths (Home -> Categories -> Details)." }
          ],
          estimatedStudyTime: 60,
          scheduleDetails: "9:30 AM - Read IA theory rules. 10:30 AM - Mapping e-commerce paths.",
          completed: false
        },
        {
          dayIndex: 5,
          dayName: "Friday",
          type: "Figma Practice Day",
          title: "Card Grid Spacing & Auto Layout Masterclass",
          tasks: [
            { id: "p9", title: "Watch auto-layout tutorials in Figma", completed: false, description: "Learn responsive resizing (hug vs fill container)." },
            { id: "p10", title: "Design a responsive 3-column card grid in Figma", completed: false, description: "Ensure margin constraints adapt perfectly." }
          ],
          estimatedStudyTime: 120,
          scheduleDetails: "2:00 PM - Figma grids. 3:00 PM - Auto Layout creation. 4:00 PM - Padding evaluation.",
          completed: false
        },
        {
          dayIndex: 6,
          dayName: "Saturday",
          type: "Hybrid Day",
          title: "Building interactive prototypes with micro-interactions",
          tasks: [
            { id: "p11", title: "Map out flow state changes for button click states", completed: false, description: "Hover, pressed, loading, and success states." },
            { id: "p12", title: "Create a beautiful animated toggler component in Figma", completed: false, description: "Implement smooth transition spring curves." }
          ],
          estimatedStudyTime: 90,
          scheduleDetails: "10:00 AM - Prototype states mapping. 10:45 AM - Figma interactive components.",
          completed: false
        },
        {
          dayIndex: 7,
          dayName: "Sunday",
          type: "Theory Day",
          title: "Weekly Review & Project Case Study Outline",
          tasks: [
            { id: "p13", title: "Draft a 1-page design reflection note", completed: false, description: "Review mistakes made, successes, and Figma tool lessons." }
          ],
          estimatedStudyTime: 45,
          scheduleDetails: "11:00 AM - Reflection journaling. 11:45 AM - Dashboard status sync.",
          completed: false
        }
      ],
      weeklyReviewQuestions: ["What did I learn this week about Information Architecture?", "What visual spacing rules did I find most challenging?", "What Figma Auto Layout issues did I resolve?"],
      weeklyReviewAnswers: ["", "", ""],
      weeklyReviewCompleted: false
    }
  ];

  const standardAchievements = [
    { id: "streak-3", title: "Pristine Rhythm", description: "Maintain a study streak of 3 consecutive days.", unlocked: false, iconName: "Flame", xpReward: 150 },
    { id: "streak-7", title: "Unstoppable Force", description: "Maintain a study streak of 7 consecutive days.", unlocked: false, iconName: "Zap", xpReward: 400 },
    { id: "comm-10", title: "Eloquent Orator", description: "Complete 10 days of the Communication Challenge.", unlocked: false, iconName: "Volume2", xpReward: 300 },
    { id: "comm-30", title: "Oluchi's Disciple", description: "Graduate from the 30-day Communication Challenge.", unlocked: false, iconName: "Award", xpReward: 1000 },
    { id: "fin-10", title: "Financially Literate", description: "Complete 10 days of the Financial Literacy Challenge.", unlocked: false, iconName: "TrendingUp", xpReward: 300 },
    { id: "fin-30", title: "Wealth Architect", description: "Graduate from the 30-day Financial Literacy Challenge.", unlocked: false, iconName: "DollarSign", xpReward: 1000 },
    { id: "design-upload", title: "Digital Blueprint", description: "Upload your first weekly Product Design learning guide.", unlocked: false, iconName: "FileText", xpReward: 200 },
    { id: "design-tasks", title: "Figma Virtuoso", description: "Complete 10 Figma or Hybrid Day design tasks.", unlocked: false, iconName: "Layers", xpReward: 500 },
    { id: "notes-5", title: "Archival Sage", description: "Write and organize at least 5 study notes.", unlocked: false, iconName: "BookOpen", xpReward: 150 },
    { id: "journal-7", title: "Deep Self-Reflection", description: "Log 7 reflection entries in your learning journal.", unlocked: false, iconName: "Heart", xpReward: 250 }
  ];

  const initialFolders = [
    { id: "folder-comm", name: "Communication Skills", iconName: "Volume2" },
    { id: "folder-fin", name: "Financial Literacy", iconName: "TrendingUp" },
    { id: "folder-design", name: "Product Design", iconName: "Layers" },
    { id: "folder-cs", name: "Computer Science", iconName: "Cpu" }
  ];

  const initialNotes = [
    {
      id: "note-1",
      folderId: "folder-comm",
      title: "Point-Reason-Example (PRE) Speaking Formula",
      content: "# PRE Speaking Formula\n\nWhen asked an unexpected question, organize your thoughts immediately using the **PRE Formula**:\n\n1. **Point**: State your main point clearly and directly. Avoid long introductory fluff.\n2. **Reason**: State *why* your point is valid. Connect it with logical justification.\n3. **Example**: Provide a specific concrete example, case study, or personal experience.\n\n### Rules to remember:\n- Speak slowly.\n- Finish sentences and pause naturally.\n- Use simple English. Clear beats clever.",
      tags: ["communication", "formula", "public speaking"],
      pinned: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "note-2",
      folderId: "folder-fin",
      title: "Compound Interest & Long-term Wealth",
      content: "# Compound Interest: The Eighth Wonder of the World\n\nCompound interest is interest calculated on the initial principal and also on the accumulated interest of previous periods. It creates exponential growth over time.\n\n### Key Variables:\n- **Principal (P)**: The initial sum of money.\n- **Rate (r)**: The annual interest rate.\n- **Time (t)**: The number of years the money is invested.\n\n### Principle of Diversification:\nNever put all your capital in one basket. Diversify across ETFs, Mutual Funds, and high-quality Bonds to spread risk and maximize compound safety.",
      tags: ["finance", "investing", "compound interest"],
      pinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const initialCalendarEvents: CalendarEvent[] = [
    { id: "ev-1", title: "Day 1 Communication Challenge: Introduce Yourself", date: new Date().toISOString().split("T")[0], type: "task", completed: false, category: "communication" },
    { id: "ev-2", title: "Day 1 Financial Challenge: What is Money?", date: new Date().toISOString().split("T")[0], type: "task", completed: false, category: "finance" },
    { id: "ev-3", title: "Study Intro to Product Design (Theory Day)", date: new Date().toISOString().split("T")[0], type: "task", completed: false, category: "design" }
  ];

  const defaultNotifications = [
    { id: "notif-1", title: "Welcome to your Personal Learning System!", message: "Your customized dashboard is ready. Today, you have 3 daily challenges waiting for you.", type: "info" as const, timestamp: new Date().toISOString(), read: false }
  ];

  return {
    settings: {
      appName: "Personal Learning System",
      darkMode: false,
      notificationPreferences: {
        dailyStudy: true,
        weeklyReview: true,
        missedTasks: true,
        achievements: true
      },
      dailyReminderTime: "08:00",
      profile: {
        name: "Oluchi",
        email: "immaculataoluchi4@gmail.com",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256&h=256"
      }
    },
    commDays: commDaysList.map((d) => ({ ...d, completed: false, estimatedStudyTime: 30 })),
    commHabits: {
      dailyReadAloud: false,
      dailySpeakPractice: false,
      dailyRecordSelf: false,
      dailyListenReview: false,
      weeklyConversation: false,
      weeklyExplainIdea: false,
      weeklyTedTalk: false,
      weeklyCommVideo: false
    },
    tedTalks: [],
    books: [
      { id: "book-1", title: "How to Win Friends and Influence People", author: "Dale Carnegie", progress: 20, notes: "Focusing on active listening, building genuine human relationships, and remembering names.", category: "communication" },
      { id: "book-2", title: "Talk Like TED", author: "Carmine Gallo", progress: 0, notes: "Developing storytelling techniques and confidence for presentations.", category: "communication" },
      { id: "book-3", title: "The Psychology of Money", author: "Morgan Housel", progress: 40, notes: "Learning that doing well with money is more about behavior than math.", category: "finance" },
      { id: "book-4", title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", progress: 10, notes: "Understanding assets vs liabilities and cash flow basics.", category: "finance" },
      { id: "book-5", title: "The Richest Man in Babylon", author: "George S. Clason", progress: 0, notes: "Gold rules of saving 10% of all earnings.", category: "finance" }
    ],
    financeDays: financeDaysList,
    expenses: [
      { id: "exp-1", date: new Date().toISOString().split("T")[0], amount: 12.5, category: "Food & Drinks", description: "Coffee & snacks at school", isNeed: false },
      { id: "exp-2", date: new Date(Date.now() - 24 * 3600 * 1000).toISOString().split("T")[0], amount: 45.0, category: "Education", description: "Product Design textbook print", isNeed: true }
    ],
    savingsGoals: [
      { id: "save-1", title: "Emergency Starter Fund", target: 500, current: 150, targetDate: new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString().split("T")[0] },
      { id: "save-2", title: "Figma Professional Plan annual saving", target: 144, current: 40, targetDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().split("T")[0] }
    ],
    youtubeTracker: [
      { id: "yt-1", channel: "Nischa", videoTitle: "How to Budget as a Student", date: new Date().toISOString().split("T")[0], notes: "Breakdown of the 50/30/20 rule adjusted for student income." }
    ],
    designConcepts: designConceptsList,
    designPlannersHistory: [],
    currentDesignPlanner: initialPlanners[0],
    calendarEvents: initialCalendarEvents,
    noteFolders: initialFolders,
    notes: initialNotes,
    journalEntries: [
      {
        id: "j-1",
        date: new Date().toISOString().split("T")[0],
        type: "daily",
        mood: "motivated",
        reflectionText: "Excellent start to my mastery program! Completed the Day 1 challenge in both finance and communication. Feeling inspired by the Product Design roadmap.",
        wins: ["Completed Day 1 speaking about myself", "Created starting savings goals"],
        mistakes: ["Spoke too fast in my first recording attempt"],
        lessons: ["Pause naturally. Clear beats clever."],
        createdAt: new Date().toISOString()
      }
    ],
    achievements: standardAchievements,
    notifications: defaultNotifications,
    xp: 250,
    level: 1,
    streak: 1,
    lastStudyDate: new Date().toISOString().split("T")[0],
    totalHoursStudied: 12.5
  };
}
