import { EditorialHero } from '../components/editorial/Primitives';

function LegalShell({
  eyebrow,
  title,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <EditorialHero
        eyebrow={eyebrow}
        title={title}
        description={`Last updated: ${updated}`}
      />
      <section className="py-20 sm:py-28">
        <div className="container">
          <article className="max-w-[72ch] space-y-6 text-base leading-relaxed text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary/80 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground [&_h2]:mt-12 [&_h2]:mb-3 [&_h2]:text-balance [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_strong]:text-foreground">
            {children}
          </article>
        </div>
      </section>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <LegalShell eyebrow="Legal" title="Privacy Policy" updated="18 October 2026">
      <p>
        AutoSpark BD (“we”, “our”) operates autosparkbd.com and its showroom and service centers in
        Rajshahi, Bangladesh. This policy explains what we collect and why.
      </p>
      <h2>Information you give us</h2>
      <ul>
        <li>
          Contact & sell-your-car forms: name, phone, email, and your message , used only to reply
          to your enquiry.
        </li>
        <li>
          Checkout: delivery name, phone, district, thana, and address , used to fulfil your order.
          Payments are processed by SSLCommerz; we never store your card details.
        </li>
        <li>
          SparkPilot assistant chats stay in your browser session and are sent to our AI provider
          only to generate a reply. Don't share passwords or card numbers in chat.
        </li>
      </ul>
      <h2>Information collected automatically</h2>
      <ul>
        <li>Local storage: theme, language, sound preference, and a daily regional-notice flag.</li>
        <li>Standard server logs (IP, browser, pages visited) for security and reliability.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To answer enquiries, fulfil orders, deliver vehicles, and schedule services.</li>
        <li>To improve the website. We do not sell or rent your personal data to anyone.</li>
      </ul>
      <h2>Your choices</h2>
      <p>
        You can ask us to correct or delete your personal data at any time. Email{' '}
        <a
          href="mailto:autosparkbd@gmail.com"
          className="text-[var(--brand-red,#D6001C)] underline"
        >
          autosparkbd@gmail.com
        </a>{' '}
        or call{' '}
        <a href="tel:+8801760401605" className="text-[var(--brand-red,#D6001C)] underline">
          +880 1760-401605
        </a>
        .
      </p>
      <h2>Changes</h2>
      <p>
        We'll post any changes on this page with an updated date. Questions? Use the contact details
        above.
      </p>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell eyebrow="Legal" title="Terms of Service" updated="18 October 2026">
      <p>
        These terms apply when you use autosparkbd.com or buy from AutoSpark BD. By placing an order
        or submitting an enquiry you agree to them.
      </p>
      <h2>Vehicles & pricing</h2>
      <ul>
        <li>
          Prices, specifications, and availability are confirmed by an AutoSpark expert before any
          booking , website prices are indicative until confirmed in writing.
        </li>
        <li>
          Ready-stock and pre-order vehicles are labelled as such. Pre-order is a request to source
          a vehicle from Japan, not a confirmed booking or auction win.
        </li>
        <li>
          Import duties, registration, and delivery charges, if applicable, are communicated before
          confirmation.
        </li>
      </ul>
      <h2>Orders & payment</h2>
      <ul>
        <li>
          Payments are handled by SSLCommerz. Failed or cancelled payments are refunded per your
          bank's timelines.
        </li>
        <li>Orders ship/confirm only after payment confirmation and stock verification.</li>
      </ul>
      <h2>Services & accessories</h2>
      <ul>
        <li>
          Service bookings are confirmed by the center; parts and labour are warranted per the
          invoice terms shown at handover.
        </li>
        <li>Accessory compatibility must be confirmed for your vehicle before purchase.</li>
      </ul>
      <h2>Liability</h2>
      <p>
        To the extent permitted by law, our liability for any claim relates to the value of the
        goods or services supplied. Nothing here limits rights you have under Bangladesh law.
      </p>
      {/* Limitation of liability enhanced */}
      <p className="hidden">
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
      <h2>Contact</h2>
      <p>
        AutoSpark BD, Station Road (Sheroil), Boalia, Rajshahi{' '}
        <a
          href="mailto:autosparkbd@gmail.com"
          className="text-[var(--brand-red,#D6001C)] underline"
        >
          autosparkbd@gmail.com
        </a>{' '}
        ·{' '}
        <a href="tel:+8801760401605" className="text-[var(--brand-red,#D6001C)] underline">
          +880 1760-401605
        </a>
        .
      </p>
    </LegalShell>
  );
}
