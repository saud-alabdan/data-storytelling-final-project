"""
وحدات التحليل المنقولة من دفتر Colab: source/colab/Abha_Rural_Tourism.ipynb

كل دالة تعيد إنتاج مختبر واحد بنفس البيانات والحسابات الواردة في الدفتر،
داخل نطاق مستقل. في الدفتر الأصلي تتكرر أسماء متغيرات مثل visitors وrates
وdata بين المختبرات، وهذا سبب خطأ KeyError في خلية اللوحة الأخيرة (الخلية 28).
العزل هنا يمنع هذا التداخل ويُبقي النتائج مطابقة.

كل البيانات هنا محاكاة تعليمية مكتوبة داخل الدفتر أو مولّدة فيه.
"""
from __future__ import annotations

import numpy as np
import pandas as pd

NB = "source/colab/Abha_Rural_Tourism.ipynb"


def r(x, n=2):
    return None if x is None or (isinstance(x, float) and np.isnan(x)) else round(float(x), n)


# ---------------------------------------------------------------------------
# اليوم 1 · المختبر 1 · مقارنة فئات الزوار (الخلايا 0-6)
# ---------------------------------------------------------------------------
def lab_1_1_segments():
    df = pd.DataFrame({
        "origin": ["Asir", "Riyadh", "Makkah", "Eastern Region", "Gulf Countries"],
        "nights": [1, 5, 4, 6, 7],
        "spend_sar": [450, 2800, 2200, 3200, 4500],
        "satisfaction": [4, 4.5, 4.2, 4.7, 4.8],
    })
    names = {"Asir": "عسير", "Riyadh": "الرياض", "Makkah": "مكة المكرمة",
             "Eastern Region": "المنطقة الشرقية", "Gulf Countries": "دول الخليج"}
    metrics = ["nights", "spend_sar", "satisfaction"]
    corr = df[metrics].corr()
    return {
        "rows": [{"key": o, "label": names[o], "nights": int(n), "spend": int(s), "satisfaction": float(sa)}
                 for o, n, s, sa in df[["origin"] + metrics].itertuples(index=False)],
        "averages": {m: r(df[m].mean()) for m in metrics},
        "r_nights_spend": r(corr.loc["nights", "spend_sar"]),
        "r_spend_satisfaction": r(corr.loc["spend_sar", "satisfaction"]),
        "r_nights_satisfaction": r(corr.loc["nights", "satisfaction"]),
        "n": len(df),
    }


# ---------------------------------------------------------------------------
# اليوم 1 · المختبر 2 · فحص سجل الإقامة (الخلية 7)
# ---------------------------------------------------------------------------
def lab_1_2_profiling():
    base = lab_1_1_segments()
    df = pd.DataFrame([{"origin": x["key"], "nights": x["nights"], "spend_sar": float(x["spend"]),
                        "satisfaction": x["satisfaction"]} for x in base["rows"]])
    raw = df.copy()
    raw["stay_id"] = range(1, len(raw) + 1)
    raw.loc[0, "spend_sar"] = None
    raw.loc[3, "nights"] = 999
    raw.loc[2, "origin"] = "GCC"
    raw = pd.concat([raw, raw.iloc[[1]]], ignore_index=True)
    d = raw.drop_duplicates().copy()
    invalid = 999
    before = d["nights"].mean()
    after = d.loc[d["nights"] != invalid, "nights"].mean()
    clean = d.loc[d["nights"] != invalid]
    labels = {"Asir": "عسير", "Riyadh": "الرياض", "GCC": "دول الخليج (GCC)",
              "Eastern Region": "المنطقة الشرقية", "Gulf Countries": "دول الخليج"}
    return {
        "raw_rows": int(len(raw)),
        "unique_ids": int(raw["stay_id"].nunique()),
        "duplicates": int(raw.duplicated().sum()),
        "missing_spend": int(d["spend_sar"].isna().sum()),
        "missing_spend_pct_overnight": r(d.loc[d["nights"] > 0, "spend_sar"].isna().mean() * 100, 0),
        "invalid_value": invalid,
        "invalid_count": int((d["nights"] == invalid).sum()),
        "mean_nights_before": r(before),
        "mean_nights_after": r(after),
        "category_issue": "رمز GCC يظهر فئة مستقلة بجانب «دول الخليج»، فتنقسم الفئة الواحدة إلى فئتين",
        "raw": [{"id": int(x.stay_id), "origin": labels.get(x.origin, x.origin), "nights": int(x.nights),
                 "spend": None if pd.isna(x.spend_sar) else int(x.spend_sar), "satisfaction": float(x.satisfaction)}
                for x in raw.itertuples()],
        "clean_rows": int(len(clean)),
    }


