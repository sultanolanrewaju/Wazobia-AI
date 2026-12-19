import { motion } from "motion/react";
import { Languages, Sprout, ClipboardCheck, Layers, ArrowRight } from "lucide-react";
import "../LandingPage.css";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.45, ease: "easeOut" },
};

const strip = [
  { icon: Languages, label: "Yoruba, Hausa & Igbo" },
  { icon: Sprout, label: "Crop-Specific Guidance" },
  { icon: ClipboardCheck, label: "Confirmed Field Records" },
  { icon: Layers, label: "Clean Stakeholder Reporting" },
];

function LandingPage() {
  return (
    <div className="wz">
      {/* Fixed glassmorphic navbar over the top of the hero canvas */}
      <header className="wz-header">
        <div className="wz-header__inner">
          <a href="/" className="wz-brand" aria-label="Wazobia AI home">
            <img src="/remove.png" alt="" className="wz-brand__logo" width="36" height="36" />
            <span className="wz-brand__name">Wazobia AI</span>
          </a>

          <nav className="wz-nav" aria-label="Primary navigation">
            <a href="#problem-solution" className="wz-nav__link">
              How It Works
            </a>
            <a href="/phone" className="wz-btn wz-btn--nav-primary">
              Phone Simulator
            </a>
            <a href="/dashboard" className="wz-btn wz-btn--nav-secondary">
              Stakeholder Portal
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero covers from y=0 behind the glass navbar down to the strip */}
        <section className="wz-hero">
          <div className="wz-hero__scrim" aria-hidden="true" />
          <motion.div
            className="wz-hero__content"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <div className="wz-pill">Precision For Every Growing Season</div>

            <h1>
              Practical Crop Guidance{" "}
              <span className="wz-hero__highlight">Before Weather Shifts</span>
            </h1>

            <p className="wz-hero__copy">
              Wazobia AI turns uncertain seasons into clear guidance in Yoruba, Hausa, and
              Igbo—helping farmers time key field actions and giving agricultural teams
              accurate crop records.
            </p>

            <div className="wz-hero__actions">
              <a href="/phone" className="wz-btn wz-btn--hero-primary">
                Open Phone Simulator <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a href="/dashboard" className="wz-btn wz-btn--hero-secondary">
                Stakeholder Portal
              </a>
            </div>
          </motion.div>
        </section>

        {/* Capability strip */}
        <section className="wz-strip" aria-label="Core capabilities">
          <ul className="wz-strip__grid">
            {strip.map(({ icon: Icon, label }, i) => (
              <motion.li
                key={label}
                className="wz-strip__item"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.06 }}
              >
                <span className="wz-strip__badge">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="wz-strip__label">{label}</span>
              </motion.li>
            ))}
          </ul>
        </section>

        {/* Authority */}
        <section className="wz-authority">
          <motion.div {...fadeUp} className="wz-authority__inner">
            <h2>
              Built for <span className="wz-accent">3+</span> Local Languages Across Kwara State
            </h2>
            <p>
              Growers should not have to guess when to plant, weed, or protect a field.
              Wazobia AI pairs local-language guidance with structured reporting for
              program teams.
            </p>
          </motion.div>
        </section>

        {/* Problem & Solution Split (full-scale editorial grid) */}
        <section id="problem-solution" className="wz-split-wrap">
          <div className="wz-split">
            <motion.figure {...fadeUp} className="wz-split__media">
              <img
                src="/farmer.jpeg"
                alt="A Nigerian farmer in Kwara State inspecting crops under uncertain seasonal skies"
                loading="lazy"
              />
            </motion.figure>

            <motion.article
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.08 }}
              className="wz-split__card"
            >
              <span className="wz-kicker">The Problem &amp; Solution</span>
              <h2>Why Traditional Advisories Fall Short</h2>
              <p>
                Shifting rains, scattered advice, and language barriers force growers into
                high-stakes decisions without clear timing. On the reporting side, messy
                entries and duplicate labels hide what is actually being cultivated.
              </p>
              <p>
                Wazobia AI brings both sides together: farmers confirm their crops in their
                own language and receive timely guidance, while stakeholders see normalized
                totals for <strong>Maize</strong>, <strong>Rice</strong>, and{" "}
                <strong>Cassava</strong>.
              </p>
              <a href="/dashboard" className="wz-link">
                Explore the stakeholder portal <ArrowRight size={17} aria-hidden="true" />
              </a>
            </motion.article>
          </div>
        </section>
      </main>

      <footer className="wz-footer">
        <span>&copy; {new Date().getFullYear()} Wazobia AI</span>
        <span>Precision for every growing season</span>
      </footer>
    </div>
  );
}

export default LandingPage;