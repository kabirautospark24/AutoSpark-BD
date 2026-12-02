function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container mx-auto px-4 sm:px-6 py-section-md">
      <h1 className="text-[clamp(1.75rem,4vw,2.75rem)] font-bold tracking-tight text-balance">
        {title}
      </h1>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Last updated: {updated}</p>
      <article className="mt-8 max-w-[65ch] space-y-6 text-[15px] leading-relaxed text-gray-700 dark:text-gray-300 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-gray-900 [&_h2]:mt-10 [&_h2]:mb-2 [&_h2]:text-balance [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1">
        {children}
      </article>
    </div>
  );
}

/**
 * Helper: renders a legal section term from a label and description text.
 */
function legalTerm(label: string, text: string) {
  return (
    <div key={label}>
      <h2 className="text-[15px] font-semibold text-gray-900 dark:text-gray-300 mb-2">
        {label}
      </h2>
      <p className="text-[15px] leading-relaxed text-gray-700 dark:text-gray-300">
        {text}
      </p>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" updated="18 October 2026">
      <p>
        AutoSpark BD ("we", "our") operates autosparkbd.com and its showroom and service
        centers in Rajshahi, Bangladesh. This policy explains what we collect, how we use
        it, and your rights under applicable data protection law.
      </p>

      {/* Information you give us */}
      <h2>Information you give us</h2>
      <p>
        Through contact forms, enquiry forms, and the "Sell Your Car" form, we collect the
        following personal information:
      </p>
      <ul>
        <li>
          Name, email address, and phone number, used solely to respond to your enquiry
          or request.
        </li>
        <li>
          Delivery address, district, and thana, used only to fulfil vehicle delivery or
          service orders.
        </li>
        <li>
          Payment information (name and phone) processed via SSLCommerz; we never store
          your full card details or CVV.
        </li>
        <li>
          Messages and comments submitted via the "Contact Us" page, used to address your
          questions or feedback.
        </li>
      </ul>

      {/* Information collected automatically */}
      <h2>Information collected automatically</h2>
      <p>
        When you visit our website, we and our third-party service providers automatically
        collect the following information:
      </p>
      <ul>
        <li>
          <strong>Cookies and similar technologies:</strong> See our Cookie Policy below.
        </li>
        <li>
          <strong>Server logs:</strong> IP address, browser type, operating system, and
          pages visited. This information is used for security, maintenance, and
          statistical purposes.
        </li>
        <li>
          <strong>Location data:</strong> Approximate location derived from IP address,
          used to show relevant content and service availability in your region.
        </li>
        <li>
          <strong>Interaction data:</strong> Clicks, scroll depth, and time spent on pages.
          Used to improve website usability and content.
        </li>
      </ul>

      {/* How we use it */}
      <h2>How we use your information</h2>
      <ul>
        <li>
          To respond to enquiries, bookings, and service requests submitted through our
          website forms.
        </li>
        <li>
          To process vehicle deliveries, service appointments, and accessory orders.
        </li>
        <li>
          To improve our website, services, and customer experience.
        </li>
        <li>
          To send important notifications about your order, service, or account.
        </li>
        <li>
          To enforce our Terms and Conditions and protect against misuse.
        </li>
      </ul>



        the sole responsibility of the buyer. AutoSpark BD is not responsible for calculating,
        collecting, or remitting any import duties or taxes. Buyers are advised to consult
        with local customs authorities or a licensed customs broker to determine the total
        cost of importing a vehicle into Bangladesh. Prices on the website are exclusive of
        such fees unless explicitly stated otherwise.
      </p>
      {: Third-party services */}
      <h2>Third-party services</h2>
      <p>
        We work with the following third-party providers who may process data on our behalf:
      </p>
      <ul>
        <li>
          <strong>SSLCommerz:</strong> Payment gateway provider. Payment data (card
          details) is processed directly by SSLCommerz; we do not retain full card data.
          SSLCommerz has its own privacy policy: https://sslcommerz.com/privacy
        </li>
        <li>
          <strong>Supabase:</strong> Backend database service. User enquiry data, vehicle
          expressions of interest, and appointment records are stored in Supabase's
          PostgreSQL database. Supabase's privacy policy: https://supabase.io/privacy
        </li>
        <li>
          <strong>Appwrite:</strong> Used for payment API functions. Appwrite's privacy
          policy: https://appwrite.io/privacy
        </li>
        <li>
          <strong>Google Analytics (or alternative):</strong> Website traffic analysis.
          See our Cookie Policy for opt-out information.
        </li>
        <li>
          <strong>Cloudflare:</strong> CDN and DNS services. Cloudflare's privacy policy:
          https://www.cloudflare.com/privacy
        </li>
      </ul>

      {/* Data processing and storage */}
      <h2>Data processing and storage</h2>
      <p>
        Personal data is processed on servers located within the European Union and/or
        Bangladesh, depending on the service provider. We retain personal data for the
        duration necessary to fulfill the purpose for which it was collected (e.g., responding
        to enquiries for 2 years, order records for 5 years for tax and warranty purposes).
        Anonymous interaction data may be retained longer for analytics and improvement
        purposes.
      </p>
      <p>
        Data security measures include encryption in transit (TLS 1.2+), access controls,
        and regular security audits. While we strive to protect your information, no method
        of electronic transmission or storage is 100% secure.
      </p>

      {/* User rights */}
      <h2>Your data rights</h2>
      <p>
        Under applicable data protection law, you have the right to:
      </p>
      <ul>
        <li>
          <strong>Access:</strong> Request a copy of your personal data held by us.
        </li>
        <li>
          <strong>Correction:</strong> Request that we correct inaccurate or incomplete
          personal data.
        </li>
        <li>
          <strong>Erasure:</strong> Request that we delete your personal data, except where
          we are required to retain it by law or for legitimate business purposes.
        </li>
        <li>
          <strong>Restriction:</strong> Request that we restrict the processing of your
          data.
        </li>
        <li>
          <strong>Portability:</strong> Request that we transfer your data to another
          organization in a structured, commonly used format.
        </li>
        <li>
          <strong>Objection:</strong> Object to the processing of your data for direct
          marketing or other purposes.
        </li>
      </ul>
      <p>
        To exercise any of these rights, please contact us at
        <a href="mailto:autosparkbd@gmail.com">autosparkbd@gmail.com</a> or +880 1760-401605.
      </p>

      {/* Contact information */}
      <h2>Contact information</h2>
      <p>
        If you have questions or concerns about this Privacy Policy, please contact us:
      </p>
      <p>
        Email: <a href="mailto:autosparkbd@gmail.com">autosparkbd@gmail.com</a><br />
        Phone: <a href="tel:+8801760401605">+880 1760-401605</a><br />
        Address: AutoSpark BD, Station Road (Sheroil), Boalia, Rajshahi-6207, Bangladesh
      </p>

      {/* Policy updates */}
      <h2>Policy updates</h2>
      <p>
        We may update this Privacy Policy from time to time. When we do, we will post the
        new policy on this page and update the "Last updated" date above. We encourage you
        to review this page periodically. If any update materially changes how we handle
        your personal data, we will provide notice through the website or via email.
      </p>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell title="Terms and Conditions" updated="18 October 2026">
      <p>
        These terms govern your use of autosparkbd.com and any associated services
        offered by AutoSpark BD. By accessing the website or placing an order, you
        accept these terms. If you do not agree, please do not use the website.
      </p>

      {/* Website usage */}
      <h2>Website usage</h2>
      <ul>
        <li>
          You must be at least 18 years old to use this website or place an order.
        </li>
        <li>
          You agree to provide true, accurate, and current information when making
          enquiries or placing orders.
        </li>
        <li>
          You are responsible for maintaining the confidentiality of any account
          credentials and for all activities that occur under your account.
        </li>
        <li>
          You may not use the website for any illegal or unauthorized purpose.
        </li>
      </ul>

      {/* Intellectual property */}
      <h2>Intellectual property</h2>
      <p>
        All content on this website — including but not limited to text, graphics, logos,
        images, and software — is the property of AutoSpark BD or its licensors and is
        protected by Bangladeshi copyright law and international intellectual property
        treaties. You may not modify, copy, distribute, transmit, display, or perform
        any content from this website without prior written permission.
      </p>

      {/* Copyright and trademarks */}
      <h2>Copyright and trademarks</h2>
      <p>
        "AutoSpark BD" and our logo are trademarks of AutoSpark BD. All other trademarks
       , product names, company names, and logos mentioned on this website are the
        property of their respective owners. Use of these trademarks without permission
        is prohibited.
      </p>

      {/* User-submitted content */}
      <h2>User-submitted content</h2>
      <p>
        Any enquiries, messages, or other content you submit to our website is and will
        remain the property of AutoSpark BD. By submitting content, you grant us the right
        to use, modify, reproduce, and display such content in connection with our business,
        including but not limited to displaying testimonials, case studies, and marketing
        materials. You represent that you have all necessary rights to grant these rights.
      </p>
      <p>
        You may not submit content that is illegal, harmful, defamatory, obscene, or
        that infringes on any third party's rights.
      </p>

      {/* Acceptable use */}
      <h2>Acceptable use</h2>
      <p>
        You agree not to use the website to:
      </p>
      <ul>
        <li>Transmit viruses, worms, or other malicious code.</li>
        <li>Attempt unauthorized access to any part of the website or its associated
          systems.</li>
        <li>Interrupt or disable any features of the website or related services.</li>
        <li>Bypass any security measures implemented on the website.</li>
        <li>Collect or store personal data about other visitors.</li>
        <li>Frame, mirror, or deep-link to the website without prior written consent.</li>
      </ul>

      {/* Prohibited activities */}
      <h2>Prohibited activities</h2>
      <p>
        The following are strictly prohibited on our website:
      </p>
      <ul>
        <li>Attempting to bypass any authentication or security measures.</li>
        <li>Reverse engineering or decompiling any software used by the website.</li>
        <li>Uploading or transmitting any content that infringes on intellectual property
          rights.</li>
        <li>Impersonating any person or entity.</li>
        <li>Stalking or harassing any other user.</li>
        <li>Any activity intended to compromise the privacy or security of other visitors.</li>
      </ul>

      {/* External links */}
      <h2>External links</h2>
      <p>
        The website may contain links to third-party websites or services that are not
        owned or controlled by AutoSpark BD. We have no control over, and assume no
        responsibility for, the content, privacy policies, or practices of any third
       -party sites. Your use of third-party websites is subject to their own terms and
        policies.
      </p>




      {/* Import duties */}
      <h2>Import duties</h2>
      <p>
        All vehicle prices listed on this website are exclusive of import duties, taxes,
        registration fees, and other customs-related charges. Import duties and taxes are
        the sole responsibility of the buyer. AutoSpark BD is not responsible for calculating,
        collecting, or remitting any import duties or taxes. Buyers are advised to consult
        with local customs authorities or a licensed customs broker to determine the total
        cost of importing a vehicle into Bangladesh. Prices on the website are exclusive of
        such fees unless explicitly stated otherwise.
      </p>
      {: Third-party services */}
      <h2>Third-party services</h2>
      <p>
        Vehicle service bookings are handled by certified technicians at our Rajshahi
        showroom. Payment processing is handled by SSLCommerz. Accessory delivery is
        coordinated with logistics partners. Each of these third parties has its own
        terms and privacy policies.
      </p>

      {/* Pre-order definition */}
      <h2>Pre-order definition</h2>
      <p>
        Vehicles listed as "pre-order" or "upcoming" are subject to availability confirmation.
        AutoSpark BD uses reasonable efforts to deliver estimated delivery timelines but does
        not guarantee specific delivery dates. Prices and specifications for pre-order vehicles
        may change without notice. A deposit may be required to secure a pre-order position, and
        the deposit is refundable within 7 days of payment if the vehicle is not available as
        described. Estimated delivery times are provided in good faith based on manufacturer
        information and may be subject to change due to customs clearance, shipping delays, or
        other factors beyond AutoSpark BD's control.
      </p>
      {/* Payment refund timelines */}
      <h2>Payment refund timelines</h2>
      <p>
        Refunds for vehicle purchases are processed within 14 business days of cancellation
        notice. A full refund is available if cancellation occurs at least 7 days before the
        scheduled delivery date. Deposits for pre-orders are refundable within 7 days of
        payment if the vehicle is not available as described. Refunds for accessory orders
        are processed within 7 business days. AutoSpark BD reserves the right to deduct
        reasonable restoration costs from refunds for vehicles returned in unsold condition.
      </p>
      {/* Disclaimers */}
      <h2>Disclaimers</h2>
      <p>
        The information provided on this website is for general informational purposes
        only and is not intended as legal, financial, or automotive advice. Prices,
        specifications, and availability are confirmed by an AutoSpark expert before any
        booking. Website prices are indicative until confirmed in writing. While we strive
        to ensure that the information is accurate and up-to-date, we make no representations
        or warranties of any kind, express or implied, about the completeness, accuracy,
        reliability, or availability of the website or the information, products, services,
        or related graphics contained on the website for any purpose. Any reliance you
        place on such information is therefore strictly at your own risk.
      </p>

      {/* Limitation of liability */}
      <h2>Limitation of liability</h2>
      <p>
              {/* Limitation of liability */}
      <h2>Limitation of liability</h2>
      <p>
        To the extent permitted by applicable law in Bangladesh, AutoSpark BD's total liability
        for any claim arising out of or in connection with these terms shall be limited to the
        value of the goods or services supplied. We shall not be liable for any indirect,
        incidental, special, consequential, or punitive damages, including loss of profits,
        data, or goodwill, whether in contract, tort (including negligence), or otherwise.
        Nothing in these terms excludes or limits our liability for death or personal injury
        caused by negligence, or for any other liability that cannot be excluded or limited under
        the Bangladesh Consumer Rights Act 2023 or other applicable law. Any liability cap
        shall not apply to breach of the buyer's mandatory statutory rights.
      </p>

      {/* Changes to terms */}
      <h2>Changes to terms</h2>
      <p>
        We may update these Terms and Conditions from time to time. When we do, we will
        post the new terms on this page and update the "Last updated" date above. Your
        continued use of the website after any such changes constitutes your acceptance of
        the new terms. You are encouraged to review this page periodically.
      </p>

      {/* Contact information */}
      <h2>Contact information</h2>
      <p>
        If you have questions or concerns about these Terms and Conditions, please contact
        us:
      </p>
      <p>
        Email: <a href="mailto:autosparkbd@gmail.com">autosparkbd@gmail.com</a><br />
        Phone: <a href="tel:+8801760401605">+880 1760-401605</a><br />
        Address: AutoSpark BD, Station Road (Sheroil), Boalia, Rajshahi-6207, Bangladesh
      </p>
    </LegalShell>
  );
}