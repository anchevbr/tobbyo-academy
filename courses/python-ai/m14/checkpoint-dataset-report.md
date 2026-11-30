---
title: "Checkpoint: dataset report"
status: published
packages: [numpy]
description: "Module 14 checkpoint: take two weeks of messy café orders from raw CSV to a clean dataset, answer business questions, and write an honest report with a data-quality section."
objectives:
  - "Run the whole data journey: load, clean, explore, report"
  - "Answer business questions with group-by aggregations and fair comparisons"
  - "Write a report that states what was done to the data and what the numbers rest on"
---
Café Kiln's owner wants to know how the last two weeks went: what sells, when it is busy, how people pay, and whether weekends are different. The till exported every order to `cafe_orders.csv`, with all the usual problems: inconsistent item names, decimal commas, a few dates in another format, missing or negative quantities, missing categories and some duplicated rows.

Your program will produce two things:

- a `summary` dictionary with the key figures, which the checks will read;
- a short Markdown report, `report.md`, for the owner.

## The report

````exercise
title: Two weeks at Café Kiln
checkpoint: true
xp: 60
prompt: |
  **Cleaning** (in this order): drop rows whose `order_id` was already seen; drop rows whose quantity is not a whole number of at least 1; accept dates as `YYYY-MM-DD` or `DD/MM/YYYY` and convert them to ISO (drop any other format); strip and lowercase `item`, `category` and `payment`; convert decimal commas in `unit_price`. Where `category` is empty, fill it with the category most often recorded for the same item.

  **Analysis.** Build `summary` with exactly these keys (revenue is quantity × unit price; round money to 2 decimals):

  - `"raw_rows"`, `"clean_rows"`: row counts before and after cleaning;
  - `"dropped"`: `{"duplicate": n, "bad quantity": n, "bad date": n}`;
  - `"revenue"`: the total;
  - `"by_category"`: category → revenue, keys in alphabetical order;
  - `"top_items"`: the three items with the highest revenue, as `[item, revenue]` pairs, highest first;
  - `"busiest_hour"`: the hour (int) with the most orders (the earliest hour if tied);
  - `"avg_order"`: `{"weekday": x, "weekend": y}`, the average revenue per order;
  - `"card_share"`: the fraction of clean orders paid by card (3 decimals).

  **Report.** Write `report.md` with a title, the period covered, the total revenue (formatted like `€1,234.50`) and number of orders, a sorted text bar chart of revenue by category, the top items, the busiest hour, a weekday/weekend comparison **with the number of orders behind each average**, and a section headed `## Data quality` saying how many rows were dropped and why, and that missing categories were filled from the item. Finally print the report.
