FROM meteor-base

WORKDIR /app

# Copy dependency files with correct ownership
COPY --chown=meteor:nodejs package*.json ./
COPY --chown=meteor:nodejs .meteor/release .meteor/release
COPY --chown=meteor:nodejs .meteor/packages .meteor/packages

# Install dependencies as meteor user
USER meteor
RUN meteor npm install

# Copy rest of the app with correct ownership
COPY --chown=meteor:nodejs . .

EXPOSE 3002
ENV METEOR_ALLOW_SUPERUSER=1

CMD ["meteor", "run", "--port", "3002", "--settings", "settings.json"]

