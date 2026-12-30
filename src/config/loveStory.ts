export type Memory = {
  title: string
  date: string
  description: string
  note: string
  photo?: string
  audio?: string
}

export const loveStory = {
  girlfriendName: 'Suruchi',
  myName: 'Abhishek',
  relationshipStartDate: '',
  firstMeetingDate: '',
  /** Midnight in India — when the live countdown reaches zero. */
  celebrationDate: '2027-01-01T00:00:00+05:30',
  theme: {
    primaryColor: '#ff7a85',
    secondaryColor: '#5ed3c3',
  },
 memories: [
  {
    title: 'The day our story began',
    description: 'I know you noticed me before I noticed you, but this was the day we captured our very first picture together. Little did I know that this simple moment would become the beginning of something so special.',
    note: 'Some beginnings have a way of becoming unexpectedly special.',
    photo: '/memories/1.jpg'
  },
  {
    title: 'Our first conversation',
    description: 'We had talked so many times before, but this day was different. It was the first time you told me that our vibes matched, and honestly, hearing that made me happier than you probably realized.',
    note: 'I am so glad we never stopped talking.',
    photo: '/memories/2.jpg'
  },
  {
    title: 'A smile I still remember',
    description: 'Every time I look at this picture, I cannot help but smile. I still remember how you were trying to make me laugh while I was being all shy. It is one of those little moments that will always make me happy.',
    note: 'You have this beautiful way of making even ordinary moments special.',
    photo: '/memories/3-landscape-v2.jpg'
  },
  {
    title: 'A little moment, just ours',
    description: 'I still remember this moment so clearly. Our very first picture together as a couple, a simple memory that has somehow become one of my favorites.',
    note: 'Sometimes the smallest moments find the biggest place in our hearts.',
    photo: '/memories/4.jpg'
  },
  {
    title: 'One of my favorite memories',
    description: 'I still remember how surprised we both were when we saw this picture. We honestly could not believe how beautifully it turned out! And now, every time I see it, I remember how happy that moment felt.',
    note: 'Here is to capturing a thousand more beautiful moments together.',
    photo: '/memories/5.jpg'
  },
  {
    title: 'Two months of us',
    description: 'These past two months have given me memories that I will always hold close to my heart. After such a long time, I have finally found someone with whom I can share my random thoughts, my feelings, my happiness, and even my worries without hesitation. I never expected someone to become this special to me in such a short time, but here you are, making my days a little brighter and my life a little more beautiful.',
    note: 'It has only been two months, but I already know these memories mean so much to me. And I cannot wait to make many more with you.',
    photo: '/memories/6.jpg'
  }
] as Memory[],
 appreciationMessages: [
  'That smile I adore',
  'Your contagious laughter',
  'Your cute little quirks',
  'Our late-night conversations',
  'Your beautiful heart',
  'Your playful little moments',
  'How you bring out the kid in me',
  'How safe I feel with you',
  'The joy of having you',
  'The way you remember little things about me',
],
  hiddenMessages: [
  'You make my days brighter, my smiles bigger, and my heart a little happier.',
  'Not gonna lie, seeing your name on my screen still makes me smile like an idiot.',
  'Two months ago, I had no idea you would become this special to me.',
  'Every little thing I learn about you makes me like you a little more.',
  'I think life did something really right when it made our paths cross.',
],
  storyCopy: {
    invitationLead: ['Before 2026 ends, I made a little universe', 'for us to wander through.'],
    invitationPrompt: 'Ready to revisit our little story?',
    gardenComplete: 'You found all the little reasons you make me smile.',
    gameMessages: {
      first: 'One star for every smile you have given me.',
      middle: 'One for every conversation I never wanted to end.',
      later: 'And one for all the memories still waiting for us.',
      default: 'A little golden moment, falling just for you.',
      complete: 'You caught 10 stars… but somehow, you are still the brightest one.',
    },
    appreciationEnding: [
      'Two months were not enough to discover everything about you…',
      'and that is one of the things I am most excited about.',
    ],
    newYearIntro: 'A little countdown to the moment our first New Year together begins.',
    newYearTogether: 'Our first New Year together.',
    newYearHope: 'And hopefully, the beginning of more beautiful memories.',
    letterIntroClosed: 'There is one more thing I wanted to tell you…',
    letterIntroOpen: 'A few words I wanted you to have.',
    finalSurprise: 'You made the end of 2026 beautiful. Now let’s make 2027 unforgettable.',
  },
  finalLetter: `To Suruchi, my sweetest Pumpkin,\n\nOf all the unexpected things 2026 brought into my life, you were my favorite.\n\nIt is funny how someone can enter your life and, in just two months, make so many ordinary moments feel special.\n\nBefore you, I had almost stopped believing in genuine connections and putting effort into people. But somehow, you came into my life and slowly turned my world green again. You reminded me that some people are worth opening your heart to, and I'm really glad I opened mine to you.\n\nI do not know exactly what 2027 has planned for us, but I know one thing... I am really happy that I get to begin it with you.\n\nThank you for the smiles, the conversations, the laughter, and all those little moments that have already become precious to me.\n\nI hope 2027 brings you happiness, peace, success, beautiful surprises, and countless reasons to smile. More than anything, I hope this is the year you turn your dreams into reality. I know you've set some challenging goals for yourself, Pumpkin, but I genuinely believe in you and everything you're capable of achieving. No matter how difficult the journey gets, I'll be cheering for you every step of the way. And selfishly, I hope I get to be part of some of those smiles too.\n\nHappy New Year 2027, my Pumpkin.\n\nI am really glad it is you. ❤️`,
  backgroundMusic: '/audio/quiet-moments.mp3',
}

export const chapterNames = [
  'The invitation',
  'Where we began',
  'Memory garden',
  'Catch the moments',
  'Little things',
  'Hello, 2027',
  'A little letter',
]

export const chapterSubtitles = [
  'A tiny universe, made for you',
  'The first pages of our story',
  'Five hidden reasons to find',
  'A soft little game, no timer',
  'The things that make you, you',
  'Our first New Year together',
  'One last thing from my heart',
]
