# تشغيل ستايليستي على سيرفر

## المطلوب
- لينكس عليه Docker وDocker Compose (نسخة 2.24 أو أحدث).
- 2 جيجا رام على الأقل عشان الـ build [تقدير]، و5 جيجا مساحة فاضية غير مساحة الصور. التطبيق نفسه وهو شغال من غير ضغط بياخد حوالي 100 ميجا رام.
- الدومين متوجّه (A record) على IP السيرفر.
- الكود: الريبو خاص، فصاحب السيرفر محتاج [Deploy key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys) للقراءة بس.

## أول تشغيل
```bash
git clone git@github.com:ibrahimabdelazi/stylist-app.git && cd stylist-app
cp .env.example .env && chmod 600 .env
nano .env                       # الدومين، والمفتاح، وباقي الإعدادات. كل سطر عليه شرح
docker compose up -d --build --wait
```

**قبل أول تشغيل قرر `STYLIST_NO_SAMPLE`:** من غيره الموقع بيبدأ بدولاب ومحل تجريبيين، والمنتجات التجريبية بتظهر للناس. للإطلاق الحقيقي خليه `1`. ساعتها كروت المنتجات في الصفحة الرئيسية هتفتح على منتجات مش موجودة، وزرار الدولاب التجريبي هيفتح دولاب فاضي، ولسه محتاجين يتشالوا. بعد أول حفظ تغييره مش بيأثر.

### HTTPS
- **السيرفر فاضي** (مفيش حاجة على بورت 80 و443): شغّل `COMPOSE_PROFILES=https` في `.env`، والشهادة بتطلع وتتجدد لوحدها. افتح البورتين في الـ firewall.
- **السيرفر عليه مواقع تانية بـ nginx:** سيب `COMPOSE_PROFILES` مقفول، وضيف موقع بيحوّل للتطبيق، والشهادة بنفس الطريقة اللي ماشي بيها (زي certbot):

```nginx
server {
    server_name example.com;
    client_max_body_size 10m;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## التحديث
```bash
git pull && docker compose up -d --build --wait
```
نفس الأمر بعد تغيير الدومين، لأنه بيتكتب جوه الصفحات وقت الـ build. البيانات مش بتتأثر.

## البيانات
قاعدة البيانات والصور في volume اسمه `stylisti_data`. **`docker compose down -v` بيمسحه، فمتستخدمش `-v`.**
التطبيق لازم يفضل نسخة واحدة شغالة. متعملوش scale، لأن التخزين ملف واحد.

## النسخ الاحتياطي
كل يوم نسخة في فولدر `backups/`، وبتتمسح بعد 7 أيام (`BACKUP_DAYS`). النسخ فيها صور الناس ومحادثاتهم، والأرقام السرية اللي بتفتح حساباتهم، فمتتبعتش لحد.
النسخ على نفس السيرفر، فانسخ الفولدر من وقت للتاني على مكان تاني، وامسح من هناك كمان أي نسخة أقدم من المدة.

```bash
docker compose run --rm backup now              # نسخة دلوقتي
docker compose logs backup                      # لو فيه BACKUP FAILED يبقى فيه مشكلة

# استرجاع نسخة
docker compose stop app
docker compose run --rm --no-deps backup restore stylisti-2026-12-27.tar.gz
docker compose up -d --wait
```

## لو حاجة وقفت
`docker compose ps` لازم يقول `healthy`. لو `unhealthy`، شوف `docker compose logs app`. لو الخطأ JSON، ملف البيانات بايظ: التطبيق بيقف عن قصد عشان ميمسحش حاجة، واسترجع آخر نسخة.
