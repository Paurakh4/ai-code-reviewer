Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Allow-Credentials': 'false'
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { plan, customerEmail } = await req.json();

    if (!plan) {
      throw new Error('Plan selection is required');
    }

    // Define pricing plans
    const plans = {
      free: {
        amount: 0,
        name: 'Free Plan',
        currency: 'usd',
        interval: null,
        features: ['Up to 3 repositories', '10 code reviews/month', 'Basic issue detection']
      },
      pro: {
        amount: 30,
        name: 'Pro Plan',
        currency: 'usd',
        interval: 'month',
        features: ['Unlimited repositories', 'Unlimited code reviews', 'Advanced AI analysis', 'Learning & custom rules']
      },
      enterprise: {
        amount: 0, // Custom pricing
        name: 'Enterprise Plan',
        currency: 'usd',
        interval: null,
        features: ['Everything in Pro', 'Self-hosted deployment', 'Custom integrations', 'Dedicated support']
      }
    };

    const selectedPlan = plans[plan];
    if (!selectedPlan) {
      throw new Error('Invalid plan selected');
    }

    // Get environment variables
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');

    if (!stripeSecretKey) {
      throw new Error('Stripe secret key not configured');
    }

    if (!serviceRoleKey || !supabaseUrl) {
      throw new Error('Supabase configuration missing');
    }

    // Get current user from auth header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      throw new Error('Authorization header required');
    }

    const token = authHeader.replace('Bearer ', '');
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'apikey': serviceRoleKey
      }
    });

    if (!userResponse.ok) {
      throw new Error('Invalid authentication token');
    }

    const currentUser = await userResponse.json();
    const userId = currentUser.id;
    const userEmail = currentUser.email;

    console.log(`Creating payment for user ${userId}, plan: ${plan}`);

    if (plan === 'free') {
      // For free plan, just update user subscription in database
      const subscriptionData = {
        user_id: userId,
        plan: 'free',
        status: 'active',
        current_period_start: new Date().toISOString(),
        current_period_end: null, // Free plan doesn't expire
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const subResponse = await fetch(`${supabaseUrl}/rest/v1/user_subscriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates'
        },
        body: JSON.stringify(subscriptionData)
      });

      if (!subResponse.ok) {
        const errorText = await subResponse.text();
        throw new Error(`Failed to create free subscription: ${errorText}`);
      }

      return new Response(JSON.stringify({
        data: {
          plan: 'free',
          status: 'active',
          message: 'Free plan activated successfully'
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (plan === 'enterprise') {
      // For enterprise plan, create a contact record
      const contactData = {
        user_id: userId,
        email: userEmail,
        plan_interest: 'enterprise',
        message: `Enterprise plan inquiry from ${userEmail}`,
        status: 'new',
        created_at: new Date().toISOString()
      };

      await fetch(`${supabaseUrl}/rest/v1/enterprise_contacts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contactData)
      });

      return new Response(JSON.stringify({
        data: {
          plan: 'enterprise',
          status: 'contact_requested',
          message: 'Enterprise contact request submitted. Our sales team will reach out within 24 hours.',
          contact_email: 'sales@codora.com'
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // For pro plan, create Stripe payment intent
    if (plan === 'pro') {
      const stripeParams = new URLSearchParams();
      stripeParams.append('amount', (selectedPlan.amount * 100).toString()); // Convert to cents
      stripeParams.append('currency', selectedPlan.currency);
      stripeParams.append('payment_method_types[]', 'card');
      stripeParams.append('metadata[plan]', plan);
      stripeParams.append('metadata[user_id]', userId);
      stripeParams.append('metadata[user_email]', userEmail);
      stripeParams.append('metadata[plan_name]', selectedPlan.name);

      // Create payment intent with Stripe
      const stripeResponse = await fetch('https://api.stripe.com/v1/payment_intents', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${stripeSecretKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: stripeParams.toString()
      });

      if (!stripeResponse.ok) {
        const errorData = await stripeResponse.text();
        console.error('Stripe API error:', errorData);
        throw new Error(`Stripe payment creation failed: ${errorData}`);
      }

      const paymentIntent = await stripeResponse.json();
      console.log('Payment intent created:', paymentIntent.id);

      // Create pending subscription record
      const subscriptionData = {
        user_id: userId,
        plan: plan,
        status: 'pending',
        stripe_payment_intent_id: paymentIntent.id,
        amount: selectedPlan.amount,
        currency: selectedPlan.currency,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const subResponse = await fetch(`${supabaseUrl}/rest/v1/user_subscriptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(subscriptionData)
      });

      if (!subResponse.ok) {
        const errorText = await subResponse.text();
        console.error('Failed to create subscription record:', errorText);
        // Cancel the payment intent if database insertion fails
        try {
          await fetch(`https://api.stripe.com/v1/payment_intents/${paymentIntent.id}/cancel`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${stripeSecretKey}`,
              'Content-Type': 'application/x-www-form-urlencoded'
            }
          });
        } catch (cancelError) {
          console.error('Failed to cancel payment intent:', cancelError);
        }
        throw new Error(`Failed to create subscription: ${errorText}`);
      }

      const subscription = await subResponse.json();

      return new Response(JSON.stringify({
        data: {
          clientSecret: paymentIntent.client_secret,
          paymentIntentId: paymentIntent.id,
          subscriptionId: subscription[0].id,
          plan: plan,
          amount: selectedPlan.amount,
          currency: selectedPlan.currency,
          status: 'pending'
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    throw new Error('Invalid plan type');

  } catch (error) {
    console.error('Subscription creation error:', error);

    const errorResponse = {
      error: {
        code: 'SUBSCRIPTION_CREATION_FAILED',
        message: error.message
      }
    };

    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
