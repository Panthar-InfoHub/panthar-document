import fs from "fs";
import path from "path";

// 1. Read .env file directly
const envPath = path.resolve(process.cwd(), ".env");
let apiKey = process.env.RESEND_API_KEY;
let fromAddress = process.env.EMAIL_FROM || "onboarding@resend.dev";

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  const keyMatch = envContent.match(/RESEND_API_KEY=["']?([^"'\r\n]+)["']?/);
  if (keyMatch && keyMatch[1]) apiKey = keyMatch[1].trim();

  const fromMatch = envContent.match(/EMAIL_FROM=["']?([^"'\r\n]+)["']?/);
  if (fromMatch && fromMatch[1]) fromAddress = fromMatch[1].trim();
}

console.log("=================================================");
console.log("🔍 RESEND EMAIL SERVICE DIAGNOSTIC TEST");
console.log("=================================================");
console.log(`API Key Detected:   ${apiKey ? apiKey.substring(0, 10) + "..." : "❌ NOT FOUND"}`);
console.log(`Sender (From):      ${fromAddress}`);
console.log(`Target (To):        nandinisahu128@gmail.com`);
console.log("-------------------------------------------------");

if (!apiKey) {
  console.error("❌ ERROR: RESEND_API_KEY is not defined in .env!");
  process.exit(1);
}

async function runDiagnostics() {
  // Test 1: Check Domains on the Resend Account
  console.log("\n[TEST 1] Querying Account Domains from Resend API...");
  try {
    const domainRes = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const domainJson = await domainRes.json();
    if (domainRes.ok) {
      console.log("✅ Resend API Authentication Successful!");
      console.log("Domains registered in your account:");
      if (domainJson.data && domainJson.data.length > 0) {
        domainJson.data.forEach((d) => {
          console.log(`  - Domain: ${d.name} | Status: ${d.status} | Region: ${d.region}`);
        });
      } else {
        console.log("  (No custom domains registered yet, using sandbox)");
      }
    } else {
      console.warn("⚠️ Domain query rejected:", domainJson);
    }
  } catch (err) {
    console.warn("⚠️ Network check failed during domain query:", err.message);
  }

  // Test 2: Check status of previous sent email
  const previousMessageId = "01a1e933-2896-7f3e-8fbd-3fe15570153b";
  console.log(`\n[TEST 2] Checking Status of Previous Message (${previousMessageId})...`);
  try {
    const msgRes = await fetch(`https://api.resend.com/emails/${previousMessageId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const msgJson = await msgRes.json();
    if (msgRes.ok) {
      console.log("✅ Message record found in Resend delivery logs:");
      console.log(`  - To:           ${msgJson.to}`);
      console.log(`  - From:         ${msgJson.from}`);
      console.log(`  - Subject:      ${msgJson.subject}`);
      console.log(`  - Created At:   ${msgJson.created_at}`);
      console.log(`  - Last Status:  ${msgJson.last_event || "Dispatched / Processing"}`);
    } else {
      console.log(`  - Resend lookup result:`, msgJson);
    }
  } catch (err) {
    console.warn("⚠️ Could not fetch previous message status:", err.message);
  }

  // Test 3: Send a fresh live test email
  console.log("\n[TEST 3] Sending Fresh Live Test Email...");
  try {
    const payload = {
      from: fromAddress,
      to: ["nandinisahu128@gmail.com"],
      subject: `Resend Diagnostic Verification Test [${new Date().toLocaleTimeString()}]`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f6f8; border-radius: 8px;">
          <h2 style="color: #0f172a;">🎉 Resend Diagnostic Email Test Succeeded!</h2>
          <p>This email confirms that your <strong>Resend API Key</strong> and <strong>Email Dispatch Pipeline</strong> in Panthar InfoHub are fully operational.</p>
          <div style="background: white; padding: 15px; border-radius: 6px; border: 1px solid #e2e8f0; margin: 15px 0;">
            <p style="margin: 4px 0;"><strong>Sender:</strong> ${fromAddress}</p>
            <p style="margin: 4px 0;"><strong>Recipient:</strong> nandinisahu128@gmail.com</p>
            <p style="margin: 4px 0;"><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
          </div>
          <p style="color: #64748b; font-size: 12px;">If this email arrived in your Spam folder, please mark it as <em>"Not Spam"</em>.</p>
        </div>
      `,
    };

    const sendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const sendJson = await sendRes.json();
    console.log(`HTTP Status: ${sendRes.status} ${sendRes.statusText}`);

    if (sendRes.ok) {
      console.log("\n=================================================");
      console.log("🎉 SUCCESS: EMAIL ACCEPTED & DISPATCHED BY RESEND!");
      console.log("=================================================");
      console.log(`Assigned Message ID: ${sendJson.id}`);
      console.log("Recipient:           nandinisahu128@gmail.com");
      console.log("\n👉 IMPORTANT GMAIL INBOX NOTICE:");
      console.log("Because this email was sent from 'onboarding@resend.dev', Gmail");
      console.log("may route this email to your 'SPAM' or 'PROMOTIONS' folder!");
      console.log("Please check Gmail ➔ Spam folder, or search: in:anywhere Panthar");
      console.log("=================================================");
    } else {
      console.log("\n=================================================");
      console.log("❌ RESEND API REJECTED THE DISPATCH REQUEST");
      console.log("=================================================");
      console.log(`Error Status Code:  ${sendJson.statusCode || sendRes.status}`);
      console.log(`Error Name:         ${sendJson.name || "Error"}`);
      console.log(`Error Message:      ${sendJson.message}`);
      console.log("-------------------------------------------------");
      console.log("DIAGNOSTIC ANALYSIS & FIX:");

      if (sendJson.message && sendJson.message.includes("testing emails to your own email address")) {
        console.log("Reason: Resend is in free trial sandbox mode.");
        console.log("Fix: You can ONLY send to your registered email (nandinisahu128@gmail.com).");
      } else if (sendJson.message && sendJson.message.includes("not verified")) {
        console.log("Reason: The sender domain is not verified yet.");
        console.log("Fix: Change EMAIL_FROM in .env back to: Panthar InfoHub <onboarding@resend.dev>");
      } else if (sendRes.status === 401) {
        console.log("Reason: The API Key is invalid or expired.");
        console.log("Fix: Generate a new API Key in resend.com/api-keys and update .env");
      }
      console.log("=================================================");
    }
  } catch (sendErr) {
    console.error("❌ Network or Execution Error:", sendErr.message);
  }
}

runDiagnostics();
