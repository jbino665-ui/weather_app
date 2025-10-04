# 🚀 Deployment Guide - NASA Weather Likelihood Dashboard

## Overview

This guide covers deploying your NASA Weather Dashboard to production hosting services.

---

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Variables](#environment-variables)
3. [Backend Deployment](#backend-deployment)
   - [Heroku](#option-1-heroku)
   - [DigitalOcean](#option-2-digitalocean)
   - [AWS EC2](#option-3-aws-ec2)
4. [Frontend Deployment](#frontend-deployment)
   - [Vercel](#option-1-vercel-recommended)
   - [Netlify](#option-2-netlify)
   - [AWS S3 + CloudFront](#option-3-aws-s3--cloudfront)
5. [Full-Stack Deployment](#full-stack-deployment)
6. [Post-Deployment](#post-deployment)
7. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Pre-Deployment Checklist

Before deploying, ensure:

- [ ] Application works locally (run `npm run dev`)
- [ ] All tests pass (see TESTING_GUIDE.md)
- [ ] NASA API key obtained (free from https://api.nasa.gov/)
- [ ] Git repository created (optional but recommended)
- [ ] Environment variables documented
- [ ] Database configured (if using MongoDB)
- [ ] Error handling tested
- [ ] Security best practices followed

---

## Environment Variables

### Backend Environment Variables

Create `.env` file for backend:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# NASA API
NASA_API_KEY=your_nasa_api_key_here

# Frontend URL (for CORS)
CLIENT_URL=https://your-frontend-domain.com

# Database (Optional)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nasa-weather

# Cache Configuration
CACHE_TTL=86400

# Export Directory
EXPORT_DIR=./exports
```

### Frontend Environment Variables

Create `.env` file in `client/` directory:

```env
# API URL
REACT_APP_API_URL=https://your-backend-domain.com/api

# Optional: Analytics
REACT_APP_GA_ID=your_google_analytics_id
```

---

## Backend Deployment

### Option 1: Heroku

**Pros**: Easy setup, free tier available, automatic SSL
**Cons**: Free tier sleeps after 30 min inactivity

#### Steps:

1. **Install Heroku CLI**
   ```bash
   # Download from: https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   heroku create nasa-weather-backend
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set NASA_API_KEY=your_key_here
   heroku config:set NODE_ENV=production
   heroku config:set CLIENT_URL=https://your-frontend.vercel.app
   ```

5. **Create Procfile** (in root directory)
   ```
   web: node server/index.js
   ```

6. **Deploy**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

7. **Verify**
   ```bash
   heroku open
   heroku logs --tail
   ```

#### Heroku Configuration

**package.json** (ensure this is present):
```json
{
  "engines": {
    "node": "18.x",
    "npm": "9.x"
  },
  "scripts": {
    "start": "node server/index.js"
  }
}
```

---

### Option 2: DigitalOcean

**Pros**: More control, better performance, affordable
**Cons**: Requires more setup

#### Steps:

1. **Create Droplet**
   - Go to DigitalOcean dashboard
   - Create new Droplet (Ubuntu 22.04)
   - Choose $6/month plan (1GB RAM)
   - Add SSH key

2. **SSH into Server**
   ```bash
   ssh root@your_droplet_ip
   ```

3. **Install Node.js**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Install PM2** (Process Manager)
   ```bash
   sudo npm install -g pm2
   ```

5. **Clone Repository**
   ```bash
   git clone https://github.com/yourusername/nasa-weather-dashboard.git
   cd nasa-weather-dashboard
   ```

6. **Install Dependencies**
   ```bash
   npm install
   ```

7. **Create .env File**
   ```bash
   nano .env
   # Add your environment variables
   ```

8. **Start with PM2**
   ```bash
   pm2 start server/index.js --name nasa-backend
   pm2 save
   pm2 startup
   ```

9. **Setup Nginx** (Reverse Proxy)
   ```bash
   sudo apt install nginx
   sudo nano /etc/nginx/sites-available/nasa-backend
   ```

   Add configuration:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   Enable site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/nasa-backend /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

10. **Setup SSL with Let's Encrypt**
    ```bash
    sudo apt install certbot python3-certbot-nginx
    sudo certbot --nginx -d your-domain.com
    ```

---

### Option 3: AWS EC2

**Pros**: Highly scalable, AWS ecosystem integration
**Cons**: More complex, can be expensive

#### Steps:

1. **Launch EC2 Instance**
   - Go to AWS Console → EC2
   - Launch Instance (Ubuntu 22.04)
   - Choose t2.micro (free tier eligible)
   - Configure security group (allow ports 22, 80, 443, 5000)

2. **Connect to Instance**
   ```bash
   ssh -i your-key.pem ubuntu@your-ec2-ip
   ```

3. **Follow Similar Steps as DigitalOcean**
   - Install Node.js
   - Install PM2
   - Clone repository
   - Setup Nginx
   - Configure SSL

4. **Use AWS Services**
   - **RDS**: For MongoDB/PostgreSQL database
   - **S3**: For export file storage
   - **CloudWatch**: For monitoring
   - **Route 53**: For DNS management

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

**Pros**: Optimized for React, automatic deployments, free SSL
**Cons**: Limited to static sites

#### Steps:

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login**
   ```bash
   vercel login
   ```

3. **Configure Build**
   
   Create `vercel.json` in `client/` directory:
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "build",
     "framework": "create-react-app",
     "env": {
       "REACT_APP_API_URL": "https://your-backend.herokuapp.com/api"
     }
   }
   ```

4. **Deploy**
   ```bash
   cd client
   vercel
   ```

5. **Set Environment Variables** (in Vercel dashboard)
   - Go to Project Settings → Environment Variables
   - Add `REACT_APP_API_URL`

6. **Setup Custom Domain** (optional)
   - Go to Project Settings → Domains
   - Add your domain

---

### Option 2: Netlify

**Pros**: Easy setup, continuous deployment, free tier
**Cons**: Similar to Vercel

#### Steps:

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login**
   ```bash
   netlify login
   ```

3. **Create `netlify.toml`** in `client/` directory:
   ```toml
   [build]
     command = "npm run build"
     publish = "build"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200

   [build.environment]
     REACT_APP_API_URL = "https://your-backend.herokuapp.com/api"
   ```

4. **Deploy**
   ```bash
   cd client
   netlify deploy --prod
   ```

---

### Option 3: AWS S3 + CloudFront

**Pros**: Highly scalable, AWS integration, CDN included
**Cons**: More complex setup

#### Steps:

1. **Build React App**
   ```bash
   cd client
   npm run build
   ```

2. **Create S3 Bucket**
   - Go to AWS Console → S3
   - Create bucket (e.g., `nasa-weather-dashboard`)
   - Enable static website hosting
   - Set bucket policy for public read

3. **Upload Build Files**
   ```bash
   aws s3 sync build/ s3://nasa-weather-dashboard
   ```

4. **Create CloudFront Distribution**
   - Go to CloudFront
   - Create distribution
   - Origin: Your S3 bucket
   - Enable HTTPS
   - Set default root object: `index.html`

5. **Configure Error Pages**
   - Error page: 404
   - Response page: `/index.html`
   - Response code: 200

---

## Full-Stack Deployment

### Option: Single Server (DigitalOcean/AWS)

Deploy both frontend and backend on same server:

1. **Build Frontend**
   ```bash
   cd client
   npm run build
   ```

2. **Serve Frontend from Backend**
   
   Update `server/index.js`:
   ```javascript
   // Serve static files from React app
   app.use(express.static(path.join(__dirname, '../client/build')));

   // All other routes return React app
   app.get('*', (req, res) => {
     res.sendFile(path.join(__dirname, '../client/build/index.html'));
   });
   ```

3. **Deploy as Single Application**
   ```bash
   pm2 start server/index.js
   ```

---

## Post-Deployment

### 1. Verify Deployment

**Backend Health Check**:
```bash
curl https://your-backend.com/api/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "NASA Weather Dashboard API is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Frontend Check**:
- Open https://your-frontend.com
- Verify all components load
- Test location selection
- Test weather analysis
- Test exports

### 2. Update CORS Settings

In backend `.env`:
```env
CLIENT_URL=https://your-actual-frontend-domain.com
```

### 3. Setup Custom Domain

**For Backend (Heroku)**:
```bash
heroku domains:add api.yourdomain.com
```

**For Frontend (Vercel)**:
- Go to Project Settings → Domains
- Add `yourdomain.com`
- Update DNS records

### 4. Enable HTTPS

- **Heroku**: Automatic
- **Vercel/Netlify**: Automatic
- **DigitalOcean/AWS**: Use Let's Encrypt or AWS Certificate Manager

### 5. Setup Monitoring

**Backend Monitoring**:
- Use PM2 monitoring: `pm2 monit`
- Setup error logging (e.g., Sentry)
- Configure uptime monitoring (e.g., UptimeRobot)

**Frontend Monitoring**:
- Google Analytics
- Sentry for error tracking
- Vercel Analytics

---

## Monitoring & Maintenance

### Performance Monitoring

1. **Backend Performance**
   ```bash
   # PM2 monitoring
   pm2 monit
   
   # View logs
   pm2 logs nasa-backend
   
   # Check memory usage
   pm2 show nasa-backend
   ```

2. **API Response Times**
   - Monitor `/api/weather/analyze` endpoint
   - Target: <5 seconds for first request
   - Target: <1 second for cached requests

3. **Error Rates**
   - Monitor 4xx and 5xx errors
   - Setup alerts for high error rates

### Regular Maintenance

**Weekly**:
- [ ] Check error logs
- [ ] Monitor API usage
- [ ] Verify backups (if using database)

**Monthly**:
- [ ] Update dependencies: `npm update`
- [ ] Review security vulnerabilities: `npm audit`
- [ ] Check disk space
- [ ] Review performance metrics

**Quarterly**:
- [ ] Update Node.js version
- [ ] Review and optimize database
- [ ] Update SSL certificates (if manual)
- [ ] Performance optimization

### Backup Strategy

**If Using Database**:
```bash
# MongoDB backup
mongodump --uri="mongodb+srv://..." --out=/backups/$(date +%Y%m%d)

# Automated daily backups
crontab -e
0 2 * * * /path/to/backup-script.sh
```

**Export Files**:
- Setup S3 bucket for export storage
- Implement cleanup for old exports
- Consider CDN for large files

### Scaling Considerations

**When to Scale**:
- Response times > 10 seconds
- CPU usage consistently > 80%
- Memory usage > 90%
- Error rate > 5%

**Scaling Options**:
1. **Vertical Scaling**: Upgrade server resources
2. **Horizontal Scaling**: Add more servers + load balancer
3. **Caching**: Implement Redis for better caching
4. **CDN**: Use CloudFront/Cloudflare for static assets
5. **Database**: Move to dedicated database server

---

## Cost Estimates

### Free Tier (Development/Testing)

| Service | Cost | Limitations |
|---------|------|-------------|
| Heroku (Backend) | $0 | Sleeps after 30 min, 550 hours/month |
| Vercel (Frontend) | $0 | 100GB bandwidth, unlimited requests |
| NASA API (DEMO_KEY) | $0 | 30 requests/hour |

**Total**: $0/month

### Starter Tier (Small Production)

| Service | Cost | Specs |
|---------|------|-------|
| Heroku Hobby (Backend) | $7/month | Always on, 512MB RAM |
| Vercel Pro (Frontend) | $20/month | 1TB bandwidth |
| NASA API (Personal Key) | $0 | 1000 requests/hour |

**Total**: $27/month

### Professional Tier (Medium Production)

| Service | Cost | Specs |
|---------|------|-------|
| DigitalOcean Droplet | $12/month | 2GB RAM, 50GB SSD |
| Vercel Pro | $20/month | 1TB bandwidth |
| MongoDB Atlas | $9/month | 2GB storage |
| CloudFlare CDN | $0 | Free tier |

**Total**: $41/month

### Enterprise Tier (Large Production)

| Service | Cost | Specs |
|---------|------|-------|
| AWS EC2 (t3.medium) | $30/month | 4GB RAM, 2 vCPU |
| AWS RDS (MongoDB) | $50/month | 20GB storage |
| AWS CloudFront | $10/month | 1TB transfer |
| AWS Route 53 | $1/month | DNS hosting |

**Total**: $91/month

---

## Security Best Practices

### 1. Environment Variables
- Never commit `.env` files
- Use secrets management (AWS Secrets Manager, Heroku Config Vars)
- Rotate API keys regularly

### 2. HTTPS Only
- Force HTTPS redirects
- Use HSTS headers
- Keep SSL certificates updated

### 3. Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### 4. Input Validation
- Validate all user inputs
- Sanitize location data
- Validate date ranges

### 5. CORS Configuration
```javascript
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 6. Security Headers
```javascript
const helmet = require('helmet');
app.use(helmet());
```

---

## Troubleshooting Deployment Issues

### Issue: Build Fails

**Solution**:
- Check Node.js version matches `package.json` engines
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check for syntax errors: `npm run build`

### Issue: API Calls Fail After Deployment

**Solution**:
- Verify `REACT_APP_API_URL` is set correctly
- Check CORS settings in backend
- Verify backend is running: `curl https://backend.com/api/health`

### Issue: Environment Variables Not Working

**Solution**:
- Restart server after changing env vars
- Verify env vars are set: `heroku config` or `vercel env ls`
- Check variable names (must start with `REACT_APP_` for frontend)

### Issue: High Response Times

**Solution**:
- Implement Redis caching
- Optimize database queries
- Use CDN for static assets
- Enable gzip compression

---

## Deployment Checklist

Before going live:

- [ ] All tests pass locally
- [ ] Environment variables configured
- [ ] NASA API key obtained and set
- [ ] CORS configured correctly
- [ ] HTTPS enabled
- [ ] Custom domain configured (optional)
- [ ] Error monitoring setup
- [ ] Backup strategy implemented
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] Documentation updated
- [ ] Team trained on deployment process

---

## Support & Resources

### Official Documentation
- [Heroku Node.js Guide](https://devcenter.heroku.com/articles/getting-started-with-nodejs)
- [Vercel Deployment](https://vercel.com/docs/concepts/deployments/overview)
- [DigitalOcean Tutorials](https://www.digitalocean.com/community/tutorials)
- [AWS EC2 Guide](https://docs.aws.amazon.com/ec2/)

### Community
- Stack Overflow: Tag questions with `nasa-api`, `react`, `node.js`
- GitHub Issues: Report bugs and feature requests
- Discord/Slack: Join developer communities

---

**Your NASA Weather Dashboard is now ready for production! 🚀**

For questions about deployment, refer to the service-specific documentation or create an issue in the repository.