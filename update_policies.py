import os
import firebase_admin
from firebase_admin import credentials, firestore

# Initialize Firebase Admin
cred = credentials.Certificate('serviceAccountKey.json')
if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)

db = firestore.client()

terms_html = """
<h1>Terms of Service</h1>
<p><strong>Effective Date:</strong> January 1, 2024</p>

<h2>1. Introduction</h2>
<p>Welcome to Hypersound Space ("we," "our," or "us"). By accessing or using our website, services, or platforms (collectively, the "Services"), you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our Services.</p>

<h2>2. Music Distribution Submissions</h2>
<p>When you submit a demo or track for distribution through our platform, you guarantee that:</p>
<ul>
  <li>You own all necessary rights, licenses, and permissions to distribute the submitted material.</li>
  <li>The submission does not infringe upon the intellectual property rights of any third party.</li>
  <li>You authorize Hypersound Space to review and consider your submission for potential distribution.</li>
</ul>
<p>Submission of a demo does not guarantee distribution. We reserve the right to accept or reject any submission at our sole discretion.</p>

<h2>3. Intellectual Property</h2>
<p>All content on this website, including but not limited to text, graphics, logos, images, audio clips, digital downloads, and software, is the property of Hypersound Space or its content suppliers and is protected by international copyright laws. You may not reproduce, distribute, or create derivative works from this content without our explicit written permission.</p>

<h2>4. User Conduct</h2>
<p>You agree not to use our Services to:</p>
<ul>
  <li>Upload or transmit any malicious code, viruses, or harmful components.</li>
  <li>Attempt to gain unauthorized access to our systems or networks.</li>
  <li>Submit fraudulent or misleading information.</li>
</ul>

<h2>5. Changes to Terms</h2>
<p>We reserve the right to modify these Terms of Service at any time. Any changes will be effective immediately upon posting on this page. Your continued use of the Services after changes are posted constitutes your acceptance of the updated terms.</p>

<h2>6. Contact Us</h2>
<p>If you have any questions about these Terms of Service, please contact us through our official channels.</p>
"""

privacy_html = """
<h1>Privacy Policy</h1>
<p><strong>Effective Date:</strong> January 1, 2024</p>

<h2>1. Information We Collect</h2>
<p>At Hypersound Space, we prioritize your privacy. We may collect the following types of information when you use our Services:</p>
<ul>
  <li><strong>Personal Information:</strong> Name, email address, and social media links provided during demo submissions or inquiries.</li>
  <li><strong>Usage Data:</strong> IP addresses, browser types, and interaction data collected through tracking and analytics to improve our website experience.</li>
</ul>

<h2>2. How We Use Your Information</h2>
<p>We use the collected information to:</p>
<ul>
  <li>Review and process your music distribution submissions.</li>
  <li>Communicate with you regarding your submissions or inquiries.</li>
  <li>Analyze website traffic and user behavior to enhance our platform.</li>
  <li>Prevent fraud, spam, and abuse of our systems.</li>
</ul>

<h2>3. Data Sharing and Protection</h2>
<p>We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:</p>
<ul>
  <li>With trusted service providers assisting us in operating our website and conducting our business.</li>
  <li>When required by law to comply with a legal process or governmental request.</li>
</ul>
<p>We implement appropriate security measures to protect your data against unauthorized access, alteration, disclosure, or destruction.</p>

<h2>4. Cookies</h2>
<p>Our website may use "cookies" to enhance user experience. You can choose to set your web browser to refuse cookies or to alert you when cookies are being sent.</p>

<h2>5. Your Rights</h2>
<p>You have the right to request access to, correction of, or deletion of your personal data stored on our systems. To exercise these rights, please contact us directly.</p>

<h2>6. Changes to this Privacy Policy</h2>
<p>We may update this Privacy Policy periodically. We will notify you of any significant changes by posting the new policy on this page.</p>
"""

doc_ref = db.collection('settings').document('policies')
doc_ref.set({
    'terms': terms_html,
    'privacy': privacy_html
}, merge=True)

print("✅ Successfully updated Terms of Service and Privacy Policy in Firestore.")
