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
    const { provider, code, redirect_uri } = await req.json();
    
    if (!provider || !code) {
      throw new Error('Provider and authorization code are required');
    }

    // Get environment variables
    const githubClientId = Deno.env.get('GITHUB_CLIENT_ID');
    const githubClientSecret = Deno.env.get('GITHUB_CLIENT_SECRET');
    const gitlabClientId = Deno.env.get('GITLAB_CLIENT_ID');
    const gitlabClientSecret = Deno.env.get('GITLAB_CLIENT_SECRET');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');

    if (!serviceRoleKey || !supabaseUrl) {
      throw new Error('Supabase configuration missing');
    }

    let accessToken;
    let userInfo;
    let repositories;

    if (provider === 'github') {
      if (!githubClientId || !githubClientSecret) {
        throw new Error('GitHub OAuth credentials not configured');
      }

      // Exchange code for GitHub access token
      const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          client_id: githubClientId,
          client_secret: githubClientSecret,
          code: code,
          redirect_uri: redirect_uri
        })
      });

      if (!tokenResponse.ok) {
        throw new Error('Failed to exchange GitHub code for token');
      }

      const tokenData = await tokenResponse.json();
      accessToken = tokenData.access_token;

      if (!accessToken) {
        throw new Error('No access token received from GitHub');
      }

      // Get user info from GitHub
      const userResponse = await fetch('https://api.github.com/user', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!userResponse.ok) {
        throw new Error('Failed to fetch GitHub user info');
      }

      userInfo = await userResponse.json();

      // Get repositories from GitHub
      const reposResponse = await fetch('https://api.github.com/user/repos?sort=updated&per_page=50', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!reposResponse.ok) {
        throw new Error('Failed to fetch GitHub repositories');
      }

      const reposData = await reposResponse.json();
      repositories = reposData.map((repo: any) => ({
        provider_id: repo.id.toString(),
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description || '',
        language: repo.language || 'Unknown',
        stars: repo.stargazers_count,
        watchers: repo.watchers_count,
        last_updated: repo.updated_at,
        is_private: repo.private,
        clone_url: repo.clone_url,
        ssh_url: repo.ssh_url,
        default_branch: repo.default_branch || 'main'
      }));

    } else if (provider === 'gitlab') {
      if (!gitlabClientId || !gitlabClientSecret) {
        throw new Error('GitLab OAuth credentials not configured');
      }

      // Exchange code for GitLab access token
      const tokenParams = new URLSearchParams();
      tokenParams.append('client_id', gitlabClientId);
      tokenParams.append('client_secret', gitlabClientSecret);
      tokenParams.append('code', code);
      tokenParams.append('grant_type', 'authorization_code');
      tokenParams.append('redirect_uri', redirect_uri);

      const tokenResponse = await fetch('https://gitlab.com/oauth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: tokenParams.toString()
      });

      if (!tokenResponse.ok) {
        throw new Error('Failed to exchange GitLab code for token');
      }

      const tokenData = await tokenResponse.json();
      accessToken = tokenData.access_token;

      if (!accessToken) {
        throw new Error('No access token received from GitLab');
      }

      // Get user info from GitLab
      const userResponse = await fetch('https://gitlab.com/api/v4/user', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!userResponse.ok) {
        throw new Error('Failed to fetch GitLab user info');
      }

      userInfo = await userResponse.json();

      // Get repositories from GitLab
      const reposResponse = await fetch('https://gitlab.com/api/v4/projects?membership=true&sort=updated_at&per_page=50', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!reposResponse.ok) {
        throw new Error('Failed to fetch GitLab repositories');
      }

      const reposData = await reposResponse.json();
      repositories = reposData.map((repo: any) => ({
        provider_id: repo.id.toString(),
        name: repo.name,
        full_name: repo.path_with_namespace,
        description: repo.description || '',
        language: repo.languages ? Object.keys(repo.languages)[0] : 'Unknown',
        stars: repo.star_count,
        watchers: repo.star_count, // GitLab doesn't have separate watchers
        last_updated: repo.last_activity_at,
        is_private: repo.visibility === 'private',
        clone_url: repo.http_url_to_repo,
        ssh_url: repo.ssh_url_to_repo,
        default_branch: repo.default_branch || 'main'
      }));
    } else {
      throw new Error('Unsupported provider');
    }

    // Get current user from auth header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      throw new Error('Authorization header required');
    }

    const token = authHeader.replace('Bearer ', '');
    const currentUserResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'apikey': serviceRoleKey
      }
    });

    if (!currentUserResponse.ok) {
      throw new Error('Invalid authentication token');
    }

    const currentUser = await currentUserResponse.json();
    const userId = currentUser.id;

    // Store GitHub installation data
    const installationData = {
      user_id: userId,
      provider: provider,
      provider_user_id: userInfo.id.toString(),
      provider_username: userInfo.login || userInfo.username,
      access_token: accessToken,
      avatar_url: userInfo.avatar_url,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Upsert GitHub installation
    const installResponse = await fetch(`${supabaseUrl}/rest/v1/github_installations`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${serviceRoleKey}`,
        'apikey': serviceRoleKey,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      },
      body: JSON.stringify(installationData)
    });

    if (!installResponse.ok) {
      const errorText = await installResponse.text();
      throw new Error(`Failed to store installation data: ${errorText}`);
    }

    // Store repositories in database
    for (const repo of repositories) {
      const repoData = {
        user_id: userId,
        provider: provider,
        provider_repo_id: repo.provider_id,
        repo_name: repo.name,
        repo_url: repo.clone_url,
        full_name: repo.full_name,
        description: repo.description,
        language: repo.language,
        stars: repo.stars,
        watchers: repo.watchers,
        is_private: repo.is_private,
        default_branch: repo.default_branch,
        last_updated: repo.last_updated,
        is_active: true,
        created_at: new Date().toISOString()
      };

      await fetch(`${supabaseUrl}/rest/v1/repositories`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates'
        },
        body: JSON.stringify(repoData)
      });
    }

    return new Response(JSON.stringify({
      data: {
        provider: provider,
        user: {
          id: userInfo.id,
          username: userInfo.login || userInfo.username,
          avatar_url: userInfo.avatar_url
        },
        repositories_count: repositories.length,
        repositories: repositories.slice(0, 10) // Return first 10 repos
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Repository OAuth error:', error);

    const errorResponse = {
      error: {
        code: 'REPOSITORY_OAUTH_FAILED',
        message: error.message
      }
    };

    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
