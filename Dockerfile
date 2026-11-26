FROM ubuntu:24.04

WORKDIR /app

# Instala dependências mínimas para seu setup rodar
RUN apt update && apt install -y \
  curl \
  sudo \
  bash \
  ca-certificates \
  git \
  && rm -rf /var/lib/apt/lists/*

COPY . /app

RUN chmod +x dist/setup && cp dist/setup /usr/local/bin/setup

CMD ["tail", "-f", "/dev/null"]
