/**
 * =============================================================================
 * THE GOLDEN JOURNEY — Centralized Surprise Configuration
 * =============================================================================
 * Edit all personal text, names, memories, rocket messages, and optional audio
 * paths right here.
 *
 * SECURITY NOTE:
 * NEVER put your secret password or Supabase service-role key in this file!
 * Configure SURPRISE_PASSWORD, SURPRISE_SESSION_SECRET, SUPABASE_URL, and
 * SUPABASE_SERVICE_ROLE_KEY in `.env` (local) or Vercel Environment Variables.
 * =============================================================================
 */

export const surpriseConfig = {
  names: {
    partner: 'Priti',
    sender: 'Sourav',
    monogram: 'P × S',
    year: '2027',
  },

  ticket: {
    badge: '№ 001 • MIDNIGHT EDITION',
    eyebrow: 'EXCLUSIVELY CRAFTED BY SOURAV',
    title: 'A SPECIAL INVITATION FOR PRITI',
    subtitle: 'One secret world. Nine golden moments. Just the two of us.',
    dateLabel: 'NEW YEAR’S EVE',
    venueLabel: 'FOREVER & ALWAYS',
    cta: 'ACCEPT YOUR INVITATION',
  },

  heartDraw: {
    eyebrow: 'STAGE 02 • THE KEY',
    title: 'Draw My Heart',
    instruction:
      'Trace the glowing heart outline with your finger or mouse to unlock our secret world.',
    retryHint: 'Follow the soft golden outline a little closer — take your time, my love.',
    successTitle: 'You unlocked my heart, Priti',
    successSubtitle: 'It has always belonged only to you.',
    // Minimum percentage of guide curve points that must be traced (0.0 – 1.0)
    minCoverage: 0.68,
    // Minimum percentage of user stroke points that stay reasonably close to the heart
    minPrecision: 0.68,
  },

  password: {
    eyebrow: 'STAGE 03 • SEALED VAULT',
    title: 'Enter Our Secret Code',
    subtitle: 'Tap the four-digit code Sourav chose just for you.',
    // Non-secret poetic hint shown subtly beneath the keypad (safe to display publicly)
    hint: 'A 4-digit secret only Sourav & Priti know by heart.',
    successTitle: 'Vault Unlocked, My Love',
    successSubtitle: 'Welcome inside our midnight world.',
  },

  newYear: {
    eyebrow: 'A NEW CHAPTER TOGETHER',
    headline: 'HAPPY NEW YEAR, PRITI ❤️',
    namesLine: 'Priti  &  Sourav',
    greetingParagraphs: [
      'My love, my precious mama, why do you overthink so much? ❤️',
      "I will never leave you, no matter what happens. Even when I'm not physically beside you, I'm always there in your heart. So please don't be sad. Remember, I'm always with you, no matter the distance.",
      "I don't want anything from you except your happiness, your love, and your trust in me. That's all I ever need. ❤️",
      "And one more thing, mama, I don't want our love in 2027 to be any less beautiful than it was in 2026. I want us to love each other even more deeply, just like we always have.",
      'And remember, you are my wife, so please never talk about leaving me. I want you in my life, today, tomorrow, and forever.',
      'I love you so much, my mama. 🥰❤️‍🩹👰🏻',
      'I miss you more than words can ever explain. ❤️‍🩹🥺',
    ],
    signature: 'Forever yours, Sourav',
    nextCta: 'Continue to your gift',
  },

  scratchCard: {
    eyebrow: 'STAGE 05 • HIDDEN KEEPSAKE',
    title: 'Scratch the Golden Foil',
    subtitle: 'Gently rub away the metallic gold with your finger or mouse to reveal a promise.',
    foilLabel: 'SCRATCH TO REVEAL',
    revealThreshold: 0.55, // Auto-reveal at ~55% scratched
    hiddenEyebrow: 'A PROMISE FOR THIS YEAR',
    hiddenMessage:
      "My love, my mama ❤️🥺 I promise I'll never leave you, no matter what happens or how far apart we are. I'll always stand by your side, love you, support you, and make you feel special. I promise to never let distance change our love. All I want is your happiness, your trust, and your love. Let's make 2027 even more beautiful together. You're my forever, my wife, and my favourite person. I promise to choose you, every single day. I love you so much, mama. 🥰❤️‍🩹👰🏻",
    hiddenFooter: '— Your Sourav ❤️',
    nextCta: 'Step into our memories',
  },

  /**
   * PERSONAL MEMORIES (Stage 06)
   * ---------------------------------------------------------------------------
   * To add your own real photos:
   * 1. Place image files inside `public/memories/` (e.g. memory-01.jpg).
   * 2. Update the `image` property below to `/memories/memory-01.jpg`.
   * 3. Customize `caption`, `date`, and `story` for each Polaroid.
   * No public upload or admin panel is exposed for privacy.
   */
  memories: {
    eyebrow: 'STAGE 06 • OUR MEMORIES',
    title: 'Polaroids of Us',
    subtitle: 'Tap any frame to relive the feeling inside it.',
    nextCta: 'Light the night sky',
    items: [
      {
        id: 'mem-1',
        image: '/memories/memory-01.jpg',
        title: 'Blessed & Pure',
        date: 'Memory I',
        caption: 'My peace begins with your smile',
        story:
          'Standing there with that sacred tilak and your softest smile, you looked like every silent prayer I ever whispered finally came true. I promise to always respect your heart, protect your peace, and stay completely loyal to you — forever.',
        rotation: -3.2,
      },
      {
        id: 'mem-2',
        image: '/memories/memory-02.jpg',
        title: 'That Silent Look',
        date: 'Memory II',
        caption: 'When your eyes said everything',
        story:
          'Out of a million crowded moments, this one still makes my heart pause. The way you looked up at me without saying a single word — right there I promised myself I will never break your trust, never leave your side, and always choose only you.',
        rotation: 2.6,
      },
      {
        id: 'mem-3',
        image: '/memories/memory-03.jpg',
        title: 'Sunlight & Sand',
        date: 'Memory III',
        caption: 'Every shore feels like home with you',
        story:
          'Warm beach sunlight, golden sand, and you tucked happily right inside my arm. True love isn’t about showing off — it’s about holding one person loyally through every wave, laughing freely, and knowing my favourite place on earth is beside you.',
        rotation: -1.8,
      },
      {
        id: 'mem-4',
        image: '/memories/memory-04.jpg',
        title: 'Always By Your Side',
        date: 'Memory IV',
        caption: 'My pride, my peace, my forever',
        story:
          'With my arm around your shoulder and your brightest smile next to mine, life feels completely right. No matter how seasons change or how hard any day gets, my loyalty belongs to you alone — today, tomorrow, and every year ahead.',
        rotation: 3.1,
      },
      {
        id: 'mem-5',
        image: '/memories/memory-05.jpg',
        title: 'Simple Grace',
        date: 'Memory V',
        caption: 'Still falling for you every single day',
        story:
          'You never have to try to be extraordinary — your simplicity, your kindness, and that calm warm smile steal my heart all over again every time I see you. In a world full of distractions, my eyes and my heart only ever belong to you, Priti.',
        rotation: -2.5,
      },
      {
        id: 'mem-6',
        image: '/memories/memory-06.jpg',
        title: 'My Cute Forever',
        date: 'Memory VI',
        caption: 'The cutest part of my whole life',
        story:
          'From your quiet grace to your playful silly mood in yellow — I love every single side of you equally. My heart is loyal to every laugh, every mood, every dream, and every tomorrow waiting for the two of us.',
        rotation: 2.1,
      },
    ],
  },

  /**
   * SIX ROCKET SURPRISES (Stage 07)
   * ---------------------------------------------------------------------------
   * Each rocket launches independently with its own color, sound signature,
   * firework burst, and romantic message.
   */
  rockets: {
    eyebrow: 'STAGE 07 • SIX WISHES IN THE SKY',
    title: 'Six Romantic Surprises',
    subtitle: 'Click on each rocket to reveal a special message for you,',
    footerHint: 'Click any rocket to start the magic',
    allDoneTitle: 'The whole sky is yours, Priti',
    allDoneSubtitle: 'Six wishes lit for the new year — one final page is waiting for your words.',
    nextCta: 'Write your reply to Sourav',
    items: [
      {
        id: 1,
        numeral: 'I',
        label: 'Your Smile',
        color: '#f3d98b',
        secondary: '#fffaea',
        pitchOffset: -120,
        title: 'Wish One • Your Light',
        message:
          'May your smile never dim for a single day this year. It is still the brightest thing in every room I ever walk into.',
      },
      {
        id: 2,
        numeral: 'II',
        label: 'Our Laughter',
        color: '#f28ca8',
        secondary: '#ffe2eb',
        pitchOffset: -40,
        title: 'Wish Two • Endless Joy',
        message:
          'May we collect a thousand more inside jokes, silly photos, and uncontrollable midnight giggles all year long.',
      },
      {
        id: 3,
        numeral: 'III',
        label: 'Your Dreams',
        color: '#cbb7f5',
        secondary: '#f2ecff',
        pitchOffset: 40,
        title: 'Wish Three • Every Dream',
        message:
          'I hope every quiet dream you carry in your heart blooms effortlessly — and I’ll always be cheering loudest in the front row.',
      },
      {
        id: 4,
        numeral: 'IV',
        label: 'Soft Peace',
        color: '#f6c28b',
        secondary: '#fff1e0',
        pitchOffset: 110,
        title: 'Wish Four • Gentle Days',
        message:
          'Whenever the world feels heavy, may you always find soft mornings, warm comfort, and my arms waiting without a question.',
      },
      {
        id: 5,
        numeral: 'V',
        label: 'Adventures',
        color: '#ff6f96',
        secondary: '#ffd4e0',
        pitchOffset: 180,
        title: 'Wish Five • New Horizons',
        message:
          'Here’s to new places, spontaneous drives, late-night desserts, and turning every blank calendar page into our story.',
      },
      {
        id: 6,
        numeral: 'VI',
        label: 'Forever Us',
        color: '#d4af37',
        secondary: '#fff4cf',
        pitchOffset: 260,
        title: 'Wish Six • Always You',
        message:
          'If I had to live every year over again, I would still find my way right back to you, Priti — in every lifetime, every sky.',
      },
    ],
  },

  /**
   * HER PERSONAL MESSAGE (Stage 08)
   */
  herMessage: {
    eyebrow: 'STAGE 08 • YOUR TURN',
    title: "Now it's your turn, Priti ❤️",
    subtitle:
      'Leave a secret New Year note for Sourav. Once you seal and send it, you’ll receive a private link only he can open.',
    placeholder: 'Write whatever your heart feels right now...',
    sendCta: 'Seal & Send to Sourav',
    sendingCta: 'Sealing your letter...',
    successTitle: 'Your letter is sealed in gold',
    successSubtitle: 'Share this secret link with Sourav so he can open your surprise envelope.',
    whatsappPrefix:
      'Happy New Year, Sourav! I finished your Golden Journey and left you a secret message. Open your envelope here: ',
  },

  /**
   * SOURAV'S MESSAGE REVEAL (Stage 09 — /reply/:responseId)
   */
  replyReveal: {
    eyebrow: 'A SECRET LETTER FOR SOURAV',
    sealedTitle: 'From Priti, With Love',
    sealedSubtitle: 'Sealed with golden wax after her journey through midnight.',
    openCta: 'Open Message',
    invalidTitle: 'This envelope could not be found',
    invalidSubtitle:
      'The link may be incomplete or expired. Ask Priti to send the exact secret link again.',
    backHomeCta: 'Visit The Golden Journey',
  },

  /**
   * AUDIO CONFIGURATION
   * ---------------------------------------------------------------------------
   * By default, `useCustomFiles` is false so the built-in luxury Web Audio API
   * synthesizer powers every sound with zero missing-file errors.
   * Set `useCustomFiles: true` after dropping matching MP3s into `public/audio/`.
   */
  audio: {
    useCustomFiles: false,
    defaultMuted: false,
    paths: {
      bgMusic: '/audio/bg-music.mp3',
      typing: '/audio/typing.mp3',
      sparkle: '/audio/sparkle.mp3',
      scratch: '/audio/scratch.mp3',
      rocket: '/audio/rocket.mp3',
      firework: '/audio/firework.mp3',
    },
  },
};
