import { site, contactUrl } from "../config/site";
import { useEffect, useState } from "react";
import "./Records.css";

const headings = [
  "Who we are",
  "What this site is for",
  "Information we collect",
  "Cookies",
  "Worksheets",
  "Information about minors",
  "Sharing your information",
  "How long we keep information",
  "Your choices",
  "Changes to this policy",
  "Contact us",
];
const sectionId = (title) => title.toLowerCase().replaceAll(" ", "-");

function Contents() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const sections = headings.map((title) =>
      document.getElementById(sectionId(title)),
    );
    const update = () =>
      setActive(
        Math.max(
          0,
          sections.findLastIndex((el) => el.getBoundingClientRect().top <= 165),
        ),
      );
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <nav aria-label="Privacy policy contents">
      {headings.map((title, i) => (
        <a
          key={title}
          href={"#" + sectionId(title)}
          aria-current={active === i ? "location" : undefined}
        >
          <span>{String(i + 1).padStart(2, "0")}</span>
          {title}
        </a>
      ))}
    </nav>
  );
}

export default function PrivacyPolicy() {
  return (
    <section className="bg-constellations">
      <div className="record policy">
        <header>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.15em] text-slate">
            Legal
          </p>
          <h1 className="record-title">Privacy Policy</h1>
          <p className="mt-2 text-sm text-slate">
            Profile and learning records
          </p>
        </header>

        <div className="policy-columns">
          <Contents />
          <article>
            <aside>
              This privacy policy describes how this site currently works
              (sign-in accounts and saved worksheet answers). It is not legal
              advice, and {site.organization} should have it reviewed by a
              qualified lawyer before publication, particularly because some
              students may be minors. Edit any section below to match what this
              site actually does once you confirm details like analytics,
              hosting, and form usage.
            </aside>

            <div>
              <section id={sectionId(headings[0])}>
                <h2>{headings[0]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  This website is operated by {site.organization}. If you have
                  questions about this policy or about your data, you can reach
                  us at{" "}
                  <a
                    href={contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-stage-2 underline"
                  >
                    {site.contactEmail}
                  </a>
                  .
                </p>
              </section>

              <section id={sectionId(headings[1])}>
                <h2>{headings[1]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  This site provides career-orientation information and
                  worksheets for students. Using it requires an account created
                  by {site.organization}. The site does not offer public
                  registration or require payment.
                </p>
              </section>

              <section id={sectionId(headings[2])}>
                <h2>{headings[2]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  We try to collect as little as possible. Depending on how this
                  site is configured and hosted, the following may apply:
                </p>
                <p className="mt-3 leading-relaxed text-slate">
                  Your optional photo and biography, completed activities, saved
                  responses and approved certificate are stored with your
                  account. Academy administrators can review these records and
                  the times you sign in and explicitly sign out. Your portfolio
                  is private. Keep downloaded copies on a device you trust.
                </p>
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl bg-card p-5">
                    <h3 className="font-display text-base font-semibold text-ink">
                      Your account
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-slate">
                      Your email address, your name (if {site.organization} adds
                      it), your role (student or administrator), when the
                      account was created and when you last signed in. Your
                      password is stored as a hash. Administrators cannot
                      retrieve the original password from the hash. To block
                      password guessing, failed sign-in attempts (the email
                      address entered and the network address) are kept for up
                      to one day.
                    </p>
                  </div>
                  <div className="rounded-xl bg-card p-5">
                    <h3 className="font-display text-base font-semibold text-ink">
                      Your worksheet answers
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-slate">
                      What you write or tick on the worksheets is saved to your
                      account so you can continue later. You and the
                      administrators of {site.organization} can see your answers
                      and how much of each worksheet you have completed, so they
                      can support your career orientation. Administrators can
                      assign your group, set deadlines and review your work.
                      Your account also saves your reading position, checklists
                      and personal reflections. Your browser keeps a local copy
                      of notes and pending changes so it can retry after a
                      connection failure. On a shared device, wait for changes
                      to sync before signing out and clearing site data.
                    </p>
                  </div>
                  <div className="rounded-xl bg-card p-5">
                    <h3 className="font-display text-base font-semibold text-ink">
                      Server and hosting logs
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-slate">
                      Like most websites, our hosting provider automatically
                      records basic technical information for each visit,
                      including the IP address, browser type, device type, the
                      page requested, and the date and time of the request. This
                      is standard server-log information used for security and
                      reliability, and is not used to identify you personally.
                    </p>
                  </div>
                  <div className="rounded-xl bg-card p-5">
                    <h3 className="font-display text-base font-semibold text-ink">
                      Fonts and embedded resources
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-slate">
                      This site loads typefaces from Google Fonts. Loading a
                      font from Google's servers means your browser makes a
                      request directly to Google, which can see your IP address
                      for that request. Google's own privacy policy governs how
                      that data is handled. If you prefer that this site avoid
                      contacting Google's servers at all, the fonts can be
                      hosted locally. Contact the site administrator to request
                      this change.
                    </p>
                  </div>
                  <div className="rounded-xl bg-card p-5">
                    <h3 className="font-display text-base font-semibold text-ink">
                      Analytics (if enabled)
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-slate">
                      If {site.organization} adds an analytics tool to this site
                      (for example, to see which pages are most useful), that
                      tool may collect aggregate, non-identifying usage data
                      such as which pages are visited and for how long. This
                      section should be updated to name the specific tool in
                      use, if any, once one is added.
                    </p>
                  </div>
                  <div className="rounded-xl bg-card p-5">
                    <h3 className="font-display text-base font-semibold text-ink">
                      Anything you choose to send us
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-slate">
                      If you contact us at {site.contactEmail}, we receive your
                      email address and any information you include in your
                      message. We use it only to respond to you.
                    </p>
                  </div>
                </div>
              </section>

              <section id={sectionId(headings[3])}>
                <h2>{headings[3]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  When you sign in, this site sets one essential cookie,{" "}
                  <code>aa_session</code>, which keeps you signed in for up to 7
                  days and is removed when you log out. The site uses no cookies
                  for tracking or advertising. If a hosting provider, analytics
                  tool, or third-party embed adds cookies in the future, this
                  section should be updated to list them.
                </p>
              </section>

              <section id={sectionId(headings[4])}>
                <h2>{headings[4]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  Your responses are saved to your account. You and academy
                  administrators can download or print a copy of your saved
                  responses from the portfolio.
                </p>
                <p className="mt-3 leading-relaxed text-slate">
                  You (or an administrator) can ask for an AI summary of your
                  answers. Only when someone requests a summary does the site
                  send the responses to Groq, Inc. The request excludes your
                  account name and email address. Groq runs the AI model and
                  returns the summary. The summary is saved with your account so
                  it does not have to be created again, and it is deleted
                  together with the account.
                </p>
                <p className="mt-3 leading-relaxed text-slate">
                  The optional companion quiz keeps a draft in this browser tab until
                  you finish or discard it. When you request a match, the five
                  questions and answers go to Groq without your account name or email.
                  The site saves the companion and its short explanation, but does
                  not store your quiz answers on the server. AI assigns your companion
                  automatically. The result stays with your account and cannot be
                  changed. The quiz does not affect grades. To limit retries, the site
                  records when you request a match.
                </p>
                <p className="mt-3 leading-relaxed text-slate">
                  The career helper (the chat button at the bottom of each page)
                  sends the messages of your current conversation to Groq, Inc.
                  to write the answers. The conversation is kept only in your
                  browser tab and is not saved on this site. We only record when
                  a question was asked, to limit how many can be asked per hour.
                </p>
              </section>

              <section id={sectionId(headings[5])}>
                <h2>{headings[5]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  This site is designed for use by students, who may be under
                  18. Accounts include an email address and optional profile details. They do not include home addresses or school records.
                  Worksheet answers can contain personal reflections. They are
                  visible only to the student and to the administrators of{" "}
                  {site.organization}. If you are a parent or guardian and have
                  concerns about a young person's use of this site, please
                  contact us at {site.contactEmail}.
                </p>
              </section>

              <section id={sectionId(headings[6])}>
                <h2>{headings[6]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  We do not sell or rent visitor information. The site is hosted
                  by Vercel, and accounts and worksheet answers are stored in a
                  database run by Neon on servers in Frankfurt, Germany. AI
                  summaries and the career helper's answers are created by Groq,
                  Inc. (see section 5). These providers, our font provider
                  (Google Fonts), and any analytics tool we choose to use
                  process data only to operate the site. We do not share
                  anything with advertisers.
                </p>
              </section>

              <section id={sectionId(headings[7])}>
                <h2>{headings[7]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  Accounts and worksheet answers are kept while the account
                  exists. Deleting an account also deletes its answers. Server
                  logs are typically retained for a limited period by our
                  hosting provider for security purposes, then deleted or
                  anonymised automatically. Emails you send us are kept only as
                  long as needed to respond and to keep a reasonable record of
                  the conversation.
                </p>
              </section>

              <section id={sectionId(headings[8])}>
                <h2>{headings[8]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  You can ask us at {site.contactEmail} to see, correct or
                  delete your account and your saved answers, or any message you
                  have sent us. We will act on your request.
                </p>
              </section>

              <section id={sectionId(headings[9])}>
                <h2>{headings[9]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  If our data practices change, for example through the addition
                  of an analytics tool or contact form, we will revise this
                  policy and update the date above.
                </p>
              </section>

              <section id={sectionId(headings[10])}>
                <h2>{headings[10]}</h2>
                <p className="mt-3 leading-relaxed text-slate">
                  For any question about this policy or your information, reach{" "}
                  {site.organization} at{" "}
                  <a
                    href={contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-stage-2 underline"
                  >
                    {site.contactEmail}
                  </a>
                  .
                </p>
              </section>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
