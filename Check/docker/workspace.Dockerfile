# Candidate Workspace Container
# ---------------------------------------------------------------------------
# Read-only base image. Each candidate gets:
#   - An isolated writable /workspace volume (bind-mounted at runtime)
#   - No outbound internet (network policy applied by orchestrator)
#   - CPU + memory caps enforced at container runtime via docker run flags
#   - Sidecar telemetry agent injected via shared socket volume
# ---------------------------------------------------------------------------

FROM node:20-slim

# Security: run as non-root
RUN useradd -ms /bin/bash candidate

# Install playwright deps + essential CLI tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    curl \
    jq \
    procps \
    inotify-tools \
    && rm -rf /var/lib/apt/lists/*

# Workspace directory — bind-mounted from host storage per candidate session
RUN mkdir -p /workspace && chown candidate:candidate /workspace

# Install global tools the simulation repo may need
RUN npm install -g typescript ts-node

# Copy the telemetry sidecar agent binary
COPY packages/execution-engine/sidecar/agent.js /usr/local/bin/telemetry-agent
RUN chmod +x /usr/local/bin/telemetry-agent

USER candidate
WORKDIR /workspace

# Telemetry sidecar runs alongside candidate's shell
# It streams inotify events + terminal history to the platform API
CMD ["node", "/usr/local/bin/telemetry-agent"]
