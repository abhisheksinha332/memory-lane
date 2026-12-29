export type Memory = {
  title: string
  date: string
  description: string
  note: string
  photo?: string
  audio?: string
}

export const loveStory = {
  girlfriendName: 'Beautiful',
  myName: 'Your Name',
  relationshipStartDate: '',
  firstMeetingDate: '',
  /** Midnight in India — when the live countdown reaches zero. */
  celebrationDate: '2027-01-01T00:00:00+05:30',
  theme: {
    primaryColor: '#ff7a85',
    secondaryColor: '#5ed3c3',
  },
  memories: [
    { title: 'The day our story began', date: 'Add your date', description: 'Add a little detail about how your paths first crossed.', note: 'Some beginnings have a way of becoming unexpectedly special.' },
    { title: 'Our first conversation', date: 'Add your date', description: 'What did you talk about? Add the detail you still remember.', note: 'I am glad we kept talking.' },
    { title: 'A smile I still remember', date: 'Add your date', description: 'Add the moment that made you smile.', note: 'You have a lovely way of making a day brighter.' },
    { title: 'A little moment, just ours', date: 'Add your date', description: 'Add one small moment that means something to you.', note: 'It is the little things I keep coming back to.' },
    { title: 'One of my favorite memories', date: 'Add your date', description: 'Add a memory you would love to revisit together.', note: 'I hope we make many more moments like this.' },
    { title: 'Two months of us', date: 'Add your date', description: 'Add a few words about these first two months.', note: 'We have only just begun, and I already treasure this.' },
  ] as Memory[],
  appreciationMessages: [
    'Your beautiful smile',
    'The way you make me laugh',
    'Your little habits',
    'The way we talk',
    'Your kindness',
    'Your playful side',
    'The comfort I feel with you',
    'The happiness you bring into my life',
  ],
  hiddenMessages: [
    'You make ordinary days feel special.',
    'I still smile when I see your name on my screen.',
    'These two months have been my favorite surprise.',
    'I love discovering little things about you.',
    'I am really happy our paths crossed.',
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
    finalSurprise: '2027 looks prettier with you in it.',
  },
  finalLetter: `My favorite surprise of 2026,\n\nIt is funny how someone can enter your life and, in just two months, make so many ordinary moments feel special.\n\nI do not know exactly what 2027 has planned for us, but I know one thing... I am really happy that I get to begin it with you.\n\nThank you for the smiles, the conversations, the laughter, and all those little moments that have already become precious to me.\n\nI hope this new year brings you happiness, peace, success, beautiful surprises, and countless reasons to smile. And selfishly, I hope I get to be part of some of those smiles too.\n\nHere is to more memories, more laughter, more adventures, and getting to know each other a little better every day.\n\nHappy New Year 2027, beautiful.\n\nI am really glad it is you. ❤️`,
  backgroundMusic: '',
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
