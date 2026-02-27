# Multi-stage Dockerfile for the Multi-Language Full Stack Application

# Stage 1: Build stage
FROM ubuntu:22.04 as builder

# Install dependencies
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    git \
    build-essential \
    software-properties-common \
    && rm -rf /var/lib/apt/lists/*

# Install Node.js
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get install -y nodejs

# Install Python
RUN apt-get update && apt-get install -y python3 python3-pip \
    && rm -rf /var/lib/apt/lists/*

# Install Java
RUN apt-get update && apt-get install -y openjdk-11-jdk maven \
    && rm -rf /var/lib/apt/lists/*

# Install Go
RUN wget https://golang.org/dl/go1.19.linux-amd64.tar.gz \
    && tar -C /usr/local -xzf go1.19.linux-amd64.tar.gz

# Install Rust
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
ENV PATH="/root/.cargo/bin:${PATH}"

# Install PHP
RUN apt-get update && apt-get install -y php php-cli php-mysql \
    && rm -rf /var/lib/apt/lists/*

# Install Ruby
RUN apt-get update && apt-get install -y ruby-full \
    && rm -rf /var/lib/apt/lists/*

# Install .NET SDK
RUN wget -q https://packages.microsoft.com/config/ubuntu/22.04/packages-microsoft-prod.deb \
    && dpkg -i packages-microsoft-prod.deb \
    && apt-get update \
    && apt-get install -y dotnet-sdk-6.0 \
    && rm -rf /var/lib/apt/lists/*

ENV PATH="/usr/local/go/bin:${PATH}"

WORKDIR /app

# Copy application code
COPY . .

# Build each backend component
WORKDIR /app/backend/nodejs
RUN npm install && npm run build || echo "No build script for Node.js"

WORKDIR /app/backend/python
RUN pip3 install --user -r requirements.txt 2>/dev/null || echo "No requirements.txt for Python"

WORKDIR /app/backend/go
RUN go mod tidy && go build -o bin/server .

WORKDIR /app/backend/rust
RUN cargo build --release

WORKDIR /app/backend/csharp
RUN dotnet restore && dotnet publish -c Release -o /out

# Stage 2: Production stage
FROM ubuntu:22.04

# Install runtime dependencies
RUN apt-get update && apt-get install -y \
    curl \
    python3 \
    openjdk-11-jre \
    php \
    ruby \
    && rm -rf /var/lib/apt/lists/*

# Install Go runtime
RUN wget https://golang.org/dl/go1.19.linux-amd64.tar.gz \
    && tar -C /usr/local -xzf go1.19.linux-amd64.tar.gz

ENV PATH="/usr/local/go/bin:${PATH}"

# Copy built artifacts from builder stage
COPY --from=builder /app /app

# Expose ports for different services
EXPOSE 5000 5001 5002 5003 5004 5005 5006 5007

WORKDIR /app

CMD ["bash", "-c", "cd /app/backend/python && python3 server.py & cd /app/backend/java && mvn compile exec:java -Dexec.mainClass='com.example.App' & cd /app/backend/nodejs && npm start & cd /app/backend/go && ./bin/server & cd /app/backend/rust && cargo run --release & cd /app/backend/ruby && ruby app.rb & cd /app/backend/php && php -S 0.0.0.0:5006 -t . & wait"]