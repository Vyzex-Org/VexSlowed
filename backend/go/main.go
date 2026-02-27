package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/gorilla/mux"
)

// User represents a user in our system
type User struct {
	ID    int    `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
}

// ServiceStatus represents the status of our service
type ServiceStatus struct {
	Status    string    `json:"status"`
	Language  string    `json:"language"`
	Framework string    `json:"framework"`
	Version   string    `json:"version"`
	Uptime    float64   `json:"uptime"`
	Timestamp time.Time `json:"timestamp"`
}

// FeatureList represents available features
type FeatureList struct {
	Features []string `json:"features"`
}

var users = []User{
	{ID: 1, Name: "Alice Johnson", Email: "alice@example.com"},
	{ID: 2, Name: "Bob Smith", Email: "bob@example.com"},
	{ID: 3, Name: "Carol Davis", Email: "carol@example.com"},
}

func main() {
	r := mux.NewRouter()

	// Middleware
	r.Use(middleware)

	// Routes
	r.HandleFunc("/", homeHandler).Methods("GET")
	r.HandleFunc("/api/go/status", statusHandler).Methods("GET")
	r.HandleFunc("/api/users", getUsersHandler).Methods("GET")
	r.HandleFunc("/api/users/{id}", getUserHandler).Methods("GET")
	r.HandleFunc("/api/users", createUserHandler).Methods("POST")
	r.HandleFunc("/api/go/hello", helloHandler).Methods("GET")
	r.HandleFunc("/api/go/features", featuresHandler).Methods("GET")

	port := os.Getenv("PORT")
	if port == "" {
		port = "5003"
	}

	fmt.Printf("Go server is running on port %s\n", port)
	log.Fatal(http.ListenAndServe(":"+port, r))
}

// middleware adds basic logging and headers
func middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Add CORS headers
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		// Log request
		log.Printf("%s %s %s", r.RemoteAddr, r.Method, r.URL)

		next.ServeHTTP(w, r)
	})
}

// homeHandler handles the home route
func homeHandler(w http.ResponseWriter, r *http.Request) {
	response := map[string]interface{}{
		"message":   "Welcome to the Go backend service!",
		"timestamp": time.Now().UTC(),
		"language":  "Go",
		"runtime":   "Go Runtime",
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// statusHandler returns the service status
func statusHandler(w http.ResponseWriter, r *http.Request) {
	startTime := time.Now()
	
	response := ServiceStatus{
		Status:    "running",
		Language:  "Go",
		Framework: "Gorilla Mux",
		Version:   fmt.Sprintf("go%s", os.Getenv("GOVERSION")),
		Uptime:    time.Since(startTime).Seconds(),
		Timestamp: time.Now().UTC(),
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// getUsersHandler returns all users
func getUsersHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(users)
}

// getUserHandler returns a specific user by ID
func getUserHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	for _, user := range users {
		if user.ID == id {
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(user)
			return
		}
	}

	http.Error(w, "User not found", http.StatusNotFound)
}

// createUserHandler creates a new user
func createUserHandler(w http.ResponseWriter, r *http.Request) {
	var user User
	if err := json.NewDecoder(r.Body).Decode(&user); err != nil {
		http.Error(w, "Invalid request payload", http.StatusBadRequest)
		return
	}

	// Assign a new ID
	user.ID = getNextUserID()
	users = append(users, user)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(user)
}

// getNextUserID returns the next available user ID
func getNextUserID() int {
	maxID := 0
	for _, user := range users {
		if user.ID > maxID {
			maxID = user.ID
		}
	}
	return maxID + 1
}

// helloHandler returns a hello message
func helloHandler(w http.ResponseWriter, r *http.Request) {
	response := map[string]interface{}{
		"message":   "Hello from Go backend!",
		"timestamp": time.Now().UTC(),
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

// featuresHandler returns Go features
func featuresHandler(w http.ResponseWriter, r *http.Request) {
	features := FeatureList{
		Features: []string{
			"Fast Compilation",
			"Static Typing",
			"Goroutines for Concurrency",
			"Garbage Collection",
			"Built-in Testing Framework",
			"Cross-compilation Support",
		},
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(features)
}