files:
  cafe_orders.csv: |
    order_id,date,time,item,category,quantity,unit_price,payment
    5001,09/11/2026,08:26,espresso,coffee,2,2.20,card
    5002,2026-11-09,15:45,tea,tea,1,2.00,cash
    5003,2026-11-09,09:46,croissant,bakery,2,"1,80",card
    5158,2026-11-22,12:51,croissant,bakery,1,1.80,card
    5004,2026-11-09,14:30,cappuccino,coffee,1,3.10,cash
    5005,2026-11-09,10:32,croissant,bakery,1,1.80,card
    5006,2026-11-09,13:48,flat white,coffee,2,3.20,CARD
    5007,2026-11-09,15:43,cappuccino,coffee,1,3.10,card
    5008,2026-11-09,17:25,TEA,tea,1,2.00,card
    5009,2026-11-09,13:59,espresso,coffee,1,2.20,card
    5010,2026-11-09,14:09,flat white,coffee,2,3.20,card
    5011,2026-11-09,09:21,croissant,bakery,2,1.80,cash
    5012,2026-11-10,13:48,espresso,coffee,1,2.20,cash
    5013,2026-11-10,08:41,cappuccino,,1,3.10,cash
    5014,2026-11-10,08:22,lemon cake,bakery,2,4.10,cash
    5015,2026-11-10,16:32,croissant,bakery,1,"1,80",cash
    5016,2026-11-10,16:07,flat white,coffee,2,3.20,cash
    5017,2026-11-10,09:39,croissant,bakery,2,1.80,card
    5018,2026-11-10,09:38,orange juice,drinks,3,3.50,card
    5019,2026-11-10,13:49,tea,tea,3,2.00,card
    5020,2026-11-10,11:27,croissant,bakery,1,1.80,card
    5021,2026-11-11,11:48,croissant,bakery,2,1.80,cash
    5022,2026-11-11,08:02,cinnamon roll,bakery,3,2.60,card
    5023,2026-11-11,09:44,espresso,coffee,1,2.20,card
    5024,2026-11-11,09:16,cappuccino,coffee,3,3.10,CARD
    5025,11/11/2026,09:04,espresso,coffee,2,2.20,CASH
    5026,2026-11-11,09:56,orange juice,drinks,3,3.50,cash
    5027,2026-11-11,11:40,tea,tea,3,2.00,cash
    5028,2026-11-11,15:05, Tea ,tea,1,2.00,card
    5029,2026-11-11,12:37,flat white,coffee,1,3.20,card
    5030,2026-11-11,09:22,flat white,coffee,1,3.20,CARD
    5031,2026-11-11,08:10,espresso,coffee,3,2.20,card
    5032,2026-11-11,08:55,flat white,coffee,2,3.20,cash
    5033,2026-11-12,12:12,tea,tea,3,2.00,card
    5034,2026-11-12,10:27,espresso,coffee,2,2.20,cash
    5035,2026-11-12,08:19,flat white,coffee,1,3.20,cash
    5036,2026-11-12,08:47,lemon cake,bakery,1,4.10,card
    5037,2026-11-12,14:37,ESPRESSO,coffee,2,2.20,card
    5038,2026-11-12,09:04,cinnamon roll,bakery,1,2.60,card
    5039,2026-11-12,13:08,lemon cake,bakery,1,4.10,cash
    5040,2026-11-12,17:37,croissant,bakery,2,1.80,card
    5041,2026-11-12,08:20,flat white,coffee,1,3.20,card
    5042,2026-11-12,13:26,espresso,coffee,2,2.20,cash
    5043,2026-11-13,08:13,croissant,bakery,2,1.80,card
    5092,2026-11-16,13:52, Croissant ,bakery,1,1.80,cash
    5044,2026-11-13,09:56,espresso,coffee,2,2.20,card
    5045,2026-11-13,13:59,cappuccino,coffee,3,3.10,card
    5046,2026-11-13,13:23,croissant,bakery,1,1.80,card
    5047,2026-11-13,17:56,orange juice,drinks,3,3.50,card
    5048,2026-11-13,15:03,croissant,bakery,3,1.80,card
    5049,2026-11-13,09:20,orange juice,drinks,1,3.50,card
    5050,2026-11-13,08:12,flat white,coffee,-2,3.20,card
    5051,2026-11-13,10:32,espresso,coffee,1,2.20,card
    5052,2026-11-13,16:01,tea,tea,1,2.00,card
    5053,2026-11-13,09:37,cinnamon roll,bakery,1,2.60,card
    5054,2026-11-13,08:57,croissant,,1,1.80,card
    5055,2026-11-13,16:43,cappuccino,coffee,,3.10,cash
    5056,2026-11-14,16:34,croissant,bakery,2,1.80,card
    5057,2026-11-14,13:55,cinnamon roll,bakery,2,2.60,card
    5058,2026-11-14,15:31,lemon cake,bakery,2,4.10,cash
    5059,2026-11-14,13:33,espresso,coffee,2,2.20,card
    5060,2026-11-14,16:44,cinnamon roll,bakery,2,2.60,card
    5061,2026-11-14,09:51,flat white,coffee,,3.20,card
    5062,2026-11-14,08:03,orange juice,drinks,2,3.50,cash
    5063,2026-11-14,13:12,FLAT WHITE,coffee,3,"3,20",cash
    5064,2026-11-14,10:40,tea,tea,1,2.00,card
    5065,2026-11-14,16:41,espresso,coffee,2,2.20,cash
    5066,2026-11-14,11:26,espresso,coffee,1,2.20,cash
    5067,2026-11-14,12:54,FLAT WHITE,coffee,1,3.20,card
    5068,2026-11-14,13:53,orange juice,drinks,3,3.50,cash
    5069,15/11/2026,13:07,cinnamon roll,bakery,2,2.60,card
    5070,2026-11-15,15:13,espresso,coffee,1,2.20,card
    5071,2026-11-15,08:40,croissant,bakery,1,1.80,cash
    5072,2026-11-15,11:20,croissant,bakery,1,1.80,cash
    5073,2026-11-15,17:55,orange juice,drinks,3,3.50,cash
    5074,2026-11-15,09:28,espresso,coffee,3,"2,20",card
    5075,2026-11-15,11:25,lemon cake,bakery,1,4.10,card
    5076,2026-11-15,11:14,cappuccino,coffee,1,3.10,card
    5077,2026-11-15,13:32,flat white,coffee,1,3.20,card
    5078,2026-11-15,13:03,tea,tea,2,2.00,cash
    5079,2026-11-15,12:28,croissant,bakery,3,1.80,cash
    5080,2026-11-15,14:12,cappuccino,coffee,1,3.10,card
    5081,2026-11-15,17:18,croissant,bakery,3,1.80,card
    5082,2026-11-15,17:39,espresso,coffee,3,2.20,card
    5083,2026-11-15,08:10,cappuccino,coffee,2,3.10,card
    5084,2026-11-15,12:16,croissant,bakery,2,1.80,card
    5085,2026-11-15,09:03,flat white,coffee,1,3.20,card
    5086,2026-11-16,12:40,flat white,coffee,1,3.20,card
    5087,2026-11-16,14:04,espresso,coffee,2,2.20,card
    5088,2026-11-16,15:09,tea,tea,1,2.00,CARD
    5089,2026-11-16,16:25,croissant,,1,1.80,card
    5090,2026-11-16,14:32,croissant,bakery,1,1.80,cash
    5091,2026-11-16,13:33,tea,tea,1,2.00,card
    5092,2026-11-16,13:52, Croissant ,bakery,1,1.80,cash
    5093,2026-11-16,13:25,espresso,coffee,3,2.20,card
    5094,2026-11-16,13:17,espresso,coffee,1,2.20,card
    5095,2026-11-16,10:56,espresso,coffee,3,2.20,cash
    5096,2026-11-16,11:56,cappuccino,coffee,1,3.10,card
    5097,2026-11-16,08:28,cappuccino,coffee,1,3.10,card
    5098,2026-11-17,12:33,lemon cake,bakery,2,4.10,card
    5099,2026-11-17,13:54,CINNAMON ROLL,bakery,1,2.60,card
    5100,2026-11-17,10:14,croissant,bakery,1,1.80,card
    5101,2026-11-17,08:37,lemon cake,bakery,2,4.10,card
    5102,2026-11-17,11:37, Croissant ,,2,1.80,cash
    5103,2026-11-17,14:07,orange juice,drinks,3,3.50,card
    5104,2026-11-17,11:48,croissant,bakery,1,1.80,card
    5105,2026-11-17,14:00,cinnamon roll,bakery,2,2.60,card
    5106,2026-11-17,13:36,lemon cake,bakery,1,4.10,card
    5107,2026-11-18,08:04,espresso,coffee,2,2.20,card
    5108,2026-11-18,08:24,croissant,bakery,2,1.80,cash
    5109,2026-11-18,15:48,espresso,coffee,,2.20,card
    5110,2026-11-18,10:16, Espresso ,coffee,2,2.20,cash
    5111,2026-11-18,08:36,croissant,bakery,2,1.80,card
    5112,2026-11-18,16:57,espresso,coffee,2,2.20,card
    5113,2026-11-18,08:54,cappuccino,coffee,1,3.10,card
    5114,2026-11-18,13:50,cinnamon roll,bakery,3,2.60,card
    5115,2026-11-18,08:46,espresso,coffee,2,2.20,card
    5116,2026-11-18,17:39,espresso,coffee,2,2.20,cash
    5117,2026-11-18,17:16,croissant,bakery,1,1.80,cash
    5118,2026-11-18,14:31,flat white,coffee,2,3.20,cash
    5119,2026-11-19,10:22,cinnamon roll,bakery,1,2.60,card
    5120,2026-11-19,12:51,flat white,coffee,3,3.20,card
    5121,2026-11-19,17:41,cinnamon roll,bakery,1,2.60,CASH
    5122,2026-11-19,09:55,croissant,bakery,-1,1.80,cash
    5123,2026-11-19,17:57,croissant,bakery,1,1.80,card
    5124,2026-11-19,16:34,cinnamon roll,,3,2.60,card
    5125,2026-11-19,16:56,cappuccino,coffee,2,3.10,cash
    5126,2026-11-19,10:02,espresso,coffee,2,2.20,card
    5127,2026-11-19,10:59,croissant,bakery,1,1.80,cash
    5128,2026-11-20,13:18,croissant,bakery,3,1.80,card
    5129,2026-11-20,12:20,flat white,coffee,,"3,20",card
    5130,2026-11-20,11:30,flat white,coffee,1,3.20,cash
    5131,2026-11-20,10:51,cappuccino,coffee,2,3.10,card
    5132,2026-11-20,08:35,cappuccino,coffee,2,3.10,card
    5133,2026-11-20,13:08,espresso,coffee,1,2.20,card
    5131,2026-11-20,10:51,cappuccino,coffee,2,3.10,card
    5134,2026-11-20,16:03,croissant,bakery,1,1.80,cash
    5135,2026-11-20,08:28, Orange juice ,drinks,1,3.50,card
    5136,2026-11-20,13:47,cappuccino,coffee,3,3.10,card
    5137,2026-11-21,15:04, Espresso ,coffee,2,2.20,cash
    5138,2026-11-21,13:12,lemon cake,bakery,2,4.10,cash
    5139,2026-11-21,12:25,croissant,bakery,3,1.80,card
    5140,2026-11-21,11:46,flat white,coffee,1,3.20,cash
    5141,2026-11-21,09:39,lemon cake,bakery,3,4.10,cash
    5142,2026-11-21,15:17,cappuccino,coffee,3,3.10,card
    5143,2026-11-21,10:22,orange juice,drinks,1,3.50,card
    5144,2026-11-21,10:39,flat white,coffee,3,3.20,card
    5145,2026-11-21,17:06,orange juice,drinks,1,3.50,cash
    5146,2026-11-21,08:27,espresso,coffee,1,2.20,card
    5147,2026-11-21,09:29,cinnamon roll,bakery,2,2.60,cash
    5148,2026-11-21,08:36,lemon cake,bakery,1,4.10,card
    5149,2026-11-21,10:55,cappuccino,coffee,2,3.10,card
    5150,2026-11-21,13:25,ESPRESSO,coffee,2,2.20,card
    5151,2026-11-21,10:34,espresso,coffee,3,2.20,cash
    5152,2026-11-21,14:03,cappuccino,coffee,2,3.10,card
    5153,2026-11-22,15:28,flat white,coffee,1,3.20,card
    5154,2026-11-22,09:00,tea,tea,2,2.00,card
    5155,2026-11-22,13:35,CROISSANT,bakery,3,"1,80",card
    5156,2026-11-22,14:04, Cappuccino ,coffee,3,3.10,card
    5157,2026-11-22,09:16,cinnamon roll,bakery,1,2.60,card
    5158,2026-11-22,12:51,croissant,bakery,1,1.80,card
    5159,2026-11-22,11:58,TEA,tea,1,2.00,card
    5160,2026-11-22,17:47,flat white,coffee,1,3.20,card
    5161,2026-11-22,16:15,espresso,coffee,3,2.20,cash
    5162,2026-11-22,09:01,cinnamon roll,bakery,3,2.60,card
    5163,2026-11-22,12:37,espresso,coffee,2,2.20,cash
    5164,2026-11-22,16:19,tea,tea,2,2.00,cash
    5165,2026-11-22,13:56,CROISSANT,bakery,2,1.80,cash
    5166,2026-11-22,16:58,croissant,bakery,1,1.80,card
