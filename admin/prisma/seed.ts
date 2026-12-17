import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

process.loadEnvFile?.();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

const questions: { text: string; options: string[]; correctIndex: number }[] = [
  { text: "বাংলা ভাষার আদি নিদর্শন কোনটি?", options: ["চর্যাপদ", "শ্রীকৃষ্ণকীর্তন", "মেঘনাদবধ কাব্য", "গীতাঞ্জলি"], correctIndex: 0 },
  { text: "বাংলা সাহিত্যের প্রথম সার্থক উপন্যাস কোনটি?", options: ["কপালকুণ্ডলা", "দুর্গেশনন্দিনী", "আলালের ঘরের দুলাল", "বিষবৃক্ষ"], correctIndex: 1 },
  { text: "বাংলা সাহিত্যের বিদ্রোহী কবি কে?", options: ["জসীমউদ্দীন", "রবীন্দ্রনাথ ঠাকুর", "কাজী নজরুল ইসলাম", "সুকান্ত ভট্টাচার্য"], correctIndex: 2 },
  { text: "'গীতাঞ্জলি' কাব্যগ্রন্থের রচয়িতা কে?", options: ["কাজী নজরুল ইসলাম", "মাইকেল মধুসূদন দত্ত", "জসীমউদ্দীন", "রবীন্দ্রনাথ ঠাকুর"], correctIndex: 3 },
  { text: "'নকশী কাঁথার মাঠ' কাব্যের রচয়িতা কে?", options: ["জসীমউদ্দীন", "সুকান্ত ভট্টাচার্য", "শামসুর রাহমান", "জীবনানন্দ দাশ"], correctIndex: 0 },
  { text: "বাংলাদেশের জাতীয় কবি কে?", options: ["রবীন্দ্রনাথ ঠাকুর", "কাজী নজরুল ইসলাম", "জসীমউদ্দীন", "সুকান্ত ভট্টাচার্য"], correctIndex: 1 },
  { text: "'বনলতা সেন' কবিতার কবি কে?", options: ["শামসুর রাহমান", "কাজী নজরুল ইসলাম", "জীবনানন্দ দাশ", "রবীন্দ্রনাথ ঠাকুর"], correctIndex: 2 },
  { text: "বাংলা বর্ণমালায় স্বরবর্ণ কয়টি?", options: ["১০টি", "১২টি", "১৩টি", "১১টি"], correctIndex: 3 },
  { text: "'আমার ভাইয়ের রক্তে রাঙানো' গানের গীতিকার কে?", options: ["আবদুল গাফ্ফার চৌধুরী", "আলতাফ মাহমুদ", "কাজী নজরুল ইসলাম", "রবীন্দ্রনাথ ঠাকুর"], correctIndex: 0 },
  { text: "বাংলা সাহিত্যের প্রথম মুসলিম ঔপন্যাসিক কে?", options: ["কাজী নজরুল ইসলাম", "মীর মশাররফ হোসেন", "বেগম রোকেয়া", "ফররুখ আহমদ"], correctIndex: 1 },
  { text: "বাংলাদেশের জাতীয় ফুল কোনটি?", options: ["গোলাপ", "জবা", "শাপলা", "বেলি"], correctIndex: 2 },
  { text: "বাংলাদেশের জাতীয় ফল কোনটি?", options: ["আম", "কাঁঠাল", "লিচু", "জাম"], correctIndex: 1 },
  { text: "বাংলাদেশের জাতীয় মাছ কোনটি?", options: ["রুই", "কাতলা", "ইলিশ", "পাঙ্গাস"], correctIndex: 2 },
  { text: "বাংলাদেশের স্বাধীনতা দিবস কবে?", options: ["২১ ফেব্রুয়ারি", "২৬ মার্চ", "১৬ ডিসেম্বর", "৭ মার্চ"], correctIndex: 1 },
  { text: "বাংলাদেশের বিজয় দিবস কবে?", options: ["১৬ ডিসেম্বর", "২৬ মার্চ", "২১ ফেব্রুয়ারি", "১৭ মার্চ"], correctIndex: 0 },
  { text: "বাংলাদেশের জাতীয় স্মৃতিসৌধ কোথায় অবস্থিত?", options: ["সাভার", "কুমিল্লা", "চট্টগ্রাম", "রাজশাহী"], correctIndex: 0 },
  { text: "বাংলাদেশের জাতীয় সংসদ ভবনের স্থপতি কে?", options: ["এফ আর খান", "লুই আই কান", "মাজহারুল ইসলাম", "জাহা হাদিদ"], correctIndex: 1 },
  { text: "বাংলাদেশের বৃহত্তম ম্যানগ্রোভ বন কোনটি?", options: ["মধুপুর বন", "লাউয়াছড়া বন", "সুন্দরবন", "ভাওয়াল বন"], correctIndex: 2 },
  { text: "বাংলাদেশের মুদ্রার নাম কী?", options: ["রুপি", "টাকা", "রিয়াল", "দিনার"], correctIndex: 1 },
  { text: "বাংলাদেশের জাতীয় সংগীতের রচয়িতা কে?", options: ["কাজী নজরুল ইসলাম", "দ্বিজেন্দ্রলাল রায়", "রবীন্দ্রনাথ ঠাকুর", "জসীমউদ্দীন"], correctIndex: 2 },
  { text: "পৃথিবীর বৃহত্তম মহাসাগর কোনটি?", options: ["আটলান্টিক মহাসাগর", "ভারত মহাসাগর", "প্রশান্ত মহাসাগর", "উত্তর মহাসাগর"], correctIndex: 2 },
  { text: "পৃথিবীর একমাত্র প্রাকৃতিক উপগ্রহ কোনটি?", options: ["মঙ্গল", "চাঁদ", "শুক্র", "সূর্য"], correctIndex: 1 },
  { text: "সূর্যের সবচেয়ে কাছের গ্রহ কোনটি?", options: ["শুক্র", "পৃথিবী", "বুধ", "মঙ্গল"], correctIndex: 2 },
  { text: "মানবদেহের সবচেয়ে বড় অঙ্গ কোনটি?", options: ["যকৃত", "হৃদপিণ্ড", "ফুসফুস", "ত্বক"], correctIndex: 3 },
  { text: "পানির রাসায়নিক সংকেত কী?", options: ["CO₂", "H₂O", "O₂", "NaCl"], correctIndex: 1 },
  { text: "কম্পিউটারের মস্তিষ্ক বলা হয় কোনটিকে?", options: ["মনিটর", "কিবোর্ড", "CPU", "মাউস"], correctIndex: 2 },
  { text: "এক কিলোবাইটে প্রচলিত কম্পিউটার পরিমাপ অনুযায়ী কত বাইট?", options: ["১০০ বাইট", "৫১২ বাইট", "১০২৪ বাইট", "২০৪৮ বাইট"], correctIndex: 2 },
  { text: "বিশ্বের সবচেয়ে উঁচু পর্বতশৃঙ্গ কোনটি?", options: ["কে-টু", "মাউন্ট এভারেস্ট", "কাঞ্চনজঙ্ঘা", "মাকালু"], correctIndex: 1 },
  { text: "জাতিসংঘ প্রতিষ্ঠিত হয় কত সালে?", options: ["১৯৪০", "১৯৪২", "১৯৪৫", "১৯৫০"], correctIndex: 2 },
  { text: "পৃথিবীর বৃহত্তম মহাদেশ কোনটি?", options: ["আফ্রিকা", "ইউরোপ", "উত্তর আমেরিকা", "এশিয়া"], correctIndex: 3 },
];

async function main() {
  const subject = await prisma.subject.upsert({
    where: { name: "বাংলা সাধারণ জ্ঞান" },
    update: {},
    create: { name: "বাংলা সাধারণ জ্ঞান" },
  });

  const existing = await prisma.question.count({
    where: { subjectId: subject.id },
  });
  if (existing > 0) {
    console.log(`Subject already has ${existing} questions, skipping seed.`);
    return;
  }

  await prisma.question.createMany({
    data: questions.map((q, i) => ({
      subjectId: subject.id,
      text: q.text,
      options: q.options,
      correctIndex: q.correctIndex,
      order: i,
    })),
  });
  console.log(`Seeded ${questions.length} questions into "${subject.name}"`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
