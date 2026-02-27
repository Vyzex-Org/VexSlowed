#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <algorithm>
#include <ctime>

// Structure to represent a user
struct User {
    int id;
    std::string name;
    std::string email;
    
    User(int _id, const std::string& _name, const std::string& _email) 
        : id(_id), name(_name), email(_email) {}
};

// Class to manage users
class UserManager {
private:
    std::vector<User> users;
    
public:
    UserManager() {
        // Initialize with sample data
        users.emplace_back(1, "Alice Johnson", "alice@example.com");
        users.emplace_back(2, "Bob Smith", "bob@example.com");
        users.emplace_back(3, "Carol Davis", "carol@example.com");
    }
    
    // Get all users
    std::vector<User> getAllUsers() const {
        return users;
    }
    
    // Find user by ID
    User* findUserById(int id) {
        auto it = std::find_if(users.begin(), users.end(), 
                              [id](const User& user) { return user.id == id; });
        return (it != users.end()) ? &(*it) : nullptr;
    }
    
    // Add a new user
    void addUser(const std::string& name, const std::string& email) {
        int newId = users.empty() ? 1 : users.back().id + 1;
        users.emplace_back(newId, name, email);
    }
    
    // Get next available ID
    int getNextId() const {
        return users.empty() ? 1 : users.back().id + 1;
    }
};

// Class to represent service status
class ServiceStatus {
public:
    std::string status;
    std::string language;
    std::string framework;
    std::string version;
    double uptime;
    std::string timestamp;
    
    ServiceStatus() {
        status = "running";
        language = "C++";
        framework = "Standard C++ Library";
        version = "__cplusplus";
        uptime = 0.0;
        
        // Generate timestamp
        std::time_t now = std::time(0);
        char* timeChar = std::ctime(&now);
        timestamp = std::string(timeChar);
    }
    
    void printStatus() const {
        std::cout << "Status: " << status << std::endl;
        std::cout << "Language: " << language << std::endl;
        std::cout << "Framework: " << framework << std::endl;
        std::cout << "Version: " << version << std::endl;
        std::cout << "Uptime: " << uptime << std::endl;
        std::cout << "Timestamp: " << timestamp;
    }
};

// Function to get C++ features
std::vector<std::string> getCPlusPlusFeatures() {
    return {
        "High Performance",
        "Memory Control",
        "Object-Oriented Programming",
        "Generic Programming",
        "Low-Level Operations",
        "STL (Standard Template Library)"
    };
}

int main() {
    std::cout << "C++ Backend Service Started" << std::endl;
    
    UserManager userManager;
    ServiceStatus serviceStatus;
    
    std::cout << "\n--- Service Status ---" << std::endl;
    serviceStatus.printStatus();
    
    std::cout << "\n--- Available C++ Features ---" << std::endl;
    auto features = getCPlusPlusFeatures();
    for (const auto& feature : features) {
        std::cout << "- " << feature << std::endl;
    }
    
    std::cout << "\n--- Sample Users ---" << std::endl;
    auto users = userManager.getAllUsers();
    for (const auto& user : users) {
        std::cout << "ID: " << user.id 
                  << ", Name: " << user.name 
                  << ", Email: " << user.email << std::endl;
    }
    
    // Example of adding a new user
    std::cout << "\n--- Adding New User ---" << std::endl;
    userManager.addUser("David Wilson", "david@example.com");
    
    User* newUser = userManager.findUserById(userManager.getNextId()-1);
    if (newUser) {
        std::cout << "Added user - ID: " << newUser->id 
                  << ", Name: " << newUser->name 
                  << ", Email: " << newUser->email << std::endl;
    }
    
    std::cout << "\nC++ Backend Service Running Successfully!" << std::endl;
    
    return 0;
}