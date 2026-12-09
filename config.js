/**
 * ============================================================
 *  BIRTHDAY WEBSITE CONFIGURATION
 *  Edit the text, names, and song below to personalize!
 * ============================================================
 */
window.BIRTHDAY_CONFIG = {
  // Recipient & Sender
  recipientName: "Gabby",
  senderName: "Someone who adores you",
  birthdayDate: "December 11",
  heroTagline: "Bello! A little yellow corner of the internet made just for you.",

  // Background Music / Song Dedication
  // Drop an MP3 in an `assets/` folder and set audioSrc: "assets/song.mp3"
  // If audioSrc is empty "", the site plays a gentle built-in music-box birthday chime!
  music: {
    title: "Happy Birthday Song",
    artist: "Playing birthday melody",
    audioSrc: "", // e.g. "assets/our-song.mp3"
  },

  // Envelope Birthday Letter
  letter: {
    greeting: "Dear Gabby,",
    paragraphs: [
      "Happy Birthday! I wanted to make you something that wouldn't get lost in a drawer or fade like paper, a little digital keepsake of how much you mean to me.",
      "Thank you for every laugh that made my cheeks hurt, every quiet moment that felt like home, and every little adventure we've shared along the way.",
      "I hope this year brings you gentle mornings, big dreams coming true, and endless reasons to smile. You deserve the absolute world."
    ],
    closing: "Always rooting for you,",
    signature: "With all my love",
  },

  // Flowers For You (Growing 3D ASCII Sunflowers + Random Minion Pop-up)
  flowers: {
    heading: "Sunflowers That Never Wilt",
    subheading: "Press the button to watch them grow out of nowhere. Someone special wants to hand them to you.",
    buttonText: "Grow Sunflowers",
    replayButtonText: "Grow Again (New Minion)",
    note: "Sunflowers for sunshine, warmth, and the brightest smile I know.",
  },

  // Flip Cards: "Reasons I Appreciate You" & Inside Jokes
  flipCards: [
    {
      tag: "Favorite Sound",
      frontTitle: "Your laugh",
      backText: "It is genuinely my favorite sound in the entire world. Instant sunshine.",
    },
    {
      tag: "Everyday Magic",
      frontTitle: "Little moments",
      backText: "How you turn even a boring Tuesday into something I look forward to.",
    },
    {
      tag: "Big Heart",
      frontTitle: "Your kindness",
      backText: "The way you care so deeply for the people around you inspires me every day.",
    },
    {
      tag: "After Hours",
      frontTitle: "Late-night talks",
      backText: "From silly inside jokes to talking about the future, I never want them to end.",
    },
    {
      tag: "Just Us",
      frontTitle: "Our inside joke",
      backText: "Replace this with your favorite inside joke that only the two of you get!",
    },
    {
      tag: "Always",
      frontTitle: "Just being you",
      backText: "You don't even have to try. You make life softer, warmer, and so much happier.",
    },
  ],

  // Birthday Cake Section
  cake: {
    heading: "Make a Wish!",
    subheading: "Tap each candle or press the button below to blow them out.",
    wishMessage: "Bello and Happy Birthday, Gabby! May every single wish come true.",
  },
};
