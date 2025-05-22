module.exports = {
  apps: [{
    name: 'timeshare-app',
    script: './node_modules/next/dist/bin/next',
    args: 'start',
    cwd: '/root/timeshare/current',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3099
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3099,
      CLOCKODO_API_USER: 'niclas@niclas.xyz',
      CLOCKODO_API_KEY: 'c6b964bfc30e417b3ee15abaeadbee54',
      CLOCKODO_API_BASE: 'https://my.clockodo.com/api/v2',
      JWT_SECRET: '1105404663ea3a7eb9f2626e1db635de3bc0ecb1322fc57c6b128f055cf7fc4ab5c57e535afa707043d00fe0c24266f4cf9d26d510e04ce6ed0acf154b3cf855c59220053153765c9287b4ed5efcef531e0e150f91d198a0c29d85d74a5656efc4ebf9e1ec9333cbebe38901328df0f464fa86a8008baf4ae37934032ce3d4bc34615e6f5864152b2671c6bf1159eecffadec667e92477e1f1007f52fd1a39b3d07726d2acffc2c9ec7745185d48ee44cd8ccf85ec14ec9b1c4f64ea2e93f03b54cbd8514b646b2e9769d8463fbd8e090e548141936c22542c28aded99d28ec0ac3854357031f962e719b2d61d263b5d4e52bde45aae1a83a2e72e00c2771ed004f17107a791a6e920aba72a2a819d294e4f98eb48b3981af4987ef290d85de53f0b55de552ff943f95eb7d5d987d59c06be71d75c12a90dc439f112ba1cf4ff6ce337480291eff102f6d0c59f1bb2a49435cc7c69eb8cc5721ccdd114e65c5b64edf1270ea447f0ff98b0f6f6b198976b4ed7cfc88e37de81a7615c969ebdfcb37afa2f0c69e4480073f12289a421ce6343e09522ad0a2fe91b1677c427cd228067b792bbae172f34635eb7c2e1885ff75d6a64fe42698cb964bdf6a3a23363a44e0668aac3fac2a90f28bbf9807785f6ad9cdae73cd1e3b2579cecd9a811cbc223bd7adf82b08480e0fbeb3df836c344bfdfbcb9d0059d5a44da09cbff95c9',
      NEXT_PUBLIC_BASE_URL: 'https://time.niclas.xyz/'
    },
    log_file: './logs/combined.log',
    out_file: './logs/out.log',
    error_file: './logs/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm Z',
    merge_logs: true,
    max_memory_restart: '1G',
    watch: false,
    ignore_watch: [
      'node_modules',
      'logs',
      '.git'
    ]
  }],

  // Deployment Configuration
  deploy: {
    production: {
      user: 'root',
      host: ['192.168.178.66'],
      ref: 'origin/main',
      repo: 'git@github.com:niclas3332/timeshare.git',
      path: '/root/timeshare/',
      'pre-setup': 'echo "Setting up production environment"',
      'post-setup': 'echo "Setup completed"',
      'pre-deploy-local': 'echo "Starting local pre-deploy tasks"',
      'pre-deploy': 'pm2 stop timeshare-app || true',
      'post-deploy': 'npm ci && npm run build && pm2 reload ecosystem.config.js --env production',
      env: {
        NODE_ENV: 'production',
        PORT: 3099
        
      }
    },
    
    staging: {
      user: 'root',
      host: ['192.168.178.66'],
      ref: 'origin/develop',
      repo: 'git@github.com:niclas3332/timeshare.git',
      path: '/root/timeshare-staging/',
      'post-deploy': 'npm ci && npm run build && pm2 reload ecosystem.config.js --env staging',
      env: {
        NODE_ENV: 'staging',
        PORT: 3098
      }
    }
  }
};
