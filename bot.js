const TelegramBot = require("node-telegram-bot-api");
const axios = require("axios");

const TELEGRAM_BOT_TOKEN = "ضع_توكن_البوت_هنا";
const UNSPLASH_ACCESS_KEY = "ضع_مفتاح_API_هنا";

const bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: true });

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    "👋 أهلاً بك في بوت خلفيات الكمبيوتر 8K!\n\nأرسل نوع الخلفية التي تريدها مثل:\n🌿 طبيعة\n🚗 سيارات\n🌌 فضاء\n🎮 ألعاب\n💻 تكنولوجيا"
  );
});

async function getWallpaper(query) {
  try {
    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&content_filter=high&per_page=30&client_id=${UNSPLASH_ACCESS_KEY}`;
    const res = await axios.get(url);
    const results = res.data.results;
    if (results.length === 0) return null;
    const photo = results[Math.floor(Math.random() * results.length)];
    return { url: photo.urls.full, author: photo.user.name };
  } catch (err) {
    return null;
  }
}

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text.trim();
  if (text.startsWith("/start")) return;

  const wallpaper = await getWallpaper(text);
  if (!wallpaper) return bot.sendMessage(chatId, "❌ لم أجد خلفيات بهذا النوع.");

  bot.sendPhoto(chatId, wallpaper.url, {
    caption: `💻 خلفية ${text} بعدسة ${wallpaper.author} 📸`,
    reply_markup: {
      inline_keyboard: [[{ text: "🔁 خلفية أخرى", callback_data: `more_${text}` }]],
    },
  });
});

bot.on("callback_query", async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;
  if (data.startsWith("more_")) {
    const keyword = data.split("more_")[1];
    const wallpaper = await getWallpaper(keyword);
    if (!wallpaper) return bot.sendMessage(chatId, "❌ لم أجد المزيد من الخلفيات.");
    bot.sendPhoto(chatId, wallpaper.url, {
      caption: `💻 خلفية ${keyword} بعدسة ${wallpaper.author} 📸`,
      reply_markup: {
        inline_keyboard: [[{ text: "🔁 خلفية أخرى", callback_data: `more_${keyword}` }]],
      },
    });
  }
});

console.log("🚀 البوت يعمل الآن...");

