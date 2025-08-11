# Stage 1: Build del servidor Node.js
FROM node:18-alpine AS node-build

WORKDIR /app

# Copiar archivos de configuración de Node.js
COPY package*.json ./
RUN npm install --production

# Copiar el servidor
COPY server.js ./

# Stage 2: Setup de Nginx con Node.js
FROM node:18-alpine

# Instalar nginx y supervisor
RUN apk add --no-cache nginx supervisor

# Crear directorio de trabajo
WORKDIR /app

# Copiar archivos de Node.js desde el stage anterior
COPY --from=node-build /app ./

# Crear directorio para archivos estáticos
RUN mkdir -p /var/www/html
RUN mkdir -p /run/nginx

# Copiar archivos del frontend
COPY index.html /var/www/html/
COPY styles.css /var/www/html/
COPY script.js /var/www/html/

# Copiar archivos PWA
COPY manifest.json /var/www/html/
COPY sw.js /var/www/html/
COPY logo-tpms.png /var/www/html/
COPY logo-192.png /var/www/html/
COPY logo-512.png /var/www/html/

# Copiar configuraciones
COPY nginx.conf /etc/nginx/nginx.conf
COPY supervisord.conf /etc/supervisord.conf

# Exponer puerto 80
EXPOSE 80

# Iniciar supervisor
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]
