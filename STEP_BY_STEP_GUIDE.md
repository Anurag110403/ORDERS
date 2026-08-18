# 🚀 Step-by-Step AWS Elastic Beanstalk Deployment Guide

Complete this ONE step at a time. Your website will be ready to go live!

---

## **STEP 1: Create AWS Account** ✅
- Go to: https://aws.amazon.com
- Click "Create AWS Account"
- Complete the registration (you'll get 12 months free tier)
- Add a credit card (won't be charged in free tier)
- **Status: Your account is ready**

---

## **STEP 2: Get Your Credentials** 🔑
**Do NOT share these with anyone**

1. Sign into: https://console.aws.amazon.com
2. Click your **Account Name** (top-right corner)
3. Select **"Security Credentials"**
4. Under **"Access keys"** section, click **"Create access key"**
5. Choose **"Command Line Interface (CLI)"** 
6. Click **"Next"** then **"Create access key"**
7. **IMPORTANT**: Copy and save BOTH in a safe place:
   - **Access Key ID** (format: `AKIA...`)
   - **Secret Access Key** (you only see this ONCE!)
8. Close this window
9. **Status: You have your credentials saved securely**

---

## **STEP 3: Install Required Tools** 💻

Open your **PowerShell terminal** in Windows and run these commands ONE by one:

### Check Python is installed:
```powershell
python --version
```
You should see: `Python 3.x.x`

### Install AWS CLI and Elastic Beanstalk CLI:
```powershell
pip install awscli awsebcli
```
Wait for it to finish (takes ~2 minutes)

### Verify installation:
```powershell
aws --version
eb --version
```

**Status: Tools installed ✓**

---

## **STEP 4: Configure AWS Credentials** 🔐

In PowerShell, run:
```powershell
aws configure
```

It will ask you 4 things. Enter EXACTLY:

**Prompt 1: AWS Access Key ID**
- Paste your Access Key ID
- Press Enter

**Prompt 2: AWS Secret Access Key**
- Paste your Secret Access Key
- Press Enter

**Prompt 3: Default region name**
- Type: `ap-south-1`
- Press Enter

**Prompt 4: Default output format**
- Type: `json`
- Press Enter

**Status: AWS configured ✓**

---

## **STEP 5: Navigate to Project Folder** 📁

```powershell
cd e:\orders
```

**Status: In project directory ✓**

---

## **STEP 6: Initialize Elastic Beanstalk** ⚙️

Run this command:
```powershell
eb init -p "Node.js 20 running on 64bit Amazon Linux 2023" --region ap-south-1
```

It will ask:
- **Application name**: Press Enter (default: orders)
- **Environment**: Press Enter (default)
- **Platform branch**: Press Enter (default)

**Status: Elastic Beanstalk initialized ✓**

---

## **STEP 7: Create Environment & Deploy** 🚀

This will CREATE your server and upload your code. Run:

```powershell
eb create orders-env --instance-type t3.micro --single
```

**This takes 3-5 minutes.** You'll see:
- `Creating application version...`
- `Creating environment...`
- `Environment health has transitioned to Okay`

**Status: Your app is deploying! ✓**

---

## **STEP 8: Check Deployment Status** 📊

While it's deploying, you can watch logs in another PowerShell window:

```powershell
cd e:\orders
eb logs --stream
```

**Status: Monitoring deployment ✓**

---

## **STEP 9: Open Your Live Website** 🎉

Once deployment completes, run:

```powershell
eb open
```

This opens your website in the browser! 

**URL format:** `http://orders-env.ap-south-1.elasticbeanstalk.com`

**Status: Your website is LIVE! ✅**

---

## **STEP 10: Test Your Website** ✔️

- Check homepage loads
- Try user login
- Try admin login
- Test API calls
- Verify all features work

**Status: Testing complete ✓**

---

## **Troubleshooting (If Something Goes Wrong)**

### Website won't load?
```powershell
eb status
```
Should show: `Health: Green`

### Want to see what's happening?
```powershell
eb logs --stream
```

### Stop charges (destroy environment):
```powershell
eb terminate orders-env
```

---

## **Useful Commands Going Forward**

| Need | Command |
|------|---------|
| Check status | `eb status` |
| See logs | `eb logs --stream` |
| SSH into server | `eb ssh` |
| Update website after changes | `git add . ; git commit -m "Update" ; eb deploy` |
| Scale up (2 servers) | `eb scale 2` |
| Delete everything | `eb terminate orders-env` |

---

## **💰 Cost Breakdown**

- **First 12 months**: FREE (AWS free tier)
- **After free tier**:
  - t3.micro server: ~$8-10/month
  - Data transfer: first 1GB free, then ~$0.09/GB
  - **Total estimate**: $10-15/month

---

## **✅ Final Checklist**

Before you start:
- [ ] AWS Account created
- [ ] Credentials obtained (saved securely)
- [ ] Python installed
- [ ] AWS CLI & EB CLI installed
- [ ] Project in e:\orders folder
- [ ] Frontend built (done ✓)
- [ ] Backend ready (done ✓)

**Ready? Start with STEP 1 above and reply when you complete each step!** 👇
