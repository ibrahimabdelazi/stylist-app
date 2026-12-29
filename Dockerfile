# نسخة السيرفر. بيانات المستخدمين مش جوه الصورة دي، مكانها /data (شوف compose.yaml)
FROM node:22-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# الدومين بيتكتب جوه الصفحات وقت الـ build، فلو اتغير لازم build من جديد
ARG SITE_URL=
ENV SITE_URL=$SITE_URL
# لو 1، لينكات البيانات التجريبية بتختفي من الصفحات
ARG STYLIST_NO_SAMPLE=
ENV STYLIST_NO_SAMPLE=$STYLIST_NO_SAMPLE
# بيظهر فقرة السيرفر والنسخ الاحتياطية في صفحة الخصوصية
ENV STYLISTI_SERVER=1
RUN npm run build && npm prune --omit=dev && rm -rf .next/cache

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 DATA_DIR=/data
COPY --from=build --chown=node:node /app ./
RUN mkdir /data && chown node:node /data
USER node
EXPOSE 3000
CMD ["node", "node_modules/next/dist/bin/next", "start"]
