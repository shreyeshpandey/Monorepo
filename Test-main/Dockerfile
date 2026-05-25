ARG BASE=node:16
FROM $BASE AS base

USER root

WORKDIR /app

COPY server.js ./
COPY dist ./dist/

RUN npm install express@4.17.1
RUN npm install aws-sdk

ENTRYPOINT ["node", "server.js"]