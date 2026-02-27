require 'sinatra'
require 'json'
require 'time'

# Enable CORS
before do
  headers 'Access-Control-Allow-Origin' => '*',
          'Access-Control-Allow-Methods' => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
          'Access-Control-Allow-Headers' => 'Content-Type'
end

# Handle preflight requests
options '*' do
  response.headers['Allow'] = 'GET, POST, PUT, DELETE, OPTIONS'
  status 200
end

# Sample data
$users = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com' },
  { id: 3, name: 'Carol Davis', email: 'carol@example.com' }
]

# Helper method to find next ID
def next_id
  $users.empty? ? 1 : $users.map { |u| u[:id] }.max + 1
end

# Routes
get '/' do
  content_type :json
  {
    message: 'Welcome to the Ruby backend service!',
    timestamp: Time.now.iso8601,
    language: 'Ruby',
    runtime: 'Sinatra'
  }.to_json
end

get '/api/ruby/status' do
  content_type :json
  {
    status: 'running',
    language: 'Ruby',
    framework: 'Sinatra',
    version: RUBY_VERSION,
    uptime: 0,
    timestamp: Time.now.iso8601
  }.to_json
end

get '/api/users' do
  content_type :json
  $users.to_json
end

get '/api/users/:id' do
  content_type :json
  user = $users.find { |u| u[:id] == params[:id].to_i }
  
  if user
    user.to_json
  else
    status 404
    { error: 'User not found' }.to_json
  end
end

post '/api/users' do
  content_type :json
  begin
    user_data = JSON.parse(request.body.read, symbolize_names: true)
    
    new_user = {
      id: next_id,
      name: user_data[:name],
      email: user_data[:email]
    }
    
    $users << new_user
    status 201
    new_user.to_json
  rescue JSON::ParserError
    status 400
    { error: 'Invalid JSON' }.to_json
  end
end

get '/api/ruby/hello' do
  content_type :json
  {
    message: 'Hello from Ruby backend!',
    timestamp: Time.now.iso8601
  }.to_json
end

get '/api/ruby/features' do
  content_type :json
  {
    features: [
      'Dynamic Typing',
      'Metaprogramming',
      'Everything is an Expression',
      'Blocks and Closures',
      'Flexible Syntax',
      'Rich Standard Library'
    ]
  }.to_json
end

# Set port
set :port, ENV['PORT'] || 5005
set :bind, '0.0.0.0'

puts "Ruby server is running on port #{settings.port}"