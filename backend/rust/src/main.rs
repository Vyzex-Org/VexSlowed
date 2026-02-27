use actix_web::{web, App, HttpResponse, HttpServer, Result, middleware::Logger};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use chrono::Utc;
use env_logger;

#[derive(Serialize, Deserialize, Clone)]
struct User {
    id: i32,
    name: String,
    email: String,
}

#[derive(Serialize)]
struct ServiceStatus {
    status: String,
    language: String,
    framework: String,
    version: String,
    uptime: f64,
    timestamp: String,
}

#[derive(Serialize)]
struct ApiResponse<T> {
    data: T,
    timestamp: String,
}

type UsersState = Arc<Mutex<Vec<User>>>;

async fn home() -> Result<HttpResponse> {
    let response = serde_json::json!({
        "message": "Welcome to the Rust backend service!",
        "timestamp": Utc::now().to_rfc3339(),
        "language": "Rust",
        "runtime": "Actix Web"
    });
    
    Ok(HttpResponse::Ok()
        .content_type("application/json")
        .json(response))
}

async fn status(data: web::Data<UsersState>) -> Result<HttpResponse> {
    let start_time = std::time::Instant::now();
    
    let response = ServiceStatus {
        status: "running".to_string(),
        language: "Rust".to_string(),
        framework: "Actix Web".to_string(),
        version: "1.0+".to_string(),
        uptime: start_time.elapsed().as_secs_f64(),
        timestamp: Utc::now().to_rfc3339(),
    };
    
    Ok(HttpResponse::Ok()
        .content_type("application/json")
        .json(response))
}

async fn get_users(data: web::Data<UsersState>) -> Result<HttpResponse> {
    let users = data.lock().unwrap();
    Ok(HttpResponse::Ok()
        .content_type("application/json")
        .json(&*users))
}

async fn get_user(path: web::Path<i32>, data: web::Data<UsersState>) -> Result<HttpResponse> {
    let user_id = path.into_inner();
    let users = data.lock().unwrap();
    
    match users.iter().find(|user| user.id == user_id) {
        Some(user) => Ok(HttpResponse::Ok()
            .content_type("application/json")
            .json(user)),
        None => Ok(HttpResponse::NotFound()
            .content_type("application/json")
            .json(serde_json::json!({"error": "User not found"}))),
    }
}

async fn create_user(
    user_data: web::Json<User>,
    data: web::Data<UsersState>,
) -> Result<HttpResponse> {
    let mut users = data.lock().unwrap();
    
    let new_id = if users.is_empty() {
        1
    } else {
        users.iter().map(|u| u.id).max().unwrap_or(0) + 1
    };
    
    let new_user = User {
        id: new_id,
        name: user_data.name.clone(),
        email: user_data.email.clone(),
    };
    
    users.push(new_user.clone());
    
    Ok(HttpResponse::Created()
        .content_type("application/json")
        .json(new_user))
}

async fn hello_rust() -> Result<HttpResponse> {
    let response = serde_json::json!({
        "message": "Hello from Rust backend!",
        "timestamp": Utc::now().to_rfc3339()
    });
    
    Ok(HttpResponse::Ok()
        .content_type("application/json")
        .json(response))
}

async fn rust_features() -> Result<HttpResponse> {
    let features = serde_json::json!({
        "features": [
            "Memory Safety without Garbage Collection",
            "Zero-cost Abstractions",
            "Move Semantics",
            "Trait-based Generics",
            "Pattern Matching",
            "Type Inference"
        ]
    });
    
    Ok(HttpResponse::Ok()
        .content_type("application/json")
        .json(features))
}

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    env_logger::init();
    
    let users_data = web::Data::new(Arc::new(Mutex::new(vec![
        User {
            id: 1,
            name: "Alice Johnson".to_string(),
            email: "alice@example.com".to_string(),
        },
        User {
            id: 2,
            name: "Bob Smith".to_string(),
            email: "bob@example.com".to_string(),
        },
        User {
            id: 3,
            name: "Carol Davis".to_string(),
            email: "carol@example.com".to_string(),
        },
    ])));
    
    let port = std::env::var("PORT")
        .unwrap_or_else(|_| "5004".to_string())
        .parse::<u16>()
        .expect("PORT must be a valid number");
    
    println!("Rust server is running on port {}", port);
    
    HttpServer::new(move || {
        App::new()
            .app_data(users_data.clone())
            .wrap(Logger::default())
            .route("/", web::get().to(home))
            .route("/api/rust/status", web::get().to(status))
            .route("/api/users", web::get().to(get_users))
            .route("/api/users/{id}", web::get().to(get_user))
            .route("/api/users", web::post().to(create_user))
            .route("/api/rust/hello", web::get().to(hello_rust))
            .route("/api/rust/features", web::get().to(rust_features))
    })
    .bind(("0.0.0.0", port))?
    .run()
    .await
}