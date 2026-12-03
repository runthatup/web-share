import Image from "next/image"

const SECTIONS: { title: string; paragraphs: string[] }[] = [
  {
    title: "Overview",
    paragraphs: [
      "This policy describes how RunThatUp collects, uses, and shares information when you use the runthatup mobile apps, websites, and related services, including Google Health Connect and Apple Health.",
    ],
  },
  {
    title: "Information We Collect",
    paragraphs: [
      "We collect information you provide directly, such as account details (for example, name, email, username, and profile photo), content you post, and messages you send in the app.",
      "We also collect information created through use of the service, including event participation, leaderboard results, device identifiers used for notifications, approximate or precise location if you enable location features, and technical logs needed to operate and secure the service.",
      "If you join a paid event or receive payouts, payment details are processed by our payment providers. We do not store full card numbers.",
    ],
  },
  {
    title: "Health and Fitness Data",
    paragraphs: [
      "RunThatUp is a social fitness app. Its core features are (1) a daily activity dashboard and (2) timed community fitness events. Each event is scored on one activity metric: steps, walking/running distance, or active calories burned. Live leaderboards and event results only work if we can read that metric for the event window.",
      "Health access is optional and opt-in. If you connect Android Health Connect (or Apple Health on iOS), we request read-only access to the activity types below. We do not write data to Health Connect, we do not read clinical records, heart rate, sleep, or location from Health Connect, and we do not use health data for advertising or sell it.",
      "Steps (step count only, not cadence): We read your step count to show today's steps on the home screen and, when you join a step event, to record how many steps you took between the event start and end so we can rank you on that event's leaderboard.",
      "Distance: We read walking and running distance to show today's distance on the home screen and, when you join a distance event, to record distance covered during the event window so we can rank you on that event's leaderboard.",
      "Active calories burned: We read active (activity) calories to show today's calories on the home screen and, when you join a calorie event, to record calories burned during the event window so we can rank you on that event's leaderboard. We do not read basal/resting calories.",
      "Background read (Health Connect READ_HEALTH_DATA_IN_BACKGROUND): Events often last hours while your phone is locked or the app is not on screen. Background read lets us refresh the same three activity totals during an event you have started, then update your live ranking, even when you are not looking at the app. We only use background reads while you have an active event session. We stop them when the event ends. Background access is not used to collect health data when you are not in an event.",
      "When you participate in an event, the step, distance, and calorie totals for that event window are sent to our servers so other participants can see rankings and results. Totals shown only on Today's Activity stay on-device unless they are also part of an event you joined. You can disconnect Health Connect at any time in Health Connect or Android settings. Disconnecting does not automatically delete event results already saved; you can request deletion as described below.",
    ],
  },
  {
    title: "How We Use Information",
    paragraphs: [
      "We use information to provide, maintain, and improve the service; to run events, leaderboards, chat, and live streams; to process payments and prevent fraud; to send service messages and optional notifications; and to comply with law and enforce our terms.",
    ],
  },
  {
    title: "How We Share Information",
    paragraphs: [
      "We share information with service providers who help us operate the product (for example hosting, analytics, communications, payments, and media). We may share information if required by law, to protect users or the service, or as part of a business transfer.",
      "Some information is public or visible to other participants by design, such as your profile and event results. We do not sell your personal information.",
    ],
  },
  {
    title: "Retention and Security",
    paragraphs: [
      "We keep information for as long as needed to provide the service, meet legal obligations, and resolve disputes. We use reasonable administrative, technical, and organizational measures to protect information, but no method of transmission or storage is completely secure.",
    ],
  },
  {
    title: "Your Choices",
    paragraphs: [
      "You can access and update much of your information in the app, control notification and permission settings on your device, and request access, correction, or deletion by contacting us. Applicable privacy laws may give you additional rights, which we will honor where they apply.",
    ],
  },
  {
    title: "Children",
    paragraphs: [
      "RunThatUp is not directed to children under 13, and we do not knowingly collect personal information from them. If you believe we have collected such information, contact us and we will take appropriate steps to delete it.",
    ],
  },
  {
    title: "Changes",
    paragraphs: [
      'We may update this policy from time to time. The "Last updated" date at the top will change when we do. Continued use of the service after an update means you accept the revised policy.',
    ],
  },
]

export function Privacy() {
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
            Privacy Policy
          </h1>
          <p className="text-sm text-[#8B98A9]">Last updated: August 26, 2026</p>
          <p className="text-base leading-relaxed text-[#9AA6B8]">
            How we collect, use, and protect information across the RunThatUp
            apps and websites.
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
              Questions about this policy, or requests related to your
              information, can be sent to{" "}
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
            <a href="/terms" className="transition-colors hover:text-white">
              Terms of Service
            </a>
          </div>
          <p suppressHydrationWarning>© {year} RunThatUp</p>
        </footer>
      </main>
    </div>
  )
}
