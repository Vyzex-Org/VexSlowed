package com.example;

import spark.Spark;
import static spark.Spark.*;
import com.google.gson.Gson;
import java.util.HashMap;
import java.util.Map;
import java.util.ArrayList;
import java.util.List;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class App {
    private static List<Map<String, Object>> users = new ArrayList<>();
    private static Gson gson = new Gson();
    private static int nextId = 4; // Start from 4 since we have 3 sample users

    static {
        // Initialize sample data
        Map<String, Object> user1 = new HashMap<>();
        user1.put("id", 1);
        user1.put("name", "Alice Johnson");
        user1.put("email", "alice@example.com");
        users.add(user1);

        Map<String, Object> user2 = new HashMap<>();
        user2.put("id", 2);
        user2.put("name", "Bob Smith");
        user2.put("email", "bob@example.com");
        users.add(user2);

        Map<String, Object> user3 = new HashMap<>();
        user3.put("id", 3);
        user3.put("name", "Carol Davis");
        user3.put("email", "carol@example.com");
        users.add(user3);
    }

    public static void main(String[] args) {
        port(Integer.parseInt(System.getenv().getOrDefault("PORT", "5001")));

        // Enable CORS
        before((request, response) -> {
            response.header("Access-Control-Allow-Origin", "*");
            response.header("Access-Control-Request-Method", "*");
            response.header("Access-Control-Allow-Headers", "*");
        });

        // Home route
        get("/", (req, res) -> {
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Welcome to the Java backend service!");
            response.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            res.type("application/json");
            return gson.toJson(response);
        });

        // Status route
        get("/api/java/status", (req, res) -> {
            Map<String, Object> response = new HashMap<>();
            response.put("status", "running");
            response.put("language", "Java");
            response.put("framework", "Spark Java");
            response.put("version", System.getProperty("java.version"));
            response.put("uptime", 0);
            response.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            res.type("application/json");
            return gson.toJson(response);
        });

        // Get all users
        get("/api/users", (req, res) -> {
            res.type("application/json");
            return gson.toJson(users);
        });

        // Get user by ID
        get("/api/users/:id", (req, res) -> {
            int id = Integer.parseInt(req.params(":id"));
            Map<String, Object> user = users.stream()
                .filter(u -> u.get("id").equals(id))
                .findFirst()
                .orElse(null);

            if (user != null) {
                res.type("application/json");
                return gson.toJson(user);
            } else {
                res.status(404);
                Map<String, String> error = new HashMap<>();
                error.put("error", "User not found");
                res.type("application/json");
                return gson.toJson(error);
            }
        });

        // Create new user
        post("/api/users", (req, res) -> {
            Map<String, Object> input = gson.fromJson(req.body(), Map.class);
            Map<String, Object> newUser = new HashMap<>();
            newUser.put("id", nextId++);
            newUser.put("name", input.get("name"));
            newUser.put("email", input.get("email"));
            users.add(newUser);

            res.status(201);
            res.type("application/json");
            return gson.toJson(newUser);
        });

        // Hello from Java
        get("/api/java/hello", (req, res) -> {
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Hello from Java backend!");
            response.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
            res.type("application/json");
            return gson.toJson(response);
        });

        // Java features
        get("/api/java/features", (req, res) -> {
            Map<String, Object> response = new HashMap<>();
            response.put("features", new String[]{
                "Platform Independence",
                "Object-Oriented Programming",
                "Strong Memory Management",
                "Multithreading Support",
                "Rich API",
                "Security Features"
            });
            res.type("application/json");
            return gson.toJson(response);
        });

        // Handle OPTIONS requests for CORS
        options("/*", (req, res) -> {
            res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
            return "OK";
        });
    }
}