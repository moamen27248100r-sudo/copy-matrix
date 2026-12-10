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
| `src/scenes.tsx` | المشاهد الـ 21: الكلام، الرسومات، الكليبات جوه التليفون، والزووم |
| `src/components/Illustrations.tsx` | كل الرسومات المتحركة |
| `src/components/PhoneClip.tsx` | التليفون اللي الكليبات بتشتغل جواه، وزووم الكاميرا |
| `src/sfx.ts` | الأصوات بتتحسب تلقائياً من المشاهد |
| `PLAN.md` | خطة المشاهد بالتفصيل |

## تغيير المؤثرات الصوتية
الملفات الحالية في `public/sfx` اتعملت بالكود بشكل مؤقت. لاستبدالها نزّل البدائل مجاناً من Pixabay Sound Effects أو Mixkit، وحطها بنفس الاسم بالظبط:

| الاسم | ابحث عن | استخدامه |
|---|---|---|
| `whoosh_1.mp3` | whoosh transition | انتقال مشهد |
| `whoosh_2.mp3` | fast whoosh / swoosh | انتقال مشهد |
| `whoosh_3.mp3` | air whoosh | انتقال مشهد |
| `swipe.mp3` | swipe / slide | التليفون وهو داخل |
| `soft_transition.mp3` | soft transition / airy | انتقال هادي |
| `zoom_in.mp3` | zoom in / camera zoom | زووم الكاميرا |
| `pop.mp3` | pop / bubble pop | الكروت والعلامات |
| `tick.mp3` | soft tick / ui tick | الرقم وهو بيثبت |
| `impact.mp3` | cinematic bass hit / boom | أكبر 3 أرقام بس |
| `click.mp3` | mouse click | علامات ✓ و✗ |
| `riser.mp3` | cinematic riser / build up (ثانيتين) | قبل كشف الـ 74% |
| `music.mp3` | lofi / tech background (دقيقة ونص أو أكتر) | الموسيقى (بتوطى تحت الصوت) |

مستوى صوت كل ملف بيتظبط لوحده في `src/sfx.ts` (عدّل جدول `MEAN_DB` لو ملف جديد طلع أعلى أو أوطى بشكل واضح).

بعد الاستبدال اعمل `npm run render` تاني.

## لو غيّرت التعليق الصوتي
1. عدّل `scripts/segments.txt`: كل سطر فيه وقت البداية والنهاية والنص.
2. شغّل `python3 scripts/align.py`.
3. لو اتغيرت الكلمات، عدّل `src/scenes.tsx`.

(فيه كمان `npm run transcribe` بيستخدم Whisper لتوقيت دقيق، بس محتاج نت يوصل لـ huggingface.co.)
