const SECTIONS: { title: string; paragraphs: string[] }[] = [
  {
    title: "Overview",
    paragraphs: [
      "This policy describes how RunThatUp collects, uses, and shares information when you use our mobile apps, websites, and related services. It is written in general terms so it can apply across our products and platforms.",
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
      "If you choose to connect a health platform (such as Apple Health or Android Health Connect), we read activity data you authorize — typically steps, distance, and energy burned — so we can record your progress in events and update rankings.",
      "This data is used only to operate fitness features you opt into. We do not sell health or fitness data, and we do not use it for advertising. You can revoke access at any time in your device or health-platform settings. Revoking access does not automatically delete data already uploaded; you can request deletion as described below.",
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
    <div className="relative min-h-screen bg-gradient-to-br from-white via-gray-50 to-pink-50">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-12 sm:px-6 lg:px-8">
        <a href="/" className="mb-10 text-2xl font-bold text-[#CC0256]">
          RunThatUp
        </a>

        <header className="mb-10 space-y-3">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Privacy Policy</h1>
          <p className="text-sm text-gray-600">Last updated: August 26, 2026</p>
          <p className="text-base leading-relaxed text-gray-600">
            How we collect, use, and protect information across the RunThatUp apps and websites.
          </p>
        </header>

        <article className="space-y-8 rounded-3xl border border-gray-200/50 bg-white/90 p-6 shadow-sm sm:p-10">
          {SECTIONS.map((section) => (
            <section key={section.title} className="space-y-3">
              <h2 className="text-lg font-semibold text-gray-900">{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-base leading-relaxed text-gray-600">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-gray-900">Contact</h2>
            <p className="text-base leading-relaxed text-gray-600">
              Questions about this policy, or requests related to your information, can be sent to{" "}
              <a href="mailto:dev@runthatup.com" className="font-semibold text-[#CC0256]">
                dev@runthatup.com
              </a>
              .
            </p>
          </section>
        </article>

        <footer className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-gray-200/50 pt-6 text-sm text-gray-600 sm:flex-row sm:items-center">
          <a href="/" className="hover:text-[#CC0256]">
            Back to home
          </a>
          <p>© {year} RunThatUp</p>
        </footer>
      </div>
    </div>
  )
}
