#!/usr/bin/env python3
"""Site structure and index policy for usfreetools.com (pure data, no side effects).

FOCUS (set 25 Dec 2026): the site is a calculator site. Home-project calculators are
the core; money, health, math and everyday calculators support them. The commodity
utilities (text, developer, SEO tools, unit converters, timers, random pickers,
password and image tools) stay live for visitors but carry noindex,follow and are
left out of the sitemap, because they cannot rank against long-established sites and
their boilerplate copy lowered Google's view of the whole domain.

A hub with "index": False is noindex together with every tool in it.
NOINDEX_TOOLS lists single tools that are noindex inside an indexable hub.
Never re-add mass-generated pages (/percent/, /height/, /convert/ were removed after
Google stopped showing the site). See CLAUDE.md.
"""

HUBS = [
 {"slug": "finance-calculators", "name": "Finance Calculators", "short": "Finance",
  "title": "Free Finance Calculators — Mortgage, Loan, Interest, Salary & Tax",
  "desc": "Free money calculators: mortgage payment, loan, compound interest, down payment, salary, overtime, discount, sales tax and tip. Instant results, no signup.",
  "lead": "Run the numbers before you borrow, save, negotiate or buy. Each calculator shows the formula it uses, so you can check the math yourself.",
  "groups": [
   ("Home & borrowing", ["mortgage-calculator", "down-payment-calculator", "loan-calculator", "compound-interest-calculator"]),
   ("Pay & work", ["hourly-to-salary-calculator", "overtime-pay-calculator", "pay-raise-calculator", "freelance-rate-calculator"]),
   ("Shopping & business", ["discount-calculator", "sales-tax-calculator", "tip-calculator", "profit-margin-calculator", "cpm-calculator"]),
  ],
  "guide": ("How to use these together",
   ["<strong>Buying a home:</strong> start with the down payment you can afford, then put the remaining loan into the mortgage calculator to see the monthly principal and interest. Property tax, insurance and HOA fees come on top.",
    "<strong>Comparing a job offer:</strong> convert the hourly rate to a yearly salary, add expected overtime, and compare the raise as a percentage of your current pay.",
    "<strong>Saving for a goal:</strong> the compound interest calculator shows how monthly contributions grow; small changes in the rate or the number of years make a large difference.",
    "These calculators give estimates for planning. Lenders, employers and tax authorities apply their own rules, so confirm the final figures with them before you commit."])},
 {"slug": "health-calculators", "name": "Health & Fitness Calculators", "short": "Health",
  "title": "Free Health & Fitness Calculators — BMI, Calories, Ideal Weight, Pace",
  "desc": "Free health and fitness calculators: BMI, calorie deficit (TDEE), ideal weight, daily water intake, running pace, heat index and wind chill. General guidance only.",
  "lead": "Quick, private estimates for everyday health and training questions. Every result is general guidance, not medical advice — talk to a doctor about anything specific to you.",
  "groups": [
   ("Body & nutrition", ["bmi-calculator", "ideal-weight-calculator", "calorie-deficit-calculator", "water-intake-calculator"]),
   ("Training & weather", ["pace-calculator", "heat-index-calculator", "wind-chill-calculator"]),
   ("Pets", ["dog-age-calculator"]),
  ],
  "guide": ("What these numbers can and can't tell you",
   ["<strong>BMI</strong> is a quick screening number based on height and weight. It does not separate muscle from fat, so athletes and older adults can be misclassified.",
    "<strong>Calorie targets</strong> use the Mifflin-St Jeor equation, the formula most dietitians start from. Treat the result as a starting point and adjust after a few weeks of real-world results.",
    "<strong>Heat index and wind chill</strong> use the US National Weather Service formulas, so the numbers match the ones in weather forecasts.",
    "Nothing you enter leaves your browser."])},
 {"slug": "math-calculators", "name": "Math Calculators", "short": "Math",
  "title": "Free Math Calculators — Percentage, Fraction, Average, GPA & More",
  "desc": "Free math calculators with worked steps: percentage, percentage change, fractions, average, ratio, square root, scientific, GPA and grade calculators.",
  "lead": "Get the answer and the working. These calculators show the steps, so they double as a quick refresher for homework, exams and everyday math.",
  "groups": [
   ("Percentages & ratios", ["percentage-calculator", "percentage-increase-calculator", "ratio-calculator", "aspect-ratio-calculator"]),
   ("Arithmetic", ["fraction-calculator", "average-calculator", "square-root-calculator", "scientific-calculator", "number-base-converter", "roman-numeral-converter"]),
   ("School & grades", ["gpa-calculator", "grade-calculator", "gpa-to-percentage-converter"]),
  ],
  "guide": ("Answers people look up most",
   ["<strong>A quick way to do percentages in your head:</strong> 10% is the number with the decimal moved one place left, and 5% is half of that. So 15% of 200 is 20 + 10 = 30.",
    "<strong>Percentage change</strong> is (new − old) ÷ old × 100. A rise from 80 to 100 is +25%, but a fall from 100 to 80 is −20%. The base matters.",
    "<strong>GPA</strong> calculators here use the standard US 4.0 scale. Schools that weight honors or AP classes may add extra points, so check your school's own policy."])},
 {"slug": "unit-converters", "index": False, "name": "Unit Converters", "short": "Units",
  "title": "Free Unit Converters — Length, Weight, Temperature, Speed & Volume",
  "desc": "Free unit converters: cm to inches, kg to lbs, Celsius to Fahrenheit, km to miles, liters to gallons, speed, time and data storage. Exact factors, instant results.",
  "lead": "Convert between metric and US customary units using exact conversion factors. Type a value and the result updates as you type.",
  "groups": [
   ("Length & distance", ["length-converter", "cm-to-inches", "inches-to-cm", "km-to-miles", "miles-to-km"]),
   ("Weight & volume", ["weight-converter", "kg-to-lbs", "pounds-to-kg", "liters-to-gallons"]),
   ("Temperature, speed & more", ["temperature-converter", "celsius-to-fahrenheit", "fahrenheit-to-celsius", "speed-converter", "time-converter", "data-storage-converter"]),
  ],
  "guide": ("Exact factors worth remembering",
   ["The factors are exact by definition: 1 inch = 2.54 cm, 1 lb = 0.45359237 kg, 1 US gallon = 3.785411784 L, 1 mile = 1.609344 km.",
    "Temperature is the one conversion that is not a simple multiplication: °F = °C × 9/5 + 32, and °C = (°F − 32) × 5/9.",
    "Measuring for a project? The <a href=\"/home-improvement\">home and garden calculators</a> take feet and inches directly and convert to the units materials are sold in."])},
 {"slug": "text-tools", "index": False, "name": "Text Tools", "short": "Text",
  "title": "Free Text Tools — Word Counter, Case Converter, Remove Duplicates & More",
  "desc": "Free online text tools: word and character counter, case converter, remove duplicate lines and line breaks, find and replace, bold and italic text generators.",
  "lead": "Count, clean up, reformat and style text in your browser. Paste your text in; nothing is uploaded or stored.",
  "groups": [
   ("Count", ["word-counter", "character-counter", "sentence-counter", "paragraph-counter", "line-counter", "twitter-character-counter", "reading-time-calculator", "word-frequency-counter"]),
   ("Change case & style", ["case-converter", "uppercase-converter", "lowercase-converter", "title-case-converter", "bold-text-generator", "italic-text-generator", "strikethrough-text"]),
   ("Clean up & transform", ["remove-duplicate-lines", "remove-line-breaks", "whitespace-remover", "find-and-replace", "duplicate-word-finder", "text-repeater", "text-reverser", "lorem-ipsum-generator", "morse-code-translator", "binary-translator"]),
  ],
  "guide": ("Common limits worth knowing",
   ["X (Twitter) posts: 280 characters. Google titles show about 50–60 characters, and meta descriptions about 150–160.",
    "Most people read about 200–250 words a minute, so a 1,000-word article takes four to five minutes.",
    "Bold, italic and strikethrough generators use Unicode characters, so they work in bios and posts that don't support formatting. Some screen readers read them letter by letter, so use them sparingly."])},
 {"slug": "developer-tools", "index": False, "name": "Developer Tools", "short": "Developer",
  "title": "Free Developer Tools — JSON Formatter, Base64, Regex, JWT, UUID & More",
  "desc": "Free browser-based developer tools: JSON, XML and SQL formatters, CSV/JSON converters, Base64, URL and HTML encoding, regex tester, JWT decoder, UUID and hash generators.",
  "lead": "Format, convert, encode and debug without pasting data into a server. Every tool runs locally in your browser, which matters when the input is an API response or a token.",
  "groups": [
   ("Format & convert data", ["json-formatter", "xml-formatter", "sql-formatter", "csv-to-json", "json-to-csv", "html-to-markdown", "markdown-preview"]),
   ("Encode & decode", ["base64-encode-decode", "url-encode-decode", "html-encode-decode", "jwt-decoder", "epoch-converter"]),
   ("Generate & test", ["regex-tester", "uuid-generator", "hash-generator", "cron-expression-generator", "css-minifier", "js-minifier"]),
   ("Colors", ["color-converter", "hex-to-rgb", "rgb-to-hex", "color-picker", "color-palette-generator", "random-color-generator"]),
  ],
  "guide": ("Why browser-only matters",
   ["JWTs, API keys and customer data shouldn't be pasted into tools that send them to a server. These tools do all the work in your browser tab; you can disconnect from the internet after the page loads and they keep working.",
    "The JWT decoder only decodes the token. It does not verify the signature, so never trust a token's contents without checking the signature on your server."])},
 {"slug": "seo-tools", "index": False, "name": "SEO & Marketing Tools", "short": "SEO",
  "title": "Free SEO Tools — Meta Tags, Open Graph, Robots.txt, UTM Builder & More",
  "desc": "Free SEO and marketing tools: meta tag and Open Graph generators, meta description length checker, robots.txt generator, URL slugs, UTM links, keyword density and QR codes.",
  "lead": "Small tools for the parts of SEO and campaign setup that are easy to get wrong: tags, snippets, crawl rules and tracking links.",
  "groups": [
   ("On-page", ["meta-tag-generator", "meta-description-counter", "open-graph-generator", "keyword-density-checker", "slug-generator"]),
   ("Crawling & tracking", ["robots-txt-generator", "utm-builder", "qr-code-generator"]),
  ],
  "guide": ("Quick checklist for a new page",
   ["Write a unique title (about 50–60 characters) and a meta description (about 150–160) that answers the searcher's question.",
    "Use a short, readable URL slug, add Open Graph tags so shared links show a proper preview, and tag campaign links with UTM parameters so you can see what worked in analytics.",
    "Keyword density is a rough check, not a target. Write for the reader first."])},
 {"slug": "everyday-tools", "name": "Everyday Calculators", "short": "Everyday",
  "title": "Everyday Calculators — Age, Dates, Kitchen Ratios, MPG & Tire Size",
  "desc": "Free everyday calculators: age and date difference, time duration, rice, coffee and pizza dough ratios, gas mileage, tire size and screen PPI. Plus timers and pickers.",
  "lead": "The small sums that come up every week: how many days between two dates, how much water for the rice, what a tank of gas really costs, whether a new tire size fits.",
  "groups": [
   ("Dates & time", ["age-calculator", "date-difference-calculator", "time-duration-calculator", "countdown-timer", "stopwatch"]),
   ("Kitchen", ["rice-to-water-ratio-calculator", "coffee-ratio-calculator", "pizza-dough-hydration-calculator"]),
   ("Cars & screens", ["mpg-calculator", "tire-size-calculator", "ppi-calculator"]),
   ("Random & games", ["random-number-generator", "random-name-picker", "random-picker", "list-randomizer", "coin-flip", "dice-roller"]),
   ("Passwords & security", ["password-generator", "password-strength-checker", "pin-generator", "username-generator"]),
   ("Images", ["image-resizer", "image-compressor", "jpg-to-png", "png-to-jpg", "placeholder-image-generator"]),
  ],
  "guide": ("Good to know",
   ["Random tools use your browser's cryptographic random number generator (crypto.getRandomValues), the same source used for passwords, so results are fair and can't be predicted.",
    "Images are resized and compressed on your device; the files are never uploaded."])},
]

