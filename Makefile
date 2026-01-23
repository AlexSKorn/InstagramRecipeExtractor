.PHONY: dev dev-backend dev-frontend docker docker-build docker-logs docker-down install clean start

# Default target - start everything with Docker
.DEFAULT_GOAL := start

# Start everything with Docker (alias for docker-build)
start: docker-build

# Run both frontend and backend in development mode
dev:
	@echo "Starting backend and frontend..."
	@make -j2 dev-backend dev-frontend

# Run backend only
dev-backend:
	@echo "Starting backend on http://localhost:8000"
	@cd backend && source venv/bin/activate && uvicorn main:app --reload --port 8000

# Run frontend only
dev-frontend:
	@echo "Starting frontend on http://localhost:5173"
	@cd frontend && npm run dev

# Run with Docker
docker:
	docker compose up

# Build and run with Docker
docker-build:
	docker compose up --build -d

# View Docker logs
docker-logs:
	docker compose logs -f

# Stop and remove Docker containers
docker-down:
	docker compose down

# Stop and remove Docker containers + volumes (clears Ollama model cache)
docker-clean:
	docker compose down -v
	@echo "Removed all containers and volumes. Next run will re-download Ollama model."

# Install all dependencies
install:
	@echo "Installing backend dependencies..."
	@cd backend && python -m venv venv && source venv/bin/activate && pip install -r requirements.txt
	@echo "Installing frontend dependencies..."
	@cd frontend && npm install
	@echo "Done! Run 'make dev' to start locally or 'make docker-build' for Docker."

# Clean up
clean:
	@rm -rf backend/__pycache__ backend/venv
	@rm -rf frontend/node_modules frontend/dist
	@echo "Cleaned up build artifacts"

# Help
help:
	@echo "Available commands:"
	@echo "  make              - Start everything with Docker (default)"
	@echo "  make start        - Start everything with Docker"
	@echo ""
	@echo "  make dev          - Run frontend and backend locally"
	@echo "  make dev-backend  - Run backend only (local)"
	@echo "  make dev-frontend - Run frontend only (local)"
	@echo ""
	@echo "  make docker       - Run with Docker"
	@echo "  make docker-build - Build and run with Docker"
	@echo "  make docker-logs  - View Docker container logs"
	@echo "  make docker-down  - Stop Docker containers"
	@echo "  make docker-clean - Stop containers + clear volumes"
	@echo ""
	@echo "  make install      - Install all dependencies (local)"
	@echo "  make clean        - Remove build artifacts"

