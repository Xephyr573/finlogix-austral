FROM alpine:3.24
# Paquetes actualizados al momento de construir (corrige vulnerabilidades de la imagen base)
RUN apk upgrade --no-cache && apk add --no-cache nginx
COPY nginx.conf /etc/nginx/nginx.conf
COPY index.html /usr/share/nginx/html/index.html
# Permisos para correr sin root
RUN chown -R nginx:nginx /var/lib/nginx /var/log/nginx /usr/share/nginx/html
USER nginx
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]