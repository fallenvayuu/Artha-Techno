import { HeroStoryBackground } from "@/components/HeroStoryBackground";
import {
  LogoBadgeSvg,
  ServiceIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { LiveTechnicianScene } from "@/components/LiveTechnicianScene";
import { MotionOrchestrator } from "@/components/MotionOrchestrator";
import { Navbar } from "@/components/Navbar";
import { SplitTextReveal } from "@/components/SplitTextReveal";
import {
  ADDRESS,
  MAPS_URL,
  OPERATING_SCHEDULE,
  PHONE_DISPLAY,
  SERVICES,
  STEPS,
  WHATSAPP_URL,
} from "@/data/site";

export default function HomePage() {
  return (
    <div className="page-shell">
      <MotionOrchestrator />

      {/* Ambient refractive layer for iOS 27 Liquid Glass */}
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-orb orb-1" data-orb-1 />
        <div className="ambient-orb orb-2" data-orb-2 />
        <div className="ambient-orb orb-3" />
      </div>

      <Navbar />

      <main>
        <section className="hero">
          <HeroStoryBackground />
          <div className="hero-shade">
            <div className="wrap">
              <div className="hero-copy">
                <p className="eyebrow" data-hero-reveal>
                  CV ARTHA TECHNO
                </p>
                <SplitTextReveal
                  as="h1"
                  text="Perangkat bermasalah? Instalasi baru? Serahkan ke Artha Techno."
                  immediate
                  delay={0.08}
                  stagger={0.05}
                />
                <p className="lead" data-hero-reveal>
                  Layanan service laptop, komputer, dan printer, serta
                  pemasangan CCTV dan AC. Satu tempat untuk menjaga perangkat
                  dan ruangan Anda tetap bekerja.
                </p>
                <div className="cta" data-hero-reveal>
                  <a
                    className="btn btn-wa"
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon />
                    Konsultasi via WhatsApp
                  </a>
                </div>
              </div>
              <div className="badge" data-hero-badge>
                <LogoBadgeSvg />
              </div>
            </div>
          </div>
        </section>

        <section className="about">
          <div className="wrap">
            <SplitTextReveal
              as="h2"
              text="Teknologi yang dirawat dengan rapi."
            />
            <div className="about-glass-card" data-scroll-fade>
              <p>
                Artha Techno adalah usaha jasa teknologi yang melayani perbaikan
                perangkat elektronik dan pemasangan instalasi untuk rumah, toko,
                dan kantor.
              </p>
              <p>
                Mulai dari laptop yang lambat, printer yang macet, sampai kamera
                pengawas dan pendingin ruangan, Anda cukup menghubungi satu
                nomor untuk berkonsultasi.
              </p>
            </div>
          </div>
        </section>

        <section className="workshop-section" id="workshop">
          <div className="wrap">
            <p className="eyebrow" data-scroll-fade>
              Ruang kerja teknisi
            </p>
            <SplitTextReveal
              as="h2"
              text="Teknisi berpengalaman siap tangani PC, laptop, CCTV, printer, dan AC Anda."
            />
            <LiveTechnicianScene />
          </div>
        </section>

        <section className="services" id="layanan">
          <div className="wrap">
            <p className="eyebrow" data-scroll-fade>
              Layanan
            </p>
            <SplitTextReveal as="h2" text="Lima layanan utama" />
            <div className="grid" data-services-grid>
              {SERVICES.map((service) => (
                <article
                  className="card"
                  key={service.id}
                  data-service-card
                >
                  <div className="ico">
                    <ServiceIcon id={service.id} />
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </article>
              ))}
              <article className="card ask" data-service-card>
                <div>
                  <h3>Tidak yakin masalahnya apa?</h3>
                  <p>
                    Ceritakan keluhan atau kebutuhan Anda lewat WhatsApp, kami
                    bantu arahkan.
                  </p>
                </div>
                <a
                  className="btn btn-wa"
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Tanya via WhatsApp
                </a>
              </article>
            </div>
          </div>
        </section>

        <section className="how" id="cara-order">
          <div className="wrap">
            <p className="eyebrow" data-scroll-fade>
              Cara order
            </p>
            <SplitTextReveal as="h2" text="Mudah, cukup tiga langkah" />
            <ol className="steps" data-steps-grid>
              {STEPS.map((step) => (
                <li key={step.label} data-step-card>
                  <span className="n">{step.label}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="contact" id="kontak">
          <div className="wrap">
            <div className="copy">
              <p className="eyebrow" data-scroll-fade>
                Kontak
              </p>
              <SplitTextReveal
                as="h2"
                text="Hubungi Artha Techno hari ini."
              />
              <p className="lead" data-scroll-fade>
                Pertanyaan soal service atau pemasangan? Kirim pesan, kami balas
                lewat WhatsApp.
              </p>
              <div data-scroll-fade>
                <a
                  className="btn btn-wa"
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon />
                  {PHONE_DISPLAY}
                </a>
              </div>
            </div>
            <dl className="info" data-scroll-fade>
              <div>
                <dt>Alamat</dt>
                <dd>{ADDRESS}</dd>
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                  Buka di Google Maps
                </a>
              </div>
              <div>
                <dt>Jam operasional</dt>
                <dd className="schedule-list">
                  <span>{OPERATING_SCHEDULE.openDays}</span>
                  <span className="schedule-closed">
                    {OPERATING_SCHEDULE.closedDay}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>© 2026 Artha Techno.</span>
          <span>Service laptop, komputer, printer; pemasangan CCTV dan AC</span>
        </div>
      </footer>
    </div>
  );
}
