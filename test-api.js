const http = require('http');

const BASE_URL = 'http://localhost:3000/api';
let authToken = '';
let groupId = '';
let userId = '';

// Helper function to make HTTP requests
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (authToken) {
      options.headers['Authorization'] = `Bearer ${authToken}`;
    }

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing Expense Splitter APIs\n');

  try {
    // Test 1: Register
    console.log('1️⃣  Testing POST /auth/register');
    const registerRes = await makeRequest('POST', '/auth/register', {
      name: 'Test User',
      email: `testuser${Date.now()}@test.com`,
      password: 'password123',
    });
    console.log(`   Status: ${registerRes.status}`);
    console.log(`   Response:`, registerRes.data);
    if (registerRes.data._id) {
      userId = registerRes.data._id;
      console.log('   ✅ Register successful\n');
    } else {
      console.log('   ❌ Register failed\n');
    }

    // Test 2: Login
    console.log('2️⃣  Testing POST /auth/login');
    const loginRes = await makeRequest('POST', '/auth/login', {
      email: registerRes.data.email,
      password: 'password123',
    });
    console.log(`   Status: ${loginRes.status}`);
    console.log(`   Response:`, loginRes.data);
    if (loginRes.data.token) {
      authToken = loginRes.data.token;
      console.log('   ✅ Login successful\n');
    } else {
      console.log('   ❌ Login failed\n');
    }

    // Test 3: Create Group
    console.log('3️⃣  Testing POST /groups/create');
    const groupRes = await makeRequest('POST', '/groups/create', {
      name: 'Test Group',
    });
    console.log(`   Status: ${groupRes.status}`);
    console.log(`   Response:`, groupRes.data);
    if (groupRes.data._id) {
      groupId = groupRes.data._id;
      console.log('   ✅ Create group successful\n');
    } else {
      console.log('   ❌ Create group failed\n');
    }

    // Test 4: Get Groups
    console.log('4️⃣  Testing GET /groups/');
    const getGroupsRes = await makeRequest('GET', '/groups/');
    console.log(`   Status: ${getGroupsRes.status}`);
    console.log(`   Response:`, getGroupsRes.data);
    if (Array.isArray(getGroupsRes.data)) {
      console.log('   ✅ Get groups successful\n');
    } else {
      console.log('   ❌ Get groups failed\n');
    }

    console.log('✨ All tests completed!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test error:', error.message);
    process.exit(1);
  }
}

// Wait a bit for server to fully start
setTimeout(runTests, 1000);
