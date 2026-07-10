const API_URL = 'http://localhost:3000/api';

async function request(path, options = {}) {
  const url = `${API_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  
  const status = response.status;
  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    // Response might not be JSON
  }
  return { status, data };
}

async function login(email, password) {
  const res = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  if (res.status !== 200) {
    throw new Error(`Login failed for ${email}: ${JSON.stringify(res.data)}`);
  }
  return res.data;
}

async function runTests() {
  console.log('==================================================');
  console.log('Starting Sabi Core Multi-Tenant API RLS Tests...');
  console.log('==================================================\n');

  let alphaSynthesisId = null;
  let betaSynthesisId = null;

  // ----------------------------------------------------
  // Scenario 1: admin@alpha.com (OWNER of Alpha Health Group)
  // ----------------------------------------------------
  console.log('--- Scenario 1: OWNER of Alpha Health Group (admin@alpha.com) ---');
  const alphaAdmin = await login('admin@alpha.com', 'password123');
  console.log(`✓ Login successful. User: ${alphaAdmin.user.email}, Role: ${alphaAdmin.user.role}, Tenant: ${alphaAdmin.user.clientId}`);

  const alphaAdminHeaders = { 'Authorization': `Bearer ${alphaAdmin.token}` };
  
  // Test Read
  const alphaRead = await request('/syntheses', { headers: alphaAdminHeaders });
  if (alphaRead.status !== 200) {
    throw new Error(`Failed to fetch syntheses: ${JSON.stringify(alphaRead.data)}`);
  }
  console.log(`✓ Fetched syntheses meta: ${JSON.stringify(alphaRead.data.meta)}`);
  
  const alphaSyntheses = alphaRead.data.data;
  console.log(`✓ Found ${alphaSyntheses.length} synthesis items.`);
  
  const containsBetaData = alphaSyntheses.some(s => s.title.includes('Metabolic'));
  console.log(`✓ Tenant Isolation: Contains Metabolic Health (Client 2)? ${containsBetaData ? '❌ YES (FAIL)' : '✅ NO (PASS)'}`);
  if (containsBetaData) throw new Error('Data breach: Client 1 accessed Client 2 data!');

  const alphaSynthesis = alphaSyntheses.find(s => s.title === 'Q3 Clinical Trials');
  if (!alphaSynthesis) throw new Error('Could not find Q3 Clinical Trials synthesis!');
  alphaSynthesisId = alphaSynthesis.id;
  console.log(`✓ Found Q3 Clinical Trials. Studies count: ${alphaSynthesis.studies.length}`);

  // Test Write (OWNER role)
  console.log('Attempting to create a study as OWNER (should succeed)...');
  const createStudyOwner = await request('/studies', {
    method: 'POST',
    headers: alphaAdminHeaders,
    body: JSON.stringify({
      title: 'Alpha Admin Innovative Sleep Study',
      authors: 'Dr. Alpha Admin',
      year: 2026,
      abstract: 'Testing RLS functionality and access controls within the B3 platform scope.',
      synthesisId: alphaSynthesisId
    })
  });
  console.log(`✓ Create Study status: ${createStudyOwner.status} (Expected: 201)`);
  if (createStudyOwner.status !== 201) {
    throw new Error(`Failed to create study as OWNER: ${JSON.stringify(createStudyOwner.data)}`);
  }
  console.log(`✓ Created Study ID: ${createStudyOwner.data.id}`);

  console.log('\n----------------------------------------------------');

  // ----------------------------------------------------
  // Scenario 2: analyst@alpha.com (VIEWER of Alpha Health Group)
  // ----------------------------------------------------
  console.log('--- Scenario 2: VIEWER of Alpha Health Group (analyst@alpha.com) ---');
  const alphaAnalyst = await login('analyst@alpha.com', 'password123');
  console.log(`✓ Login successful. User: ${alphaAnalyst.user.email}, Role: ${alphaAnalyst.user.role}, Tenant: ${alphaAnalyst.user.clientId}`);

  const alphaAnalystHeaders = { 'Authorization': `Bearer ${alphaAnalyst.token}` };

  // Test Read (VIEWER role)
  const analystRead = await request('/syntheses', { headers: alphaAnalystHeaders });
  console.log(`✓ Read status: ${analystRead.status} (Expected: 200). Meta: ${JSON.stringify(analystRead.data.meta)}`);
  if (analystRead.status !== 200) {
    throw new Error('VIEWER should be able to read data');
  }

  // Test Write (VIEWER role - should fail via RLS policy)
  console.log('Attempting to create a study as VIEWER (should be forbidden)...');
  const createStudyViewer = await request('/studies', {
    method: 'POST',
    headers: alphaAnalystHeaders,
    body: JSON.stringify({
      title: 'Unauthorized Sleep Study',
      authors: 'Mr. Viewer',
      year: 2026,
      abstract: 'This write should fail at the RLS database layer.',
      synthesisId: alphaSynthesisId
    })
  });
  console.log(`✓ Create Study status: ${createStudyViewer.status} (Expected: 403)`);
  console.log(`✓ Error response: ${JSON.stringify(createStudyViewer.data)}`);
  if (createStudyViewer.status !== 403) {
    throw new Error(`Write did not fail as expected for VIEWER role! Status: ${createStudyViewer.status}`);
  }

  console.log('\n----------------------------------------------------');

  // ----------------------------------------------------
  // Scenario 3: boss@beta.com (OWNER of Beta Metabolic Lab)
  // ----------------------------------------------------
  console.log('--- Scenario 3: OWNER of Beta Metabolic Lab (boss@beta.com) ---');
  const betaOwner = await login('boss@beta.com', 'password123');
  console.log(`✓ Login successful. User: ${betaOwner.user.email}, Role: ${betaOwner.user.role}, Tenant: ${betaOwner.user.clientId}`);

  const betaOwnerHeaders = { 'Authorization': `Bearer ${betaOwner.token}` };

  // Test Read
  const betaRead = await request('/syntheses', { headers: betaOwnerHeaders });
  if (betaRead.status !== 200) {
    throw new Error(`Failed to fetch syntheses for Beta: ${JSON.stringify(betaRead.data)}`);
  }
  console.log(`✓ Fetched syntheses meta: ${JSON.stringify(betaRead.data.meta)}`);
  
  const betaSyntheses = betaRead.data.data;
  console.log(`✓ Found ${betaSyntheses.length} synthesis items.`);
  
  const containsAlphaData = betaSyntheses.some(s => s.title.includes('Clinical'));
  console.log(`✓ Tenant Isolation: Contains Q3 Clinical Trials (Client 1)? ${containsAlphaData ? '❌ YES (FAIL)' : '✅ NO (PASS)'}`);
  if (containsAlphaData) throw new Error('Data breach: Client 2 accessed Client 1 data!');

  const betaSynthesis = betaSyntheses.find(s => s.title === 'Metabolic Health Synthesis');
  if (!betaSynthesis) throw new Error('Could not find Metabolic Health Synthesis!');
  betaSynthesisId = betaSynthesis.id;
  console.log(`✓ Found Metabolic Health Synthesis. Studies count: ${betaSynthesis.studies.length}`);

  // Test Cross-Tenant Write (OWNER of Client 2 trying to write to Client 1's Synthesis)
  console.log(`Attempting to write to Client 1's synthesis (${alphaSynthesisId}) from Client 2's session (should be forbidden)...`);
  const createCrossTenantStudy = await request('/studies', {
    method: 'POST',
    headers: betaOwnerHeaders,
    body: JSON.stringify({
      title: 'Cross Tenant Hack Study',
      authors: 'Hacker',
      year: 2026,
      abstract: 'Trying to inject data into another client.',
      synthesisId: alphaSynthesisId
    })
  });
  console.log(`✓ Create Cross-Tenant Study status: ${createCrossTenantStudy.status} (Expected: 403)`);
  console.log(`✓ Error response: ${JSON.stringify(createCrossTenantStudy.data)}`);
  if (createCrossTenantStudy.status !== 403) {
    throw new Error(`Cross-tenant write did not fail as expected! Status: ${createCrossTenantStudy.status}`);
  }

  console.log('\n==================================================');
  console.log('✅ ALL MULTI-TENANT RLS TESTS PASSED SUCCESSFULLY!');
  console.log('==================================================');
}

runTests().catch(e => {
  console.error('\n❌ TEST SUITE FAILED:', e);
  process.exit(1);
});
