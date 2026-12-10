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
      ]),
      mk('hira10', 'Hiragana: voiced k and s', 'が ざ and their rows', [
        ['が', 'ga', 'ga'], ['ぎ', 'gi', 'gi'], ['ぐ', 'gu', 'gu'], ['げ', 'ge', 'ge'],
        ['ご', 'go', 'go'], ['ざ', 'za', 'za'], ['じ', 'ji', 'ji'], ['ず', 'zu', 'zu'],
        ['ぜ', 'ze', 'ze'], ['ぞ', 'zo', 'zo']
      ]),
      mk('hira11', 'Hiragana: voiced t, h and p', 'だ ば ぱ rows', [
        ['だ', 'da', 'da'], ['で', 'de', 'de'], ['ど', 'do', 'do'], ['ば', 'ba', 'ba'],
        ['び', 'bi', 'bi'], ['ぶ', 'bu', 'bu'], ['べ', 'be', 'be'], ['ぼ', 'bo', 'bo'],
        ['ぱ', 'pa', 'pa'], ['ぽ', 'po', 'po']
      ]),
      mk('hira12', 'Hiragana: combined sounds', 'Small ゃ ゅ ょ', [
        ['きゃ', 'kya', 'kya'], ['きゅ', 'kyu', 'kyu'], ['きょ', 'kyo', 'kyo'],
        ['しゃ', 'sha', 'sha'], ['しゅ', 'shu', 'shu'], ['しょ', 'sho', 'sho'],
        ['ちゃ', 'cha', 'cha'], ['ちゅ', 'chu', 'chu'], ['ちょ', 'cho', 'cho'],
        ['にゃ', 'nya', 'nya']
      ]),
      mk('kata6', 'Katakana: voiced k and s', 'ガ ザ and their rows', [
        ['ガ', 'ga', 'ga'], ['ギ', 'gi', 'gi'], ['グ', 'gu', 'gu'], ['ゲ', 'ge', 'ge'],
        ['ゴ', 'go', 'go'], ['ザ', 'za', 'za'], ['ジ', 'ji', 'ji'], ['ズ', 'zu', 'zu'],
        ['ゼ', 'ze', 'ze'], ['ゾ', 'zo', 'zo']
      ]),
      mk('kata7', 'Katakana: p and combined', 'パ and small ャ ュ ョ', [
        ['パ', 'pa', 'pa'], ['ピ', 'pi', 'pi'], ['プ', 'pu', 'pu'], ['ペ', 'pe', 'pe'],
        ['ポ', 'po', 'po'], ['キャ', 'kya', 'kya'], ['シュ', 'shu', 'shu'],
        ['チョ', 'cho', 'cho'], ['ニャ', 'nya', 'nya'], ['リョ', 'ryo', 'ryo']
      ]),
      mk('small', 'Small tsu and long vowels', 'きって, コーヒー', [
        ['きって', 'kitte', 'stamp'], ['がっこう', 'gakkou', 'school'],
        ['ざっし', 'zasshi', 'magazine'], ['コーヒー', 'koohii', 'coffee'],
        ['ケーキ', 'keeki', 'cake'], ['スーパー', 'suupaa', 'supermarket'],
        ['ラーメン', 'raamen', 'ramen'], ['カレー', 'karee', 'curry']
      ]),
      mk('kanji9', 'Kanji: money and time', '百 千 万 円 半', [
        ['百', 'hyaku', 'hundred', 'ひゃく'], ['千', 'sen', 'thousand', 'せん'],
        ['万', 'man', 'ten thousand', 'まん'], ['円', 'en', 'yen', 'えん'],
        ['半', 'han', 'half', 'はん'], ['間', 'aida', 'interval or space', 'あいだ'],
        ['週', 'shuu', 'week', 'しゅう'], ['毎', 'mai', 'every', 'まい'],
        ['先', 'saki', 'ahead', 'さき'], ['午', 'go', 'noon', 'ご']
      ]),
      mk('kanji10', 'Kanji: verbs 2', '話 持 待 買 売', [
        ['話', 'hanasu', 'to speak', 'はなす'], ['持', 'motsu', 'to hold', 'もつ'],
        ['待', 'matsu', 'to wait', 'まつ'], ['買', 'kau', 'to buy', 'かう'],
        ['売', 'uru', 'to sell', 'うる'], ['送', 'okuru', 'to send', 'おくる'],
        ['教', 'oshieru', 'to teach', 'おしえる'], ['習', 'narau', 'to learn', 'ならう'],
        ['作', 'tsukuru', 'to make', 'つくる'], ['使', 'tsukau', 'to use', 'つかう']
      ]),
      mk('kanji11', 'Kanji: adjectives', '大 小 新 古 高', [
        ['大', 'oo', 'big', 'おお'], ['小', 'chii', 'small', 'ちい'],
        ['新', 'atara', 'new', 'あたら'], ['古', 'furu', 'old', 'ふる'],
        ['高', 'taka', 'high or expensive', 'たか'], ['安', 'yasu', 'cheap', 'やす'],
        ['長', 'naga', 'long', 'なが'], ['短', 'miji', 'short', 'みじ'],
        ['多', 'ooi', 'many', 'おおい'], ['少', 'suku', 'few', 'すく']
      ]),
      mk('kanji12', 'Kanji: nature 2', '空 海 雨 雪 風', [
        ['空', 'sora', 'sky', 'そら'], ['海', 'umi', 'sea', 'うみ'],
        ['雨', 'ame', 'rain', 'あめ'], ['雪', 'yuki', 'snow', 'ゆき'],
        ['風', 'kaze', 'wind', 'かぜ'], ['石', 'ishi', 'stone', 'いし'],
        ['森', 'mori', 'forest', 'もり'], ['林', 'hayashi', 'woods', 'はやし'],
        ['池', 'ike', 'pond', 'いけ'], ['島', 'shima', 'island', 'しま']
      ]),
      mk('kanji13', 'Kanji: society', '国 語 名 会 社', [
        ['国', 'kuni', 'country', 'くに'], ['語', 'go', 'language', 'ご'],
        ['名', 'na', 'name', 'な'], ['会', 'kai', 'meeting or society', 'かい'],
        ['社', 'sha', 'company', 'しゃ'], ['員', 'in', 'member', 'いん'],
        ['店', 'mise', 'shop', 'みせ'], ['駅', 'eki', 'station', 'えき'],
        ['道', 'michi', 'road', 'みち'], ['県', 'ken', 'prefecture', 'けん']
      ]),
      mk('classroom', 'Classroom', 'Desk and stationery', [
        ['つくえ', 'tsukue', 'desk'], ['いす', 'isu', 'chair'], ['ペン', 'pen', 'pen'],
        ['えんぴつ', 'enpitsu', 'pencil'], ['ノート', 'nooto', 'notebook'],
        ['でんわ', 'denwa', 'telephone'], ['かばん', 'kaban', 'bag'],
        ['とけい', 'tokei', 'clock'], ['まど', 'mado', 'window'], ['ドア', 'doa', 'door']
      ]),
      mk('house', 'House and home', 'Rooms and appliances', [
        ['へや', 'heya', 'room'], ['だいどころ', 'daidokoro', 'kitchen'],
        ['おふろ', 'ofuro', 'bath'], ['ベッド', 'beddo', 'bed'],
        ['テーブル', 'teeburu', 'table'], ['でんき', 'denki', 'electricity'],
        ['かぎ', 'kagi', 'key'], ['ふとん', 'futon', 'futon'],
        ['れいぞうこ', 'reizouko', 'fridge'], ['せんたくき', 'sentakuki', 'washing machine']
      ]),
      mk('transport', 'Travel and transport', 'Trains, buses and ships', [
        ['でんしゃ', 'densha', 'train'], ['バス', 'basu', 'bus'],
        ['ひこうき', 'hikouki', 'plane'], ['じてんしゃ', 'jitensha', 'bicycle'],
        ['ふね', 'fune', 'ship'], ['きっぷ', 'kippu', 'ticket'],
        ['にもつ', 'nimotsu', 'luggage'], ['りょこう', 'ryokou', 'trip'],
        ['ちず', 'chizu', 'map'], ['はし', 'hashi', 'bridge']
      ]),
      mk('work', 'Work and money', 'The office and pay', [
        ['しごと', 'shigoto', 'work'], ['かいしゃ', 'kaisha', 'company'],
        ['しゃちょう', 'shachou', 'company president'], ['かいぎ', 'kaigi', 'meeting'],
        ['メール', 'meeru', 'email'], ['パソコン', 'pasokon', 'computer'],
        ['きゅうりょう', 'kyuuryou', 'salary'], ['ざんぎょう', 'zangyou', 'overtime'],
        ['やすみ', 'yasumi', 'day off'], ['おかね', 'okane', 'money']
      ]),
      mk('clothes', 'Clothes', 'What you wear', [
        ['ふく', 'fuku', 'clothes'], ['シャツ', 'shatsu', 'shirt'],
        ['ズボン', 'zubon', 'trousers'], ['くつ', 'kutsu', 'shoes'],
        ['ぼうし', 'boushi', 'hat'], ['コート', 'kooto', 'coat'],
        ['くつした', 'kutsushita', 'socks'], ['セーター', 'seetaa', 'sweater'],
        ['スカート', 'sukaato', 'skirt'], ['ネクタイ', 'nekutai', 'tie']
      ]),
      mk('body2', 'Body and health: more', 'At the doctor', [
        ['かお', 'kao', 'face'], ['せなか', 'senaka', 'back'], ['ゆび', 'yubi', 'finger'],
        ['ひざ', 'hiza', 'knee'], ['のど', 'nodo', 'throat'], ['は', 'ha', 'tooth'],
        ['かみ', 'kami', 'hair'], ['ち', 'chi', 'blood'], ['ねつ', 'netsu', 'fever'],
        ['けが', 'kega', 'injury']
      ]),
      mk('feelings', 'Feelings', 'Saying how you feel', [
        ['うれしい', 'ureshii', 'happy'], ['かなしい', 'kanashii', 'sad'],
        ['つかれた', 'tsukareta', 'tired'], ['こわい', 'kowai', 'scary'],
        ['はずかしい', 'hazukashii', 'embarrassed'], ['うるさい', 'urusai', 'noisy'],
        ['しずか', 'shizuka', 'quiet'], ['きもち', 'kimochi', 'feeling'],
        ['しんぱい', 'shinpai', 'worry'], ['ゆめ', 'yume', 'dream']
      ]),
      mk('food2', 'Food and drink: more', 'At the table', [
        ['ぎゅうにゅう', 'gyuunyuu', 'milk'], ['チーズ', 'chiizu', 'cheese'],
        ['バター', 'bataa', 'butter'], ['さとう', 'satou', 'sugar'],
        ['しお', 'shio', 'salt'], ['しょうゆ', 'shouyu', 'soy sauce'],
        ['みそ', 'miso', 'miso'], ['すし', 'sushi', 'sushi'],
        ['てんぷら', 'tenpura', 'tempura'], ['おにぎり', 'onigiri', 'rice ball']
      ]),
      mk('restaurant', 'At the restaurant', 'Ordering and paying', [
        ['メニュー', 'menyuu', 'menu'], ['ちゅうもん', 'chuumon', 'order'],
        ['おかんじょう', 'okanjou', 'the bill'], ['はし', 'hashi', 'chopsticks'],
        ['スプーン', 'supuun', 'spoon'], ['フォーク', 'fooku', 'fork'],
        ['ナイフ', 'naifu', 'knife'], ['コップ', 'koppu', 'glass'],
        ['てんいん', 'tenin', 'shop assistant'], ['おつり', 'otsuri', 'change']
      ]),
      mk('subjects', 'School subjects', 'What you study', [
        ['にほんご', 'nihongo', 'Japanese'], ['えいご', 'eigo', 'English'],
        ['すうがく', 'suugaku', 'maths'], ['かがく', 'kagaku', 'science'],
        ['れきし', 'rekishi', 'history'], ['おんがく', 'ongaku', 'music'],
        ['びじゅつ', 'bijutsu', 'art'], ['たいいく', 'taiiku', 'PE'],
        ['しゅくだい', 'shukudai', 'homework'], ['しけん', 'shiken', 'exam']
      ]),
      mk('months', 'Months', 'いちがつ to じゅうにがつ', [
        ['いちがつ', 'ichigatsu', 'January'], ['にがつ', 'nigatsu', 'February'],
        ['さんがつ', 'sangatsu', 'March'], ['しがつ', 'shigatsu', 'April'],
        ['ごがつ', 'gogatsu', 'May'], ['ろくがつ', 'rokugatsu', 'June'],
        ['しちがつ', 'shichigatsu', 'July'], ['はちがつ', 'hachigatsu', 'August'],
        ['くがつ', 'kugatsu', 'September'], ['じゅうがつ', 'juugatsu', 'October'],
        ['じゅういちがつ', 'juuichigatsu', 'November'], ['じゅうにがつ', 'juunigatsu', 'December']
      ]),
      mk('days', 'Days and time words', 'This week and last year', [
        ['かようび', 'kayoubi', 'Tuesday'], ['すいようび', 'suiyoubi', 'Wednesday'],
        ['もくようび', 'mokuyoubi', 'Thursday'], ['きんようび', 'kinyoubi', 'Friday'],
        ['どようび', 'doyoubi', 'Saturday'], ['せんしゅう', 'senshuu', 'last week'],
        ['らいしゅう', 'raishuu', 'next week'], ['こんしゅう', 'konshuu', 'this week'],
        ['ことし', 'kotoshi', 'this year'], ['きょねん', 'kyonen', 'last year'],
        ['らいげつ', 'raigetsu', 'next month']
      ]),
      mk('counters', 'Counting things', 'ひとつ ふたつ みっつ', [
        ['ひとつ', 'hitotsu', 'one thing'], ['ふたつ', 'futatsu', 'two things'],
        ['みっつ', 'mittsu', 'three things'], ['よっつ', 'yottsu', 'four things'],
        ['いつつ', 'itsutsu', 'five things'], ['むっつ', 'muttsu', 'six things'],
        ['ななつ', 'nanatsu', 'seven things'], ['やっつ', 'yattsu', 'eight things'],
        ['ここのつ', 'kokonotsu', 'nine things'], ['とお', 'too', 'ten things'],
        ['ひとり', 'hitori', 'one person'], ['ふたり', 'futari', 'two people']
      ]),
      mk('directions', 'Directions', 'Finding your way', [
        ['みぎ', 'migi', 'right'], ['ひだり', 'hidari', 'left'],
        ['まっすぐ', 'massugu', 'straight ahead'], ['まがる', 'magaru', 'to turn'],
        ['ちかい', 'chikai', 'near'], ['とおい', 'tooi', 'far'],
        ['となり', 'tonari', 'next to'], ['むかい', 'mukai', 'opposite'],
        ['きた', 'kita', 'north'], ['みなみ', 'minami', 'south']
      ]),
      mk('verbs2', 'More verbs', 'Thinking, making and waiting', [
        ['ある', 'aru', 'to exist (things)'], ['いる', 'iru', 'to exist (people)'],
        ['わかる', 'wakaru', 'to understand'], ['しる', 'shiru', 'to know'],
        ['おもう', 'omou', 'to think'], ['かんがえる', 'kangaeru', 'to think over'],
        ['つかう', 'tsukau', 'to use'], ['つくる', 'tsukuru', 'to make'],
        ['はらう', 'harau', 'to pay'], ['まつ', 'matsu', 'to wait'],
        ['おしえる', 'oshieru', 'to teach'], ['ならう', 'narau', 'to learn']
      ]),
      mk('verbs3', 'Everyday verbs', 'する verbs and daily life', [
        ['あう', 'au', 'to meet'], ['すむ', 'sumu', 'to live'],
        ['はたらく', 'hataraku', 'to work'], ['やすむ', 'yasumu', 'to rest'],
        ['べんきょうする', 'benkyou suru', 'to study'],
        ['りょうりする', 'ryouri suru', 'to cook'],
        ['そうじする', 'souji suru', 'to clean'],
        ['せんたくする', 'sentaku suru', 'to do laundry'],
        ['りょこうする', 'ryokou suru', 'to travel'],
        ['でんわする', 'denwa suru', 'to phone']
      ]),
      mk('polite', 'Polite forms', 'ます and its family', [
        ['ます', 'masu', 'polite verb ending'], ['ません', 'masen', 'polite negative'],
        ['ました', 'mashita', 'polite past'],
        ['ませんでした', 'masen deshita', 'polite past negative'],
        ['ています', 'teimasu', 'is doing'],
        ['てください', 'te kudasai', 'please do'],
        ['てもいい', 'te mo ii', 'may I, it is alright to'],
        ['てはいけない', 'te wa ikenai', 'must not'],
        ['たい', 'tai', 'want to'], ['ましょう', 'mashou', 'let us']
      ]),
      mk('keigo', 'Honorific Japanese', 'Keigo for work and strangers', [
        ['いらっしゃる', 'irassharu', 'to be or go (honorific)'],
        ['めしあがる', 'meshiagaru', 'to eat (honorific)'],
        ['なさる', 'nasaru', 'to do (honorific)'],
        ['おっしゃる', 'ossharu', 'to say (honorific)'],
        ['ごらんになる', 'goran ni naru', 'to see (honorific)'],
        ['いたす', 'itasu', 'to do (humble)'], ['まいる', 'mairu', 'to go (humble)'],
        ['おる', 'oru', 'to be (humble)'], ['もうす', 'mousu', 'to say (humble)'],
        ['いただく', 'itadaku', 'to receive or eat (humble)']
      ]),
      mk('adverbs', 'Adverbs', 'How often and how much', [
        ['とても', 'totemo', 'very'], ['すこし', 'sukoshi', 'a little'],
        ['たくさん', 'takusan', 'a lot'], ['いつも', 'itsumo', 'always'],
        ['よく', 'yoku', 'often'], ['ときどき', 'tokidoki', 'sometimes'],
        ['あまり', 'amari', 'not much'], ['ぜんぜん', 'zenzen', 'not at all'],
        ['もう', 'mou', 'already'], ['まだ', 'mada', 'not yet'],
        ['すぐ', 'sugu', 'soon'], ['ゆっくり', 'yukkuri', 'slowly']
      ]),
      mk('phrases2', 'Everyday phrases', 'Small talk and good wishes', [
        ['はじめまして', 'hajimemashite', 'nice to meet you'],
        ['よろしく', 'yoroshiku', 'please be kind to me'],
        ['おかげさまで', 'okagesama de', 'thanks to you'],
        ['しかたがない', 'shikata ga nai', 'it cannot be helped'],
        ['おつかれさま', 'otsukaresama', 'thanks for your work'],
        ['がんばって', 'ganbatte', 'do your best'],
        ['きをつけて', 'ki o tsukete', 'take care'],
        ['おめでとう', 'omedetou', 'congratulations'],
        ['いってきます', 'ittekimasu', 'I am going out'],
        ['おかえり', 'okaeri', 'welcome home']
      ]),
      mk('onomatopoeia', 'Sound words', 'Words that paint a feeling', [
        ['わくわく', 'wakuwaku', 'excited'], ['どきどき', 'dokidoki', 'heart pounding'],
        ['ぺこぺこ', 'pekopeko', 'very hungry'], ['ぐっすり', 'gussuri', 'sound asleep'],
        ['さらさら', 'sarasara', 'smooth'], ['ざあざあ', 'zaazaa', 'heavy rain'],
        ['ぴかぴか', 'pikapika', 'sparkling'], ['こつこつ', 'kotsukotsu', 'steadily']
      ]),
      mk('loanwords', 'Katakana words in daily life', 'Borrowed words you will see', [
        ['テレビ', 'terebi', 'television'], ['ラジオ', 'rajio', 'radio'],
        ['カメラ', 'kamera', 'camera'], ['アルバイト', 'arubaito', 'part-time job'],
        ['サッカー', 'sakkaa', 'football'],
        ['アイスクリーム', 'aisu kuriimu', 'ice cream'],
        ['パーティー', 'paatii', 'party'],
        ['インターネット', 'intaanetto', 'internet']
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
      ]),
      mk('tones', 'Pinyin tones', 'Same sound, four meanings', [
        ['妈', 'mā', 'mother (tone 1)'], ['麻', 'má', 'hemp (tone 2)'],
        ['马', 'mǎ', 'horse (tone 3)'], ['骂', 'mà', 'to scold (tone 4)'],
        ['吗', 'ma', 'question particle (neutral)'], ['八', 'bā', 'eight'],
        ['拔', 'bá', 'to pull'], ['把', 'bǎ', 'to hold'], ['爸', 'bà', 'father']
      ]),
      mk('measure', 'Measure words', 'The word between a number and a noun', [
        ['个', 'gè', 'general measure word'], ['只', 'zhī', 'for animals'],
        ['本', 'běn', 'for books'], ['张', 'zhāng', 'for flat things'],
        ['条', 'tiáo', 'for long things'], ['辆', 'liàng', 'for vehicles'],
        ['杯', 'bēi', 'for cups of drink'], ['件', 'jiàn', 'for clothing and matters'],
        ['位', 'wèi', 'for people, politely'], ['双', 'shuāng', 'for pairs']
      ]),
      mk('grammar', 'Grammar words', '的 了 吗 and friends', [
        ['的', 'de', 'possessive marker'], ['了', 'le', 'marks a completed action'],
        ['吗', 'ma', 'turns a statement into a question'], ['呢', 'ne', 'and what about'],
        ['吧', 'ba', 'suggests or softens'], ['很', 'hěn', 'very'], ['都', 'dōu', 'all'],
        ['也', 'yě', 'also'], ['在', 'zài', 'at, or marks an action in progress'],
        ['有', 'yǒu', 'to have or there is']
      ]),
      mk('time2', 'Days and months', 'The rest of the calendar', [
        ['星期二', 'xīng qī èr', 'Tuesday'], ['星期三', 'xīng qī sān', 'Wednesday'],
        ['星期四', 'xīng qī sì', 'Thursday'], ['星期五', 'xīng qī wǔ', 'Friday'],
        ['星期六', 'xīng qī liù', 'Saturday'], ['一月', 'yī yuè', 'January'],
        ['二月', 'èr yuè', 'February'], ['十二月', 'shí èr yuè', 'December'],
        ['上午', 'shàng wǔ', 'morning'], ['下午', 'xià wǔ', 'afternoon']
      ]),
      mk('num3', 'Numbers: bigger', 'Hundreds and ten thousands', [
        ['两百', 'liǎng bǎi', 'two hundred'], ['三百', 'sān bǎi', 'three hundred'],
        ['五百', 'wǔ bǎi', 'five hundred'], ['六百', 'liù bǎi', 'six hundred'],
        ['八百', 'bā bǎi', 'eight hundred'], ['九千', 'jiǔ qiān', 'nine thousand'],
        ['十万', 'shí wàn', 'hundred thousand'], ['两万', 'liǎng wàn', 'twenty thousand']
      ]),
      mk('classroom', 'Classroom', 'Study and stationery', [
        ['老师', 'lǎo shī', 'teacher'], ['学生', 'xué shēng', 'student'],
        ['书', 'shū', 'book'], ['笔', 'bǐ', 'pen'], ['桌子', 'zhuō zi', 'table'],
        ['椅子', 'yǐ zi', 'chair'], ['电脑', 'diàn nǎo', 'computer'],
        ['手机', 'shǒu jī', 'mobile phone'], ['教室', 'jiào shì', 'classroom'],
        ['学校', 'xué xiào', 'school']
      ]),
      mk('house', 'House and home', 'Rooms and furniture', [
        ['房子', 'fáng zi', 'house'], ['门', 'mén', 'door'], ['窗户', 'chuāng hu', 'window'],
        ['厨房', 'chú fáng', 'kitchen'], ['床', 'chuáng', 'bed'], ['灯', 'dēng', 'lamp'],
        ['钥匙', 'yào shi', 'key'], ['花园', 'huā yuán', 'garden'],
        ['楼', 'lóu', 'building or floor'], ['客厅', 'kè tīng', 'living room']
      ]),
      mk('travel', 'Travel', 'Tickets and paperwork', [
        ['票', 'piào', 'ticket'], ['护照', 'hù zhào', 'passport'],
        ['行李', 'xíng li', 'luggage'], ['地图', 'dì tú', 'map'],
        ['旅行', 'lǚ xíng', 'trip'], ['出发', 'chū fā', 'to depart'],
        ['到达', 'dào dá', 'to arrive'], ['座位', 'zuò wèi', 'seat']
      ]),
      mk('work', 'Work', 'The office and pay', [
        ['工作', 'gōng zuò', 'work or job'], ['公司', 'gōng sī', 'company'],
        ['老板', 'lǎo bǎn', 'boss'], ['同事', 'tóng shì', 'colleague'],
        ['会议', 'huì yì', 'meeting'], ['邮件', 'yóu jiàn', 'email'],
        ['合同', 'hé tóng', 'contract'], ['工资', 'gōng zī', 'salary'],
        ['加班', 'jiā bān', 'overtime'], ['假期', 'jià qī', 'holiday']
      ]),
      mk('clothes', 'Clothes', 'What you wear', [
        ['衣服', 'yī fu', 'clothes'], ['衬衫', 'chèn shān', 'shirt'],
        ['裤子', 'kù zi', 'trousers'], ['鞋', 'xié', 'shoes'], ['帽子', 'mào zi', 'hat'],
        ['外套', 'wài tào', 'coat'], ['裙子', 'qún zi', 'skirt'], ['袜子', 'wà zi', 'socks']
      ]),
      mk('emotions', 'Feelings', 'Saying how you feel', [
        ['高兴', 'gāo xìng', 'happy'], ['难过', 'nán guò', 'sad'], ['累', 'lèi', 'tired'],
        ['生气', 'shēng qì', 'angry'], ['害怕', 'hài pà', 'afraid'], ['忙', 'máng', 'busy'],
        ['舒服', 'shū fu', 'comfortable'], ['着急', 'zháo jí', 'anxious'],
        ['兴奋', 'xīng fèn', 'excited'], ['无聊', 'wú liáo', 'bored']
      ]),
      mk('body2', 'Body and health: more', 'At the doctor', [
        ['脸', 'liǎn', 'face'], ['鼻子', 'bí zi', 'nose'], ['牙', 'yá', 'tooth'],
        ['腿', 'tuǐ', 'leg'], ['胳膊', 'gē bo', 'arm'], ['背', 'bèi', 'back'],
        ['头发', 'tóu fa', 'hair'], ['血', 'xuè', 'blood'],
        ['护士', 'hù shi', 'nurse'], ['医生', 'yī shēng', 'doctor']
      ]),
      mk('restaurant', 'At the restaurant', 'Ordering and paying', [
        ['菜单', 'cài dān', 'menu'], ['点菜', 'diǎn cài', 'to order food'],
        ['买单', 'mǎi dān', 'to pay the bill'], ['筷子', 'kuài zi', 'chopsticks'],
        ['杯子', 'bēi zi', 'cup'], ['勺子', 'sháo zi', 'spoon'], ['刀', 'dāo', 'knife'],
        ['叉子', 'chā zi', 'fork'], ['服务员', 'fú wù yuán', 'waiter'],
        ['味道', 'wèi dào', 'taste']
      ]),
      mk('subjects', 'School subjects', 'What you study', [
        ['中文', 'zhōng wén', 'Chinese'], ['英文', 'yīng wén', 'English'],
        ['数学', 'shù xué', 'maths'], ['科学', 'kē xué', 'science'],
        ['历史', 'lì shǐ', 'history'], ['音乐', 'yīn yuè', 'music'],
        ['美术', 'měi shù', 'art'], ['体育', 'tǐ yù', 'PE'],
        ['作业', 'zuò yè', 'homework'], ['考试', 'kǎo shì', 'exam']
      ]),
      mk('verbs2', 'More verbs', 'Wanting, knowing and giving', [
        ['想', 'xiǎng', 'to want'], ['要', 'yào', 'to need or want'],
        ['能', 'néng', 'can, to be able'], ['会', 'huì', 'can, to know how'],
        ['知道', 'zhī dào', 'to know'], ['觉得', 'jué de', 'to feel or think'],
        ['做', 'zuò', 'to do or make'], ['用', 'yòng', 'to use'], ['给', 'gěi', 'to give'],
        ['找', 'zhǎo', 'to look for'], ['等', 'děng', 'to wait'],
        ['帮助', 'bāng zhù', 'to help']
      ]),
      mk('adverbs', 'Adverbs', 'How much and how often', [
        ['太', 'tài', 'too'], ['非常', 'fēi cháng', 'extremely'],
        ['已经', 'yǐ jīng', 'already'], ['还', 'hái', 'still'], ['再', 'zài', 'again'],
        ['一起', 'yī qǐ', 'together'], ['一定', 'yī dìng', 'certainly'],
        ['马上', 'mǎ shàng', 'immediately'], ['慢慢', 'màn màn', 'slowly'],
        ['常常', 'cháng cháng', 'often']
      ]),
      mk('nature2', 'Nature', 'Outdoors', [
        ['海', 'hǎi', 'sea'], ['森林', 'sēn lín', 'forest'], ['花', 'huā', 'flower'],
        ['草', 'cǎo', 'grass'], ['树', 'shù', 'tree'], ['湖', 'hú', 'lake'],
        ['岛', 'dǎo', 'island'], ['云', 'yún', 'cloud'],
        ['太阳', 'tài yáng', 'sun'], ['月亮', 'yuè liang', 'moon']
      ]),
      mk('colors2', 'More colors', 'The rest of the palette', [
        ['紫色', 'zǐ sè', 'purple'], ['灰色', 'huī sè', 'grey'],
        ['粉色', 'fěn sè', 'pink'], ['橙色', 'chéng sè', 'orange'],
        ['棕色', 'zōng sè', 'brown'], ['金色', 'jīn sè', 'gold']
      ]),
      mk('phrases2', 'Useful phrases: more', 'Everyday sentences', [
        ['请问', 'qǐng wèn', 'excuse me, may I ask'],
        ['太贵了', 'tài guì le', 'too expensive'],
        ['可以吗', 'kě yǐ ma', 'is that okay?'],
        ['请再说一遍', 'qǐng zài shuō yī biàn', 'please say that again'],
        ['你会说英语吗', 'nǐ huì shuō yīng yǔ ma', 'do you speak English?'],
        ['我饿了', 'wǒ è le', 'I am hungry'],
        ['我渴了', 'wǒ kě le', 'I am thirsty'],
        ['救命', 'jiù mìng', 'help!']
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
      ]),
      mk('hangul4', 'Hangul: compound vowels', 'Two strokes, one sound', [
        ['ㅐ', 'ae', 'ae'], ['ㅔ', 'e', 'e'], ['ㅚ', 'oe', 'oe'], ['ㅟ', 'wi', 'wi'],
        ['ㅢ', 'ui', 'ui'], ['ㅘ', 'wa', 'wa'], ['ㅝ', 'wo', 'wo'], ['ㅙ', 'wae', 'wae'],
        ['ㅞ', 'we', 'we'], ['ㅒ', 'yae', 'yae']
      ]),
      mk('hangul5', 'Hangul: double and final', 'Tensed sounds and batchim', [
        ['ㄲ', 'kk', 'tensed k'], ['ㄸ', 'tt', 'tensed t'], ['ㅃ', 'pp', 'tensed p'],
        ['ㅆ', 'ss', 'tensed s'], ['ㅉ', 'jj', 'tensed j'],
        ['받침', 'batchim', 'final consonant position'],
        ['겹받침', 'gyeopbatchim', 'double final consonant'],
        ['이중모음', 'ijung moeum', 'diphthong']
      ]),
      mk('reading', 'Reading syllables', 'Whole blocks, not letters', [
        ['국', 'guk', 'soup'], ['밥', 'bap', 'rice'], ['집', 'jip', 'house'],
        ['물', 'mul', 'water'], ['사람', 'saram', 'person'], ['한국', 'hanguk', 'Korea'],
        ['서울', 'seoul', 'Seoul'], ['학교', 'hakgyo', 'school'],
        ['친구', 'chingu', 'friend'], ['음식', 'eumsik', 'food']
      ]),
      mk('particles', 'Particles', 'The glue between words', [
        ['은/는', 'eun/neun', 'topic marker'], ['이/가', 'i/ga', 'subject marker'],
        ['을/를', 'eul/reul', 'object marker'], ['에', 'e', 'to or at'],
        ['에서', 'eseo', 'from or at'], ['의', 'ui', 'possessive marker'],
        ['도', 'do', 'also'], ['와/과', 'wa/gwa', 'and or with'],
        ['로/으로', 'ro/euro', 'towards or by means of'], ['만', 'man', 'only']
      ]),
      mk('endings', 'Sentence endings', 'Polite and connecting forms', [
        ['아요/어요', 'ayo/eoyo', 'polite ending'], ['습니다', 'seumnida', 'formal ending'],
        ['고', 'go', 'and, joining two verbs'], ['지만', 'jiman', 'but'],
        ['서', 'seo', 'because'], ['면', 'myeon', 'if'],
        ['겠습니다', 'getseumnida', 'will, politely'], ['세요', 'seyo', 'please do'],
        ['지요', 'jiyo', 'right?'], ['나요', 'nayo', 'polite question']
      ]),
      mk('verbs2', 'More verbs', 'Buying, walking and laughing', [
        ['사다', 'sada', 'to buy'], ['팔다', 'palda', 'to sell'], ['주다', 'juda', 'to give'],
        ['받다', 'batda', 'to receive'], ['만들다', 'mandeulda', 'to make'],
        ['타다', 'tada', 'to ride'], ['걷다', 'geotda', 'to walk'],
        ['달리다', 'dallida', 'to run'], ['웃다', 'utda', 'to laugh'],
        ['울다', 'ulda', 'to cry']
      ]),
      mk('verbs3', 'Everyday verbs', '하는 verbs and daily life', [
        ['일하다', 'ilhada', 'to work'], ['공부하다', 'gongbuhada', 'to study'],
        ['운동하다', 'undonghada', 'to exercise'], ['요리하다', 'yorihada', 'to cook'],
        ['청소하다', 'cheongsohada', 'to clean'],
        ['빨래하다', 'ppallaehada', 'to do laundry'],
        ['전화하다', 'jeonhwahada', 'to phone'], ['기다리다', 'gidarida', 'to wait'],
        ['만나다', 'mannada', 'to meet'], ['도와주다', 'dowajuda', 'to help']
      ]),
      mk('counters', 'Counting with counters', '개, 명, 시 and 번', [
        ['한 개', 'han gae', 'one thing'], ['두 개', 'du gae', 'two things'],
        ['세 개', 'se gae', 'three things'], ['한 명', 'han myeong', 'one person'],
        ['두 명', 'du myeong', 'two people'], ['세 명', 'se myeong', 'three people'],
        ['한 시', 'han si', 'one o clock'], ['두 시', 'du si', 'two o clock'],
        ['한 번', 'han beon', 'once'], ['두 번', 'du beon', 'twice']
      ]),
      mk('time2', 'Days and months', 'The rest of the calendar', [
        ['화요일', 'hwayoil', 'Tuesday'], ['수요일', 'suyoil', 'Wednesday'],
        ['목요일', 'mogyoil', 'Thursday'], ['금요일', 'geumyoil', 'Friday'],
        ['토요일', 'toyoil', 'Saturday'], ['일월', 'irwol', 'January'],
        ['이월', 'iwol', 'February'], ['삼월', 'samwol', 'March'],
        ['유월', 'yuwol', 'June'], ['시월', 'siwol', 'October'],
        ['십이월', 'sibiwol', 'December']
      ]),
      mk('classroom', 'Classroom', 'Study and stationery', [
        ['선생님', 'seonsaengnim', 'teacher'], ['학생', 'haksaeng', 'student'],
        ['책', 'chaek', 'book'], ['연필', 'yeonpil', 'pencil'],
        ['공책', 'gongchaek', 'notebook'], ['책상', 'chaeksang', 'desk'],
        ['의자', 'uija', 'chair'], ['컴퓨터', 'keompyuteo', 'computer'],
        ['휴대폰', 'hyudaepon', 'mobile phone'], ['교실', 'gyosil', 'classroom']
      ]),
      mk('house', 'House and home', 'Rooms and furniture', [
        ['방', 'bang', 'room'], ['문', 'mun', 'door'], ['창문', 'changmun', 'window'],
        ['부엌', 'bueok', 'kitchen'], ['침대', 'chimdae', 'bed'],
        ['탁자', 'takja', 'table'], ['열쇠', 'yeolsoe', 'key'],
        ['화장실', 'hwajangsil', 'toilet'], ['정원', 'jeongwon', 'garden'],
        ['거실', 'geosil', 'living room']
      ]),
      mk('transport', 'Travel and transport', 'Getting around', [
        ['차', 'cha', 'car'], ['기차', 'gicha', 'train'], ['버스', 'beoseu', 'bus'],
        ['비행기', 'bihaenggi', 'plane'], ['자전거', 'jajeongeo', 'bicycle'],
        ['지하철', 'jihacheol', 'subway'], ['표', 'pyo', 'ticket'],
        ['여권', 'yeogwon', 'passport'], ['짐', 'jim', 'luggage'],
        ['지도', 'jido', 'map']
      ]),
      mk('work', 'Work and money', 'The office and pay', [
        ['일', 'il', 'work'], ['회사', 'hoesa', 'company'], ['사장', 'sajang', 'boss'],
        ['동료', 'dongnyo', 'colleague'], ['회의', 'hoeui', 'meeting'],
        ['이메일', 'imeil', 'email'], ['월급', 'wolgeup', 'salary'],
        ['야근', 'yageun', 'overtime'], ['휴가', 'hyuga', 'holiday'],
        ['계약', 'gyeyak', 'contract']
      ]),
      mk('clothes', 'Clothes', 'What you wear', [
        ['옷', 'ot', 'clothes'], ['셔츠', 'syeocheu', 'shirt'],
        ['바지', 'baji', 'trousers'], ['신발', 'sinbal', 'shoes'],
        ['모자', 'moja', 'hat'], ['코트', 'koteu', 'coat'],
        ['치마', 'chima', 'skirt'], ['양말', 'yangmal', 'socks']
      ]),
      mk('feelings', 'Feelings', 'Saying how you feel', [
        ['기쁘다', 'gippeuda', 'happy'], ['슬프다', 'seulpeuda', 'sad'],
        ['피곤하다', 'pigonhada', 'tired'], ['화나다', 'hwanada', 'angry'],
        ['무섭다', 'museopda', 'scary'], ['바쁘다', 'bappeuda', 'busy'],
        ['졸리다', 'jollida', 'sleepy'], ['배고프다', 'baegopeuda', 'hungry'],
        ['목마르다', 'mongmareuda', 'thirsty'], ['편하다', 'pyeonhada', 'comfortable']
      ]),
      mk('restaurant', 'At the restaurant', 'Ordering and paying', [
        ['메뉴', 'menyu', 'menu'], ['주문', 'jumun', 'order'],
        ['계산', 'gyesan', 'the bill'], ['젓가락', 'jeotgarak', 'chopsticks'],
        ['컵', 'keop', 'cup'], ['숟가락', 'sutgarak', 'spoon'],
        ['포크', 'pokeu', 'fork'], ['칼', 'kal', 'knife'], ['맛', 'mat', 'taste'],
        ['반찬', 'banchan', 'side dish']
      ]),
      mk('subjects', 'School subjects', 'What you study', [
        ['한국어', 'hangugeo', 'Korean'], ['영어', 'yeongeo', 'English'],
        ['수학', 'suhak', 'maths'], ['과학', 'gwahak', 'science'],
        ['역사', 'yeoksa', 'history'], ['음악', 'eumak', 'music'],
        ['미술', 'misul', 'art'], ['체육', 'cheyuk', 'PE'],
        ['숙제', 'sukje', 'homework'], ['시험', 'siheom', 'exam']
      ]),
      mk('adverbs', 'Adverbs', 'How much and how often', [
        ['아주', 'aju', 'very'], ['너무', 'neomu', 'too'], ['많이', 'mani', 'a lot'],
        ['조금', 'jogeum', 'a little'], ['항상', 'hangsang', 'always'],
        ['자주', 'jaju', 'often'], ['가끔', 'gakkeum', 'sometimes'],
        ['벌써', 'beolsseo', 'already'], ['아직', 'ajik', 'yet'], ['곧', 'got', 'soon']
      ]),
      mk('phrases2', 'Everyday phrases', 'Meeting and good wishes', [
        ['처음 뵙겠습니다', 'cheoeum boepgetseumnida', 'nice to meet you'],
        ['실례합니다', 'sillyehamnida', 'excuse me'],
        ['다시 말해 주세요', 'dasi malhae juseyo', 'please say that again'],
        ['영어 할 줄 아세요', 'yeongeo hal jul aseyo', 'do you speak English?'],
        ['배고파요', 'baegopayo', 'I am hungry'],
        ['목말라요', 'mongmallayo', 'I am thirsty'],
        ['축하합니다', 'chukhahamnida', 'congratulations'],
        ['잘 가세요', 'jal gaseyo', 'goodbye to someone leaving']
      ]),
      mk('hanja7', 'Hanja: nature 2', 'With Korean readings', [
        ['空', 'gong', 'sky', '공'], ['海', 'hae', 'sea', '해'],
        ['江', 'gang', 'river', '강'], ['石', 'seok', 'stone', '석'],
        ['花', 'hwa', 'flower', '화'], ['草', 'cho', 'grass', '초'],
        ['林', 'rim', 'forest', '림'], ['島', 'do', 'island', '도']
      ]),
      mk('hanja8', 'Hanja: verbs', 'With Korean readings', [
        ['見', 'gyeon', 'to see', '견'], ['食', 'sik', 'to eat', '식'],
        ['飲', 'eum', 'to drink', '음'], ['行', 'haeng', 'to go', '행'],
        ['來', 'rae', 'to come', '래'], ['買', 'mae', 'to buy', '매'],
        ['賣', 'mae', 'to sell', '매'], ['讀', 'dok', 'to read', '독'],
        ['寫', 'sa', 'to write', '사'], ['語', 'eo', 'language', '어']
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
      ]),
      mkc('promises', 'Promises in depth', 'Combinators and cleanup', [
        ['.finally()', 'run code after success or failure'],
        ['Promise.all()', 'fail fast when any promise rejects'],
        ['Promise.allSettled()', 'wait for every promise, success or not'],
        ['Promise.race()', 'settle with the first result'],
        ['Promise.any()', 'settle with the first success'],
        ['Promise.resolve()', 'wrap a value as a resolved promise'],
        ['Promise.reject()', 'create an already rejected promise'],
        ['async function', 'always returns a promise']
      ]),
      mkc('generators', 'Generators', 'Functions that pause', [
        ['function*', 'declare a generator function'], ['yield', 'pause and produce a value'],
        ['yield*', 'delegate to another iterable'], ['.next()', 'advance the generator'],
        ['.return()', 'finish the generator early'], ['for await', 'loop over async values'],
        ['Symbol.iterator', 'makes an object loopable'], ['iterable', 'anything a for of loop accepts']
      ]),
      mkc('web', 'Browser APIs', 'Beyond the DOM', [
        ['fetch()', 'make an HTTP request'], ['URL', 'parse and build addresses'],
        ['URLSearchParams', 'read and build query strings'],
        ['AbortController', 'cancel a fetch or listener'],
        ['FormData', 'send form fields and files'],
        ['WebSocket', 'a two way live connection'],
        ['requestAnimationFrame()', 'run before the next paint'],
        ['history.pushState()', 'change the URL without reloading']
      ]),
      mkc('testing', 'Testing', 'Proving the code works', [
        ['describe()', 'group related tests'], ['it()', 'one test case'],
        ['expect()', 'wrap a value for an assertion'],
        ['toBe()', 'strict equality matcher'], ['toEqual()', 'deep equality matcher'],
        ['beforeEach()', 'run setup before every test'],
        ['mock', 'a fake replacement'], ['coverage', 'how much code the tests run']
      ]),
      mkc('performance', 'Performance', 'Keeping the page quick', [
        ['debounce', 'wait until calls stop before running'],
        ['throttle', 'run at most once per interval'],
        ['memoization', 'cache a function result'],
        ['lazy loading', 'load only what is needed'],
        ['batching', 'group updates into one render'],
        ['requestIdleCallback()', 'run work when the browser is free'],
        ['memory leak', 'memory kept alive by accident'],
        ['garbage collection', 'the engine freeing unused memory']
      ]),
      mkc('security', 'Security basics', 'Common web holes', [
        ['XSS', 'injecting script into a page'],
        ['CSRF', 'making a browser send a trusted request'],
        ['sanitising', 'cleaning input before using it'],
        ['CORS', 'rules for cross origin requests'],
        ['CSP', 'a policy listing allowed sources'],
        ['HTTPS', 'encrypted HTTP'],
        ['same-origin policy', 'scripts stay within their origin'],
        ['httpOnly cookie', 'a cookie hidden from JavaScript']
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
      ]),
      mkc('async', 'Async Python', 'Work that waits', [
        ['async def', 'declare a coroutine'], ['await', 'pause until a coroutine finishes'],
        ['asyncio.run()', 'start the event loop'],
        ['asyncio.gather()', 'run several coroutines together'],
        ['asyncio.sleep()', 'async pause'], ['asyncio.create_task()', 'schedule a coroutine'],
        ['async for', 'loop over an async iterator'], ['event loop', 'the scheduler for async work']
      ]),
      mkc('typing', 'Type hints', 'Saying what the types are', [
        ['x: int', 'a variable hint'], ['-> str', 'the return type hint'],
        ['Optional[int]', 'an int or None'], ['list[int]', 'a list of ints'],
        ['Union[int, str]', 'one type or the other'], ['dict[str, int]', 'a dict with named types'],
        ['Any', 'any type at all'], ['mypy', 'a static type checker']
      ]),
      mkc('testing', 'Testing', 'Proving the code works', [
        ['pytest', 'the common test runner'],
        ['def test_x()', 'pytest discovers this as a test'],
        ['assert', 'fails the test when false'],
        ['pytest.fixture', 'reusable setup for tests'],
        ['parametrize', 'run one test with many inputs'],
        ['mock', 'a fake replacement'], ['coverage', 'how much code the tests run'],
        ['setUp()', 'unittest setup method']
      ]),
      mkc('packaging', 'Packaging', 'Sharing Python code', [
        ['pip', 'install packages'], ['venv', 'an isolated environment'],
        ['requirements.txt', 'the list of dependencies'],
        ['pyproject.toml', 'modern project metadata'],
        ['__init__.py', 'marks a package folder'],
        ['import x', 'use code from a package'],
        ['wheel', 'a built package file'], ['entry point', 'a command the package installs']
      ]),
      mkc('stdlib', 'Standard library', 'Batteries included', [
        ['collections', 'Counter, deque and defaultdict'],
        ['itertools', 'loops that build loops'], ['functools', 'lru_cache and partial'],
        ['statistics', 'mean, median and more'], ['random', 'random numbers and choices'],
        ['decimal', 'exact decimal arithmetic'], ['hashlib', 'hashing text'],
        ['subprocess', 'run another program']
      ]),
      mkc('data', 'Data with pandas', 'Tables in code', [
        ['DataFrame', 'a table of data'], ['Series', 'one column of data'],
        ['read_csv()', 'load a CSV file'], ['head()', 'show the first rows'],
        ['groupby()', 'split rows into groups'], ['merge()', 'join two tables'],
        ['fillna()', 'replace missing values'], ['to_dict()', 'turn rows into a dict']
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
      ]),
      mk('greet2', 'More greetings', 'Courtesy in everyday talk', [
        ['buenas', 'BWEH-nahs', 'hello (casual)'], ['¿qué tal?', 'keh TAHL', 'how are you?'],
        ['mucho gusto', 'MOO-choh GOOS-toh', 'pleased to meet you'],
        ['encantado', 'ehn-kahn-TAH-doh', 'delighted'],
        ['hasta luego', 'AHS-tah LWEH-goh', 'see you later'],
        ['hasta mañana', 'AHS-tah mah-NYAH-nah', 'see you tomorrow'],
        ['nos vemos', 'nohs BEH-mohs', 'see you'],
        ['perdone', 'pehr-DOH-neh', 'excuse me (formal)'],
        ['con permiso', 'kohn PEHR-mee-soh', 'excuse me (passing)'],
        ['lo siento', 'loh SYEHN-toh', 'I am sorry']
      ]),
      mk('present', 'Present tense', 'Regular verbs', [
        ['hablo', 'AH-bloh', 'I speak'], ['hablas', 'AH-blahs', 'you speak'],
        ['habla', 'AH-blah', 'he or she speaks'], ['hablamos', 'ah-BLAH-mohs', 'we speak'],
        ['hablan', 'AH-blahn', 'they speak'], ['como', 'KOH-moh', 'I eat'],
        ['comes', 'KOH-mehs', 'you eat'], ['vive', 'BEE-beh', 'he or she lives'],
        ['vivimos', 'bee-BEE-mohs', 'we live'], ['trabajan', 'trah-BAH-hahn', 'they work']
      ]),
      mk('past', 'Past tense', 'Regular preterite and two irregulars', [
        ['hablé', 'ah-BLEH', 'I spoke'], ['hablaste', 'ah-BLAHS-teh', 'you spoke'],
        ['habló', 'ah-BLOH', 'he or she spoke'], ['comí', 'koh-MEE', 'I ate'],
        ['comiste', 'koh-MEES-teh', 'you ate'], ['viví', 'bee-BEE', 'I lived'],
        ['fui', 'fwee', 'I went'], ['fue', 'fweh', 'he or she went'],
        ['dijeron', 'dee-HEH-rohn', 'they said'], ['hicimos', 'ee-SEE-mohs', 'we did']
      ]),
      mk('serestar', 'Ser and estar', 'Two ways to say to be', [
        ['soy', 'soy', 'I am (identity)'], ['eres', 'EH-rehs', 'you are (identity)'],
        ['es', 'ehs', 'he or she is (identity)'], ['somos', 'SOH-mohs', 'we are (identity)'],
        ['estoy', 'ehs-TOY', 'I am (state or place)'],
        ['estás', 'ehs-TAHS', 'you are (state or place)'],
        ['está', 'ehs-TAH', 'he or she is (state or place)'],
        ['están', 'ehs-TAHN', 'they are (state or place)'],
        ['estaba', 'ehs-TAH-bah', 'I or he was (state)'],
        ['estuvimos', 'ehs-too-BEE-mohs', 'we were (state)']
      ]),
      mk('pron', 'Pronouns', 'Who is doing what', [
        ['yo', 'yoh', 'I'], ['tú', 'too', 'you'], ['él', 'ehl', 'he'], ['ella', 'EH-yah', 'she'],
        ['nosotros', 'noh-SOH-trohs', 'we'], ['vosotros', 'boh-SOH-trohs', 'you all (Spain)'],
        ['ellos', 'EH-yohs', 'they'], ['ellas', 'EH-yahs', 'they (feminine)'],
        ['usted', 'oos-TEHD', 'you (formal)'], ['ustedes', 'oos-TEH-dehs', 'you all']
      ]),
      mk('articles', 'Articles and gender', 'The, a and some', [
        ['el', 'ehl', 'the (masculine)'], ['la', 'lah', 'the (feminine)'],
        ['los', 'lohs', 'the (masculine plural)'], ['las', 'lahs', 'the (feminine plural)'],
        ['un', 'oon', 'a (masculine)'], ['una', 'OO-nah', 'a (feminine)'],
        ['unos', 'OO-nohs', 'some (masculine)'], ['unas', 'OO-nahs', 'some (feminine)']
      ]),
      mk('prep', 'Prepositions', 'Small words that place things', [
        ['en', 'ehn', 'in or on'], ['con', 'kohn', 'with'], ['sin', 'seen', 'without'],
        ['por', 'pohr', 'through, by or for'], ['para', 'PAH-rah', 'for or in order to'],
        ['de', 'deh', 'of or from'], ['a', 'ah', 'to or at'], ['entre', 'EHN-treh', 'between'],
        ['sobre', 'SOH-breh', 'on or about'], ['bajo', 'BAH-hoh', 'under']
      ]),
      mk('house', 'House and home', 'Rooms and furniture', [
        ['puerta', 'PWEHR-tah', 'door'], ['ventana', 'behn-TAH-nah', 'window'],
        ['cocina', 'koh-SEE-nah', 'kitchen'], ['baño', 'BAH-nyoh', 'bathroom'],
        ['cama', 'KAH-mah', 'bed'], ['mesa', 'MEH-sah', 'table'], ['silla', 'SEE-yah', 'chair'],
        ['llave', 'YAH-beh', 'key'], ['jardín', 'har-DEEN', 'garden'],
        ['salón', 'sah-LOHN', 'living room']
      ]),
      mk('school', 'School and work', 'Study and the office', [
        ['escuela', 'ehs-KWEH-lah', 'school'], ['clase', 'KLAH-seh', 'class'],
        ['maestro', 'mah-EHS-troh', 'teacher'], ['estudiante', 'ehs-too-DYAHN-teh', 'student'],
        ['cuaderno', 'kwah-DEHR-noh', 'notebook'], ['tarea', 'tah-REH-ah', 'homework'],
        ['oficina', 'oh-fee-SEE-nah', 'office'], ['jefe', 'HEH-feh', 'boss'],
        ['compañero', 'kohm-pah-NYEH-roh', 'colleague'], ['sueldo', 'SWEHL-doh', 'salary']
      ]),
      mk('money', 'Shopping and money', 'Paying for things', [
        ['dinero', 'dee-NEH-roh', 'money'], ['precio', 'PREH-syoh', 'price'],
        ['caro', 'KAH-roh', 'expensive'], ['barato', 'bah-RAH-toh', 'cheap'],
        ['comprar', 'kohm-PRAR', 'to buy'], ['pagar', 'pah-GAR', 'to pay'],
        ['tarjeta', 'tar-HEH-tah', 'card'], ['efectivo', 'eh-fehk-TEE-boh', 'cash'],
        ['mercado', 'mehr-KAH-doh', 'market'], ['descuento', 'dehs-KWEHN-toh', 'discount']
      ]),
      mk('transport', 'Getting around', 'Travel and transport', [
        ['coche', 'KOH-cheh', 'car'], ['tren', 'trehn', 'train'],
        ['autobús', 'ow-toh-BOOS', 'bus'], ['avión', 'ah-BYOHN', 'plane'],
        ['bicicleta', 'bee-see-KLEH-tah', 'bicycle'], ['metro', 'MEH-troh', 'metro'],
        ['billete', 'bee-YEH-teh', 'ticket'], ['maleta', 'mah-LEH-tah', 'suitcase'],
        ['viaje', 'BYAH-heh', 'trip'], ['mapa', 'MAH-pah', 'map']
      ]),
      mk('months', 'Days and months', 'The rest of the calendar', [
        ['martes', 'MAR-tehs', 'Tuesday'], ['miércoles', 'MYEHR-koh-lehs', 'Wednesday'],
        ['jueves', 'HWEH-behs', 'Thursday'], ['viernes', 'BYEHR-nehs', 'Friday'],
        ['sábado', 'SAH-bah-doh', 'Saturday'], ['febrero', 'feh-BREH-roh', 'February'],
        ['marzo', 'MAR-soh', 'March'], ['abril', 'ah-BREEL', 'April'],
        ['mayo', 'MAH-yoh', 'May'], ['junio', 'HOO-nyoh', 'June']
      ]),
      mk('num3', 'Numbers: bigger', 'Hundreds and ordinals', [
        ['doscientos', 'dohs-SYEHN-tohs', 'two hundred'],
        ['trescientos', 'trehs-SYEHN-tohs', 'three hundred'],
        ['quinientos', 'kee-NYEHN-tohs', 'five hundred'],
        ['millón', 'mee-YOHN', 'million'], ['primero', 'pree-MEH-roh', 'first'],
        ['segundo', 'seh-GOON-doh', 'second'], ['tercero', 'tehr-SEH-roh', 'third'],
        ['último', 'OOL-tee-moh', 'last']
      ]),
      mk('questions', 'Question phrases', 'Ask your way around', [
        ['¿cómo se dice?', 'KOH-moh seh DEE-seh', 'how do you say it?'],
        ['¿qué significa?', 'keh seeg-NEE-fee-kah', 'what does it mean?'],
        ['¿puede repetir?', 'PWEH-deh reh-peh-TEER', 'can you repeat?'],
        ['¿habla inglés?', 'AH-blah een-GLEHS', 'do you speak English?'],
        ['¿a qué hora?', 'ah keh OH-rah', 'at what time?'],
        ['¿cuántos años tienes?', 'KWAHN-tohs AH-nyohs TYEH-nehs', 'how old are you?'],
        ['¿de dónde eres?', 'deh DOHN-deh EH-rehs', 'where are you from?'],
        ['¿por qué no?', 'por keh noh', 'why not?'],
        ['¿qué hora es?', 'keh OH-rah ehs', 'what time is it?'],
        ['¿me puede ayudar?', 'meh PWEH-deh ah-yoo-DAR', 'can you help me?']
      ]),
      mk('emotions', 'Feelings', 'How you feel', [
        ['feliz', 'feh-LEES', 'happy'], ['triste', 'TREES-teh', 'sad'],
        ['cansado', 'kahn-SAH-doh', 'tired'], ['enfadado', 'ehn-fah-DAH-doh', 'angry'],
        ['nervioso', 'nehr-BYOH-soh', 'nervous'], ['aburrido', 'ah-boo-RREE-doh', 'bored'],
        ['tranquilo', 'trahn-KEE-loh', 'calm'], ['orgulloso', 'ohr-goo-YOH-soh', 'proud'],
        ['asustado', 'ah-soos-TAH-doh', 'scared'], ['sorprendido', 'sohr-prehn-DEE-doh', 'surprised']
      ]),
      mk('nature', 'Nature and seasons', 'Outdoors and weather', [
        ['primavera', 'pree-mah-BEH-rah', 'spring'], ['otoño', 'oh-TOH-nyoh', 'autumn'],
        ['invierno', 'een-BYEHR-noh', 'winter'], ['nube', 'NOO-beh', 'cloud'],
        ['tormenta', 'tohr-MEHN-tah', 'storm'], ['niebla', 'NYEH-blah', 'fog'],
        ['hielo', 'YEH-loh', 'ice'], ['calor', 'kah-LOHR', 'heat'],
        ['flor', 'flohr', 'flower'], ['río', 'REE-oh', 'river'],
        ['montaña', 'mohn-TAH-nyah', 'mountain']
      ]),
      mk('routine', 'Daily routine', 'A day in verbs', [
        ['levantarse', 'leh-bahn-TAR-seh', 'to get up'],
        ['ducharse', 'doo-CHAR-seh', 'to shower'],
        ['desayunar', 'deh-sah-yoo-NAR', 'to have breakfast'],
        ['almorzar', 'ahl-mohr-SAR', 'to have lunch'],
        ['cenar', 'seh-NAR', 'to have dinner'],
        ['acostarse', 'ah-kohs-TAR-seh', 'to go to bed'],
        ['dormir', 'dohr-MEER', 'to sleep'],
        ['despertarse', 'dehs-pehr-TAR-seh', 'to wake up'],
        ['volver', 'bohl-BEHR', 'to return'],
        ['trabajar', 'trah-bah-HAR', 'to work']
      ]),
      mk('tener', 'Expressions with tener', 'To be, said with to have', [
        ['tengo hambre', 'TEHN-goh AHM-breh', 'I am hungry'],
        ['tengo sed', 'TEHN-goh sehd', 'I am thirsty'],
        ['tengo frío', 'TEHN-goh FREE-oh', 'I am cold'],
        ['tengo calor', 'TEHN-goh kah-LOHR', 'I am hot'],
        ['tengo sueño', 'TEHN-goh SWEH-nyoh', 'I am sleepy'],
        ['tengo miedo', 'TEHN-goh MYEH-doh', 'I am afraid'],
        ['tengo prisa', 'TEHN-goh PREE-sah', 'I am in a hurry'],
        ['tengo razón', 'TEHN-goh rah-SOHN', 'I am right']
      ]),
      mk('falsefriends', 'False friends', 'Looks familiar, means something else', [
        ['embarazada', 'ehm-bah-rah-SAH-dah', 'pregnant'],
        ['actual', 'ahk-TWAHL', 'current'],
        ['librería', 'lee-breh-REE-ah', 'bookshop'],
        ['éxito', 'EHK-see-toh', 'success'],
        ['asistir', 'ah-sees-TEER', 'to attend'],
        ['largo', 'LAR-goh', 'long'],
        ['vaso', 'BAH-soh', 'drinking glass'],
        ['sopa', 'SOH-pah', 'soup']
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
      ]),
      mk('cases', 'The four cases', 'Why der becomes den', [
        ['Nominativ', '', 'the subject case: der Mann'],
        ['Akkusativ', '', 'the direct object case: den Mann'],
        ['Dativ', '', 'the indirect object case: dem Mann'],
        ['Genitiv', '', 'the possessive case: des Mannes'],
        ['der', '', 'masculine nominative article'],
        ['den', '', 'masculine accusative article'],
        ['dem', '', 'masculine dative article'],
        ['des', '', 'masculine genitive article']
      ]),
      mk('pron', 'Pronouns', 'I, you, he and the rest', [
        ['ich', '', 'I'], ['du', '', 'you (informal)'], ['er', '', 'he'], ['sie', '', 'she'],
        ['es', '', 'it'], ['wir', '', 'we'], ['ihr', '', 'you all'], ['sie', '', 'they'],
        ['Sie', '', 'you (formal)'], ['mich', '', 'me']
      ]),
      mk('verbpres', 'Present tense', 'Regular endings', [
        ['mache', '', 'I do'], ['machst', '', 'you do'], ['macht', '', 'he does'],
        ['machen', '', 'we do'], ['arbeite', '', 'I work'], ['arbeitest', '', 'you work'],
        ['spielt', '', 'he plays'], ['lernt', '', 'she learns'],
        ['wohne', '', 'I live'], ['kommen', '', 'we come']
      ]),
      mk('separable', 'Separable verbs', 'Prefixes that jump to the end', [
        ['aufstehen', '', 'to get up'], ['einkaufen', '', 'to shop'],
        ['anfangen', '', 'to begin'], ['mitkommen', '', 'to come along'],
        ['fernsehen', '', 'to watch TV'], ['zumachen', '', 'to close'],
        ['anrufen', '', 'to call'], ['einladen', '', 'to invite'],
        ['aufräumen', '', 'to tidy up'], ['zurückkommen', '', 'to come back']
      ]),
      mk('modal', 'Modal verbs', 'Permission, duty and wish', [
        ['können', '', 'can, to be able to'], ['müssen', '', 'must, to have to'],
        ['wollen', '', 'to want'], ['sollen', '', 'should, ought to'],
        ['dürfen', '', 'may, to be allowed to'], ['mögen', '', 'to like'],
        ['möchte', '', 'would like'], ['kann', '', 'can (I or he)']
      ]),
      mk('past', 'Past and perfect', 'Saying what already happened', [
        ['war', '', 'was'], ['hatte', '', 'had'], ['ging', '', 'went'], ['kam', '', 'came'],
        ['sah', '', 'saw'], ['sagte', '', 'said'], ['bin gegangen', '', 'I have gone'],
        ['habe gemacht', '', 'I have done'], ['hat gesehen', '', 'he has seen'],
        ['sind gefahren', '', 'we have driven']
      ]),
      mk('num3', 'Numbers: big and ordinal', 'Hundreds and positions', [
        ['zweihundert', '', 'two hundred'], ['dreihundert', '', 'three hundred'],
        ['tausend', '', 'thousand'], ['Million', '', 'million'],
        ['erste', '', 'first'], ['zweite', '', 'second'],
        ['dritte', '', 'third'], ['letzte', '', 'last']
      ]),
      mk('school', 'School and work', 'Study and the office', [
        ['Schule', 'SHOO-leh', 'school'], ['Lehrer', 'LAY-rehr', 'teacher'],
        ['Schüler', 'SHUE-lehr', 'pupil'], ['Buch', 'bookh', 'book'],
        ['Aufgabe', 'OWF-gah-beh', 'task'], ['Büro', 'bue-ROH', 'office'],
        ['Arbeit', 'AR-bite', 'work'], ['Kollege', 'koh-LAY-geh', 'colleague'],
        ['Chef', 'shef', 'boss'], ['Geld', 'gelt', 'money']
      ]),
      mk('house', 'House and home', 'Rooms and furniture', [
        ['Haus', 'hows', 'house'], ['Tür', 'tuer', 'door'], ['Fenster', 'FEN-ster', 'window'],
        ['Küche', 'KUE-kheh', 'kitchen'], ['Bad', 'baht', 'bathroom'], ['Bett', 'bet', 'bed'],
        ['Tisch', 'tish', 'table'], ['Stuhl', 'shtool', 'chair'],
        ['Schlüssel', 'SHLUE-sel', 'key'], ['Garten', 'GAR-ten', 'garden']
      ]),
      mk('transport', 'Travel and transport', 'Getting from here to there', [
        ['Auto', 'OW-toh', 'car'], ['Zug', 'tsook', 'train'], ['Bus', 'boos', 'bus'],
        ['Flugzeug', 'FLOOK-tsoyk', 'plane'], ['Fahrrad', 'FAHR-raht', 'bicycle'],
        ['Bahnhof', 'BAHN-hohf', 'station'], ['Fahrkarte', 'FAHR-kar-teh', 'ticket'],
        ['Reise', 'RYE-zeh', 'trip'], ['Koffer', 'KOF-fer', 'suitcase'],
        ['Karte', 'KAR-teh', 'map or card']
      ]),
      mk('months', 'Days and months', 'The rest of the calendar', [
        ['Dienstag', 'DEENS-tahk', 'Tuesday'], ['Mittwoch', 'MIT-vokh', 'Wednesday'],
        ['Donnerstag', 'DON-ners-tahk', 'Thursday'], ['Freitag', 'FRY-tahk', 'Friday'],
        ['Samstag', 'ZAHMS-tahk', 'Saturday'], ['Januar', 'YAH-noo-ar', 'January'],
        ['Februar', 'FAY-broo-ar', 'February'], ['März', 'mairts', 'March'],
        ['April', 'ah-PRIL', 'April'], ['Mai', 'my', 'May']
      ]),
      mk('prep', 'Prepositions', 'Small words that place things', [
        ['in', 'in', 'in'], ['auf', 'owf', 'on'], ['unter', 'OON-ter', 'under'],
        ['über', 'UE-ber', 'over or about'], ['mit', 'mit', 'with'],
        ['ohne', 'OH-neh', 'without'], ['für', 'fuer', 'for'],
        ['gegen', 'GAY-gen', 'against'], ['zwischen', 'TSVISH-en', 'between'],
        ['nach', 'nahkh', 'after or to']
      ]),
      mk('food2', 'Food and meals', 'At the table', [
        ['Frühstück', 'FRUE-shtuek', 'breakfast'],
        ['Mittagessen', 'MIT-tahk-es-en', 'lunch'],
        ['Abendessen', 'AH-bent-es-en', 'dinner'], ['Suppe', 'ZOOP-peh', 'soup'],
        ['Käse', 'KAY-zeh', 'cheese'], ['Butter', 'BOOT-ter', 'butter'],
        ['Zwiebel', 'TSVEE-bel', 'onion'], ['Kartoffel', 'kar-TOF-fel', 'potato'],
        ['Gemüse', 'geh-MUE-zeh', 'vegetables'], ['Obst', 'ohpst', 'fruit']
      ]),
      mk('feelings', 'Feelings and health', 'How you feel', [
        ['glücklich', 'GLUEK-likh', 'happy'], ['traurig', 'TROW-rikh', 'sad'],
        ['müde', 'MUE-deh', 'tired'], ['wütend', 'VUE-tent', 'angry'],
        ['nervös', 'ner-VUES', 'nervous'], ['ruhig', 'ROO-ikh', 'calm'],
        ['krank', 'krahnk', 'ill'], ['gesund', 'geh-ZOONT', 'healthy'],
        ['Hunger', 'HOONG-er', 'hunger'], ['Durst', 'doorst', 'thirst']
      ]),
      mk('plurals', 'Plurals', 'Die Häuser, die Kinder', [
        ['die Häuser', 'dee HOY-zer', 'the houses'],
        ['die Kinder', 'dee KIN-der', 'the children'],
        ['die Frauen', 'dee FROW-en', 'the women'],
        ['die Männer', 'dee MEN-ner', 'the men'],
        ['die Bücher', 'dee BUE-kher', 'the books'],
        ['die Autos', 'dee OW-tohs', 'the cars'],
        ['die Städte', 'dee SHTET-teh', 'the cities'],
        ['die Leute', 'dee LOY-teh', 'the people']
      ]),
      mk('falsefriends', 'False friends', 'Looks familiar, means something else', [
        ['bekommen', '', 'to receive'], ['Gift', '', 'poison'], ['Chef', '', 'boss'],
        ['Handy', '', 'mobile phone'], ['bald', '', 'soon'], ['See', '', 'lake'],
        ['Mist', '', 'manure'], ['Rat', '', 'advice']
      ])
    ]
  },

  /* For people who already speak English: the terms of English grammar,
     spelling and usage, each matched with a plain-language explanation. */
  en: {
    name: 'English', label: 'English', voice: 'en-US', sample: 'Hello',
    units: [
      mk('speech', 'Parts of speech', 'The jobs words do', [
        ['noun', '', 'a person, place, thing or idea'], ['verb', '', 'an action or a state of being'],
        ['adjective', '', 'describes a noun'], ['adverb', '', 'describes a verb, adjective or adverb'],
        ['pronoun', '', 'stands in for a noun'], ['preposition', '', 'links a noun to time, place or direction'],
        ['conjunction', '', 'joins words, phrases or clauses'],
        ['determiner', '', 'introduces a noun: the, a, this, some'],
        ['interjection', '', 'a sudden word: oh, wow, oops']
      ]),
      mk('nouns', 'Nouns', 'Types of naming words', [
        ['common noun', '', 'a general name: city, dog, book'],
        ['proper noun', '', 'a specific name, always capitalised: Paris'],
        ['countable noun', '', 'has a plural: one book, two books'],
        ['uncountable noun', '', 'no plural: water, advice, music'],
        ['collective noun', '', 'names a group: team, flock, family'],
        ['abstract noun', '', 'an idea or feeling: love, freedom'],
        ['concrete noun', '', 'something you can touch: table, rain'],
        ["possessive noun", '', "shows ownership with an apostrophe: Ana's"]
      ]),
      mk('verbs', 'Verbs', 'Action and helper words', [
        ['main verb', '', 'carries the meaning of the sentence'],
        ['auxiliary verb', '', 'helps the main verb: be, have, do'],
        ['modal verb', '', 'shows possibility or duty: can, must'],
        ['infinitive', '', 'the base form with to: to run'],
        ['gerund', '', 'an -ing verb used as a noun: swimming'],
        ['participle', '', 'verb form used with have or as an adjective'],
        ['past tense', '', 'happened before now: walked'],
        ['present tense', '', 'happens now or is always true'],
        ['future tense', '', 'will happen: will walk'],
        ['imperative', '', 'a command: sit down']
      ]),
      mk('pronouns', 'Pronouns', 'Words that stand in for nouns', [
        ['subject pronoun', '', 'does the action: I, you, he, she'],
        ['object pronoun', '', 'receives the action: me, him, us'],
        ['possessive adjective', '', 'shows ownership before a noun: my, your'],
        ['possessive pronoun', '', 'shows ownership alone: mine, yours'],
        ['reflexive pronoun', '', 'refers back to the subject: myself'],
        ['relative pronoun', '', 'starts a describing clause: who, which'],
        ['demonstrative pronoun', '', 'points at something: this, those'],
        ['interrogative pronoun', '', 'asks a question: who, what, which']
      ]),
      mk('adjectives', 'Adjectives', 'Describing words', [
        ['comparative', '', 'compares two: bigger, more useful'],
        ['superlative', '', 'compares three or more: biggest'],
        ['irregular comparison', '', 'changes form: good, better, best'],
        ['article', '', 'the, a or an before a noun'],
        ['predicate adjective', '', 'comes after a linking verb: the sky is blue'],
        ['order of adjectives', '', 'opinion before size before colour'],
        ['proper adjective', '', 'made from a name: French, Victorian'],
        ['compound adjective', '', 'joined with a hyphen: well-known']
      ]),
      mk('adverbs', 'Adverbs', 'How, when and where', [
        ['adverb of manner', '', 'how: quickly, carefully'],
        ['adverb of time', '', 'when: yesterday, soon'],
        ['adverb of place', '', 'where: here, outside'],
        ['adverb of frequency', '', 'how often: always, rarely'],
        ['adverb of degree', '', 'how much: very, almost'],
        ['conjunctive adverb', '', 'joins ideas across sentences: however'],
        ['comparative adverb', '', 'compares with -er or more: faster'],
        ['flat adverb', '', 'same form as the adjective: drive fast']
      ]),
      mk('sentence', 'Sentence parts', 'The pieces of a sentence', [
        ['subject', '', 'who or what the sentence is about'],
        ['predicate', '', 'the verb and what follows it'],
        ['object', '', 'receives the action of the verb'],
        ['indirect object', '', 'the person who receives the thing'],
        ['complement', '', 'completes the meaning: she is a doctor'],
        ['phrase', '', 'a group of words without a subject and verb'],
        ['clause', '', 'a group of words with a subject and verb'],
        ['independent clause', '', 'a clause that can stand alone'],
        ['dependent clause', '', 'a clause that cannot stand alone'],
        ['modifier', '', 'a word that adds detail to another']
      ]),
      mk('types', 'Sentence types', 'Four shapes, four jobs', [
        ['simple sentence', '', 'one independent clause'],
        ['compound sentence', '', 'two clauses joined by and, but or so'],
        ['complex sentence', '', 'one main clause and one dependent clause'],
        ['compound-complex sentence', '', 'two main clauses plus a dependent one'],
        ['declarative sentence', '', 'a statement: the door is open'],
        ['interrogative sentence', '', 'a question: where are you?'],
        ['imperative sentence', '', 'a command: close the door'],
        ['exclamatory sentence', '', 'a strong statement: what a day!']
      ]),
      mk('fragments', 'Fragments and run-ons', 'Fixing broken sentences', [
        ['sentence fragment', '', 'missing a subject, verb or complete thought'],
        ['run-on sentence', '', 'two sentences with no proper join'],
        ['comma splice', '', 'two clauses joined by only a comma'],
        ['fused sentence', '', 'two clauses with no punctuation at all'],
        ['dangling modifier', '', 'describes a word that is not there'],
        ['misplaced modifier', '', 'sits too far from the word it describes']
      ]),
      mk('punct', 'Punctuation', 'Marks that shape a sentence', [
        ['full stop', '', 'ends a statement'],
        ['comma', '', 'separates parts of a sentence'],
        ['question mark', '', 'ends a direct question'],
        ['exclamation mark', '', 'shows strong feeling'],
        ['apostrophe', '', 'marks a contraction or a possessive'],
        ['colon', '', 'introduces a list or an explanation'],
        ['semicolon', '', 'joins two related clauses'],
        ['hyphen', '', 'joins words: well-known'],
        ['dash', '', 'adds a break or an afterthought'],
        ['quotation marks', '', 'wrap the exact words someone said']
      ]),
      mk('tenses', 'Verb tenses', 'Ways to place an action in time', [
        ['simple present', '', 'I walk every day'],
        ['present continuous', '', 'I am walking now'],
        ['present perfect', '', 'I have walked already'],
        ['present perfect continuous', '', 'I have been walking for an hour'],
        ['simple past', '', 'I walked yesterday'],
        ['past continuous', '', 'I was walking when it rained'],
        ['past perfect', '', 'I had walked before it rained'],
        ['past perfect continuous', '', 'I had been walking for an hour'],
        ['simple future', '', 'I will walk tomorrow'],
        ['future perfect', '', 'I will have walked by then']
      ]),
      mk('agreement', 'Agreement', 'Making words match', [
        ['subject-verb agreement', '', 'the verb matches the subject in number'],
        ['singular subject', '', 'takes a singular verb: she runs'],
        ['compound subject', '', 'joined by and, takes a plural verb'],
        ['collective noun agreement', '', 'a group noun can take a singular verb'],
        ['indefinite pronoun agreement', '', 'everyone and each take a singular verb'],
        ['pronoun-antecedent agreement', '', 'a pronoun matches the noun it replaces'],
        ['singular they', '', 'they for one person of unknown gender'],
        ['inversion', '', 'verb before subject: here comes the bus']
      ]),
      mk('voice', 'Voice and mood', 'How the verb frames the action', [
        ['active voice', '', 'the subject does the action'],
        ['passive voice', '', 'the subject receives the action'],
        ['indicative mood', '', 'states a fact or asks a question'],
        ['imperative mood', '', 'gives a command'],
        ['subjunctive mood', '', 'shows a wish or a hypothetical: if I were'],
        ['conditional mood', '', 'depends on something else: I would go'],
        ['direct speech', '', 'the exact words in quotation marks'],
        ['reported speech', '', "someone's words retold without quotes"]
      ]),
      mk('conditionals', 'Conditionals', 'If sentences', [
        ['zero conditional', '', 'always true: if you heat ice, it melts'],
        ['first conditional', '', 'a real future possibility: if it rains, I will stay'],
        ['second conditional', '', 'an unlikely present: if I were rich'],
        ['third conditional', '', 'an imagined past: if I had known'],
        ['mixed conditional', '', 'a past cause with a present result'],
        ['unless', '', 'means if not']
      ]),
      mk('spelling', 'Spelling rules', 'Patterns worth knowing', [
        ['i before e', '', 'believe, field - except after c'],
        ['silent e', '', 'makes the vowel long: mad becomes made'],
        ['dropping the e', '', 'make + ing becomes making'],
        ['double the consonant', '', 'run + ing becomes running'],
        ['y to i', '', 'carry + ed becomes carried'],
        ['-s or -es', '', 'watch becomes watches after ch, sh, s, x'],
        ['-ly', '', 'quick becomes quickly'],
        ['-tion', '', 'act becomes action'],
        ['-ful', '', 'care becomes careful, with one l'],
        ['irregular plural', '', 'child becomes children']
      ]),
      mk('confusions', 'Tricky pairs', 'Words people mix up', [
        ["it's", '', 'short for it is or it has'],
        ['its', '', 'belonging to it'],
        ["you're", '', 'short for you are'],
        ['your', '', 'belonging to you'],
        ["they're", '', 'short for they are'],
        ['their', '', 'belonging to them'],
        ['there', '', 'a place, or there is'],
        ['whose', '', 'belonging to whom'],
        ["who's", '', 'short for who is'],
        ['fewer', '', 'for things you can count'],
        ['less', '', 'for amounts you cannot count']
      ]),
      mk('register', 'Formal and informal', 'Choosing the right tone', [
        ['contraction', '', "two words shortened: don't"],
        ['phrasal verb', '', 'verb plus particle: give up'],
        ['colloquial', '', 'everyday spoken wording'],
        ['formal register', '', 'careful, impersonal language'],
        ['informal register', '', 'relaxed language for friends'],
        ['euphemism', '', 'a softer word for a harsh idea'],
        ['cliche', '', 'an overused phrase'],
        ['jargon', '', 'specialist words for one field']
      ]),
      mk('building', 'Word building', 'How words are made', [
        ['prefix', '', 'added to the front: un- in unhappy'],
        ['suffix', '', 'added to the end: -ness in kindness'],
        ['root word', '', 'the base that carries the meaning'],
        ['compound word', '', 'two words joined: sunflower'],
        ['homophone', '', 'sounds the same, spelled differently'],
        ['homonym', '', 'same spelling or sound, different meaning'],
        ['synonym', '', 'a word with the same meaning'],
        ['antonym', '', 'a word with the opposite meaning']
      ]),
      mk('irregular', 'Irregular verbs', 'The forms you have to learn', [
        ['went', '', 'past tense of go'], ['gone', '', 'past participle of go'],
        ['saw', '', 'past tense of see'], ['seen', '', 'past participle of see'],
        ['took', '', 'past tense of take'], ['taken', '', 'past participle of take'],
        ['wrote', '', 'past tense of write'], ['written', '', 'past participle of write'],
        ['spoke', '', 'past tense of speak'], ['spoken', '', 'past participle of speak']
      ]),
      mk('verbforms', 'Verb forms', 'The shapes a verb can take', [
        ['base form', '', 'the plain verb: walk'],
        ['-ing form', '', 'walking, used for the continuous tenses'],
        ['past form', '', 'walked, used for the simple past'],
        ['past participle', '', 'walked, used with have and be'],
        ['regular verb', '', 'takes -ed: walk, walked'],
        ['irregular verb', '', 'changes form: go, went, gone'],
        ['transitive verb', '', 'takes an object: I read a book'],
        ['intransitive verb', '', 'takes no object: she sleeps'],
        ['linking verb', '', 'joins a subject to a description: is, seems'],
        ['helping verb', '', 'another name for an auxiliary verb']
      ]),
      mk('verbals', 'Verbals', 'Verb forms doing another job', [
        ['gerund phrase', '', 'a gerund with its object: eating cake'],
        ['infinitive phrase', '', 'to run fast, used as one unit'],
        ['participial phrase', '', 'a participle with its object: tired of waiting'],
        ['split infinitive', '', 'to boldly go, with an adverb inside'],
        ['dangling participle', '', 'opens a sentence but names the wrong subject'],
        ['absolute phrase', '', 'a noun plus a modifier: the work done'],
        ['verbal', '', 'a verb form used as another part of speech'],
        ['appositive', '', 'a noun that renames the one beside it']
      ]),
      mk('clauses', 'Clauses', 'Groups of words with a subject and verb', [
        ['main clause', '', 'can stand alone as a sentence'],
        ['subordinate clause', '', 'cannot stand alone: when it rained'],
        ['noun clause', '', 'acts as a noun: what she said'],
        ['adjective clause', '', 'describes a noun: the book that I read'],
        ['adverb clause', '', 'gives time, reason or condition: because it rained'],
        ['relative clause', '', 'starts with who, which or that'],
        ['restrictive clause', '', 'cannot be left out without changing the meaning'],
        ['non-restrictive clause', '', 'extra detail, set off with commas'],
        ['elliptical clause', '', 'a clause with words left out: when ready'],
        ['clause boundary', '', 'where one clause ends and another begins']
      ]),
      mk('parallelism', 'Parallelism', 'Keeping lists in step', [
        ['parallel structure', '', 'items in a list share the same form'],
        ['faulty parallelism', '', 'mixing forms: running, jumping, to swim'],
        ['correlative conjunctions', '', 'either/or, neither/nor, not only/but also'],
        ['parallel comparison', '', 'compare like with like: than I am'],
        ['parallel list', '', 'every list item in the same form'],
        ['tense consistency', '', 'keep one tense for events at the same time'],
        ['parallel infinitive', '', 'to read and to write, not to read and writing'],
        ['pronoun consistency', '', 'stay with you or one, not both']
      ]),
      mk('transitions', 'Transitions', 'Linking one idea to the next', [
        ['however', '', 'introduces a contrast'],
        ['therefore', '', 'introduces a result'],
        ['moreover', '', 'adds a stronger point'],
        ['nevertheless', '', 'concedes a point but keeps the claim'],
        ['consequently', '', 'as a result'],
        ['in contrast', '', 'shows a difference'],
        ['for example', '', 'introduces an illustration'],
        ['in conclusion', '', 'marks the end of the argument'],
        ['meanwhile', '', 'at the same time'],
        ['thus', '', 'in this way, or so'],
        ['admittedly', '', 'grants a point before answering it'],
        ['similarly', '', 'shows a likeness']
      ]),
      mk('essay', 'Essay structure', 'How an argument is built', [
        ['thesis statement', '', 'the main claim of the piece'],
        ['topic sentence', '', 'states the point of a paragraph'],
        ['supporting evidence', '', 'facts or examples that back a claim'],
        ['introduction', '', 'opens the piece and states the claim'],
        ['body paragraph', '', 'develops one point with evidence'],
        ['conclusion', '', 'closes the argument and looks outward'],
        ['counterargument', '', 'the opposing view'],
        ['rebuttal', '', 'the answer to a counterargument'],
        ['outline', '', 'the plan of a piece before writing'],
        ['transition sentence', '', 'links one paragraph to the next']
      ]),
      mk('paragraph', 'Paragraph craft', 'One idea, well developed', [
        ['unity', '', 'everything in the paragraph serves one idea'],
        ['coherence', '', 'sentences connect in a sensible order'],
        ['cohesion', '', 'words and pronouns hold the text together'],
        ['supporting sentence', '', 'adds evidence to a topic sentence'],
        ['concluding sentence', '', 'closes the paragraph and points ahead'],
        ['paragraph break', '', 'starts a new block for a new idea'],
        ['signposting', '', 'words that say where the text is going'],
        ['development', '', 'detail that turns a claim into an argument']
      ]),
      mk('argument', 'Argument and rhetoric', 'Persuading with reasons', [
        ['claim', '', 'the statement being argued for'],
        ['evidence', '', 'material that supports a claim'],
        ['warrant', '', 'the reasoning that links evidence to claim'],
        ['ethos', '', "an appeal based on the writer's character"],
        ['pathos', '', 'an appeal to emotion'],
        ['logos', '', 'an appeal to logic'],
        ['logical fallacy', '', 'a flaw in reasoning'],
        ['straw man', '', 'attacking a weaker version of the other view'],
        ['ad hominem', '', 'attacking the person, not the argument'],
        ['false dilemma', '', 'offering two options when more exist'],
        ['slippery slope', '', 'claiming one step must lead to disaster'],
        ['appeal to authority', '', 'trusting a name instead of evidence']
      ]),
      mk('editing', 'Editing and proofreading', 'Getting a draft ready', [
        ['proofread', '', 'check a text for small errors'],
        ['copy-edit', '', 'fix grammar, punctuation and style'],
        ['revise', '', 'reshape the content and structure'],
        ['draft', '', 'an early version of a text'],
        ['typo', '', 'a typing mistake'],
        ['consistency', '', 'the same spelling and style throughout'],
        ['clarity', '', 'easy for the reader to understand'],
        ['brevity', '', 'using few words well'],
        ['tone', '', 'the attitude the writing shows'],
        ['audience', '', 'the people the text is written for']
      ]),
      mk('figurative', 'Figurative language', 'Saying more than the literal words', [
        ['metaphor', '', 'a direct comparison: the world is a stage'],
        ['simile', '', 'a comparison with like or as'],
        ['personification', '', 'giving human qualities to a thing'],
        ['hyperbole', '', 'deliberate exaggeration'],
        ['understatement', '', 'saying less than is true, for effect'],
        ['irony', '', 'a gap between what is said and meant'],
        ['sarcasm', '', 'irony meant to mock'],
        ['oxymoron', '', 'two opposite words together: deafening silence'],
        ['paradox', '', 'a statement that seems to contradict itself'],
        ['idiom', '', 'a phrase with a non-literal meaning'],
        ['pun', '', 'a play on two meanings or sounds'],
        ['allusion', '', 'a passing reference to another text']
      ]),
      mk('sound', 'Sound devices', 'How writing sounds', [
        ['alliteration', '', 'repeated first consonants: safe and sound'],
        ['assonance', '', 'repeated vowel sounds'],
        ['consonance', '', 'repeated consonants, not at the start'],
        ['onomatopoeia', '', 'a word that imitates a sound: buzz'],
        ['rhyme', '', 'matching sounds at the ends of words'],
        ['rhythm', '', 'the beat of a sentence or line'],
        ['meter', '', 'a measured pattern of stressed beats'],
        ['repetition', '', 'saying a word or phrase again for effect'],
        ['anaphora', '', 'repeating the opening of several clauses'],
        ['enjambment', '', 'a line that runs on without a pause']
      ]),
      mk('roots', 'Latin and Greek roots', 'The parts inside long words', [
        ['bene', '', 'root meaning good: benefit'],
        ['mal', '', 'root meaning bad: malice'],
        ['cred', '', 'root meaning believe: credible'],
        ['dict', '', 'root meaning say: predict'],
        ['duc', '', 'root meaning lead: conduct'],
        ['ject', '', 'root meaning throw: reject'],
        ['mit', '', 'root meaning send: transmit'],
        ['port', '', 'root meaning carry: portable'],
        ['scrib', '', 'root meaning write: describe'],
        ['spect', '', 'root meaning look: inspect'],
        ['tract', '', 'root meaning pull: attract'],
        ['vert', '', 'root meaning turn: convert']
      ]),
      mk('prefixes', 'Prefixes', 'Meaning at the front', [
        ['un', '', 'not: unhappy'], ['re', '', 'again: rewrite'], ['pre', '', 'before: preview'],
        ['dis', '', 'opposite of: disagree'], ['mis', '', 'wrongly: misunderstand'],
        ['sub', '', 'under: submarine'], ['inter', '', 'between: international'],
        ['trans', '', 'across: transport'], ['anti', '', 'against: antibiotic'],
        ['auto', '', 'self: automatic'], ['mono', '', 'one: monotone'],
        ['poly', '', 'many: polygon']
      ]),
      mk('suffixes', 'Suffixes', 'Meaning at the end', [
        ['able', '', 'can be done: readable'], ['tion', '', 'the act or result: creation'],
        ['ment', '', 'the act or result: movement'], ['ness', '', 'the state of being: kindness'],
        ['ity', '', 'the state of being: clarity'], ['ous', '', 'full of: dangerous'],
        ['ive', '', 'tending to: creative'], ['less', '', 'without: homeless'],
        ['ship', '', 'the state of: friendship'], ['ward', '', 'in the direction of: forward'],
        ['ise', '', 'British verb ending: organise'], ['ize', '', 'US verb ending: organize']
      ]),
      mk('misspelled', 'Commonly misspelled words', 'Traps worth memorising', [
        ['accommodate', '', 'two c, two m'], ['separate', '', 'there is a rat in the middle'],
        ['definitely', '', 'no a in the middle'], ['necessary', '', 'one c, two s'],
        ['occurrence', '', 'two c, two r'], ['recommend', '', 'one c, two m'],
        ['embarrass', '', 'two r, two s'], ['rhythm', '', 'no ordinary vowel before th'],
        ['conscience', '', 'science at the end'], ['privilege', '', 'ends in -lege'],
        ['noticeable', '', 'keeps the e before -able'], ['harass', '', 'one r, two s']
      ]),
      mk('variants', 'British and American spelling', 'Same word, two spellings', [
        ['colour', '', 'US spelling: color'], ['centre', '', 'US spelling: center'],
        ['organise', '', 'US spelling: organize'], ['travelled', '', 'US spelling: traveled'],
        ['defence', '', 'US spelling: defense'], ['licence', '', 'US noun; the verb is license'],
        ['programme', '', 'US spelling: program'], ['grey', '', 'US spelling: gray']
      ]),
      mk('strongverbs', 'Vocabulary: strong verbs', 'Verbs that carry weight', [
        ['examine', '', 'look at something closely'], ['construct', '', 'build or put together'],
        ['establish', '', 'set up firmly'], ['maintain', '', 'keep in the same state'],
        ['reveal', '', 'make known'], ['achieve', '', 'reach a goal'],
        ['consider', '', 'think about carefully'], ['determine', '', 'decide or find out exactly'],
        ['improve', '', 'make better'], ['reduce', '', 'make smaller']
      ]),
      mk('precise', 'Vocabulary: precise adjectives', 'Words for exact meaning', [
        ['meticulous', '', 'very careful about detail'], ['reluctant', '', 'unwilling to do something'],
        ['ambiguous', '', 'open to more than one meaning'], ['inevitable', '', 'certain to happen'],
        ['concise', '', 'short and clear'], ['redundant', '', 'no longer needed, or needlessly repeated'],
        ['plausible', '', 'seeming believable'], ['adverse', '', 'unfavourable or harmful'],
        ['lucrative', '', 'bringing in money'], ['tedious', '', 'long and dull']
      ]),
      mk('formalverbs', 'Vocabulary: formal verbs', 'The register of essays', [
        ['obtain', '', 'formal for get'], ['require', '', 'formal for need'],
        ['commence', '', 'formal for begin'], ['terminate', '', 'formal for end'],
        ['demonstrate', '', 'formal for show'], ['assist', '', 'formal for help'],
        ['purchase', '', 'formal for buy'], ['inquire', '', 'formal for ask'],
        ['endeavour', '', 'formal for try'], ['constitute', '', 'formal for make up']
      ]),
      mk('collocations', 'Collocations', 'Words that usually go together', [
        ['make a decision', '', 'not do a decision'], ['take a risk', '', 'not make a risk'],
        ['pay attention', '', 'not give attention'], ['heavy rain', '', 'not strong rain'],
        ['strong coffee', '', 'not powerful coffee'], ['do homework', '', 'not make homework'],
        ['have breakfast', '', 'not take breakfast'], ['keep a promise', '', 'not hold a promise'],
        ['break the rules', '', 'not cut the rules'], ['make a mistake', '', 'not do a mistake']
      ]),
      mk('phrasal', 'Phrasal verbs', 'Verb plus particle', [
        ['give up', '', 'stop trying'], ['put off', '', 'delay'], ['turn down', '', 'reject'],
        ['set up', '', 'arrange or start'], ['break down', '', 'stop working'],
        ['carry out', '', 'perform a task'], ['bring up', '', 'mention, or raise a child'],
        ['call off', '', 'cancel'], ['find out', '', 'discover'],
        ['look after', '', 'take care of'], ['deal with', '', 'handle'],
        ['get rid of', '', 'remove']
      ]),
      mk('idioms', 'Idioms', 'Phrases you cannot read literally', [
        ['under the weather', '', 'feeling ill'], ['break the ice', '', 'start a conversation'],
        ['once in a blue moon', '', 'very rarely'], ['hit the nail on the head', '', 'be exactly right'],
        ['bite the bullet', '', 'accept something unpleasant'],
        ['let the cat out of the bag', '', 'reveal a secret'],
        ['on the same page', '', 'in agreement'], ['up in the air', '', 'undecided'],
        ['in hot water', '', 'in trouble'], ['cut corners', '', 'do something cheaply or badly'],
        ['a piece of cake', '', 'very easy'], ['out of the blue', '', 'suddenly and unexpectedly']
      ]),
      mk('business', 'Business writing', 'Email and workplace English', [
        ['attachment', '', 'a file sent with an email'], ['deadline', '', 'the latest time to finish'],
        ['milestone', '', 'an important checkpoint in a project'],
        ['stakeholder', '', 'anyone affected by a project'],
        ['agenda', '', 'the list of items for a meeting'],
        ['minutes', '', 'the written record of a meeting'],
        ['follow up', '', 'check on something later'], ['enquiry', '', 'a request for information'],
        ['cc', '', 'send a copy to someone else'], ['regards', '', 'a standard email sign-off']
      ]),
      mk('numbers', 'Numbers and dates', 'Reading figures aloud', [
        ['2,000', '', 'two thousand'], ['3rd', '', 'third'], ['1/2', '', 'one half'],
        ['10th', '', 'tenth'], ['1990s', '', 'the nineteen nineties'],
        ['10 a.m.', '', 'ten in the morning'], ['60 mph', '', 'sixty miles per hour'],
        ['5 pounds', '', 'the British currency amount'], ['25%', '', 'twenty-five per cent'],
        ['0.5', '', 'nought point five']
      ]),
      mk('academic', 'Academic vocabulary', 'The words of research', [
        ['hypothesis', '', 'a testable statement to be checked'],
        ['methodology', '', 'the way a study is carried out'],
        ['empirical', '', 'based on observation or data'],
        ['qualitative', '', 'based on words, not numbers'],
        ['quantitative', '', 'based on numbers and measurement'],
        ['correlation', '', 'a link between two things'],
        ['causation', '', 'one thing actually causing another'],
        ['significant', '', 'unlikely to be due to chance'],
        ['bias', '', 'a slant that distorts a result'],
        ['peer review', '', 'checking by other experts']
      ]),
      mk('advancedpunct', 'Advanced punctuation', 'Marks for careful writing', [
        ['serial comma', '', 'the comma before and in a list'],
        ['em dash', '', 'a long dash for a break or aside'],
        ['en dash', '', 'the dash in ranges: 10-20'],
        ['parentheses', '', 'brackets for an aside'],
        ['square brackets', '', 'brackets for an edit inside a quote'],
        ['ellipsis', '', 'three dots for omitted words'],
        ['single quotes', '', 'quotes inside quotes, British style'],
        ['italics for titles', '', 'used for books, films and ships'],
        ['quotation marks for titles', '', 'used for poems and articles'],
        ['list punctuation', '', 'commas or semicolons between list items']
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
