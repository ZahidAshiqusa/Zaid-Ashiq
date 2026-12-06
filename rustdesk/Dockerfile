# Standalone RustDesk Web Server + hbbs/hbbr Container for Railway (Root Directory: /rustdesk)
FROM rustdesk/rustdesk-server:latest AS rustdesk-bins

FROM node:20-bookworm-slim

WORKDIR /app

# Copy official RustDesk hbbs (ID/Rendezvous) and hbbr (Relay) binaries
COPY --from=rustdesk-bins /usr/bin/hbbs /usr/bin/hbbs
COPY --from=rustdesk-bins /usr/bin/hbbr /usr/bin/hbbr

# Copy standalone Node.js Web Server API files from /rustdesk root
COPY package.json ./
COPY server.mjs ./

# Persistent data directory for id_ed25519 keys and saved devices
RUN mkdir -p /data
ENV RUSTDESK_DATA_DIR=/data
ENV PORT=8080

# Expose Railway HTTP API port + RustDesk Rendezvous/Relay TCP & UDP ports
EXPOSE 8080 21115 21116 21116/udp 21117 21118 21119

CMD ["node", "server.mjs"]
