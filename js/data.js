/* lern - course content.
   Loaded as a classic script before app.js, so `langs` is available there.
   mk(id, title, desc, words)  -> language unit, words are
                                  [text, pronunciation, english, kana?, hint?]
                                  kana is the real reading for kanji and hanja;
                                  hint is a stroke/radical note shown on request.
   mkc(id, title, desc, pairs) -> code unit, pairs are [code, meaning] */

const mk = (id, title, desc, words) => ({
  id, title, desc,
  words: words.map(([t, p, en, kana, hint]) => ({ t, p, en, kana, hint }))
});

const mkc = (id, title, desc, pairs) => mk(id, title, desc, pairs.map(([t, en]) => [t, '', en]));

const langs = {
  ja: {
    name: '日本語', label: 'Japanese', voice: 'ja-JP', sample: 'こんにちは', roman: true,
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

  zh: {
    name: '中文', label: 'Chinese', voice: 'zh-CN', sample: '你好', roman: true,
    units: [
      mk('num1', 'Numbers: 1 to 10', '一 二 三 and counting', [
        ['一', 'yī', 'one'], ['二', 'èr', 'two'], ['三', 'sān', 'three'], ['四', 'sì', 'four'],
        ['五', 'wǔ', 'five'], ['六', 'liù', 'six'], ['七', 'qī', 'seven'], ['八', 'bā', 'eight'],
        ['九', 'jiǔ', 'nine'], ['十', 'shí', 'ten']
      ]),
      mk('hanzi1', 'Hanzi: nature', '日 月 火 and more', [
        ['日', 'rì', 'sun or day'], ['月', 'yuè', 'moon or month'], ['火', 'huǒ', 'fire'],
        ['木', 'mù', 'wood'], ['金', 'jīn', 'gold'], ['土', 'tǔ', 'earth'],
        ['山', 'shān', 'mountain'], ['川', 'chuān', 'river'], ['石', 'shí', 'stone']
      ]),
      mk('hanzi2', 'Hanzi: people', '女 男 子 and family', [
        ['女', 'nǚ', 'woman'], ['男', 'nán', 'man'], ['子', 'zǐ', 'child'],
        ['父', 'fù', 'father'], ['母', 'mǔ', 'mother'], ['友', 'yǒu', 'friend'],
        ['王', 'wáng', 'king'], ['民', 'mín', 'people']
      ]),
      mk('hanzi3', 'Hanzi: time', '时 分 今 明 昨', [
        ['时', 'shí', 'hour'], ['分', 'fēn', 'minute'], ['今', 'jīn', 'now'],
        ['明', 'míng', 'bright'], ['昨', 'zuó', 'yesterday'], ['天', 'tiān', 'sky or day'],
        ['星', 'xīng', 'star'], ['早', 'zǎo', 'early']
      ]),
      mk('hanzi4', 'Hanzi: directions', '上 下 中 外 左 右', [
        ['上', 'shàng', 'up'], ['下', 'xià', 'down'], ['中', 'zhōng', 'middle'],
        ['外', 'wài', 'outside'], ['左', 'zuǒ', 'left'], ['右', 'yòu', 'right'],
        ['东', 'dōng', 'east'], ['西', 'xī', 'west']
      ]),
      mk('hanzi5', 'Hanzi: body', '目 耳 口 心 力', [
        ['目', 'mù', 'eye'], ['耳', 'ěr', 'ear'], ['口', 'kǒu', 'mouth'],
        ['足', 'zú', 'foot'], ['心', 'xīn', 'heart'], ['力', 'lì', 'strength'],
        ['身', 'shēn', 'body'], ['舌', 'shé', 'tongue']
      ]),
      mk('hanzi6', 'Hanzi: actions', '见 食 饮 行 走 买', [
        ['见', 'jiàn', 'to see'], ['食', 'shí', 'to eat'], ['饮', 'yǐn', 'to drink'],
        ['行', 'xíng', 'to go'], ['走', 'zǒu', 'to walk'], ['买', 'mǎi', 'to buy'],
        ['书', 'shū', 'book'], ['写', 'xiě', 'to write']
      ]),
      mk('greet', 'Greetings', 'Say hello and goodbye', [
        ['你好', 'nǐ hǎo', 'hello'], ['早上好', 'zǎo shang hǎo', 'good morning'],
        ['晚上好', 'wǎn shang hǎo', 'good evening'], ['晚安', 'wǎn ān', 'good night'],
        ['谢谢', 'xiè xie', 'thank you'], ['再见', 'zài jiàn', 'goodbye'],
        ['是', 'shì', 'yes or to be'], ['不', 'bù', 'no or not'],
        ['对不起', 'duì bu qǐ', 'sorry'], ['请', 'qǐng', 'please']
      ]),
      mk('basic', 'People and things', 'Everyday nouns', [
        ['我', 'wǒ', 'I'], ['你', 'nǐ', 'you'], ['他', 'tā', 'he'], ['她', 'tā', 'she'],
        ['我们', 'wǒ men', 'we'], ['名字', 'míng zi', 'name'], ['朋友', 'péng you', 'friend'],
        ['人', 'rén', 'person']
      ]),
      mk('food', 'Food and drink', 'Eat and drink', [
        ['水', 'shuǐ', 'water'], ['茶', 'chá', 'tea'], ['米饭', 'mǐ fàn', 'rice'],
        ['面包', 'miàn bāo', 'bread'], ['鱼', 'yú', 'fish'], ['肉', 'ròu', 'meat'],
        ['鸡蛋', 'jī dàn', 'egg'], ['苹果', 'píng guǒ', 'apple'],
        ['咖啡', 'kā fēi', 'coffee'], ['啤酒', 'pí jiǔ', 'beer']
      ]),
      mk('family', 'Family', 'Relatives', [
        ['妈妈', 'mā ma', 'mother'], ['爸爸', 'bà ba', 'father'],
        ['哥哥', 'gē ge', 'older brother'], ['姐姐', 'jiě jie', 'older sister'],
        ['弟弟', 'dì di', 'younger brother'], ['妹妹', 'mèi mei', 'younger sister'],
        ['孩子', 'hái zi', 'child'], ['家', 'jiā', 'home']
      ]),
      mk('color', 'Colors', 'Red, blue and more', [
        ['红色', 'hóng sè', 'red'], ['蓝色', 'lán sè', 'blue'], ['绿色', 'lǜ sè', 'green'],
        ['黄色', 'huáng sè', 'yellow'], ['黑色', 'hēi sè', 'black'], ['白色', 'bái sè', 'white']
      ]),
      mk('time', 'Time and days', 'When things happen', [
        ['现在', 'xiàn zài', 'now'], ['今天', 'jīn tiān', 'today'], ['明天', 'míng tiān', 'tomorrow'],
        ['昨天', 'zuó tiān', 'yesterday'], ['早上', 'zǎo shang', 'morning'],
        ['晚上', 'wǎn shang', 'evening'], ['星期一', 'xīng qī yī', 'Monday'],
        ['星期天', 'xīng qī tiān', 'Sunday'], ['年', 'nián', 'year'], ['月', 'yuè', 'month']
      ]),
      mk('verbs', 'Common verbs', 'Actions', [
        ['吃', 'chī', 'to eat'], ['喝', 'hē', 'to drink'], ['去', 'qù', 'to go'], ['来', 'lái', 'to come'],
        ['看', 'kàn', 'to look'], ['听', 'tīng', 'to listen'], ['说', 'shuō', 'to speak'],
        ['读', 'dú', 'to read'], ['写', 'xiě', 'to write'], ['睡觉', 'shuì jiào', 'to sleep']
      ]),
      mk('adj', 'Adjectives', 'Describe things', [
        ['大', 'dà', 'big'], ['小', 'xiǎo', 'small'], ['新', 'xīn', 'new'], ['旧', 'jiù', 'old'],
        ['贵', 'guì', 'expensive'], ['便宜', 'pián yi', 'cheap'], ['好吃', 'hǎo chī', 'tasty'],
        ['难', 'nán', 'difficult'], ['容易', 'róng yì', 'easy']
      ]),
      mk('num2', 'Numbers: bigger', 'Hundreds and more', [
        ['百', 'bǎi', 'hundred'], ['千', 'qiān', 'thousand'], ['万', 'wàn', 'ten thousand'],
        ['零', 'líng', 'zero'], ['半', 'bàn', 'half'], ['两', 'liǎng', 'two of something'],
        ['第一', 'dì yī', 'first'], ['亿', 'yì', 'hundred million']
      ]),
      mk('place', 'Places and travel', 'Around town', [
        ['商店', 'shāng diàn', 'shop'], ['车站', 'chē zhàn', 'station'],
        ['机场', 'jī chǎng', 'airport'], ['医院', 'yī yuàn', 'hospital'],
        ['公园', 'gōng yuán', 'park'], ['饭店', 'fàn diàn', 'restaurant'],
        ['酒店', 'jiǔ diàn', 'hotel'], ['路', 'lù', 'road']
      ]),
      mk('qwords', 'Question words', 'Ask about anything', [
        ['什么', 'shén me', 'what'], ['谁', 'shéi', 'who'], ['哪里', 'nǎ lǐ', 'where'],
        ['什么时候', 'shén me shí hou', 'when'], ['为什么', 'wèi shén me', 'why'],
        ['怎么', 'zěn me', 'how'], ['多少', 'duō shao', 'how much'], ['哪个', 'nǎ ge', 'which']
      ]),
      mk('phrase', 'Useful phrases', 'Ready-made sentences', [
        ['不客气', 'bú kè qì', 'you are welcome'], ['没关系', 'méi guān xi', 'never mind'],
        ['我不懂', 'wǒ bù dǒng', 'I do not understand'],
        ['多少钱', 'duō shao qián', 'how much is it'],
        ['洗手间在哪里', 'xǐ shǒu jiān zài nǎ lǐ', 'where is the toilet'],
        ['我会说中文', 'wǒ huì shuō zhōng wén', 'I can speak Chinese']
      ]),
      mk('body', 'Body and health', 'At the doctor', [
        ['头', 'tóu', 'head'], ['眼睛', 'yǎn jing', 'eye'], ['耳朵', 'ěr duo', 'ear'],
        ['嘴', 'zuǐ', 'mouth'], ['手', 'shǒu', 'hand'], ['脚', 'jiǎo', 'foot'],
        ['肚子', 'dù zi', 'stomach'], ['药', 'yào', 'medicine']
      ]),
      mk('weather', 'Weather and seasons', 'Talking about the sky', [
        ['天气', 'tiān qì', 'weather'], ['晴', 'qíng', 'sunny'], ['阴', 'yīn', 'cloudy'],
        ['雨', 'yǔ', 'rain'], ['雪', 'xuě', 'snow'], ['风', 'fēng', 'wind'],
        ['热', 'rè', 'hot'], ['冷', 'lěng', 'cold'],
        ['夏天', 'xià tiān', 'summer'], ['冬天', 'dōng tiān', 'winter']
      ]),
      mk('animal', 'Animals', 'Creatures', [
        ['猫', 'māo', 'cat'], ['狗', 'gǒu', 'dog'], ['鸟', 'niǎo', 'bird'], ['马', 'mǎ', 'horse'],
        ['猪', 'zhū', 'pig'], ['牛', 'niú', 'cow'], ['羊', 'yáng', 'sheep']
      ]),
      mk('transport', 'Getting around', 'How people travel', [
        ['火车', 'huǒ chē', 'train'], ['飞机', 'fēi jī', 'plane'], ['汽车', 'qì chē', 'car'],
        ['自行车', 'zì xíng chē', 'bicycle'], ['出租车', 'chū zū chē', 'taxi'], ['地铁', 'dì tiě', 'metro']
      ])
    ]
  },

  ko: {
    name: '한국어', label: 'Korean', voice: 'ko-KR', sample: '안녕하세요', roman: true,
    units: [
      mk('hangul1', 'Hangul: consonants', 'ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ', [
        ['ㄱ', 'g', 'g or k'], ['ㄴ', 'n', 'n'], ['ㄷ', 'd', 'd or t'], ['ㄹ', 'r', 'r or l'],
        ['ㅁ', 'm', 'm'], ['ㅂ', 'b', 'b or p'], ['ㅅ', 's', 's'], ['ㅇ', 'ng', 'silent or ng'],
        ['ㅈ', 'j', 'j'], ['ㅊ', 'ch', 'ch'], ['ㅋ', 'k', 'k'], ['ㅌ', 't', 't'],
        ['ㅍ', 'p', 'p'], ['ㅎ', 'h', 'h']
      ]),
      mk('hangul2', 'Hangul: vowels', 'ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ', [
        ['ㅏ', 'a', 'a'], ['ㅑ', 'ya', 'ya'], ['ㅓ', 'eo', 'eo'], ['ㅕ', 'yeo', 'yeo'],
        ['ㅗ', 'o', 'o'], ['ㅛ', 'yo', 'yo'], ['ㅜ', 'u', 'u'], ['ㅠ', 'yu', 'yu'],
        ['ㅡ', 'eu', 'eu'], ['ㅣ', 'i', 'i']
      ]),
      mk('hangul3', 'Hangul: syllables', '가 나 다 라 마 바', [
        ['가', 'ga', 'ga'], ['나', 'na', 'na'], ['다', 'da', 'da'], ['라', 'ra', 'ra'],
        ['마', 'ma', 'ma'], ['바', 'ba', 'ba'], ['사', 'sa', 'sa'], ['아', 'a', 'a'],
        ['자', 'ja', 'ja'], ['하', 'ha', 'ha']
      ]),
      mk('hanja1', 'Hanja: nature', '日 月 火 水 with Korean readings', [
        ['日', 'il', 'sun or day', '일'], ['月', 'wol', 'moon or month', '월'],
        ['火', 'hwa', 'fire', '화'], ['水', 'su', 'water', '수'],
        ['木', 'mok', 'tree', '목'], ['金', 'geum', 'gold', '금'],
        ['土', 'to', 'earth', '토'], ['山', 'san', 'mountain', '산']
      ]),
      mk('hanja2', 'Hanja: numbers', '一 二 三 with Korean readings', [
        ['一', 'il', 'one', '일'], ['二', 'i', 'two', '이'], ['三', 'sam', 'three', '삼'],
        ['四', 'sa', 'four', '사'], ['五', 'o', 'five', '오'], ['六', 'yuk', 'six', '육'],
        ['七', 'chil', 'seven', '칠'], ['八', 'pal', 'eight', '팔'],
        ['九', 'gu', 'nine', '구'], ['十', 'sip', 'ten', '십']
      ]),
      mk('hanja3', 'Hanja: people', '人 女 男 子 with Korean readings', [
        ['人', 'in', 'person', '인'], ['女', 'yeo', 'woman', '여'], ['男', 'nam', 'man', '남'],
        ['子', 'ja', 'child', '자'], ['父', 'bu', 'father', '부'], ['母', 'mo', 'mother', '모'],
        ['友', 'u', 'friend', '우'], ['王', 'wang', 'king', '왕']
      ]),
      mk('hanja4', 'Hanja: time', '年 時 分 今 with Korean readings', [
        ['年', 'nyeon', 'year', '년'], ['時', 'si', 'time', '시'], ['分', 'bun', 'minute', '분'],
        ['今', 'geum', 'now', '금'], ['明', 'myeong', 'bright', '명'], ['昨', 'jak', 'yesterday', '작'],
        ['春', 'chun', 'spring', '춘'], ['冬', 'dong', 'winter', '동']
      ]),
      mk('hanja5', 'Hanja: directions', '上 下 中 外 with Korean readings', [
        ['上', 'sang', 'up', '상'], ['下', 'ha', 'down', '하'], ['中', 'jung', 'middle', '중'],
        ['外', 'oe', 'outside', '외'], ['左', 'jwa', 'left', '좌'], ['右', 'u', 'right', '우'],
        ['東', 'dong', 'east', '동'], ['西', 'seo', 'west', '서']
      ]),
      mk('hanja6', 'Hanja: body', '目 耳 口 手 with Korean readings', [
        ['目', 'mok', 'eye', '목'], ['耳', 'i', 'ear', '이'], ['口', 'gu', 'mouth', '구'],
        ['手', 'su', 'hand', '수'], ['足', 'jok', 'foot', '족'], ['心', 'sim', 'heart', '심'],
        ['力', 'ryeok', 'strength', '력'], ['身', 'sin', 'body', '신']
      ]),
      mk('greet', 'Greetings', 'Say hello and goodbye', [
        ['안녕하세요', 'annyeonghaseyo', 'hello'], ['좋은 아침', 'joeun achim', 'good morning'],
        ['안녕히 가세요', 'annyeonghi gaseyo', 'goodbye'], ['감사합니다', 'gamsahamnida', 'thank you'],
        ['고마워', 'gomawo', 'thanks'], ['네', 'ne', 'yes'], ['아니요', 'aniyo', 'no'],
        ['죄송합니다', 'joesonghamnida', 'sorry'], ['괜찮아요', 'gwaenchanayo', 'it is okay']
      ]),
      mk('num1', 'Numbers: native', '하나 둘 셋 and counting', [
        ['하나', 'hana', 'one'], ['둘', 'dul', 'two'], ['셋', 'set', 'three'], ['넷', 'net', 'four'],
        ['다섯', 'daseot', 'five'], ['여섯', 'yeoseot', 'six'], ['일곱', 'ilgop', 'seven'],
        ['여덟', 'yeodeol', 'eight'], ['아홉', 'ahop', 'nine'], ['열', 'yeol', 'ten']
      ]),
      mk('num2', 'Numbers: Sino', '일 이 삼 for dates and money', [
        ['일', 'il', 'one'], ['이', 'i', 'two'], ['삼', 'sam', 'three'], ['사', 'sa', 'four'],
        ['오', 'o', 'five'], ['육', 'yuk', 'six'], ['칠', 'chil', 'seven'], ['팔', 'pal', 'eight'],
        ['구', 'gu', 'nine'], ['십', 'sip', 'ten']
      ]),
      mk('food', 'Food and drink', 'Eat and drink', [
        ['물', 'mul', 'water'], ['차', 'cha', 'tea'], ['밥', 'bap', 'rice'], ['빵', 'ppang', 'bread'],
        ['생선', 'saengseon', 'fish'], ['고기', 'gogi', 'meat'], ['달걀', 'dalgyal', 'egg'],
        ['사과', 'sagwa', 'apple'], ['커피', 'keopi', 'coffee'], ['김치', 'kimchi', 'kimchi']
      ]),
      mk('family', 'Family', 'Relatives', [
        ['가족', 'gajok', 'family'], ['엄마', 'eomma', 'mother'], ['아빠', 'appa', 'father'],
        ['형', 'hyeong', 'older brother'], ['누나', 'nuna', 'older sister'],
        ['동생', 'dongsaeng', 'younger sibling'], ['아이', 'ai', 'child'], ['집', 'jip', 'house']
      ]),
      mk('time', 'Time and days', 'When things happen', [
        ['지금', 'jigeum', 'now'], ['오늘', 'oneul', 'today'], ['내일', 'naeil', 'tomorrow'],
        ['어제', 'eoje', 'yesterday'], ['아침', 'achim', 'morning'], ['저녁', 'jeonyeok', 'evening'],
        ['월요일', 'woryoil', 'Monday'], ['일요일', 'iryoil', 'Sunday']
      ]),
      mk('verbs', 'Common verbs', 'Actions in the dictionary form', [
        ['먹다', 'meokda', 'to eat'], ['마시다', 'masida', 'to drink'], ['가다', 'gada', 'to go'],
        ['오다', 'oda', 'to come'], ['보다', 'boda', 'to see'], ['듣다', 'deutda', 'to listen'],
        ['말하다', 'malhada', 'to speak'], ['읽다', 'ikda', 'to read'], ['쓰다', 'sseuda', 'to write'],
        ['자다', 'jada', 'to sleep']
      ]),
      mk('adj', 'Adjectives', 'Describe things', [
        ['크다', 'keuda', 'big'], ['작다', 'jakda', 'small'], ['새롭다', 'saeropda', 'new'],
        ['비싸다', 'bissada', 'expensive'], ['싸다', 'ssada', 'cheap'], ['맛있다', 'masitda', 'tasty'],
        ['어렵다', 'eoryeopda', 'difficult'], ['쉽다', 'swipda', 'easy']
      ]),
      mk('color', 'Colors', 'Red, blue and more', [
        ['빨간색', 'ppalgansaek', 'red'], ['파란색', 'paransaek', 'blue'],
        ['초록색', 'choroksaek', 'green'], ['노란색', 'noransaek', 'yellow'],
        ['검은색', 'geomeunsaek', 'black'], ['흰색', 'huinsaek', 'white']
      ]),
      mk('place', 'Places and travel', 'Around town', [
        ['가게', 'gage', 'shop'], ['역', 'yeok', 'station'], ['공항', 'gonghang', 'airport'],
        ['병원', 'byeongwon', 'hospital'], ['공원', 'gongwon', 'park'],
        ['식당', 'sikdang', 'restaurant'], ['호텔', 'hotel', 'hotel'], ['길', 'gil', 'road']
      ]),
      mk('qwords', 'Question words', 'Ask about anything', [
        ['뭐', 'mwo', 'what'], ['누구', 'nugu', 'who'], ['어디', 'eodi', 'where'],
        ['언제', 'eonje', 'when'], ['왜', 'wae', 'why'], ['어떻게', 'eotteoke', 'how'],
        ['얼마', 'eolma', 'how much'], ['어느', 'eoneu', 'which']
      ]),
      mk('phrase', 'Useful phrases', 'Ready-made sentences', [
        ['천만에요', 'cheonmaneyo', 'you are welcome'],
        ['이해가 안 돼요', 'ihae ga an dwaeyo', 'I do not understand'],
        ['화장실이 어디예요', 'hwajangsiri eodiyeyo', 'where is the toilet'],
        ['얼마예요', 'eolmayeyo', 'how much is it'],
        ['한국어를 못해요', 'hangugeoreul mothaeyo', 'I cannot speak Korean'],
        ['도와주세요', 'dowajuseyo', 'help me']
      ]),
      mk('body', 'Body and health', 'At the doctor', [
        ['머리', 'meori', 'head'], ['눈', 'nun', 'eye'], ['귀', 'gwi', 'ear'], ['입', 'ip', 'mouth'],
        ['손', 'son', 'hand'], ['발', 'bal', 'foot'], ['배', 'bae', 'stomach'], ['약', 'yak', 'medicine']
      ]),
      mk('animal', 'Animals and nature', 'Outdoors', [
        ['고양이', 'goyangi', 'cat'], ['개', 'gae', 'dog'], ['새', 'sae', 'bird'],
        ['말', 'mal', 'horse'], ['소', 'so', 'cow'], ['나무', 'namu', 'tree'],
        ['꽃', 'kkot', 'flower'], ['바다', 'bada', 'sea']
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

/* Stroke counts and components for the character sections. Anything not listed
   simply gets no hint button, so an entry missing here is not an error. */
const CJK_HINTS = {
  '日': '4 strokes · radical 日 (sun)',
  '月': '4 strokes · radical 月 (moon)',
  '火': '4 strokes · radical 火 (fire)',
  '木': '4 strokes · radical 木 (tree)',
  '金': '8 strokes · radical 金 (metal)',
  '土': '3 strokes · radical 土 (earth)',
  '山': '3 strokes · radical 山 (mountain)',
  '川': '3 strokes · radical 川 (river)',
  '石': '5 strokes · 厂 + 口',
  '水': '4 strokes · radical 水 (water)',
  '女': '3 strokes · radical 女 (woman)',
  '男': '7 strokes · 田 + 力',
  '子': '3 strokes · radical 子 (child)',
  '父': '4 strokes · radical 父 (father)',
  '母': '5 strokes · radical 母 (mother)',
  '友': '4 strokes · 又 with 一',
  '王': '4 strokes · 三 + 丨',
  '民': '5 strokes · radical 氏 family',
  '时': '7 strokes · 日 + 寸',
  '時': '10 strokes · 日 + 寺',
  '分': '4 strokes · 八 + 刀',
  '今': '4 strokes · 人 + 一 + 乛',
  '明': '8 strokes · 日 + 月',
  '昨': '9 strokes · 日 + 乍',
  '天': '4 strokes · 一 + 大',
  '星': '9 strokes · 日 + 生',
  '早': '6 strokes · 日 + 十',
  '上': '3 strokes · radical 一 (up)',
  '下': '3 strokes · 一 + 卜',
  '中': '4 strokes · 口 with 丨',
  '外': '5 strokes · 夕 + 卜',
  '左': '5 strokes · 𠂇 + 工',
  '右': '5 strokes · 𠂇 + 口',
  '东': '5 strokes · 七 + 小',
  '東': '8 strokes · 木 + 日',
  '西': '6 strokes · radical 西 (west)',
  '目': '5 strokes · radical 目 (eye)',
  '耳': '6 strokes · radical 耳 (ear)',
  '口': '3 strokes · radical 口 (mouth)',
  '足': '7 strokes · 口 + 止',
  '心': '4 strokes · radical 心 (heart)',
  '力': '2 strokes · radical 力 (strength)',
  '身': '7 strokes · radical 身 (body)',
  '舌': '6 strokes · 千 + 口',
  '见': '4 strokes · 冂 + 儿',
  '食': '9 strokes · 人 + 良',
  '饮': '7 strokes · 饣 + 欠',
  '行': '6 strokes · 彳 + 亍',
  '走': '7 strokes · 土 + 龰',
  '买': '6 strokes · 乛 + 头',
  '书': '4 strokes · 乛 + 丨 + 丶',
  '写': '5 strokes · 冖 + 与',
  '一': '1 stroke · radical 一 (one)',
  '二': '2 strokes · 二 (two)',
  '三': '3 strokes · 三 (three)',
  '四': '5 strokes · 囗 + 儿',
  '五': '4 strokes · radical 二 family',
  '六': '4 strokes · 亠 + 八',
  '七': '2 strokes · radical 一 family',
  '八': '2 strokes · radical 八 (eight)',
  '九': '2 strokes · radical 乙 family',
  '十': '2 strokes · radical 十 (ten)',
  '人': '2 strokes · radical 人 (person)',
  '年': '6 strokes · 丿 + 干',
  '春': '9 strokes · 三 + 人 + 日',
  '冬': '5 strokes · 夂 + 冫',
  '手': '4 strokes · radical 手 (hand)'
};

['zh', 'ko'].forEach(code => {
  (langs[code] ? langs[code].units : []).forEach(unit => {
    unit.words.forEach(w => {
      if (!w.hint && CJK_HINTS[w.t]) w.hint = CJK_HINTS[w.t];
    });
  });
});
