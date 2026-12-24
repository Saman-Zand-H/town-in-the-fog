// Everything you need to change is in this file.
// Text can be one string, or { en: '...', fa: '...' }.
// A place with sample: true shows a "sample clue" label. Remove that line when the clue is real.
window.GAME = {
  lang: 'en', // 'en' or 'fa'

  // drawn from your photo: her short hair and checked scarf, your curls and black jacket
  her: { name: { en: 'Honey', fa: 'عزیزم' }, hair: '#3b2620', hairStyle: 'bob', skin: '#f3c8a6', coat: '#b4b1c4', scarf: '#a8352a', plaid: ['#f3e4c6', '#dd7a35'] },
  me: { name: 'Saman', hair: '#1f1719', hairStyle: 'curly', skin: '#e6b48f', coat: '#2b2d3a', zip: '#aab0c4', stubble: '#b98a70' },

  // your cat, so the one in the game looks like the real one
  cat: { name: 'Danny', fur: '#dfac6b', cream: '#fdeed6', eyes: '#1d141c' },

  title: 'The Town in the Fog',
  intro: 'Something of yours is hidden here.\nFive memories. Only you can find them.',
  letter: [
    "I'm in the town where all our days are kept.",
    "Tonight the fog came in, and one by one the lights went out.",
    "I can't bring them back without you. Follow the radio. I'll be waiting at the last house.",
  ],
  letterFrom: 'S.',

  // The song guess on the phone line. "from" and "to" (in seconds) are the part of the file that loops.
  song: {
    file: 'media/song.mp3', from: 0.5, to: 23.094,
    text: 'Nobody is talking yet. There’s only a song, from very far away.',
    question: 'What’s this song called?',
    answers: ['stressed out', 'stress out', 'stressed', 'استرسد اوت', 'استرسد آوت', 'استرست اوت', 'استرس اوت'], reveal: 'Stressed Out',
    band: 'That’s the band. What’s the song called?',
    hints: ['Two words. The band has a number in its name.', 'Twenty One Pilots. The first word starts with S.'],
    after: 'The song stops. For a second there’s only breathing. Then a voice you know.',
  },

  // The film guess in the cinema, before she puts the film back together.
  film: {
    emoji: '⚡ 🪡 🧟',
    text: 'The film box has no title on it. Only three little pictures.',
    question: 'Which film is it?',
    answers: ['frankenstein', 'frankinstein', 'frankenshtein', 'فرانکنشتاین', 'فرانکشتاین', 'فرانکنشتین', 'فرانکشتین', 'فرانکنستین'], reveal: 'Frankenstein',
    hints: ['A scientist, a storm, and a very bad idea.', 'It starts with F. People always give his name to the monster.'],
    after: 'Of course. He was put together from pieces, too. But when you open the box, there’s a different film inside. It’s cut into four, and you two are in it.',
  },

  // Five notes hidden around the town, in the order she finds them: the snow, the café, the cinema, the snow again, home.
  notes: [
    "Honey, everything feels dimmer without you. I really miss you. Danny keeps checking the door, and I've stopped pretending I don't do it too.",
    "All I want right now is to put my head on your shoulder and stay there until they throw us out. I think about that shoulder more than is normal, honey.",
    "I miss half of every film we watch, because I'm looking at you. I know your face by heart, and I still can't stop looking.",
    "You're the first thing I think about when I wake up and the last thing before I sleep. I want nothing but your love, honey. This Christmas, next Christmas, and every one after that.",
    "You found all of it, honey. The soup, the ring, the shrimp, the terrible decisions in the woods, that day in September. I'd live every one of them again, in any order, as long as it's with you. I'm completely, hopelessly in love with you. Come home soon. Merry Christmas.",
  ],

  // The moments between the clues. "after" is how many clues are solved when it happens.
  // {me} becomes your name and {cat} your cat's. "silent" is what happens if she runs out of time.
  scenes: {
    noise: {
      after: 1, name: 'The noise',
      text: 'Behind you, something heavy is dragging through the snow.',
      options: [
        { id: 'call', label: 'Call out', then: 'Your voice disappears into the fog. The dragging stops. Then it starts again, faster.', toast: 'Something heard you.' },
        { id: 'quiet', label: 'Stay quiet', then: "You don't move. The dragging gets further and further away.", toast: "Something didn't notice you." },
      ],
      silent: 'quiet',
    },
    figure: {
      after: 2, name: 'The figure',
      text: "It's back. It's tall, and its head is the wrong shape.",
      hold: 'Hold your breath',
      options: [
        { id: 'held', label: 'Held your breath', then: 'It walks right past you. It smells like… pine?' },
        { id: 'moved', label: 'Moved', then: 'It stops. The huge pointed head turns toward you. And sneezes.' },
      ],
      found: 'When it’s gone, something is shining in the snow. A gold star. You put it in your pocket.',
      toast: 'You found a gold star.',
    },
    coin: {
      name: 'The snowman',
      text: 'The snowman has one eye made of coal and one made of a coin. Both are looking at you.',
      options: [
        { id: 'button', label: 'Trade the coin for a button', then: 'You give it a button from your coat. It looks better, honestly.', toast: 'The snowman will remember that.' },
        { id: 'took', label: 'Just take the coin', then: 'Now it only has one eye. It’s still looking at you.', toast: 'The snowman will remember that.' },
      ],
      silent: 'button',
    },
    cat: {
      after: 3, name: 'Danny',
      text: 'A cat is sitting in the snow, looking like he runs this whole town.',
      options: [
        { id: 'pet', label: 'Pet the cat', then: "Best decision you've made tonight. He's coming with you.", toast: '{cat} will remember that.' },
        { id: 'leave', label: 'Keep walking', then: 'You keep walking. So does the cat. It was never your decision.', toast: '{cat} will remember that.' },
      ],
      silent: 'leave',
    },
    radio: {
      after: 4, name: 'The voice',
      text: 'The static clears. It’s a voice you know: “Are you still coming?”',
      options: [
        { id: 'soon', label: '“I’m almost there.”', then: '“Good. I kept the light on.”', toast: '{me} will remember that.' },
        { id: 'food', label: '“Depends. Is there food?”', then: '“There’s always food. Hurry up.”', toast: '{me} will remember that.' },
      ],
      silent: 'soon',
    },
    train: {
      name: 'The last train',
      options: [
        { id: 'caught', label: 'Caught it', then: 'You jump on just as the doors close. The fog hits the glass and slides away.', toast: 'You caught the last train.' },
        { id: 'missed', label: 'Missed it. Almost.', then: 'The train leaves without you. Then it stops. Then it comes back. The driver is {cat}.', toast: 'You’re never telling anyone about this.' },
      ],
    },
    door: {
      after: 5, name: 'The last house',
      text: '{me} is standing next to a Christmas tree, out of breath and covered in pine needles. So that’s what was in the fog.',
      options: [
        { id: 'hug', label: 'Run and hug', then: '“You’re freezing. You came all this way.”', toast: '{me} will remember that.' },
        { id: 'scold', label: '“You scared me to death!”', then: '“Have you ever tried carrying a tree on your head? I couldn’t see a thing.”', toast: '{me} will remember that.' },
      ],
      silent: 'hug',
      found: 'You take the gold star out of your pocket and put it on top. The whole town lights up.',
    },
  },

  gift: {
    paper: '#b3202c',    // colour of the real wrapping paper
    pattern: '#e8c468',  // colour of the pattern on it
    ribbon: '#f7e7bd',   // colour of the real ribbon
    // She types a guess and the game never says if it's right. The gift stays closed.
    guessed: "“{guess}”? Maybe. You'll find out at home.",
    final: ["You can't open it.", 'Someone is sitting on it.', "It's waiting for you at home. We'll open it together."],
    sign: 'Merry Christmas',
  },

  // type: cafe | park | phone | cinema | station
  // "answers" are all accepted, in any capitals, with small typos. "reveal" is what she sees if she asks for the answer.
  // "after" is the line she reads once it's solved. Optional: photo: 'media/x.jpg' (shown zoomed in), voice: 'media/x.mp3', emoji: '…'.
  // code: true makes it a number lock; every number in "answers" opens it.
  places: [
    {
      type: 'cafe', card: 'The Soup', name: 'The café',
      story: "There's a covered bowl on the table, still warm. It doesn't smell like a café. It smells like you made it.",
      question: 'What was the first food you made me?',
      answers: ['soup', 'soop', 'sup', 'soupe', 'سوپ'], reveal: 'soup',
      hints: ['You need a spoon for it.', 'Four letters. It starts with S.'],
      after: "Still the best soup I've ever had.",
      riddle: "I'm waiting for you at home.",
    },
    {
      type: 'park', card: 'The Ring', name: 'The big tree',
      story: 'Something silver is hanging from the lowest branch. A ring.',
      question: 'What was the occasion when I gave you your first silver ring?',
      answers: ['halloween', 'haloween', 'helloween', 'هالووین', 'هالوین', 'هلووین', 'هلوین'], reveal: 'Halloween',
      hints: ['Everyone was dressed as something scary.', "It's on the last night of October."],
      after: 'You were the best thing about that Halloween.',
      riddle: 'I was made from sand and fire.',
    },
    {
      type: 'phone', card: 'The Apology', name: 'The phone booth',
      story: 'It’s a very serious call, about a rule you made yourself.',
      question: 'You said that if I ever cheated on you, buying one thing could fix it. What was it?',
      answers: ['shrimp', 'shrimps', 'prawn', 'prawns', 'meygoo', 'meygu', 'meigoo', 'meigu', 'migoo', 'maygoo', 'میگو', 'shishlik', 'shishlick', 'shishleek', 'shishlic', 'shashlik', 'shishliq', 'شیشلیک', 'ششلیک'], reveal: 'shrimp or shishlik',
      hints: ["It's food. Of course it's food.", 'One comes from the sea, the other from the grill. Either one works.'],
      after: "For the record, I'd only be buying it because we're hungry.",
      riddle: "I'm in pieces, but nobody broke me.",
    },
    {
      type: 'cinema', card: 'The Game', name: 'The cinema',
      story: 'The film ends. The credits say it was based on the first game you two ever played together.',
      question: 'What was the first game we played together?',
      answers: ['the quarry', 'quarry', 'quary', 'querry', 'کواری', 'د کواری', 'کوآری', 'کوری'], reveal: 'The Quarry',
      hints: ['The camp, the campfire, the full moon. You’ve been there before, with a controller in your hands.', 'Two words. The second one starts with Q.'],
      after: "We made some terrible decisions in that game. Playing it with you wasn't one of them.",
      riddle: "I'm better with two people than one.",
    },
    {
      type: 'station', card: 'The Kiss', name: 'The station',
      story: 'The last train has a lock on its door. It only opens for someone who remembers.',
      code: true, labels: ['day', '', 'month', ''],
      question: 'When was our first kiss?',
      answers: ['2809', '0928', '0607', '0706'], reveal: '28 September 2025', // also 6 Mehr, and month first
      hints: [{ text: 'I kept something from that day.', link: 'https://t.me/c/2547436419/110', label: 'Open it in Telegram' }, 'It was near the end of September 2025.', 'The 28th. September is month 09.'],
      after: "28 September 2025. If I could keep only one day, I'd keep that one.",
      riddle: "I have whiskers, but I've never caught a mouse.",
    },
  ],
};
