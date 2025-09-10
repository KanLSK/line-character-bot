// utils/emotion-detector.ts

export interface EmotionAnalysis {
  primaryEmotion: string;
  intensity: 'low' | 'medium' | 'high';
  confidence: number;
  secondaryEmotions: string[];
  sentiment: 'positive' | 'negative' | 'neutral';
  topics: string[];
}

// This function remains the same
export function detectEmotion(message: string): EmotionAnalysis {
  // ... (no changes to this function's code)
  const lowerMessage = message.toLowerCase();
  const thaiMessage = message;

  // Thai emotion keywords
  const thaiEmotions = {
    happy: [
      // Core happy words
      'ดีใจ', 'สุข', 'สุขใจ', 'มีความสุข', 'แฮปปี้', 'ยินดี', 'ปรีดา', 'ปลื้ม', 'ปลื้มใจ',
      // Fun & Enjoyment
      'สนุก', 'สนุกสนาน', 'เพลิน', 'บันเทิง', 'ฟิน', 'ฟินมาก',
      // Liking & Loving
      'ชอบ', 'ถูกใจ', 'รัก', 'หลงรัก', 'ชื่นชอบ', 'ชื่นชม',
      // Gratitude
      'ขอบคุณ', 'ขอบใจ', 'ซาบซึ้ง',
      // Positive exclamations & adjectives
      'ดี', 'ดีงาม', 'ดีเลิศ', 'เยี่ยม', 'ยอดเยี่ยม', 'สุดยอด', 'เริ่ด', 'ปัง', 'สุดปัง', 'เจ๋ง', 'แจ่ม', 'วิเศษ',
      // Feelings of pride and relief
      'ภูมิใจ', 'โล่งใจ', 'โล่งอก', 'ยิ้ม', 'หัวเราะ'
    ],
    sad: [
      // Core sad words
      'เศร้า', 'เสียใจ', 'โศกเศร้า', 'ทุกข์', 'ทุกข์ใจ', 'หดหู่', 'ซึม', 'ซึมเศร้า', 'หม่นหมอง', 'ระทม',
      // Discouragement & Disappointment
      'ท้อ', 'ท้อแท้', 'สิ้นหวัง', 'ผิดหวัง', 'เจ็บ', 'ปวดใจ', 'ช้ำใจ',
      // Fatigue & Burnout
      'เหนื่อย', 'เหนื่อยใจ', 'เหนื่อยล้า', 'หมดแรง', 'หมดไฟ', 'ไม่ไหว', 'เบื่อ', 'เบื่อหน่าย',
      // Loneliness
      'เหงา', 'โดดเดี่ยว', 'เดียวดาย', 'อ้างว้าง', 'ว้าเหว่',
      // Slang & informal
      'นอยด์', 'จิตตก', 'เฟล', 'แย่จัง',
      // Physical expressions
      'ร้องไห้', 'น้ำตาไหล'
    ],
    angry: [
      // Core angry words
      'โกรธ', 'โมโห', 'เคือง', 'ฉุน', 'เดือดดาล', 'กราดเกรี้ยว',
      // Annoyance & Frustration
      'หงุดหงิด', 'รำคาญ', 'น่ารำคาญ', 'เซ็ง', 'กวนประสาท', 'ขัดใจ',
      // Displeasure
      'ไม่พอใจ', 'ไม่ชอบ', 'เกลียด', 'ชัง', 'รังเกียจ',
      // Negative judgments
      'แย่', 'ห่วย', 'เลว', 'เลวร้าย',
      // Slang & informal
      'หัวร้อน', 'ขึ้น', 'ปรี๊ด', 'เดือด', 'วีน', 'เหวี่ยง', 'บ้า', 'บ้าจริง ทำไมยูนิลอฟมันน้ำท่วมบ่อยขนาดนี้',
      // Racial Slurs
      'ไอเหี้ยดำ', 'ไออ้วน', 'ตี๋', 'ผิวเหลือง', 'clankers', 'black nigga', 'negro', 'negus', 'กินหมา', 'กินแมว'
    ],
    anxious: [
      // Core worry words
      'กังวล', 'วิตก', 'วิตกกังวล', 'เครียด', 'กดดัน', 'หนักใจ', 'คิดมาก', 'คิดหนัก',
      // Fear
      'กลัว', 'หวั่น', 'หวั่นใจ', 'หวาดกลัว', 'ใจไม่ดี', 'น่ากลัว',
      // Uncertainty & Doubt
      'ไม่แน่ใจ', 'ไม่มั่นใจ', 'ลังเล', 'สับสน', 'ประหม่า',
      // Physical symptoms
      'ใจสั่น', 'ลนลาน'
    ],
    excited: [
      // Core excitement words
      'ตื่นเต้น', 'เร้าใจ', 'ลุ้น',
      // Anticipation & Hope
      'คาดหวัง', 'ตั้งตารอ', 'รอคอย', 'อดใจรอไม่ไหว', 'อยากให้ถึงเร็วๆ',
      // Desire & Intention
      'อยาก', 'อยากไป', 'อยากทำ', 'อยากดู', 'อยากลอง', 'จะ', 'กำลังจะ', 'ต้องไป', 'ต้องทำ',
      // Exclamations
      'ว้าว'
    ],
    calm: [
      // Core calm words
      'สงบ', 'ใจเย็น', 'สุขุม', 'นิ่ง',
      // Relaxation & Comfort
      'ผ่อนคลาย', 'สบาย', 'สบายใจ', 'ปลอดโปร่ง', 'โล่ง',
      // Acceptance & Indifference
      'โอเค', 'ได้', 'ไม่เป็นไร', 'ก็ได้', 'ตามนั้น', 'แล้วแต่', 'เฉยๆ', 'เรื่อยๆ',
      // Slang & informal
      'ชิล', 'ชิวๆ'
    ],
    confused: [
      // Core confusion words
      'ไม่เข้าใจ', 'งง', 'สับสน', 'มึน', 'มึนงง', 'สงสัย', 'ฉงน',
      // Expressions of misunderstanding
      'หมายความว่าไง', 'คืออะไร', 'ว่าไงนะ', 'อะไรนะ', 'ฟังไม่ทัน',
      // Question words (can indicate confusion)
      'อะไร', 'ยังไง', 'ทำไม', 'ใคร', 'ที่ไหน', 'เมื่อไหร่',
      // Slang & informal
      'เอ๋อ', 'ตึ้บ', 'ไปไม่เป็น'
    ]
  };

  // English emotion keywords
  const englishEmotions = {
    happy: [
      // Core happy words
      'happy', 'joy', 'joyful', 'glad', 'pleased', 'delighted', 'ecstatic', 'thrilled', 'elated',
      // Positive adjectives & exclamations
      'great', 'awesome', 'wonderful', 'amazing', 'fantastic', 'excellent', 'perfect', 'brilliant', 'lovely', 'yay', 'hooray',
      // Liking & Loving
      'love', 'like', 'adore', 'enjoy',
      // Gratitude
      'thank', 'thanks', 'grateful', 'appreciate',
      // Feelings of pride and success
      'proud', 'congrats', 'congratulations',
      // Informal & Slang
      'stoked', 'pumped', 'over the moon', 'on cloud nine'
    ],
    sad: [
      // Core sad words
      'sad', 'unhappy', 'sorrow', 'heartbroken', 'grieving', 'devastated',
      // Feelings of disappointment & hopelessness
      'disappointed', 'let down', 'hopeless', 'miserable', 'despair',
      // General negative feelings
      'upset', 'down', 'low', 'blue', 'feeling down',
      // Loneliness
      'lonely', 'alone', 'isolated',
      // Fatigue & Burnout (often co-occurs with sadness)
      'tired', 'exhausted', 'drained', 'worn out', 'bored',
      // Informal & Slang
      'bummed', 'gutted', 'crushed',
      // Physical expressions
      'crying', 'tears'
    ],
    angry: [
      // Core angry words
      'angry', 'mad', 'furious', 'enraged', 'outraged', 'irate', 'livid',
      // Annoyance & Frustration
      'annoyed', 'irritated', 'frustrated', 'bothered', 'agitated',
      // Strong Dislike
      'hate', 'despise', 'loathe', 'nigger',
      // Negative judgments
      'terrible', 'awful', 'horrible', 'unacceptable', 'ridiculous', 'the worst',
      // Informal & Slang
      'pissed', 'pissed off', 'ticked off', 'fuming', 'seeing red',

    ],
    anxious: [
      // Core worry words
      'worried', 'anxious', 'concerned', 'nervous', 'apprehensive',
      // Fear
      'afraid', 'scared', 'terrified', 'frightened', 'fearful',
      // Stress & Pressure
      'stressed', 'stressed out', 'overwhelmed', 'under pressure', 'tense',
      // Uncertainty & Doubt
      'uncertain', 'unsure', 'doubtful', 'hesitant',
      // Informal & Slang
      'on edge', 'panicking', 'freaking out', 'butterflies in my stomach'
    ],
    excited: [
      // Core excitement words
      'excited', 'thrilled', 'eager',
      // Anticipation
      'looking forward', "can't wait", 'anticipate', 'anticipating',
      // Hope
      'hope', 'hopeful', 'optimistic',
      // Informal & Slang
      'pumped', 'stoked', 'hyped', 'buzzing'
    ],
    calm: [
      // Core calm words
      'calm', 'relaxed', 'peaceful', 'serene', 'tranquil', 'mellow',
      // Feelings of comfort & ease
      'at ease', 'comfortable', 'content',
      // General agreement & acceptance
      'okay', 'ok', 'fine', 'alright', 'good', 'cool', 'no problem', 'all good',
      // Informal & Slang
      'chill', 'chilling'
    ],
    confused: [
      // Core confusion words
      'confused', 'puzzled', 'baffled', 'bewildered',
      // Lack of understanding
      "don't understand", "don't get it", 'not sure', 'unclear', 'makes no sense',
      // Feeling lost
      'lost',
      // Question words (often indicate confusion)
      'what', 'how', 'why', 'huh',
      // Informal & Slang
      'mind blown', 'scratching my head'
    ]
  };

  // ... (rest of the detectEmotion logic)
  const emotionScores: Record<string, number> = {};

  Object.entries(thaiEmotions).forEach(([emotion, keywords]) => {
    keywords.forEach(keyword => {
      if (thaiMessage.includes(keyword)) {
        emotionScores[emotion] = (emotionScores[emotion] || 0) + 1;
      }
    });
  });

  Object.entries(englishEmotions).forEach(([emotion, keywords]) => {
    keywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) {
        emotionScores[emotion] = (emotionScores[emotion] || 0) + 1;
      }
    });
  });

  let primaryEmotion = 'neutral';
  let maxScore = 0;

  Object.entries(emotionScores).forEach(([emotion, score]) => {
    if (score > maxScore) {
      maxScore = score;
      primaryEmotion = emotion;
    }
  });

  let intensity: 'low' | 'medium' | 'high' = 'low';
  if (maxScore >= 3) intensity = 'high';
  else if (maxScore >= 1) intensity = 'medium';

  const totalKeywords = Object.values(emotionScores).reduce((sum, score) => sum + score, 0);
  const confidence = totalKeywords > 0 ? Math.min(maxScore / totalKeywords, 1) : 0;

  const secondaryEmotions = Object.entries(emotionScores)
    .filter(([emotion, score]) => emotion !== primaryEmotion && score > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .map(([emotion]) => emotion);

  let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';
  if (['happy', 'excited', 'calm'].includes(primaryEmotion)) {
    sentiment = 'positive';
  } else if (['sad', 'angry', 'anxious', 'confused'].includes(primaryEmotion)) {
    sentiment = 'negative';
  }

  const topics: string[] = [];
  const topicKeywords = {
    work: ['งาน', 'work', 'job', 'office', 'company', 'boss'],
    study: ['เรียน', 'study', 'school', 'university', 'exam', 'test', 'homework'],
    family: ['ครอบครัว', 'family', 'พ่อ', 'แม่', 'mom', 'dad', 'parent'],
    friends: ['เพื่อน', 'friend', 'เพื่อนๆ', 'friends'],
    health: ['สุขภาพ', 'health', 'ป่วย', 'sick', 'doctor', 'hospital'],
    love: ['ความรัก', 'love', 'แฟน', 'boyfriend', 'girlfriend', 'relationship'],
    money: ['เงิน', 'money', 'cash', 'salary', 'income', 'expensive', 'cheap'],
    future: ['อนาคต', 'future', 'dream', 'goal', 'plan', 'ambition']
  };

  Object.entries(topicKeywords).forEach(([topic, keywords]) => {
    keywords.forEach(keyword => {
      if (lowerMessage.includes(keyword) || thaiMessage.includes(keyword)) {
        if (!topics.includes(topic)) {
          topics.push(topic);
        }
      }
    });
  });

  return {
    primaryEmotion,
    intensity,
    confidence,
    secondaryEmotions,
    sentiment,
    topics
  };
}

