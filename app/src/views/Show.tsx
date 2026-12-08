import { motion } from 'motion/react'
import { MarketsMultiples, MarketsYearly, MixBars, RankShift, SeasonalIndex, Simpson } from '../charts/charts'
import { CinematicHero } from '../components/Hero'
import { Hl, MaskReveal, quintOut } from '../components/motion'
import { QattRule } from '../components/Qatt'
import { TradeOff } from '../components/TradeOff'
import { decisions, labs, meta, RC } from '../lib/data'
import { fmt } from '../lib/format'
import { LandingKpis } from './LandingParts'
import { Chapter, Fig, Scrolly } from './Story'

/* صفحة العرض أمام المتدربين: مؤشرات، أربعة فصول، أداة قرار واحدة، ثلاثة قرارات */
export default function Show() {
  const l23 = labs.l23, l24 = labs.l24, l22 = labs.l22
  const farm = l22.sites.find((s: { site: string }) => s.site === 'مزارع المدرجات')
  const cable = l22.sites.find((s: { site: string }) => s.site === 'تلفريك أبها')
  return (
    <article className="story show">
      <CinematicHero lean />
      <LandingKpis />

      <Chapter n="01" kicker="متى يأتي الزوار" title="الطلب موسمي بحدة">
        <Scrolly
          render={i => <Fig ev="E01"><SeasonalIndex focus={i === 0 ? 'all' : 'summer'} /></Fig>}
          steps={[
            <><h3>شهر واحد يساوي شهرًا ونصفًا</h3><p>يوليو يبلغ <b className="num">{l23.peak_index}</b> من متوسط الشهر، ويناير <b className="num">{l23.low_index}</b>. القيمة 1 تعني شهرًا عاديًا.</p></>,
            <><h3>ثلاثة أشهر تحدد السعة</h3><p>يونيو ويوليو وأغسطس فوق المتوسط بوضوح، وفيها <Hl>يتحدد الضغط على السعة والكوادر</Hl>. الشتاء هو الفرصة: صيانة، وحملات للأسواق التي تفضله.</p></>,
          ]}
        />
      </Chapter>

      <Chapter n="02" kicker="من أين يأتون" title="النمو يأتي من خارج المنطقة">
        <Scrolly
          render={i => i === 0 ? <Fig ev="E08"><MarketsYearly /></Fig> : <Fig ev="E09"><MarketsMultiples /></Fig>}
          steps={[
            <><h3>السوق المحلي يتراجع</h3><p>زوار «تلال» انخفضوا <span className="num">6.2%</span>، والخليج نما <span className="num">39%</span>، وآسيا <span className="num">42%</span>، وأوروبا <Hl>56%</Hl>.</p></>,
            <><h3>والأسواق تتكامل</h3><p>الخليج يبلغ ذروته في يوليو، وأوروبا في <Hl>ديسمبر</Hl>. موسمان متعاكسان، فالسوق الأوروبي يملأ الشتاء الذي يتركه الخليج.</p></>,
          ]}
        />
      </Chapter>

      <Chapter n="03" kicker="أين تتعثر التجربة" title="العدد يقيس العبء، والمعدل يقيس التجربة">
        <Scrolly
          render={i => <Fig ev="E05"><RankShift highlight={i === 0 ? ['تلفريك أبها'] : ['مزارع المدرجات', 'مسار الوادي', 'تلفريك أبها']} /></Fig>}
          steps={[
            <><h3>{cable.site} الأكثر شكاوى</h3><p><span className="num">{cable.complaints}</span> شكوى من <span className="num">{fmt(cable.visitors)}</span> زائر. العدد الكبير يعكس حجم الزيارة، ويحدد عبء المعالجة.</p></>,
            <><h3>المعدل يقلب الترتيب</h3><p>لكل 1,000 زائر تتصدر <Hl>{farm.site}</Hl> بـ <span className="num">{farm.rate}</span> شكوى، ثم مسار الوادي بـ <span className="num">11.4</span>. هنا يبدأ التدقيق الميداني.</p></>,
          ]}
        />
      </Chapter>

      <Chapter n="04" kicker="ما الذي يخفيه المتوسط" title="كل فئة تحسنت، والمتوسط انخفض">
        <Scrolly
          render={i => <Fig ev="E07"><Simpson step={i === 0 ? 1 : 3} />{i === 1 && <div style={{ marginTop: 18 }}><div className="small muted" style={{ marginBottom: 6 }}>حصة المستجيبين</div><MixBars /></div>}</Fig>}
          steps={[
            <><h3>المتوسط يهبط من {l24.overall2024} إلى {l24.overall2025}</h3><p>وكل فئة ارتفع رضاها <span className="num">0.10</span>: عسير، والخليج، وأوروبا، وآسيا.</p></>,
            <><h3>السبب تغيّر مزيج الزوار</h3><p>حصة أوروبا وآسيا ارتفعت من <span className="num">25%</span> إلى <span className="num">70%</span>، وهما الأقل رضا. بمزيج 2024 كان المتوسط سيبلغ <Hl>{l24.overall2025_at_2024_mix}</Hl>.</p></>,
          ]}
        />
      </Chapter>

      <section className="sims">
        <QattRule />
        <div className="wrap section">
          <div className="eyebrow">جرّب القرار</div>
          <h2 className="display" style={{ fontSize: 'clamp(30px, 4vw, 54px)', margin: '14px 0 28px' }}>
            <MaskReveal as="div">حرّك المؤشر، وراقب الفائدة والمخاطرة</MaskReveal>
          </h2>
          <TradeOff />
        </div>
      </section>

      <QattRule />
      <section className="wrap section">
        <div className="eyebrow">المطلوب</div>
        <h2 className="display" style={{ fontSize: 'clamp(30px, 4vw, 54px)', margin: '14px 0 32px' }}>
          <MaskReveal as="div">ثلاثة قرارات</MaskReveal>
        </h2>
        <div className="asks3">
          {decisions.map((d, i) => (
            <motion.div key={d.id} className="ask" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.7, ease: quintOut }}>
              <div className="ask-verb">{d.ask}</div>
              <h3>{d.title}</h3>
              <p className="small muted">{d.why}</p>
              <ul className="ask-recs">
                {(d.recommendations as string[]).map(r => <li key={r}>{RC[r].title}</li>)}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="show-foot">
        <div className="wrap">{meta.author} · {meta.course} · {meta.academy} · {meta.data_note}</div>
      </footer>
    </article>
  )
}