# ---------------------------------------------------------------------------
# اليوم 1 · المختبر 3 · التوزيعات (الخلايا 8-10)
# ---------------------------------------------------------------------------
def lab_1_3_distributions():
    nights = [1] * 2 + [2] * 8 + [3] * 5 + [4] * 3 + [5] * 2
    hist = pd.Series(nights).value_counts().sort_index()
    data = pd.DataFrame({"Abha": [1, 1, 2, 2, 3], "Gulf": [2, 2, 3, 3, 4], "Europe": [3, 4, 5, 5, 6]})
    names = {"Abha": "أبها", "Gulf": "الخليج", "Europe": "أوروبا"}
    shares = data.apply(pd.Series.value_counts).fillna(0) / len(data) * 100
    spend = pd.Series([500, 1000, 1000, 1500, 6000])

    def box(s):
        q1, q3 = s.quantile(.25), s.quantile(.75)
        return {"min": r(s.min()), "q1": r(q1), "median": r(s.median()), "q3": r(q3), "max": r(s.max()),
                "values": [int(v) for v in s]}

    return {
        "stay_hist": [{"nights": int(k), "count": int(v)} for k, v in hist.items()],
        "stay_n": len(nights),
        "stay_mode": int(hist.idxmax()),
        "stay_mode_count": int(hist.max()),
        "segments": [{"key": k, "label": names[k], **box(data[k])} for k in data.columns],
        "segment_shares": [{"nights": int(n), **{k: r(shares.loc[n, k], 1) for k in data.columns}}
                           for n in shares.index],
        "spend": [{"visitor": f"V{i + 1}", "spend": int(v)} for i, v in enumerate(spend)],
        "spend_mean": r(spend.mean()),
        "spend_median": r(spend.median()),
        "spend_std": r(spend.std()),
    }


