using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Newtonsoft.Json;
using System.Text.Json;

namespace MultiLangBackendCSharp
{
    public class User
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
    }

    public class ServiceStatus
    {
        public string Status { get; set; }
        public string Language { get; set; }
        public string Framework { get; set; }
        public string Version { get; set; }
        public double Uptime { get; set; }
        public DateTime Timestamp { get; set; }
    }

    public class Program
    {
        public static List<User> users = new List<User>
        {
            new User { Id = 1, Name = "Alice Johnson", Email = "alice@example.com" },
            new User { Id = 2, Name = "Bob Smith", Email = "bob@example.com" },
            new User { Id = 3, Name = "Carol Davis", Email = "carol@example.com" }
        };

        public static int NextId => users.Any() ? users.Max(u => u.Id) + 1 : 1;

        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container
            builder.Services.AddRouting();

            var app = builder.Build();

            // Enable CORS
            app.UseCors(policy =>
            {
                policy.AllowAnyOrigin()
                      .AllowAnyMethod()
                      .AllowAnyHeader();
            });

            // Home route
            app.MapGet("/", async context =>
            {
                var response = new
                {
                    message = "Welcome to the C# backend service!",
                    timestamp = DateTime.UtcNow,
                    language = "C#",
                    runtime = ".NET"
                };

                context.Response.ContentType = "application/json";
                await context.Response.WriteAsync(JsonSerializer.Serialize(response));
            });

            // Status route
            app.MapGet("/api/csharp/status", async context =>
            {
                var response = new ServiceStatus
                {
                    Status = "running",
                    Language = "C#",
                    Framework = "ASP.NET Core",
                    Version = Environment.Version.ToString(),
                    Uptime = 0,
                    Timestamp = DateTime.UtcNow
                };

                context.Response.ContentType = "application/json";
                await context.Response.WriteAsync(JsonSerializer.Serialize(response));
            });

            // Get all users
            app.MapGet("/api/users", async context =>
            {
                context.Response.ContentType = "application/json";
                await context.Response.WriteAsync(JsonSerializer.Serialize(users));
            });

            // Get user by ID
            app.MapGet("/api/users/{id}", async context =>
            {
                var idStr = context.Request.RouteValues["id"]?.ToString();
                if (int.TryParse(idStr, out int id))
                {
                    var user = users.FirstOrDefault(u => u.Id == id);
                    if (user != null)
                    {
                        context.Response.ContentType = "application/json";
                        await context.Response.WriteAsync(JsonSerializer.Serialize(user));
                    }
                    else
                    {
                        context.Response.StatusCode = 404;
                        var error = new { error = "User not found" };
                        await context.Response.WriteAsync(JsonSerializer.Serialize(error));
                    }
                }
                else
                {
                    context.Response.StatusCode = 400;
                    var error = new { error = "Invalid user ID" };
                    await context.Response.WriteAsync(JsonSerializer.Serialize(error));
                }
            });

            // Create new user
            app.MapPost("/api/users", async context =>
            {
                using var reader = new System.IO.StreamReader(context.Request.Body);
                var body = await reader.ReadToEndAsync();
                
                try
                {
                    var input = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(body);
                    
                    if (!input.ContainsKey("name") || !input.ContainsKey("email"))
                    {
                        context.Response.StatusCode = 400;
                        var error = new { error = "Name and email are required" };
                        await context.Response.WriteAsync(JsonSerializer.Serialize(error));
                        return;
                    }

                    var newUser = new User
                    {
                        Id = NextId,
                        Name = input["name"].GetString(),
                        Email = input["email"].GetString()
                    };

                    users.Add(newUser);

                    context.Response.StatusCode = 201;
                    context.Response.ContentType = "application/json";
                    await context.Response.WriteAsync(JsonSerializer.Serialize(newUser));
                }
                catch (Exception)
                {
                    context.Response.StatusCode = 400;
                    var error = new { error = "Invalid JSON" };
                    await context.Response.WriteAsync(JsonSerializer.Serialize(error));
                }
            });

            // Hello from C#
            app.MapGet("/api/csharp/hello", async context =>
            {
                var response = new
                {
                    message = "Hello from C# backend!",
                    timestamp = DateTime.UtcNow
                };

                context.Response.ContentType = "application/json";
                await context.Response.WriteAsync(JsonSerializer.Serialize(response));
            });

            // C# features
            app.MapGet("/api/csharp/features", async context =>
            {
                var features = new
                {
                    features = new[]
                    {
                        "Strongly Typed",
                        "Object-Oriented",
                        "Component Oriented",
                        "Type Safe",
                        "Scalable and Interoperable",
                        "Modern Programming Paradigms"
                    }
                };

                context.Response.ContentType = "application/json";
                await context.Response.WriteAsync(JsonSerializer.Serialize(features));
            });

            var port = Environment.GetEnvironmentVariable("PORT") ?? "5006";
            app.Urls.Add($"http://0.0.0.0:{port}");

            Console.WriteLine($"C# server is running on port {port}");
            app.Run();
        }
    }
}