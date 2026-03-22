const http = require('http');

const BASE_URL = 'http://localhost:3000/api';
let authToken = '';
let groupId = '';
let userId = '';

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
  console.log('🧪 Testing All Expense Splitter APIs\n');
  console.log('═'.repeat(50) + '\n');

  try {
    // Auth Tests
    console.log('📋 AUTH ENDPOINTS\n');
    
    console.log('1️⃣  POST /auth/register');
    const registerRes = await makeRequest('POST', '/auth/register', {
      name: 'Test User',
      email: `testuser${Date.now()}@test.com`,
      password: 'password123',
    });
    console.log(`   Status: ${registerRes.status} ${registerRes.status === 200 ? '✅' : '❌'}`);
    if (registerRes.data._id) {
      userId = registerRes.data._id;
      console.log(`   User created: ${registerRes.data.email}\n`);
    }

    console.log('2️⃣  POST /auth/login');
    const loginRes = await makeRequest('POST', '/auth/login', {
      email: registerRes.data.email,
      password: 'password123',
    });
    console.log(`   Status: ${loginRes.status} ${loginRes.status === 200 ? '✅' : '❌'}`);
    if (loginRes.data.token) {
      authToken = loginRes.data.token;
      console.log(`   Token received (length: ${authToken.length})\n`);
    }

    // Group Tests
    console.log('\n' + '═'.repeat(50));
    console.log('\n📋 GROUP ENDPOINTS\n');

    console.log('3️⃣  POST /groups/create');
    const groupRes = await makeRequest('POST', '/groups/create', {
      name: 'Test Group',
    });
    console.log(`   Status: ${groupRes.status} ${groupRes.status === 200 ? '✅' : '❌'}`);
    if (groupRes.data._id) {
      groupId = groupRes.data._id;
      console.log(`   Group created: ${groupRes.data.name}\n`);
    }

    console.log('4️⃣  GET /groups/');
    const getGroupsRes = await makeRequest('GET', '/groups/');
    console.log(`   Status: ${getGroupsRes.status} ${getGroupsRes.status === 200 ? '✅' : '❌'}`);
    console.log(`   Groups found: ${getGroupsRes.data.length}\n`);

    // Expense Tests
    console.log('\n' + '═'.repeat(50));
    console.log('\n📋 EXPENSE ENDPOINTS\n');

    console.log('5️⃣  POST /expenses/:groupId/create');
    const expenseRes = await makeRequest('POST', `/expenses/${groupId}/create`, {
      amount: 100,
      splitType: 'equal',
      participants: [
        { userId: userId, share: 50 },
      ],
      description: 'Test Expense',
    });
    console.log(`   Status: ${expenseRes.status} ${expenseRes.status === 200 ? '✅' : '❌'}`);
    if (expenseRes.data._id) {
      console.log(`   Expense created: $${expenseRes.data.amount}\n`);
    } else if (expenseRes.data.msg) {
      console.log(`   Error: ${expenseRes.data.msg}\n`);
    }

    console.log('6️⃣  GET /expenses/:groupId');
    const getExpensesRes = await makeRequest('GET', `/expenses/${groupId}`);
    console.log(`   Status: ${getExpensesRes.status} ${getExpensesRes.status === 200 ? '✅' : '❌'}`);
    if (Array.isArray(getExpensesRes.data)) {
      console.log(`   Expenses found: ${getExpensesRes.data.length}\n`);
    } else {
      console.log(`   Response: ${JSON.stringify(getExpensesRes.data)}\n`);
    }

    console.log('\n' + '═'.repeat(50));
    console.log('\n✨ All API tests completed!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test error:', error.message);
    process.exit(1);
  }
}

setTimeout(runTests, 1000);
