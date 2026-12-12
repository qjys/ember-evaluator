ARG NODE_IMAGE
FROM ${NODE_IMAGE}
WORKDIR /opt/evaluator-agent
COPY package.json ./
COPY runtime-lock.json package-lock.json
RUN npm ci --omit=dev --ignore-scripts --no-audit
