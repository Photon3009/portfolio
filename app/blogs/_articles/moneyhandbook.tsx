import Image from "next/image";
import {
  AllocationCalc,
  AssetRoles,
  BehaviourGap,
  FeeDrag,
  GoalCalc,
  HealthStack,
  HorizonBar,
  LossDots,
  Mark,
  SketchDefs,
  SplitBar,
  T,
  TaxStairs,
  Toc,
  UtilisationBar,
} from "./moneyhandbook/figures";

const CHAPTERS = [
  { id: "accounts", title: "Accounts and the split" },
  { id: "emergency-fund", title: "Emergency fund" },
  { id: "credit-score", title: "Credit score" },
  { id: "health-insurance", title: "Health insurance" },
  { id: "life-insurance", title: "Life insurance" },
  { id: "the-mix", title: "Investing: the mix" },
  { id: "equity", title: "Equity" },
  { id: "debt", title: "Debt" },
  { id: "gold", title: "Gold" },
  { id: "everything-else", title: "Property, crypto, the rest" },
  { id: "goals", title: "Goals" },
  { id: "tax", title: "Tax" },
  { id: "review", title: "Mistakes and the yearly review" },
];

/* -------------------------------------------------------------------------- */

function Ch({
  id,
  rule,
  children,
}: {
  id: string;
  /** the chapter in one sentence, set in marker pen */
  rule: React.ReactNode;
  children: React.ReactNode;
}) {
  const n = CHAPTERS.findIndex((c) => c.id === id);
  return (
    <section id={id} className="scroll-mt-16 pt-16">
      <div className="mb-1 text-[12px] tabular-nums text-neutral-400">
        {String(n + 1).padStart(2, "0")}
      </div>
      <h2 className="pb-4 text-[19px] font-medium tracking-tight text-neutral-900">
        {CHAPTERS[n].title}
      </h2>
      <p className="mb-6 text-[15.5px] leading-[1.75] text-neutral-900">
        <Mark>{rule}</Mark>
      </p>
      {children}
    </section>
  );
}

const P = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-5">{children}</p>
);

/** Run-in label that opens a paragraph. */
const B = ({ children }: { children: React.ReactNode }) => (
  <span className="font-medium text-neutral-900">{children}</span>
);

const H3 = ({ children }: { children: React.ReactNode }) => (
  <h3 className="pb-3 pt-6 text-[15px] font-medium tracking-tight text-neutral-900">
    {children}
  </h3>
);

function UL({ children }: { children: React.ReactNode }) {
  return (
    <ul className="mb-5 list-disc space-y-2 pl-5 marker:text-neutral-300">
      {children}
    </ul>
  );
}

