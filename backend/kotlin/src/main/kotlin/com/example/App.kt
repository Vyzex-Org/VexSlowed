package com.example

import io.ktor.server.application.*
import io.ktor.server.engine.*
import io.ktor.server.netty.*
import io.ktor.server.response.*
import io.ktor.server.request.*
import io.ktor.server.routing.*
import io.ktor.server.plugins.cors.routing.*
import io.ktor.http.*
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.util.*

@Serializable
data class User(val id: Int, val name: String, val email: String)

@Serializable
data class ServiceStatus(
    val status: String,
    val language: String,
    val framework: String,
    val version: String,
    val uptime: Double,
    val timestamp: String
)

@Serializable
data class FeatureList(val features: List<String>)

fun main() {
    val users = mutableListOf(
        User(1, "Alice Johnson", "alice@example.com"),
        User(2, "Bob Smith", "bob@example.com"),
        User(3, "Carol Davis", "carol@example.com")
    )

    val nextId: () -> Int = { if (users.isEmpty()) 1 else users.maxOf { it.id } + 1 }

    embeddedServer(Netty, port = System.getenv("PORT")?.toIntOrNull() ?: 5007) {
        install(io.ktor.server.plugins.cors.CORS) {
            anyHost()
        }

        routing {
            get("/") {
                val response = mapOf(
                    "message" to "Welcome to the Kotlin backend service!",
                    "timestamp" to java.time.Instant.now().toString(),
                    "language" to "Kotlin",
                    "runtime" to "Ktor"
                )
                call.respondText(Json.encodeToString(response), contentType = ContentType.Application.Json)
            }

            get("/api/kotlin/status") {
                val response = ServiceStatus(
                    status = "running",
                    language = "Kotlin",
                    framework = "Ktor",
                    version = KotlinVersion.CURRENT.toString(),
                    uptime = 0.0,
                    timestamp = java.time.Instant.now().toString()
                )
                call.respond(response)
            }

            get("/api/users") {
                call.respond(users)
            }

            get("/api/users/{id}") {
                val id = call.parameters["id"]?.toIntOrNull()
                if (id != null) {
                    val user = users.find { it.id == id }
                    if (user != null) {
                        call.respond(user)
                    } else {
                        call.respond(HttpStatusCode.NotFound, mapOf("error" to "User not found"))
                    }
                } else {
                    call.respond(HttpStatusCode.BadRequest, mapOf("error" to "Invalid user ID"))
                }
            }

            post("/api/users") {
                try {
                    val userMap = Json.decodeFromString<Map<String, String>>(call.receiveText())
                    val name = userMap["name"]
                    val email = userMap["email"]

                    if (name != null && email != null) {
                        val newUser = User(nextId(), name, email)
                        users.add(newUser)
                        call.respond(HttpStatusCode.Created, newUser)
                    } else {
                        call.respond(HttpStatusCode.BadRequest, mapOf("error" to "Name and email are required"))
                    }
                } catch (e: Exception) {
                    call.respond(HttpStatusCode.BadRequest, mapOf("error" to "Invalid JSON"))
                }
            }

            get("/api/kotlin/hello") {
                val response = mapOf(
                    "message" to "Hello from Kotlin backend!",
                    "timestamp" to java.time.Instant.now().toString()
                )
                call.respondText(Json.encodeToString(response), contentType = ContentType.Application.Json)
            }

            get("/api/kotlin/features") {
                val features = FeatureList(
                    listOf(
                        "Concise Code",
                        "Interoperability with Java",
                        "Null Safety",
                        "Coroutines for Asynchronous Programming",
                        "Extension Functions",
                        "Smart Casts"
                    )
                )
                call.respond(features)
            }
        }
    }.start(wait = true)
}