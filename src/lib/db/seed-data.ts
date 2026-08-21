// Seed content for the MVP question bank + vocabulary bank.
// Counts are a demonstration subset of the full spec targets (section 56:
// 15 topics / 100 Part1 / 30 Part2 / 60 Part3 / 100 vocabulary) — the schema
// scales to the full targets; this file is the easiest place to add more.

export interface TopicSeed {
  slug: string;
  name: string;
  description: string;
  part1: string[];
  part2: { question: string; points: string[] };
  part3: string[];
  vocab: Array<{ phrase: string; ipa?: string; meaning: string; example?: string; isCollocation?: boolean }>;
}

export const TOPICS: TopicSeed[] = [
  {
    slug: "hometown",
    name: "Hometown",
    description: "Where you grew up and your feelings about it.",
    part1: [
      "Where is your hometown?",
      "Do you still live in your hometown?",
      "What do you like most about your hometown?",
      "Is your hometown a popular place for tourists?",
      "Has your hometown changed much in recent years?",
      "What's the transportation like in your hometown?",
    ],
    part2: {
      question: "Describe a place in your hometown that you often visit.",
      points: ["where it is", "how often you go there", "what you do there", "and explain why you like going there"],
    },
    part3: [
      "How have hometowns changed in your country over the last few decades?",
      "Why do some people prefer to stay in their hometown their whole life?",
      "What are the advantages and disadvantages of small towns compared to big cities?",
      "How does urbanization affect traditional communities?",
    ],
    vocab: [
      { phrase: "a close-knit community", meaning: "a group of people with strong relationships and support for each other", example: "Growing up in a close-knit community taught me the value of neighbours helping each other." },
      { phrase: "on the outskirts of", meaning: "at the edge of a town or city, away from the centre", isCollocation: true },
      { phrase: "undergo rapid development", meaning: "to change and grow quickly, especially in infrastructure", isCollocation: true },
      { phrase: "a sense of belonging", meaning: "the feeling of being accepted and part of a place or group" },
    ],
  },
  {
    slug: "work",
    name: "Work",
    description: "Jobs, careers, and working life.",
    part1: [
      "Do you work or are you a student?",
      "What do you do for a living?",
      "Do you enjoy your job?",
      "What's the most challenging part of your work?",
      "Would you like to change your job in the future?",
      "Do you prefer working alone or in a team?",
    ],
    part2: {
      question: "Describe a job you would like to try in the future.",
      points: ["what the job is", "what skills it requires", "why you find it appealing", "and explain how you might get this job"],
    },
    part3: [
      "How has technology changed the way people work?",
      "What are the advantages and disadvantages of working from home?",
      "Why do some people find it hard to balance work and personal life?",
      "Do you think job security is more important than a high salary?",
    ],
    vocab: [
      { phrase: "climb the career ladder", meaning: "to get more senior positions over time", isCollocation: true },
      { phrase: "a heavy workload", meaning: "a large amount of work to do", isCollocation: true },
      { phrase: "work-life balance", meaning: "a healthy division between time spent working and time spent on personal life" },
      { phrase: "burnout", ipa: "/ˈbɜːnaʊt/", meaning: "extreme physical or mental exhaustion caused by prolonged stress at work" },
    ],
  },
  {
    slug: "technology",
    name: "Technology",
    description: "Devices, the internet, and how tech shapes daily life.",
    part1: [
      "Do you use technology a lot in your daily life?",
      "What device do you use the most?",
      "Do you think you spend too much time on your phone?",
      "How has technology changed how you communicate with friends?",
      "What new technology would you like to own?",
      "Is it easy for you to learn how to use new technology?",
    ],
    part2: {
      question: "Describe a piece of technology that you find useful.",
      points: ["what it is", "when you started using it", "how you use it", "and explain why you find it useful"],
    },
    part3: [
      "How has technology changed the way people work?",
      "What are the advantages and disadvantages of artificial intelligence?",
      "Do you think older people find it harder to adapt to new technology? Why?",
      "How might technology change our lives in the next twenty years?",
    ],
    vocab: [
      { phrase: "technological advancement", meaning: "progress or improvement in technology" },
      { phrase: "digital literacy", meaning: "the ability to use digital devices and the internet effectively and safely" },
      { phrase: "be heavily reliant on", meaning: "to depend on something a great deal", isCollocation: true },
      { phrase: "streamline a process", meaning: "to make a process simpler and more efficient", isCollocation: true },
      { phrase: "indispensable", ipa: "/ˌɪndɪˈspɛnsəbəl/", meaning: "so important that you cannot do without it" },
    ],
  },
  {
    slug: "education",
    name: "Education",
    description: "Schools, universities, and learning.",
    part1: [
      "What did you study at school or university?",
      "Do you enjoy learning new things?",
      "What was your favourite subject at school?",
      "Do you think exams are a good way to assess students?",
      "Would you like to study further in the future?",
      "Was there a teacher who influenced you a lot?",
    ],
    part2: {
      question: "Describe a teacher who influenced you in your education.",
      points: ["who this person is", "what subject they taught", "what they were like", "and explain why they influenced you"],
    },
    part3: [
      "How is education today different from education in the past?",
      "Should university education be free for everyone?",
      "What are the benefits of lifelong learning?",
      "How can technology improve education in rural areas?",
    ],
    vocab: [
      { phrase: "receive a quality education", meaning: "to be taught well, with good resources and teaching", isCollocation: true },
      { phrase: "academic performance", meaning: "how well a student does in their studies" },
      { phrase: "broaden one's knowledge", meaning: "to increase the range of things you know about", isCollocation: true },
      { phrase: "practical skills", meaning: "abilities that can be directly applied to real tasks" },
      { phrase: "rote learning", meaning: "memorizing information through repetition rather than understanding" },
    ],
  },
  {
    slug: "travel",
    name: "Travel",
    description: "Trips, holidays, and exploring new places.",
    part1: [
      "Do you like travelling?",
      "What was the last place you visited?",
      "Do you prefer travelling alone or with others?",
      "What kind of place would you like to visit in the future?",
      "Do you usually plan your trips in detail?",
      "What's the most memorable trip you've taken?",
    ],
    part2: {
      question: "Describe a memorable trip you took.",
      points: ["where you went", "who you went with", "what you did there", "and explain why it was memorable"],
    },
    part3: [
      "How has tourism changed in the last twenty years?",
      "What are the negative effects of mass tourism on local communities?",
      "Do you think people should travel to learn about other cultures?",
      "How might travel change in the future because of technology?",
    ],
    vocab: [
      { phrase: "off the beaten track", meaning: "in a place that is not visited by many tourists" },
      { phrase: "immerse yourself in the local culture", meaning: "to become fully involved in the customs and life of a place", isCollocation: true },
      { phrase: "a breathtaking view", meaning: "an extremely beautiful or amazing view", isCollocation: true },
      { phrase: "culture shock", meaning: "the feeling of disorientation when experiencing an unfamiliar culture" },
    ],
  },
  {
    slug: "food",
    name: "Food",
    description: "Eating habits, cooking, and cuisine.",
    part1: [
      "Do you enjoy cooking?",
      "What's your favourite food?",
      "Do you often eat out or cook at home?",
      "Has your diet changed compared to when you were younger?",
      "Do you think it's important to eat healthily?",
      "What food is popular in your country?",
    ],
    part2: {
      question: "Describe a meal that you really enjoyed.",
      points: ["what the meal was", "where you had it", "who you were with", "and explain why you enjoyed it"],
    },
    part3: [
      "How have eating habits changed in your country in recent decades?",
      "What are the advantages and disadvantages of fast food?",
      "Why do you think obesity rates are rising in many countries?",
      "Should governments regulate the marketing of unhealthy food?",
    ],
    vocab: [
      { phrase: "a well-balanced diet", meaning: "a diet with the right proportions of different nutrients", isCollocation: true },
      { phrase: "comfort food", meaning: "food that makes you feel good, often associated with childhood" },
      { phrase: "processed food", meaning: "food that has been altered from its natural state, often with additives" },
      { phrase: "an acquired taste", meaning: "something that you learn to like over time" },
    ],
  },
  {
    slug: "environment",
    name: "Environment",
    description: "Nature, pollution, and sustainability.",
    part1: [
      "Do you think it's important to protect the environment?",
      "What environmental problems exist in your city?",
      "Do you do anything to help the environment?",
      "Is recycling common where you live?",
      "How do you usually travel to reduce pollution?",
      "Do you think individuals can make a real difference?",
    ],
    part2: {
      question: "Describe an environmental problem in your country.",
      points: ["what the problem is", "what causes it", "who it affects", "and explain what could be done about it"],
    },
    part3: [
      "What are the main causes of climate change?",
      "Should individuals or governments be more responsible for protecting the environment?",
      "What are the advantages and disadvantages of renewable energy?",
      "How can countries balance economic growth with environmental protection?",
    ],
    vocab: [
      { phrase: "carbon footprint", meaning: "the amount of carbon dioxide produced by a person's activities" },
      { phrase: "renewable energy", meaning: "energy from sources that are naturally replenished, like solar or wind" },
      { phrase: "take a toll on the environment", meaning: "to cause damage to the environment over time", isCollocation: true },
      { phrase: "raise public awareness", meaning: "to help more people understand an issue", isCollocation: true },
    ],
  },
  {
    slug: "health",
    name: "Health",
    description: "Fitness, wellbeing, and healthcare.",
    part1: [
      "Do you do any exercise regularly?",
      "How do you usually relax when you're stressed?",
      "Do you think people in your country are generally healthy?",
      "Have your health habits changed over the years?",
      "Do you sleep well most nights?",
      "What do you do to stay healthy?",
    ],
    part2: {
      question: "Describe a healthy habit that you have.",
      points: ["what the habit is", "when you started doing it", "how often you do it", "and explain how it benefits you"],
    },
    part3: [
      "Why do you think mental health issues are becoming more common?",
      "What are the benefits of regular exercise beyond physical health?",
      "Should healthcare be free for everyone?",
      "How can governments encourage people to live healthier lifestyles?",
    ],
    vocab: [
      { phrase: "a sedentary lifestyle", meaning: "a way of living involving little physical activity" },
      { phrase: "maintain a healthy weight", meaning: "to keep your body weight at a level considered healthy", isCollocation: true },
      { phrase: "take a toll on your health", meaning: "to gradually harm your physical or mental health", isCollocation: true },
      { phrase: "recuperate", ipa: "/rɪˈkuːpəreɪt/", meaning: "to recover from illness or exhaustion" },
    ],
  },
  {
    slug: "family",
    name: "Family",
    description: "Family relationships and dynamics.",
    part1: [
      "How many people are in your family?",
      "Do you spend a lot of time with your family?",
      "Who are you closest to in your family?",
      "Do you think family is important in your culture?",
      "Has your relationship with your family changed as you've grown older?",
      "What activities do you enjoy doing with your family?",
    ],
    part2: {
      question: "Describe a family member you admire.",
      points: ["who this person is", "what they are like", "what they have done", "and explain why you admire them"],
    },
    part3: [
      "How have family structures changed in recent decades?",
      "What are the benefits of multiple generations living together?",
      "Do you think working parents can balance work and family responsibilities well?",
      "How does family influence a person's values?",
    ],
    vocab: [
      { phrase: "extended family", meaning: "family beyond parents and siblings, including grandparents, aunts, uncles, etc." },
      { phrase: "a strong bond", meaning: "a close emotional connection between people", isCollocation: true },
      { phrase: "grow apart", meaning: "to gradually become less close to someone over time" },
      { phrase: "instil values", meaning: "to gradually teach someone important beliefs or principles", isCollocation: true },
    ],
  },
  {
    slug: "books",
    name: "Books",
    description: "Reading habits and literature.",
    part1: [
      "Do you enjoy reading?",
      "What kind of books do you like?",
      "Did you read a lot as a child?",
      "Do you prefer physical books or e-books?",
      "How often do you read for pleasure?",
      "Who is your favourite author?",
    ],
    part2: {
      question: "Describe a book that had a strong impact on you.",
      points: ["what the book was about", "when you read it", "what you learned from it", "and explain why it impacted you"],
    },
    part3: [
      "Why do you think fewer young people read books nowadays?",
      "What are the benefits of reading fiction compared to non-fiction?",
      "Should reading be taught differently in schools?",
      "How has digital media affected reading habits?",
    ],
    vocab: [
      { phrase: "an avid reader", meaning: "someone who reads a lot and enthusiastically" },
      { phrase: "a page-turner", meaning: "a book that is so exciting you want to keep reading" },
      { phrase: "broaden your horizons", meaning: "to increase your knowledge and experience of the world", isCollocation: true },
      { phrase: "get lost in a story", meaning: "to become completely absorbed in reading" },
    ],
  },
  {
    slug: "music",
    name: "Music",
    description: "Musical taste and habits.",
    part1: [
      "What kind of music do you like?",
      "Do you play any musical instruments?",
      "How often do you listen to music?",
      "Did you learn music when you were young?",
      "Do you prefer listening to music alone or with others?",
      "Has your taste in music changed over time?",
    ],
    part2: {
      question: "Describe a song or piece of music that means a lot to you.",
      points: ["what the song is", "when you first heard it", "what it reminds you of", "and explain why it means so much to you"],
    },
    part3: [
      "How has streaming changed the music industry?",
      "Do you think music education is important for children?",
      "Why does music evoke such strong emotions in people?",
      "How does music vary across different cultures?",
    ],
    vocab: [
      { phrase: "have a good ear for music", meaning: "to naturally understand and appreciate music well", isCollocation: true },
      { phrase: "evoke emotions", meaning: "to bring out strong feelings", isCollocation: true },
      { phrase: "a catchy tune", meaning: "a piece of music that is memorable and easy to remember" },
      { phrase: "live performance", meaning: "music played in front of an audience, not recorded" },
    ],
  },
  {
    slug: "social-media",
    name: "Social Media",
    description: "Online platforms and digital communication.",
    part1: [
      "Do you use social media often?",
      "Which social media platform do you use the most?",
      "How has social media changed the way you communicate?",
      "Do you think social media has more advantages or disadvantages?",
      "Have you ever taken a break from social media?",
      "What do you usually post about?",
    ],
    part2: {
      question: "Describe a social media platform you use regularly.",
      points: ["what the platform is", "how you use it", "how long you have used it", "and explain how it affects your life"],
    },
    part3: [
      "How has social media changed the way people build relationships?",
      "What are the risks of young people spending too much time on social media?",
      "Should social media companies be responsible for the content on their platforms?",
      "How does social media influence public opinion?",
    ],
    vocab: [
      { phrase: "go viral", meaning: "to spread very quickly across the internet" },
      { phrase: "an echo chamber", meaning: "an environment where people only encounter opinions similar to their own" },
      { phrase: "curate an online image", meaning: "to carefully select what you show about yourself online", isCollocation: true },
      { phrase: "doomscrolling", meaning: "spending excessive time scrolling through negative news online" },
    ],
  },
  {
    slug: "culture",
    name: "Culture & Traditions",
    description: "Customs, festivals, and cultural identity.",
    part1: [
      "What traditional festivals are celebrated in your country?",
      "Do you follow any traditions from your culture?",
      "How is traditional culture different from modern culture where you live?",
      "Do you think traditions are important to preserve?",
      "Have you learned about other cultures?",
      "What's your favourite cultural celebration?",
    ],
    part2: {
      question: "Describe a traditional festival in your country.",
      points: ["what the festival is", "when it takes place", "what people do during it", "and explain why it is important"],
    },
    part3: [
      "How can countries preserve their traditions in a globalised world?",
      "What are the benefits of cultural diversity in a society?",
      "Do you think traditional festivals are becoming too commercialised?",
      "How does globalisation affect local cultures?",
    ],
    vocab: [
      { phrase: "pass down through generations", meaning: "to transfer traditions or knowledge from older to younger people", isCollocation: true },
      { phrase: "a deep-rooted tradition", meaning: "a custom that has existed for a very long time and is firmly established", isCollocation: true },
      { phrase: "cultural heritage", meaning: "traditions, monuments, and practices inherited from the past" },
      { phrase: "assimilate into a culture", meaning: "to become part of a different culture, adopting its customs" },
    ],
  },
  {
    slug: "nature",
    name: "Nature",
    description: "The natural world, animals, and landscapes.",
    part1: [
      "Do you enjoy spending time in nature?",
      "What's your favourite natural landscape?",
      "Do you have any pets or like animals?",
      "How often do you go outdoors?",
      "Is there a lot of green space where you live?",
      "Do you think people today are disconnected from nature?",
    ],
    part2: {
      question: "Describe a natural place you would like to visit.",
      points: ["where it is", "what it is like", "how you learned about it", "and explain why you want to visit it"],
    },
    part3: [
      "Why do you think spending time in nature benefits mental health?",
      "How is urbanization affecting wildlife and natural habitats?",
      "Should governments do more to protect endangered species?",
      "How can cities become more environmentally friendly while growing?",
    ],
    vocab: [
      { phrase: "breathtaking scenery", meaning: "extremely beautiful natural views", isCollocation: true },
      { phrase: "an unspoiled landscape", meaning: "a natural area that has not been damaged by human activity" },
      { phrase: "biodiversity", ipa: "/ˌbaɪoʊdaɪˈvɜːrsəti/", meaning: "the variety of plant and animal life in an environment" },
      { phrase: "reconnect with nature", meaning: "to spend time outdoors to feel closer to the natural world", isCollocation: true },
    ],
  },
  {
    slug: "society",
    name: "Society",
    description: "Social issues, communities, and modern life.",
    part1: [
      "Do you think your society is changing quickly?",
      "What social issue concerns you the most?",
      "Do you feel a strong sense of community where you live?",
      "How do people in your country usually help each other?",
      "Is volunteering common in your country?",
      "Do you think people are generally happier now than in the past?",
    ],
    part2: {
      question: "Describe a social issue that you think is important.",
      points: ["what the issue is", "why it exists", "who it affects", "and explain what could be done about it"],
    },
    part3: [
      "How has the role of community changed in modern society?",
      "What are the effects of income inequality on society?",
      "Should governments do more to support vulnerable groups?",
      "How does urbanization affect social relationships?",
    ],
    vocab: [
      { phrase: "a growing concern", meaning: "an issue that people are becoming increasingly worried about", isCollocation: true },
      { phrase: "social cohesion", meaning: "the sense of connection and solidarity among members of a society" },
      { phrase: "marginalised groups", meaning: "groups of people who are pushed to the edge of society and have less power" },
      { phrase: "bridge the gap", meaning: "to reduce the difference between two things or groups", isCollocation: true },
    ],
  },
];
