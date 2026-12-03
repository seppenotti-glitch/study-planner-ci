# Образ: веб-сервер Nginx со статическими файлами StudyPlanner
FROM nginx:1.27-alpine
COPY index.html /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY src /usr/share/nginx/html/src
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost/ >/dev/null || exit 1