HOME_SLUG, HOME_NAME = "home-improvement", "Home & Garden"

# Single tools that are noindex inside an indexable hub (timers, pickers, password and image utilities).
NOINDEX_TOOLS = {
 "countdown-timer", "stopwatch",
 "random-number-generator", "random-name-picker", "random-picker", "list-randomizer", "coin-flip", "dice-roller",
 "password-generator", "password-strength-checker", "pin-generator", "username-generator",
 "image-resizer", "image-compressor", "jpg-to-png", "png-to-jpg", "placeholder-image-generator",
}

# Blog posts written for the commodity utilities; kept live, not indexed.
NOINDEX_BLOG = {
 "choosing-the-right-chart-for-your-data", "free-online-tools-vs-apps", "how-to-count-characters-for-social-media",
 "how-to-generate-strong-passwords", "how-to-write-meta-descriptions", "json-beginners-guide",
 "json-vs-csv-when-to-use-each", "metric-to-imperial-conversion-guide", "password-security-best-practices",
 "regular-expressions-for-beginners", "understanding-color-codes-hex-rgb-hsl", "what-is-base64-encoding",
 "word-count-for-seo",
}

# Top-level pages in the sitemap: (path, priority, changefreq). Hubs and tools are added from the data above.
STATIC_PAGES = [("", "1.0", "weekly"), ("home-improvement", "0.9", "weekly"), ("tools", "0.6", "weekly"),
                ("blog", "0.7", "weekly"), ("methodology", "0.5", "monthly"), ("about", "0.5", "monthly"),
                ("contact", "0.3", "yearly"), ("privacy", "0.2", "yearly"), ("terms", "0.2", "yearly"),
                ("disclaimer", "0.2", "yearly")]


