import Reveal from "../components/Reveal";
import { site, contactUrl } from "../config/site";

export default function PrivacyPolicy() {
  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-20">
        <Reveal>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.15em] text-slate">
            Legal
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink">Privacy Policy</h1>
          <p className="mt-2 text-sm text-slate">Profile and learning records</p>
        </Reveal>

        <Reveal delay={80} className="mt-8 rounded-xl border border-dashed border-black/15 bg-card p-5 text-sm leading-relaxed text-slate">
          This privacy policy describes how this site currently works
          (sign-in accounts and saved worksheet answers). It is not legal
          advice, and {site.organization} should have it
          reviewed by a qualified lawyer before publication, particularly because some students may be minors. Edit any section below to match what this
          site actually does once you confirm details like analytics,
          hosting, and form usage.
        </Reveal>

        <div className="mt-10 space-y-10">
          <Reveal as="div" id="who-we-are" className="scroll-mt-28">
            <h2 className="font-display text-xl font-semibold text-ink">1. Who we are</h2>
            <p className="mt-3 leading-relaxed text-slate">
              This website is operated by {site.organization}. If you have
              questions about this policy or about your data, you can reach
              us at{" "}
              <a href={contactUrl} target="_blank" rel="noopener noreferrer" className="text-stage-2 underline">
                {site.contactEmail}
              </a>
              .
            </p>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">2. What this site is for</h2>
            <p className="mt-3 leading-relaxed text-slate">
              This site provides career-orientation information and
              worksheets for students. Using it requires an account created
              by {site.organization}. The site does not offer public registration or require payment.
            </p>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">3. Information we collect</h2>
            <p className="mt-3 leading-relaxed text-slate">
              We try to collect as little as possible. Depending on how this
              site is configured and hosted, the following may apply:
            </p>
            <p className="mt-3 leading-relaxed text-slate">
              Your optional photo and biography, completed activities, saved responses and approved certificate are stored with your account.
              Academy administrators can review these records and the times you sign in and explicitly sign out.
              Your portfolio is private. Keep downloaded copies on a device you trust.
            </p>
            <div className="mt-4 space-y-4">
              <div className="rounded-xl bg-card p-5">
                <h3 className="font-display text-base font-semibold text-ink">Your account</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate">
                  Your email address, your name (if {site.organization} adds
                  it), your role (student or administrator), when the account
                  was created and when you last signed in. Your password is
                  stored as a hash. Administrators cannot retrieve the original password from the hash. To block password guessing,
                  failed sign-in attempts (the email address entered and the
                  network address) are kept for up to one day.
                </p>
              </div>
              <div className="rounded-xl bg-card p-5">
                <h3 className="font-display text-base font-semibold text-ink">Your worksheet answers</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate">
                  What you write or tick on the worksheets is saved to your
                  account so you can continue later. You and the
                  administrators of {site.organization} can see your answers
                  and how much of each worksheet you have completed, so they
                  can support your career orientation. Administrators can assign your group, set deadlines and review your work.
                  Your account also saves your reading position, checklists and personal reflections.
                  Your browser keeps a local copy of notes and pending changes so it can retry after a connection failure.
                  On a shared device, wait for changes to sync before signing out and clearing site data.
                </p>
              </div>
              <div className="rounded-xl bg-card p-5">
                <h3 className="font-display text-base font-semibold text-ink">Server and hosting logs</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate">
                  Like most websites, our hosting provider automatically
                  records basic technical information for each visit, including the IP address, browser type, device type, the page
                  requested, and the date and time of the request. This is
                  standard server-log information used for security and
                  reliability, and is not used to identify you personally.
                </p>
              </div>
              <div className="rounded-xl bg-card p-5">
                <h3 className="font-display text-base font-semibold text-ink">Fonts and embedded resources</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate">
                  This site loads typefaces from Google Fonts. Loading a
                  font from Google's servers means your browser makes a
                  request directly to Google, which can see your IP address
                  for that request. Google's own privacy policy governs how
                  that data is handled. If you prefer that this site avoid contacting Google's servers at all, the fonts can be
                  hosted locally. Contact the site administrator to request this change.
                </p>
              </div>
              <div className="rounded-xl bg-card p-5">
                <h3 className="font-display text-base font-semibold text-ink">Analytics (if enabled)</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate">
                  If {site.organization} adds an analytics tool to this site
                  (for example, to see which pages are most useful), that
                  tool may collect aggregate, non-identifying usage data such
                  as which pages are visited and for how long. This section
                  should be updated to name the specific tool in use, if any,
                  once one is added.
                </p>
              </div>
              <div className="rounded-xl bg-card p-5">
                <h3 className="font-display text-base font-semibold text-ink">Anything you choose to send us</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate">
                  If you contact us at {site.contactEmail}, we receive your email address and any information you include in your message. We use it only to respond to you.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">4. Cookies</h2>
            <p className="mt-3 leading-relaxed text-slate">
              When you sign in, this site sets one essential cookie,{" "}
              <code>aa_session</code>, which keeps you signed in for up to 7
              days and is removed when you log out. The site uses no cookies
              for tracking or advertising. If a hosting provider, analytics
              tool, or third-party embed adds cookies in the future, this
              section should be updated to list them.
            </p>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">5. Worksheets</h2>
            <p className="mt-3 leading-relaxed text-slate">
              Your responses are saved to your account. You and academy administrators can download or print a copy of your saved responses from the portfolio.
            </p>
            <p className="mt-3 leading-relaxed text-slate">
              You (or an administrator) can ask for an AI summary of your
              answers. Only when someone requests a summary does the site send the responses to Groq, Inc. The request excludes your account name and email address. Groq runs the AI model and returns the summary. The summary is saved with
              your account so it does not have to be created again, and it is
              deleted together with the account.
            </p>
            <p className="mt-3 leading-relaxed text-slate">
              The career helper (the chat button at the bottom of each page)
              sends the messages of your current conversation to Groq, Inc.
              to write the answers. The conversation is kept only in your
              browser tab and is not saved on this site. We only record when
              a question was asked, to limit how many can be asked per hour.
            </p>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">6. Information about minors</h2>
            <p className="mt-3 leading-relaxed text-slate">
              This site is designed for use by students, who may be under
              18. Accounts hold only an email address and, optionally, a
              name. They do not include home addresses or school records. Worksheet
              answers can contain personal reflections. They are visible
              only to the student and to the administrators of{" "}
              {site.organization}. If you are a parent or
              guardian and have concerns about a young person's use of this
              site, please contact us at {site.contactEmail}.
            </p>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">7. Sharing your information</h2>
            <p className="mt-3 leading-relaxed text-slate">
              We do not sell or rent visitor information. The site is hosted
              by Vercel, and accounts and worksheet answers are stored in a
              database run by Neon on servers in Frankfurt, Germany. AI
              summaries and the career helper's answers are created by Groq,
              Inc. (see section 5). These
              providers, our font provider (Google Fonts), and any analytics
              tool we choose to use process data only to operate the site.
              We do not share anything with advertisers.
            </p>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">8. How long we keep information</h2>
            <p className="mt-3 leading-relaxed text-slate">
              Accounts and worksheet answers are kept while the account
              exists. Deleting an account also deletes its answers. Server
              logs are typically retained for a limited period by our
              hosting provider for security purposes, then deleted or
              anonymised automatically. Emails you send us are kept only as
              long as needed to respond and to keep a reasonable record of
              the conversation.
            </p>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">9. Your choices</h2>
            <p className="mt-3 leading-relaxed text-slate">
              You can ask us at {site.contactEmail} to see, correct or
              delete your account and your saved answers, or any message
              you have sent us. We will act on your request.
            </p>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">10. Changes to this policy</h2>
            <p className="mt-3 leading-relaxed text-slate">
              If our data practices change, for example through the addition of an analytics tool or contact form, we will revise this policy and update the date above.
            </p>
          </Reveal>

          <Reveal as="div">
            <h2 className="font-display text-xl font-semibold text-ink">11. Contact us</h2>
            <p className="mt-3 leading-relaxed text-slate">
              For any question about this policy or your information, reach{" "}
              {site.organization} at{" "}
              <a href={contactUrl} target="_blank" rel="noopener noreferrer" className="text-stage-2 underline">
                {site.contactEmail}
              </a>
              .
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