// This function also remains the same
export function getEmotionResponse(emotion: string, intensity: string): string {
  // ... (no changes to this function's code)
  const responses: Record<string, Record<string, string[]>> = {
    happy: {
      low: ['ดีใจด้วยครับ 😊', 'ยินดีที่คุณรู้สึกดีครับ', 'ดีใจที่ได้ยินแบบนั้นครับ'],
      medium: ['ดีใจมากเลยครับ! 😊', 'ยินดีจริงๆ ที่คุณมีความสุขครับ', 'มันดีมากเลยที่คุณรู้สึกแบบนั้นครับ'],
      high: ['ดีใจสุดๆ เลยครับ! 🎉', 'ยินดีมากๆ ที่คุณมีความสุขมากเลยครับ!', 'มันทำให้ผมดีใจมากเลยครับ! 🥳']
    },
    sad: {
      low: ['ไม่เป็นไรครับ ค่อยๆ ไปครับ', 'เข้าใจครับ บางครั้งก็เศร้าได้', 'อยู่ตรงนี้เสมอครับ'],
      medium: ['เศร้าเหรอครับ... ผมอยู่ตรงนี้เสมอครับ', 'เข้าใจความรู้สึกนั้นครับ ไม่เป็นไรครับ', 'ค่อยๆ ไปครับ ผมจะอยู่เคียงข้างเสมอ'],
      high: ['เศร้ามากเลยเหรอครับ... 🥺 ผมอยู่ตรงนี้เสมอครับ', 'เข้าใจครับ บางครั้งมันก็หนักมากเลย', 'ไม่เป็นไรครับ เราจะผ่านไปด้วยกันครับ 💙']
    },
    angry: {
      low: ['เข้าใจครับ บางครั้งก็โกรธได้', 'ไม่เป็นไรครับ ค่อยๆ สงบสติอารมณ์ครับ', 'เข้าใจความรู้สึกนั้นครับ'],
      medium: ['โกรธเหรอครับ... ลองหายใจลึกๆ ดูครับ', 'เข้าใจครับ บางครั้งก็โกรธได้จริงๆ', 'ค่อยๆ สงบสติอารมณ์ครับ ผมอยู่ตรงนี้เสมอ'],
      high: ['โกรธมากเลยเหรอครับ... 😤 ลองหายใจลึกๆ ดูครับ', 'เข้าใจครับ บางครั้งมันก็โกรธได้จริงๆ', 'ค่อยๆ สงบสติอารมณ์ครับ ไม่เป็นไรครับ']
    },
    anxious: {
      low: ['ไม่เป็นไรครับ ค่อยๆ ไปครับ', 'เข้าใจครับ บางครั้งก็กังวลได้', 'อยู่ตรงนี้เสมอครับ'],
      medium: ['กังวลเหรอครับ... ลองหายใจลึกๆ ดูครับ', 'เข้าใจครับ บางครั้งก็กังวลได้จริงๆ', 'ค่อยๆ ไปครับ ไม่เป็นไรครับ'],
      high: ['กังวลมากเลยเหรอครับ... 😰 ลองหายใจลึกๆ ดูครับ', 'เข้าใจครับ บางครั้งมันก็กังวลได้จริงๆ', 'ค่อยๆ ไปครับ ผมอยู่ตรงนี้เสมอครับ']
    }
  };

  const emotionResponses = responses[emotion];
  if (!emotionResponses) return '';

  const intensityResponses = emotionResponses[intensity];
  if (!intensityResponses) return '';

  return intensityResponses[Math.floor(Math.random() * intensityResponses.length)];
}

// --- NEW FUNCTION ADDED HERE ---
// This is the logic moved from response-templates.ts
/**
 * Analyzes the user's message and conversation history to determine the context.
 * @param userMessage The latest message from the user.
 * @param conversationHistory An array of previous messages.
 * @returns A string representing the detected context.
 */
export function detectContext(userMessage: string, conversationHistory: string[]): string {
  const message = userMessage.toLowerCase();

  // Match the context strings used in your templates
  if (message.includes('เหงา') || message.includes('lonely')) return 'user_expresses_loneliness';
  if (message.includes('เครียด') || message.includes('stress')) return 'user_expresses_stress';
  if (message.includes('ขอบคุณ') || message.includes('thank')) return 'user_expresses_gratitude';
  if (message.includes('สวัสดี') || message.includes('hello') || message.includes('hi') || message.includes('หวัดดี')) return 'user_greets';
  if (message.includes('ช่วย') || message.includes('help')) return 'user_asks_for_help';
  if (message.includes('คิด') || message.includes('think') || message.includes('advice')) return 'user_asks_for_advice';

  if (conversationHistory.length === 0) return 'user_greets';

  return 'general_conversation'; // A sensible default
}