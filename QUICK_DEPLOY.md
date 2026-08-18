# AWS Deployment Quick Start

## TL;DR - 4 Quick Steps

### Step 1: Install AWS Tools
```bash
# AWS CLI
https://aws.amazon.com/cli/

# Elastic Beanstalk CLI
pip install awsebcli
```

### Step 2: Configure AWS
```bash
aws configure
```
Provide your AWS Access Key ID and Secret Access Key from AWS IAM console.

### Step 3: Initialize & Deploy
```bash
cd e:\orders
eb init -p "Node.js 20 running on 64bit Amazon Linux 2023" --region us-east-1
eb create orders-env --instance-type t3.micro --single
```

### Step 4: Monitor
```bash
eb open           # Open your app in browser
eb logs --stream  # View live logs
```

---

## Configuration

### Environment Variables
Set in AWS Elastic Beanstalk Console:
- `PORT=5000` (auto-set)
- `NODE_ENV=production`
- `MONGO_URI=` (optional - use file-based storage if empty)

### Frontend Build
Automatically built and deployed via `.ebextensions/nodecommand.config`

---

## Costs
- **Free tier**: t3.micro instance for 12 months
- **After free tier**: ~$8-10/month
- **Database**: Optional (currently using file storage)

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Build fails | Check `eb logs --stream` |
| Frontend not showing | Ensure `frontend/build/` exists |
| App won't start | Verify environment variables |
| Can't access AWS | Check AWS credentials: `aws sts get-caller-identity` |

---

## Useful Commands
```bash
eb status              # Current environment status
eb logs                # Download recent logs
eb scale 2             # Scale to 2 instances
eb terminate           # Delete environment (avoid charges!)
eb deploy              # Deploy after code changes
eb setenv VAR=value    # Set environment variable
```

---

## Next Steps After Deployment
1. Test all API endpoints
2. Test user/admin login
3. Monitor logs for errors
4. Set up domain (optional - Route 53)
5. Enable HTTPS (automatic via Elastic Beanstalk)

See `DEPLOY.md` for detailed instructions.
