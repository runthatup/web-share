import Image from "next/image"

const SECTIONS: { title: string; paragraphs: string[] }[] = [
  {
    title: "Overview",
    paragraphs: [
      "These Terms of Service govern your access to and use of the RunThatUp mobile apps, websites, and related services. By creating an account or using RunThatUp, you agree to these terms and our Privacy Policy.",
      "You must be at least 13 years old to use RunThatUp. If you are under the age of majority where you live, you may use the service only with the permission of a parent or legal guardian. You must be at least 18 years old to host paid events or receive creator payouts.",
    ],
  },
  {
    title: "Your Account",
    paragraphs: [
      "You are responsible for keeping your account information accurate and your login credentials secure, and for all activity that occurs under your account. Do not share your account or impersonate another person.",
      "You may deactivate or delete your account at any time in the app. We may suspend or terminate accounts that violate these terms, attempt to defraud other users or RunThatUp, or pose a risk to the community.",
    ],
  },
  {
    title: "Fitness and Health Disclaimer",
    paragraphs: [
      "RunThatUp is a social fitness and community event platform, not a medical provider or personal training service. You participate in workouts, community events, and live challenges voluntarily and at your own risk.",
      "Consult a qualified healthcare professional before starting a new exercise program, and always exercise in a safe environment within your physical limits.",
      "Activity totals for events and leaderboards rely on readings from Apple Health, Google Health Connect, and your device sensors. Because background syncing and third-party sensors can be delayed or interrupted, we do not guarantee uninterrupted or error-free tracking.",
    ],
  },
  {
    title: "Events, Live Streams, and Community Conduct",
    paragraphs: [
      "RunThatUp lets you join and host timed fitness events, chat with other participants, broadcast live video, and appear on stage as a guest. You agree to follow the law and treat other members with respect.",
      "You must not harass or threaten others, post unlawful, abusive, or explicit content, manipulate or falsify fitness metrics (such as spoofing steps, distance, or calories), or interfere with events, leaderboards, or livestreams.",
      "You keep ownership of the content you post or stream on RunThatUp. By posting or streaming, you grant RunThatUp a non-exclusive, worldwide, royalty-free license to host, display, and transmit that content as needed to operate and improve the service.",
    ],
  },
  {
    title: "Paid Events",
    paragraphs: [
      "Event hosts may set an entry fee for paid events. Entry prices are displayed before checkout, and payments are processed securely by our payment provider, Stripe.",
      "Except where required by law or if an event is cancelled before it starts, paid event entry fees are non-refundable once your registration is confirmed.",
    ],
  },
  {
    title: "Coins, Virtual Gifts, and Live Challenges",
    paragraphs: [
      "RunThatUp Coins are consumable digital items purchased through the Apple App Store or Google Play. Coins may be used only within RunThatUp to send virtual gifts and live challenges during livestreams.",
      "Coins have no monetary value outside RunThatUp, cannot be transferred between accounts, and cannot be redeemed, cashed out, or exchanged for real currency.",
      "Coin purchases are billed and managed by Apple or Google under their respective store terms and refund policies. If a Coin purchase is refunded through the App Store or Google Play, the corresponding Coins will be deducted from your balance (which may result in a negative balance if already spent) and any unfinalized creator earnings from those Coins may be reversed.",
      "When you send a live challenge, your Coins are held while the host decides whether to accept and start. If a challenge is declined, expires before starting, or is cancelled under the rules shown in the app, the held Coins are automatically returned to your Coin balance.",
    ],
  },
  {
    title: "Creator Earnings and Payouts",
    paragraphs: [
      "Eligible hosts and creators who earn from paid event entries, virtual gifts, or completed live challenges may request payouts in the app once identity and payout onboarding, applicable holding periods, and minimum payout thresholds are met.",
      "Creator earnings are subject to platform fees, store and payment processing fees, and a holding window to account for refunds, chargebacks, and fraud review. You are solely responsible for reporting and paying any taxes on earnings you receive through RunThatUp.",
    ],
  },
  {
    title: "Disclaimers and Limitation of Liability",
    paragraphs: [
      'RunThatUp is provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied, to the fullest extent permitted by law.',
      "To the maximum extent permitted by law, RunThatUp and its affiliates will not be liable for any indirect, incidental, special, consequential, or punitive damages, or for any personal injury, property damage, or loss of data arising out of your use of the service or participation in any event, workout, or challenge.",
    ],
  },
  {
    title: "Changes to These Terms",
    paragraphs: [
      'We may update these terms from time to time. When we do, we will update the "Last updated" date at the top of this page. Continued use of RunThatUp after updated terms take effect means you accept the revised terms.',
    ],
  },
]

export function Terms() {
  const year = new Date().getFullYear()

  return (
    <div className="relative min-h-screen bg-[#0A0F17]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(90% 50% at 50% -10%, rgba(255,46,110,0.10), transparent 60%)",
        }}
      />
      <main className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-12 sm:px-6 lg:px-8">
        <a href="/" className="mb-10 flex items-center gap-2.5">
          <Image
            src="/rtu-outline.png"
            alt=""
            width={24}
            height={26}
            className="object-contain"
          />
          <span className="font-display text-2xl font-bold text-white">
            RunThatUp
          </span>
        </a>

        <header className="mb-10 space-y-3">
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            Terms of Service
          </h1>
          <p className="text-sm text-[#8B98A9]">Last updated: December 3, 2026</p>
          <p className="text-base leading-relaxed text-[#9AA6B8]">
            The rules and guidelines for using RunThatUp events, live streams,
            Coins, and creator payouts.
          </p>
        </header>

        <article className="glass-solid space-y-9 rounded-3xl p-6 sm:p-10">
          {SECTIONS.map((section) => (
            <section key={section.title} className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-white">
                {section.title}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="leading-relaxed text-[#9AA6B8]">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-white">
              Contact
            </h2>
            <p className="leading-relaxed text-[#9AA6B8]">
              Questions about these terms can be sent to{" "}
              <a
                href="mailto:dev@runthatup.com"
                className="font-semibold text-[#FF2E6E] underline-offset-4 hover:underline"
              >
                dev@runthatup.com
              </a>
              .
            </p>
          </section>
        </article>

        <footer className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm text-[#8B98A9] sm:flex-row sm:items-center">
          <div className="flex items-center gap-6">
            <a href="/" className="transition-colors hover:text-white">
              Back to home
            </a>
            <a href="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </a>
          </div>
          <p suppressHydrationWarning>© {year} RunThatUp</p>
        </footer>
      </main>
    </div>
  )
}
