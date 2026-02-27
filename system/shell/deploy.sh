#!/bin/bash

# Deployment script for the Multi-Language Full Stack Application

set -e  # Exit immediately if a command exits with a non-zero status

echo "Starting deployment of Multi-Language Full Stack Application..."

# Define colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_dependencies() {
    print_status "Checking dependencies..."
    
    local deps=("git" "docker" "docker-compose" "npm" "python3" "java" "go" "rustc" "ruby" "php" "dotnet" "javac")
    local missing_deps=()
    
    for dep in "${deps[@]}"; do
        if ! command -v "$dep" &> /dev/null; then
            missing_deps+=("$dep")
        fi
    done
    
    if [ ${#missing_deps[@]} -ne 0 ]; then
        print_error "Missing dependencies: ${missing_deps[*]}"
        print_warning "Please install the missing dependencies before continuing."
        exit 1
    else
        print_success "All dependencies are installed."
    fi
}

# Function to build the application
build_application() {
    print_status "Building the application..."
    
    # Build Python backend
    if [ -d "backend/python" ]; then
        print_status "Building Python backend..."
        cd backend/python
        pip install flask
        cd ../..
    fi
    
    # Build Node.js backend
    if [ -d "backend/nodejs" ]; then
        print_status "Building Node.js backend..."
        cd backend/nodejs
        npm install
        cd ../..
    fi
    
    # Build Go backend
    if [ -d "backend/go" ]; then
        print_status "Building Go backend..."
        cd backend/go
        go mod tidy
        go build -o bin/server .
        cd ../..
    fi
    
    # Build Rust backend
    if [ -d "backend/rust" ]; then
        print_status "Building Rust backend..."
        cd backend/rust
        cargo build --release
        cd ../..
    fi
    
    # Build C# backend
    if [ -d "backend/csharp" ]; then
        print_status "Building C# backend..."
        cd backend/csharp
        dotnet restore
        dotnet build
        cd ../..
    fi
    
    print_success "Application built successfully!"
}

# Function to start services
start_services() {
    print_status "Starting services..."
    
    # Start Python backend
    if [ -d "backend/python" ]; then
        print_status "Starting Python backend..."
        cd backend/python
        nohup python server.py > python.log 2>&1 &
        cd ../..
        PYTHON_PID=$!
    fi
    
    # Start Java backend
    if [ -d "backend/java" ]; then
        print_status "Starting Java backend..."
        cd backend/java
        mvn compile exec:java -Dexec.mainClass="com.example.App" > java.log 2>&1 &
        cd ../..
        JAVA_PID=$!
    fi
    
    # Start Node.js backend
    if [ -d "backend/nodejs" ]; then
        print_status "Starting Node.js backend..."
        cd backend/nodejs
        nohup npm start > nodejs.log 2>&1 &
        cd ../..
        NODEJS_PID=$!
    fi
    
    # Start Go backend
    if [ -d "backend/go" ]; then
        print_status "Starting Go backend..."
        cd backend/go
        nohup ./bin/server > go.log 2>&1 &
        cd ../..
        GO_PID=$!
    fi
    
    # Start Rust backend
    if [ -d "backend/rust" ]; then
        print_status "Starting Rust backend..."
        cd backend/rust
        nohup cargo run --release > rust.log 2>&1 &
        cd ../..
        RUST_PID=$!
    fi
    
    print_success "Services started successfully!"
    echo "Python PID: $PYTHON_PID"
    echo "Java PID: $JAVA_PID"
    echo "Node.js PID: $NODEJS_PID"
    echo "Go PID: $GO_PID"
    echo "Rust PID: $RUST_PID"
}

# Function to stop services
stop_services() {
    print_status "Stopping services..."
    
    pkill -f "python server.py" 2>/dev/null || true
    pkill -f "mvn compile exec:java" 2>/dev/null || true
    pkill -f "npm start" 2>/dev/null || true
    pkill -f "./bin/server" 2>/dev/null || true
    pkill -f "cargo run" 2>/dev/null || true
    
    print_success "Services stopped successfully!"
}

# Function to run tests
run_tests() {
    print_status "Running tests..."
    
    # Run Python tests
    if [ -f "backend/python/test.py" ]; then
        cd backend/python
        python -m pytest test.py
        cd ../..
    fi
    
    # Run Node.js tests
    if [ -f "backend/nodejs/package.json" ]; then
        cd backend/nodejs
        npm test
        cd ../..
    fi
    
    print_success "Tests completed!"
}

# Function to show help
show_help() {
    echo "Usage: $0 [OPTION]"
    echo "Deploy the Multi-Language Full Stack Application"
    echo ""
    echo "Options:"
    echo "  build     Build the application"
    echo "  start     Start all services"
    echo "  stop      Stop all services"
    echo "  restart   Restart all services"
    echo "  test      Run tests"
    echo "  deploy    Full deployment (build + start)"
    echo "  cleanup   Stop services and clean up"
    echo "  help      Show this help message"
}

# Main script logic
case "${1:-deploy}" in
    build)
        check_dependencies
        build_application
        ;;
    start)
        start_services
        ;;
    stop)
        stop_services
        ;;
    restart)
        stop_services
        sleep 2
        start_services
        ;;
    test)
        run_tests
        ;;
    deploy)
        check_dependencies
        build_application
        start_services
        ;;
    cleanup)
        stop_services
        # Clean up log files
        rm -f */*/python.log */*/java.log */*/nodejs.log */*/go.log */*/rust.log
        print_success "Cleanup completed!"
        ;;
    help|"")
        show_help
        ;;
    *)
        print_error "Unknown option: $1"
        show_help
        exit 1
        ;;
esac

print_success "Deployment script completed successfully!"