starter: |
  import csv
  from collections import Counter
  from datetime import date, datetime

  import numpy as np
solution: |
  import csv
  from collections import Counter
  from datetime import date, datetime

  import numpy as np


  def iso_date(text):
      for fmt in ("%Y-%m-%d", "%d/%m/%Y"):
          try:
              return datetime.strptime(text.strip(), fmt).date().isoformat()
          except ValueError:
              pass
      return None


  def clean(raw):
      seen, rows = set(), []
      dropped = {"duplicate": 0, "bad quantity": 0, "bad date": 0}
      for r in raw:
          if r["order_id"] in seen:
              dropped["duplicate"] += 1
              continue
          seen.add(r["order_id"])
          qty = r["quantity"].strip()
          if not qty.isdigit() or int(qty) < 1:
              dropped["bad quantity"] += 1
              continue
          day = iso_date(r["date"])
          if day is None:
              dropped["bad date"] += 1
              continue
          rows.append({
              "date": day, "hour": int(r["time"][:2]), "item": r["item"].strip().lower(),
              "category": r["category"].strip().lower(), "quantity": int(qty),
              "unit_price": float(r["unit_price"].replace(",", ".")), "payment": r["payment"].strip().lower(),
          })
      known = {}
      for r in rows:
          if r["category"]:
              known.setdefault(r["item"], Counter())[r["category"]] += 1
      for r in rows:
          if not r["category"]:
              r["category"] = known[r["item"]].most_common(1)[0][0]
      return rows, dropped


  with open("cafe_orders.csv", encoding="utf-8", newline="") as f:
      raw = list(csv.DictReader(f))
  rows, dropped = clean(raw)

  item = np.array([r["item"] for r in rows])
  category = np.array([r["category"] for r in rows])
  revenue = np.array([r["quantity"] * r["unit_price"] for r in rows])
  hour = np.array([r["hour"] for r in rows])
  weekend = np.array([date.fromisoformat(r["date"]).weekday() >= 5 for r in rows])
  card = np.array([r["payment"] == "card" for r in rows])

  cats, ci = np.unique(category, return_inverse=True)
  cat_rev = np.bincount(ci, weights=revenue)
  items, ii = np.unique(item, return_inverse=True)
  item_rev = np.bincount(ii, weights=revenue)
  top = np.argsort(-item_rev, kind="stable")[:3]

  summary = {
      "raw_rows": len(raw),
      "clean_rows": len(rows),
      "dropped": dropped,
      "revenue": round(float(revenue.sum()), 2),
      "by_category": {str(c): round(float(v), 2) for c, v in zip(cats, cat_rev)},
      "top_items": [[str(items[i]), round(float(item_rev[i]), 2)] for i in top],
      "busiest_hour": int(np.bincount(hour).argmax()),
      "avg_order": {"weekday": round(float(revenue[~weekend].mean()), 2), "weekend": round(float(revenue[weekend].mean()), 2)},
      "card_share": round(float(card.mean()), 3),
  }

  dates = sorted(r["date"] for r in rows)
  lines = [
      "# Café Kiln sales report",
      "",
      f"Period: {dates[0]} to {dates[-1]}",
      f"Revenue: €{summary['revenue']:,.2f} from {len(rows)} orders",
      "",
      "## Revenue by category",
      "",
  ]
  largest = cat_rev.max()
  for c, v in sorted(summary["by_category"].items(), key=lambda p: -p[1]):
      lines.append(f"    {c:<10}{'█' * round(v / largest * 30)} €{v:,.2f}")
  lines += ["", "## Highlights", ""]
  lines += [f"- Top items: " + ", ".join(f"{n} (€{v:,.2f})" for n, v in summary["top_items"])]
  lines += [f"- Busiest hour: {summary['busiest_hour']:02}:00 to {summary['busiest_hour'] + 1:02}:00"]
  lines += [f"- Average order: €{summary['avg_order']['weekday']:.2f} on weekdays ({int((~weekend).sum())} orders), "
            f"€{summary['avg_order']['weekend']:.2f} at weekends ({int(weekend.sum())} orders)"]
  lines += [f"- Paid by card: {summary['card_share']:.1%}"]
  lines += ["", "## Data quality", "",
            f"{len(raw)} rows were exported; {len(raw) - len(rows)} were removed: "
            f"{dropped['duplicate']} duplicates, {dropped['bad quantity']} with a missing or invalid quantity, "
            f"{dropped['bad date']} with an unreadable date. Item names, payment methods and decimal commas were normalised, "
            "and missing categories were filled from the item."]
  report = "\n".join(lines) + "\n"
  with open("report.md", "w", encoding="utf-8") as f:
      f.write(report)
  print(report)
