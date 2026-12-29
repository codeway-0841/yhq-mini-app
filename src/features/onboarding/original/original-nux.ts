import type { OnboardingStep } from '../types'
import { ALL_ORIGINAL_NUX_MESSAGES } from './original-messages'

export { ALL_ORIGINAL_NUX_MESSAGES }

export function isOriginalOnboardingRequested(): boolean {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  return params.get('onboardMode') === 'original' || import.meta.env['VITE_ONBOARD_ORIGINAL'] === '1'
}

/** Aynan `1b_zp4opr9ln.js` dagi asl inglizcha NUX matnlari (1:1). */
export const ORIGINAL_COPY = {
  landing: {
    title: 'Your personal tutor for math and coding',
    subtitle:
      'Start from scratch, work through homework, and prepare for tests with Koji - your visual, interactive tutor',
    learner: 'I’m a learner',
    parentOrTeacher: 'I’m a parent or teacher',
    existingUser: 'Existing user?',
    signIn: 'Sign in',
  },
  welcome: {
    title: 'Hi, I’m Koji!',
    subtitle: 'I’ll be your personal tutor.',
    cta: 'Continue',
  },
  subject: {
    title: 'What do you want to learn first?',
    subtitle: 'You can make progress in both subjects later on',
    options: ['Math', 'Computer Science & Coding'],
  },
  motivation: {
    title: 'What motivates you to learn?',
    options: [
      'Excelling in school',
      'Professional growth',
      'Staying sharp',
      'Helping my child learn',
    ],
  },
  subGoal: {
    title: 'What would help most right now?',
    options: ['Keep up in class', 'Get ahead', 'Help with homework', 'Prepare for a test'],
  },
  interstitials: [
    'I’ll map what you know and where you need help, then build a custom learning plan for you.',
    'I’ll guide you step-by-step through each interactive problem, so you never feel lost.',
    'I can review your homework, spot mistakes, and tutor you on problems you need help with.',
    'If you get stuck or need help understanding a concept, just ask.',
    'Every lesson is grounded in real learning science and crafted by the best minds in education.',
  ],
  parentTrust: {
    title: 'You’re in the right place',
    subtitle: 'See why parents trust Brilliant.',
    reviews: 'Over 100,000 5-star reviews!',
  },
  voice: {
    title: 'How do you want me to sound?',
    subtitle: 'Turn up your volume if you can’t hear me.',
    options: ['Melodic', 'Deep'],
    switchOn: 'Voice on',
    switchOff: 'Voice off',
  },
  age: {
    title: 'How old are you?',
    placeholder: 'Your age',
    policy: 'Terms and Privacy Policy',
  },
  levelMath: {
    title: 'What level of math are you currently at?',
    options: [
      'Arithmetic\nI want to start from the basics.',
      'Basic Algebra\nI can use variables and solve equations.',
      'Algebra\nI can make and interpret graphs of equations.',
      'Calculus\nI understand derivatives and integrals.',
    ],
  },
  levelCs: {
    title: 'What level of programming are you currently at?',
    options: [
      'Beginner\nI want to start from the basics.',
      'Novice\nI’ve seen, but not touched code before.',
      'Intermediate\nI can write simple programs with loops.',
      'Advanced\nI’ve written longer programs.',
    ],
  },
  goal: {
    title: 'Anything else? (Optional)',
    subtitle: 'Anything else you’d like to share about what we should work on?',
    placeholder: 'Type something else…',
    attachPhoto: 'Attach a photo or file',
    recordVoice: 'Record a voice message',
    skip: 'Skip for now',
  },
  diagnosticIntro: 'Now, tell me if you can solve these next three problems.',
  diagnosticOptions: ['No', 'Maybe', 'Yes'],
  summaryReviewing: 'Okay, let me look these over.',
  summaryResult: (topic: string) => `Based on your answers, we'll start with ${topic}.`,
  complete: [
    'We have everything you need.',
    'I know right where we should start.',
    'There’s no limit to how far you can go.',
  ],
  dailyGoal: {
    title: 'What’s your daily learning goal?',
    options: ['10 min', '20 min', '30 min', '60 min'],
  },
  dailyRoutine: {
    title: 'How will learning fit into your day?',
    options: ['Morning routine', 'Afternoon break', 'Nightly ritual', 'Another time'],
  },
  notifications: {
    title: 'Reach your goal with reminders',
    subtitle: 'Allow notifications to help you stay motivated and on track',
    allow: 'Allow notifications',
    deny: 'No thanks',
  },
  signup: {
    title: 'Create a free profile to discover your learning plan',
    google: 'Google',
    apple: 'Apple',
    or: 'or',
    email: 'Sign up',
    terms: 'By creating an account, you consent to Brilliant’s Terms and Privacy Policy',
    existingUser: 'Existing user?',
    signIn: 'Sign in',
  },
  common: {
    continue: 'Continue',
    goBack: 'Go back',
    mute: 'mute',
    unmute: 'unmute',
  },
} as const

/** KIVVI step → asl inglizcha sarlavha xaritasi. */
export function originalStepTitle(step: OnboardingStep): string {
  switch (step) {
    case 'welcome': return ORIGINAL_COPY.welcome.title
    case 'subject': return ORIGINAL_COPY.subject.title
    case 'motivation': return ORIGINAL_COPY.motivation.title
    case 'sub_goal': return ORIGINAL_COPY.subGoal.title
    case 'interstitial_plan': return ORIGINAL_COPY.interstitials[0]!
    case 'interstitial_tiles': return ORIGINAL_COPY.interstitials[1]!
    case 'interstitial_area': return ORIGINAL_COPY.interstitials[2]!
    case 'interstitial_ask': return ORIGINAL_COPY.interstitials[3]!
    case 'educators': return ORIGINAL_COPY.interstitials[4]!
    case 'parent_trust': return ORIGINAL_COPY.parentTrust.title
    case 'voice': return ORIGINAL_COPY.voice.title
    case 'age': return ORIGINAL_COPY.age.title
    case 'level': return ORIGINAL_COPY.levelMath.title
    case 'goal': return ORIGINAL_COPY.goal.subtitle
    case 'diagnostic_intro': return ORIGINAL_COPY.diagnosticIntro
    case 'daily_goal': return ORIGINAL_COPY.dailyGoal.title
    case 'daily_routine': return ORIGINAL_COPY.dailyRoutine.title
    case 'notifications': return ORIGINAL_COPY.notifications.title
    case 'signup': return ORIGINAL_COPY.signup.title
    default: return ''
  }
}
