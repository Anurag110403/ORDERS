# AWS Elastic Beanstalk Deployment Guide

This guide walks you through deploying the Orders application to AWS.

## Prerequisites

1. **AWS Account** - Sign up at https://aws.amazon.com if you don't have one
2. **AWS CLI** - Install from https://aws.amazon.com/cli/
3. **EB CLI** - Install from https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/ebcli3-install.html
4. **Git** - Ensure git is installed on your system
5. **Node.js & npm** - Required for local testing

## Setup Instructions

### Step 1: Configure AWS Credentials

Run the command and provide your AWS Access Key ID and Secret Access Key:

```bash
aws configure
```

**What you need:**
- AWS Access Key ID
- AWS Secret Access Key
- Default region: `us-east-1` (or your preferred region)
- Default output format: `json`

[Get credentials from AWS Console](https://console.aws.amazon.com/iam/home#/security_credentials)

### Step 2: Create Environment File

Create a `.env` file in the root directory with the following content:

```bash
PORT=5000
NODE_ENV=production
MONGO_URI=<your-mongodb-connection-string>
```

**Note:** Leave `MONGO_URI` empty if using the file-backed fallback (recommended for simplicity).

### Step 3: Initialize Elastic Beanstalk

From the project root directory:

```bash
eb init -p "Node.js 20 running on 64bit Amazon Linux 2023" --region us-east-1
```

This creates a `.elasticbeanstalk/` folder with your configuration.

### Step 4: Create an Environment and Deploy

```bash
eb create orders-env --instance-type t3.micro --single
```

This creates an EC2 instance and deploys your app. Wait 3-5 minutes for the environment to be ready.

### Step 5: Monitor Deployment

```bash
eb status
eb logs
```

View your live app:

```bash
eb open
```

## Post-Deployment

### Connect to Your Instance (Optional)

```bash
eb ssh
```

### View Logs

```bash
eb logs --stream
```

### Scale Up (Optional)

```bash
eb scale 2
```

## Updating Your App

After making changes:

```bash
git add .
git commit -m "Update: <your changes>"
eb deploy
```

## Troubleshooting

### App not loading?
- Check logs: `eb logs --stream`
- Verify `.env` variables in Elastic Beanstalk console
- Ensure MongoDB is accessible (if using MongoDB Atlas)

### Port errors?
- Elastic Beanstalk automatically assigns port 80/443 and proxies to your app port

### Frontend not showing?
- Verify frontend build completed: Check logs for "npm run build" success
- Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)

## Cost Estimation

- **t3.micro** instance: ~$8-10/month (eligible for free tier first 12 months)
- **Data transfer**: First 1GB/month free, then ~$0.09/GB
- **S3** (if backing up): ~$0.023/GB stored

## Cleanup

To delete your environment and avoid charges:

```bash
eb terminate orders-env
```

## Need Help?

- [Elastic Beanstalk Docs](https://docs.aws.amazon.com/elasticbeanstalk/)
- [EB CLI Reference](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/eb-cli3.html)