# Calculators rebuilt with the new system (build.js, src/, assets/). Their pages have a plain
# <h1> with no emoji, so the icon and the card name used by the hubs and home page live here.
REBUILT = {
 "concrete-calculator": ("🧱", "Concrete Calculator"),
}


def tool_meta(slug):
    """(icon, name, short description) of a tool page, for cards and lists."""
    import html, json, re
    s = open(f"tools/{slug}.html", encoding="utf-8").read()
    if slug in REBUILT:
        icon, name = REBUILT[slug]
    else:
        h1 = re.search(r"<h1>([^<]*)</h1>", s).group(1).strip()
        icon, _, name = h1.partition(" ")
        name = html.unescape(name)
    desc = ""
    for b in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try:
            d = json.loads(b)
        except Exception:
            continue
        if isinstance(d, dict) and d.get("@type") in ("WebApplication", "SoftwareApplication"):
            desc = d.get("description", "")
            break
    if len(desc) > 115:
        desc = desc[:115].rsplit(" ", 1)[0].rstrip(",;:—-") + "…"
    return icon, name, desc


def hub_of():
    """tool slug -> hub dict, for tools that belong to a generated hub."""
    return {s: h for h in HUBS for _, g in h["groups"] for s in g}


def tool_is_indexable(slug):
    h = hub_of().get(slug)
    if h is not None and not h.get("index", True):
        return False
    return slug not in NOINDEX_TOOLS
