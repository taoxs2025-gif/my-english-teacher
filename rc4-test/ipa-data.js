window.IPA_GROUPS=[{"name": "单元音（含卷舌与弱元音）", "ids": ["ipa-i", "ipa-ih", "ipa-eh", "ipa-ae", "ipa-ah", "ipa-aw", "ipa-uh", "ipa-u", "ipa-strut", "ipa-schwa", "ipa-rhot", "ipa-rweak"]}, {"name": "双元音", "ids": ["ipa-ay", "ipa-ai", "ipa-oi", "ipa-ow", "ipa-au"]}, {"name": "爆破音", "ids": ["ipa-p", "ipa-b", "ipa-t", "ipa-d", "ipa-k", "ipa-g"]}, {"name": "摩擦音", "ids": ["ipa-f", "ipa-v", "ipa-th", "ipa-dh", "ipa-s", "ipa-z", "ipa-sh", "ipa-zh", "ipa-h"]}, {"name": "塞擦音", "ids": ["ipa-ch", "ipa-j"]}, {"name": "鼻音", "ids": ["ipa-m", "ipa-n", "ipa-ng"]}, {"name": "近音与边近音", "ids": ["ipa-l", "ipa-r", "ipa-y", "ipa-w"]}];
window.COURSES.splice(1,0,...[
  {
    "id": "ipa-vowels",
    "name": "元音音标",
    "lessons": [
      {
        "id": "ipa-i",
        "name": "/i/ · see",
        "body": "舌身高而靠前，嘴唇不圆。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "see",
          "seat",
          "sheep"
        ],
        "q": "以下哪个词含有本课的目标音 /i/？",
        "opts": [
          "sit",
          "see"
        ],
        "correct": 1,
        "why": "see 含本课目标音。",
        "ipa": "i"
      },
      {
        "id": "ipa-ih",
        "name": "/ɪ/ · sit",
        "body": "舌位比 /i/ 略低、略后，放松。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "sit",
          "ship",
          "bit"
        ],
        "q": "以下哪个词含有本课的目标音 /ɪ/？",
        "opts": [
          "sit",
          "seat"
        ],
        "correct": 0,
        "why": "sit 含本课目标音。",
        "ipa": "ɪ"
      },
      {
        "id": "ipa-eh",
        "name": "/ɛ/ · bed",
        "body": "舌身在前部、中低位置，嘴唇不圆。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "bed",
          "pen",
          "head"
        ],
        "q": "以下哪个词含有本课的目标音 /ɛ/？",
        "opts": [
          "bad",
          "bed"
        ],
        "correct": 1,
        "why": "bed 含本课目标音。",
        "ipa": "ɛ"
      },
      {
        "id": "ipa-ae",
        "name": "/æ/ · cat",
        "body": "下颌张开，舌身低而靠前。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "cat",
          "bag",
          "map"
        ],
        "q": "以下哪个词含有本课的目标音 /æ/？",
        "opts": [
          "cat",
          "cut"
        ],
        "correct": 0,
        "why": "cat 含本课目标音。",
        "ipa": "æ"
      },
      {
        "id": "ipa-ah",
        "name": "/ɑ/ · hot",
        "body": "下颌张开，舌身低而靠后，嘴唇通常不圆。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "hot",
          "father",
          "cot"
        ],
        "q": "以下哪个词含有本课的目标音 /ɑ/？",
        "opts": [
          "hat",
          "hot"
        ],
        "correct": 1,
        "why": "hot 含本课目标音。",
        "ipa": "ɑ"
      },
      {
        "id": "ipa-aw",
        "name": "/ɔ/ · caught",
        "body": "舌身靠后，嘴唇略圆；部分美式口音与 /ɑ/ 合并。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "caught",
          "law",
          "talk"
        ],
        "q": "以下哪个词含有本课的目标音 /ɔ/？",
        "opts": [
          "caught",
          "cat"
        ],
        "correct": 0,
        "why": "caught 含本课目标音。",
        "ipa": "ɔ"
      },
      {
        "id": "ipa-uh",
        "name": "/ʊ/ · book",
        "body": "舌身较高而靠后，嘴唇轻微收圆。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "book",
          "good",
          "foot"
        ],
        "q": "以下哪个词含有本课的目标音 /ʊ/？",
        "opts": [
          "bead",
          "book"
        ],
        "correct": 1,
        "why": "book 含本课目标音。",
        "ipa": "ʊ"
      },
      {
        "id": "ipa-u",
        "name": "/u/ · food",
        "body": "舌身高，嘴唇收圆；美式舌位可略靠前。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "food",
          "moon",
          "blue"
        ],
        "q": "以下哪个词含有本课的目标音 /u/？",
        "opts": [
          "food",
          "fed"
        ],
        "correct": 0,
        "why": "food 含本课目标音。",
        "ipa": "u"
      },
      {
        "id": "ipa-strut",
        "name": "/ʌ/ · cup",
        "body": "舌身居中或略后，嘴唇放松，通常重读。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "cup",
          "luck",
          "bus"
        ],
        "q": "以下哪个词含有本课的目标音 /ʌ/？",
        "opts": [
          "cap",
          "cup"
        ],
        "correct": 1,
        "why": "cup 含本课目标音。",
        "ipa": "ʌ"
      },
      {
        "id": "ipa-schwa",
        "name": "/ə/ · about",
        "body": "非重读弱元音，舌身居中，短而放松。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "about",
          "sofa",
          "banana"
        ],
        "q": "以下哪个词含有本课的目标音 /ə/？",
        "opts": [
          "about",
          "cat"
        ],
        "correct": 0,
        "why": "about 含本课目标音。",
        "ipa": "ə"
      },
      {
        "id": "ipa-rhot",
        "name": "/ɝ/ · bird",
        "body": "重读卷舌元音，舌尖可抬起或舌身聚拢，不触上腭。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "bird",
          "work",
          "first"
        ],
        "q": "以下哪个词含有本课的目标音 /ɝ/？",
        "opts": [
          "bed",
          "bird"
        ],
        "correct": 1,
        "why": "bird 含本课目标音。",
        "ipa": "ɝ"
      },
      {
        "id": "ipa-rweak",
        "name": "/ɚ/ · teacher",
        "body": "非重读卷舌元音，轻而短。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "teacher",
          "better",
          "mother"
        ],
        "q": "以下哪个词含有本课的目标音 /ɚ/？",
        "opts": [
          "teacher",
          "cat"
        ],
        "correct": 0,
        "why": "teacher 含本课目标音。",
        "ipa": "ɚ"
      },
      {
        "id": "ipa-ay",
        "name": "/eɪ/ · day",
        "body": "从较前的中元音滑向 /ɪ/。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "day",
          "name",
          "late"
        ],
        "q": "以下哪个词含有本课的目标音 /eɪ/？",
        "opts": [
          "dad",
          "day"
        ],
        "correct": 1,
        "why": "day 含本课目标音。",
        "ipa": "eɪ"
      },
      {
        "id": "ipa-ai",
        "name": "/aɪ/ · time",
        "body": "从较低的位置滑向前高元音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "time",
          "my",
          "light"
        ],
        "q": "以下哪个词含有本课的目标音 /aɪ/？",
        "opts": [
          "time",
          "team"
        ],
        "correct": 0,
        "why": "time 含本课目标音。",
        "ipa": "aɪ"
      },
      {
        "id": "ipa-oi",
        "name": "/ɔɪ/ · boy",
        "body": "从较后、圆唇位置滑向前高元音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "boy",
          "coin",
          "toy"
        ],
        "q": "以下哪个词含有本课的目标音 /ɔɪ/？",
        "opts": [
          "bay",
          "boy"
        ],
        "correct": 1,
        "why": "boy 含本课目标音。",
        "ipa": "ɔɪ"
      },
      {
        "id": "ipa-ow",
        "name": "/oʊ/ · go",
        "body": "从中后元音滑向较高的圆唇位置。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "go",
          "home",
          "boat"
        ],
        "q": "以下哪个词含有本课的目标音 /oʊ/？",
        "opts": [
          "go",
          "get"
        ],
        "correct": 0,
        "why": "go 含本课目标音。",
        "ipa": "oʊ"
      },
      {
        "id": "ipa-au",
        "name": "/aʊ/ · now",
        "body": "从低元音滑向较高、较后的圆唇位置。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "now",
          "house",
          "out"
        ],
        "q": "以下哪个词含有本课的目标音 /aʊ/？",
        "opts": [
          "net",
          "now"
        ],
        "correct": 1,
        "why": "now 含本课目标音。",
        "ipa": "aʊ"
      }
    ],
    "overview": "本教材使用 IPA，按通用美式英语常用的17个元音教学条目组织（包含重读与非重读卷舌元音）。不同音系分析会有不同数量。"
  },
  {
    "id": "ipa-consonants",
    "name": "辅音音标",
    "lessons": [
      {
        "id": "ipa-p",
        "name": "/p/ · pen",
        "body": "双唇闭合再释放，清音；重读音节开头常送气。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "pen",
          "top",
          "paper"
        ],
        "q": "以下哪个词含有本课的目标音 /p/？",
        "opts": [
          "ben",
          "pen"
        ],
        "correct": 1,
        "why": "pen 含本课目标音。",
        "ipa": "p"
      },
      {
        "id": "ipa-b",
        "name": "/b/ · bed",
        "body": "双唇闭合再释放，浊音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "bed",
          "cab",
          "baby"
        ],
        "q": "以下哪个词含有本课的目标音 /b/？",
        "opts": [
          "bed",
          "pen"
        ],
        "correct": 0,
        "why": "bed 含本课目标音。",
        "ipa": "b"
      },
      {
        "id": "ipa-t",
        "name": "/t/ · tea",
        "body": "舌尖接触上齿龈再释放，清音；美式某些位置变为闪音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "tea",
          "top",
          "ten"
        ],
        "q": "以下哪个词含有本课的目标音 /t/？",
        "opts": [
          "day",
          "tea"
        ],
        "correct": 1,
        "why": "tea 含本课目标音。",
        "ipa": "t"
      },
      {
        "id": "ipa-d",
        "name": "/d/ · day",
        "body": "舌尖接触上齿龈再释放，浊音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "day",
          "dog",
          "bed"
        ],
        "q": "以下哪个词含有本课的目标音 /d/？",
        "opts": [
          "day",
          "tea"
        ],
        "correct": 0,
        "why": "day 含本课目标音。",
        "ipa": "d"
      },
      {
        "id": "ipa-k",
        "name": "/k/ · cat",
        "body": "舌后部接触软腭再释放，清音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "cat",
          "key",
          "back"
        ],
        "q": "以下哪个词含有本课的目标音 /k/？",
        "opts": [
          "go",
          "cat"
        ],
        "correct": 1,
        "why": "cat 含本课目标音。",
        "ipa": "k"
      },
      {
        "id": "ipa-g",
        "name": "/ɡ/ · go",
        "body": "舌后部接触软腭再释放，浊音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "go",
          "give",
          "bag"
        ],
        "q": "以下哪个词含有本课的目标音 /ɡ/？",
        "opts": [
          "go",
          "key"
        ],
        "correct": 0,
        "why": "go 含本课目标音。",
        "ipa": "ɡ"
      },
      {
        "id": "ipa-f",
        "name": "/f/ · fan",
        "body": "上齿轻触下唇，气流摩擦，清音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "fan",
          "fish",
          "leaf"
        ],
        "q": "以下哪个词含有本课的目标音 /f/？",
        "opts": [
          "van",
          "fan"
        ],
        "correct": 1,
        "why": "fan 含本课目标音。",
        "ipa": "f"
      },
      {
        "id": "ipa-v",
        "name": "/v/ · van",
        "body": "上齿轻触下唇，气流摩擦，浊音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "van",
          "very",
          "leave"
        ],
        "q": "以下哪个词含有本课的目标音 /v/？",
        "opts": [
          "van",
          "fan"
        ],
        "correct": 0,
        "why": "van 含本课目标音。",
        "ipa": "v"
      },
      {
        "id": "ipa-th",
        "name": "/θ/ · think",
        "body": "舌尖轻触或略伸出上下齿之间，清摩擦音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "think",
          "thin",
          "bath"
        ],
        "q": "以下哪个词含有本课的目标音 /θ/？",
        "opts": [
          "sink",
          "think"
        ],
        "correct": 1,
        "why": "think 含本课目标音。",
        "ipa": "θ"
      },
      {
        "id": "ipa-dh",
        "name": "/ð/ · this",
        "body": "舌尖轻触或略伸出上下齿之间，浊摩擦音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "this",
          "that",
          "mother"
        ],
        "q": "以下哪个词含有本课的目标音 /ð/？",
        "opts": [
          "this",
          "zoo"
        ],
        "correct": 0,
        "why": "this 含本课目标音。",
        "ipa": "ð"
      },
      {
        "id": "ipa-s",
        "name": "/s/ · see",
        "body": "舌尖靠近上齿龈，形成狭窄气流，清音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "see",
          "sun",
          "bus"
        ],
        "q": "以下哪个词含有本课的目标音 /s/？",
        "opts": [
          "zoo",
          "see"
        ],
        "correct": 1,
        "why": "see 含本课目标音。",
        "ipa": "s"
      },
      {
        "id": "ipa-z",
        "name": "/z/ · zoo",
        "body": "与 /s/ 的口型接近，声带振动。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "zoo",
          "zip",
          "buzz"
        ],
        "q": "以下哪个词含有本课的目标音 /z/？",
        "opts": [
          "zoo",
          "see"
        ],
        "correct": 0,
        "why": "zoo 含本课目标音。",
        "ipa": "z"
      },
      {
        "id": "ipa-sh",
        "name": "/ʃ/ · ship",
        "body": "舌面靠近齿龈后部，嘴唇略圆，清音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "ship",
          "shop",
          "fish"
        ],
        "q": "以下哪个词含有本课的目标音 /ʃ/？",
        "opts": [
          "sip",
          "ship"
        ],
        "correct": 1,
        "why": "ship 含本课目标音。",
        "ipa": "ʃ"
      },
      {
        "id": "ipa-zh",
        "name": "/ʒ/ · vision",
        "body": "齿龈后部摩擦，浊音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "vision",
          "measure",
          "beige"
        ],
        "q": "以下哪个词含有本课的目标音 /ʒ/？",
        "opts": [
          "vision",
          "fish"
        ],
        "correct": 0,
        "why": "vision 含本课目标音。",
        "ipa": "ʒ"
      },
      {
        "id": "ipa-h",
        "name": "/h/ · hat",
        "body": "声门附近形成气流，口腔准备后面的元音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "hat",
          "home",
          "hello"
        ],
        "q": "以下哪个词含有本课的目标音 /h/？",
        "opts": [
          "cat",
          "hat"
        ],
        "correct": 1,
        "why": "hat 含本课目标音。",
        "ipa": "h"
      },
      {
        "id": "ipa-ch",
        "name": "/tʃ/ · chair",
        "body": "先闭塞再摩擦，清塞擦音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "chair",
          "cheese",
          "watch"
        ],
        "q": "以下哪个词含有本课的目标音 /tʃ/？",
        "opts": [
          "chair",
          "share"
        ],
        "correct": 0,
        "why": "chair 含本课目标音。",
        "ipa": "tʃ"
      },
      {
        "id": "ipa-j",
        "name": "/dʒ/ · job",
        "body": "先闭塞再摩擦，浊塞擦音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "job",
          "judge",
          "bridge"
        ],
        "q": "以下哪个词含有本课的目标音 /dʒ/？",
        "opts": [
          "chop",
          "job"
        ],
        "correct": 1,
        "why": "job 含本课目标音。",
        "ipa": "dʒ"
      },
      {
        "id": "ipa-m",
        "name": "/m/ · man",
        "body": "双唇闭合，气流从鼻腔通过。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "man",
          "map",
          "ham"
        ],
        "q": "以下哪个词含有本课的目标音 /m/？",
        "opts": [
          "man",
          "nan"
        ],
        "correct": 0,
        "why": "man 含本课目标音。",
        "ipa": "m"
      },
      {
        "id": "ipa-n",
        "name": "/n/ · no",
        "body": "舌尖接触上齿龈，气流从鼻腔通过。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "no",
          "net",
          "ten"
        ],
        "q": "以下哪个词含有本课的目标音 /n/？",
        "opts": [
          "go",
          "no"
        ],
        "correct": 1,
        "why": "no 含本课目标音。",
        "ipa": "n"
      },
      {
        "id": "ipa-ng",
        "name": "/ŋ/ · sing",
        "body": "舌后部接触软腭，气流从鼻腔通过；不必额外读 /ɡ/。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "sing",
          "ring",
          "long"
        ],
        "q": "以下哪个词含有本课的目标音 /ŋ/？",
        "opts": [
          "sing",
          "sin"
        ],
        "correct": 0,
        "why": "sing 含本课目标音。",
        "ipa": "ŋ"
      },
      {
        "id": "ipa-l",
        "name": "/l/ · light",
        "body": "舌尖接触上齿龈，气流从舌两侧通过。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "light",
          "leaf",
          "feel"
        ],
        "q": "以下哪个词含有本课的目标音 /l/？",
        "opts": [
          "right",
          "light"
        ],
        "correct": 1,
        "why": "light 含本课目标音。",
        "ipa": "l"
      },
      {
        "id": "ipa-r",
        "name": "/ɹ/ · red",
        "body": "美式英语常见近音，舌尖抬起或舌身聚拢，不接触上腭。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "red",
          "right",
          "road"
        ],
        "q": "以下哪个词含有本课的目标音 /ɹ/？",
        "opts": [
          "red",
          "led"
        ],
        "correct": 0,
        "why": "red 含本课目标音。",
        "ipa": "ɹ"
      },
      {
        "id": "ipa-y",
        "name": "/j/ · yes",
        "body": "舌身向硬腭靠近，迅速过渡到元音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "yes",
          "you",
          "yellow"
        ],
        "q": "以下哪个词含有本课的目标音 /j/？",
        "opts": [
          "zoo",
          "yes"
        ],
        "correct": 1,
        "why": "yes 含本课目标音。",
        "ipa": "j"
      },
      {
        "id": "ipa-w",
        "name": "/w/ · we",
        "body": "嘴唇收圆，舌后部抬高，迅速过渡到元音。 本课先听词例并尝试模仿；词例采用通用美式参考发音，地区变体可能不同。",
        "examples": [
          "we",
          "wet",
          "win"
        ],
        "q": "以下哪个词含有本课的目标音 /w/？",
        "opts": [
          "we",
          "vet"
        ],
        "correct": 0,
        "why": "we 含本课目标音。",
        "ipa": "w"
      }
    ],
    "overview": "24个常见美式英语辅音音位。/ɹ/ 是常用美式近音；词典也常简写为 /r/。"
  }
]);