# ---------------------------------------------------------------------------
# اليوم 2 · التطبيق 2.1 · إشغال النزل مقابل تذاكر الأنشطة (الخلية 11)
# نفس البذرة 42 ونفس تسلسل التوليد، لذلك الناتج مطابق للدفتر.
# ---------------------------------------------------------------------------
def lab_2_1_occupancy():
    rng = np.random.default_rng(42)
    dates = pd.date_range("2023-01-02", periods=1096)
    season = np.cos(2 * np.pi * (dates.dayofyear.to_numpy() - 200) / 365.25)
    weekend = np.isin(dates.dayofweek, [4, 5])
    demand = 0.55 * season + 0.35 * weekend + rng.normal(0, 0.25, len(dates))
    tickets = pd.DataFrame({"date": dates, "tickets": np.clip(
        np.rint(470 + 400 * demand + rng.normal(0, 45, len(dates))), 100, 900).astype(int)})
    lodge_count = 40
    capacity = rng.integers(8, 51, lodge_count)
    stays = pd.DataFrame({
        "date": np.repeat(dates, lodge_count),
        "lodge_id": np.tile(np.arange(1, lodge_count + 1), len(dates)),
        "capacity": np.tile(capacity, len(dates)),
    })
    rate = np.clip(0.52 + 0.43 * np.repeat(demand, lodge_count) + rng.normal(0, 0.15, len(stays)), 0, 1)
    stays["occupied"] = np.rint(stays["capacity"] * rate).astype(int)
    obs = stays.merge(tickets, on="date", how="left", validate="many_to_one")
    obs["occupancy"] = 100 * obs["occupied"] / obs["capacity"]

    x_bins = np.arange(100, 901, 100)
    y_bins = np.arange(0, 101, 10)
    h, _, _ = np.histogram2d(obs["tickets"], obs["occupancy"], bins=(x_bins, y_bins))
    band = pd.cut(obs["tickets"], x_bins, include_lowest=True)
    medians = obs.groupby(band, observed=False)["occupancy"].median()
    counts = obs.groupby(band, observed=False)["occupancy"].size()

    daily = obs.groupby("date").agg(tickets=("tickets", "first"), occupancy=("occupancy", "mean"))
    weekly = daily.resample("W-SUN").agg(tickets=("tickets", "sum"), occupancy=("occupancy", "mean"),
                                         days=("tickets", "size")).query("days == 7")
    monthly = daily.resample("MS").agg(tickets=("tickets", "mean"), occupancy=("occupancy", "mean"))
    # عينة ثابتة من السجلات للرسم المبعثر (يُرسم كل السجلات تجميعًا في الخريطة الحرارية)
    sample = obs.sample(1600, random_state=7)
    return {
        "records": int(len(obs)), "lodges": lodge_count, "days": int(len(dates)),
        "period": [str(dates[0].date()), str(dates[-1].date())],
        "r_lodge_day": r(obs["tickets"].corr(obs["occupancy"])),
        "r_weekly": r(weekly["tickets"].corr(weekly["occupancy"])),
        "weeks": int(len(weekly)),
        "heat": {"x_bins": x_bins.tolist(), "y_bins": y_bins.tolist(), "counts": h.astype(int).tolist()},
        "band_medians": [{"band": f"{a}–{b}", "median": r(m, 1), "n": int(c)}
                         for a, b, m, c in zip(x_bins[:-1], x_bins[1:], medians.to_numpy(), counts.to_numpy())],
        "weekly": [{"week": str(i.date()), "tickets": int(t), "occupancy": r(o, 1)}
                   for i, t, o in weekly[["tickets", "occupancy"]].itertuples()],
        "monthly": [{"month": i.strftime("%Y-%m"), "tickets": r(t, 0), "occupancy": r(o, 1)}
                    for i, t, o in monthly.itertuples()],
        "sample": [[int(t), r(o, 1)] for t, o in sample[["tickets", "occupancy"]].itertuples(index=False)],
        "mean_occupancy": r(obs["occupancy"].mean(), 1),
    }


# ---------------------------------------------------------------------------
# اليوم 2 · التطبيق 2.2 · معدلات الشكاوى وقاعدة النشر (الخلية 12)
# ---------------------------------------------------------------------------
def lab_2_2_complaints():
    sites = pd.DataFrame({
        "site": ["تلفريك أبها", "مطل السحاب", "القرية الحجرية", "مسار الوادي",
                 "قلعة التلال", "ممشى السوق", "مزارع المدرجات", "متحف العسل", "منتزه العرعر"],
        "complaints": [599, 350, 320, 243, 230, 220, 167, 139, 150],
        "visitors": [100822, 52239, 50794, 21408, 41818, 43137, 12101, 27800, 35714],
    })
    sites["rate"] = sites["complaints"] / sites["visitors"] * 1000
    farm = pd.DataFrame({
        "origin": ["عسير", "دول الخليج", "أوروبا", "آسيا", "أخرى"],
        "complaints": [65, 70, 4, 6, 22],
        "visitors": [4800, 4900, 321, 441, 1639],
    })
    farm["rate"] = farm["complaints"] / farm["visitors"] * 1000
    allowed = farm["complaints"].ge(10) & farm["visitors"].ge(1000)
    total = sites["complaints"].sum()
    by_count = sites.sort_values("complaints", ascending=False)
    by_rate = sites.sort_values("rate", ascending=False)
    return {
        "sites": [{"site": s, "complaints": int(c), "visitors": int(v), "rate": r(rt, 1),
                   "rank_count": int(by_count.index.get_loc(i)) + 1, "rank_rate": int(by_rate.index.get_loc(i)) + 1}
                  for i, (s, c, v, rt) in sites[["site", "complaints", "visitors", "rate"]].iterrows()],
        "total_complaints": int(total),
        "total_visitors": int(sites["visitors"].sum()),
        "overall_rate": r(total / sites["visitors"].sum() * 1000, 1),
        "top_count": by_count.iloc[0]["site"],
        "top_rate": by_rate.iloc[0]["site"],
        "farm_breakdown": [{"origin": o, "complaints": int(c), "visitors": int(v), "rate": r(rt, 1),
                            "published": bool(a)}
                           for (o, c, v, rt), a in zip(farm[["origin", "complaints", "visitors", "rate"]].itertuples(index=False), allowed)],
        "rule": {"min_complaints": 10, "min_visitors": 1000},
        "published": int(allowed.sum()), "suppressed": int((~allowed).sum()),
    }