tests: |
  def _ref():
      import csv as _csv
      from datetime import datetime as _dt, date as _date
      from collections import Counter as _C
      def iso(t):
          for f in ("%Y-%m-%d", "%d/%m/%Y"):
              try:
                  return _dt.strptime(t.strip(), f).date().isoformat()
              except ValueError:
                  pass
          return None
      with open("cafe_orders.csv", encoding="utf-8", newline="") as fh:
          raw = list(_csv.DictReader(fh))
      seen, rows, dropped = set(), [], {"duplicate": 0, "bad quantity": 0, "bad date": 0}
      for r in raw:
          if r["order_id"] in seen:
              dropped["duplicate"] += 1; continue
          seen.add(r["order_id"])
          q = r["quantity"].strip()
          if not q.isdigit() or int(q) < 1:
              dropped["bad quantity"] += 1; continue
          d = iso(r["date"])
          if d is None:
              dropped["bad date"] += 1; continue
          rows.append({"date": d, "hour": int(r["time"][:2]), "item": r["item"].strip().lower(), "category": r["category"].strip().lower(),
                       "quantity": int(q), "price": float(r["unit_price"].replace(",", ".")), "payment": r["payment"].strip().lower()})
      cats = {}
      for r in rows:
          if r["category"]:
              cats.setdefault(r["item"], _C())[r["category"]] += 1
      for r in rows:
          if not r["category"]:
              r["category"] = cats[r["item"]].most_common(1)[0][0]
      rev = [r["quantity"] * r["price"] for r in rows]
      by_cat, by_item, hours = {}, {}, _C()
      for r, v in zip(rows, rev):
          by_cat[r["category"]] = by_cat.get(r["category"], 0) + v
          by_item[r["item"]] = by_item.get(r["item"], 0) + v
          hours[r["hour"]] += 1
      we = [v for r, v in zip(rows, rev) if _date.fromisoformat(r["date"]).weekday() >= 5]
      wd = [v for r, v in zip(rows, rev) if _date.fromisoformat(r["date"]).weekday() < 5]
      top = sorted(by_item.items(), key=lambda p: -p[1])[:3]
      return {"raw_rows": len(raw), "clean_rows": len(rows), "dropped": dropped, "revenue": round(sum(rev), 2),
              "by_category": {k: round(v, 2) for k, v in sorted(by_cat.items())},
              "top_items": [[k, round(v, 2)] for k, v in top], "busiest_hour": max(sorted(hours), key=lambda h: hours[h]),
              "avg_order": {"weekday": round(sum(wd) / len(wd), 2), "weekend": round(sum(we) / len(we), 2)},
              "card_share": round(sum(r["payment"] == "card" for r in rows) / len(rows), 3)}
  want = _ref()
  check(isinstance(summary, dict) and set(summary) == set(want), "summary should have exactly the keys: " + ", ".join(want))
  for key in ["raw_rows", "clean_rows", "dropped", "revenue", "by_category", "top_items", "busiest_hour", "avg_order", "card_share"]:
      got = summary[key]
      if key == "by_category":
          got_ok = list(got) == list(want[key]) and all(abs(got[k] - want[key][k]) < 0.006 for k in want[key])
      elif key == "top_items":
          got_ok = [p[0] for p in got] == [p[0] for p in want[key]] and all(abs(a[1] - b[1]) < 0.006 for a, b in zip(got, want[key]))
      elif key == "revenue":
          got_ok = abs(got - want[key]) < 0.006
      else:
          got_ok = got == want[key]
      check(got_ok, "summary[{!r}] should be {!r}, got {!r}".format(key, want[key], got))
  try:
      report_text = open("report.md", encoding="utf-8").read()
  except FileNotFoundError:
      report_text = ""
  check(report_text.strip() != "", "Write the report to report.md.")
  check("## Data quality" in report_text, "The report needs a section headed ## Data quality.")
  check("{:,.2f}".format(want["revenue"]) in report_text, "The report should state the total revenue, formatted like €1,234.50.")
  check(str(want["dropped"]["duplicate"]) in report_text.split("## Data quality")[1], "The data quality section should say how many duplicates were removed.")
  check("orders)" in report_text or "orders" in report_text.split("weekend")[-1], "Give the number of orders behind the weekday and weekend averages.")
hints:
  - "Reuse the cleaning function from the cleaning lesson, then fill empty categories with a per-item Counter."
  - "Build NumPy columns (item, category, revenue, hour, weekend, card) from the clean rows."
  - "Group with `np.unique(..., return_inverse=True)` and `np.bincount(..., weights=revenue)`."
  - "Top items: `np.argsort(-item_rev, kind=\"stable\")[:3]`."
  - "Build the report as a list of lines and join them with \"\\n\"."
````

```quiz
- q: "Why does the report include a data quality section?"
  options:
    - "To make it longer"
    - "So readers know what was removed or changed, and can judge how far to trust the numbers"
    - "Because Markdown requires it"
  answer: 1
  explain: "Honest reports state their data's limits and the cleaning applied."
- q: "Why give the number of orders next to each average?"
  options:
    - "Averages based on few observations are less reliable; readers need to know"
    - "It is required for the bar chart"
    - "To show the total revenue"
  answer: 0
  explain: "The base of a statistic tells readers how much weight it can bear."
```

## Module complete

You have taken a real-looking dataset from raw export to an honest report. Next comes the part of the course that many people start Python for: **machine learning**. You will see that it rests on exactly what you have just done, numbers in arrays, cleaned carefully and evaluated honestly.
