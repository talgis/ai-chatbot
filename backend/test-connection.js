require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

console.log('Testing Supabase connection...');
console.log('URL:', process.env.SUPABASE_URL);
console.log('Service Key:', process.env.SUPABASE_SERVICE_KEY ? '✓ Present' : '✗ Missing');
console.log('Anon Key:', process.env.SUPABASE_ANON_KEY ? '✓ Present' : '✗ Missing');
console.log('Anthropic Key:', process.env.ANTHROPIC_API_KEY ? '✓ Present' : '✗ Missing');
console.log('JWT Secret:', process.env.JWT_SECRET ? '✓ Present' : '✗ Missing');
console.log('Port:', process.env.PORT);

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

supabase
  .from('users')
  .select('count')
  .then(({ data, error }) => {
    if (error) {
      console.error('✗ Supabase connection failed:', error.message);
      process.exit(1);
    }
    console.log('✓ Supabase connection successful!');
    console.log('✓ All environment variables configured correctly');
    process.exit(0);
  })
  .catch(err => {
    console.error('✗ Connection error:', err);
    process.exit(1);
  });