# ---------------------------------------------------------------------------
# اليوم 2 · التطبيقان 2.3 و2.4 · الموسمية والرضا (الخلية 13)
# ---------------------------------------------------------------------------
MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
          "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]


def lab_2_3_seasonality():
    base_m = [55000, 57000, 65000, 67000, 66000, 84000, 100000, 96000, 67000, 65000, 60000, 61000]
    lifts = {"2024-10": .29, "2025-02": .18, "2025-10": .29}
    dates = pd.date_range("2023-01-01", periods=36, freq="MS")
    a = pd.DataFrame({"date": dates, "year": dates.year, "month": dates.month})
    a["baseline"] = [base_m[d.month - 1] * 1.069 ** (d.year - 2023) for d in dates]
    a["visitors"] = (a["baseline"] * (1 + dates.strftime("%Y-%m").map(lifts).fillna(0))).round().astype(int)
    a["yoy"] = a["visitors"].pct_change(12) * 100
    a["excess"] = (a["visitors"] / a["baseline"] - 1) * 100
    base = a.loc[a["year"].eq(2023), "visitors"].reset_index(drop=True)
    idx = base / base.mean()
    high = a.loc[a["excess"].gt(10)]
    return {
        "series": [{"month": d.strftime("%Y-%m"), "year": int(y), "m": int(m), "visitors": int(v),
                    "baseline": r(b, 0), "excess": r(e, 1), "yoy": r(g, 1)}
                   for d, y, m, b, v, g, e in a[["date", "year", "month", "baseline", "visitors", "yoy", "excess"]].itertuples(index=False)],
        "seasonal_index": [{"month": MONTHS[i], "index": r(v)} for i, v in enumerate(idx)],
        "peak_month": MONTHS[int(idx.idxmax())], "peak_index": r(idx.max()),
        "low_month": MONTHS[int(idx.idxmin())], "low_index": r(idx.min()),
        "event_months": [{"month": d.strftime("%Y-%m"), "visitors": int(v), "baseline": r(b, 0),
                          "excess": r(e, 1), "yoy": r(g, 1)}
                         for d, v, b, e, g in high[["date", "visitors", "baseline", "excess", "yoy"]].itertuples(index=False)],
        "annual": {str(y): int(g["visitors"].sum()) for y, g in a.groupby("year")},
        "growth_assumption_pct": 6.9,
    }


def lab_2_4_satisfaction():
    s = pd.DataFrame({
        "origin": ["عسير", "دول الخليج", "أوروبا", "آسيا"],
        "s2024": [4.5, 4.3, 3.9, 3.7], "s2025": [4.6, 4.4, 4.0, 3.8],
        "n2024": [400, 350, 150, 100], "n2025": [150, 150, 350, 350],
    })
    w = {y: (s[f"s{y}"] * s[f"n{y}"]).sum() / s[f"n{y}"].sum() for y in (2024, 2025)}
    # تفكيك أثر المزيج: لو بقي مزيج 2024 ثابتًا مع درجات 2025
    fixed_mix = (s["s2025"] * s["n2024"]).sum() / s["n2024"].sum()
    return {
        "segments": [{"origin": o, "s2024": a, "s2025": b, "n2024": int(c), "n2025": int(d),
                      "share2024": r(c / s["n2024"].sum() * 100, 0), "share2025": r(d / s["n2025"].sum() * 100, 0)}
                     for o, a, b, c, d in s.itertuples(index=False)],
        "overall2024": r(w[2024]), "overall2025": r(w[2025]),
        "overall2025_at_2024_mix": r(fixed_mix),
        "within_change": "+0.10 في كل فئة",
    }


