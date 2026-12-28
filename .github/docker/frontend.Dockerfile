FROM nginx:alpine

ARG APP_NAME

COPY apps/${APP_NAME}/dist/ /usr/share/nginx/html/
COPY apps/${APP_NAME}/default.conf /etc/nginx/conf.d/default.conf
