<?php
// Enable CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Set content type to JSON
header('Content-Type: application/json');

// Sample data
$users = [
    ['id' => 1, 'name' => 'Alice Johnson', 'email' => 'alice@example.com'],
    ['id' => 2, 'name' => 'Bob Smith', 'email' => 'bob@example.com'],
    ['id' => 3, 'name' => 'Carol Davis', 'email' => 'carol@example.com']
];

// Get the requested URI and HTTP method
$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$http_method = $_SERVER['REQUEST_METHOD'];

// Function to send JSON response
function sendJson($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit();
}

// Function to get next user ID
function getNextUserId($users) {
    if (empty($users)) {
        return 1;
    }
    $ids = array_column($users, 'id');
    return max($ids) + 1;
}

// Routing logic
switch ($request_uri) {
    case '/':
        if ($http_method === 'GET') {
            sendJson([
                'message' => 'Welcome to the PHP backend service!',
                'timestamp' => date('c'),
                'language' => 'PHP',
                'runtime' => 'PHP-FPM'
            ]);
        }
        break;
        
    case '/api/php/status':
        if ($http_method === 'GET') {
            sendJson([
                'status' => 'running',
                'language' => 'PHP',
                'framework' => 'Native PHP',
                'version' => phpversion(),
                'uptime' => 0,
                'timestamp' => date('c')
            ]);
        }
        break;
        
    case '/api/users':
        if ($http_method === 'GET') {
            sendJson($users);
        } elseif ($http_method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input || !isset($input['name']) || !isset($input['email'])) {
                sendJson(['error' => 'Name and email are required'], 400);
            }
            
            $newUser = [
                'id' => getNextUserId($users),
                'name' => $input['name'],
                'email' => $input['email']
            ];
            
            $users[] = $newUser;
            sendJson($newUser, 201);
        }
        break;
        
    case (preg_match('/^\/api\/users\/(\d+)$/', $request_uri, $matches) ? $request_uri : !$request_uri):
        if ($http_method === 'GET' && isset($matches[1])) {
            $userId = (int)$matches[1];
            $user = null;
            
            foreach ($users as $u) {
                if ($u['id'] === $userId) {
                    $user = $u;
                    break;
                }
            }
            
            if ($user) {
                sendJson($user);
            } else {
                sendJson(['error' => 'User not found'], 404);
            }
        }
        break;
        
    case '/api/php/hello':
        if ($http_method === 'GET') {
            sendJson([
                'message' => 'Hello from PHP backend!',
                'timestamp' => date('c')
            ]);
        }
        break;
        
    case '/api/php/features':
        if ($http_method === 'GET') {
            sendJson([
                'features' => [
                    'Server-side Scripting',
                    'Open Source',
                    'Cross-platform Compatibility',
                    'Large Community',
                    'Extensive Library Support',
                    'Integration Capabilities'
                ]
            ]);
        }
        break;
        
    default:
        sendJson(['error' => 'Route not found'], 404);
}

// Output server info if accessed directly
if ($request_uri === '/server-info') {
    echo "<pre>";
    echo "PHP Version: " . phpversion() . "\n";
    echo "Server Software: " . $_SERVER['SERVER_SOFTWARE'] ?? 'Unknown' . "\n";
    echo "Server Name: " . $_SERVER['SERVER_NAME'] ?? 'Unknown' . "\n";
    echo "</pre>";
}
?>