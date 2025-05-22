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
      PORT: 3099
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
      'post-deploy': 'npm ci && npm run build && cp /root/.env /root/timeshare/current/ && pm2 reload ecosystem.config.js --env production',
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