function OL({ children }: { children: React.ReactNode }) {
  return (
    <ol className="mb-5 list-decimal space-y-2 pl-5 marker:text-neutral-400">
      {children}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */

/* Public-domain paintings, cropped to one wide band. */
function Art({
  src,
  alt,
  credit,
  priority,
}: {
  src: string;
  alt: string;
  credit: string;
  priority?: boolean;
}) {
  return (
    <figure className={priority ? "" : "my-10"}>
      <Image
        src={src}
        alt={alt}
        width={1420}
        height={700}
        priority={priority}
        sizes="(min-width: 680px) 640px, 100vw"
        className="h-auto w-full rounded-md"
      />
      <figcaption className="mt-2.5 text-[12px] leading-[1.6] text-neutral-400">{credit}</figcaption>
    </figure>
  );
}

export default function MoneyHandbookArticle() {
  return (
    <article className="text-[15px] leading-[1.8] text-neutral-700">
      <Toc items={CHAPTERS} />
      <SketchDefs />

      <Art
        src="/article/money/moneylender.jpg"
        alt="Detail of a 1514 painting: a moneylender weighs gold coins on a small hand scale while his wife turns the page of a book"
        credit="Quentin Matsys, The Moneylender and His Wife (detail), 1514."
        priority
      />

      <p className="mb-5 mt-8">
        Nobody teaches you money. Your first salary arrives, and so does
        everyone with an opinion: the bank wants to sell you an insurance plan
        that is secretly an investment, an app makes trading feel like a game,
        a colleague has a stock tip, and a relative says buy land. Almost all of
        it is someone selling something.
      </p>
      <P>
        The useful version is quieter. Running your money well comes down to a
        few dull decisions, made once and then left alone:{" "}
        <Mark>
          clear expensive debt, keep six months of cash, insure your health and
          your income, and send the rest into index funds, safe debt and a
          little gold, automatically, every month.
        </Mark>
      </P>
      <P>
        That is the whole trick. The hard part isn’t knowing it. It’s not
        fiddling with it when markets fall, or when a friend doubles their
        money on something you skipped.
      </P>
      <P>
        What follows is every number you need to set it up in India: how much,
        where, which product, what it costs and how it is taxed. Read it once,
        set it up over a weekend, and get back to your life.
      </P>
      <p className="mb-5 text-[12.5px] leading-[1.6] text-neutral-400">
        Figures as of December 2026; rates and tax rules change every year, so
        check the current number before you act. General guidance, not advice
        for your situation.
      </p>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="accounts"
        rule="Two bank accounts, one split, and investing that happens on salary day before you can spend it."
      >
        <P>
          <B>A spending account.</B> Salary lands here and every bill, EMI and
          card payment leaves from here. Its balance is what you can spend this
          month.
        </P>
        <P>
          <B>A savings account.</B> Keep about ₹1 lakh here as a buffer for
          irregular costs such as repairs, travel and annual premiums. Nothing
          is spent from it directly.
        </P>
        <P>
          <B>The split.</B> Start with 40% of take-home pay for needs, 20% for
          wants and 40% for investments. Set the investment transfers to run
          automatically the day after salary arrives, so you spend what is left
          instead of investing what is left.
        </P>
        <SplitBar />
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="emergency-fund"
        rule="Hold 6 months of essential expenses in cash you can reach within a day, before you invest anything."
      >
        <P>
          Essential expenses are rent, food, bills, EMIs and insurance
          premiums. If they come to ₹50,000 a month, the fund is ₹3 lakh. Its
          job is to cover a job loss or a large bill without touching
          investments, so safety and access matter and return does not.
        </P>
        <T
          head={["Where", "Access", "Use it for"]}
          rows={[
            ["Savings account", "Instant", "About 1 month of expenses"],
            [
              "Sweep-in fixed deposit",
              "Instant; the bank breaks only what you withdraw",
              "Most of the fund, earning FD rates",
            ],
            [
              "Liquid mutual fund",
              "Usually the next working day",
              "An alternative to the sweep-in FD",
            ],
          ]}
        />
        <P>
          <B>Top it up every year.</B> Essential expenses rise about 6% a year,
          so a fund that was 6 months in 2026 is 5 months by 2029. Once it is
          full, add a little each year to keep pace.
        </P>
        <P>
          <B>Never hold it in equity.</B> Jobs are lost in the same downturns
          in which the market falls.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="credit-score"
        rule="Pay every bill in full and on time, use under 30% of your card limit, and apply for credit rarely."
      >
        <P>
          Your CIBIL score decides whether you get a loan and at what rate. On
          a 20-year home loan, a slightly lower rate is worth lakhs. Five
          things move it:
        </P>
        <UL>
          <li>
            <B>Payment history.</B> Whether card bills and EMIs are paid on
            time. Put them on auto-pay.
          </li>
          <li>
            <B>Full payment.</B> Paying only the minimum due keeps you in debt
            at card interest rates and reads as stress.
          </li>
          <li>
            <B>Utilisation.</B> Keep it below 30% of your total limit, and
            lower is better.
          </li>
          <li>
            <B>Age of credit.</B> How long you have had cards and loans. Keep
            your oldest card open.
          </li>
          <li>
            <B>New applications.</B> Several card or loan applications in a
            short period hurt the score. Don’t apply for cards just to explore
            offers.
          </li>
        </UL>
        <UtilisationBar />
        <P>
          Checking your own score does not lower it. Check it once a year and
          dispute anything you don’t recognise.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="health-insurance"
        rule="Buy your own policy even if your employer covers you: a ₹10 to 25 lakh base plan plus a super top-up to ₹50 lakh or more."
      >
        <P>
          <B>Why your own policy.</B> Employer cover ends with the job and
          often has room-rent caps. Waiting periods and the 5-year protection
          below build up only on a policy you hold continuously, so starting
          young and healthy is cheap and valuable. Medical costs in India are
          rising about 11 to 13% a year (Aon), which doubles a hospital bill in
          roughly 7 years.
        </P>
        <P>
          <B>How much.</B> No regulator sets a figure. Advisers converge on a
          ₹10 to 25 lakh base policy in a metro, with a super top-up taking
          total cover to ₹50 lakh to ₹1 crore. Set the top-up’s deductible
          equal to the base cover. A 30-year-old pays roughly ₹9,000 to 17,000
          a year for ₹10 lakh; top-ups cost far less per lakh.
        </P>
        <HealthStack />

        <H3>What to check before buying</H3>
        <T
          head={["Feature", "What you want", "Why"]}
          rows={[
            [
              "Room rent",
              "No cap",
              "If you take a room above the cap, the insurer cuts the whole bill in proportion, not just the room charge",
            ],
            [
              "Co-pay and disease sub-limits",
              "None",
              "Each is a share of every claim you pay yourself",
            ],
            [
              "Pre-existing disease wait",
              "As short as offered",
              "The legal maximum is 36 months",
            ],
            [
              "Consumables",
              "Covered",
              "Gloves, syringes and the like can be 5 to 10% of a bill",
            ],
            [
              "Insurer",
              "Low complaints, steady claim payout",
              "Compare the incurred claim ratio and complaints in the IRDAI annual report and on Bima Bharosa",
            ],
          ]}
        />

        <H3>Rules that protect you (IRDAI)</H3>
        <UL>
          <li>
            After 60 months of continuous cover, a claim cannot be rejected for
            non-disclosure, except proven fraud.
          </li>
          <li>
            Cashless requests must be decided within 1 hour, and discharge
            approved within 3 hours.
          </li>
          <li>
            You get a 30-day free-look period to cancel, and you can port to
            another insurer at renewal without losing waiting-period credit.
          </li>
          <li>There has been no upper age limit for buying a policy since April 2024.</li>
          <li>
            Individual health and life premiums have carried no GST since 22
            September 2025.
          </li>
        </UL>
        <P>
          <B>Also worth having.</B> A personal accident and disability policy,
          about ₹3,000 a year for ₹30 lakh. Disability stops income while
          expenses continue, and term insurance pays only on death. Parents
          aged 70 or more get ₹5 lakh of free cover under Ayushman Vay Vandana
          regardless of income.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="life-insurance"
        rule="If anyone depends on your income, buy a plain term plan for 10 to 15 times your annual income. Never buy insurance as an investment."
      >
        <P>
          <B>Who needs it.</B> Anyone with dependents or a loan someone else
          would have to repay. If nobody relies on your income, you can wait.
        </P>
        <P>
          <B>How much and how long.</B> Cover 10 to 15 times your annual income
          plus any outstanding loans, running until about 60 or until your
          dependents no longer need your income. Buy early: the premium is
          fixed for the whole term at the age you buy.
        </P>
        <P>
          <B>Which kind.</B> Pure term only. It pays your family if you die
          during the term and nothing otherwise, which is why a large cover is
          cheap. Skip return-of-premium variants; you pay much more to get your
          own money back without interest.
        </P>
        <P>
          <B>Declare everything.</B> Smoking, drinking, existing conditions and
          other policies all go on the form. Non-disclosure is the main reason
          claims are rejected. After a policy has run 3 years, the insurer
          cannot question it on any ground (Insurance Act, section 45).
        </P>
        <P>
          <B>Endowment, money-back and most ULIPs.</B> They return 4 to 6% a
          year with poor cover. A term plan plus an index fund does both jobs
          better and costs less.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="the-mix"
        rule="Hold equity, debt and gold in fixed proportions. Send new money to whichever is below target, and rebalance once a year."
      >
        <P>
          Each asset does a different job. <B>Equity</B> grows faster than
          inflation over long periods and can halve in a bad year. <B>Debt</B>{" "}
          (PF, PPF, deposits, bonds) is stable and roughly keeps pace with
          inflation. <B>Gold</B> earns nothing itself; it tends to rise when
          equity and the rupee fall. Holding all three means something is
          always holding up.
        </P>
        <AssetRoles />
        <P>
          <B>Your target.</B> Move along the line to your age.
        </P>
        <AllocationCalc />
        <P>
          This rule is a convention with little research behind it: it ignores
          your job security, loans and dependents. The pension regulator’s own
          lifecycle funds use the same idea, holding 75% equity until 35 and
          tapering to 15% by 55. Treat the target as a starting point and
          adjust if you know your situation is safer or riskier than average.
        </P>
        <P>
          <B>Should you wait for a better time?</B> No. Nobody reliably knows
          whether stocks or gold are cheap today. What you can control is which
          asset you are short of. Send new money there.
        </P>
        <P>
          <B>Rebalancing.</B> Once a year, add up everything you hold in three
          buckets. Equity is every equity fund and share. Debt is EPF, PPF, FDs
          and debt funds, but not the emergency fund. Gold is gold funds and
          ETFs. If a bucket is more than 5 points off target, send new money
          to the ones that are short; sell only if that isn’t enough.
        </P>
        <T
          head={["", "Target", "You hold", "Should be", "Move"]}
          rows={[
            ["Equity", "70%", "₹7.8 lakh (78%)", "₹7.0 lakh", "−₹80,000"],
            ["Debt", "20%", "₹1.5 lakh (15%)", "₹2.0 lakh", "+₹50,000"],
            ["Gold", "10%", "₹0.7 lakh (7%)", "₹1.0 lakh", "+₹30,000"],
          ]}
        />
        <P>
          In this example of a ₹10 lakh portfolio after a good year for
          stocks, the simplest fix is to pause the equity SIP and point those
          months of new money at debt and gold until the ₹80,000 gap closes. If
          you’d rather fix it in one go, sell ₹80,000 of equity (gains held over
          a year are tax-free up to ₹1.25 lakh) and buy the other two.
          Vanguard’s research finds once a year is about right; more often adds
          almost nothing.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="equity"
        rule="Own the whole market through one or two index funds, in the direct plan, and leave it alone."
      >
        <P>
          <B>Why index funds.</B> Over the 10 years to June 2026, 74% of
          actively managed large-cap funds and 82% of mid and small-cap funds
          did worse than their benchmark (S&amp;P SPIVA). You can’t tell the
          winners in advance, and an index fund guarantees you the market’s
          return minus a small fee.
        </P>
        <P>
          <B>“But my fund beat the Nifty.”</B> Some active funds do, for a
          while. Three things usually explain it:
        </P>
        <UL>
          <li>
            <B>The wrong comparison.</B> A flexi-cap or mid-cap fund that beat
            the Nifty 50 mostly owned smaller companies in years when smaller
            companies rose. Compare it with its own benchmark, the one on its
            factsheet, or with a Nifty 500 index fund.
          </li>
          <li>
            <B>Survivors only.</B> Funds that did badly get merged or closed,
            so any list of top funds shows only the ones that lasted. SPIVA
            counts the ones that vanished too.
          </li>
          <li>
            <B>Winning doesn’t last.</B> Studies that follow top funds over
            time, such as S&amp;P’s persistence scorecards, find that few stay
            on top for five years running. Last
            decade’s star is roughly as likely as any other fund to lag next
            decade.
          </li>
        </UL>
        <P>
          If you already hold one, check its return after fees against its
          benchmark index over 5 and 10 years; both are on the factsheet. If it
          trails, switch it to the index fund as the section below explains. If
          it is ahead and you want to keep it, cap it at about a quarter of
          your equity and give it the same check every year.
        </P>
        <P>
          <B>Costs compound.</B> A regular plan pays your distributor 0.5 to
          1.5% a year out of your returns. One percentage point less return
          leaves you with 16% less money after 20 years and 24% less after 30.
          Always pick the direct plan.
        </P>
        <FeeDrag />
        <P>
          <B>What to buy.</B> Index funds that track the same index hold the
          same companies, so you only ever need one per index. A complete
          equity portfolio is two funds, three at most:
        </P>
        <T
          head={["Fund", "Share of your equity", "What it holds"]}
          rows={[
            [
              "Nifty 500 index fund",
              "75 to 100%",
              "India’s 500 largest listed companies, about 90% of the market by value. Your core",
            ],
            [
              "Nifty Midcap 150 index fund",
              "0 to 25%, optional",
              "The next tier down. More growth, bigger falls",
            ],
            [
              "International index fund",
              "10 to 15%, when open",
              "Companies outside India, usually the US",
            ],
          ]}
        />
        <P>
          <B>You already own mid and small caps.</B> The Nifty 500 holds large,
          mid and small companies in proportion to their size, roughly three
          quarters large and a quarter mid and small. That is why it is the
          core rather than the Nifty 50, which holds only the 50 largest.
          Don’t add a large-cap or flexi-cap fund on top: it owns what the
          Nifty 500 already owns.
        </P>
        <P>
          <B>Why not more mid and small caps?</B> They have returned more over
          some long stretches, and they pay for it in falls. In 2008 Indian
          small caps lost about 70% and mid caps about 65%, against about 55%
          for the Nifty 50, and small caps fell by more than half again
          between 2018 and 2020. Extra return only arrives if you hold on
          through those falls, which is exactly when most people sell. A
          Midcap 150 fund for up to a quarter of your equity gives you the
          tilt without betting the plan on your nerve.
        </P>
        <P>
          <B>Choosing one fund for an index.</B> Several companies run a Nifty
          500 fund, and they differ in only three ways. Pick the direct plan and
          growth option, then the lowest expense ratio (under about 0.3% for a
          Nifty 50 fund, about 0.5% for the others), then the smallest tracking
          difference, the amount by which its return trailed the index over 3
          years. Both are on the fund’s factsheet.
        </P>
        <P>
          <B>Already own several funds?</B> First get one statement of all of
          them: the free Consolidated Account Statement from CAMS or KFintech
          lists every mutual fund you hold, across every fund house. Then:
        </P>
        <OL>
          <li>
            <B>Stop the SIPs</B> into everything except your chosen index funds,
            and start SIPs into those. New money alone fixes a lot.
          </li>
          <li>
            <B>Keep what you hold for now.</B> An old fund still counts towards
            your equity, so there is no rush to sell it.
          </li>
          <li>
            <B>Move it across slowly.</B> Each year sell enough of the old funds
            to use the ₹1.25 lakh of tax-free equity gains, starting with
            regular plans and funds that overlap. Sell only units held over 12
            months; earlier sales are taxed at 20% and often carry a 1% exit
            load.
          </li>
        </OL>
        <P>
          <B>International.</B> A 10 to 15% slice of your equity outside India
          spreads country and currency risk. Most international funds are
          capped by an industry-wide limit and open only now and then; check
          before planning around them.
        </P>
        <P>
          <B>Individual stocks.</B> Keep any single company under 10% of your
          investments. Treat stock picking as a hobby with a capped budget.
        </P>
        <P>
          <B>Dividends.</B> A dividend is a share of a company’s profit paid
          out to shareholders. It is not extra return: the share price falls by
          the amount paid, and the dividend is taxed at your slab rate. Choose
          the growth option of a fund so profits stay invested.
        </P>
        <P>
          <B>SIP or lump sum?</B> In Indian data a lump sum beat a SIP about
          half the time, a coin toss. Invest money when you have it; a SIP is
          simply how salary gets invested.
        </P>
        <P>
          <B>Do not trade futures and options.</B> SEBI found 88% of individual
          traders lost money in 2025-26, a combined ₹91,685 crore, and only
          0.5% made a profit in each of five years. In intraday share trading
          71% lost.
        </P>
        <LossDots />
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="debt"
        rule="Fill the tax-free, government-backed options first. Use deposits for short-term money only."
      >
        <T
          head={["Option", "Rate, Dec 2026", "Tax on returns", "Use it for"]}
          rows={[
            [
              "EPF and VPF",
              "8.25% (2025-26)",
              "Tax-free; interest on your own contributions above ₹2.5 lakh a year is taxed",
              "Core of long-term debt; VPF is the easiest way to add more",
            ],
            ["PPF", "7.1%", "Tax-free", "Long-term debt, up to ₹1.5 lakh a year, 15-year term"],
            [
              "Sukanya Samriddhi",
              "8.2%",
              "Tax-free",
              "A daughter’s education, if you have one under 10",
            ],
            ["RBI floating rate bonds", "8.05%", "Your slab rate", "7-year money you won’t need early"],
            ["Bank FD, 1 year", "6.5 to 6.6%", "Your slab rate", "Emergency fund, goals within 3 years"],
            [
              "Debt mutual funds",
              "About 7%",
              "Your slab rate, on withdrawal",
              "Short-term goals when you want easy exit",
            ],
            [
              "10-year government bond",
              "7.2 to 7.4%",
              "Your slab rate",
              "Buying directly through RBI Retail Direct",
            ],
          ]}
        />
        <P>
          Small-savings rates are reviewed every quarter and the EPF rate every
          year.
        </P>
        <P>
          <B>Why deposits fail as a long-term plan.</B> Inflation was 6.2% in
          November 2026. A 6.6% FD taxed at a 30% slab leaves 4.6%, so the
          money buys less each year. FDs are for safety and access.
        </P>
        <P>
          <B>NPS.</B> Useful mainly for the tax break on your employer’s
          contribution (up to 14% of basic pay under the new regime). Equity
          can go up to 75% in the common schemes. At 60 you can take up to 80%
          as a lump sum and must buy an annuity with at least 20%; only 60% of
          the corpus is clearly tax-free, and the tax on the extra 20% is
          unsettled. The money is locked until 60, so don’t put more than the
          tax-efficient amount there.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="gold"
        rule="Hold 5 to 15% in gold as a shock absorber, through a gold ETF or gold fund. More than that drags on growth."
      >
        <P>
          Gold pays no interest or profit; its price depends only on what the
          next buyer will pay. Its value in a portfolio is that it often rises
          when Indian equity and the rupee fall. The World Gold Council (which
          exists to promote gold) finds that 7.5 to 15% gold improved
          risk-adjusted returns of an Indian portfolio between 2006 and 2025.
        </P>
        <Art
          src="/article/money/gold.jpg"
          alt="Detail of an oil painting of a woman in a red and gold sari wearing gold earrings, a nose ring and necklaces, holding a plate of fruit"
          credit="Raja Ravi Varma, The Maharashtrian Lady (detail), 1890s. Most of India’s gold is held like this, as jewellery."
        />
        <P>
          <B>Don’t extrapolate recent returns.</B> Gold in rupees returned
          about 14% a year over the 20 years to mid-2026, ahead of the Nifty.
          It has also gone long stretches with nothing: in dollar terms, the
          1980 peak was not regained for 26 years and the 2011 peak for nearly
          9. In 2026 itself gold fell 29% from its February peak and silver
          55%. Silver is far more volatile and has no place in a core
          portfolio.
        </P>
        <P>
          <B>How to hold it.</B> Gold ETFs and gold mutual funds are the
          practical route. Sovereign Gold Bonds were better (they paid 2.5%
          interest) but the government has issued none since February 2024;
          existing ones trade on exchanges, and since April 2026 only original
          subscribers who hold to maturity get tax-free gains. Jewellery is
          consumption: making charges of 10 to 20% are lost on resale.
        </P>
        <P>
          <B>Tax.</B> Gold ETFs: 12.5% on gains after 12 months. Gold funds and
          physical gold: 12.5% after 24 months. Sold earlier, gains are taxed
          at your slab rate.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="everything-else"
        rule="You need nothing beyond equity, debt and gold. Most other products are optional, and several are designed for the seller."
      >
        <T
          head={["Asset", "Verdict", "Reasoning"]}
          rows={[
            [
              "A home to live in",
              "Buy when it fits your life",
              "It is a place to live first. Keep the EMI under about 35 to 40% of pay and plan to stay 7 or more years, or renting is cheaper",
            ],
            [
              "Property as investment",
              "Usually no",
              "Rent yields 2.7 to 5% before costs, prices rose about 7.7% a year over 20 years, and you can’t sell a part of it. The average Indian household already holds 77% of its wealth in property",
            ],
            [
              "Listed REITs",
              "Optional, small",
              "Commercial property from about ₹300 a unit; they pay out 90% of income and yield 5 to 7%. Behave like a mix of equity and debt",
            ],
            [
              "International equity",
              "Yes, 10 to 15% of equity",
              "Diversifies country and currency. Availability is restricted; see Equity",
            ],
            [
              "Crypto",
              "At most 5%, money you can lose",
              "Has fallen 70 to 80% several times. Gains taxed at a flat 30%, losses can’t be set off against anything, 1% TDS on each sale",
            ],
            ["Silver", "No", "Fell 91% after 1980 and took 31 years to recover; down 55% in 2026"],
            [
              "Endowment, money-back, most ULIPs",
              "No",
              "Returns of 4 to 6% with poor cover. See Life insurance",
            ],
            [
              "PMS, AIF, SIF",
              "Not needed",
              "Minimums of ₹50 lakh, ₹1 crore and ₹10 lakh, higher fees, and no evidence of better results after costs for ordinary investors",
            ],
            [
              "P2P lending",
              "No",
              "RBI allows no guarantee of principal or return; defaults are your loss",
            ],
            ["Futures, options, intraday", "No", "About 9 in 10 individuals lose. See Equity"],
          ]}
        />
        <P>
          <B>A test for any new product.</B> Can you explain where the return
          comes from, what it costs each year, and how you get out? If one
          answer is missing, skip it.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="goals"
        rule="Give every goal an amount, a date and its own monthly figure. Check once a year whether the saved amount is where it should be."
      >
        <OL>
          <li>
            <B>Price it in today’s rupees,</B> then inflate. Use about 6% a
            year for general costs and 11 to 13% for medical costs. For
            education, official data shows about 3.4%, far below the 10 to 12%
            often quoted; fees at private and foreign colleges rise faster, so
            8% is a cautious middle.
          </li>
          <li>
            <B>Pick the asset by the date,</B> not by the goal’s importance:
            under 3 years in deposits and debt funds, 3 to 7 years half and
            half, beyond 7 years mostly equity.
          </li>
          <li>
            <B>Work out the monthly amount</B> using a cautious return: 7%, 9%
            and 10% for those three horizons.
          </li>
          <li>
            <B>Move to safety as the date nears.</B> Three years before you
            need the money, start shifting it out of equity so a crash in the
            final year can’t derail the goal.
          </li>
          <li>
            <B>Review yearly.</B> If the saved amount is behind, raise the
            monthly figure, move the date, or cut the target. Those are the
            only three levers.
          </li>
        </OL>
        <HorizonBar />
        <P>
          <B>Try a goal.</B> Steps 1 to 3, worked out for you.
        </P>
        <GoalCalc />
        <P>
          If goals together need more than you invest, rank them. Retirement
          comes first because nobody lends for it; education can be partly
          borrowed; a holiday can wait.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="tax"
        rule="For most salaried people the new regime is now cheaper. Tax should shape where you hold an asset, never whether it is a good one."
      >
        <P>
          These are the rules for the tax year 2026-27 under the Income-tax Act
          2025, which replaced the 1961 Act from 1 April 2026 and renumbered
          every section. Budget 2026 left slabs unchanged.
        </P>
        <TaxStairs />
        <P>
          <B>New regime (default).</B> The standard deduction is ₹75,000 and a
          rebate wipes out tax on taxable income up to ₹12 lakh, so{" "}
          <Mark>a salary up to ₹12.75 lakh pays nothing.</Mark>
        </P>
        <P>
          <B>Old regime (you must opt in).</B> Nil up to ₹2.5 lakh, 5% to ₹5
          lakh, 20% to ₹10 lakh, 30% above; standard deduction ₹50,000. In
          exchange you can deduct ₹1.5 lakh of PF, PPF, ELSS and similar,
          health premiums (₹25,000, plus up to ₹50,000 for senior parents),
          HRA, and ₹2 lakh of home-loan interest.
        </P>
        <P>
          <B>Which to choose.</B> The old regime wins only when those
          deductions together exceed roughly ₹5.4 lakh at a ₹15 lakh salary,
          ₹7.1 lakh at ₹20 lakh, and ₹8 lakh above ₹24.75 lakh. In practice
          that takes high rent plus a home loan. Employer NPS contributions (up
          to 14% of basic) are deductible in both.
        </P>

        <H3>Tax on investment gains</H3>
        <T
          head={["Asset", "Held longer than", "Tax on gains", "If sold earlier"]}
          rows={[
            ["Shares and equity mutual funds", "12 months", "12.5% above ₹1.25 lakh a year", "20%"],
            ["Debt mutual funds (bought after Mar 2023)", "Any period", "Slab rate", "Slab rate"],
            ["Gold and silver ETFs", "12 months", "12.5%", "Slab rate"],
            ["Gold funds, international funds, physical gold", "24 months", "12.5%", "Slab rate"],
            [
              "FD and savings interest",
              "n/a",
              "Slab rate; bank deducts 10% above ₹50,000 a year",
              "n/a",
            ],
            ["PPF, EPF", "n/a", "Tax-free", "n/a"],
            ["Crypto", "Any period", "Flat 30%, losses can’t be set off", "Same"],
          ]}
        />
        <P>
          <B>Two habits worth having.</B> First, the first ₹1.25 lakh of
          long-term equity gains each year is tax-free, so selling and rebuying
          that much gain every March resets your cost for free. Second, don’t
          buy a product for its tax break; an ELSS fund or a ULIP has to be
          worth owning without it.
        </P>
      </Ch>

      {/* ------------------------------------------------------------------ */}
      <Ch
        id="review"
        rule="Investors lose more to their own behaviour than to bad funds. Automate, review once a year, and otherwise do nothing."
      >
        <Art
          src="/article/money/balance.jpg"
          alt="Detail of Vermeer’s painting of a woman standing calmly at a table, holding a small empty balance level in her right hand, with pearls and gold on the table"
          credit="Johannes Vermeer, Woman Holding a Balance (detail), about 1664. Once a year, weigh what you have and change nothing else."
        />
        <P>
          <B>The behaviour gap.</B> Between 2003 and 2022 Indian equity funds
          returned 19.1% a year while the average investor in them earned 13.8%
          (Axis Mutual Fund study), because people bought after rises and sold
          after falls. In late 2026 more SIPs were being stopped than started.
          The fix is mechanical: automate the SIP, and don’t look at the
          portfolio more than a few times a year.
        </P>
        <BehaviourGap />

        <H3>The common mistakes</H3>
        <UL>
          <li>
            Investing before building the emergency fund and buying insurance,
            then selling at a loss when something goes wrong.
          </li>
          <li>Choosing last year’s best-performing fund. Past returns don’t persist.</li>
          <li>
            Stopping SIPs when the market falls, which is exactly when each
            rupee buys the most.
          </li>
          <li>Holding 10 funds that own the same stocks.</li>
          <li>Buying insurance as an investment.</li>
          <li>Putting money needed in 2 years into equity.</li>
          <li>Trading futures and options.</li>
        </UL>

        <H3>Paperwork that protects your family</H3>
        <UL>
          <li>
            <B>Nominees</B> on every bank account (up to 4 allowed), demat
            account and mutual fund folio (up to 3).
          </li>
          <li>
            <B>A will.</B> A nominee only receives the money on behalf of your
            legal heirs; the Supreme Court confirmed this in 2023. A will needs
            your signature and two witnesses. Registration is optional.
          </li>
          <li>
            <B>One list</B> of every account, policy and loan, kept where your
            family can find it.
          </li>
        </UL>

        <H3>The yearly review, one hour</H3>
        <OL>
          <li>Write down your current income, monthly expenses and the value of every account.</li>
          <li>Is the emergency fund still 6 months of current expenses?</li>
          <li>
            Is health and term cover still enough after any change in family,
            pay or loans?
          </li>
          <li>Is any asset more than 5 points from target? Redirect new money.</li>
          <li>Is each goal’s saved amount on track? Adjust the monthly figure.</li>
          <li>Raise the monthly investment by at least your pay rise.</li>
          <li>Book up to ₹1.25 lakh of equity gains before 31 March.</li>
        </OL>
        <p className="mt-10 text-neutral-900">
          <Mark>That is the whole system. Set it up once, review it once a year, and get on with your life.</Mark>
        </p>

        <div className="mt-14 border-t border-neutral-200 pt-8">
          <H3>A default, not a rulebook</H3>
          <P>
            Everything here is the plan that holds up best on the evidence: S&amp;P’s
            SPIVA reports, SEBI’s trading studies, IRDAI’s rules, RBI and AMFI
            data, the Income-tax Act and the research cited along the way. It
            is built for the typical salaried person, which means it is
            deliberately boring. That is its strength, but it isn’t the only
            way to do well.
          </P>
          <P>
            If you want to try for more, picking stocks, backing a fund manager
            you believe in, or buying a property you understand, go ahead. Do it
            with a slice you decide in advance, say 10% of your investments,
            keep the core running untouched underneath it, and compare the
            result honestly with what an index fund would have made. If you
            beat it after a few years, you have earned the right to more. If not,
            the core has kept you safe while you found out.
          </P>
          <p className="text-[12.5px] leading-[1.6] text-neutral-400">
            General guidance, not advice for your situation. Figures as of
            December 2026; for anything large or unusual, such as a business,
            an inheritance or income abroad, talk to a SEBI-registered investment adviser, who charges you a fee instead of earning commission.
          </p>
        </div>
      </Ch>
    </article>
  );
}
