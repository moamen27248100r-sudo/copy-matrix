# فيديو "معادلة الـ 80%": مشروع Remotion

## التشغيل على جهازك
```bash
cd promo-video
npm install
npm run studio     # معاينة: افتح http://localhost:3000
npm run render     # الفيديو النهائي في out/final-video.mp4
```

## مكان كل حاجة
| الملف | وظيفته |
|---|---|
| `public/voiceover/voiceover.mp3` | صوتك (التايم لاين الأساسي) |
| `public/clips/clip-1.mp4`, `clip-2.mp4` | فيديوهاتك (صامتة جوه الفيديو) |
| `public/sfx/*.mp3` | المؤثرات والموسيقى |
| `scripts/segments.txt` | نص كل جملة مع وقت بدايتها ونهايتها في الصوت |
| `scripts/align.py` | بيطلع وقت كل كلمة ← `src/data/words.json` |
| `src/scenes.tsx` | المشاهد الـ 20: الكلام، الرسومات، الكليبات، والزووم |
| `src/components/Illustrations.tsx` | كل الرسومات المتحركة |
| `src/sfx.ts` | الأصوات بتتحسب تلقائياً من المشاهد |
| `PLAN.md` | خطة المشاهد بالتفصيل |

## تغيير المؤثرات الصوتية
الملفات الحالية في `public/sfx` اتعملت بالكود بشكل مؤقت. لاستبدالها نزّل البدائل مجاناً من Pixabay Sound Effects أو Mixkit، وحطها بنفس الاسم بالظبط:

| الاسم | ابحث عن |
|---|---|
| `whoosh.mp3` | whoosh transition (قصير، أقل من ثانية) |
| `pop.mp3` | pop / bubble pop |
| `tick.mp3` | soft tick / ui tick |
| `impact.mp3` | cinematic bass hit / boom |
| `riser.mp3` | cinematic riser / build up (ثانيتين تقريباً) |
| `click.mp3` | mouse click |
| `music.mp3` | lofi / tech background (دقيقة ونص أو أكتر) |

بعد الاستبدال اعمل `npm run render` تاني.

## لو غيّرت التعليق الصوتي
1. عدّل `scripts/segments.txt`: كل سطر فيه وقت البداية والنهاية والنص.
2. شغّل `python3 scripts/align.py`.
3. لو اتغيرت الكلمات، عدّل `src/scenes.ts`.

(فيه كمان `npm run transcribe` بيستخدم Whisper لتوقيت دقيق، بس محتاج نت يوصل لـ huggingface.co.)
