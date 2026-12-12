FROM ubuntu:24.04
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
    ca-certificates curl git openssl python3 python-is-python3 python3-venv poppler-utils procps time \
    file jq unzip zip xz-utils zstd patch make gcc g++ libc6-dev \
    && rm -rf /var/lib/apt/lists/* \
    && useradd -m -u 1001 runner
USER runner
WORKDIR /repo
