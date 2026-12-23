import PageShell from './PageShell'
import NewsletterStrip from './NewsletterStrip'
import PageMeta from './PageMeta'

export default function BusinessPage() {
  return (
    <PageShell current="business">
    <div className="report-page">
      <PageMeta
        title="Sole Prop vs. Health Profession Corporation for BC RMTs"
        description="A plain-language guide to business structure for BC RMTs — when a Health Profession Corporation makes sense and when sole proprietorship is the better choice."
        path="/business"
      />

      <header className="report-header">
        <div className="report-eyebrow">BC Practice Reference</div>
        <h1 className="report-title">Business Structure Guide</h1>
        <p className="report-subtitle">
          Sole Proprietorship vs Health Profession Corporation for BC RMTs
        </p>
      </header>

      {/* 1. Core Structural Differences */}
      <section className="report-section">
        <h2 className="report-section-heading">1. Core Structural Differences</h2>
        <div className="biz-compare">
          <div className="biz-compare-header">
            <div className="biz-compare-header-sole">Sole Proprietorship</div>
            <div className="biz-compare-header-hpc">Health Profession Corporation</div>
          </div>
          {[
            {
              feature: 'Legal Entity',
              sole: 'Not a separate legal entity — you and the business are the same person in law.',
              hpc:  'Separate legal entity; the corporation holds assets and contracts independently.',
            },
            {
              feature: 'Setup & Approval',
              sole: '~$40 (business name registration); no regulatory approval required.',
              hpc:  '~$350–$380 BC incorporation + $150 CCHPBC HPC Permit application ($75/yr renewal); BC lawyer Certificate of Solicitor required; allow 6–8 weeks to process.',
            },
            {
              feature: 'Ownership Rules',
              sole: 'No restrictions — anyone can be a sole proprietor.',
              hpc:  'All voting shareholders AND all Directors and Officers must be CCHPBC licensees; non-voting shares may be held by family members. Note: "RMT" cannot be used in a BC company name — it is reserved for Registered Music Teachers by BC Registries.',
            },
            {
              feature: 'Liability Protection',
              sole: 'None — personal assets fully exposed to business creditors.',
              hpc:  'Commercial liability shielded by the corporation, but personal RMT professional liability insurance still required.',
            },
            {
              feature: 'Ongoing Admin',
              sole: 'Minimal — no annual corporate filings, no T2 return, no shareholders register.',
              hpc:  'Annual corporate return ($43/yr), T2 corporate tax return + personal T1, CCHPBC permit renewal ($75/yr), separate bank account required.',
            },
          ].map(({ feature, sole, hpc }) => (
            <div key={feature} className="biz-compare-row">
              <div className="biz-compare-feature">{feature}</div>
              <div className="biz-compare-cols">
                <div className="biz-compare-cell biz-compare-cell-sole">
                  <span className="biz-compare-cell-label">Sole Prop</span>
                  {sole}
                </div>
                <div className="biz-compare-cell biz-compare-cell-hpc">
                  <span className="biz-compare-cell-label">HPC</span>
                  {hpc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. How Each Structure Works */}
      <section className="report-section">
        <h2 className="report-section-heading">2. How Each Structure Works</h2>
        <div className="biz-two-col">
          <div className="biz-col">
            <div className="biz-col-heading biz-col-heading-green">Sole Proprietorship</div>
            <p>
              You operate under your own name or a registered business name. All income flows directly
              to your personal tax return (T1). There is no legal separation between you and the business —
              any debts or legal judgments against the business are your personal responsibility.
            </p>
            <p style={{ marginTop: 12 }}>
              Setup is straightforward: register a business name if you aren't trading under your own name
              (~$40 in BC), open a business bank account, and file a Schedule T2125 with your T1 each year.
              GST/HST registration is required once you exceed $30,000 in annual revenue, though clinical
              massage therapy services are generally GST/HST-exempt.
            </p>
          </div>
          <div className="biz-col">
            <div className="biz-col-heading biz-col-heading-blue">Health Profession Corporation (HPC)</div>
            <p>
              In BC, RMTs cannot form a standard numbered company. Instead, you must incorporate as a
              Health Profession Corporation under the Health Professions and Occupations Act, then obtain
              an HPC Permit from the College of Complementary Health Professionals of BC (CCHPBC). A BC
              lawyer must provide a Certificate of Solicitor confirming the articles of incorporation
              comply with the Act. Budget 6–8 weeks for the permit application to process.
            </p>
            <p style={{ marginTop: 12 }}>
              Once incorporated, the corporation earns the clinical revenue. You draw income from the
              corporation as salary (employment income) or dividends, or a combination of both. Income
              left inside the corporation is taxed at the small business rate (~11% in BC) rather than
              your personal marginal rate — this is the primary financial advantage.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Tax Impact Breakdown */}
      <section className="report-section">
        <h2 className="report-section-heading">3. Tax Impact Breakdown</h2>
        <div className="biz-compare">
          <div className="biz-compare-header">
            <div className="biz-compare-header-sole">Sole Proprietorship</div>
            <div className="biz-compare-header-hpc">Health Profession Corporation</div>
          </div>
          {[
            {
              feature: 'Tax Returns',
              sole: 'T1 personal return only (Schedule T2125 for business income).',
              hpc:  'T2 corporate return + T1 personal return each year.',
            },
            {
              feature: 'Tax Rates',
              sole: '~20–53.5% depending on total personal income (BC combined marginal rates).',
              hpc:  '~11% on income retained in the corporation (BC small business deduction rate).',
            },
            {
              feature: 'Tax Deferral',
              sole: 'None — all income taxed in the year earned at personal rates.',
              hpc:  'Significant — income left in the corp is taxed at ~11%; personal tax only when you withdraw it.',
            },
            {
              feature: 'How You Get Paid',
              sole: 'Owner draws — all profit flows through to personal income automatically.',
              hpc:  'Salary, dividends, or a mix — you choose timing and amount each year.',
            },
            {
              feature: 'CPP Contributions',
              sole: 'Mandatory — both employee and employer portions (self-employed rate ~11.9% on net earnings up to ceiling).',
              hpc:  'Flexible — salary triggers CPP; dividends do not. Some choose minimal salary to reduce CPP costs (at the cost of future CPP benefits).',
            },
            {
              feature: 'GST/HST',
              sole: 'Both exempt for clinical RMT services. Register if providing non-exempt services over $30k/yr.',
              hpc:  'Both exempt for clinical RMT services. Register if providing non-exempt services over $30k/yr.',
            },
          ].map(({ feature, sole, hpc }) => (
            <div key={feature} className="biz-compare-row">
              <div className="biz-compare-feature">{feature}</div>
              <div className="biz-compare-cols">
                <div className="biz-compare-cell biz-compare-cell-sole">
                  <span className="biz-compare-cell-label">Sole Prop</span>
                  {sole}
                </div>
                <div className="biz-compare-cell biz-compare-cell-hpc">
                  <span className="biz-compare-cell-label">HPC</span>
                  {hpc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Pros & Cons */}
      <section className="report-section">
        <h2 className="report-section-heading">4. Pros &amp; Cons</h2>
        <div className="biz-two-col">
          <div className="biz-pros-cons biz-col-green">
            <div className="biz-pros-heading">Sole Proprietorship</div>
            <div className="biz-pros">
              <div className="biz-pros-label">Pros</div>
              <ul>
                <li>Low cost — saves approximately $2,000–$3,500/year in accounting and filing fees vs. incorporation</li>
                <li>Simple bookkeeping — one T1 return, no corporate minutes or shareholders register</li>
                <li>Easy transition later — a Section 85 rollover lets you transfer assets into a corporation tax-deferred if you incorporate down the road</li>
              </ul>
            </div>
            <div className="biz-cons">
              <div className="biz-cons-label">Cons</div>
              <ul>
                <li>Zero tax deferral — all income taxed immediately at personal rates (up to 53.5% combined in BC)</li>
                <li>Personal assets fully exposed to business creditors and commercial claims</li>
                <li>Mandatory CPP on all net business earnings — no flexibility to reduce this</li>
              </ul>
            </div>
          </div>
          <div className="biz-pros-cons biz-col-blue">
            <div className="biz-pros-heading">Health Profession Corporation</div>
            <div className="biz-pros">
              <div className="biz-pros-label">Pros</div>
              <ul>
                <li>Tax deferral on retained earnings at ~11% corporate rate vs. up to 53.5% personal rate</li>
                <li>Compensation flexibility — choose salary, dividends, or a mix to manage personal tax year-to-year</li>
                <li>Commercial liability shield — the corporation absorbs business debts (personal professional liability still required)</li>
              </ul>
            </div>
            <div className="biz-cons">
              <div className="biz-cons-label">Cons</div>
              <ul>
                <li>High admin costs — expect $2,000–$3,500+/year more in accounting, plus incorporation and permit fees</li>
                <li>No net tax benefit if you spend 100% of earnings personally — tax integration means similar total tax, minus the extra fees</li>
                <li>Ongoing regulatory obligations — CCHPBC permit renewal, annual corporate filings, separate accounts</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Quick Rule of Thumb */}
      <section className="report-section">
        <h2 className="report-section-heading">5. Quick Rule of Thumb</h2>
        <div className="biz-rule-grid">
          <div className="biz-rule-card biz-rule-green">
            <div className="biz-rule-heading">Stay as Sole Proprietor if…</div>
            <p>You're in your first 1–3 years, have low overhead, or need most of your income for personal living expenses. If you're spending nearly everything you earn, incorporation adds cost with little benefit — the tax deferral advantage only applies to income you actually leave inside the corporation.</p>
          </div>
          <div className="biz-rule-card biz-rule-blue">
            <div className="biz-rule-heading">Consider Incorporating if…</div>
            <p>You consistently earn $20,000–$30,000 more than your personal spending needs (roughly $110,000+ in gross billings depending on expenses), or you're planning to open a multi-room clinic where commercial liability protection and income splitting with family shareholders become meaningful advantages.</p>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <div className="report-callout-closing">
        <div className="rcc-heading">Disclaimer</div>
        <p>
          This reference is for general educational purposes only and does not constitute legal or tax advice.
          Consult a BC-based accountant and lawyer before making any business structure decisions.
        </p>
      </div>

      {/* Coming soon: Tax & GST tool */}
      <div className="biz-coming-soon">
        <span className="biz-coming-soon-badge">Coming Soon</span>
        <h3 className="biz-coming-soon-heading">Tax Prep &amp; GST Submission Tool</h3>
        <p className="biz-coming-soon-desc">
          A purpose-built tool for BC RMTs — track deductible expenses, calculate your quarterly GST position,
          and generate a clean summary ready for your accountant or CRA filing. No spreadsheet archaeology required.
        </p>
      </div>

      <NewsletterStrip source="business-guide" />

      <footer className="report-footer">
        <p>Beyond the Board Exams &nbsp;&middot;&nbsp; BC Practice Reference</p>
      </footer>
    </div>
    </PageShell>
  )
}
