/* Data: question bank, stories, vocabulary */

const DATA = {
  buildProjects: [
    { id: 'truck', name: 'Lego Monster Truck', emoji: '🛻', target: 50, category: 'math' },
    { id: 'racecar', name: 'Lego Race Car', emoji: '🏎️', target: 50, category: 'reading' },
    { id: 'spaceship', name: 'Lego Spaceship', emoji: '🚀', target: 30, category: 'quiz' },
    { id: 'castle', name: 'Lego Castle', emoji: '🏰', target: 50, category: 'games' },
  ],

  levels: [
    { name: 'Starter', min: 0 },
    { name: 'Apprentice', min: 20 },
    { name: 'Builder', min: 50 },
    { name: 'Expert', min: 100 },
    { name: 'Master Builder', min: 200 },
  ],

  // --- MATH WORD PROBLEMS ---
  mathWordProblems: {
    easy: [
      { q: 'Tsabit has 5 Lego bricks. He finds 3 more. How many bricks does he have?', a: 8, choices: [6, 7, 8, 9] },
      { q: '7 monster trucks are racing. 2 crash out. How many are left?', a: 5, choices: [4, 5, 6, 3] },
      { q: 'There are 4 Hot Wheels on the shelf and 6 in the box. How many total?', a: 10, choices: [9, 10, 11, 8] },
      { q: 'Tsabit builds 3 Lego cars on Monday and 4 on Tuesday. How many cars?', a: 7, choices: [6, 7, 8, 5] },
      { q: '9 bricks in a tower. 3 fall off. How many are still standing?', a: 6, choices: [5, 6, 7, 4] },
      { q: 'A Lego set has 8 wheels. Each car needs 4 wheels. How many cars?', a: 2, choices: [1, 2, 3, 4] },
      { q: 'Rezel has 6 Hot Wheels. Tsabit gives him 2 more. How many now?', a: 8, choices: [7, 8, 9, 10] },
      { q: 'There are 10 Lego minifigures. 4 are astronauts. How many are not astronauts?', a: 6, choices: [5, 6, 7, 4] },
      { q: 'A monster truck has 4 wheels. How many wheels do 2 trucks have?', a: 8, choices: [6, 8, 10, 12] },
      { q: 'Tsabit has 8 red bricks and 5 blue bricks. How many bricks total?', a: 13, choices: [12, 13, 14, 11] },
    ],
    medium: [
      { q: 'Tsabit has 23 Lego bricks and gets 18 more. How many total?', a: 41, choices: [39, 40, 41, 42] },
      { q: '45 monster trucks in a garage. 17 drive away. How many are left?', a: 28, choices: [27, 28, 29, 30] },
      { q: 'Each Lego bag has 5 bricks. Tsabit opens 4 bags. How many bricks?', a: 20, choices: [15, 20, 25, 10] },
      { q: 'Rezel has 36 bricks and Tsabit has 27. How many together?', a: 63, choices: [61, 62, 63, 64] },
      { q: '3 shelves with 5 Hot Wheels on each. How many Hot Wheels?', a: 15, choices: [12, 15, 18, 20] },
      { q: 'A Lego race track is 48 studs long. Tsabit adds 15 more studs. How long now?', a: 63, choices: [61, 62, 63, 65] },
      { q: 'There are 52 bricks in a box. Tsabit uses 24 for a house. How many are left?', a: 28, choices: [26, 28, 30, 32] },
      { q: 'Each monster truck needs 3 stickers. How many stickers for 5 trucks?', a: 15, choices: [12, 15, 18, 20] },
      { q: 'Tsabit lines up 4 rows of Hot Wheels with 4 cars in each row. How many cars?', a: 16, choices: [12, 14, 16, 18] },
      { q: 'A Lego tower has 35 bricks. Another tower has 28. How many bricks total?', a: 63, choices: [60, 62, 63, 65] },
    ],
    hard: [
      { q: 'A Lego city has 78 buildings. 29 more are added. How many now?', a: 107, choices: [105, 106, 107, 108] },
      { q: 'Tsabit has 92 bricks and uses 47 for a castle. How many are left?', a: 45, choices: [43, 44, 45, 46] },
      { q: '4 boxes with 12 Lego bricks each. How many bricks total?', a: 48, choices: [44, 46, 48, 50] },
      { q: '5 monster trucks each carry 9 bricks. How many bricks?', a: 45, choices: [40, 45, 50, 35] },
      { q: '67 bricks plus 85 bricks. How many altogether?', a: 152, choices: [150, 151, 152, 153] },
      { q: 'A Hot Wheels collection has 125 cars. Tsabit sells 38. How many are left?', a: 87, choices: [85, 86, 87, 89] },
      { q: 'Tsabit builds 3 Lego sets. Each set has 25 pieces. How many pieces total?', a: 75, choices: [70, 75, 80, 65] },
      { q: 'There are 96 bricks. Tsabit shares them equally with Rezel. How many each?', a: 48, choices: [44, 46, 48, 50] },
    ]
  },

  // --- READING (multi-page stories with vocabulary highlights) ---
  stories: [
    {
      id: 'monster-race',
      title: 'The Great Monster Truck Race',
      emoji: '🏁',
      pages: [
        `It was a sunny Saturday morning. Tsabit woke up early because today was the day of the Great Monster Truck Race!\n\nHe grabbed his favorite <span class="vocab-highlight" data-word="vehicle">monster truck</span> — Big Thunder — and ran to the backyard. His friend Rezel was already there with his truck, Red Lightning.\n\n"Ready to <span class="vocab-highlight" data-word="race">race</span>?" asked Rezel with a big smile.`,
        `"Let's go!" shouted Tsabit.\n\nThey made a track in the dirt with hills and jumps. Big Thunder went first. It flew over the big hill and landed <span class="vocab-highlight" data-word="perfectly">perfectly</span>! The crowd of stuffed animals cheered.\n\nThen Red Lightning zoomed down the track. It was super fast but <span class="vocab-highlight" data-word="wobble">wobbled</span> on the last jump.`,
        `"Big Thunder wins!" Tsabit cheered. But then he saw Rezel looking sad.\n\n"Hey, let's race again," said Tsabit. "This time we can be a team!"\n\nThey tied their trucks together and raced as one mega-truck. It was the best race ever. They both won!\n\nTsabit learned that winning is fun, but playing together is even better.`
      ],
      questions: [
        { q: 'What day was the race?', a: 'Saturday', choices: ['Sunday', 'Saturday', 'Friday', 'Monday'] },
        { q: "What was Tsabit's truck called?", a: 'Big Thunder', choices: ['Red Lightning', 'Big Thunder', 'Blue Storm', 'Fast Fire'] },
        { q: 'Who is Rezel?', a: "Tsabit's friend", choices: ["Tsabit's brother", "Tsabit's friend", "Tsabit's teacher", "Tsabit's dad"] },
        { q: 'What did they do at the end?', a: 'Raced as a team', choices: ['Stopped playing', 'Raced as a team', 'Went inside', 'Had lunch'] },
      ]
    },
    {
      id: 'lego-adventure',
      title: 'The Lego Building Adventure',
      emoji: '🏗️',
      pages: [
        `Tsabit opened his birthday present and <span class="vocab-highlight" data-word="gasped">gasped</span>. It was the biggest Lego set he had ever seen — a Lego Space Station with 500 pieces!\n\n"This is amazing!" he said, spreading all the pieces on the floor.\n\nHe opened the <span class="vocab-highlight" data-word="instructions">instruction</span> booklet. Step 1: <span class="vocab-highlight" data-word="build">Build</span> the base. He found the gray plates and clicked them together. Click, click, click. Each <span class="vocab-highlight" data-word="brick">brick</span> made a <span class="vocab-highlight" data-word="satisfying">satisfying</span> snap.`,
        `By lunchtime, he had finished the first floor. It had a control room with tiny computers and a kitchen for the <span class="vocab-highlight" data-word="astronaut">astronauts</span>.\n\nAfter lunch, he built the rocket launch pad. This was tricky — he had to follow the instructions very carefully. One wrong piece and the whole thing would <span class="vocab-highlight" data-word="wobble">wobble</span>!`,
        `Finally, at dinner time, the space station was complete. It had <span class="vocab-highlight" data-word="solar panel">solar panels</span>, a satellite dish, and even a tiny astronaut floating outside.\n\n"I did it!" Tsabit smiled proudly. He placed it on his shelf where everyone could see it.\n\nBuilding things takes <span class="vocab-highlight" data-word="patience">patience</span>, but the result is always worth it.`
      ],
      questions: [
        { q: 'What did Tsabit get for his birthday?', a: 'A Lego Space Station', choices: ['A monster truck', 'A Lego Space Station', 'A bicycle', 'A robot'] },
        { q: 'How many pieces did the set have?', a: '500', choices: ['100', '250', '500', '1000'] },
        { q: 'What was tricky to build?', a: 'The rocket launch pad', choices: ['The kitchen', 'The base', 'The rocket launch pad', 'The solar panels'] },
        { q: 'What lesson did the story teach?', a: 'Patience is worth it', choices: ['Building is easy', 'Patience is worth it', 'Lego is expensive', 'Skip instructions'] },
      ]
    },
    {
      id: 'hotwheels',
      title: "Tsabit's Hot Wheels Collection",
      emoji: '🚗',
      pages: [
        `Tsabit loved collecting Hot Wheels cars. He had 24 cars in his <span class="vocab-highlight" data-word="collection">collection</span>, each one special.\n\nHis favorite was a blue Porsche with silver stripes. He called it "Ice Racer." Every morning before school, he would line up five cars on his desk and imagine them racing.`,
        `One day, his mom took him to the toy store. He had saved up his <span class="vocab-highlight" data-word="allowance">allowance</span> — 50,000 rupiah. He looked at all the cars on the shelf.\n\nThere was a red Ferrari, a green Jeep, and a golden Lamborghini. Each one cost 25,000 rupiah.\n\n"I can buy two cars!" Tsabit <span class="vocab-highlight" data-word="calculate">calculated</span>. He picked the Ferrari and the Lamborghini.`,
        `At home, he added them to his collection. Now he had 26 cars! He <span class="vocab-highlight" data-word="organize">organized</span> them by color — red ones together, blue ones together, and so on.\n\n"Someday I'll have 100 cars," he told his mom.\n\n"If you save your allowance every week, you can do it," she replied with a smile.\n\nTsabit started planning. Math really does come in handy!`
      ],
      questions: [
        { q: 'How many cars did Tsabit start with?', a: '24', choices: ['20', '22', '24', '26'] },
        { q: "What was his favorite car's nickname?", a: 'Ice Racer', choices: ['Blue Flash', 'Ice Racer', 'Silver Speed', 'Cool Car'] },
        { q: 'How much money did he have?', a: '50,000 rupiah', choices: ['25,000 rupiah', '50,000 rupiah', '75,000 rupiah', '100,000 rupiah'] },
        { q: 'How many cars could he buy?', a: '2', choices: ['1', '2', '3', '4'] },
      ]
    },
    {
      id: 'lego-city-builder',
      title: 'The Lego City Builder',
      emoji: '🏙️',
      pages: [
        `Tsabit had a big dream — he wanted to <span class="vocab-highlight" data-word="build">build</span> an entire Lego city on his bedroom floor!\n\nHe started with a plan. "Every city needs roads," he said. He laid out long gray baseplates in a grid pattern. Then he built a small house with a red roof and a blue door.\n\n"That's my house!" he said proudly. Next to it, he built a tiny garden with green pieces for trees.`,
        `The next day, Tsabit built a school. It had a playground with a slide and swings made from tiny Lego chains. Then he added a <span class="vocab-highlight" data-word="vehicle">vehicle</span> — a yellow school bus that could fit four <span class="vocab-highlight" data-word="minifigure">minifigures</span>.\n\n"Every city needs a fire station too," he thought. The fire station had a big red door that could open, and a fire truck with a <span class="vocab-highlight" data-word="ladder">ladder</span> on top.\n\nHis sister Zahra wanted to help. "Can I build the hospital?" she asked. "Of course!" said Tsabit.`,
        `By the weekend, their Lego city had 12 buildings! There was a supermarket, a police station, a library, and even an ice cream shop.\n\nTsabit's favorite part was the park in the middle. It had a fountain, benches, and minifigures walking their dogs.\n\n"This is the best city ever," said Zahra.\n\nTsabit agreed. "And we built it together, <span class="vocab-highlight" data-word="brick">brick</span> by brick!"\n\nHe learned that big dreams come true when you work on them a little bit every day.`
      ],
      questions: [
        { q: 'What did Tsabit want to build?', a: 'A Lego city', choices: ['A Lego castle', 'A Lego city', 'A Lego spaceship', 'A Lego car'] },
        { q: 'What did he build first?', a: 'Roads and a house', choices: ['A school', 'A fire station', 'Roads and a house', 'A park'] },
        { q: 'Who helped Tsabit build the city?', a: 'His sister Zahra', choices: ['His friend Rezel', 'His sister Zahra', 'His mom', 'His teacher'] },
        { q: 'How many buildings did the city have?', a: '12', choices: ['8', '10', '12', '15'] },
      ]
    },
    {
      id: 'hotwheels-championship',
      title: 'Hot Wheels Championship',
      emoji: '🏆',
      pages: [
        `The school was buzzing with <span class="vocab-highlight" data-word="excitement">excitement</span>. Today was the first ever Hot Wheels <span class="vocab-highlight" data-word="championship">Championship</span>! Every student could bring their fastest car to race on the big track in the gym.\n\nTsabit brought Ice Racer, his blue Porsche. Rezel brought his red Mustang called "Fire Bolt." There were 16 racers in total.\n\n"Welcome to the championship!" announced Mr. Ahmad, the PE teacher. "The rules are simple: fastest car wins each round. It's a knockout <span class="vocab-highlight" data-word="tournament">tournament</span>!"`,
        `Round 1: Ice Racer versus a green truck. Tsabit placed his car at the top of the ramp. 3, 2, 1... GO! Ice Racer zoomed down and won easily!\n\nRezel won his first round too. In Round 2, Tsabit raced against a silver BMW. It was close, but Ice Racer was faster by just a tiny bit!\n\nNow it was the <span class="vocab-highlight" data-word="semifinal">semifinal</span>. Tsabit had to race against his classmate Amir and his gold Lamborghini. The crowd was cheering loudly.\n\nThe cars launched. They were neck and neck! But at the last second, Ice Racer pulled ahead. Tsabit was in the final!`,
        `The final race was Tsabit versus Rezel. Best friends racing against each other!\n\n"May the best car win," said Rezel, shaking Tsabit's hand.\n\nThe whole gym went quiet. 3, 2, 1... GO!\n\nBoth cars flew down the track. Fire Bolt was <span class="vocab-highlight" data-word="incredibly">incredibly</span> fast. But Ice Racer had a secret — Tsabit had polished its wheels that morning to reduce <span class="vocab-highlight" data-word="friction">friction</span>.\n\nIce Racer crossed the finish line first! Tsabit jumped up and down.\n\n"Congratulations!" said Rezel, giving him a high five. "But next time, I'm going to win!"\n\nTsabit held up his trophy. It was the best day of school ever!`
      ],
      questions: [
        { q: 'Where was the championship held?', a: 'In the school gym', choices: ['In the backyard', 'In the school gym', 'At the park', 'At home'] },
        { q: 'How many racers were there?', a: '16', choices: ['8', '12', '16', '20'] },
        { q: "What was Tsabit's secret for winning?", a: 'He polished the wheels', choices: ['A faster car', 'He polished the wheels', 'He cheated', 'A bigger ramp'] },
        { q: 'Who did Tsabit race in the final?', a: 'Rezel', choices: ['Amir', 'Rezel', 'Mr. Ahmad', 'Zahra'] },
      ]
    }
  ],

  vocabulary: [
    { word: 'build', meaning: 'To make something by putting parts together', example: 'I like to build Lego sets.' },
    { word: 'brick', meaning: 'A small block used for building', example: 'Each Lego brick clicks into place.' },
    { word: 'collection', meaning: 'A group of things you gather', example: 'My Hot Wheels collection has 24 cars.' },
    { word: 'instructions', meaning: 'Steps that tell you how to do something', example: 'Follow the instructions to build the set.' },
    { word: 'patience', meaning: 'Being able to wait calmly', example: 'Building a big set takes patience.' },
    { word: 'calculate', meaning: 'To work out a number using math', example: 'I can calculate how many bricks I need.' },
    { word: 'race', meaning: 'A competition to see who is fastest', example: 'The monster trucks had a big race.' },
    { word: 'allowance', meaning: 'Money given to you regularly', example: 'Tsabit saved his allowance to buy cars.' },
    { word: 'organize', meaning: 'To put things in a neat order', example: 'He organized his cars by color.' },
    { word: 'wobble', meaning: 'To move unsteadily from side to side', example: 'The tower started to wobble.' },
    { word: 'gasped', meaning: 'To breathe in quickly with surprise', example: 'Tsabit gasped when he saw the present.' },
    { word: 'satisfying', meaning: 'Giving a feeling of pleasure', example: 'The click of each brick was satisfying.' },
    { word: 'astronaut', meaning: 'A person who travels to space', example: 'The tiny astronaut floated outside.' },
    { word: 'solar panel', meaning: 'A device that gets energy from the sun', example: 'The space station had solar panels.' },
    { word: 'vehicle', meaning: 'Something used to carry people or things', example: 'A monster truck is a big vehicle.' },
    { word: 'championship', meaning: 'A big competition to find the best', example: 'The Hot Wheels Championship was exciting.' },
    { word: 'tournament', meaning: 'A series of games to find a winner', example: 'It was a knockout tournament.' },
    { word: 'friction', meaning: 'The force that slows things down when they rub together', example: 'Polished wheels have less friction.' },
    { word: 'semifinal', meaning: 'The round before the final match', example: 'Tsabit won the semifinal race.' },
    { word: 'minifigure', meaning: 'A small Lego person', example: 'The minifigure stood on the baseplate.' },
    { word: 'excitement', meaning: 'A feeling of being very happy and eager', example: 'The school was buzzing with excitement.' },
    { word: 'ladder', meaning: 'A tool with steps for climbing up high', example: 'The fire truck had a ladder on top.' },
    { word: 'incredibly', meaning: 'In a way that is hard to believe; very', example: 'Fire Bolt was incredibly fast.' },
    { word: 'perfectly', meaning: 'In a way that could not be better', example: 'Big Thunder landed perfectly.' },
  ],

  // Vocabulary lookup map
  _vocabMap: null,
  getVocabMap() {
    if (!this._vocabMap) {
      this._vocabMap = {};
      this.vocabulary.forEach(v => {
        this._vocabMap[v.word.toLowerCase()] = v;
      });
    }
    return this._vocabMap;
  },

  // --- GAMES: Word Scramble words ---
  scrambleWords: [
    { word: 'BRICK', hint: 'A small block for building' },
    { word: 'RACE', hint: 'A competition to be fastest' },
    { word: 'BUILD', hint: 'To make something from parts' },
    { word: 'TRUCK', hint: 'A big vehicle with wheels' },
    { word: 'SPEED', hint: 'How fast something moves' },
    { word: 'WHEEL', hint: 'A round part that rolls' },
    { word: 'TOWER', hint: 'A tall building' },
    { word: 'CITY', hint: 'A big place where people live' },
    { word: 'FIRE', hint: 'Hot and bright' },
    { word: 'PARK', hint: 'A green place to play' },
    { word: 'SHELF', hint: 'A flat surface to put things on' },
    { word: 'TRACK', hint: 'A path for racing' },
  ],

  // --- GAMES: Memory Match pairs ---
  memoryPairs: [
    { word: 'Build', match: 'Put parts together' },
    { word: 'Brick', match: 'Block for building' },
    { word: 'Race', match: 'Speed competition' },
    { word: 'Patience', match: 'Wait calmly' },
    { word: 'Calculate', match: 'Work out numbers' },
    { word: 'Collection', match: 'Group of things' },
    { word: 'Wobble', match: 'Move unsteadily' },
    { word: 'Vehicle', match: 'Carries people' },
    { word: 'Organize', match: 'Put in order' },
    { word: 'Astronaut', match: 'Space traveler' },
  ],

  // Quiz questions (mixed math + vocab)
  quizQuestions: [
    { type: 'math', q: 'What is 15 + 27?', a: 42, choices: [40, 41, 42, 43] },
    { type: 'math', q: 'What is 50 - 18?', a: 32, choices: [30, 31, 32, 33] },
    { type: 'math', q: 'What is 4 × 5?', a: 20, choices: [15, 18, 20, 25] },
    { type: 'math', q: 'What is 3 × 8?', a: 24, choices: [21, 24, 27, 30] },
    { type: 'math', q: 'What is 63 + 29?', a: 92, choices: [90, 91, 92, 93] },
    { type: 'math', q: 'What is 100 - 37?', a: 63, choices: [61, 62, 63, 64] },
    { type: 'math', q: 'What is 5 × 7?', a: 35, choices: [30, 35, 40, 45] },
    { type: 'math', q: 'What is 88 - 49?', a: 39, choices: [37, 38, 39, 41] },
    { type: 'math', q: 'What is 2 × 9?', a: 18, choices: [16, 17, 18, 19] },
    { type: 'math', q: 'What is 34 + 48?', a: 82, choices: [80, 81, 82, 84] },
    { type: 'math', q: 'What is 76 - 28?', a: 48, choices: [46, 47, 48, 50] },
    { type: 'math', q: 'What is 5 × 5?', a: 25, choices: [20, 25, 30, 15] },
    { type: 'math', q: 'What is 3 × 4?', a: 12, choices: [10, 11, 12, 14] },
    { type: 'math', q: 'What is 45 + 37?', a: 82, choices: [80, 81, 82, 83] },
    { type: 'math', q: 'What is 91 - 56?', a: 35, choices: [33, 34, 35, 37] },
    { type: 'math', q: 'What is 2 × 7?', a: 14, choices: [12, 13, 14, 16] },
    { type: 'math', q: 'Tsabit has 14 bricks and finds 9 more. How many?', a: 23, choices: [21, 22, 23, 25] },
    { type: 'math', q: '5 monster trucks with 4 wheels each. How many wheels?', a: 20, choices: [16, 18, 20, 24] },
    { type: 'vocab', q: 'What does "build" mean?', a: 'To make something by putting parts together', choices: ['To break apart', 'To make something by putting parts together', 'To paint', 'To clean'] },
    { type: 'vocab', q: 'What does "patience" mean?', a: 'Being able to wait calmly', choices: ['Running fast', 'Being able to wait calmly', 'Being angry', 'Being loud'] },
    { type: 'vocab', q: 'What does "calculate" mean?', a: 'To work out a number using math', choices: ['To draw a picture', 'To sing a song', 'To work out a number using math', 'To read a book'] },
    { type: 'vocab', q: 'What does "collection" mean?', a: 'A group of things you gather', choices: ['A single item', 'A group of things you gather', 'A type of food', 'A game'] },
    { type: 'vocab', q: 'What is an "astronaut"?', a: 'A person who travels to space', choices: ['A type of car', 'A person who travels to space', 'A kind of brick', 'A teacher'] },
    { type: 'vocab', q: 'What does "wobble" mean?', a: 'To move unsteadily', choices: ['To stand still', 'To move unsteadily', 'To jump high', 'To run fast'] },
    { type: 'vocab', q: 'What does "vehicle" mean?', a: 'Something used to carry people', choices: ['A type of food', 'Something used to carry people', 'A building', 'A color'] },
    { type: 'vocab', q: 'What does "gasped" mean?', a: 'Breathed in quickly with surprise', choices: ['Laughed loudly', 'Breathed in quickly with surprise', 'Fell asleep', 'Walked slowly'] },
    { type: 'vocab', q: 'What does "organize" mean?', a: 'To put things in a neat order', choices: ['To make a mess', 'To put things in a neat order', 'To throw away', 'To buy new things'] },
    { type: 'vocab', q: 'What does "satisfying" mean?', a: 'Giving a feeling of pleasure', choices: ['Making you sad', 'Giving a feeling of pleasure', 'Very boring', 'Extremely loud'] },
    { type: 'vocab', q: 'What is an "allowance"?', a: 'Money given to you regularly', choices: ['A type of toy', 'Money given to you regularly', 'A homework assignment', 'A bedtime rule'] },
    { type: 'vocab', q: 'What does "instructions" mean?', a: 'Steps that tell you how to do something', choices: ['Steps that tell you how to do something', 'A type of game', 'A kind of brick', 'A color name'] },
  ],
};
