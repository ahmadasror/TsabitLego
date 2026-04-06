/* Data: question bank, stories, vocabulary */

const DATA = {
  // Lego minifigure SVG avatars (8 variations)
  avatarSvgs: [
    // 0: Boy short hair (brown)
    `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="24" width="20" height="16" rx="2" fill="#e3000b"/><rect x="18" y="27" width="4" height="3" rx="1" fill="#ffd700"/><rect x="26" y="27" width="4" height="3" rx="1" fill="#ffd700"/><circle cx="24" cy="16" r="10" fill="#f5cd2f"/><ellipse cx="20" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><ellipse cx="28" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><path d="M21 20 Q24 23 27 20" stroke="#1a1a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M14 12 Q14 6 24 6 Q34 6 34 12 L34 10 Q34 4 24 4 Q14 4 14 10Z" fill="#6b4c2a"/></svg>`,
    // 1: Girl ponytail (dark)
    `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="24" width="20" height="16" rx="2" fill="#006cb7"/><rect x="20" y="28" width="8" height="2" rx="1" fill="#fff"/><circle cx="24" cy="16" r="10" fill="#f5cd2f"/><ellipse cx="20" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><ellipse cx="28" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><path d="M21 20 Q24 23 27 20" stroke="#1a1a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M14 12 Q14 5 24 5 Q34 5 34 12 L34 10 Q34 3 24 3 Q14 3 14 10Z" fill="#2d1810"/><ellipse cx="35" cy="14" rx="3" ry="8" fill="#2d1810"/></svg>`,
    // 2: Boy cap (red)
    `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="24" width="20" height="16" rx="2" fill="#00852b"/><rect x="18" y="28" width="12" height="2" rx="1" fill="#ffd700"/><circle cx="24" cy="16" r="10" fill="#f5cd2f"/><ellipse cx="20" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><ellipse cx="28" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><path d="M20 20 Q24 24 28 20" stroke="#1a1a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M12 11 L36 11 L36 8 Q36 3 24 3 Q12 3 12 8Z" fill="#e3000b"/><rect x="12" y="10" width="26" height="3" rx="1" fill="#b30009"/></svg>`,
    // 3: Girl pigtails (orange)
    `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="24" width="20" height="16" rx="2" fill="#ff6b35"/><rect x="19" y="28" width="10" height="2" rx="1" fill="#fff"/><circle cx="24" cy="16" r="10" fill="#f5cd2f"/><ellipse cx="20" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><ellipse cx="28" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><path d="M21 20 Q24 23 27 20" stroke="#1a1a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M14 12 Q14 5 24 5 Q34 5 34 12 L34 10 Q34 3 24 3 Q14 3 14 10Z" fill="#d4690e"/><circle cx="11" cy="12" r="4" fill="#d4690e"/><circle cx="37" cy="12" r="4" fill="#d4690e"/></svg>`,
    // 4: Boy curly (black)
    `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="24" width="20" height="16" rx="2" fill="#9b59b6"/><rect x="20" y="28" width="8" height="2" rx="1" fill="#ffd700"/><circle cx="24" cy="16" r="10" fill="#f5cd2f"/><ellipse cx="20" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><ellipse cx="28" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><path d="M21 20 Q24 23 27 20" stroke="#1a1a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M12 12 Q12 2 24 2 Q36 2 36 12" fill="#1a1a2e"/><circle cx="13" cy="9" r="3" fill="#1a1a2e"/><circle cx="19" cy="5" r="3" fill="#1a1a2e"/><circle cx="29" cy="5" r="3" fill="#1a1a2e"/><circle cx="35" cy="9" r="3" fill="#1a1a2e"/></svg>`,
    // 5: Girl bob (blonde)
    `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="24" width="20" height="16" rx="2" fill="#006cb7"/><rect x="18" y="27" width="4" height="3" rx="1" fill="#fff"/><rect x="26" y="27" width="4" height="3" rx="1" fill="#fff"/><circle cx="24" cy="16" r="10" fill="#f5cd2f"/><ellipse cx="20" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><ellipse cx="28" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><path d="M21 20 Q24 23 27 20" stroke="#1a1a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M13 14 Q13 4 24 4 Q35 4 35 14 L35 18 Q36 14 36 10 Q36 2 24 2 Q12 2 12 10 Q12 14 13 18Z" fill="#f0c040"/></svg>`,
    // 6: Boy mohawk (green)
    `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="24" width="20" height="16" rx="2" fill="#e3000b"/><rect x="20" y="28" width="8" height="2" rx="1" fill="#fff"/><circle cx="24" cy="16" r="10" fill="#f5cd2f"/><ellipse cx="20" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><ellipse cx="28" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><path d="M20 20 Q24 24 28 20" stroke="#1a1a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/><rect x="21" y="1" width="6" height="8" rx="2" fill="#00852b"/><path d="M14 11 Q14 6 24 6 Q34 6 34 11" fill="#333"/></svg>`,
    // 7: Girl long hair (red)
    `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="24" width="20" height="16" rx="2" fill="#ffd700"/><rect x="20" y="28" width="8" height="2" rx="1" fill="#e3000b"/><circle cx="24" cy="16" r="10" fill="#f5cd2f"/><ellipse cx="20" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><ellipse cx="28" cy="15" rx="1.5" ry="2" fill="#1a1a2e"/><path d="M21 20 Q24 23 27 20" stroke="#1a1a2e" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M13 14 Q13 4 24 4 Q35 4 35 14 L35 30 Q36 14 36 10 Q36 2 24 2 Q12 2 12 10 Q12 14 13 30Z" fill="#c0392b"/></svg>`,
  ],
  avatars: ['🟥','🟦','🟩','🟨','🟧','🟪','🔴','🟣'], // fallback emojis (8)
  avatarColors: ['#e3000b','#006cb7','#00852b','#ffd700','#ff6b35','#9b59b6','#e3000b','#c0392b'],

  buildProjects: [
    { id: 'truck', name: 'Lego Monster Truck', emoji: '🛻', target: 50, grade5Target: 80, category: 'math' },
    { id: 'racecar', name: 'Lego Race Car', emoji: '🏎️', target: 50, grade5Target: 80, category: 'reading' },
    { id: 'spaceship', name: 'Lego Spaceship', emoji: '🚀', target: 30, grade5Target: 50, category: 'quiz' },
    { id: 'castle', name: 'Lego Castle', emoji: '🏰', target: 50, grade5Target: 80, category: 'games' },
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

  // --- GRADE 5 MATH WORD PROBLEMS ---
  grade5MathWordProblems: {
    easy: [
      { q: 'Amira has 8 bags of Lego bricks with 12 bricks in each bag. How many bricks does she have?', a: 96, choices: [84, 96, 108, 72] },
      { q: 'A Lego set costs 144 coins. If Amira splits the cost equally with 12 friends, how much does each person pay?', a: 12, choices: [10, 11, 12, 14] },
      { q: 'Amira ate 1/4 of a pizza. What fraction is left?', a: '3/4', choices: ['1/2', '3/4', '2/4', '1/4'] },
      { q: 'There are 72 Lego minifigures to be packed into boxes of 9. How many boxes are needed?', a: 8, choices: [6, 7, 8, 9] },
      { q: 'A Lego tower is 11 bricks tall. Each brick is 3 cm high. How tall is the tower in cm?', a: 33, choices: [30, 33, 36, 44] },
      { q: 'Amira builds 7 rows of 11 Lego bricks. How many bricks total?', a: 77, choices: [70, 77, 84, 66] },
      { q: 'What is 1/2 of 64 Lego bricks?', a: 32, choices: [28, 30, 32, 34] },
      { q: 'A race track has 108 segments. Each lap covers 12 segments. How many laps is that?', a: 9, choices: [8, 9, 10, 12] },
      { q: 'Amira collects 3/4 of the 80 bricks on the table. How many did she collect?', a: 60, choices: [40, 50, 60, 70] },
      { q: 'There are 6 shelves with 12 Hot Wheels on each. How many cars total?', a: 72, choices: [66, 72, 78, 84] },
    ],
    medium: [
      { q: 'Amira has 250 bricks. She uses 0.5 of them for a castle. How many did she use?', a: 125, choices: [100, 125, 150, 175] },
      { q: 'A rectangular Lego baseplate is 12 cm long and 8 cm wide. What is its area?', a: 96, choices: [80, 88, 96, 100] },
      { q: '25% of the 120 students at school play with Lego. How many students is that?', a: 30, choices: [25, 28, 30, 35] },
      { q: 'Amira runs 3.5 km on Monday and 4.25 km on Tuesday. How far did she run in total?', a: 7.75, choices: [7.25, 7.5, 7.75, 8.0] },
      { q: 'A Lego room is 9 m long and has a perimeter of 26 m. What is its width?', a: 4, choices: [3, 4, 5, 8] },
      { q: 'Amira scores 85, 92, and 78 on three tests. What is her average score?', a: 85, choices: [82, 83, 85, 87] },
      { q: 'A toy costs $12.50. Amira pays with a $20 bill. How much change does she get?', a: 7.5, choices: [6.5, 7.0, 7.5, 8.0] },
      { q: '50% of the Lego bricks are red. If there are 180 bricks, how many are red?', a: 90, choices: [80, 85, 90, 100] },
      { q: 'A Lego garden is a square with sides of 7 m. What is its perimeter?', a: 28, choices: [21, 28, 35, 49] },
      { q: 'Amira reads 0.25 of a 200-page book each day. How many pages per day?', a: 50, choices: [25, 40, 50, 75] },
    ],
    hard: [
      { q: 'Amira has 3/4 kg of Lego bricks and finds 2/4 kg more. How many kg total? (Simplify)', a: '5/4', choices: ['5/4', '5/8', '1', '6/4'] },
      { q: 'The ratio of red to blue bricks is 3:5. If there are 40 bricks total, how many are blue?', a: 25, choices: [15, 20, 25, 30] },
      { q: 'What is 3 + 4 × 2 - 1?', a: 10, choices: [8, 10, 13, 14] },
      { q: 'A triangular Lego flag has a base of 10 cm and a height of 8 cm. What is its area?', a: 40, choices: [36, 40, 44, 80] },
      { q: 'Amira mixes paint: 2/3 litre blue and 1/6 litre white. How much paint total?', a: '5/6', choices: ['3/9', '5/6', '1/2', '3/6'] },
      { q: 'In a class of 30, the ratio of boys to girls is 2:3. How many girls are there?', a: 18, choices: [12, 15, 18, 20] },
      { q: 'What is (8 + 4) ÷ 3 × 5?', a: 20, choices: [15, 18, 20, 25] },
      { q: 'A rectangular Lego pool is 15 m long, 10 m wide, and 2 m deep. What is its volume?', a: 300, choices: [250, 270, 300, 350] },
      { q: 'Amira has $50. She spends 30% on a Lego set and 20% on snacks. How much is left?', a: 25, choices: [20, 25, 30, 35] },
      { q: 'If 5/8 of a Lego set is built and there are 240 pieces total, how many are left to build?', a: 90, choices: [80, 90, 100, 150] },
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
        { q: "What was Rezel's truck called?", a: 'Red Lightning', choices: ['Big Thunder', 'Red Lightning', 'Blue Storm', 'Fast Fire'] },
        { q: 'Where did they make the track?', a: 'In the backyard', choices: ['In the garage', 'In the backyard', 'At the park', 'In the gym'] },
        { q: 'What does "wobble" mean?', a: 'To move unsteadily from side to side', choices: ['To go very fast', 'To move unsteadily from side to side', 'To stop suddenly', 'To fly through the air'] },
        { q: 'What was the weather like on race day?', a: 'Sunny', choices: ['Rainy', 'Cloudy', 'Sunny', 'Snowy'] },
        { q: 'Who was the crowd watching the race?', a: 'Stuffed animals', choices: ['Other kids', 'Stuffed animals', 'Parents', 'Teachers'] },
        { q: 'Why was Rezel looking sad?', a: 'Because he lost the race', choices: ['Because he was tired', 'Because he lost the race', 'Because his truck broke', 'Because it was raining'] },
        { q: 'What happened to Red Lightning on the last jump?', a: 'It wobbled', choices: ['It crashed', 'It wobbled', 'It flew off the track', 'It stopped moving'] },
        { q: 'What lesson did Tsabit learn?', a: 'Playing together is better than winning', choices: ['Winning is everything', 'Playing together is better than winning', 'Racing is dangerous', 'Always race alone'] },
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
        { q: 'What does "gasped" mean?', a: 'To breathe in quickly with surprise', choices: ['To laugh loudly', 'To breathe in quickly with surprise', 'To cry softly', 'To shout angrily'] },
        { q: 'What was the first step in the instructions?', a: 'Build the base', choices: ['Build the roof', 'Build the base', 'Add the astronauts', 'Paint the walls'] },
        { q: 'What color were the base plates?', a: 'Gray', choices: ['Red', 'Blue', 'Gray', 'Green'] },
        { q: 'What did the first floor have?', a: 'A control room and a kitchen', choices: ['A bedroom and bathroom', 'A control room and a kitchen', 'A garage and garden', 'A pool and slide'] },
        { q: 'When was the space station finished?', a: 'At dinner time', choices: ['At breakfast', 'At lunch', 'At dinner time', 'At bedtime'] },
        { q: 'What was floating outside the space station?', a: 'A tiny astronaut', choices: ['A star', 'A tiny astronaut', 'A rocket', 'A satellite'] },
        { q: 'Where did Tsabit put the finished space station?', a: 'On his shelf', choices: ['Under his bed', 'On his shelf', 'In the closet', 'On the floor'] },
        { q: 'What does "satisfying" mean?', a: 'Giving a feeling of pleasure', choices: ['Making you bored', 'Giving a feeling of pleasure', 'Very difficult', 'Extremely loud'] },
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
        { q: 'What color was his favorite car?', a: 'Blue', choices: ['Red', 'Blue', 'Green', 'Gold'] },
        { q: 'What brand was his favorite car?', a: 'Porsche', choices: ['Ferrari', 'Porsche', 'Lamborghini', 'Jeep'] },
        { q: 'How much did each car cost at the store?', a: '25,000 rupiah', choices: ['10,000 rupiah', '25,000 rupiah', '50,000 rupiah', '15,000 rupiah'] },
        { q: 'Which two cars did Tsabit buy?', a: 'Ferrari and Lamborghini', choices: ['Porsche and Jeep', 'Ferrari and Lamborghini', 'Jeep and Ferrari', 'Lamborghini and Jeep'] },
        { q: 'How many cars did Tsabit have after buying new ones?', a: '26', choices: ['24', '25', '26', '28'] },
        { q: 'How did Tsabit organize his cars?', a: 'By color', choices: ['By size', 'By color', 'By speed', 'By name'] },
        { q: 'What does "collection" mean?', a: 'A group of things you gather', choices: ['A single toy', 'A group of things you gather', 'A type of car', 'A shelf'] },
        { q: 'How many cars does Tsabit want to have someday?', a: '100', choices: ['50', '75', '100', '200'] },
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
        { q: 'What color was the roof of the first house?', a: 'Red', choices: ['Blue', 'Red', 'Green', 'Yellow'] },
        { q: 'What color was the door of the first house?', a: 'Blue', choices: ['Red', 'Blue', 'Green', 'White'] },
        { q: 'What did Zahra want to build?', a: 'The hospital', choices: ['The school', 'The hospital', 'The fire station', 'The park'] },
        { q: 'What was in the fire station?', a: 'A fire truck with a ladder', choices: ['A police car', 'A fire truck with a ladder', 'An ambulance', 'A helicopter'] },
        { q: 'What color was the school bus?', a: 'Yellow', choices: ['Red', 'Blue', 'Yellow', 'Green'] },
        { q: 'How many minifigures could fit in the school bus?', a: 'Four', choices: ['Two', 'Three', 'Four', 'Five'] },
        { q: "What was Tsabit's favorite part of the city?", a: 'The park in the middle', choices: ['The fire station', 'The school', 'The park in the middle', 'The supermarket'] },
        { q: 'What lesson did Tsabit learn?', a: 'Big dreams come true by working a little every day', choices: ['You should build everything alone', 'Big dreams come true by working a little every day', 'Cities are too hard to build', 'Only adults can build cities'] },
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
        { q: 'Who announced the championship rules?', a: 'Mr. Ahmad', choices: ['Mr. Reza', 'Mr. Ahmad', 'Ms. Chen', 'Rezel'] },
        { q: 'What type of tournament was it?', a: 'A knockout tournament', choices: ['A round-robin', 'A knockout tournament', 'A team event', 'A time trial'] },
        { q: 'What car did Tsabit race against in Round 1?', a: 'A green truck', choices: ['A red Mustang', 'A silver BMW', 'A green truck', 'A gold Lamborghini'] },
        { q: "What was Rezel's car called?", a: 'Fire Bolt', choices: ['Red Lightning', 'Fire Bolt', 'Speed Demon', 'Hot Shot'] },
        { q: 'Who did Tsabit race in the semifinal?', a: 'Amir', choices: ['Rezel', 'Amir', 'Mr. Ahmad', 'Zahra'] },
        { q: 'What does "friction" mean?', a: 'The force that slows things down when they rub', choices: ['The speed of a car', 'The force that slows things down when they rub', 'The weight of a truck', 'The color of the wheels'] },
        { q: 'What did Rezel say after losing the final?', a: 'Next time, I\'m going to win', choices: ['I give up', 'Next time, I\'m going to win', 'That was unfair', 'I don\'t care'] },
        { q: 'What did Tsabit do the morning of the race to help his car?', a: 'Polished the wheels to reduce friction', choices: ['Painted the car blue', 'Polished the wheels to reduce friction', 'Added extra weight', 'Changed the tires'] },
      ]
    }
  ],

  // --- GRADE 5 STORIES ---
  grade5Stories: [
    {
      id: 'science-fair',
      title: 'The Science Fair Invention',
      emoji: '🔬',
      pages: [
        `Amira had been working on her science fair project for three weeks. She wanted to build a small <span class="vocab-highlight" data-word="turbine">wind turbine</span> using Lego Technic parts and a tiny motor. Her <span class="vocab-highlight" data-word="hypothesis">hypothesis</span> was simple: the angle of the blades would affect how much electricity the turbine could generate.\n\nShe set up three different blade angles — 15°, 30°, and 45° — and recorded the <span class="vocab-highlight" data-word="voltage">voltage</span> output using a multimeter her dad had lent her. The 30° angle consistently produced the highest readings.`,
        `On the day of the science fair, Amira set up her display board with graphs showing her results. She had carefully plotted each data point and drawn a <span class="vocab-highlight" data-word="conclusion">conclusion</span> line. Several judges stopped at her table, impressed by her <span class="vocab-highlight" data-word="methodology">methodology</span>.\n\n"What made you choose this topic?" asked one judge. "I was curious about <span class="vocab-highlight" data-word="renewable">renewable</span> energy," Amira explained. "Wind power is one of the cleanest sources we have, and I wanted to understand how blade design makes it more efficient."`,
        `When the results were announced, Amira won second place. She was a little disappointed at first — she had hoped for first — but then she realized something important. The student who won first place had built on a concept similar to hers but had tested even more variables.\n\n"That's actually inspiring," Amira thought. "Science is about building on each other's ideas." She decided her next project would <span class="vocab-highlight" data-word="investigate">investigate</span> how blade material affects performance. One experiment often leads to the next — that's the beauty of the <span class="vocab-highlight" data-word="scientific method">scientific method</span>.`
      ],
      questions: [
        { q: 'What was Amira building for the science fair?', a: 'A wind turbine', choices: ['A solar panel', 'A wind turbine', 'A robot', 'A volcano'] },
        { q: 'Which blade angle produced the best results?', a: '30 degrees', choices: ['15 degrees', '30 degrees', '45 degrees', '60 degrees'] },
        { q: 'Why was Amira initially disappointed?', a: 'She won second place, not first', choices: ['Her project broke', 'She won second place, not first', 'No one visited her table', 'She forgot her display board'] },
        { q: 'What lesson did Amira learn from the experience?', a: 'Science builds on others\' ideas', choices: ['Winning is everything', 'Science builds on others\' ideas', 'Lego is not for science', 'She should give up'] },
        { q: 'How long had Amira been working on her project?', a: 'Three weeks', choices: ['One week', 'Two weeks', 'Three weeks', 'One month'] },
        { q: 'What did Amira use to measure voltage?', a: 'A multimeter', choices: ['A thermometer', 'A multimeter', 'A ruler', 'A stopwatch'] },
        { q: 'What does "hypothesis" mean?', a: 'A prediction you can test with an experiment', choices: ['A proven fact', 'A prediction you can test with an experiment', 'A type of graph', 'A final answer'] },
        { q: 'How many blade angles did Amira test?', a: 'Three', choices: ['Two', 'Three', 'Four', 'Five'] },
        { q: 'What type of energy was Amira studying?', a: 'Wind power', choices: ['Solar power', 'Wind power', 'Water power', 'Nuclear power'] },
        { q: 'What did Amira\'s display board include?', a: 'Graphs showing her results', choices: ['Photos of Lego sets', 'Graphs showing her results', 'A story about wind', 'Drawings of turbines'] },
        { q: 'What would Amira investigate in her next project?', a: 'How blade material affects performance', choices: ['How color affects speed', 'How blade material affects performance', 'How to build a bigger turbine', 'How to win first place'] },
        { q: 'What does "renewable" mean?', a: 'Energy from sources that won\'t run out', choices: ['Very expensive energy', 'Energy from sources that won\'t run out', 'Energy that is recycled', 'Energy from batteries'] },
      ]
    },
    {
      id: 'cultural-exchange',
      title: 'Bricks Around the World',
      emoji: '🌍',
      pages: [
        `Amira's class was participating in a global <span class="vocab-highlight" data-word="collaboration">collaboration</span> project. Each student was paired with a pen pal from a different country, and together they would build a Lego model representing their partner's <span class="vocab-highlight" data-word="culture">culture</span>.\n\nAmira was paired with Yuki from Japan. Through video calls, Yuki told Amira about Japanese <span class="vocab-highlight" data-word="architecture">architecture</span> — the curved roofs of temples, the torii gates at shrines, and the beautiful rock gardens where people practice <span class="vocab-highlight" data-word="mindfulness">mindfulness</span>.`,
        `Meanwhile, Amira shared stories about Indonesian culture with Yuki — the intricate batik patterns, the towering Borobudur <span class="vocab-highlight" data-word="monument">monument</span>, and the vibrant traditions of different islands. Yuki was fascinated by how diverse Indonesia was, with hundreds of languages and customs.\n\nAmira spent days carefully building a miniature Japanese garden with Lego bricks, complete with a red torii gate and a small pond made of blue transparent pieces. She even added tiny cherry blossom trees using pink flower elements.`,
        `When both models were finished, they presented them to their classes via video call. Yuki had built a stunning Lego Borobudur with multiple <span class="vocab-highlight" data-word="tier">tiers</span> and a golden stupa on top.\n\nTheir teacher, Ms. Chen, was impressed. "You've both shown real <span class="vocab-highlight" data-word="empathy">empathy</span> — the ability to understand and appreciate someone else's world," she said.\n\nAmira realized that building something from another culture requires more than bricks. It requires listening, researching, and genuinely caring about getting it right. That's what being a <span class="vocab-highlight" data-word="global citizen">global citizen</span> means.`
      ],
      questions: [
        { q: 'Which country was Amira\'s pen pal from?', a: 'Japan', choices: ['China', 'Japan', 'India', 'Brazil'] },
        { q: 'What did Amira build with Lego?', a: 'A Japanese garden with a torii gate', choices: ['A Japanese garden with a torii gate', 'The Eiffel Tower', 'A castle', 'A spaceship'] },
        { q: 'What does "empathy" mean in this story?', a: 'Understanding and appreciating someone else\'s world', choices: ['Building fast', 'Understanding and appreciating someone else\'s world', 'Winning a contest', 'Having fun'] },
        { q: 'What is the main message of the story?', a: 'Learning about others requires genuine care', choices: ['Lego is the best toy', 'Japan is better than Indonesia', 'Learning about others requires genuine care', 'Video calls are fun'] },
        { q: 'What was the name of Amira\'s pen pal?', a: 'Yuki', choices: ['Kai', 'Yuki', 'Sofia', 'Marco'] },
        { q: 'What did Yuki build with Lego?', a: 'A Lego Borobudur', choices: ['A Japanese garden', 'A Lego Borobudur', 'A wind turbine', 'A race track'] },
        { q: 'What color was the torii gate Amira built?', a: 'Red', choices: ['Blue', 'Green', 'Red', 'Gold'] },
        { q: 'What did Amira use for the cherry blossom trees?', a: 'Pink flower elements', choices: ['Green leaves', 'Pink flower elements', 'White bricks', 'Red blocks'] },
        { q: 'What does "collaboration" mean?', a: 'Working together with others toward a goal', choices: ['Working alone', 'Working together with others toward a goal', 'Competing against others', 'Building something small'] },
        { q: 'Who was the teacher in this story?', a: 'Ms. Chen', choices: ['Mr. Reza', 'Ms. Chen', 'Mr. Ahmad', 'Ms. Amira'] },
        { q: 'What Indonesian pattern did Amira tell Yuki about?', a: 'Batik', choices: ['Tie-dye', 'Batik', 'Plaid', 'Stripes'] },
        { q: 'What transparent pieces did Amira use for the pond?', a: 'Blue transparent pieces', choices: ['Clear pieces', 'Blue transparent pieces', 'Green transparent pieces', 'White pieces'] },
      ]
    },
    {
      id: 'lego-bridge',
      title: 'The Bridge Challenge',
      emoji: '🌉',
      pages: [
        `The annual STEM challenge was announced: build a Lego bridge that could support the most weight. Teams of four students had two hours and 500 bricks.\n\nAmira's team included Kai (the creative one), Sofia (who loved math), and Daniel (who always wanted to test things). They started by <span class="vocab-highlight" data-word="brainstorm">brainstorming</span> different bridge designs.\n\n"An arch bridge distributes weight evenly," Sofia pointed out, sketching a <span class="vocab-highlight" data-word="diagram">diagram</span>. "But a truss bridge uses triangles for strength," added Kai.`,
        `They decided to combine both ideas — an arch base with triangular supports. Amira organized the work: Kai would design the look, Sofia would calculate the <span class="vocab-highlight" data-word="dimensions">dimensions</span>, Daniel would test sections as they built, and Amira would keep the team on schedule.\n\nHalfway through, they hit a problem. The bridge was too heavy — they'd used too many bricks on decoration and not enough on <span class="vocab-highlight" data-word="structure">structure</span>. "We need to <span class="vocab-highlight" data-word="prioritize">prioritize</span>," Amira said. "Strength first, then beauty."`,
        `They stripped off unnecessary pieces and reinforced the core. With ten minutes left, Daniel placed a water bottle on the bridge. It held. Two bottles. Still holding. Three bottles — a small crack appeared, but the bridge survived.\n\nIn the competition, their bridge held 4.5 kg before collapsing — enough for second place. The winning team's bridge held 5.2 kg using a completely different approach: a <span class="vocab-highlight" data-word="suspension">suspension</span> design.\n\n"We learned that real <span class="vocab-highlight" data-word="engineering">engineering</span> is about trade-offs," Amira reflected. "You can't have everything. You have to decide what matters most and <span class="vocab-highlight" data-word="optimize">optimize</span> for that."`
      ],
      questions: [
        { q: 'What was the STEM challenge about?', a: 'Building a bridge that holds the most weight', choices: ['Racing cars', 'Building a bridge that holds the most weight', 'Coding a robot', 'Drawing blueprints'] },
        { q: 'What was the main problem the team faced?', a: 'The bridge was too heavy with decorations', choices: ['They ran out of bricks', 'The bridge was too heavy with decorations', 'A teammate was absent', 'The timer broke'] },
        { q: 'How much weight did their bridge hold?', a: '4.5 kg', choices: ['3.0 kg', '4.5 kg', '5.2 kg', '6.0 kg'] },
        { q: 'What did Amira learn about engineering?', a: 'It\'s about trade-offs and priorities', choices: ['Decoration is most important', 'It\'s about trade-offs and priorities', 'Always copy the winner', 'More bricks is always better'] },
        { q: 'How many students were on each team?', a: 'Four', choices: ['Two', 'Three', 'Four', 'Five'] },
        { q: 'How many bricks did each team get?', a: '500', choices: ['200', '300', '500', '1000'] },
        { q: 'How much time did teams have to build?', a: 'Two hours', choices: ['One hour', 'Two hours', 'Three hours', 'Thirty minutes'] },
        { q: 'What shape gives a truss bridge its strength?', a: 'Triangles', choices: ['Squares', 'Circles', 'Triangles', 'Rectangles'] },
        { q: 'What was Amira\'s role on the team?', a: 'Keeping the team on schedule', choices: ['Designing the look', 'Calculating dimensions', 'Testing sections', 'Keeping the team on schedule'] },
        { q: 'How much weight did the winning bridge hold?', a: '5.2 kg', choices: ['4.5 kg', '5.0 kg', '5.2 kg', '6.0 kg'] },
        { q: 'What type of bridge design did the winners use?', a: 'A suspension design', choices: ['An arch design', 'A truss design', 'A suspension design', 'A beam design'] },
        { q: 'What does "prioritize" mean?', a: 'To decide what is most important', choices: ['To build faster', 'To decide what is most important', 'To add more decorations', 'To start over'] },
      ]
    },
    {
      id: 'eco-city',
      title: 'Amira\'s Eco-City',
      emoji: '🌱',
      pages: [
        `For Earth Day, Amira's class was challenged to design a <span class="vocab-highlight" data-word="sustainable">sustainable</span> city using Lego bricks. Amira was excited — she'd been reading about <span class="vocab-highlight" data-word="environmental">environmental</span> issues and had lots of ideas.\n\nHer eco-city would have solar panels on every roof, a network of bike lanes instead of highways, vertical gardens on the sides of buildings, and a water recycling plant. She calculated that if a real city replaced 50% of car trips with cycling, it could reduce <span class="vocab-highlight" data-word="emissions">carbon emissions</span> by 30%.`,
        `Building the model took Amira an entire weekend. She used transparent yellow bricks for solar panels, green plates for gardens, and blue pieces for water <span class="vocab-highlight" data-word="infrastructure">infrastructure</span>. The tricky part was the wind farm outside the city — she used Lego Technic gears to make the turbine blades actually spin.\n\nHer friend Marco was building a more <span class="vocab-highlight" data-word="conventional">conventional</span> city. "Why don't you have a shopping mall?" he asked. "Because my city has a repair café instead," Amira explained. "People fix things instead of buying new ones. It reduces waste."`,
        `During the class <span class="vocab-highlight" data-word="presentation">presentation</span>, Amira explained how each feature of her city addressed a real environmental problem. The vertical gardens improved air quality. The water plant meant nothing was wasted. The solar panels and wind farm provided <span class="vocab-highlight" data-word="renewable">renewable</span> energy.\n\n"But wouldn't this be expensive to build in real life?" a classmate asked. "Initially, yes," Amira admitted. "But in the long run, it saves money because you're not paying for fuel or dealing with pollution cleanup. It's an <span class="vocab-highlight" data-word="investment">investment</span> in the future."\n\nHer teacher smiled. "Amira, you've shown that thinking about the environment doesn't mean giving things up — it means building things better."`
      ],
      questions: [
        { q: 'What was the class challenged to design?', a: 'A sustainable city', choices: ['A spaceship', 'A sustainable city', 'A race track', 'A shopping mall'] },
        { q: 'What did Amira use instead of a shopping mall?', a: 'A repair café', choices: ['A bigger mall', 'A repair café', 'A parking lot', 'Nothing'] },
        { q: 'According to Amira, what could reduce carbon emissions by 30%?', a: 'Replacing 50% of car trips with cycling', choices: ['Planting one tree', 'Replacing 50% of car trips with cycling', 'Building taller buildings', 'Using more electricity'] },
        { q: 'What is the main argument Amira makes about eco-cities?', a: 'They cost more upfront but save money long-term', choices: ['They are cheaper to build', 'They cost more upfront but save money long-term', 'They are impossible to make', 'They only work in cold countries'] },
        { q: 'What holiday was the project for?', a: 'Earth Day', choices: ['Christmas', 'Earth Day', 'New Year', 'Independence Day'] },
        { q: 'What did Amira use transparent yellow bricks for?', a: 'Solar panels', choices: ['Windows', 'Solar panels', 'Street lights', 'Traffic signs'] },
        { q: 'What does "sustainable" mean?', a: 'Able to continue without damaging the environment', choices: ['Very expensive', 'Able to continue without damaging the environment', 'Made of natural materials', 'Temporary and reusable'] },
        { q: 'What made the wind turbine blades actually spin?', a: 'Lego Technic gears', choices: ['A battery', 'Lego Technic gears', 'A rubber band', 'A small motor'] },
        { q: 'What did people do at the repair café?', a: 'Fix things instead of buying new ones', choices: ['Buy new products', 'Fix things instead of buying new ones', 'Drink coffee', 'Recycle plastic'] },
        { q: 'What did the vertical gardens improve?', a: 'Air quality', choices: ['Water supply', 'Air quality', 'Internet speed', 'Traffic flow'] },
        { q: 'Who was building a conventional city?', a: 'Marco', choices: ['Kai', 'Daniel', 'Marco', 'Sofia'] },
        { q: 'What does "investment" mean?', a: 'Spending now to gain benefits later', choices: ['Wasting money', 'Spending now to gain benefits later', 'Saving all your money', 'Borrowing from a friend'] },
      ]
    },
    {
      id: 'math-detective',
      title: 'The Math Detective',
      emoji: '🔍',
      pages: [
        `Amira loved puzzles, so when her math teacher, Mr. Reza, announced a "Math Detective" challenge, she was the first to sign up. The challenge was simple but tricky: solve a series of <span class="vocab-highlight" data-word="logic">logic</span> puzzles to find a hidden treasure (a golden Lego brick) somewhere in the school.\n\nThe first clue read: "I am a number. If you multiply me by 6 and subtract 4, you get 32. What am I?" Amira worked backwards: 32 + 4 = 36, then 36 ÷ 6 = 6. The answer was 6. That meant classroom 6, the science lab.`,
        `In the science lab, she found the next clue taped under a microscope: "A rectangular garden has an area of 48 square meters. Its length is twice its width. What are the <span class="vocab-highlight" data-word="dimensions">dimensions</span>?"\n\nAmira set up the <span class="vocab-highlight" data-word="equation">equation</span>: if width = w, then length = 2w. Area = w × 2w = 2w² = 48. So w² = 24, and w ≈ 4.9. But wait — the clue asked for a location, not just the answer. She noticed the numbers: 4 and something. She checked classroom 4 — nothing. Then she tried locker number 48. Bingo! Another clue.`,
        `The final clue was the hardest: "Three friends share some Lego bricks. Kai gets 1/3, Sofia gets 1/4, and the rest go to Amira. If Amira gets 25 bricks, how many bricks were there originally?"\n\nAmira calculated: Kai's share + Sofia's share = 1/3 + 1/4 = 7/12. So Amira gets 5/12 of the total. If 5/12 = 25, then the total = 25 × 12 ÷ 5 = 60. Locker 60!\n\nShe sprinted to locker 60 and found the golden Lego brick inside. "First one to solve it!" Mr. Reza announced, giving her a round of applause.\n\n"Math isn't just about numbers," Amira grinned. "It's about <span class="vocab-highlight" data-word="problem-solving">problem-solving</span> — and that's useful everywhere."`
      ],
      questions: [
        { q: 'What was the answer to the first clue?', a: '6', choices: ['4', '5', '6', '8'] },
        { q: 'Where did Amira find the second clue?', a: 'Locker number 48', choices: ['Classroom 4', 'Locker number 48', 'The library', 'The gym'] },
        { q: 'In the final clue, how many total bricks were there?', a: '60', choices: ['48', '50', '55', '60'] },
        { q: 'What is the main message of the story?', a: 'Math is about problem-solving useful everywhere', choices: ['Math is boring', 'Only geniuses can do puzzles', 'Math is about problem-solving useful everywhere', 'Treasure hunts are the best'] },
        { q: 'Who was the math teacher?', a: 'Mr. Reza', choices: ['Mr. Ahmad', 'Ms. Chen', 'Mr. Reza', 'Ms. Amira'] },
        { q: 'What was the hidden treasure?', a: 'A golden Lego brick', choices: ['A trophy', 'A golden Lego brick', 'A gift card', 'A certificate'] },
        { q: 'Where was the first clue location?', a: 'The science lab (classroom 6)', choices: ['The gym', 'The library', 'The science lab (classroom 6)', 'The cafeteria'] },
        { q: 'Where was the second clue found?', a: 'Under a microscope', choices: ['On a whiteboard', 'Under a microscope', 'In a textbook', 'On the teacher\'s desk'] },
        { q: 'What fraction of bricks did Kai get in the final clue?', a: '1/3', choices: ['1/2', '1/3', '1/4', '1/6'] },
        { q: 'What fraction of bricks did Sofia get?', a: '1/4', choices: ['1/2', '1/3', '1/4', '1/6'] },
        { q: 'How many bricks did Amira get in the final clue?', a: '25', choices: ['15', '20', '25', '30'] },
        { q: 'What does "equation" mean?', a: 'A math statement showing two things are equal', choices: ['A type of graph', 'A math statement showing two things are equal', 'A science experiment', 'A word problem'] },
      ]
    }
  ],

  // --- GRADE 5 VOCABULARY ---
  grade5Vocabulary: [
    { word: 'hypothesis', meaning: 'A prediction you can test with an experiment', example: 'My hypothesis was that plants grow faster in sunlight.' },
    { word: 'methodology', meaning: 'The system of methods used in a study', example: 'Her methodology included careful measurements.' },
    { word: 'renewable', meaning: 'Energy from sources that won\'t run out', example: 'Wind and solar are renewable energy sources.' },
    { word: 'collaboration', meaning: 'Working together with others toward a goal', example: 'The global collaboration connected students worldwide.' },
    { word: 'empathy', meaning: 'The ability to understand others\' feelings', example: 'Building another culture\'s landmark requires empathy.' },
    { word: 'sustainable', meaning: 'Able to continue without damaging the environment', example: 'A sustainable city uses clean energy.' },
    { word: 'equation', meaning: 'A math statement showing two things are equal', example: 'The equation 2x = 10 means x is 5.' },
    { word: 'engineering', meaning: 'Using science and math to design and build things', example: 'Bridge engineering requires understanding forces.' },
    { word: 'infrastructure', meaning: 'Basic systems a city needs to function', example: 'Roads and water pipes are infrastructure.' },
    { word: 'investment', meaning: 'Spending now to gain benefits later', example: 'Solar panels are an investment in the future.' },
    { word: 'emissions', meaning: 'Gases released into the air, often harmful', example: 'Cars produce carbon emissions.' },
    { word: 'optimize', meaning: 'To make something as good as possible', example: 'Engineers optimize designs for strength.' },
    { word: 'investigate', meaning: 'To carefully examine or study something', example: 'Scientists investigate how things work.' },
    { word: 'dimensions', meaning: 'The measurements of something (length, width, height)', example: 'The box dimensions are 10 cm by 5 cm.' },
    { word: 'logic', meaning: 'Clear, reasoned thinking', example: 'Logic helps you solve puzzles step by step.' },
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
    { icon: '🚀' }, { icon: '🦖' }, { icon: '🎸' }, { icon: '🌈' },
    { icon: '🐙' }, { icon: '🎯' }, { icon: '🧲' }, { icon: '🦋' },
    { icon: '🎪' }, { icon: '🏰' }, { icon: '🐳' }, { icon: '🌋' },
    { icon: '🦊' }, { icon: '🎨' }, { icon: '🔮' }, { icon: '🛸' },
    { icon: '🐉' }, { icon: '🎭' }, { icon: '🧊' }, { icon: '🦜' },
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

  // --- GRADE 5 QUIZ QUESTIONS ---
  grade5QuizQuestions: [
    // Math — fractions, decimals, geometry
    { type: 'math', q: 'What is 1/2 + 1/4?', a: '3/4', choices: ['1/2', '2/4', '3/4', '1/6'] },
    { type: 'math', q: 'What is 0.75 + 0.25?', a: 1, choices: [0.5, 0.75, 1, 1.25] },
    { type: 'math', q: 'What is 3/8 of 40?', a: 15, choices: [10, 12, 15, 20] },
    { type: 'math', q: 'A rectangle is 12 cm by 5 cm. What is its area?', a: 60, choices: [34, 50, 60, 70] },
    { type: 'math', q: 'What is 20% of 150?', a: 30, choices: [20, 25, 30, 35] },
    { type: 'math', q: 'What is 7 × 12?', a: 84, choices: [72, 78, 84, 96] },
    { type: 'math', q: 'A triangle has a base of 6 cm and height of 8 cm. What is its area?', a: 24, choices: [14, 24, 48, 28] },
    { type: 'math', q: 'What is 144 ÷ 12?', a: 12, choices: [10, 11, 12, 14] },
    // Science
    { type: 'science', q: 'What force pulls objects toward the Earth?', a: 'Gravity', choices: ['Magnetism', 'Gravity', 'Friction', 'Electricity'] },
    { type: 'science', q: 'Which planet is closest to the Sun?', a: 'Mercury', choices: ['Venus', 'Mercury', 'Mars', 'Earth'] },
    { type: 'science', q: 'What gas do plants absorb from the air?', a: 'Carbon dioxide', choices: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'] },
    { type: 'science', q: 'What is the boiling point of water in °C?', a: 100, choices: [50, 80, 100, 120] },
    { type: 'science', q: 'What part of a plant makes food using sunlight?', a: 'Leaves', choices: ['Roots', 'Stem', 'Leaves', 'Flower'] },
    // Social studies
    { type: 'social', q: 'Which continent has the most countries?', a: 'Africa', choices: ['Asia', 'Europe', 'Africa', 'South America'] },
    { type: 'social', q: 'What is the largest ocean on Earth?', a: 'Pacific Ocean', choices: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'] },
    { type: 'social', q: 'In which country would you find the Great Wall?', a: 'China', choices: ['Japan', 'India', 'China', 'Korea'] },
    // English / vocabulary
    { type: 'vocab', q: 'What does "hypothesis" mean?', a: 'A prediction you can test', choices: ['A proven fact', 'A prediction you can test', 'A type of graph', 'A science tool'] },
    { type: 'vocab', q: 'Choose the correct sentence:', a: 'She has fewer bricks than him.', choices: ['She has less bricks than him.', 'She has fewer bricks than him.', 'She have fewer bricks than him.', 'She has few bricks then him.'] },
    { type: 'vocab', q: 'What is a synonym for "investigate"?', a: 'Examine', choices: ['Ignore', 'Examine', 'Destroy', 'Create'] },
    { type: 'vocab', q: 'What does "sustainable" mean?', a: 'Can continue without harming the environment', choices: ['Very expensive', 'Can continue without harming the environment', 'Made of wood', 'Temporary'] },
    // Logic / critical thinking
    { type: 'logic', q: 'If all roses are flowers and some flowers fade quickly, can we say all roses fade quickly?', a: 'No', choices: ['Yes', 'No', 'Maybe', 'It depends'] },
    { type: 'logic', q: 'What comes next: 2, 6, 18, 54, ...?', a: 162, choices: [108, 128, 148, 162] },
    { type: 'logic', q: 'A shirt costs $20 after a 50% discount. What was the original price?', a: 40, choices: [30, 35, 40, 50] },
    { type: 'logic', q: 'If it takes 5 machines 5 minutes to make 5 widgets, how long does it take 100 machines to make 100 widgets?', a: '5 minutes', choices: ['1 minute', '5 minutes', '100 minutes', '20 minutes'] },
  ],

  // --- GRADE 5 BATTLE QUESTIONS ---
  grade5BattleQuestions: [
    { q: 'What is 1/3 + 1/6?', a: 0, choices: ['1/2', '2/9', '2/6', '1/3'] },
    { q: 'What is 12 × 11?', a: 0, choices: [132, 121, 144, 122] },
    { q: 'What is 20% of 200?', a: 0, choices: [40, 20, 50, 30] },
    { q: 'A square has a perimeter of 36 cm. What is its side length?', a: 0, choices: [9, 6, 12, 8] },
    { q: 'What is the area of a triangle with base 10 and height 6?', a: 0, choices: [30, 60, 16, 20] },
    { q: 'What force slows down a sliding object?', a: 0, choices: ['Friction', 'Gravity', 'Magnetism', 'Inertia'] },
    { q: 'What gas do humans breathe out?', a: 0, choices: ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'] },
    { q: 'Which continent is Indonesia in?', a: 0, choices: ['Asia', 'Africa', 'Europe', 'Australia'] },
    { q: 'What does "empathy" mean?', a: 0, choices: ['Understanding others\' feelings', 'Being angry', 'Running fast', 'Building things'] },
    { q: 'What is 0.5 × 0.4?', a: 0, choices: [0.2, 0.9, 0.45, 0.02] },
    { q: 'What comes next: 3, 9, 27, 81, ...?', a: 0, choices: [243, 162, 108, 324] },
    { q: 'What is 3/4 of 120?', a: 0, choices: [90, 80, 60, 100] },
    { q: 'What does "sustainable" mean?', a: 0, choices: ['Can continue without damage', 'Very fast', 'Made of plastic', 'Expensive'] },
    { q: 'A rectangle is 15 cm by 8 cm. What is its perimeter?', a: 0, choices: [46, 120, 23, 30] },
    { q: 'What is the largest planet in our solar system?', a: 0, choices: ['Jupiter', 'Saturn', 'Neptune', 'Earth'] },
    { q: 'What is 7² (7 squared)?', a: 0, choices: [49, 14, 42, 56] },
    { q: 'If 3x = 18, what is x?', a: 0, choices: [6, 5, 3, 9] },
    { q: 'What does "collaborate" mean?', a: 0, choices: ['Work together', 'Work alone', 'Compete', 'Rest'] },
    { q: 'How many degrees in a right angle?', a: 0, choices: [90, 45, 180, 360] },
    { q: 'What is the chemical symbol for water?', a: 0, choices: ['H₂O', 'CO₂', 'O₂', 'NaCl'] },
  ],
};
