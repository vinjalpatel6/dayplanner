/*
 * ─────────────────────────────────────────────────────────────────────────────
 *  DayPlanner settings file
 * ─────────────────────────────────────────────────────────────────────────────
 *  Change the words between quotes, save, and every planner picks it up the next
 *  time it is opened (about a minute after you save on GitHub).
 *
 *  • Your changes only update the parts you changed. If someone has already
 *    customised something themselves (Settings → Make it yours), their choice is
 *    kept unless you change that same thing here.
 *  • Nobody's tasks, notes or history are ever touched by this file.
 *  • If you make a typo, planners simply keep their current setup until it is fixed,
 *    so nothing breaks. (Tip: every line inside a list ends with a comma.)
 *
 *  To edit on GitHub: open this file, click the pencil ✏️, make the change,
 *  then press "Commit changes".
 * ─────────────────────────────────────────────────────────────────────────────
 */
window.PLANNER_CONFIG = {

  /* ===================== PERSONAL EDITION (home & life) ===================== */
  personal: {
    label: 'Personal',

    // Look for new planners. Themes: blossom, peach, sand, sage, ocean, lavender, night, cocoa
    // Backgrounds: sky, aurora, petals, rain, plain
    theme: 'blossom',
    scene: 'sky',

    // Pages in the menu, in order. Available: today, calendar, tasks, habits, journal,
    // money, books, goals, focus, reset   (Guide and Settings are always shown)
    pages: ['today', 'calendar', 'tasks', 'habits', 'journal', 'money', 'books', 'goals', 'focus', 'reset'],

    // Rename pages (leave a page out to keep its normal name)
    pageNames: { goals: 'Dreams', reset: 'Sunday reset' },

    // The three task areas
    areas: { work: 'Work', home: 'Home', personal: 'Me' },

    // Cards on the Today page, in order. Available: plan, mood, work, life, habits,
    // tracker, care, money, reading, focus
    todayCards: ['plan', 'mood', 'work', 'life', 'habits', 'tracker', 'care', 'money', 'reading', 'focus'],

    // The little daily counter on Today (water, coffee, tea, walks…)
    //   goal: a number to reach (celebrates when reached)
    //   kind: 'goal' = try to reach it, 'limit' = try to stay at or under it
    //   style: 'glass' = filling glasses, 'emoji' = a row of the emoji
    //   color: colour of the liquid in the glasses
    tracker: { name: 'Water', emoji: '💧', unit: 'glass', units: 'glasses', goal: 8, kind: 'goal', style: 'glass', color: '#5b9bd5' },

    // Which day the weekly review reminder appears (0 = Sunday … 5 = Friday, 6 = Saturday)
    reviewDay: 0,

    // The self-care checklist on Today
    careTitle: 'Take care of you',
    care: ['Eat a real lunch', 'Step outside for 10 minutes', 'Stretch for 5 minutes', 'Text someone I love', 'Phone down by 10pm'],

    // Starter habits (only used when a planner is first created)
    habits: [['🧘', 'Move my body'], ['📖', 'Read'], ['💊', 'Vitamins'], ['🧴', 'Skincare']],

    // Spending categories on the Money page
    categories: ['Groceries', 'Home', 'Kids', 'Eating out', 'Transport', 'Health', 'Beauty', 'Fun', 'Bills', 'Work', 'Gifts', 'Other'],

    // Example buttons under the "What's on your mind?" box
    hints: ['dentist fri 3pm', 'work: send the deck by tomorrow', 'groceries $42', '2 glasses of water', 'read 15 pages', 'call mom sunday'],

    // One of these appears under the greeting each day
    lines: [
      'One small thing a day is enough.',
      'You don’t have to do it all today.',
      'Done is lovely. Perfect is optional.',
      'Rest is part of the plan.',
      'Drink some water. You’re doing great.',
      'Be as kind to yourself as you are to everyone else.',
      'A slow day still counts.',
      'Start with the easiest thing.',
      'You’re allowed to say no to something today.',
      'Little steps, every day, add up to a lot.',
    ],

    welcome: 'This is your space for the day, your work and you. Everything stays on this device.',
  },

  /* ======================== WORK EDITION (colleagues) ======================= */
  work: {
    label: 'Work',
    theme: 'ocean',
    scene: 'sky',
    pages: ['today', 'calendar', 'tasks', 'focus', 'habits', 'goals', 'reset', 'journal'],
    pageNames: { tasks: 'Tasks', goals: 'Goals', reset: 'Weekly review', journal: 'Work log', habits: 'Routines' },
    areas: { work: 'Work', home: 'Admin', personal: 'Personal' },
    todayCards: ['plan', 'work', 'life', 'focus', 'habits', 'tracker', 'care', 'mood'],
    tracker: { name: 'Coffee', emoji: '☕', unit: 'cup', units: 'cups', goal: 3, kind: 'limit', style: 'glass', color: '#8b5a3c' },
    reviewDay: 5,
    careTitle: 'Breaks & wellbeing',
    care: ['Take a real lunch break', 'Stand up and stretch', '10 minutes away from screens', 'Drink a glass of water', 'Plan tomorrow before logging off'],
    habits: [['🗓️', 'Plan the day'], ['📥', 'Inbox triage'], ['🎯', 'Deep work block'], ['🚶', 'Walk at lunch']],
    categories: ['Travel', 'Meals', 'Supplies', 'Software', 'Training', 'Other'],
    hints: ['standup 9:30am', '1:1 with Sam thu 2pm', 'send the Q1 report by fri', 'review contract tomorrow', 'coffee +1', 'follow up with vendor next mon'],
    lines: [
      'Pick the one thing that would make today a success.',
      'Protect an hour for deep work.',
      'Clear beats perfect.',
      'Ask early. It saves everyone time.',
      'Write it down, then stop carrying it in your head.',
      'Small wins are still wins.',
      'Your calendar should serve your priorities, not replace them.',
      'Take the break. You’ll think better after.',
      'Finish one thing before starting three.',
      'Good work takes energy. Look after yours.',
    ],
    welcome: 'Your private work planner: priorities, meetings, focus time and a weekly review. Everything stays on this device. Nothing is sent to any server.',
  },

};

/*
 * ─────────────────────────────────────────────────────────────────────────────
 *  GOOGLE CALENDAR (optional, read-only)
 * ─────────────────────────────────────────────────────────────────────────────
 *  Paste your Google OAuth Client ID between the quotes to let people connect
 *  their Google Calendar. Their meetings (with Google Meet "Join" buttons) then
 *  appear in DayPlanner automatically. DayPlanner can only READ events; it can
 *  never change anyone's calendar. It is switched on for this site; set it
 *  back to '' (empty quotes) to hide the feature for everyone.
 *
 *  A Client ID is public (it is not a password), so it is fine to keep here.
 *  It looks like: 123456789012-abc123def456.apps.googleusercontent.com
 *  Setup steps for your own copy are in README.md under "Google Calendar".
 */
window.PLANNER_GOOGLE = {
  clientId: '735845405633-ti510b16f21ec9dsna3mc9nv2idnrgif.apps.googleusercontent.com',
};
