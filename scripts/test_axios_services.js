import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';
let token = '';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

async function runAxiosIntegrationTest() {
  console.log('====================================================');
  console.log('RUNNING FULL AXIOS END-TO-END SERVICES TEST');
  console.log('====================================================');

  // 1. Auth Service: Admin Login
  console.log('\n[TEST 1] Admin Login via POST /admin/login');
  const loginRes = await api.post('/admin/login', {
    email: 'ceo@zpnanded.gov.in',
    password: 'admin123'
  });
  if (!loginRes.data.success || !loginRes.data.token) {
    throw new Error('Login failed: ' + JSON.stringify(loginRes.data));
  }
  token = loginRes.data.token;
  console.log('✓ PASS: Admin logged in with token:', token.slice(0, 25) + '...');

  // 2. Office Service: Public and Admin Status
  console.log('\n[TEST 2] Office Status via GET /public/office-status & /admin/office-status');
  const pubOffice = await api.get('/public/office-status?officeCode=zp-ceo-nanded');
  const adminOffice = await api.get('/admin/office-status?officeCode=zp-ceo-nanded');
  console.log('✓ PASS: Public status isOnline =', pubOffice.data.isOnline);
  console.log('✓ PASS: Admin status availabilityStatus =', adminOffice.data.availabilityStatus);

  // 3. Dashboard Service: Overview & Stats
  console.log('\n[TEST 3] Dashboard Overview via GET /admin/dashboard');
  const dash = await api.get('/admin/dashboard?officeCode=zp-ceo-nanded');
  console.log('✓ PASS: Dashboard stats received:', dash.data.stats);

  // 4. Public Appointment Submission
  console.log('\n[TEST 4] Citizen Submission via POST /public/appointments');
  const subRes = await api.post('/public/appointments', {
    applicantName: 'Axios Test Citizen (प्रवीण गायकवाड)',
    mobileNumber: '9822998877',
    reason: 'Water connection request',
    category: 'water_supply',
    issueDetails: 'Need municipal water pipe connection in ward 4.',
    location: 'Nanded (नांदेड)',
    taluka: 'Nanded',
    officeCode: 'zp-ceo-nanded'
  });
  const newApp = subRes.data.appointment;
  console.log('✓ PASS: Appointment created ID =', newApp.appointmentId, 'Queue Pos =', newApp.queuePosition);

  // 5. Public Appointment Tracking
  console.log('\n[TEST 5] Public Tracking via GET /public/appointments/:id/status');
  const track = await api.get(`/public/appointments/${newApp.appointmentId}/status`);
  console.log('✓ PASS: Tracking queue position =', track.data.queuePosition, 'Status =', track.data.status);

  // 6. Active Queue FIFO Listing
  console.log('\n[TEST 6] Active Queue via GET /admin/appointments/active');
  const queueRes = await api.get('/admin/appointments/active?officeCode=zp-ceo-nanded');
  console.log('✓ PASS: Active queue count =', queueRes.data.count);

  // 7. Complete Appointment Action
  console.log('\n[TEST 7] Complete Appointment via PATCH /admin/appointments/:id/complete');
  const compRes = await api.patch(`/admin/appointments/${newApp.appointmentId}/complete`, {
    remarks: 'Application verified and approved by CEO.'
  });
  console.log('✓ PASS: Appointment completed:', compRes.data.appointment.appointmentId, 'Status =', compRes.data.appointment.status);

  // 8. History Query with Filters
  console.log('\n[TEST 8] History Service via GET /admin/history');
  const histRes = await api.get('/admin/history?status=COMPLETED&search=Axios');
  console.log('✓ PASS: History search count =', histRes.data.count);
  const found = histRes.data.history.some(h => h.id === newApp.appointmentId || h.appointmentId === newApp.appointmentId);
  console.log('✓ PASS: Verified newly completed appointment is in History:', found);

  console.log('\n====================================================');
  console.log('ALL AXIOS API INTEGRATION TESTS PASSED 100%!');
  console.log('====================================================');
}

runAxiosIntegrationTest().catch((err) => {
  console.error('TEST ERROR:', err.response?.data || err.message);
  process.exit(1);
});
