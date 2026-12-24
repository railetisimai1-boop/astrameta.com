# astra-meta statik sitesi — Coolify / Docker
# Coolify bu Dockerfile'ı görür, nginx ile statik dosyaları 80 portunda yayınlar.
FROM nginx:alpine
COPY . /usr/share/nginx/html/
# Ayar bozuksa kurulum burada durur, yayındaki eski sürüm çalışmaya devam eder.
RUN mv /usr/share/nginx/html/nginx.conf /etc/nginx/conf.d/default.conf && nginx -t
EXPOSE 80
