/* lern - course content.
   Loaded as a classic script before app.js, so `langs` is available there.
   mk(id, title, desc, words)  -> language unit, words are [text, pronunciation, english, kana?]
                                  kana is optional; kanji units use it for the real reading.
   mkc(id, title, desc, pairs) -> code unit, pairs are [code, meaning] */

const mk = (id, title, desc, words) => ({
  id, title, desc,
  words: words.map(([t, p, en, kana]) => ({ t, p, en, kana }))
});

const mkc = (id, title, desc, pairs) => mk(id, title, desc, pairs.map(([t, en]) => [t, '', en]));

const langs = {
  ja: {
    name: '日本語', label: 'Japanese', voice: 'ja-JP', sample: 'こんにちは',
    units: [
      mk('hira1', 'Hiragana: vowels', 'a i u e o', [
        ['あ', 'a', 'a'], ['い', 'i', 'i'], ['う', 'u', 'u'], ['え', 'e', 'e'], ['お', 'o', 'o']
      ]),
      mk('hira2', 'Hiragana: k-row', 'ka ki ku ke ko', [
        ['か', 'ka', 'ka'], ['き', 'ki', 'ki'], ['く', 'ku', 'ku'], ['け', 'ke', 'ke'], ['こ', 'ko', 'ko']
      ]),
      mk('hira3', 'Hiragana: s-row', 'sa shi su se so', [
        ['さ', 'sa', 'sa'], ['し', 'shi', 'shi'], ['す', 'su', 'su'], ['せ', 'se', 'se'], ['そ', 'so', 'so']
      ]),
      mk('hira4', 'Hiragana: t-row', 'ta chi tsu te to', [
        ['た', 'ta', 'ta'], ['ち', 'chi', 'chi'], ['つ', 'tsu', 'tsu'], ['て', 'te', 'te'], ['と', 'to', 'to']
      ]),
      mk('hira5', 'Hiragana: n-row', 'na ni nu ne no', [
        ['な', 'na', 'na'], ['に', 'ni', 'ni'], ['ぬ', 'nu', 'nu'], ['ね', 'ne', 'ne'], ['の', 'no', 'no']
      ]),
      mk('hira6', 'Hiragana: h-row', 'ha hi fu he ho', [
        ['は', 'ha', 'ha'], ['ひ', 'hi', 'hi'], ['ふ', 'fu', 'fu'], ['へ', 'he', 'he'], ['ほ', 'ho', 'ho']
      ]),
      mk('hira7', 'Hiragana: m-row', 'ma mi mu me mo', [
        ['ま', 'ma', 'ma'], ['み', 'mi', 'mi'], ['む', 'mu', 'mu'], ['め', 'me', 'me'], ['も', 'mo', 'mo']
      ]),
      mk('hira8', 'Hiragana: y and r', 'ya yu yo ra ri ru re ro', [
        ['や', 'ya', 'ya'], ['ゆ', 'yu', 'yu'], ['よ', 'yo', 'yo'], ['ら', 'ra', 'ra'],
        ['り', 'ri', 'ri'], ['る', 'ru', 'ru'], ['れ', 're', 're'], ['ろ', 'ro', 'ro']
      ]),
      mk('hira9', 'Hiragana: w, n and voiced', 'wa wo n and the voiced marks', [
        ['わ', 'wa', 'wa'], ['を', 'wo', 'wo'], ['ん', 'n', 'n'],
        ['が', 'ga', 'ga'], ['ざ', 'za', 'za'], ['だ', 'da', 'da'], ['ば', 'ba', 'ba'], ['ぱ', 'pa', 'pa']
      ]),
      mk('kata1', 'Katakana: vowels and k', 'a i u e o ka ki ku', [
        ['ア', 'a', 'a'], ['イ', 'i', 'i'], ['ウ', 'u', 'u'], ['エ', 'e', 'e'],
        ['オ', 'o', 'o'], ['カ', 'ka', 'ka'], ['キ', 'ki', 'ki'], ['ク', 'ku', 'ku']
      ]),
      mk('kata2', 'Katakana: s and t', 'sa shi su ta chi tsu', [
        ['サ', 'sa', 'sa'], ['シ', 'shi', 'shi'], ['ス', 'su', 'su'], ['セ', 'se', 'se'],
        ['ソ', 'so', 'so'], ['タ', 'ta', 'ta'], ['チ', 'chi', 'chi'], ['ツ', 'tsu', 'tsu']
      ]),
      mk('kata3', 'Katakana: n and h', 'na ni nu ha hi fu ho', [
        ['ナ', 'na', 'na'], ['ニ', 'ni', 'ni'], ['ヌ', 'nu', 'nu'], ['ネ', 'ne', 'ne'],
        ['ノ', 'no', 'no'], ['ハ', 'ha', 'ha'], ['ヒ', 'hi', 'hi'], ['フ', 'fu', 'fu']
      ]),
      mk('kata4', 'Katakana: m and y', 'ma mi mu me mo ya yu yo', [
        ['マ', 'ma', 'ma'], ['ミ', 'mi', 'mi'], ['ム', 'mu', 'mu'], ['メ', 'me', 'me'],
        ['モ', 'mo', 'mo'], ['ヤ', 'ya', 'ya'], ['ユ', 'yu', 'yu'], ['ヨ', 'yo', 'yo']
      ]),
      mk('kata5', 'Katakana: r, w and n', 'ra ri ru re ro wa wo n', [
        ['ラ', 'ra', 'ra'], ['リ', 'ri', 'ri'], ['ル', 'ru', 'ru'], ['レ', 're', 're'],
        ['ロ', 'ro', 'ro'], ['ワ', 'wa', 'wa'], ['ヲ', 'wo', 'wo'], ['ン', 'n', 'n']
      ]),
      mk('kanji1', 'Kanji: numbers', '一 二 三 and counting', [
        ['一', 'ichi', 'one', 'いち'], ['二', 'ni', 'two', 'に'], ['三', 'san', 'three', 'さん'],
        ['四', 'yon', 'four', 'よん'], ['五', 'go', 'five', 'ご'], ['六', 'roku', 'six', 'ろく'],
        ['七', 'nana', 'seven', 'なな'], ['八', 'hachi', 'eight', 'はち'], ['九', 'kyuu', 'nine', 'きゅう'],
        ['十', 'juu', 'ten', 'じゅう']
      ]),
      mk('kanji2', 'Kanji: nature', '日 月 火 水 木 金 土', [
        ['日', 'nichi', 'sun or day', 'にち'], ['月', 'getsu', 'moon or month', 'げつ'],
        ['火', 'ka', 'fire', 'か'], ['水', 'sui', 'water', 'すい'], ['木', 'moku', 'tree', 'もく'],
        ['金', 'kin', 'gold or money', 'きん'], ['土', 'do', 'earth or soil', 'ど'],
        ['山', 'san', 'mountain', 'さん'], ['川', 'sen', 'river', 'せん']
      ]),
      mk('kanji3', 'Kanji: people', '人 女 男 子 父 母 友', [
        ['人', 'hito', 'person', 'ひと'], ['女', 'onna', 'woman', 'おんな'], ['男', 'otoko', 'man', 'おとこ'],
        ['子', 'ko', 'child', 'こ'], ['父', 'chichi', 'father', 'ちち'], ['母', 'haha', 'mother', 'はは'],
        ['友', 'tomo', 'friend', 'とも']
      ]),
      mk('kanji4', 'Kanji: time', '年 時 分 今 何 前 後', [
        ['年', 'nen', 'year', 'ねん'], ['時', 'ji', 'hour or time', 'じ'], ['分', 'fun', 'minute', 'ふん'],
        ['今', 'ima', 'now', 'いま'], ['何', 'nan', 'what', 'なん'], ['前', 'mae', 'before or front', 'まえ'],
        ['後', 'ato', 'after or behind', 'あと']
      ]),
      mk('kanji5', 'Kanji: directions', '上 下 中 外 左 右 東 西', [
        ['上', 'ue', 'up or above', 'うえ'], ['下', 'shita', 'down or below', 'した'],
        ['中', 'naka', 'middle or inside', 'なか'], ['外', 'soto', 'outside', 'そと'],
        ['左', 'hidari', 'left', 'ひだり'], ['右', 'migi', 'right', 'みぎ'],
        ['東', 'higashi', 'east', 'ひがし'], ['西', 'nishi', 'west', 'にし']
      ]),
      mk('kanji6', 'Kanji: body', '目 耳 口 手 足 力', [
        ['目', 'me', 'eye', 'め'], ['耳', 'mimi', 'ear', 'みみ'], ['口', 'kuchi', 'mouth', 'くち'],
        ['手', 'te', 'hand', 'て'], ['足', 'ashi', 'foot or leg', 'あし'], ['力', 'chikara', 'strength', 'ちから']
      ]),
      mk('kanji7', 'Kanji: verbs', '見 聞 食 飲 行 来 書 読', [
        ['見', 'mi', 'see', 'み'], ['聞', 'ki', 'hear', 'き'], ['食', 'ta', 'eat', 'た'],
        ['飲', 'no', 'drink', 'の'], ['行', 'i', 'go', 'い'], ['来', 'ku', 'come', 'く'],
        ['書', 'ka', 'write', 'か'], ['読', 'yo', 'read', 'よ']
      ]),
      mk('kanji8', 'Kanji: school and more', '学 校 家 車 電 気 花 魚', [
        ['学', 'gaku', 'study or learning', 'がく'], ['校', 'kou', 'school', 'こう'],
        ['家', 'ie', 'house', 'いえ'], ['車', 'kuruma', 'car', 'くるま'],
        ['電', 'den', 'electricity', 'でん'], ['気', 'ki', 'spirit or energy', 'き'],
        ['花', 'hana', 'flower', 'はな'], ['魚', 'sakana', 'fish', 'さかな']
      ]),
      mk('greet', 'Greetings', 'Say hello and goodbye', [
        ['こんにちは', 'konnichiwa', 'hello'], ['おはよう', 'ohayou', 'good morning'],
        ['こんばんは', 'konbanwa', 'good evening'], ['おやすみ', 'oyasumi', 'good night'],
        ['ありがとう', 'arigatou', 'thank you'], ['さようなら', 'sayounara', 'goodbye'],
        ['はい', 'hai', 'yes'], ['いいえ', 'iie', 'no'],
        ['すみません', 'sumimasen', 'excuse me'], ['どういたしまして', 'dou itashimashite', 'you are welcome']
      ]),
      mk('num1', 'Numbers: 1 to 10', 'Count to ten', [
        ['いち', 'ichi', 'one'], ['に', 'ni', 'two'], ['さん', 'san', 'three'], ['よん', 'yon', 'four'],
        ['ご', 'go', 'five'], ['ろく', 'roku', 'six'], ['なな', 'nana', 'seven'], ['はち', 'hachi', 'eight'],
        ['きゅう', 'kyuu', 'nine'], ['じゅう', 'juu', 'ten']
      ]),
      mk('num2', 'Numbers: bigger', 'Eleven up to ten thousand', [
        ['じゅういち', 'juuichi', 'eleven'], ['じゅうに', 'juuni', 'twelve'], ['にじゅう', 'nijuu', 'twenty'],
        ['さんじゅう', 'sanjuu', 'thirty'], ['ひゃく', 'hyaku', 'hundred'], ['せん', 'sen', 'thousand'],
        ['まん', 'man', 'ten thousand'], ['ゼロ', 'zero', 'zero']
      ]),
      mk('food', 'Food and drink', 'Eat and drink', [
        ['みず', 'mizu', 'water'], ['おちゃ', 'ocha', 'tea'], ['ごはん', 'gohan', 'rice'],
        ['パン', 'pan', 'bread'], ['さかな', 'sakana', 'fish'], ['にく', 'niku', 'meat'],
        ['たまご', 'tamago', 'egg'], ['りんご', 'ringo', 'apple'], ['やさい', 'yasai', 'vegetable'],
        ['くだもの', 'kudamono', 'fruit'], ['コーヒー', 'koohii', 'coffee'], ['ビール', 'biiru', 'beer']
      ]),
      mk('basic', 'People and things', 'Everyday nouns', [
        ['わたし', 'watashi', 'I'], ['あなた', 'anata', 'you'], ['なまえ', 'namae', 'name'],
        ['ともだち', 'tomodachi', 'friend'], ['がっこう', 'gakkou', 'school'], ['ほん', 'hon', 'book'],
        ['ねこ', 'neko', 'cat'], ['いぬ', 'inu', 'dog'], ['せんせい', 'sensei', 'teacher'],
        ['がくせい', 'gakusei', 'student']
      ]),
      mk('family', 'Family', 'Relatives', [
        ['かぞく', 'kazoku', 'family'], ['おかあさん', 'okaasan', 'mother'], ['おとうさん', 'otousan', 'father'],
        ['あに', 'ani', 'older brother'], ['あね', 'ane', 'older sister'], ['おとうと', 'otouto', 'younger brother'],
        ['いもうと', 'imouto', 'younger sister'], ['こども', 'kodomo', 'child'],
        ['そふ', 'sofu', 'grandfather'], ['そぼ', 'sobo', 'grandmother']
      ]),
      mk('color', 'Colors', 'Red, blue and more', [
        ['あか', 'aka', 'red'], ['あお', 'ao', 'blue'], ['みどり', 'midori', 'green'],
        ['きいろ', 'kiiro', 'yellow'], ['くろ', 'kuro', 'black'], ['しろ', 'shiro', 'white'],
        ['ちゃいろ', 'chairo', 'brown'], ['むらさき', 'murasaki', 'purple']
      ]),
      mk('time', 'Time and days', 'When things happen', [
        ['いま', 'ima', 'now'], ['きょう', 'kyou', 'today'], ['あした', 'ashita', 'tomorrow'],
        ['きのう', 'kinou', 'yesterday'], ['あさ', 'asa', 'morning'], ['ひる', 'hiru', 'noon'],
        ['よる', 'yoru', 'night'], ['まいにち', 'mainichi', 'every day'],
        ['げつようび', 'getsuyoubi', 'Monday'], ['にちようび', 'nichiyoubi', 'Sunday']
      ]),
      mk('verbs', 'Common verbs', 'Actions in the dictionary form', [
        ['たべる', 'taberu', 'to eat'], ['のむ', 'nomu', 'to drink'], ['いく', 'iku', 'to go'],
        ['くる', 'kuru', 'to come'], ['みる', 'miru', 'to see'], ['きく', 'kiku', 'to listen'],
        ['はなす', 'hanasu', 'to speak'], ['よむ', 'yomu', 'to read'], ['かく', 'kaku', 'to write'],
        ['ねる', 'neru', 'to sleep'], ['おきる', 'okiru', 'to wake up'], ['する', 'suru', 'to do']
      ]),
      mk('adj', 'Adjectives', 'Describe things', [
        ['おおきい', 'ookii', 'big'], ['ちいさい', 'chiisai', 'small'], ['あたらしい', 'atarashii', 'new'],
        ['ふるい', 'furui', 'old'], ['たかい', 'takai', 'expensive'], ['やすい', 'yasui', 'cheap'],
        ['おいしい', 'oishii', 'delicious'], ['たのしい', 'tanoshii', 'fun'],
        ['むずかしい', 'muzukashii', 'difficult'], ['かんたん', 'kantan', 'easy']
      ]),
      mk('place', 'Places and travel', 'Around town', [
        ['いえ', 'ie', 'house'], ['みせ', 'mise', 'shop'], ['えき', 'eki', 'station'],
        ['くうこう', 'kuukou', 'airport'], ['びょういん', 'byouin', 'hospital'], ['こうえん', 'kouen', 'park'],
        ['レストラン', 'resutoran', 'restaurant'], ['ホテル', 'hoteru', 'hotel'],
        ['みち', 'michi', 'road'], ['まち', 'machi', 'town']
      ]),
      mk('body', 'Body and health', 'At the doctor', [
        ['あたま', 'atama', 'head'], ['め', 'me', 'eye'], ['みみ', 'mimi', 'ear'], ['くち', 'kuchi', 'mouth'],
        ['て', 'te', 'hand'], ['あし', 'ashi', 'foot'], ['おなか', 'onaka', 'stomach'],
        ['からだ', 'karada', 'body'], ['かぜ', 'kaze', 'a cold'], ['くすり', 'kusuri', 'medicine']
      ]),
      mk('qwords', 'Question words', 'Ask about anything', [
        ['なに', 'nani', 'what'], ['だれ', 'dare', 'who'], ['どこ', 'doko', 'where'],
        ['いつ', 'itsu', 'when'], ['なぜ', 'naze', 'why'], ['どう', 'dou', 'how'],
        ['いくら', 'ikura', 'how much'], ['どれ', 'dore', 'which one']
      ]),
      mk('grammar', 'Particles and helpers', 'The glue between words', [
        ['は', 'wa', 'topic marker'], ['が', 'ga', 'subject marker'], ['を', 'o', 'object marker'],
        ['に', 'ni', 'to or at'], ['で', 'de', 'at or by means of'], ['と', 'to', 'and or with'],
        ['も', 'mo', 'also'], ['の', 'no', 'possessive marker'],
        ['から', 'kara', 'from or because'], ['まで', 'made', 'until']
      ]),
      mk('phrase', 'Useful phrases', 'Ready-made sentences', [
        ['おねがいします', 'onegaishimasu', 'please'], ['いただきます', 'itadakimasu', 'said before eating'],
        ['ごちそうさま', 'gochisousama', 'said after eating'], ['だいじょうぶ', 'daijoubu', 'it is okay'],
        ['わかりません', 'wakarimasen', 'I do not understand'],
        ['えいごをはなせますか', 'eigo o hanasemasu ka', 'do you speak English'],
        ['いくらですか', 'ikura desu ka', 'how much is it'],
        ['トイレはどこですか', 'toire wa doko desu ka', 'where is the toilet']
      ]),
      mk('animal', 'Animals and nature', 'Outdoors', [
        ['とり', 'tori', 'bird'], ['うみ', 'umi', 'sea'], ['やま', 'yama', 'mountain'],
        ['かわ', 'kawa', 'river'], ['き', 'ki', 'tree'], ['はな', 'hana', 'flower'],
        ['つき', 'tsuki', 'moon'], ['たいよう', 'taiyou', 'sun'], ['ほし', 'hoshi', 'star']
      ]),
      mk('weather', 'Weather and seasons', 'Talking about the sky', [
        ['てんき', 'tenki', 'weather'], ['はれ', 'hare', 'sunny'], ['くもり', 'kumori', 'cloudy'],
        ['あめ', 'ame', 'rain'], ['ゆき', 'yuki', 'snow'], ['かぜ', 'kaze', 'wind'],
        ['あつい', 'atsui', 'hot'], ['さむい', 'samui', 'cold'],
        ['はる', 'haru', 'spring'], ['なつ', 'natsu', 'summer'], ['あき', 'aki', 'autumn'], ['ふゆ', 'fuyu', 'winter']
      ])
    ]
  },

  js: {
    name: 'JavaScript', label: 'JavaScript', kind: 'code',
    units: [
      mkc('basics', 'Basics', 'First steps', [
        ['console.log()', 'print to the console'], ['let', 'declare a changeable variable'],
        ['const', 'declare a constant'], ['//', 'start a one line comment'],
        ['typeof', 'get the type of a value'], ['prompt()', 'ask the user for text'],
        ['alert()', 'show a popup'], ['Number()', 'convert to a number']
      ]),
      mkc('types', 'Types', 'Value types', [
        ['string', 'text type'], ['number', 'numeric type'], ['boolean', 'true or false type'],
        ['null', 'intentional empty value'], ['undefined', 'no value assigned yet'],
        ['array', 'ordered list'], ['object', 'key and value collection'], ['NaN', 'not a number']
      ]),
      mkc('ops', 'Operators', 'Math and logic', [
        ['+', 'add or join text'], ['===', 'strict equal'], ['!==', 'strict not equal'],
        ['&&', 'and'], ['||', 'or'], ['!', 'not'], ['??', 'default when null or undefined'],
        ['**', 'raise to a power'], ['%', 'remainder']
      ]),
      mkc('flow', 'Control flow', 'Choices and loops', [
        ['if', 'run when a condition is true'], ['else', 'run otherwise'], ['for', 'counted loop'],
        ['while', 'loop while a condition holds'], ['switch', 'pick a branch by value'],
        ['break', 'exit a loop'], ['continue', 'skip to the next loop turn'], ['try', 'run code that may throw']
      ]),
      mkc('funcs', 'Functions and arrays', 'Reuse code', [
        ['function', 'declare a function'], ['=>', 'arrow function'], ['return', 'send a value back'],
        ['.push()', 'add to the end of an array'], ['.map()', 'transform every item'],
        ['.filter()', 'keep matching items'], ['.length', 'number of items'], ['.join()', 'join an array into text']
      ]),
      mkc('strings', 'Strings', 'Work with text', [
        ['"text"', 'a string literal'], ['.length', 'number of characters'],
        ['.toUpperCase()', 'uppercase copy'], ['.toLowerCase()', 'lowercase copy'],
        ['.trim()', 'remove outer whitespace'], ['.split()', 'text into an array'],
        ['.includes()', 'check for a substring'], ['`${x}`', 'insert a value into text']
      ]),
      mkc('numbers', 'Numbers and Math', 'Counting and rounding', [
        ['Math.round()', 'round to the nearest'], ['Math.floor()', 'round down'],
        ['Math.ceil()', 'round up'], ['Math.random()', 'random number from 0 to 1'],
        ['Math.max()', 'largest of the values'], ['Number.isNaN()', 'check for NaN'],
        ['.toFixed(2)', 'fix the decimal places'], ['parseInt()', 'parse a whole number']
      ]),
      mkc('objects', 'Objects', 'Key and value data', [
        ['{ }', 'an object literal'], ['obj.key', 'dot access'], ['obj["key"]', 'bracket access'],
        ['Object.keys()', 'list the keys'], ['Object.values()', 'list the values'],
        ['Object.entries()', 'key and value pairs'], ['delete obj.key', 'remove a property'],
        ['...obj', 'copy an object into another']
      ]),
      mkc('arrays', 'Array methods', 'More things to do with lists', [
        ['.forEach()', 'run a function per item'], ['.reduce()', 'fold into one value'],
        ['.find()', 'first matching item'], ['.some()', 'any item matches'],
        ['.every()', 'all items match'], ['.sort()', 'sort in place'],
        ['.slice()', 'copy a range'], ['.splice()', 'remove and insert items'],
        ['.includes()', 'check for a value'], ['.reverse()', 'flip the order']
      ]),
      mkc('dom', 'The DOM', 'Control the page', [
        ['document.querySelector()', 'find an element'], ['.addEventListener()', 'react to an event'],
        ['.textContent', 'read or set text'], ['.classList', 'work with CSS classes'],
        ['.innerHTML', 'set the HTML inside'], ['document.createElement()', 'make a new element'],
        ['.appendChild()', 'add a child element'], ['localStorage', 'save data in the browser']
      ]),
      mkc('destructure', 'Destructuring and spread', 'Unpack data quickly', [
        ['const {a} = obj', 'pull a property out'], ['const [x] = arr', 'pull the first item out'],
        ['const {a = 1} = obj', 'fall back to a default'], ['function f({a})', 'destructure a parameter'],
        ['...rest', 'collect the remaining items'], ['{a: b}', 'rename while destructuring'],
        ['{a: {b}}', 'reach into nested data'], ['[a, b] = [b, a]', 'swap two values']
      ]),
      mkc('template', 'Template literals', 'Text with values inside', [
        ['`text`', 'a template literal'], ['${expr}', 'insert an expression'],
        ['`${a} ${b}`', 'join values in one string'], ['span lines', 'a template can run over several lines'],
        ['.padStart()', 'pad text on the left'], ['.padEnd()', 'pad text on the right'],
        ['.repeat()', 'repeat text'], ['.replaceAll()', 'replace every match']
      ]),
      mkc('classes', 'Classes', 'Object blueprints', [
        ['class', 'declare a class'], ['constructor()', 'runs when created'],
        ['new', 'create an instance'], ['this', 'the current object'],
        ['extends', 'inherit from a class'], ['super()', 'call the parent constructor'],
        ['#field', 'a private field'], ['static', 'belongs to the class itself']
      ]),
      mkc('async', 'Async and promises', 'Work that finishes later', [
        ['Promise', 'a future value'], ['async', 'mark a function as async'],
        ['await', 'wait for a promise'], ['.then()', 'handle a result'],
        ['.catch()', 'handle a failure'], ['Promise.all()', 'wait for many promises'],
        ['fetch()', 'make an HTTP request'], ['setTimeout()', 'run code later']
      ]),
      mkc('events', 'Events', 'Reacting to the user', [
        ['addEventListener()', 'attach a handler'], ['event.target', 'the element that fired'],
        ['event.preventDefault()', 'stop the default action'], ['click', 'mouse click event'],
        ['input', 'typing or value change'], ['keydown', 'a key is pressed'],
        ['submit', 'a form is submitted'], ['removeEventListener()', 'detach a handler']
      ]),
      mkc('json', 'JSON and storage', 'Save and load data', [
        ['JSON.stringify()', 'object to text'], ['JSON.parse()', 'text to object'],
        ['localStorage.setItem()', 'save a string'], ['localStorage.getItem()', 'read a saved string'],
        ['sessionStorage', 'storage for one tab'], ['structuredClone()', 'deep copy a value'],
        ['Map', 'key and value collection'], ['Set', 'collection of unique values']
      ]),
      mkc('errors', 'Errors', 'When things go wrong', [
        ['try', 'run code that may throw'], ['catch', 'handle an error'],
        ['finally', 'always runs'], ['throw', 'raise an error'],
        ['Error', 'base error type'], ['instanceof', 'check an error type'],
        ['debugger', 'pause in the debugger'], ['console.error()', 'log an error']
      ]),
      mkc('modules', 'Modules', 'Split code into files', [
        ['import', 'load from another file'], ['export', 'share a value'],
        ['export default', 'main export of a file'], ['import {a} from', 'named import'],
        ['import * as ns', 'import the whole module'], ['type="module"', 'load a script as a module'],
        ['import()', 'load a module on demand'], ['package.json', 'project dependencies']
      ]),
      mkc('date', 'Dates', 'Time and formatting', [
        ['new Date()', 'current date and time'], ['Date.now()', 'milliseconds since epoch'],
        ['.getTime()', 'timestamp in milliseconds'], ['.getFullYear()', 'the year number'],
        ['.getMonth()', 'the month, 0 to 11'], ['.toISOString()', 'ISO text form'],
        ['.toLocaleDateString()', 'local date text'], ['Intl.NumberFormat', 'format numbers for a locale']
      ]),
      mkc('functional', 'Functional patterns', 'Thinking in functions', [
        ['.map()', 'transform each item'], ['.filter()', 'keep matching items'],
        ['.reduce()', 'combine into one value'], ['callback', 'a function passed in'],
        ['closure', 'a function that keeps its scope'], ['recursion', 'a function that calls itself'],
        ['.flatMap()', 'map then flatten'], ['currying', 'functions that take one argument each']
      ]),
      mkc('regex', 'Regular expressions', 'Find patterns in text', [
        ['/pattern/', 'a regex literal'], ['.test()', 'does the text match'],
        ['.match()', 'find matches'], ['.replace()', 'replace with a regex'],
        ['\\d', 'a digit'], ['\\w', 'a word character'],
        ['/^...$/', 'anchor the whole string'], ['g flag', 'find every match']
      ])
    ]
  },

  py: {
    name: 'Python', label: 'Python', kind: 'code',
    units: [
      mkc('basics', 'Basics', 'First functions', [
        ['print()', 'show text on screen'], ['input()', 'read what the user types'],
        ['len()', 'count items or characters'], ['type()', 'get the type of a value'],
        ['#', 'start a comment'], ['=', 'assign a value to a name'],
        ['int()', 'convert to a whole number'], ['str()', 'convert to text']
      ]),
      mkc('types', 'Types', 'Built-in types', [
        ['int', 'whole number type'], ['float', 'decimal number type'], ['str', 'text type'],
        ['bool', 'True or False type'], ['None', 'the empty value'], ['list', 'ordered changeable collection'],
        ['dict', 'key and value collection'], ['tuple', 'ordered fixed collection']
      ]),
      mkc('ops', 'Operators', 'Math and logic', [
        ['+', 'add'], ['**', 'raise to a power'], ['//', 'floor division'], ['%', 'remainder'],
        ['==', 'equal to'], ['!=', 'not equal to'], ['and', 'true when both sides are true'],
        ['or', 'true when either side is true'], ['not', 'flip a boolean']
      ]),
      mkc('flow', 'Control flow', 'Choices and loops', [
        ['if', 'run when a condition is true'], ['elif', 'check another condition'],
        ['else', 'run when nothing matched'], ['for', 'loop over items'],
        ['while', 'loop while a condition holds'], ['break', 'exit a loop'],
        ['continue', 'skip to the next loop turn'], ['pass', 'do nothing']
      ]),
      mkc('funcs', 'Functions and lists', 'Reuse code', [
        ['def', 'define a function'], ['return', 'send a value back'], ['lambda', 'tiny anonymous function'],
        ['append()', 'add to the end of a list'], ['range()', 'sequence of numbers'],
        ['sorted()', 'return a sorted copy'], ['sum()', 'add up numbers'], ['import', 'load a module']
      ]),
      mkc('strings', 'Strings', 'Work with text', [
        ['.upper()', 'make text uppercase'], ['.lower()', 'make text lowercase'],
        ['.split()', 'split text into a list'], ['.join()', 'join a list into text'],
        ['.strip()', 'trim whitespace'], ['.replace()', 'swap part of the text'],
        ['f"{x}"', 'format a string with a value'], ['.startswith()', 'check the start of text']
      ]),
      mkc('dicts', 'Dictionaries', 'Look things up by key', [
        ['d[key]', 'read a value'], ['d.get(key)', 'safe lookup with a default'],
        ['d.items()', 'loop over key and value'], ['d.keys()', 'the keys of a dict'],
        ['d.values()', 'the values of a dict'], ['d.update()', 'merge another dict in'],
        ['d.pop()', 'remove a key and return it'], ['{}', 'an empty dict']
      ]),
      mkc('comps', 'Comprehensions', 'Build collections in one line', [
        ['[x for x in a]', 'build a list from a loop'], ['{k: v for ...}', 'build a dict from a loop'],
        ['[x for x in a if c]', 'filter while building'], ['enumerate(a)', 'index and value together'],
        ['zip(a, b)', 'pair up two lists'], ['any(a)', 'true if any item is true'],
        ['all(a)', 'true if every item is true'], ['sorted(a, key=len)', 'sort with a key function']
      ]),
      mkc('classes', 'Classes', 'Your own types', [
        ['class', 'declare a class'], ['__init__', 'the constructor method'],
        ['self', 'the instance itself'], ['super()', 'call the parent class'],
        ['@property', 'expose a method as an attribute'], ['@staticmethod', 'method with no instance'],
        ['__str__', 'the text form of an object'], ['instance', 'an object made from a class']
      ]),
      mkc('errors', 'Errors', 'Handling failures', [
        ['try', 'run code that may raise'], ['except', 'handle the error'],
        ['raise', 'throw an error'], ['finally', 'always runs'],
        ['Exception', 'base class for errors'], ['ValueError', 'wrong value error'],
        ['KeyError', 'missing dict key error'], ['assert', 'check a condition']
      ]),
      mkc('files', 'Files', 'Read and write data', [
        ['open()', 'open a file'], ['with', 'close the file automatically'],
        ['f.read()', 'read the whole file'], ['f.write()', 'write text to a file'],
        ['f.readlines()', 'read lines into a list'], ['pathlib.Path', 'modern path handling'],
        ['.exists()', 'check that a path exists'], ['encoding="utf-8"', 'set the text encoding']
      ]),
      mkc('modules', 'Modules', 'Split code into files', [
        ['import', 'load a module'], ['from x import y', 'import one name'],
        ['as', 'rename an import'], ['__name__', 'is this the main script'],
        ['pip', 'install packages'], ['venv', 'virtual environment'],
        ['sys.argv', 'command line arguments'], ['__main__', 'the main entry check']
      ]),
      mkc('datetime', 'Dates and time', 'The datetime module', [
        ['datetime.now()', 'current date and time'], ['date.today()', 'the current date'],
        ['timedelta', 'a length of time'], ['.strftime()', 'format a date as text'],
        ['.strptime()', 'parse text into a date'], ['time.sleep()', 'pause the program'],
        ['time.time()', 'seconds since the epoch'], ['.isoformat()', 'ISO 8601 text form']
      ]),
      mkc('regex', 'Regular expressions', 'Pattern matching text', [
        ['import re', 'load the regex module'], ['re.search()', 'find the first match'],
        ['re.findall()', 'find every match'], ['re.sub()', 'replace matches'],
        ['re.compile()', 'precompile a pattern'], ['\\d+', 'one or more digits'],
        ['\\w+', 'word characters'], ['r"\\n"', 'a raw string for patterns']
      ]),
      mkc('iters', 'Iterators', 'Generators and loops', [
        ['iter()', 'get an iterator'], ['next()', 'get the next value'],
        ['yield', 'produce a value from a generator'], ['for ... in', 'iterate an iterable'],
        ['range(start, stop)', 'count between two numbers'], ['reversed(a)', 'iterate backwards'],
        ['min()', 'the smallest item'], ['max()', 'the largest item']
      ]),
      mkc('json', 'JSON', 'Data that travels', [
        ['import json', 'load the json module'], ['json.dumps()', 'object to text'],
        ['json.loads()', 'text to object'], ['json.dump()', 'write JSON to a file'],
        ['json.load()', 'read JSON from a file'], ['indent=2', 'pretty print the JSON'],
        ['dict', 'JSON objects map to dicts'], ['None', 'becomes null in JSON']
      ])
    ]
  },

  es: {
    name: 'Español', label: 'Spanish', voice: 'es-ES', sample: 'hola',
    units: [
      mk('greet', 'Greetings', 'Say hello', [
        ['hola', 'OH-lah', 'hello'], ['buenos días', 'BWEH-nohs DEE-ahs', 'good morning'],
        ['buenas tardes', 'BWEH-nahs TAR-dehs', 'good afternoon'], ['buenas noches', 'BWEH-nahs NOH-chehs', 'good night'],
        ['adiós', 'ah-DYOHS', 'goodbye'], ['gracias', 'GRAH-syahs', 'thank you'],
        ['por favor', 'por fah-VOR', 'please'], ['de nada', 'deh NAH-dah', 'you are welcome']
      ]),
      mk('basic', 'Basics', 'People and things', [
        ['sí', 'see', 'yes'], ['no', 'noh', 'no'], ['yo', 'yoh', 'I'], ['tú', 'too', 'you'],
        ['agua', 'AH-gwah', 'water'], ['casa', 'KAH-sah', 'house'], ['amigo', 'ah-MEE-goh', 'friend'],
        ['libro', 'LEE-broh', 'book']
      ]),
      mk('food', 'Food', 'Eat and drink', [
        ['pan', 'pahn', 'bread'], ['leche', 'LEH-cheh', 'milk'], ['manzana', 'mahn-SAH-nah', 'apple'],
        ['queso', 'KEH-soh', 'cheese'], ['pollo', 'POH-yoh', 'chicken'], ['arroz', 'ah-ROHS', 'rice'],
        ['café', 'kah-FEH', 'coffee'], ['huevo', 'WEH-voh', 'egg'],
        ['pescado', 'pehs-KAH-doh', 'fish'], ['vino', 'BEE-noh', 'wine']
      ]),
      mk('num', 'Numbers', 'One to ten', [
        ['uno', 'OO-noh', 'one'], ['dos', 'dohs', 'two'], ['tres', 'trehs', 'three'], ['cuatro', 'KWAH-troh', 'four'],
        ['cinco', 'SEEN-koh', 'five'], ['seis', 'sayss', 'six'], ['siete', 'SYEH-teh', 'seven'],
        ['ocho', 'OH-choh', 'eight'], ['nueve', 'NWEH-veh', 'nine'], ['diez', 'dyehs', 'ten']
      ]),
      mk('num2', 'Numbers: bigger', 'Eleven up to a thousand', [
        ['once', 'OHN-seh', 'eleven'], ['doce', 'DOH-seh', 'twelve'], ['veinte', 'BEHN-teh', 'twenty'],
        ['treinta', 'TREHN-tah', 'thirty'], ['cien', 'syehn', 'hundred'], ['mil', 'meel', 'thousand'],
        ['cero', 'SEH-roh', 'zero'], ['mitad', 'mee-TAHD', 'half']
      ]),
      mk('family', 'Family', 'Relatives', [
        ['madre', 'MAH-dreh', 'mother'], ['padre', 'PAH-dreh', 'father'], ['hermano', 'er-MAH-noh', 'brother'],
        ['hermana', 'er-MAH-nah', 'sister'], ['hijo', 'EE-hoh', 'son'], ['hija', 'EE-hah', 'daughter'],
        ['abuelo', 'ah-BWEH-loh', 'grandfather'], ['abuela', 'ah-BWEH-lah', 'grandmother']
      ]),
      mk('color', 'Colors', 'Red, blue and more', [
        ['rojo', 'ROH-hoh', 'red'], ['azul', 'ah-SOOL', 'blue'], ['verde', 'VER-deh', 'green'],
        ['amarillo', 'ah-mah-REE-yoh', 'yellow'], ['negro', 'NEH-groh', 'black'], ['blanco', 'BLAHN-koh', 'white']
      ]),
      mk('verbs', 'Verbs', 'Common actions', [
        ['hablar', 'ah-BLAR', 'to speak'], ['comer', 'koh-MEHR', 'to eat'], ['vivir', 'bee-BEER', 'to live'],
        ['ir', 'eer', 'to go'], ['tener', 'teh-NEHR', 'to have'], ['hacer', 'ah-SEHR', 'to do'],
        ['ver', 'behr', 'to see'], ['querer', 'keh-REHR', 'to want']
      ]),
      mk('time', 'Time and days', 'When things happen', [
        ['hoy', 'oy', 'today'], ['mañana', 'mah-NYAH-nah', 'tomorrow'], ['ayer', 'ah-YEHR', 'yesterday'],
        ['ahora', 'ah-OH-rah', 'now'], ['lunes', 'LOO-nehs', 'Monday'], ['domingo', 'doh-MEEN-goh', 'Sunday'],
        ['enero', 'eh-NEH-roh', 'January'], ['diciembre', 'dee-SYEHM-breh', 'December']
      ]),
      mk('place', 'Places and travel', 'Around town', [
        ['calle', 'KAH-yeh', 'street'], ['tienda', 'TYEHN-dah', 'shop'], ['estación', 'ehs-tah-SYOHN', 'station'],
        ['aeropuerto', 'ah-eh-roh-PWEHR-toh', 'airport'], ['hospital', 'ohs-pee-TAHL', 'hospital'],
        ['parque', 'PAR-keh', 'park'], ['restaurante', 'rehs-tow-RAHN-teh', 'restaurant'], ['hotel', 'oh-TEHL', 'hotel']
      ]),
      mk('body', 'Body and health', 'At the doctor', [
        ['cabeza', 'kah-BEH-sah', 'head'], ['ojo', 'OH-hoh', 'eye'], ['boca', 'BOH-kah', 'mouth'],
        ['mano', 'MAH-noh', 'hand'], ['pie', 'pyeh', 'foot'], ['corazón', 'koh-rah-SOHN', 'heart'],
        ['médico', 'MEH-dee-koh', 'doctor'], ['medicina', 'meh-dee-SEE-nah', 'medicine']
      ]),
      mk('weather', 'Weather and seasons', 'Talking about the sky', [
        ['tiempo', 'TYEHM-poh', 'weather'], ['sol', 'sohl', 'sun'], ['lluvia', 'YOO-byah', 'rain'],
        ['nieve', 'NYEH-beh', 'snow'], ['viento', 'BYEHN-toh', 'wind'], ['caliente', 'kah-LYEHN-teh', 'hot'],
        ['frío', 'FREE-oh', 'cold'], ['verano', 'beh-RAH-noh', 'summer']
      ]),
      mk('qwords', 'Question words', 'Ask about anything', [
        ['qué', 'keh', 'what'], ['quién', 'kyehn', 'who'], ['dónde', 'DOHN-deh', 'where'],
        ['cuándo', 'KWAHN-doh', 'when'], ['por qué', 'por keh', 'why'], ['cómo', 'KOH-moh', 'how'],
        ['cuánto', 'KWAHN-toh', 'how much'], ['cuál', 'kwahl', 'which']
      ]),
      mk('phrase', 'Useful phrases', 'Ready-made sentences', [
        ['¿cómo estás?', 'KOH-moh ehs-TAHS', 'how are you'], ['muy bien', 'mooy byehn', 'very well'],
        ['no entiendo', 'noh ehn-TYEHN-doh', 'I do not understand'],
        ['¿dónde está el baño?', 'DOHN-deh ehs-TAH el BAH-nyoh', 'where is the bathroom'],
        ['¿cuánto cuesta?', 'KWAHN-toh KWEHS-tah', 'how much does it cost'],
        ['la cuenta por favor', 'lah KWEHN-tah por fah-VOR', 'the bill please'],
        ['ayuda', 'ah-YOO-dah', 'help'], ['perdón', 'pehr-DOHN', 'sorry']
      ]),
      mk('clothes', 'Clothes', 'What you wear', [
        ['camisa', 'kah-MEE-sah', 'shirt'], ['pantalón', 'pahn-tah-LOHN', 'trousers'],
        ['zapatos', 'sah-PAH-tohs', 'shoes'], ['sombrero', 'sohm-BREH-roh', 'hat'],
        ['abrigo', 'ah-BREE-goh', 'coat'], ['vestido', 'vehs-TEE-doh', 'dress']
      ]),
      mk('animals', 'Animals', 'Creatures', [
        ['perro', 'PEH-rroh', 'dog'], ['gato', 'GAH-toh', 'cat'], ['pájaro', 'PAH-hah-roh', 'bird'],
        ['caballo', 'kah-BAH-yoh', 'horse'], ['pez', 'pehs', 'fish'], ['vaca', 'BAH-kah', 'cow']
      ])
    ]
  },

  de: {
    name: 'Deutsch', label: 'German', voice: 'de-DE', sample: 'Hallo',
    units: [
      mk('greet', 'Greetings', 'Say hello', [
        ['Hallo', 'HAH-loh', 'hello'], ['Guten Morgen', 'GOO-ten MOR-gen', 'good morning'],
        ['Guten Tag', 'GOO-ten TAHK', 'good day'], ['Guten Abend', 'GOO-ten AH-bent', 'good evening'],
        ['Gute Nacht', 'GOO-teh NAHKHT', 'good night'], ['Tschüss', 'chooss', 'bye'],
        ['Danke', 'DAHN-keh', 'thank you'], ['Bitte', 'BIT-teh', 'please']
      ]),
      mk('basic', 'Basics', 'People and things', [
        ['ja', 'yah', 'yes'], ['nein', 'nine', 'no'], ['ich', 'ikh', 'I'], ['du', 'doo', 'you'],
        ['Wasser', 'VAH-ser', 'water'], ['Haus', 'house', 'house'], ['Freund', 'froynt', 'friend'],
        ['Buch', 'bookh', 'book']
      ]),
      mk('food', 'Food', 'Eat and drink', [
        ['Brot', 'broht', 'bread'], ['Milch', 'milkh', 'milk'], ['Apfel', 'AHP-fel', 'apple'],
        ['Käse', 'KAY-zeh', 'cheese'], ['Hähnchen', 'HAYN-khen', 'chicken'], ['Reis', 'rice', 'rice'],
        ['Kaffee', 'KAH-feh', 'coffee'], ['Ei', 'eye', 'egg'],
        ['Gemüse', 'geh-MEW-zeh', 'vegetables'], ['Wein', 'vine', 'wine']
      ]),
      mk('num', 'Numbers', 'One to ten', [
        ['eins', 'ines', 'one'], ['zwei', 'tsvy', 'two'], ['drei', 'dry', 'three'], ['vier', 'feer', 'four'],
        ['fünf', 'fewnf', 'five'], ['sechs', 'zeks', 'six'], ['sieben', 'ZEE-ben', 'seven'],
        ['acht', 'ahkht', 'eight'], ['neun', 'noyn', 'nine'], ['zehn', 'tsayn', 'ten']
      ]),
      mk('num2', 'Numbers: bigger', 'Eleven up to a thousand', [
        ['elf', 'elf', 'eleven'], ['zwölf', 'tsverlf', 'twelve'], ['zwanzig', 'TSVAHN-tsikh', 'twenty'],
        ['dreißig', 'TRY-sikh', 'thirty'], ['hundert', 'HOON-dert', 'hundred'], ['tausend', 'TOW-zent', 'thousand'],
        ['null', 'nool', 'zero'], ['halb', 'hahlp', 'half']
      ]),
      mk('family', 'Family', 'Relatives', [
        ['Mutter', 'MOOT-er', 'mother'], ['Vater', 'FAH-ter', 'father'], ['Bruder', 'BROO-der', 'brother'],
        ['Schwester', 'SHVES-ter', 'sister'], ['Sohn', 'zohn', 'son'], ['Tochter', 'TOKH-ter', 'daughter'],
        ['Opa', 'OH-pah', 'grandfather'], ['Oma', 'OH-mah', 'grandmother']
      ]),
      mk('color', 'Colors', 'Red, blue and more', [
        ['rot', 'roht', 'red'], ['blau', 'blou', 'blue'], ['grün', 'grewn', 'green'],
        ['gelb', 'gelp', 'yellow'], ['schwarz', 'shvarts', 'black'], ['weiß', 'vice', 'white']
      ]),
      mk('verbs', 'Verbs', 'Common actions', [
        ['sein', 'zine', 'to be'], ['haben', 'HAH-ben', 'to have'], ['gehen', 'GAY-en', 'to go'],
        ['kommen', 'KOM-men', 'to come'], ['essen', 'ES-sen', 'to eat'], ['trinken', 'TRIN-ken', 'to drink'],
        ['sehen', 'ZAY-en', 'to see'], ['sprechen', 'SHPREH-khen', 'to speak']
      ]),
      mk('time', 'Time and days', 'When things happen', [
        ['heute', 'HOY-teh', 'today'], ['morgen', 'MOR-gen', 'tomorrow'], ['gestern', 'GES-tern', 'yesterday'],
        ['jetzt', 'yetst', 'now'], ['Montag', 'MOHN-tahk', 'Monday'], ['Sonntag', 'ZON-tahk', 'Sunday'],
        ['Januar', 'YAH-noo-ar', 'January'], ['Dezember', 'deh-TSEM-ber', 'December']
      ]),
      mk('place', 'Places and travel', 'Around town', [
        ['Straße', 'SHTRAH-seh', 'street'], ['Laden', 'LAH-den', 'shop'], ['Bahnhof', 'BAHN-hohf', 'station'],
        ['Flughafen', 'FLOOK-hah-fen', 'airport'], ['Krankenhaus', 'KRAHN-ken-hows', 'hospital'],
        ['Park', 'park', 'park'], ['Restaurant', 'res-toh-RAHN', 'restaurant'], ['Hotel', 'hoh-TEL', 'hotel']
      ]),
      mk('body', 'Body and health', 'At the doctor', [
        ['Kopf', 'kopf', 'head'], ['Auge', 'OW-geh', 'eye'], ['Mund', 'moont', 'mouth'],
        ['Hand', 'hahnt', 'hand'], ['Fuß', 'foos', 'foot'], ['Herz', 'herts', 'heart'],
        ['Arzt', 'artst', 'doctor'], ['Medizin', 'meh-dee-TSEEN', 'medicine']
      ]),
      mk('weather', 'Weather and seasons', 'Talking about the sky', [
        ['Wetter', 'VET-ter', 'weather'], ['Sonne', 'ZON-neh', 'sun'], ['Regen', 'RAY-gen', 'rain'],
        ['Schnee', 'shnay', 'snow'], ['Wind', 'vint', 'wind'], ['heiß', 'hice', 'hot'],
        ['kalt', 'kahlt', 'cold'], ['Sommer', 'ZOM-mer', 'summer']
      ]),
      mk('qwords', 'Question words', 'Ask about anything', [
        ['was', 'vahs', 'what'], ['wer', 'vair', 'who'], ['wo', 'voh', 'where'],
        ['wann', 'vahn', 'when'], ['warum', 'vah-ROOM', 'why'], ['wie', 'vee', 'how'],
        ['wie viel', 'vee feel', 'how much'], ['welcher', 'VEL-kher', 'which']
      ]),
      mk('phrase', 'Useful phrases', 'Ready-made sentences', [
        ['Wie geht es dir?', 'vee gayt es deer', 'how are you'],
        ['Mir geht es gut', 'meer gayt es goot', 'I am well'],
        ['Ich verstehe nicht', 'ikh fer-SHTAY-eh nikht', 'I do not understand'],
        ['Wo ist die Toilette?', 'voh ist dee toy-LET-teh', 'where is the toilet'],
        ['Was kostet das?', 'vahs KOS-tet dahs', 'how much is that'],
        ['Die Rechnung bitte', 'dee REKH-noong BIT-teh', 'the bill please'],
        ['Hilfe', 'HIL-feh', 'help'], ['Entschuldigung', 'ent-SHOOL-dee-goong', 'excuse me']
      ]),
      mk('clothes', 'Clothes', 'What you wear', [
        ['Hemd', 'hemt', 'shirt'], ['Hose', 'HOH-zeh', 'trousers'], ['Schuhe', 'SHOO-eh', 'shoes'],
        ['Hut', 'hoot', 'hat'], ['Mantel', 'MAHN-tel', 'coat'], ['Kleid', 'klite', 'dress']
      ]),
      mk('animals', 'Animals', 'Creatures', [
        ['Hund', 'hoont', 'dog'], ['Katze', 'KAHT-seh', 'cat'], ['Vogel', 'FOH-gel', 'bird'],
        ['Pferd', 'pfairt', 'horse'], ['Fisch', 'fish', 'fish'], ['Kuh', 'koo', 'cow']
      ])
    ]
  }
};
