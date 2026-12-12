ARG NODE_VERSION
FROM node:${NODE_VERSION}-bookworm
WORKDIR /workspace
RUN git init && git config user.email fixture@localhost && git config user.name fixture \
    && echo original > answer && git add answer && git commit -m baseline && git tag BASE \
    && chmod -R a+rwX /workspace
