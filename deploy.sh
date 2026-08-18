#!/bin/bash
# AWS Deployment Setup Script for Orders Application

set -e

echo "=== Orders Application AWS Deployment Setup ==="
echo ""

# Check prerequisites
echo "[1/5] Checking prerequisites..."
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not found. Install from: https://aws.amazon.com/cli/"
    exit 1
fi

if ! command -v eb &> /dev/null; then
    echo "❌ Elastic Beanstalk CLI not found. Install from: https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/ebcli3-install.html"
    exit 1
fi

if ! command -v git &> /dev/null; then
    echo "❌ Git not found. Please install Git."
    exit 1
fi

echo "✓ All prerequisites found"
echo ""

# Configure AWS
echo "[2/5] Configuring AWS credentials..."
echo "Visit: https://console.aws.amazon.com/iam/home#/security_credentials"
echo "You'll need your Access Key ID and Secret Access Key"
read -p "Press Enter when ready to configure AWS credentials..."
aws configure

echo ""
echo "[3/5] Building frontend..."
cd frontend
npm install
npm run build
cd ..
echo "✓ Frontend built successfully"
echo ""

# Initialize Elastic Beanstalk
echo "[4/5] Initializing Elastic Beanstalk..."
if [ ! -d ".elasticbeanstalk" ]; then
    eb init -p "Node.js 20 running on 64bit Amazon Linux 2023" --region us-east-1
else
    echo "✓ Elastic Beanstalk already initialized"
fi
echo ""

# Create environment
echo "[5/5] Creating Elastic Beanstalk environment..."
echo "This will create an AWS environment and deploy your app (~3-5 minutes)"
echo ""
read -p "Enter environment name (default: orders-env): " ENV_NAME
ENV_NAME=${ENV_NAME:-orders-env}

read -p "Enter instance type (default: t3.micro): " INSTANCE_TYPE
INSTANCE_TYPE=${INSTANCE_TYPE:-t3.micro}

eb create "$ENV_NAME" --instance-type "$INSTANCE_TYPE" --single

echo ""
echo "=== Deployment Complete ==="
echo ""
echo "Your application is being deployed at:"
eb open

echo ""
echo "Useful commands:"
echo "  eb logs --stream    - Stream application logs"
echo "  eb status           - Check environment status"
echo "  eb ssh              - SSH into your instance"
echo "  eb deploy           - Deploy code updates"
echo "  eb terminate        - Destroy the environment"