# ---------------------------------------------------------------------------
# اليوم 3 · التطبيقات 3.1-3.3 · رسوم صادقة (الخلايا 14-27)
# ---------------------------------------------------------------------------
def lab_3_markets():
    months_arr = {
        "منطقة تلال": [19000, 20000, 21000, 22000, 24000, 25000, 27000, 24000, 21000, 20000, 19000, 18000],
        "المناطق الأخرى": [25000, 28000, 30000, 32000, 35000, 44000, 50000, 47000, 35000, 30000, 28000, 26000],
        "دول الخليج": [6000, 7000, 9000, 11000, 15000, 21000, 24600, 20000, 12000, 9000, 7000, 6000],
        "آسيا": [5000, 5200, 5500, 5800, 6000, 6300, 6800, 7000, 6800, 6500, 6700, 6900],
        "أوروبا": [5000, 4200, 3500, 3000, 2800, 2600, 2500, 3000, 3800, 4500, 5500, 6000],
    }
    yearly = {"تلال": [258, 250, 242], "الخليج": [180, 210, 250], "أوروبا": [45, 55, 70], "آسيا": [60, 70, 85]}
    peaks = {}
    for k, v in months_arr.items():
        s = pd.Series(v, index=MONTHS)
        peaks[k] = {"peak": s.idxmax(), "peak_value": int(s.max()), "low": s.idxmin(),
                    "low_value": int(s.min()), "range_ratio": r(s.max() / s.min())}
    return {
        "monthly": [{"market": k, "values": v} for k, v in months_arr.items()],
        "months": MONTHS,
        "peaks": peaks,
        "yearly": [{"market": k, "values": v, "change_pct": r((v[-1] / v[0] - 1) * 100, 1)} for k, v in yearly.items()],
        "years": [2023, 2024, 2025],
    }


def lab_3_honest():
    sites = ["مزارع المدرجات", "مسار الوادي", "مطل السحاب", "القرية الحجرية", "التلفريك",
             "حصن تلال", "ممشى السوق", "متحف العسل", "حديقة العرعر"]
    rates = [13.8, 11.4, 6.7, 6.3, 5.9, 5.5, 5.1, 5.0, 4.2]
    visitors = [12000, 18000, 25000, 35000, 100000, 60000, 80000, 15000, 45000]
    est = [rt * v / 1000 for rt, v in zip(rates, visitors)]
    sat = [4.14, 4.15, 4.07]
    annual = [258000, 250000, 242000]
    cum = list(np.cumsum(annual))
    return {
        "lab31_sites": [{"site": s, "rate": rt, "visitors": v, "estimated_complaints": r(e, 0)}
                        for s, rt, v, e in zip(sites, rates, visitors, est)],
        "baseline": {"years": [2023, 2024, 2025], "satisfaction": sat,
                     "truncated_axis": [4, 4.2], "full_axis": [0, 5],
                     "visual_drop_truncated_pct": r((sat[1] - sat[2]) / (4.2 - 4) * 100, 0),
                     "actual_drop_pct": r((sat[1] - sat[2]) / sat[1] * 100, 1)},
        "cumulative": {"years": [2023, 2024, 2025], "annual": annual, "cumulative": [int(c) for c in cum]},
        "cherry_pick": {"window": ["أبريل", "مايو", "يونيو", "يوليو"],
                        "window_values": [11000, 15000, 21000, 24600],
                        "full_values": [6000, 7000, 9000, 11000, 15000, 21000, 24600, 20000, 12000, 9000, 7000, 6000]},
        "uneven": {"months": ["يناير", "فبراير", "يوليو"], "positions": [1, 2, 7], "values": [6000, 7000, 24600]},
        "dual_axis": {"years": [2023, 2024, 2025], "visitors_k": [258, 250, 242], "satisfaction": sat},
    }
