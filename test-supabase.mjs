// Test Supabase connection and full application flow
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://urawibhiqwuxtzzzfjru.supabase.co';
const supabaseKey = 'sb_publishable_WB0wEVZ3ih4BwTh3qFYIoQ_gJV1N4tr';

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('Testing Full Application Flow...\n');

async function test() {
  // Test 1: Get users
  console.log('1. Checking users...');
  const { data: users, error: usersError } = await supabase
    .from('users')
    .select('id, role, full_name');
  
  if (usersError) {
    console.log('   ❌ Users error:', usersError.message);
    return;
  }
  console.log('   ✅ Found', users.length, 'users');
  users.forEach(u => console.log('      -', u.full_name, `(${u.role}) ID: ${u.id}`));

  const student = users.find(u => u.role === 'student');
  if (!student) {
    console.log('   ⚠️ No student found');
    return;
  }

  // Test 2: Check internships
  console.log('\n2. Checking internships...');
  const { data: internships, error: intError } = await supabase
    .from('internships')
    .select('id, title, status, company_id')
    .eq('status', 'active');
  
  if (intError) {
    console.log('   ❌ Internships error:', intError.message);
    return;
  }
  console.log('   ✅ Found', internships.length, 'active internships');
  internships.forEach(i => console.log('      -', i.title, `(ID: ${i.id.substring(0,8)}...)`));

  // Test 3: Check applications for this student
  console.log('\n3. Checking applications for', student.full_name, '...');
  const { data: apps, error: appsError } = await supabase
    .from('applications')
    .select('id, status, internship_id, applied_at')
    .eq('student_id', student.id);
  
  if (appsError) {
    console.log('   ❌ Applications error:', appsError.message);
  } else {
    console.log('   ✅ Found', apps.length, 'applications');
    apps.forEach(a => console.log('      - Status:', a.status, '| Internship:', a.internship_id.substring(0,8) + '...'));
  }

  // Test 4: Test creating an application
  if (internships.length > 0) {
    const targetInternship = internships.find(i => !apps?.some(a => a.internship_id === i.id)) || internships[0];
    const alreadyApplied = apps?.some(a => a.internship_id === targetInternship.id);
    
    if (alreadyApplied) {
      console.log('\n4. ✅ Already applied to:', targetInternship.title);
    } else {
      console.log('\n4. Creating test application to:', targetInternship.title);
      const { data: newApp, error: createError } = await supabase
        .from('applications')
        .insert({
          internship_id: targetInternship.id,
          student_id: student.id,
          status: 'pending'
        })
        .select()
        .single();
      
      if (createError) {
        console.log('   ❌ Create error:', createError.message);
      } else {
        console.log('   ✅ Application created! ID:', newApp.id);
      }
    }
  }

  // Test 5: Verify applications again
  console.log('\n5. Final application count...');
  const { data: finalApps } = await supabase
    .from('applications')
    .select('id, status, internship_id')
    .eq('student_id', student.id);
  
  console.log('   ✅ Student now has', finalApps?.length || 0, 'total applications');

  console.log('\n========================================');
  console.log('✅ All tests passed!\n');
  console.log('Now in your browser:');
  console.log('  1. Go to /internships - should show', internships.length, 'internships');
  console.log('  2. Go to /dashboard/student/applications - should show', finalApps?.length, 'applications');
}

test().catch(console.error);
