/* ============================================================================
   build_site.js — mathclass678.com static-site generator
   Reads:  Master_Catalog_Skills.csv (catalog ground truth)
           ICan_Statements_Master.csv (product-card copy)
   Emits:  dist/  (flat static site, drag-deployable to Netlify)
   Run:    node build_site.js
   Authored by Claude. Regenerate whole site each session — never hand-edit dist/.
   ============================================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const SITE_URL = 'https://www.mathclass678.com';
const TPT_STORE = 'https://www.teacherspayteachers.com/store/math-class-678';
const CONTACT = { tpt: 'tpt@mathclass678.com', support: 'support@mathclass678.com' };
const SOCIAL = { pinterest: 'https://www.pinterest.com/mathclass678', instagram: 'https://www.instagram.com/mathclass.678', tiktok: 'https://www.tiktok.com/@mathclass678' };
// The free Order of Operations sheet (#1, 6th) on TPT. No email collection anywhere on the site
// (Oct 12 2026, owner decision): every freebie links to its own free TPT listing.
/* The live TPT store (Nov 7 2026): data/live_tpt.json, written by tools/live_refresh.js from a crawl of every live
   listing (id -> title, url, price, list, pages, kind, free). A listing that is not in it is not live. write() puts
   every TPT product link on the listing's current URL, and the TPT-URL GATE at the end checks it. */
const LIVE_TPT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'live_tpt.json'), 'utf8')).items;
const TPT_PRODUCT_RE = /https:\/\/www\.teacherspayteachers\.com\/Product\/[^"'\s<>)]*?-(\d{6,9})(?=["'\s<>)?#&]|$)/g;
const liveTpt = id => { const l = LIVE_TPT[String(id)]; if (!l) throw new Error(`TPT ${id} is not live (data/live_tpt.json)`); return l; };
const canonTpt = html => html.replace(TPT_PRODUCT_RE, (u, id) => (LIVE_TPT[id] ? LIVE_TPT[id].url : u));
const FREE_OOO_URL = liveTpt('16334854').url;

/* ----------------------------------------------------------------------------
   TPT review data — OPTIONAL, off by default.
   AggregateRating / Review schema emits on the homepage ONLY when this is
   populated with GENUINE figures from the live TPT storefront. Google requires
   reviews to be real and verifiable; do not invent ratings or counts.

   To activate: fill in the real store-wide numbers from the TPT dashboard.
     ratingValue  = average store rating (e.g. 4.9) — TPT shows this on the store page
     reviewCount  = total number of ratings across the store
   Optionally add up to a few real, attributed quotes to REVIEWS (author = the
   reviewer's TPT display name exactly as shown, datePublished = YYYY-MM-DD).
   Leave TPT_RATING = null to ship no rating schema at all.
---------------------------------------------------------------------------- */
const TPT_RATING = null; // Set to e.g. { ratingValue: 4.9, reviewCount: 1200 } using GENUINE store-wide TPT figures to activate AggregateRating + Review schema and the visible star line.
/* Featured review: a REAL TPT review of the 7th Grade Indiana ILEARN Math COMPLETE System, quoted word
   for word (Oct 18 2026, 5 stars). Shown as a highlighted band under the homepage hero; no Review markup.
   [[...]] = bolded by us (the band says so). Never edit the quote. */
const FEATURED_REVIEW = {
  author: 'ashley D.', where: '7th grade math teacher, Indiana', date: 'Oct 18, 2026',
  title: 'Amazing and Worth every Cent!',
  url: liveTpt('17457551').url,
  body: 'This resource is spot on!  We just took Opportunity 1 and i had [[70 percent of my kids pass]] the 7th Grade Math Checkpoint 1.  I then used [[the reteaching pages]] and focused on targeting instruction to those questions that were most missed on the first opportunity for 2 weeks.  We then took Opportunity 2 and [[I had 82 percent total passing!]]  [[That is the most I have had passing since the Checkpoints were created!]]  If you teach 7th grade Math in Indiana, it is definitely worth the money!',
};
function featuredReviewBand() {
  const R = FEATURED_REVIEW;
  const quote = escHtml(R.body).replace(/\[\[(.*?)\]\]/g, '<strong>$1</strong>');
  const grades = [3, 4, 5, 6, 7, 8].map(g => `<a class="rb-chip${g === 7 ? ' is-on' : ''}" href="https://statetestmath.com/indiana/grade-${g}/">Grade ${g}</a>`).join('');
  return `
  <!-- FEATURED REVIEW -->
  <section class="review-band" aria-labelledby="review-band-h">
    <div class="wrap review-band__inner">
      <p class="rb-stars" role="img" aria-label="5 out of 5 stars">★★★★★</p>
      <p class="rb-eyebrow">Indiana ILEARN Math · a teacher's TPT review · ${R.date}</p>
      <h2 id="review-band-h"><span class="rb-num">70%</span> <span class="rb-arrow" aria-label="to">→</span> <span class="rb-num rb-up">82%</span> passing on Indiana's 7th grade Checkpoint 1</h2>
      <p class="rb-sub">After two weeks with the reteach pages, between Opportunity 1 and Opportunity 2.</p>
      <figure class="rb-quote">
        <blockquote><p class="rb-title">“${escHtml(R.title)}”</p><p>${quote}</p></blockquote>
        <figcaption>${escHtml(R.author)} · ${escHtml(R.where)} · ★★★★★ on Teachers Pay Teachers</figcaption>
      </figure>
      <div class="rb-actions">
        <a class="btn btn--primary" href="${R.url}" target="_blank" rel="noopener">Read the full review on TPT ${ICON.arrow}</a>
        <div class="rb-grades"><span>Indiana ILEARN practice for your grade</span><div class="rb-chips">${grades}</div></div>
      </div>
      <p class="rb-note">One teacher's results, in her own words (bold is ours). Every class is different.</p>
    </div>
  </section>
`;
}

const REVIEWS = [        // REAL Teachers Pay Teachers reviews (copies in tpt_reviews_real.json), quoted word for word from TPT (Oct 13 2026). Never invent one.
  { author: "Math 2 the 7th Power", rating: 5, title: "Easier for students", body: "This made new ideas and questions so much easier, thank you!", product: "Ratios & Proportional Relationships Bundle (7th grade skill sheets)", datePublished: "2026-09-19", tone: "6" },
  { author: "Tanya K.", rating: 5, title: "Saved me so much time", body: "These warm ups saved me so much time completing them myself. I get bored with the same stuff each year!", product: "7th Grade Math Warm-Ups Full Year Bundle", datePublished: "2026-09-19", tone: "7" },
  { author: "Nancy Beach", rating: 5, title: "Ready at a moment's notice", body: "Wonderful bundle!  I love having a great set of bell ringers ready to go at a moments notice.", product: "Algebra 1 Warm-Ups, Semester 1", datePublished: "2026-09-20", tone: "8" },
  { author: "John S.", rating: 5, title: "Worked perfectly", body: "I had to miss class and looked for a quick, cheap, solution and this worked perfectly.  Going to keep for the future for sure!", product: "Emergency Math Sub Plan (free, 6th–8th)", datePublished: "2026-09-04", tone: "6" }
];

function escHtml(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

/* ---------- tiny CSV parser (honors quoted fields, CRLF) ---------- */
function parseCSV(text) {
  text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else {
      if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
  }
  if (cur.length || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.length > 1 || (r.length === 1 && r[0].trim() !== ''));
}
function csvToObjects(text) {
  const rows = parseCSV(text);
  const hdr = rows[0].map(h => h.trim());
  return rows.slice(1).map(r => { const o = {}; hdr.forEach((h, i) => o[h] = (r[i] || '').trim()); return o; });
}

/* ---------- helpers ---------- */
const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cleanCCSS = c => String(c || '').split('-')[0].trim();
const gradeNum = g => (String(g).match(/(\d)/) || [])[1] || '';
const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const STRAND_NAME = {
  EE: 'Expressions & Equations',
  NS: 'The Number System',
  RP: 'Ratios & Proportional Relationships',
  SP: 'Statistics & Probability',
  G:  'Geometry',
  F:  'Functions'
};
function strandOf(ccss) {
  const parts = cleanCCSS(ccss).split('.');
  return parts[1] || '';
}

/* ---------- load data ---------- */
const catalog = csvToObjects(fs.readFileSync(path.join(ROOT, 'Master_Catalog_Skills.csv'), 'utf8'));
const icanRows = csvToObjects(fs.readFileSync(path.join(ROOT, 'ICan_Statements_Master.csv'), 'utf8'));

// I-Can lookup by TPT URL (catalog/gap-fill sources only; skip authored Algebra rows)
const icanByUrl = {};
icanRows.forEach(r => {
  if (r.Source === 'authored') return;
  if (r.PairURL && !icanByUrl[r.PairURL]) icanByUrl[r.PairURL] = r.Statement;
});

// Accurate "Students learn to ___" statements for sheets without an I-Can match.
// Authored to each skill + standard (avoids mis-borrowing a CCSS sibling's statement).
const DESC_OVERRIDE = {
  '27': 'draw quadrilaterals on the coordinate plane and use coordinates to find side lengths',
  '51': 'develop probability models and use them to find the probability of events',
  '53': 'describe opposite quantities and recognize that a number and its opposite sum to zero',
  '58': 'use data from a random sample to draw inferences about a whole population',
  '60': 'compare two populations using measures of center and variability',
  '71': 'apply the properties of integer exponents to simplify expressions',
  '74': 'add, subtract, multiply, and divide numbers written in scientific notation',
  '84': 'approximate irrational numbers and locate them on a number line',
  '90': 'reflect figures across lines on the coordinate plane and describe the result',
  '91': 'rotate figures about a point and describe the effect on the coordinates',
  '94': 'use dilations and rigid motions to show that two figures are similar',
  '102': 'interpret the slope and intercept of a line that models scatter-plot data'
};

/* ----- CCSS full-standard text (clean leaf codes; authored S2) ----- */
const CCSS_TEXT = {
  "6.EE.A.1": "Write and evaluate numerical expressions involving whole-number exponents.",
  "6.EE.A.2a": "Write expressions that record operations with numbers and with letters standing for numbers.",
  "6.EE.A.2b": "Identify parts of an expression using mathematical terms such as sum, term, product, factor, quotient, and coefficient.",
  "6.EE.A.2c": "Evaluate expressions at specific values of their variables, including expressions that arise from real-world problems.",
  "6.EE.A.3": "Apply the properties of operations to generate equivalent expressions.",
  "6.EE.A.3+A.4": "Apply the properties of operations to generate equivalent expressions, and identify when two expressions are equivalent no matter what value is substituted.",
  "6.EE.A.4": "Identify when two expressions are equivalent, meaning they name the same number regardless of which value is substituted into them.",
  "6.EE.B.5+B.6": "Understand that solving an equation or inequality means finding the values that make it true, and use variables to represent numbers in real-world and mathematical problems.",
  "6.EE.B.7": "Solve real-world and mathematical problems by writing and solving equations of the form x + p = q and px = q for non-negative rational numbers.",
  "6.EE.B.8": "Write an inequality of the form x > c or x < c to represent a constraint, and represent its solutions on a number line diagram.",
  "6.EE.C.9": "Use variables to represent two quantities that change in relationship to one another, distinguishing the dependent and independent variables.",
  "6.G.A.1": "Find the area of right triangles, other triangles, special quadrilaterals, and polygons by composing or decomposing them into known shapes.",
  "6.G.A.2": "Find the volume of a right rectangular prism with fractional edge lengths, and apply the volume formulas in real-world problems.",
  "6.G.A.3": "Draw polygons in the coordinate plane given the coordinates of the vertices, and use coordinates to find the length of a side.",
  "6.G.A.4": "Represent three-dimensional figures using nets made of rectangles and triangles, and use the nets to find surface area.",
  "6.NS.A.1": "Interpret and compute quotients of fractions, and solve word problems involving division of fractions by fractions.",
  "6.NS.B.2+B.3": "Fluently divide multi-digit numbers and add, subtract, multiply, and divide multi-digit decimals using the standard algorithm.",
  "6.NS.B.4": "Find the greatest common factor and the least common multiple of two numbers, and use the distributive property to rewrite a sum.",
  "6.NS.C.5+C.6a": "Understand that positive and negative numbers describe quantities with opposite directions or values, and recognize opposite signs as locations on opposite sides of zero.",
  "6.NS.C.6b": "Understand signs of numbers in ordered pairs as indicating locations in the four quadrants of the coordinate plane.",
  "6.NS.C.6c": "Find and position integers and other rational numbers on a horizontal or vertical number line and in the coordinate plane.",
  "6.NS.C.7": "Understand ordering and absolute value of rational numbers, and interpret absolute value as distance from zero.",
  "6.NS.C.8": "Solve real-world and mathematical problems by graphing points in all four quadrants of the coordinate plane.",
  "6.RP.A.1": "Understand the concept of a ratio and use ratio language to describe a relationship between two quantities.",
  "6.RP.A.2": "Understand the concept of a unit rate associated with a ratio, and use rate language in the context of a ratio relationship.",
  "6.RP.A.3": "Use ratio and rate reasoning to solve real-world and mathematical problems, using tables, tape diagrams, double number lines, and percents.",
  "6.SP.A.1": "Recognize a statistical question as one that anticipates variability in the data related to the question.",
  "6.SP.A.2": "Understand that a set of data collected to answer a statistical question has a distribution described by its center, spread, and overall shape.",
  "6.SP.A.3": "Recognize that a measure of center summarizes a data set with a single number, while a measure of variation describes how the values vary.",
  "6.SP.B.4": "Display numerical data in plots on a number line, including dot plots, histograms, and box plots.",
  "6.SP.B.5": "Summarize numerical data sets in relation to their context, reporting the number of observations and describing center and variability.",
  "7.EE.A.1": "Apply properties of operations to add, subtract, factor, and expand linear expressions with rational coefficients.",
  "7.EE.A.2": "Understand that rewriting an expression in different forms can show how the quantities in a problem are related.",
  "7.EE.B.3": "Solve multi-step real-life and mathematical problems with positive and negative rational numbers in any form, and assess the reasonableness of answers.",
  "7.EE.B.4a": "Solve word problems leading to equations of the form px + q = r and p(x + q) = r, and compare an algebraic solution to an arithmetic one.",
  "7.EE.B.4b": "Solve word problems leading to inequalities of the form px + q > r or px + q < r, graph the solution set, and interpret it in context.",
  "7.G.A.1": "Solve problems involving scale drawings of geometric figures, including computing actual lengths and areas and reproducing a drawing at a different scale.",
  "7.G.A.2": "Draw geometric shapes with given conditions, focusing on constructing triangles from three measures of angles or sides.",
  "7.G.A.3": "Describe the two-dimensional figures that result from slicing three-dimensional figures, such as plane sections of right prisms and pyramids.",
  "7.G.B.4": "Know the formulas for the area and circumference of a circle, and use them to solve problems and explain the relationship between them.",
  "7.G.B.5": "Use facts about supplementary, complementary, vertical, and adjacent angles to write and solve simple equations for an unknown angle.",
  "7.G.B.6": "Solve real-world and mathematical problems involving area, volume, and surface area of two- and three-dimensional objects.",
  "7.NS.A.1a": "Describe situations in which opposite quantities combine to make zero.",
  "7.NS.A.1b": "Understand addition of rational numbers; a number and its opposite sum to zero, and sums can be shown on a number line.",
  "7.NS.A.1c": "Understand subtraction of rational numbers as adding the additive inverse, and show that distance on a number line is the absolute value of the difference.",
  "7.NS.A.1d": "Apply properties of operations as strategies to add and subtract rational numbers.",
  "7.NS.A.2a": "Understand multiplication of rational numbers by extending the properties of operations, including the rules for multiplying signed numbers.",
  "7.NS.A.2b": "Understand that integers can be divided, that the quotient of integers is a rational number, and how the sign of a quotient is determined.",
  "7.NS.A.2c": "Apply properties of operations as strategies to multiply and divide rational numbers.",
  "7.NS.A.2d": "Convert a rational number to a decimal using long division, and know that the decimal form terminates or eventually repeats.",
  "7.NS.A.3": "Solve real-world and mathematical problems involving the four operations with rational numbers.",
  "7.RP.A.1": "Compute unit rates associated with ratios of fractions, including ratios of lengths, areas, and other quantities measured in like or different units.",
  "7.RP.A.2": "Recognize and represent proportional relationships between quantities, identifying the constant of proportionality and writing equations of the form y = kx.",
  "7.RP.A.3": "Use proportional relationships to solve multistep ratio and percent problems, including simple interest, tax, markups, markdowns, and percent change.",
  "7.SP.A.1": "Understand that statistics can be used to gain information about a population by examining a representative sample of it.",
  "7.SP.A.2": "Use data from a random sample to draw inferences about a population, and gauge the variation in estimates from multiple samples.",
  "7.SP.B.3": "Informally assess the degree of visual overlap of two numerical data distributions with similar variabilities.",
  "7.SP.B.4": "Use measures of center and measures of variability to draw informal comparative inferences about two populations.",
  "7.SP.C.5": "Understand that the probability of a chance event is a number between 0 and 1 that expresses how likely the event is to occur.",
  "7.SP.C.6": "Approximate the probability of a chance event by collecting data and observing its long-run relative frequency.",
  "7.SP.C.7": "Develop a probability model and use it to find probabilities of events, comparing probabilities from a model to observed frequencies.",
  "7.SP.C.8": "Find probabilities of compound events using organized lists, tables, tree diagrams, and simulation.",
  "8.EE.A.1": "Know and apply the properties of integer exponents to generate equivalent numerical expressions.",
  "8.EE.A.2": "Use square root and cube root symbols to represent solutions to equations, and evaluate the roots of small perfect squares and cubes.",
  "8.EE.A.3": "Use numbers expressed in scientific notation to estimate very large or very small quantities and to compare their sizes.",
  "8.EE.A.4": "Perform operations with numbers expressed in scientific notation, and choose units of appropriate size for measurements.",
  "8.EE.B.5": "Graph proportional relationships, interpret the unit rate as the slope, and compare two proportional relationships represented in different ways.",
  "8.EE.B.6": "Use similar triangles to explain why the slope is the same between any two distinct points on a line, and derive the equation y = mx + b.",
  "8.EE.C.7a": "Give examples of linear equations in one variable with one solution, infinitely many solutions, or no solutions.",
  "8.EE.C.7b": "Solve linear equations with rational number coefficients, including equations that require expanding expressions and collecting like terms.",
  "8.EE.C.8a": "Understand that solutions to a system of two linear equations correspond to the points where their graphs intersect.",
  "8.EE.C.8+C.8b": "Solve systems of two linear equations algebraically, and estimate solutions by graphing the equations.",
  "8.EE.C.8c": "Solve real-world and mathematical problems leading to two linear equations in two variables.",
  "8.F.A.1": "Understand that a function is a rule that assigns to each input exactly one output, and that the graph is the set of ordered pairs.",
  "8.F.A.2": "Compare properties of two functions each represented in a different way, such as a table, graph, equation, or verbal description.",
  "8.F.A.3": "Interpret the equation y = mx + b as defining a linear function whose graph is a straight line, and recognize functions that are not linear.",
  "8.F.B.4": "Construct a function to model a linear relationship between two quantities, determining the rate of change and initial value.",
  "8.F.B.5": "Describe qualitatively the functional relationship between two quantities from a graph, and sketch a graph from a verbal description.",
  "8.G.A.1": "Verify experimentally the properties of rotations, reflections, and translations of lines, line segments, and angles.",
  "8.G.A.2": "Understand that a two-dimensional figure is congruent to another if one can be obtained from the other by a sequence of rigid motions.",
  "8.G.A.3": "Describe the effect of dilations, translations, rotations, and reflections on two-dimensional figures using coordinates.",
  "8.G.A.4": "Understand that a figure is similar to another if one can be obtained from the other by a sequence of rigid motions and dilations.",
  "8.G.A.5": "Use informal arguments to establish facts about angle sums, exterior angles, and angles formed when parallel lines are cut by a transversal.",
  "8.G.B.6": "Explain a proof of the Pythagorean Theorem and its converse.",
  "8.G.B.7": "Apply the Pythagorean Theorem to determine unknown side lengths in right triangles in real-world and mathematical problems in two and three dimensions.",
  "8.G.B.8": "Apply the Pythagorean Theorem to find the distance between two points in a coordinate system.",
  "8.G.C.9": "Know the formulas for the volumes of cones, cylinders, and spheres, and use them to solve real-world and mathematical problems.",
  "8.NS.A.1": "Know that numbers that are not rational are called irrational, and understand that every number has a decimal expansion.",
  "8.NS.A.2": "Use rational approximations of irrational numbers to compare their sizes and to locate them approximately on a number line.",
  "8.SP.A.1": "Construct and interpret scatter plots for bivariate measurement data, describing patterns such as clustering, outliers, and association.",
  "8.SP.A.2": "Know that straight lines are widely used to model relationships between two quantitative variables, and informally fit a line to data.",
  "8.SP.A.3": "Use the equation of a linear model to solve problems, interpreting the slope and intercept in the context of the data.",
  "8.SP.A.4": "Understand patterns of association between two variables in bivariate categorical data, using two-way tables and relative frequencies."
};

/* ----- Per-sheet about paragraphs (SEO body copy; authored S2, keyed by SheetNumber) ----- */
const SHEET_ABOUT = {
  "1": "This free 6th grade Order of Operations skill sheet walks students through evaluating numerical expressions in the correct sequence, including expressions with whole-number exponents and grouping symbols. Aligned to CCSS 6.EE.A.1, it pairs a Learn page with guided practice, real-world application, and a built-in exit ticket, with an interactive Teacher Deck that teaches it on screen.",
  "2": "Greatest Common Factor for 6th grade gives students a clear method for finding the GCF of two whole numbers and using it to rewrite sums with the distributive property. Built on CCSS 6.NS.B.4, the sheet moves from a guided Learn page through sequenced practice and word problems to a short assessment, all in one place.",
  "3": "Least Common Multiple for 6th grade teaches students to find the LCM of two numbers and apply it to real situations like repeating events and shared schedules. Aligned to CCSS 6.NS.B.4, this 4-in-1 sheet covers the concept with a Learn page, guided practice, applied problems, and an exit ticket with a full answer key.",
  "4": "Understanding Ratios introduces 6th grade students to ratio language and what it means to compare two quantities by ratio. Aligned to CCSS 6.RP.A.1, the sheet builds from a guided Learn page with worked examples through scaffolded practice and real-world application to a quick assessment, with an interactive Teacher Deck that teaches it on screen.",
  "5": "Unit Rate Concept helps 6th graders find and interpret the unit rate associated with a ratio, the foundation for proportional reasoning later. Aligned to CCSS 6.RP.A.2, this skill sheet pairs a guided Learn page with a worked example, six practice problems, applied word problems, and an exit ticket so students leave with the concept secured.",
  "6": "Ratio Reasoning Application puts 6th grade ratio and rate skills to work on real-world and mathematical problems using tables, tape diagrams, and double number lines. Built on CCSS 6.RP.A.3, the sheet carries students from a guided Learn page through application-heavy practice to a built-in assessment, all aligned and classroom-ready.",
  "7": "Statistical Questions teaches 6th graders to recognize a statistical question as one that expects variability in its answers, the entry point to the whole statistics strand. Aligned to CCSS 6.SP.A.1, this 4-in-1 sheet provides a Learn page, guided practice sorting statistical from non-statistical questions, applied problems, and a short exit ticket.",
  "8": "Understanding Distributions has 6th grade students describe a data set by its center, spread, and overall shape. Aligned to CCSS 6.SP.A.2, the sheet combines a guided Learn page with worked examples, sequenced practice reading distributions, real-world application, and an assessment, keeping the full statistics lesson together on one sheet.",
  "9": "The Coordinate Plane for 6th grade teaches students to graph points in all four quadrants and explain how the signs of the coordinates locate each point. Aligned to CCSS 6.NS.C.6b, this skill sheet pairs a Learn page with guided practice plotting and naming points, applied problems, and a built-in exit ticket.",
  "10": "Center vs Variability helps 6th graders explain the difference between a measure of center and a measure of variation and when each describes a data set best. Aligned to CCSS 6.SP.A.3, the sheet runs from a Learn page through guided practice and application to a short assessment with a complete answer key.",
  "11": "Dividing Fractions by Fractions gives 6th grade students a reliable method for dividing fractions and interpreting the quotient in context. Aligned to CCSS 6.NS.A.1, this 4-in-1 sheet builds from a guided Learn page with visual models through six practice problems and real-world word problems to a built-in exit ticket.",
  "12": "Multi-Digit Operations covers fluent division of multi-digit whole numbers and computation with multi-digit decimals for 6th grade. Aligned to CCSS 6.NS.B.2 and 6.NS.B.3, the sheet pairs a guided Learn page with the standard algorithms, sequenced practice, applied decimal problems, and an assessment, with an interactive Teacher Deck that teaches it on screen.",
  "13": "Positive and Negative Numbers in Context teaches 6th graders to use signed numbers to represent real-world quantities such as temperature, elevation, and account balances. Aligned to CCSS 6.NS.C.5 and 6.NS.C.6a, this skill sheet moves from a Learn page through guided practice and application to a short exit ticket.",
  "14": "Rationals on the Number Line and Coordinate Plane has 6th grade students plot rational numbers on a number line and in the coordinate plane. Aligned to CCSS 6.NS.C.6c, the sheet provides a Learn page, guided practice placing and reading values, real-world application, and a built-in assessment with an answer key.",
  "15": "Comparing and Ordering Rationals and Absolute Value teaches 6th graders to compare and order rational numbers and interpret absolute value as distance from zero. Aligned to CCSS 6.NS.C.7, this 4-in-1 sheet carries the skill from a guided Learn page through sequenced practice and application to a quick exit ticket.",
  "16": "Exponents for 6th grade teaches students to write and evaluate numerical expressions involving whole-number exponents. Aligned to CCSS 6.EE.A.1, the sheet pairs a Learn page that distinguishes a base from an exponent with guided practice, six problems, real-world application, and a built-in assessment, with an interactive Teacher Deck that teaches it on screen.",
  "17": "Writing Algebraic Expressions helps 6th graders translate words into algebraic expressions using variables and operations. Aligned to CCSS 6.EE.A.2a, this skill sheet moves from a Learn page of common phrase-to-symbol translations through guided practice and applied problems to a short exit ticket with a complete answer key.",
  "18": "Evaluating Expressions teaches 6th grade students to evaluate algebraic expressions at specific values of their variables, including expressions drawn from real situations. Aligned to CCSS 6.EE.A.2c, the sheet pairs a guided Learn page with worked substitutions, sequenced practice, real-world application, and a built-in assessment.",
  "19": "Combining Like Terms is a 6th grade skill sheet that teaches students to identify like terms and combine them to write equivalent expressions. Aligned to CCSS 6.EE.A.3 and 6.EE.A.4, it is the complete 4-in-1 lesson: a Learn page, guided practice, real-world application, and a built-in exit ticket with answer key.",
  "20": "Distributive Property for 6th grade teaches students to apply the distributive property to write equivalent expressions. Aligned to CCSS 6.EE.A.3, this skill sheet builds from a guided Learn page with worked examples through six sequenced practice problems and real-world application to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "21": "Solving One-Step Equations gives 6th grade students a clear method for solving one-step equations using inverse operations. Aligned to CCSS 6.EE.B.7, the sheet pairs a guided Learn page with a worked example, sequenced practice across addition, subtraction, multiplication, and division equations, applied word problems, and a built-in exit ticket.",
  "22": "Real-World Problems on the Coordinate Plane has 6th graders solve problems by graphing points and finding distances between them. Aligned to CCSS 6.NS.C.8, this 4-in-1 sheet moves from a Learn page through guided practice plotting and measuring to real-world application and a short assessment with a full answer key.",
  "23": "Independent vs Dependent Variables teaches 6th grade students to identify the independent and dependent variables in a relationship and show how they relate using tables, graphs, and equations. Aligned to CCSS 6.EE.C.9, the sheet provides a Learn page, guided practice, applied problems, and a built-in exit ticket.",
  "24": "Identifying Equivalent Expressions teaches 6th graders to recognize when two expressions are equivalent for every value of the variable. Aligned to CCSS 6.EE.A.4, this skill sheet pairs a Learn page with guided practice testing equivalence, sequenced problems, real-world application, and a built-in assessment with an answer key.",
  "25": "Solutions to Equations and Writing Variables helps 6th grade students decide whether a value is a solution to an equation and use variables to represent unknown numbers. Aligned to CCSS 6.EE.B.5 and 6.EE.B.6, the sheet runs from a Learn page through guided practice and application to a short exit ticket.",
  "26": "Inequalities and Their Graphs teaches 6th graders to write an inequality for a real-world condition and graph its solutions on a number line. Aligned to CCSS 6.EE.B.8, this 4-in-1 sheet carries the skill from a guided Learn page through sequenced practice and applied problems to a built-in assessment with a complete answer key.",
  "27": "Quadrilaterals on the Coordinate Plane has 6th grade students draw quadrilaterals from given coordinates and use the coordinates to find side lengths. Aligned to CCSS 6.G.A.3, the sheet pairs a Learn page with guided practice plotting and measuring, real-world application, and a built-in exit ticket.",
  "28": "Polygons on the Coordinate Plane teaches 6th graders to draw polygons from given vertices and use coordinates to find side lengths. Aligned to CCSS 6.G.A.3, this skill sheet builds from a Learn page through guided practice and application to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "29": "Data Displays covers dot plots, histograms, and box plots for 6th grade, teaching students to display numerical data in each form. Aligned to CCSS 6.SP.B.4, the sheet pairs a Learn page comparing the three displays with guided practice, applied problems, and a built-in exit ticket with an answer key.",
  "30": "Numerical Data Summaries teaches 6th grade students to find the mean, median, and mode of a data set and choose the measure that best fits the situation. Aligned to CCSS 6.SP.B.5, this 4-in-1 sheet moves from a guided Learn page through sequenced practice and real-world application to a short assessment.",
  "31": "Area of Polygons has 6th graders find the area of triangles and quadrilaterals by composing and decomposing them into known shapes. Aligned to CCSS 6.G.A.1, the sheet provides a Learn page with the key formulas, guided practice, real-world application, and a built-in exit ticket with a complete answer key.",
  "32": "Volume with Fractional Edge Lengths teaches 6th grade students to find the volume of right rectangular prisms with fractional edge lengths. Aligned to CCSS 6.G.A.2, this skill sheet pairs a guided Learn page with the volume formula and worked examples, sequenced practice, applied problems, and a built-in assessment.",
  "33": "Adding Integers gives 7th grade students a dependable method for adding positive and negative integers using absolute value, sign rules, and a number line. Aligned to CCSS 7.NS.A.1b, this 4-in-1 sheet pairs a guided Learn page with a worked example, six sequenced practice problems, real-world application, and a built-in exit ticket with a full answer key.",
  "34": "Subtracting Integers teaches 7th graders to subtract integers by rewriting each difference as adding the opposite. Aligned to CCSS 7.NS.A.1c, the sheet moves from a Learn page that connects subtraction to distance on a number line through guided practice and applied problems to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "35": "Multiplying Integers helps 7th grade students multiply positive and negative integers using the rules for signs and understand why those rules work. Aligned to CCSS 7.NS.A.2a, this skill sheet builds from a guided Learn page through sequenced practice and real-world application to a built-in exit ticket with an answer key.",
  "36": "Dividing Integers teaches 7th graders to divide integers and recognize when a quotient is positive or negative. Aligned to CCSS 7.NS.A.2b, the sheet pairs a Learn page with the sign rules and worked examples, guided practice, applied problems, and a short assessment, keeping the full integer-division lesson together.",
  "37": "Adding and Subtracting Rationals extends signed-number operations to all rational numbers for 7th grade, including fractions and decimals in real-world contexts. Aligned to CCSS 7.NS.A.1d, this 4-in-1 sheet provides a Learn page, guided practice, six sequenced problems, application, and a built-in exit ticket with a complete answer key.",
  "38": "Multiplying and Dividing Rationals teaches 7th grade students to multiply and divide rational numbers, including fractions and decimals, with correct signs. Aligned to CCSS 7.NS.A.2c, the sheet runs from a Learn page through guided practice and real-world application to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "39": "Unit Rates for 7th grade teaches students to compute unit rates, including ratios of fractions, and use them to compare situations. Aligned to CCSS 7.RP.A.1, this skill sheet pairs a Learn page with worked examples through guided practice, applied problems involving speeds and prices, and a built-in exit ticket with an answer key.",
  "40": "Constant of Proportionality helps 7th graders identify the constant of proportionality in tables, graphs, and equations and write equations in y = kx form. Aligned to CCSS 7.RP.A.2, the sheet builds from a guided Learn page through sequenced practice and real-world application to a built-in assessment, all aligned and ready to teach.",
  "41": "Percent Problems for 7th grade covers percent of a number, percent increase, and percent decrease, the foundation for tax, tip, markup, and discount problems. Aligned to CCSS 7.RP.A.3, this 4-in-1 sheet pairs a Learn page with guided practice, six problems, real-world application, and a built-in exit ticket with a full answer key.",
  "42": "Scale Drawings teaches 7th grade students to solve problems with scale drawings, computing actual lengths and areas from a scaled figure. Aligned to CCSS 7.G.A.1, the sheet provides a Learn page on scale factor, guided practice, applied problems, and a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "43": "Angle Relationships for 7th grade teaches students to use complementary, supplementary, vertical, and adjacent angles to write and solve equations for unknown angles. Aligned to CCSS 7.G.B.5, this skill sheet pairs a Learn page of labeled diagrams with guided practice, applied problems, and a built-in exit ticket with an answer key.",
  "44": "Triangle Inequality helps 7th graders decide whether three given side lengths can form a triangle and find the range of possible third sides. Aligned to CCSS 7.G.A.2, the sheet moves from a Learn page through guided practice testing side-length sets to real-world application and a short assessment.",
  "45": "Two-Step Inequalities teaches 7th grade students to solve two-step inequalities, graph the solution set, and interpret it in context. Aligned to CCSS 7.EE.B.4b, this 4-in-1 sheet pairs a Learn page with the sign-flip rule and worked examples, guided practice, applied problems, and a built-in exit ticket with answer key.",
  "46": "Rewriting Expressions teaches 7th graders to rewrite an expression in a different form to reveal how the quantities in a problem are related. Aligned to CCSS 7.EE.A.2, the sheet provides a Learn page, guided practice, real-world application showing why a rewritten form is useful, and a short assessment with a complete answer key.",
  "47": "Multi-Step Rational Problems has 7th grade students solve multi-step problems with rational numbers in any form and check answers for reasonableness. Aligned to CCSS 7.EE.B.3, this skill sheet runs from a guided Learn page through sequenced practice and applied word problems to a built-in exit ticket, with an interactive Teacher Deck that teaches it on screen.",
  "48": "Combining Like Terms is a free 7th grade skill sheet that teaches students to combine like terms with rational coefficients to simplify expressions. Aligned to CCSS 7.EE.A.1, it is the complete 4-in-1 deliverable at no cost: a Learn page, guided practice, real-world application, and a built-in exit ticket with a full answer key.",
  "49": "Distributive Property for 7th grade teaches students to expand and factor linear expressions using the distributive property. Aligned to CCSS 7.EE.A.1, this skill sheet pairs a Learn page with worked examples in both directions, guided practice, six sequenced problems, application, and a built-in assessment with an answer key.",
  "50": "Experimental and Theoretical Probability teaches 7th graders to compare experimental results with theoretical probability and explain why they differ. Aligned to CCSS 7.SP.C.6, this 4-in-1 sheet pairs a Learn page with guided practice collecting and comparing data, applied problems, and a built-in exit ticket with a complete answer key.",
  "51": "Probability Models teaches 7th grade students to develop probability models and use them to find the probability of events. Aligned to CCSS 7.SP.C.7, the sheet moves from a Learn page through guided practice building uniform and non-uniform models to real-world application and a short assessment.",
  "52": "Compound Events helps 7th graders find probabilities of compound events using organized lists, tables, and tree diagrams. Aligned to CCSS 7.SP.C.8, this skill sheet pairs a Learn page with worked sample spaces, guided practice, applied problems, and a built-in exit ticket with an answer key, with an interactive Teacher Deck that teaches it on screen.",
  "53": "Additive Inverse and Opposites teaches 7th grade students to describe opposite quantities and recognize that a number and its opposite sum to zero. Aligned to CCSS 7.NS.A.1a, the sheet provides a Learn page, guided practice on a number line, real-world application, and a built-in exit ticket with a complete answer key.",
  "54": "Terminating vs Repeating Decimals teaches 7th graders to convert between fractions, decimals, and percents, including recognizing repeating decimals. Aligned to CCSS 7.NS.A.2d, this 4-in-1 sheet pairs a Learn page with the long-division method, guided practice, applied problems, and a built-in assessment with an answer key.",
  "55": "Real-World Rational Number Problems has 7th grade students solve real situations using the four operations with rational numbers. Aligned to CCSS 7.NS.A.3, the sheet runs from a Learn page through guided practice and multi-context word problems to a short exit ticket, with an interactive Teacher Deck that teaches it on screen.",
  "56": "Probability Scale 0 to 1 teaches 7th graders to describe the probability of an event with a number from 0 to 1 and place events on a likelihood scale. Aligned to CCSS 7.SP.C.5, this skill sheet pairs a Learn page with guided practice, applied problems, and a built-in exit ticket with a complete answer key.",
  "57": "Random Sampling teaches 7th grade students to use random samples to draw inferences about a population and understand why a sample must be representative. Aligned to CCSS 7.SP.A.1, the sheet provides a Learn page, guided practice, applied problems, and a built-in assessment, all aligned and classroom-ready.",
  "58": "Inferences from Random Samples has 7th graders use data from a random sample to draw inferences about a whole population and gauge how estimates vary. Aligned to CCSS 7.SP.A.2, this 4-in-1 sheet moves from a Learn page through guided practice and real-world application to a short exit ticket with an answer key.",
  "59": "Comparing Populations Informally teaches 7th grade students to compare two populations using measures of center and variability and the visual overlap of their distributions. Aligned to CCSS 7.SP.B.3, the sheet pairs a Learn page with guided practice, applied problems, and a built-in exit ticket with a complete answer key.",
  "60": "Comparing Populations Numerically teaches 7th graders to compare two populations using measures of center and variability expressed numerically. Aligned to CCSS 7.SP.B.4, this skill sheet runs from a guided Learn page through sequenced practice and real-world application to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "61": "Circumference and Area of Circles teaches 7th grade students to use the formulas for the circumference and area of a circle and understand how they relate. Aligned to CCSS 7.G.B.4, this 4-in-1 sheet pairs a Learn page with labeled diagrams, guided practice, applied problems, and a built-in exit ticket with an answer key.",
  "62": "Cross-Sections of 3D Figures teaches 7th graders to describe the two-dimensional cross sections that result from slicing three-dimensional figures. Aligned to CCSS 7.G.A.3, the sheet provides a Learn page with visual examples, guided practice, applied problems, and a built-in assessment, with an interactive Teacher Deck that teaches it on screen.",
  "63": "Composite Area, Volume, and Surface Area has 7th grade students solve area and volume problems with composite two- and three-dimensional figures. Aligned to CCSS 7.G.B.6, this skill sheet pairs a Learn page with a decomposition strategy, guided practice, applied problems, and a built-in exit ticket with a complete answer key.",
  "64": "Identifying Parts of an Expression teaches 6th graders the vocabulary of algebra: terms, factors, coefficients, sums, and products. Aligned to CCSS 6.EE.A.2b, this 4-in-1 sheet pairs a Learn page of labeled examples with guided practice naming the parts of an expression, applied problems, and a built-in exit ticket with answer key.",
  "65": "Equations with Rational Coefficients teaches 8th grade students to solve linear equations whose coefficients are fractions or decimals. Aligned to CCSS 8.EE.C.7b, this 4-in-1 sheet pairs a Learn page with strategies for clearing fractions, guided practice, six sequenced problems, application, and a built-in exit ticket with a full answer key.",
  "66": "Writing and Solving Equations from Word Problems teaches 8th graders to translate a real situation into a linear equation and solve it. Aligned to CCSS 8.EE.C.7b, the sheet moves from a Learn page through guided practice setting up equations to applied word problems and a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "67": "Two-Step Equations teaches 7th grade students to solve two-step equations and justify each step with the properties of operations. Aligned to CCSS 7.EE.B.4a, the sheet builds from a Learn page with worked examples through guided practice, six sequenced problems, application, and a built-in exit ticket with an answer key.",
  "68": "Rational vs Irrational Numbers teaches 8th grade students to classify numbers as rational or irrational and estimate the value of an irrational number. Aligned to CCSS 8.NS.A.1, this skill sheet pairs a Learn page with examples and decimal expansions, guided practice, applied problems, and a built-in exit ticket with an answer key.",
  "69": "Two-Way Tables teaches 8th graders to construct and interpret two-way tables and use relative frequencies to find patterns in categorical data. Aligned to CCSS 8.SP.A.4, the sheet provides a Learn page, guided practice reading and building tables, real-world application, and a built-in assessment with a complete answer key.",
  "70": "Scientific Notation Conversion teaches 8th grade students to convert between standard form and scientific notation and use it to express very large and very small numbers. Aligned to CCSS 8.EE.A.3, this 4-in-1 sheet pairs a Learn page with worked conversions, guided practice, applied problems, and a built-in exit ticket with an answer key.",
  "71": "Exponent Rules teaches 8th graders to apply the properties of integer exponents to simplify expressions, including the product, quotient, and power rules. Aligned to CCSS 8.EE.A.1, the sheet runs from a Learn page through guided practice and six sequenced problems to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "72": "Negative and Zero Exponents teaches 8th grade students to apply the properties of integer exponents to generate equivalent expressions, including negative and zero exponents. Aligned to CCSS 8.EE.A.1, this skill sheet pairs a Learn page with worked examples, guided practice, applied problems, and a built-in exit ticket with a full answer key.",
  "73": "Functions Definition teaches 8th graders that a function assigns exactly one output to each input, and how to test relationships for this rule. Aligned to CCSS 8.F.A.1, the sheet provides a Learn page with the vertical-line test and mapping diagrams, guided practice, application, and a built-in assessment with an answer key.",
  "74": "Operations with Scientific Notation teaches 8th grade students to add, subtract, multiply, and divide numbers written in scientific notation. Aligned to CCSS 8.EE.A.4, this 4-in-1 sheet pairs a Learn page with worked examples, guided practice, applied problems with appropriate units, and a built-in exit ticket with a complete answer key.",
  "75": "Multi-Step Equations teaches 8th graders to solve linear equations that require distributing and combining like terms, then to check the solution. Aligned to CCSS 8.EE.C.7b, the sheet moves from a Learn page through guided practice and six sequenced problems to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "76": "One, None, or Infinite Solutions teaches 8th grade students to decide whether a linear equation has one solution, no solution, or infinitely many. Aligned to CCSS 8.EE.C.7a, this skill sheet pairs a Learn page with worked examples of each case, guided practice, applied problems, and a built-in exit ticket with an answer key.",
  "77": "Slope-Intercept Form teaches 8th graders to use similar triangles to explain slope and write linear equations in y = mx + b form. Aligned to CCSS 8.EE.B.6, the sheet provides a Learn page connecting slope to rate of change, guided practice, application, and a built-in assessment with a complete answer key.",
  "78": "Graphing Linear Equations teaches 8th grade students to identify whether a function is linear or nonlinear from its equation or graph and graph linear functions. Aligned to CCSS 8.F.A.3, this 4-in-1 sheet pairs a Learn page with guided practice, applied problems, and a built-in exit ticket with a full answer key.",
  "79": "Proportional Relationships teaches 8th graders to graph proportional relationships and interpret the unit rate as the slope of the line. Aligned to CCSS 8.EE.B.5, the sheet runs from a Learn page through guided practice comparing relationships in different forms to applied problems and a short assessment.",
  "80": "Systems by Graphing teaches 8th grade students to solve a system of two linear equations by graphing and interpret the point of intersection. Aligned to CCSS 8.EE.C.8a, this skill sheet pairs a Learn page with worked examples, guided practice, applied problems, and a built-in exit ticket with an answer key, with an interactive Teacher Deck that teaches it on screen.",
  "81": "Square and Cube Roots teaches 8th graders to evaluate square roots and cube roots and use them to solve simple equations of the form x squared equals p and x cubed equals p. Aligned to CCSS 8.EE.A.2, the sheet provides a Learn page, guided practice, application, and a built-in assessment with a complete answer key.",
  "82": "Systems by Substitution teaches 8th grade students to solve a system of linear equations using the substitution method. Aligned to CCSS 8.EE.C.8 and 8.EE.C.8b, this 4-in-1 sheet pairs a Learn page with a step-by-step worked example, guided practice, six problems, application, and a built-in exit ticket with a full answer key.",
  "83": "Systems by Elimination teaches 8th graders to solve a system of linear equations using the elimination method. Aligned to CCSS 8.EE.C.8 and 8.EE.C.8b, the sheet moves from a Learn page through guided practice and sequenced problems to applied word problems and a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "84": "Approximating Irrationals teaches 8th grade students to approximate irrational numbers with rational values and locate them on a number line. Aligned to CCSS 8.NS.A.2, this skill sheet pairs a Learn page with an estimation strategy, guided practice, applied problems, and a built-in exit ticket with an answer key.",
  "85": "Comparing Functions teaches 8th graders to compare two functions represented in different ways, such as a table, graph, equation, or description. Aligned to CCSS 8.F.A.2, the sheet provides a Learn page, guided practice translating between representations, application, and a built-in assessment with a complete answer key.",
  "86": "Constructing Linear Functions teaches 8th grade students to construct a linear function from a relationship and interpret its rate of change and initial value. Aligned to CCSS 8.F.B.4, this 4-in-1 sheet pairs a Learn page with worked examples, guided practice, applied problems, and a built-in exit ticket with a full answer key.",
  "87": "Qualitative Graph Features teaches 8th graders to sketch and describe a graph that models the relationship between two quantities, including increasing, decreasing, and constant intervals. Aligned to CCSS 8.F.B.5, the sheet runs from a Learn page through guided practice and application to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "88": "Converse of the Pythagorean Theorem teaches 8th grade students to use the converse to decide whether a triangle is a right triangle from its side lengths. Aligned to CCSS 8.G.B.6, this skill sheet pairs a Learn page with worked examples, guided practice, applied problems, and a built-in exit ticket with an answer key.",
  "89": "Translations teaches 8th graders to perform translations on the coordinate plane and describe their effect on a figure using coordinates. Aligned to CCSS 8.G.A.1, the sheet provides a Learn page, guided practice sliding figures, application, and a built-in assessment with a complete answer key.",
  "90": "Reflections teaches 8th grade students to reflect figures across lines on the coordinate plane and describe the result using coordinates. Aligned to CCSS 8.G.A.2, this 4-in-1 sheet pairs a Learn page with worked examples across the axes and other lines, guided practice, application, and a built-in exit ticket with an answer key.",
  "91": "Rotations teaches 8th graders to rotate figures about a point and describe the effect on the coordinates. Aligned to CCSS 8.G.A.3, the sheet moves from a Learn page through guided practice with common rotation angles to applied problems and a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "92": "Dilations teaches 8th grade students to perform dilations and describe how they change a figure's size while preserving its shape. Aligned to CCSS 8.G.A.4, this skill sheet pairs a Learn page with scale-factor examples, guided practice, applied problems, and a built-in exit ticket with a complete answer key.",
  "93": "Congruence through Transformations teaches 8th graders to use sequences of rigid motions to decide whether two figures are congruent. Aligned to CCSS 8.G.A.2, the sheet provides a Learn page, guided practice describing transformation sequences, application, and a built-in assessment with an answer key.",
  "94": "Similarity through Transformations teaches 8th grade students to use dilations and rigid motions to show that two figures are similar. Aligned to CCSS 8.G.A.4, this 4-in-1 sheet pairs a Learn page with worked examples, guided practice, applied problems, and a built-in exit ticket with a full answer key.",
  "95": "Angle Relationships with Parallel Lines teaches 8th graders to find angle measures created when parallel lines are cut by a transversal. Aligned to CCSS 8.G.A.5, the sheet runs from a Learn page of labeled angle pairs through guided practice and application to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "96": "The Pythagorean Theorem teaches 8th grade students to use the theorem to find unknown side lengths in right triangles in real-world and mathematical problems. Aligned to CCSS 8.G.B.7, this skill sheet pairs a Learn page with worked examples, guided practice, applied problems, and a built-in exit ticket with a complete answer key.",
  "97": "Distance on the Coordinate Plane teaches 8th graders to use the Pythagorean Theorem to find the distance between two points. Aligned to CCSS 8.G.B.8, the sheet provides a Learn page connecting the distance to a right triangle, guided practice, application, and a built-in assessment with an answer key.",
  "98": "Volume of Cones, Cylinders, and Spheres teaches 8th grade students to use the volume formulas for each solid to solve problems. Aligned to CCSS 8.G.C.9, this 4-in-1 sheet pairs a Learn page with labeled formulas, guided practice, applied problems, and a built-in exit ticket with a full answer key.",
  "99": "Scatter Plots teaches 8th graders to construct and interpret scatter plots and describe patterns of association such as clustering, outliers, and direction. Aligned to CCSS 8.SP.A.1, the sheet runs from a Learn page through guided practice and application to a short assessment, with an interactive Teacher Deck that teaches it on screen.",
  "100": "Lines of Best Fit teaches 8th grade students to fit a line to data and use its slope and intercept to make predictions. Aligned to CCSS 8.SP.A.2, this skill sheet pairs a Learn page with worked examples, guided practice drawing and using a trend line, applied problems, and a built-in exit ticket with an answer key.",
  "101": "Nets and Surface Area teaches 6th grade students to use nets of three-dimensional figures to find surface area. Aligned to CCSS 6.G.A.4, the sheet provides a Learn page with unfolded solids, guided practice, applied problems, and a built-in assessment with a complete answer key, with an interactive Teacher Deck that teaches it on screen.",
  "102": "Scatter Plot Slope and Intercept teaches 8th graders to interpret the slope and intercept of a line that models scatter-plot data in context. Aligned to CCSS 8.SP.A.3, this 4-in-1 sheet pairs a Learn page with worked interpretations, guided practice, applied problems, and a built-in exit ticket with a full answer key.",
  "103": "Systems Word Problems teaches 8th grade students to write and solve a system of two linear equations from a real-world situation. Aligned to CCSS 8.EE.C.8c, the sheet moves from a Learn page through guided practice setting up systems to applied word problems and a short assessment, with an interactive Teacher Deck that teaches it on screen."
};

/* ----- Bundle catalog (authored S3): live TPT URLs + membership + SEO blurbs ----- */
const BUNDLES = [
  { "id":"16734500","grade":"6","tier":"strand","name":"6th Grade Ratios & Proportional Relationships","slug":"6th-grade-ratios-proportional-relationships","url":"https://www.teacherspayteachers.com/Product/Ratios-Proportional-Relationships-Bundle-6th-Grade-Math-Unit-Rate-Ratios-16734500","thumb":"thumb1_hero_6th_RatiosProportional.png","sheets":[4,5,6],
    "blurb":"The full 6th grade Ratios and Proportional Relationships strand in one place, aligned to 6.RP. Students build ratio language, unit rates, and ratio reasoning with tables, tape diagrams, and percents. Each of the three skills is a complete 4-in-1 Skill Sheet with reference, practice, application, and a built-in assessment." },

  { "id":"16734427","grade":"6","tier":"strand","name":"6th Grade The Number System","slug":"6th-grade-number-system","url":"https://www.teacherspayteachers.com/Product/6th-Grade-Number-System-Bundle-GCF-LCM-Dividing-Fractions-Decimals-16734427","thumb":"thumb1_hero_6th_NumberSystem.png","sheets":[2,3,11,12],
    "blurb":"Greatest common factor, least common multiple, dividing fractions, and multi-digit decimal operations, aligned to 6.NS. This 6th grade Number System bundle gives you four 4-in-1 Skill Sheets that each move from a Learn page through guided practice and real-world application to a built-in exit ticket." },

  { "id":"16734459","grade":"6","tier":"strand","name":"6th Grade Rational Numbers","slug":"6th-grade-rational-numbers","url":"https://www.teacherspayteachers.com/Product/6th-Grade-Rational-Numbers-Bundle-Negative-Numbers-Absolute-Value-6NS-16734459","thumb":"thumb1_hero_6th_RationalNumbers.png","sheets":[13,14,15],
    "blurb":"Negative numbers, the number line and coordinate plane, ordering, and absolute value, aligned to 6.NS.C. These three 4-in-1 Skill Sheets introduce signed numbers in real contexts and build to comparing and ordering rationals, each with a guided Learn page, scaffolded practice, application, and an assessment." },

  { "id":"16737021","grade":"6","tier":"topic","name":"6th Grade Coordinate Plane","slug":"6th-grade-coordinate-plane","url":"https://www.teacherspayteachers.com/Product/6th-Grade-Coordinate-Plane-Bundle-Four-Quadrants-Plotting-Points-Polygons-16737021","thumb":"thumb1_hero_6th_CoordinatePlane.png","sheets":[9,22,27,28],
    "blurb":"A focused 6th grade coordinate plane bundle covering all four quadrants, plotting and reading points, real-world problems, and drawing polygons and quadrilaterals from coordinates. Four 4-in-1 Skill Sheets aligned to 6.NS.C and 6.G.A, each with a guided Learn page, practice, application, and a built-in exit ticket." },

  { "id":"16734737","grade":"6","tier":"strand","name":"6th Grade Geometry","slug":"6th-grade-geometry","url":"https://www.teacherspayteachers.com/Product/6th-Grade-Geometry-Bundle-Area-Volume-Nets-Surface-Area-6G-Math-16734737","thumb":"thumb1_hero_6th_Geometry.png","sheets":[31,32,101],
    "blurb":"Area of polygons, volume with fractional edge lengths, and surface area from nets, aligned to 6.G. This 6th grade Geometry bundle delivers three 4-in-1 Skill Sheets that pair clear formula references with guided practice, real-world application, and a built-in exit ticket in each lesson." },

  { "id":"16734699","grade":"6","tier":"strand","name":"6th Grade Statistics & Probability","slug":"6th-grade-statistics-probability","url":"https://www.teacherspayteachers.com/Product/6th-Grade-Statistics-Data-Bundle-Dot-Plots-Histograms-Box-Plots-Mean-Median-16734699","thumb":"thumb1_hero_6th_StatisticsProbability.png","sheets":[7,8,10,29,30],
    "blurb":"The complete 6th grade Statistics and Probability strand, aligned to 6.SP. Students learn statistical questions, distributions, center versus variability, data displays, and numerical summaries across five 4-in-1 Skill Sheets, each with a guided Learn page, practice, real-world application, and a built-in exit ticket." },


  { "id":"16737026","grade":"6","tier":"topic","name":"6th Grade Equations & Inequalities","slug":"6th-grade-equations-inequalities","url":"https://www.teacherspayteachers.com/Product/6th-Grade-Equations-Inequalities-Bundle-One-Step-Equations-Graphs-6EE-16737026","thumb":"thumb1_hero_6th_EquationsInequalities.png","sheets":[21,25,26,23],
    "blurb":"The equations half of 6.EE: solving one-step equations, identifying solutions and writing variable expressions, inequalities and their graphs, and independent versus dependent variables. Four 4-in-1 Skill Sheets aligned to 6.EE.B and 6.EE.C, each with a guided Learn page, scaffolded practice, application, and a built-in assessment." },

  { "id":"16734544","grade":"6","tier":"strand","name":"6th Grade Expressions & Equations","slug":"6th-grade-expressions-equations","url":"https://www.teacherspayteachers.com/Product/6th-Grade-Expressions-Equations-Bundle-Exponents-Equations-Inequalities-6EE-16734544","thumb":"thumb1_hero_6th_ExpressionsEquations.png","sheets":[1,16,17,18,19,20,21,23,24,25,26,64],
    "blurb":"The entire 6.EE strand in one bundle: exponents, writing and evaluating expressions, combining like terms, the distributive property, equivalent expressions, one-step equations, inequalities, and dependent and independent variables. Twelve 4-in-1 Skill Sheets, each carrying a guided Learn page, practice, real-world application, and a built-in exit ticket." },

  { "id":"16464069","grade":"6","tier":"mega","name":"6th Grade Math MEGA Bundle","slug":"6th-grade-math-mega-bundle","url":"https://www.teacherspayteachers.com/Product/6th-Grade-Math-MEGA-Bundle-4-in-1-Skill-Sheets-Full-Year-Common-Core-34-Skills-16464069","thumb":"6th Grade Full Skill Sheets Bundle Hero.png","sheets":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,64,101],
    "blurb":"Every 6th grade 4-in-1 Skill Sheet for the full year, all 34 skills across ratios and proportional relationships, the number system, expressions and equations, geometry, and statistics. A complete Common Core aligned 6th grade math curriculum of guided lessons, practice, application and exit tickets in one bundle." },

  { "id":"16694244","grade":"7","tier":"topic","name":"7th Grade Integer Operations","slug":"7th-grade-integer-operations","url":"https://www.teacherspayteachers.com/Product/Integer-Operations-Bundle-Adding-Subtracting-Multiplying-Dividing-7th-Grade-16694244","thumb":"thumb1_hero_7th_IntegerOps_strand.png","sheets":[33,34,35,36],
    "blurb":"Adding, subtracting, multiplying, and dividing integers, aligned to 7.NS.A. This focused 7th grade integer operations bundle gives you four 4-in-1 Skill Sheets that teach the sign rules with number lines and worked examples, each with a guided Learn page, sequenced practice, application, and a built-in exit ticket." },

  { "id":"16694295","grade":"7","tier":"topic","name":"7th Grade Rational Number Operations","slug":"7th-grade-rational-number-operations","url":"https://www.teacherspayteachers.com/Product/Operations-with-Rational-Numbers-Bundle-7th-Grade-Math-Worksheets-Notes-16694295","thumb":"thumb1_hero_7th_RationalOps_strand.png","sheets":[37,38,53,54,55],
    "blurb":"Operations with rational numbers for 7th grade, aligned to 7.NS.A: adding and subtracting rationals, multiplying and dividing rationals, additive inverse and opposites, terminating and repeating decimals, and real-world rational number problems. Five 4-in-1 Skill Sheets, each with a guided Learn page, practice, application, and an assessment." },

  { "id":"16694333","grade":"7","tier":"strand","name":"7th Grade The Number System","slug":"7th-grade-number-system","url":"https://www.teacherspayteachers.com/Product/7th-Grade-Number-System-Bundle-Integers-Rational-Numbers-7NS-Worksheets-16694333","thumb":"thumb1_hero_7th_NumberSystem_strand.png","sheets":[33,34,35,36,37,38,53,54,55],
    "blurb":"The complete 7.NS strand: integer operations, rational number operations, additive inverse, decimal conversions, and real-world problems. Nine 4-in-1 Skill Sheets that take students from signed-number rules through fluent operations with all rational numbers, each with reference, practice, application, and a built-in assessment." },

  { "id":"16694375","grade":"7","tier":"strand","name":"7th Grade Ratios & Proportional Relationships","slug":"7th-grade-ratios-proportional-relationships","url":"https://www.teacherspayteachers.com/Product/Ratios-Proportional-Relationships-Bundle-7th-Grade-Math-Unit-Rate-Percent-16694375","thumb":"thumb1_hero_7th_RatiosProportional_strand.png","sheets":[39,40,41],
    "blurb":"Unit rates, the constant of proportionality, and percent problems, aligned to 7.RP. This 7th grade proportional relationships bundle delivers three 4-in-1 Skill Sheets covering the reasoning behind tax, tip, markup, and percent change, each with a guided Learn page, practice, application, and a built-in exit ticket." },

  { "id":"16694397","grade":"7","tier":"strand","name":"7th Grade Geometry","slug":"7th-grade-geometry","url":"https://www.teacherspayteachers.com/Product/7th-Grade-Geometry-Bundle-Circles-Angles-Scale-Drawings-Surface-Area-Volume-16694397","thumb":"thumb1_hero_7th_Geometry_strand.png","sheets":[42,43,44,61,62,63],
    "blurb":"Scale drawings, angle relationships, triangle inequality, circles, cross sections, and composite area, volume, and surface area, aligned to 7.G. Six 4-in-1 Skill Sheets that build the full 7th grade geometry strand, each with a guided Learn page, scaffolded practice, real-world application, and a built-in assessment." },

  { "id":"16694417","grade":"7","tier":"strand","name":"7th Grade Expressions & Equations","slug":"7th-grade-expressions-equations","url":"https://www.teacherspayteachers.com/Product/7th-Grade-Expressions-Equations-Bundle-Two-Step-Equations-Inequalities-16694417","thumb":"thumb1_hero_7th_ExpressionsEquations_strand.png","sheets":[45,46,47,48,49,67],
    "blurb":"Two-step equations and inequalities, combining like terms, the distributive property, rewriting expressions, and multi-step rational problems, aligned to 7.EE. Six 4-in-1 Skill Sheets, including the free Combining Like Terms sheet, each with a guided Learn page, practice, real-world application, and a built-in exit ticket." },

  { "id":"16694443","grade":"7","tier":"strand","name":"7th Grade Statistics & Probability","slug":"7th-grade-statistics-probability","url":"https://www.teacherspayteachers.com/Product/7th-Grade-Statistics-Probability-Bundle-Probability-Sampling-Worksheets-16694443","thumb":"thumb1_hero_7th_StatisticsProbability_strand.png","sheets":[50,51,52,56,57,58,59,60],
    "blurb":"The full 7.SP strand: experimental and theoretical probability, probability models, compound events, the probability scale, random sampling, inferences, and comparing populations. Eight 4-in-1 Skill Sheets covering probability and inference, each with a guided Learn page, practice, application, and a built-in assessment." },

  { "id":"16465247","grade":"7","tier":"mega","name":"7th Grade Math MEGA Bundle","slug":"7th-grade-math-mega-bundle","url":"https://www.teacherspayteachers.com/Product/7th-Grade-Math-MEGA-Bundle-4-in-1-Skill-Sheets-Full-Year-32-Skills-CCSS-16465247","thumb":"7th Grade Full Skill Sheets Bundle Hero.png","sheets":[33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,67],
    "blurb":"Every 7th grade 4-in-1 Skill Sheet for the full year, all 32 skills across the number system, ratios and proportional relationships, expressions and equations, geometry, and statistics and probability. A complete Common Core aligned 7th grade math curriculum of guided lessons, practice, application and exit tickets." },

  { "id":"16735842","grade":"8","tier":"topic","name":"8th Grade Exponents & Scientific Notation","slug":"8th-grade-exponents-scientific-notation","url":"https://www.teacherspayteachers.com/Product/Exponent-Rules-Scientific-Notation-Bundle-8th-Grade-Math-Laws-of-Exponents-16735842","thumb":"thumb1_hero_8th_ExponentsSciNotation.png","sheets":[70,71,72,74],
    "blurb":"The laws of exponents and scientific notation, aligned to 8.EE.A: exponent rules, negative and zero exponents, scientific notation conversion, and operations in scientific notation. Four 4-in-1 Skill Sheets, each moving from a guided Learn page through sequenced practice and real-world application to a built-in exit ticket." },

  { "id":"16735847","grade":"8","tier":"topic","name":"8th Grade Linear Equations & Slope","slug":"8th-grade-linear-equations-slope","url":"https://www.teacherspayteachers.com/Product/Linear-Equations-Slope-Bundle-8th-Grade-Math-Slope-Intercept-Form-16735847","thumb":"thumb1_hero_8th_LinearEquationsSlope.png","sheets":[65,66,75,76,77,79],
    "blurb":"Solving linear equations and understanding slope, aligned to 8.EE.B and 8.EE.C: equations with rational coefficients, word problems, multi-step equations, one-none-or-infinite solutions, slope-intercept form, and proportional relationships. Six 4-in-1 Skill Sheets, each with a guided Learn page, practice, application, and a built-in assessment." },

  { "id":"16735850","grade":"8","tier":"topic","name":"8th Grade Systems of Equations","slug":"8th-grade-systems-of-equations","url":"https://www.teacherspayteachers.com/Product/Systems-of-Equations-Bundle-8th-Grade-Math-Substitution-Elimination-16735850","thumb":"thumb1_hero_8th_SystemsOfEquations.png","sheets":[80,82,83,103],
    "blurb":"Solving systems of linear equations, aligned to 8.EE.C.8: systems by graphing, substitution, and elimination, plus real-world systems word problems. Four 4-in-1 Skill Sheets that build from the meaning of a solution to fluent algebraic methods, each with a guided Learn page, practice, application, and an assessment." },

  { "id":"16735852","grade":"8","tier":"strand","name":"8th Grade Expressions & Equations","slug":"8th-grade-expressions-equations","url":"https://www.teacherspayteachers.com/Product/8th-Grade-Expressions-Equations-Bundle-Exponents-Slope-Systems-8EE-16735852","thumb":"thumb1_hero_8th_ExpressionsEquations.png","sheets":[65,66,70,71,72,74,75,76,77,79,80,82,83,103],
    "blurb":"The entire 8.EE strand in one bundle: exponents and scientific notation, linear equations, slope, and systems of equations. Fourteen 4-in-1 Skill Sheets spanning every expressions-and-equations standard in 8th grade, each with a guided Learn page, scaffolded practice, real-world application, and a built-in exit ticket." },

  { "id":"16735840","grade":"8","tier":"strand","name":"8th Grade Functions","slug":"8th-grade-functions","url":"https://www.teacherspayteachers.com/Product/8th-Grade-Functions-Bundle-Linear-Functions-Graphing-Comparing-8F-Math-16735840","thumb":"thumb1_hero_8th_Functions.png","sheets":[73,78,85,86,87],
    "blurb":"The full 8.F strand: defining functions, graphing linear functions, comparing functions across representations, constructing linear functions, and describing graphs qualitatively. Five 4-in-1 Skill Sheets that build function reasoning from tables, graphs, and equations, each with a guided Learn page, practice, application, and a built-in assessment." },

  { "id":"16735833","grade":"8","tier":"strand","name":"8th Grade The Number System","slug":"8th-grade-number-system","url":"https://www.teacherspayteachers.com/Product/8th-Grade-Number-System-Bundle-Rational-Irrational-Numbers-Square-Roots-16735833","thumb":"thumb1_hero_8th_NumberSystem.png","sheets":[68,81,84],
    "blurb":"Rational and irrational numbers, square and cube roots, and approximating irrationals, aligned to 8.NS and 8.EE.A.2. This 8th grade Number System bundle delivers three 4-in-1 Skill Sheets that classify and estimate real numbers, each with a guided Learn page, practice, application, and a built-in exit ticket." },

  { "id":"16735861","grade":"8","tier":"strand","name":"8th Grade Geometry","slug":"8th-grade-geometry","url":"https://www.teacherspayteachers.com/Product/8th-Grade-Geometry-Bundle-Transformations-Pythagorean-Theorem-Volume-8G-16735861","thumb":"thumb1_hero_8th_Geometry.png","sheets":[88,89,90,91,92,93,94,95,96,97,98],
    "blurb":"The complete 8.G strand: transformations, congruence and similarity, angle relationships, the Pythagorean Theorem and its converse, distance, and volume of cones, cylinders, and spheres. Eleven 4-in-1 Skill Sheets covering all of 8th grade geometry, each with reference, practice, application, and a built-in assessment." },

  { "id":"16735854","grade":"8","tier":"topic","name":"8th Grade Transformations & Congruence","slug":"8th-grade-transformations-congruence","url":"https://www.teacherspayteachers.com/Product/8th-Grade-Transformations-Bundle-Translations-Reflections-Rotations-Dilations-16735854","thumb":"thumb1_hero_8th_TransformationsCongruence.png","sheets":[89,90,91,92,93,94,95],
    "blurb":"Translations, reflections, rotations, dilations, congruence, similarity, and parallel lines cut by a transversal, aligned to 8.G.A. Seven 4-in-1 Skill Sheets that teach the coordinate effects of each transformation, each with a guided Learn page, scaffolded practice, application, and a built-in exit ticket." },

  { "id":"16735858","grade":"8","tier":"topic","name":"8th Grade Pythagorean Theorem & Volume","slug":"8th-grade-pythagorean-theorem-volume","url":"https://www.teacherspayteachers.com/Product/Pythagorean-Theorem-Volume-Bundle-8th-Grade-Math-Distance-Cones-Cylinders-16735858","thumb":"thumb1_hero_8th_PythagoreanVolume.png","sheets":[88,96,97,98],
    "blurb":"The Pythagorean Theorem, its converse, distance on the coordinate plane, and the volume of cones, cylinders, and spheres, aligned to 8.G.B and 8.G.C. Four 4-in-1 Skill Sheets with clear diagrams and worked examples, each with a guided Learn page, practice, application, and a built-in assessment." },

  { "id":"16735837","grade":"8","tier":"strand","name":"8th Grade Statistics & Probability","slug":"8th-grade-statistics-probability","url":"https://www.teacherspayteachers.com/Product/8th-Grade-Statistics-Bundle-Scatter-Plots-Line-of-Best-Fit-Two-Way-Tables-16735837","thumb":"thumb1_hero_8th_StatisticsProbability.png","sheets":[69,99,100,102],
    "blurb":"The full 8.SP strand: scatter plots, lines of best fit, interpreting slope and intercept, and two-way tables. Four 4-in-1 Skill Sheets that teach students to model and interpret bivariate data, each with a guided Learn page, scaffolded practice, real-world application, and a built-in exit ticket." },

  { "id":"16515341","grade":"8","tier":"mega","name":"8th Grade Math MEGA Bundle","slug":"8th-grade-math-mega-bundle","url":"https://www.teacherspayteachers.com/Product/8th-Grade-Math-Worksheets-MEGA-Bundle-4-in-1-Skill-Sheets-37-Sheets-16515341","thumb":"8th Grade Full Skill Sheets Bundle Hero.png","sheets":[65,66,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,102,103],
    "blurb":"Every 8th grade 4-in-1 Skill Sheet for the full year, all 37 skills across the number system, expressions and equations, functions, geometry, and statistics and probability. A complete Common Core aligned 8th grade math curriculum of guided lessons, practice, application and exit tickets in one bundle." },

  { "id":"16515388","grade":"all","tier":"ultimate","name":"Middle School Math ULTIMATE Bundle","slug":"middle-school-math-ultimate-bundle","url":"https://www.teacherspayteachers.com/Product/Middle-School-Math-ULTIMATE-Bundle-103-Skill-Sheets-Grades-6-8-16515388","thumb":"Ultimate 6-8th Skill Sheets thumb 1.png","sheets":[],
    "blurb":"Every 4-in-1 Skill Sheet for grades 6, 7, and 8 in a single bundle, all 103 skills covering the complete Common Core middle school math sequence. From 6th grade ratios to 8th grade functions and geometry, each skill is a full lesson: a guided student packet and an interactive Teacher Deck." }
];

/* Skill Sheets v5 (live on TPT Sept 29 - Oct 3 2026): each sheet's packet and Teacher Deck numbers, thumbnail 1
   and preview video, from the listing packages (state-testing tools/site_export/mc678_skillsheets.py). Every
   number the site prints about a sheet comes from here, so the pages match the listings. */
const SS_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'skillsheet_data.json'), 'utf8'));
const SS = SS_DATA.by_num;
const SS_ALL = Object.values(SS);
const ssSame = k => { const v = new Set(SS_ALL.map(r => JSON.stringify(r[k]))); if (v.size !== 1) throw new Error(`skill sheets differ in ${k}; site copy assumes one value`); return SS_ALL[0][k]; };
const SS_PAGES = ssSame('pages'), SS_KEYP = ssSame('key_pages').length, SS_PRACTICE = ssSame('n_practice'),
  SS_WARM = ssSame('warm'), SS_STD = ssSame('standard'), SS_STRETCH = ssSame('stretch'), SS_WORD = ssSame('n_word'),
  SS_ERR = ssSame('n_error'), SS_EXIT = ssSame('n_exit');
const SS_SLIDES = (() => { const v = SS_ALL.map(r => r.slides); const lo = Math.min(...v), hi = Math.max(...v); return lo === hi ? `${lo}` : `${lo} to ${hi}`; })();
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const SS_KIT = `a ${SS_PAGES}-page student packet with a ${NUMW[SS_KEYP]}-page fully worked answer key, and an interactive Teacher Deck of ${SS_SLIDES} slides that builds every step click by click`;

const products = catalog.map(row => {
  const g = gradeNum(row.Grade);
  const ccss = cleanCCSS(row.CCSS);
  const strand = strandOf(row.CCSS);
  const live = /SHIPPED/i.test(row.Status);
  const v5 = SS[row.SheetNumber];
  if (!v5) throw new Error(`sheet ${row.SheetNumber} has no v5 data in skillsheet_data.json`);
  const free = v5.free;                         // the live price (#1, #48, #75 are free), not the old CSV tag
  // clean skill name: strip parenthetical FREE tags for display
  let name = row.SkillName.replace(/\s*\(\s*\d?(st|nd|rd|th)?\s*[—-]?\s*FREE\s*\)/i, '').replace(/\s*—\s*FREE/i, '').trim();
  let ican = icanByUrl[row.TPT_URL] || '';
  if (!ican && DESC_OVERRIDE[row.SheetNumber]) ican = DESC_OVERRIDE[row.SheetNumber];
  const desc = ican ? ('Students learn to ' + ican.charAt(0).toLowerCase() + ican.slice(1) + '.') : '';
  return {
    num: row.SheetNumber,
    name,
    grade: g,
    gradeLabel: row.Grade,
    ccss,
    strand,
    strandName: STRAND_NAME[strand] || row.Bundle,
    bundle: row.Bundle,
    live, free, v5,
    url: row.TPT_URL,
    desc,
    ccssText: CCSS_TEXT[ccss] || '',
    about: SHEET_ABOUT[row.SheetNumber] || desc,
    slug: slugify(name)
  };
});

/* ---- unique page slug per product (dedupe collisions by appending grade) ---- */
(() => {
  const counts = {};
  products.forEach(p => { counts[p.slug] = (counts[p.slug] || 0) + 1; });
  products.forEach(p => {
    p.pageSlug = counts[p.slug] > 1 ? `${p.slug}-grade-${p.grade}` : p.slug;
    p.pageUrl = `/sheets/${p.pageSlug}.html`;
  });
})();

/* ---- resolve product thumbnail: prefer .jpg (optimized web asset), then .png.
        hasThumb=false -> card/sheet shows CSS fallback art, OG uses default image. ---- */
(() => {
  const SRC = path.join(ROOT, 'assets', 'images', 'thumbs');
  products.forEach(p => {
    const base = `thumb1_${p.grade}th_${p.slug}`;
    let ext = null;
    for (const e of ['jpg', 'png']) {
      try { if (fs.existsSync(path.join(SRC, `${base}.${e}`))) { ext = e; break; } } catch (_) {}
    }
    p.hasThumb = !!ext || !!p.v5.img;
    p.thumbExt = ext || 'jpg';
    p.thumbWeb = p.v5.img || `/assets/images/thumbs/${base}.${p.thumbExt}`;   // v5: the listing's thumbnail 1
    p.thumbAbs = SITE_URL + p.thumbWeb;
  });
})();

/* ---- resolve bundles: member products, paths, and reverse sheet->bundles map ---- */
const productByNum = {};
products.forEach(p => { productByNum[String(p.num)] = p; });
const bundles = BUNDLES.map(b => {
  const nums = (b.tier === 'ultimate' && (!b.sheets || !b.sheets.length))
    ? products.map(p => Number(p.num))
    : b.sheets.slice();
  const members = nums.map(n => productByNum[String(n)]).filter(Boolean);
  const SRCB = path.join(ROOT, 'assets', 'images', 'bundles');
  // Bundle thumbnail source filename comes from the authored `thumb` field in BUNDLES.
  // Source files may be stored with spaces (legacy) OR underscores (zip-extracted/renamed).
  // The web output always uses a space-free filename so URLs never need encoding.
  // We probe disk for both forms and use whichever exists.
  const authoredThumb = b.thumb || `bundle_${b.slug}.jpg`;
  const underscored = authoredThumb.replace(/\s+/g, '_');
  let srcThumb = authoredThumb;        // actual file on disk to copy from
  let hasThumb = false;
  try {
    if (fs.existsSync(path.join(SRCB, authoredThumb))) { hasThumb = true; srcThumb = authoredThumb; }
    else if (fs.existsSync(path.join(SRCB, underscored))) { hasThumb = true; srcThumb = underscored; }
  } catch (_) {}
  const webThumb = underscored;        // always emit the space-free name
  const thumbRel = `/assets/images/bundles/${webThumb}`;
  return Object.assign({}, b, {
    members,
    count: members.length,
    pageUrl: `/bundles/${b.slug}.html`,
    hasThumb,
    srcThumb,
    webThumb,
    thumbWeb: thumbRel,
    thumbAbs: `${SITE_URL}${thumbRel}`,
    gradeLabel: b.grade === 'all' ? 'Grades 6–8' : `${b.grade}th Grade`
  });
});
/* reverse map: product num -> bundles that contain it (skip mega/ultimate for the per-sheet cross-link) */
const bundlesBySheet = {};
bundles.forEach(b => {
  if (b.tier === 'mega' || b.tier === 'ultimate') return;
  b.members.forEach(p => {
    (bundlesBySheet[String(p.num)] = bundlesBySheet[String(p.num)] || []).push(b);
  });
});

const live = products.filter(p => p.live);
const byGrade = g => products.filter(p => p.grade === g);
const counts = { all: products.length, 6: byGrade('6').length, 7: byGrade('7').length, 8: byGrade('8').length, free: products.filter(p => p.free).length };


/* ============================================================================
   STANDARDS CONTENT (authored S5) — 93 standards, all grades 6-8.
   Source: per-sheet skill_sheet_config_*.js (misconceptions, error-analysis,
   key rules, worked examples). Generated by transform_standards.js.
   Keys: clean CCSS leaf code. slug: URL path under /standards/.
   sheets[]: SheetNumber(s) from Master_Catalog_Skills.csv (multi-sheet standards grouped).
   ============================================================================ */
const STANDARDS_CONTENT = {
  '6.EE.A.1': {
    ccss: '6.EE.A.1', slug: '6-ee-a-1-order-of-operations',
    title: 'Order of Operations & Exponents', grade: '6', strand: 'EE', sheets: [1, 16],
    explanation: [
      'At this standard, students evaluate numerical expressions using the correct order of operations (PEMDAS).',
      'The anchor students hold onto: Parentheses first, then Exponents, then Multiplication/Division (left to right), then Addition/Subtraction (left to right). Remember: PEMDAS. aⁿ means the BASE (a) is used as a factor n times. The EXPONENT counts the factors. NEVER multiply base × exponent.',
      'Where this leads next: writing and evaluating expressions with variables (6.EE.A.2).',
    ],
    examples: [
      { label: 'Parentheses + Exponents', problem: '3 + 2² × (5 − 3)', steps: ['P: (5 − 3) = 2 → 3 + 2² × 2', 'E: 2² = 4 → 3 + 4 × 2', 'M: 4 × 2 = 8 → 3 + 8', 'A: 3 + 8 = 11'], answer: '11' },
      { label: 'Left-to-Right Rule', problem: '20 − 4 × 3 + 2', steps: ['No parentheses or exponents.', 'M: 4 × 3 = 12 → 20 − 12 + 2', 'Left to right: 20 − 12 = 8 → 8 + 2', 'A: 8 + 2 = 10'], answer: '10' },
      { label: '', problem: '4 × 4 × 4 = ?', steps: ['Count how many times 4 appears: 3 times.', 'Write in exponential form: 4³', '4³'], answer: '4³' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Apply ×/÷ left to right before +/− — multiply first, then add. Second: Exponents come before ×/÷ — resolve the power before multiplying.'
  },
  '6.EE.A.2a': {
    ccss: '6.EE.A.2a', slug: '6-ee-a-2a-writing-algebraic-expressions',
    title: 'Writing Algebraic Expressions', grade: '6', strand: 'EE', sheets: [17],
    explanation: [
      'At this standard, students write algebraic expressions to represent word phrases.',
      'The anchor students hold onto: Translate each phrase to its algebraic symbol. For subtraction, ORDER MATTERS — "less than" and "subtracted from" REVERSE the order of terms.',
      'The Evaluating Expressions lesson builds directly on this skill — students substitute values and compute the expressions written here. Subtraction-order patterns carry forward to equation work.',
    ],
    examples: [
      { label: '', problem: '3 more than twice n = ?', steps: ['"twice n" → 2n; "3 more than" → +3', 'Write: 2n + 3', '2n + 3'], answer: '2n + 3' },
      { label: '', problem: '10 less than a number n = ?', steps: ['"less than n" → subtract FROM n', '10 subtracted from n → n − 10', 'n − 10'], answer: 'n − 10' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: 3n means 3 × n. "The sum of n and 3" is n + 3. Second: "Less than" reverses order: "8 less than n" = n − 8, not 8 − n.'
  },
  '6.EE.A.2b': {
    ccss: '6.EE.A.2b', slug: '6-ee-a-2b-identifying-parts-of-an-expression',
    title: 'Identifying Parts of an Expression', grade: '6', strand: 'EE', sheets: [64],
    explanation: [
      'At this standard, students identify and name the parts of algebraic expressions using the terms sum, term, product, factor, quotient, and coefficient, and will view one or more parts (such as a parenthesized group) as a single entity.',
      'The anchor students hold onto: SUM → made of TERMS. PRODUCT → made of FACTORS. A COEFFICIENT is the number multiplying a variable. A group like (x + 4) can be one entity.',
      'This completes the 6th-grade Expressions & Equations strand. Reading expression structure prepares students to rewrite and expand expressions in 7th grade (7.EE.A).',
    ],
    examples: [
      { label: 'A Sum with a Coefficient', problem: 'Name the parts of 5x + 8', steps: ['Terms: 5x and 8', 'Coefficient of x: 5', 'Whole = a sum'], answer: 'Sum; terms 5x and 8; coefficient 5' },
      { label: 'A Product of Two Factors', problem: 'Name the parts of 6(n + 2)', steps: ['Product: 6 × (n + 2)', 'Factors: 6 and (n + 2)', '(n + 2) = one entity'], answer: 'Product; factors 6 and (n + 2)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: A coefficient multiplies a variable. In 5x + 8, the coefficient is 5; the 8 is a constant term. Second: Terms are parts of a SUM. Parts of a PRODUCT are called factors. Find the main operation first.'
  },
  '6.EE.A.2c': {
    ccss: '6.EE.A.2c', slug: '6-ee-a-2c-evaluating-expressions',
    title: 'Evaluating Expressions', grade: '6', strand: 'EE', sheets: [18],
    explanation: [
      'At this standard, students evaluate algebraic expressions by substituting given values.',
      'The anchor students hold onto: SUBSTITUTE → then follow ORDER OF OPERATIONS. Multiply and divide BEFORE you add or subtract.',
      'The Combining Like Terms lesson simplifies expressions before evaluating — the substitution fluency here is essential for all future equation-solving work.',
    ],
    examples: [
      { label: '', problem: 'Evaluate 4n + 7 when n = 3', steps: ['Substitute n = 3: 4(3) + 7', 'Multiply first: 12 + 7', '19'], answer: '19' },
      { label: '', problem: 'Evaluate 2n² when n = 3', steps: ['Substitute n = 3: 2(3²)', 'Exponent first: 2(9)', '18'], answer: '18' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Order of operations: multiply FIRST. 3(4) + 5 = 12 + 5 = 17. Second: The exponent applies only to n. 2n² = 2(n²) = 2(4²) = 2(16) = 32.'
  },
  '6.EE.A.3': {
    ccss: '6.EE.A.3', slug: '6-ee-a-3-distributive-property',
    title: 'Distributive Property', grade: '6', strand: 'EE', sheets: [20],
    explanation: [
      'At this standard, students expand expressions by applying the distributive property.',
      'The anchor students hold onto: Distribute the outside factor to EVERY term inside the parentheses — never skip a term.',
      'The Solving One-Step Equations lesson connects directly — distribution simplifies expressions inside equations, preparing students for the inverse-operation solving strategy.',
    ],
    examples: [
      { label: '', problem: 'Expand: 4(n + 3)', steps: ['Outside factor: 4; terms inside: n and 3', 'Multiply: 4 × n = 4n', '4 × 3 = 12 → 4n + 12'], answer: '4n + 12' },
      { label: '', problem: 'Expand: 5(2n − 3)', steps: ['Outside factor: 5; terms inside: 2n and −3', 'Multiply: 5 × 2n = 10n', '5 × (−3) = −15 → 10n − 15'], answer: '10n − 15' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The sign is part of the term: 4 × (−3) = −12. Correct result: 4n − 12. Second: EVERY term inside gets multiplied: 3(n + 2) = 3n + 6. Never skip a term.'
  },
  '6.EE.A.3+A.4': {
    ccss: '6.EE.A.3+A.4', slug: '6-ee-a-3-a-4-combining-like-terms',
    title: 'Combining Like Terms', grade: '6', strand: 'EE', sheets: [19],
    explanation: [
      'At this standard, students simplify expressions by identifying and combining like terms.',
      'The anchor students hold onto: Only LIKE TERMS can be combined. Constants and variable terms are DIFFERENT types — they cannot be added together.',
      'The Distributive Property lesson connects directly — CLT gathers terms (3n+2n=5n) while distribution expands them. Both skills together prepare students for writing and solving equations.',
    ],
    examples: [
      { label: '', problem: 'Simplify: 3n + 2n', steps: ['Identify like terms: 3n and 2n (same variable)', 'Add coefficients: 3 + 2 = 5', '5n'], answer: '5n' },
      { label: '', problem: 'Simplify: 5x + 3 − 2x', steps: ['Variable terms: 5x and −2x; constant: 3', '5x − 2x = 3x', '3x + 3'], answer: '3x + 3' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: 3n and 2 are NOT like terms — one has a variable, one is a constant. Answer stays 3n + 2. Second: When no number is written in front of a variable, the coefficient is 1, not 0. n = 1n.'
  },
  '6.EE.A.4': {
    ccss: '6.EE.A.4', slug: '6-ee-a-4-identifying-equivalent-expressions',
    title: 'Identifying Equivalent Expressions', grade: '6', strand: 'EE', sheets: [24],
    explanation: [
      'At this standard, students identify when two expressions are equivalent using two strategies: (1) simplifying via combining like terms (CLT) or the distributive property (DP) until both expressions match, and (2) verifying by substituting a value. Students distinguish equivalent (same value for ALL substitutions) from simply equal for one specific value. Note: Problem 15 (D-1=V) verifies x=1 in both 2(x+3) and 2x+6; Problem 16 (R-D=ii) requires writing the expanded form and verifying with x=2.',
      'The anchor students hold onto: Simplify both → same form? EQUIVALENT — Test values → all equal? EQUIVALENT',
      'Equivalence underlies solutions: a value solves an equation when it makes both sides equal. Leads to 6.EE.B.5+B.6 (testing solutions) and 7.EE.A+B expression reasoning in 7th grade.',
    ],
    examples: [
      { label: 'Combining Like Terms', problem: 'Are 4x + 3x and 7x equivalent?', steps: ['Both terms have x — they are LIKE TERMS', 'Combine: 4x + 3x = 7x', 'Test x = 2: 8 + 6 = 14 and 7 × 2 = 14 OK'], answer: '4x + 3x = 7x — EQUIVALENT' },
      { label: 'Distributive Property', problem: '2(x+5) vs. 2x+10: equivalent?', steps: ['Distribute: 2(x + 5) = 2 × x + 2 × 5', 'Simplify: 2x + 10', 'Test x = 3: 2(8) = 16 and 6 + 10 = 16 OK'], answer: '2(x + 5) = 2x + 10 — EQUIVALENT' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Equivalent means the same value for EVERY substitution. Test at least two values, or simplify both sides to the same form, to be certain. Second: The factor multiplies EVERY term inside the parentheses: 4 × x AND 4 × 3 = 4x + 12. Distribute to all terms.'
  },
  '6.EE.B.5+B.6': {
    ccss: '6.EE.B.5+B.6', slug: '6-ee-b-5-b-6-solutions-to-equations-writing-variables',
    title: 'Solutions to Equations & Writing Variables', grade: '6', strand: 'EE', sheets: [25],
    explanation: [
      'At this standard, students use variables to represent unknowns and write expressions and equations from word phrases (6.EE.B.6), then use substitution to check whether a given value is a solution (6.EE.B.5). Ramp: P1-4 write expressions, P5-8 write equations, P9-12 check solutions YES/NO, P13-16 write + check integrated. B.5 inequality domain deferred to #26.',
      'The anchor students hold onto: Substitute the value -> evaluate both sides -> equal = SOLUTION',
      'Solution-checking extends directly to inequalities: test a value in x > c or x < c. Leads to 6.EE.B.8 (#26 InequalitiesAndGraphs) and 7.EE.B equation-solving in 7th grade.',
    ],
    examples: [
      { label: 'Writing an Expression', problem: 'Six more than a number', steps: ['\'Six more than\' -> add 6 to the number', '\'A number\' -> variable n', 'Expression: n + 6'], answer: 'n + 6' },
      { label: 'Writing an Equation and Checking', problem: 'A number minus 3 equals 8', steps: ['Write the equation: n - 3 = 8', 'Check n = 11: 11 - 3 = 8 -- TRUE', 'n = 11 is a SOLUTION'], answer: 'n - 3 = 8; n = 11 is the solution' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: "3 less than n" subtracts 3 FROM n: write n - 3, not 3 - n. Second: After substituting, simplify both sides separately, then compare: if they match, it IS a solution.'
  },
  '6.EE.B.7': {
    ccss: '6.EE.B.7', slug: '6-ee-b-7-solving-one-step-equations',
    title: 'Solving One-Step Equations', grade: '6', strand: 'EE', sheets: [21],
    explanation: [
      'At this standard, students solve one-step equations using inverse operations.',
      'The anchor students hold onto: Use the INVERSE OPERATION — undo what was done to the variable, applying the same step to BOTH sides of the equation.',
      'The inverse-operation strategy extends to inequalities (6.EE.B.8) — solving x + p < q and px > q uses the same steps, but solutions become ranges on a number line rather than single values.',
    ],
    examples: [
      { label: '', problem: 'Solve: n + 6 = 14', steps: ['Operation: + 6; inverse: − 6', 'Subtract 6 from both sides: n = 14 − 6', 'n = 8'], answer: 'n = 8' },
      { label: '', problem: 'Solve: n/3 = 7', steps: ['Operation: ÷ 3; inverse: × 3', 'Multiply both sides by 3: n = 7 × 3', 'n = 21'], answer: 'n = 21' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: To undo multiplication, DIVIDE both sides: n = 48 ÷ 6 = 8. Use the inverse operation. Second: Use the INVERSE: subtract 8 from both sides — n = 15 − 8 = 7.'
  },
  '6.EE.B.8': {
    ccss: '6.EE.B.8', slug: '6-ee-b-8-inequalities-their-graphs',
    title: 'Inequalities & Their Graphs', grade: '6', strand: 'EE', sheets: [26],
    explanation: [
      'At this standard, students write inequalities (x > c, x < c) from real-world constraints (6.EE.B.8), graph solutions on number lines with open circle and shading, and check whether specific values are solutions via substitution (6.EE.B.5-IQ carry-forward from #25). Ramp: P1-4 solution-check, P5-8 write from words, P9-14 graph with number-line visual, P15-16 integrated.',
      'The anchor students hold onto: x > c: shade right · x < c: shade left',
      'This closes the 6th Grade EE strand. Inequality forms extend to 7th grade EE. Next: Statistics and Probability -- #27 Measures of Center (6.SP.B.5a+5b) -- mean, median, and data distributions.',
    ],
    examples: [
      { label: 'Writing an Inequality', problem: 'Fewer than 6 students absent.', steps: ['\'Fewer than\' means less than -- use <', '\'6 students\' -> c = 6; unknown -> variable n', 'Inequality: n < 6'], answer: 'n < 6' },
      { label: 'Checking a Solution', problem: 'Is n = 2 a solution to n > 1?', steps: ['Substitute n = 2: is 2 > 1?', '2 > 1 -- TRUE', 'YES -- n = 2 IS a solution'], answer: 'YES -- n = 2 is a solution' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: > means GREATER THAN -- shade right toward larger values. < means LESS THAN -- shade left. Second: x > c and x < c do NOT include the boundary value -- always use an OPEN circle.'
  },
  '6.EE.C.9': {
    ccss: '6.EE.C.9', slug: '6-ee-c-9-independent-vs-dependent-variables',
    title: 'Independent vs. Dependent Variables', grade: '6', strand: 'EE', sheets: [23],
    explanation: [
      'At this standard, students identify independent and dependent variables in real-world contexts, write equations expressing the dependent variable in terms of the independent variable, complete tables of values, and analyze relationships using graphs. Note: Problem 15 (R-D=ii) asks students to write an equation AND verify an ordered pair satisfies it — multi-representation synthesis bridging this standard with coordinate-plane work from #22.',
      'The anchor students hold onto: x = independent (input) · y = dependent (output)',
      'Variable relationships extend to inequalities (6.EE.B.8) and later drive proportional reasoning (7.RP.A.2) and linear function graphing (8.EE.B) in grades 7 and 8.',
    ],
    examples: [
      { label: 'Identify Variables', problem: 'Notebooks cost 3 dollars each.', steps: ['Independent: number of notebooks (n) — you choose how many', 'Dependent: total cost (c) — depends on number of notebooks', 'Equation: c = 3 × n'], answer: 'x = n (notebooks); y = c (cost); c = 3n' },
      { label: 'Table to Equation', problem: 'Table: (1,8), (2,16), (3,24).', steps: ['Rate: 8 ÷ 1 = 16 ÷ 2 = 24 ÷ 3 = 8 dollars per hour', 'Independent: hours (x); Dependent: pay (y)', 'Equation: y = 8 × x'], answer: 'y = 8x' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Ask which quantity changes freely — that is always x. The dependent variable (y) goes alone on the left side: y = [rate] × x. Second: Independent means it changes on its own — not that it is more important. Hours, distance, or items chosen freely by the user are the independent variables.'
  },
  '6.G.A.1': {
    ccss: '6.G.A.1', slug: '6-g-a-1-area-of-polygons',
    title: 'Area of Polygons', grade: '6', strand: 'G', sheets: [31],
    explanation: [
      'At this standard, students find the area of right triangles, general triangles, parallelograms, trapezoids, and composite polygons by identifying base and perpendicular height and applying the correct area formula.',
      'The anchor students hold onto: To find the area of a polygon, identify the base and perpendicular height, then apply the correct formula for the shape.',
      'Area of polygons (6.G.A.1) connects to finding volume of prisms with fractional edge lengths, the lesson after it.',
    ],
    examples: [
      { label: 'Right Triangle', problem: 'Find the area. b=6 cm, h=8 cm.', steps: ['A = 1/2 x base x height', 'A = 1/2 x 6 x 8', 'A = 1/2 x 48', 'A = 24 sq cm'], answer: '24 sq cm' },
      { label: 'General Triangle', problem: 'Find the area. b=10 m, h=4 m.', steps: ['A = 1/2 x base x height', 'A = 1/2 x 10 x 4', 'A = 1/2 x 40', 'A = 20 sq m'], answer: '20 sq m' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: A triangle is exactly HALF of a parallelogram with the same base and height. The formula is A = 1/2 x b x h. Always check: is this a triangle? If yes, multiply by 1/2. Second: Height must be perpendicular (90°) to the base. Draw a dashed line from the base straight up to the opposite vertex — that vertical distance is the height, not the slant side.'
  },
  '6.G.A.2': {
    ccss: '6.G.A.2', slug: '6-g-a-2-volume-with-fractional-edge-lengths',
    title: 'Volume with Fractional Edge Lengths', grade: '6', strand: 'G', sheets: [32],
    explanation: [
      'At this standard, students find the volume of right rectangular prisms with fractional edge lengths by applying V = l x w x h and V = B x h, converting mixed numbers to improper fractions, and solving real-world problems.',
      'The anchor students hold onto: To find the volume of a rectangular prism, multiply all three edge lengths: V = l x w x h. Always convert mixed numbers to improper fractions first.',
      'Where this leads next: Nets & Surface Area (6.G.A.4) — unfold 3D prisms to compute total surface area.',
    ],
    examples: [
      { label: 'V = l x w x h', problem: 'Find V: l=5/2, w=3/2, h=4 (ft).', steps: ['V = l x w x h', 'l = 2 1/2 = 5/2; w = 1 1/2 = 3/2', 'V = 5/2 x 3/2 x 4 = 15/4 x 4', 'V = 15 ft³'], answer: '15 ft³' },
      { label: 'V = B x h', problem: 'V=Bh. B=4 1/2 sq in, h=2 in.', steps: ['V = B x h', 'B = 4 1/2 = 9/2 sq in', 'V = 9/2 x 2 = 18/2', 'V = 9 in³'], answer: '9 in³' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Convert ALL mixed numbers to improper fractions FIRST: 2 1/2 = 5/2. Then multiply as a single fraction: 5/2 x 3 = 15/2 = 7.5. Never split a mixed number mid-computation. Second: In V = B x h, B is BASE AREA — a two-factor product for rectangular prisms: B = l x w. Always compute B = l x w first, then multiply by h.'
  },
  '6.G.A.3': {
    ccss: '6.G.A.3', slug: '6-g-a-3-polygons-coordinate-plane',
    title: 'Polygons & Quadrilaterals on the Coordinate Plane', grade: '6', strand: 'G', sheets: [27, 28],
    explanation: [
      'At this standard, students plot quadrilateral vertices on the coordinate plane, connect them to form quadrilaterals, and find horizontal and vertical side lengths using coordinate subtraction.',
      'The anchor students hold onto: Horizontal side (same y): length = |x₂ − x₁|. Vertical side (same x): length = |y₂ − y₁|. Horizontal side (same y): length = |x₂ − x₁|. Vertical side (same x): length = |y₂ − y₁|.',
      'Coordinate plane geometry connects to polygon side lengths in sheet #28 (6.G.A.3), real-world area problems (6.G.A.1), and extends through 7th-grade rational number work on four-quadrant planes.',
    ],
    examples: [
      { label: '', problem: 'Draw rect ABCD; find perimeter.', steps: ['AB: same y (y=1) → |6−1| = 5 units', 'BC: same x (x=6) → |4−1| = 3 units', 'P = 5 + 3 + 5 + 3 = 16 units'], answer: 'P = 16 units' },
      { label: '', problem: 'Find EF: E(2,6) and F(2,1).', steps: ['Same x-coordinate (x = 2) → vertical side', 'EF = |6 − 1| = 5 units'], answer: 'EF = 5 units' },
      { label: '', problem: 'Find the two legs of △PQR.', steps: ['P(0,0), Q(4,0), R(4,3) — plot and connect.', 'PQ: same y (y = 0) → horizontal: |4 − 0| = 4 units', 'QR: same x (x = 4) → vertical: |3 − 0| = 3 units', 'PR is diagonal — coordinate subtraction does not apply.'], answer: 'PQ = 4 units; QR = 3 units' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Side length uses subtraction: |x₂ − x₁| for horizontal or |y₂ − y₁| for vertical sides. Second: A quadrilateral has four sides. Add all four side lengths to find the perimeter.'
  },
  '6.G.A.4': {
    ccss: '6.G.A.4', slug: '6-g-a-4-nets-surface-area',
    title: 'Nets & Surface Area', grade: '6', strand: 'G', sheets: [101],
    explanation: [
      'At this standard, students represent rectangular and triangular prisms as nets, identify the rectangular and triangular faces, and use the nets to compute total surface area in mathematical and real-world problems.',
      'The anchor students hold onto: To find surface area, identify every face of the solid, find the area of each face, then add them all up.',
      'Where this leads next: 7th-grade geometry — scale drawings, area of circles, and surface area of more complex solids.',
    ],
    examples: [
      { label: 'Rectangular Prism', problem: 'l=6, w=4, h=3 cm. Find SA.', steps: ['Top/Bottom: 2(6x4) = 48', 'Front/Back: 2(6x3) = 36', 'Left/Right: 2(4x3) = 24', 'SA = 48 + 36 + 24 = 108 cm²'], answer: '108 cm²' },
      { label: 'Triangular Prism', problem: 'Legs 3 & 4 in (hyp 5); L=8.', steps: ['2 triangles: 2(1/2 x 3 x 4) = 12', '3 rects: (3+4+5) x 8 = 96', 'SA = 12 + 96 = 108 in²'], answer: '108 in²' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: A rectangular prism ALWAYS has 6 faces — 3 congruent pairs (top/bottom, front/back, left/right). Use SA = 2lw + 2lh + 2wh to ensure all 3 pairs are counted. Second: Surface area = sum of face AREAS (square units). Volume = 3D space inside (cubic units). For SA: find the area of each face, then add. Check: the answer must be in square units (cm², ft²).'
  },
  '6.NS.A.1': {
    ccss: '6.NS.A.1', slug: '6-ns-a-1-dividing-fractions-by-fractions',
    title: 'Dividing Fractions by Fractions', grade: '6', strand: 'NS', sheets: [11],
    explanation: [
      'At this standard, students compute quotients of fractions using the reciprocal (keep-change-flip) method and interpret fraction division in word-problem contexts.',
      'The anchor students hold onto: Keep the dividend, change ÷ to ×, flip the divisor to its reciprocal — then multiply across and simplify.',
      'Dividing fractions (6.NS.A.1) builds directly toward operations with all rational numbers, including negative fractions, in 7th grade (7.NS.A.2).',
    ],
    examples: [
      { label: 'Keep-Change-Flip', problem: 'Find: 2/3 ÷ 5/6.', steps: ['Keep 2/3, change ÷ to ×', 'Flip 5/6 → reciprocal is 6/5', '2/3 × 6/5 = 12/15', 'Simplify: 12/15 = 4/5'], answer: '4/5' },
      { label: 'Measurement Meaning', problem: 'Find: 2/3 ÷ 1/6.', steps: ['How many 1/6 are in 2/3?', 'Keep 2/3 · flip 1/6 → 6/1', '2/3 × 6/1 = 12/3 = 4', '4 sixths fit exactly in 2/3'], answer: '4' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Always keep the first fraction exactly as written; flip ONLY the divisor (second fraction). Second: Dividing by a fraction less than 1 makes the quotient LARGER — more pieces fit into the dividend.'
  },
  '6.NS.B.2+B.3': {
    ccss: '6.NS.B.2+B.3', slug: '6-ns-b-2-b-3-multi-digit-operations',
    title: 'Multi-Digit Operations', grade: '6', strand: 'NS', sheets: [12],
    explanation: [
      'At this standard, students apply the standard algorithm for long division of multi-digit whole numbers and all four operations with multi-digit decimals, emphasizing place-value reasoning and decimal-point placement.',
      'The anchor students hold onto: Whole-number division: Divide → Multiply → Subtract → Bring Down. Decimals: align points to add/subtract; count total decimal places to multiply; shift the decimal to make a whole divisor before dividing.',
      'Multi-digit computation fluency (6.NS.B.2+B.3) extends directly to operations with rational numbers involving negatives in 7.NS.A, and supports decimal reasoning in 6.RP.A proportional problems.',
    ],
    examples: [
      { label: 'Whole-Number Long Division', problem: 'Divide 3,276 ÷ 7.', steps: ['7 into 32 = 4 R 4; write 4 above tens digit', 'Bring down 7 → 47; 7 into 47 = 6 R 5; write 6', 'Bring down 6 → 56; 7 into 56 = 8; write 8', '3,276 ÷ 7 = 468'], answer: '468' },
      { label: 'Multiplying Decimals', problem: 'Multiply 3.6 × 2.4.', steps: ['Ignore decimals: 36 × 24 = 864', 'Count decimal places: 1 + 1 = 2', 'Place decimal 2 from right: 8.64'], answer: '8.64' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Count decimal places in BOTH factors and ADD them — 4.5 (1 place) × 2.8 (1 place) = 2 total places → 12.6. Second: Line up the decimal points, write 14.30 − 9.75, then borrow column by column from right to left — answer is 4.55.'
  },
  '6.NS.B.4': {
    ccss: '6.NS.B.4', slug: '6-ns-b-4-gcf-and-lcm',
    title: 'Greatest Common Factor & Least Common Multiple', grade: '6', strand: 'NS', sheets: [2, 3],
    explanation: [
      'At this standard, students find the greatest common factor of two or three whole numbers using the listing-factors method and the prime-factorization method.',
      'The anchor students hold onto: List all factors of each number and circle the largest one they share — OR write each number as a product of prime factors and multiply the primes that appear in every list. List the multiples of each number until you find the first one they share — OR write each number as a product of primes and multiply using the highest power of each prime.',
      'GCF and LCM are companion skills in 6.NS.B.4. The LCM becomes the common denominator when adding unlike fractions in 6.NS.A.1 — both concepts appear together on that standard.',
    ],
    examples: [
      { label: 'Listing Factors', problem: 'Find the GCF of 12 and 18.', steps: ['Factors of 12: 1, 2, 3, 4, 6, 12', 'Factors of 18: 1, 2, 3, 6, 9, 18', 'Common factors: 1, 2, 3, 6', 'Greatest: GCF = 6'], answer: '6' },
      { label: 'Prime Factorization', problem: 'Find the GCF of 24 and 36.', steps: ['24 = 2 × 2 × 2 × 3', '36 = 2 × 2 × 3 × 3', 'Shared primes: 2 × 2 × 3', 'GCF = 12'], answer: '12' },
      { label: 'Listing Multiples', problem: 'Find the LCM of 4 and 6.', steps: ['Multiples of 4: 4, 8, 12, 16..', 'Multiples of 6: 6, 12, 18..', 'First match: 12', 'LCM = 12'], answer: '12' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: List ALL common factors before choosing — 1, 2, 3, 6 are all common factors of 12 and 18, so GCF = 6. Second: A factor must DIVIDE INTO both numbers — it cannot be larger than either. 36 > 6, so 36 cannot be a factor of 6. GCF = 6.'
  },
  '6.NS.C.5+C.6a': {
    ccss: '6.NS.C.5+C.6a', slug: '6-ns-c-5-c-6a-positive-negative-numbers-in-context',
    title: 'Positive & Negative Numbers in Context', grade: '6', strand: 'NS', sheets: [13],
    explanation: [
      'At this standard, students write signed numbers for real-world contexts, explain the meaning of 0, and identify opposites on a number line, including recognizing that −(−n) = n.',
      'The anchor students hold onto: Opposite numbers are the same distance from 0 but on opposite sides. −(−n) = n.',
      'Signed integers (6.NS.C.5+C.6a) lead to Rationals on Number Line & Coord Plane (6.NS.C.6c): fractions, decimals, and rational numbers on the number line and coordinate plane.',
    ],
    examples: [
      { label: 'Writing a Signed Number', problem: 'Write: 40 feet below sea level.', steps: ['Below sea level = negative direction', '40 feet below → −40', '0 = sea level (reference point)'], answer: '−40 feet' },
      { label: 'Opposites and −(−n)', problem: 'Opposite of −6? Simplify −(−6).', steps: ['−6 is 6 units to the LEFT of 0', 'Its opposite is 6 units to the RIGHT of 0: +6', '−(−6) = 6 (opposite of the opposite = original)'], answer: 'Opposite: +6; −(−6) = 6' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Taking the opposite always changes the sign: the opposite of −8 is +8. Second: −(−n) means taking the opposite, not multiplying. The opposite of −6 is +6, so −(−6) = 6.'
  },
  '6.NS.C.6b': {
    ccss: '6.NS.C.6b', slug: '6-ns-c-6b-the-coordinate-plane',
    title: 'The Coordinate Plane', grade: '6', strand: 'NS', sheets: [9],
    explanation: [
      'Students read the signs of an ordered pair to name the quadrant a point falls in, plot signed ordered pairs on the four-quadrant coordinate plane, and recognize that two points whose coordinates differ only in sign are reflections of each other across the x-axis, the y-axis, or both axes.',
      'The anchor students hold onto: Signs name the quadrant: (+,+) = I, (−,+) = II, (−,−) = III, (+,−) = IV. Flip one sign → reflect across the axis that controls it.',
      'Naming quadrants and reflecting across axes prepares students for coordinate-plane distances (6.NS.C.8), polygon vertices (6.G.A.3), and four-quadrant graphing throughout grades 7–8.',
    ],
    examples: [
      { label: '', problem: 'Which quadrant holds (−3, 5)?', steps: ['x = −3 (negative), y = 5 (positive)', 'Signs: (−, +)', 'Match to quadrant map → Quadrant II'], answer: 'Quadrant II' },
      { label: '', problem: 'Reflect (4, 2) across x-axis.', steps: ['Reflecting over x-axis flips the sign of y', '(4, 2): keep x = 4; flip y: 2 → −2', 'Image = (4, −2)'], answer: '(4, −2)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: x is always first: move horizontally (left/right) for x, then vertically (up/down) for y. Second: The quadrant depends on BOTH signs: (−, +) → Quadrant II; (−, −) → Quadrant III.'
  },
  '6.NS.C.6c': {
    ccss: '6.NS.C.6c', slug: '6-ns-c-6c-rationals-on-number-line-coord-plane',
    title: 'Rationals on Number Line & Coord Plane', grade: '6', strand: 'NS', sheets: [14],
    explanation: [
      'At this standard, students read the scale of a number line, plot rational numbers (fractions and decimals) on a horizontal number line, and plot and read ordered pairs with integer and rational coordinates on a coordinate plane.',
      'The anchor students hold onto: To plot a rational: find the tick value (span ÷ equal parts), then count ticks from 0. For ordered pairs: move x (horizontal) first, then y (vertical).',
      'Plotting rationals (6.NS.C.6c) leads directly into comparing and ordering rational numbers and absolute value.',
    ],
    examples: [
      { label: 'Plot on Number Line', problem: 'Plot 3/4. Axis: 0 to 1, 4 parts.', steps: ['Tick value: 1 ÷ 4 = 1/4 per tick', 'Count 3 ticks RIGHT of 0', 'Plot dot at 3/4'], answer: '3/4 (between 0 and 1)' },
      { label: 'Plot Ordered Pair', problem: 'Plot (−3, 2) on the CP.', steps: ['x = −3: move 3 units LEFT from origin', 'y = 2: from there, move 2 units UP', 'Plot at (−3, 2) — Quadrant II'], answer: '(−3, 2) — Quadrant II' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The denominator tells how many equal PARTS (intervals), not how many ticks. 3/4 means 3 of 4 parts — place the dot at the 3rd tick, not the 4th. Second: Always move HORIZONTAL (x) first, then VERTICAL (y). For (3, −2): move RIGHT 3 from the origin, then DOWN 2.'
  },
  '6.NS.C.7': {
    ccss: '6.NS.C.7', slug: '6-ns-c-7-comparing-ordering-rationals-absolute-value',
    title: 'Comparing/Ordering Rationals & Absolute Value', grade: '6', strand: 'NS', sheets: [15],
    explanation: [
      'At this standard, students compare and order rational numbers on a number line, write and interpret inequalities in real-world contexts, compute absolute value as distance from 0, and distinguish absolute-value comparisons from order comparisons.',
      'The anchor students hold onto: On a number line, the number farther to the RIGHT is always the GREATER number. Absolute value = distance from 0; it never depends on the sign.',
      'Comparing and ordering rational numbers and using absolute value closes the Rational Numbers strand; the Expressions and Equations strand opens next with exponents.',
    ],
    examples: [
      { label: '', problem: 'Compare −4 and −1. Use < or >.', steps: ['Plot: −4 is to the LEFT of −1 on the number line', 'Number farther RIGHT is greater → −1 is right of −4', '−4 < −1'], answer: '−4 < −1' },
      { label: '', problem: 'Find |−5|. Explain on the NL.', steps: ['|−5| = distance from 0 to −5 on the number line', 'Count: −5 is 5 units away from 0', '|−5| = 5'], answer: '|−5| = 5' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Ignore digits alone. Place both on a number line: −3 is farther RIGHT than −8, so −3 > −8. Second: Order and absolute value can point opposite ways for negatives. −9 < −5 in order, but |−9| = 9 > |−5| = 5.'
  },
  '6.NS.C.8': {
    ccss: '6.NS.C.8', slug: '6-ns-c-8-real-world-problems-on-coordinate-plane',
    title: 'Real-World Problems on Coordinate Plane', grade: '6', strand: 'NS', sheets: [22],
    explanation: [
      'At this standard, students solve real-world problems using points on a coordinate plane.',
      'The anchor students hold onto: Same y → |x₁ − x₂| · Same x → |y₁ − y₂|',
      'Variables in an ordered pair (x, y) represent two related quantities — the basis for 6.EE.C.9, where the coordinate plane shows how one variable changes as another changes.',
    ],
    examples: [
      { label: '', problem: 'Park: (−3, 2); Library: (4, 2)', steps: ['Both at y = 2 — share y-coordinate', 'Distance = |−3 − 4| = |−7| = 7', '7 units'], answer: '7 units' },
      { label: '', problem: 'A(−2, 5); B(−2, −3)', steps: ['Both at x = −2 — share x-coordinate', 'Distance = |5 − (−3)| = |8| = 8', '8 units'], answer: '8 units' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Distance is always positive. Use absolute value: |x₁ − x₂| or |y₁ − y₂|. Second: The shared-coordinate shortcut only works when both points share the same x OR the same y value.'
  },
  '6.RP.A.1': {
    ccss: '6.RP.A.1', slug: '6-rp-a-1-understanding-ratios',
    title: 'Understanding Ratios', grade: '6', strand: 'RP', sheets: [4],
    explanation: [
      'At this standard, students understand the concept of a ratio, write ratios in three equivalent forms, distinguish between part-to-part and part-to-whole ratios, and use ratio language to describe real-world relationships.',
      'The anchor students hold onto: Write the first quantity named first — use a:b, "a to b," or a/b. Order matters.',
      'Understanding what a ratio is and how to write it sets the foundation for unit rate (6.RP.A.2) and applying ratios in tables, graphs, and equations (6.RP.A.3).',
    ],
    examples: [
      { label: 'Writing a Ratio', problem: 'Write the ratio of dogs to cats.', steps: ['Identify: 4 dogs compared to 3 cats', 'Dogs are named first — write 4 first', '4:3 · 4 to 3 · 4/3', '"For every 4 dogs there are 3 cats."'], answer: '4:3 (also written 4 to 3 or 4/3)' },
      { label: 'Part-to-Whole', problem: '2 red, 5 blue — red to total', steps: ['Total = 2 + 5 = 7', 'Red to total: 2 out of 7', '2:7 · 2 to 7 · 2/7', 'Part-to-whole — total is included.'], answer: '2:7' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Write the first quantity NAMED first — the word order determines the ratio order. Second: Part-to-whole uses the TOTAL of all groups combined, not just the other part.'
  },
  '6.RP.A.2': {
    ccss: '6.RP.A.2', slug: '6-rp-a-2-unit-rate-concept',
    title: 'Unit Rate Concept', grade: '6', strand: 'RP', sheets: [5],
    explanation: [
      'At this standard, students understand unit rate as a ratio with denominator 1, compute unit rates by dividing, and use rate language to describe unit rates in real-world contexts.',
      'The anchor students hold onto: Divide the first quantity by the second — unit rate denominator is always 1.',
      'Unit rate (6.RP.A.2) bridges directly to applying ratio reasoning in tables, graphs, and equations (6.RP.A.3).',
    ],
    examples: [
      { label: 'Unit Rate', problem: '$3.60 earned in 4 hours', steps: ['Identify: $3.60 · 4 hours', 'Divide first ÷ second: $3.60 ÷ 4 = $0.90', 'Unit rate: $0.90 per hour', '"The student earns $0.90 per hour."'], answer: '$0.90 per hour' },
      { label: 'Speed', problem: '150 miles in 3 hours', steps: ['Identify: 150 miles · 3 hours', 'Divide: 150 ÷ 3 = 50', 'Unit rate: 50 miles per hour', '"The car travels 50 miles per hour."'], answer: '50 miles per hour' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Always divide first ÷ second. 120 miles in 3 hours → 120 ÷ 3 = 40 mph. Second: Always label the unit rate with its units. The units tell what each 1 of represents.'
  },
  '6.RP.A.3': {
    ccss: '6.RP.A.3', slug: '6-rp-a-3-ratio-reasoning-application',
    title: 'Ratio Reasoning Application', grade: '6', strand: 'RP', sheets: [6],
    explanation: [
      'At this standard, students use equivalent ratio tables to find missing values and compare ratios, apply percent as a rate per 100 to find parts and wholes, and convert measurement units using ratio reasoning.',
      'The anchor students hold onto: Multiply or divide BOTH quantities by the same scale factor to create equivalent ratios.',
      'Ratio and rate reasoning (6.RP.A.3) bridges to proportional relationships (7.RP.A), scale problems, and percent applications in 7th grade.',
    ],
    examples: [
      { label: 'Ratio Table', problem: 'Ratio table: 2 lemons : 3 cups.', steps: ['Known ratio: 2 lemons : 3 cups', '4 lemons: x2 → 3 x 2 = 6 cups', '6 lemons: x3 → 3 x 3 = 9 cups', '8 lemons: x4 → 3 x 4 = 12 cups'], answer: '4 lemons → 6 cups · 6 lemons → 9 cups · 8 lemons → 12 cups' },
      { label: 'Percent', problem: 'Find 30% of 60.', steps: ['Write percent as a fraction: 30/100', 'Multiply by the whole: 30/100 x 60', '(30 x 60) / 100 = 1800 / 100 = 18', '30% of 60 = 18'], answer: '18' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Multiply BOTH terms by 4: 2 x 4 = 8, 3 x 4 = 12. Adding changes the ratio relationship. Second: Percent means per 100: write 30/100, then multiply by the whole: 30/100 x 60 = 18.'
  },
  '6.SP.A.1': {
    ccss: '6.SP.A.1', slug: '6-sp-a-1-statistical-questions',
    title: 'Statistical Questions', grade: '6', strand: 'SP', sheets: [7],
    explanation: [
      'At this standard, students recognize statistical questions as those that anticipate variability in data, distinguish them from non-statistical questions with a single answer, explain why the answers vary, and generate their own statistical questions for real-world contexts.',
      'The anchor students hold onto: If the answers VARY, the question is statistical. If there is only ONE answer, it is not.',
      'Recognizing statistical questions sets up describing distributions (6.SP.A.2) and choosing measures of center and variability (6.SP.A.3).',
    ],
    examples: [
      { label: 'Not Statistical', problem: 'Is "How old am I?" statistical?', steps: ['Data collected: one person\'s age', 'My age is a single, fixed number', 'Only one answer → no variability', 'NOT a statistical question'], answer: 'Not statistical — only one answer' },
      { label: 'Statistical', problem: 'Classmates\' ages — stat or not?', steps: ['Data collected: every student\'s age', 'Students have many different ages', 'Answers vary → variability exists', 'YES — a statistical question'], answer: 'Statistical — ages vary across students' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: A question is statistical only when answers VARY across a group — not just any data. Second: Class size is one fixed number — variability (different answers), not group size, makes a question statistical.'
  },
  '6.SP.A.2': {
    ccss: '6.SP.A.2', slug: '6-sp-a-2-understanding-distributions',
    title: 'Understanding Distributions', grade: '6', strand: 'SP', sheets: [8],
    explanation: [
      'At this standard, students understand that data collected to answer a statistical question form a distribution, and will describe that distribution three ways: its center (where values cluster), its spread (from lowest to highest), and its overall shape (symmetric, skewed, uniform, with peaks, gaps, or outliers).',
      'The anchor students hold onto: Describe any distribution three ways: CENTER (where values cluster), SPREAD (lowest to highest), and SHAPE (symmetric, skewed, peaks, gaps, outliers).',
      'Describing a distribution by center, spread, and shape sets up choosing and computing measures of center and variability (6.SP.A.3).',
    ],
    examples: [
      { label: 'Center', problem: 'Dot plot peaks at 2. Center?', steps: ['Where data clusters = center', 'Tallest stack of dots is at 2', 'Most students own about 2 pets', 'Center is 2 — typical value'], answer: 'Center is 2 — the typical value' },
      { label: 'Spread', problem: 'Ages dot plot: 9 to 14. Spread?', steps: ['Spread = lowest to highest', 'Lowest age is 9, highest is 14', 'Values reach from 9 to 14', 'Spread: 9 to 14 (range of 5)'], answer: 'Spread: 9 to 14 (range of 5)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Skew is named for the TAIL direction — tail pointing right = skewed right. Second: Center and spread are different features — spread is the range from lowest to highest, regardless of what the center is.'
  },
  '6.SP.A.3': {
    ccss: '6.SP.A.3', slug: '6-sp-a-3-center-vs-variability',
    title: 'Center vs Variability', grade: '6', strand: 'SP', sheets: [10],
    explanation: [
      'At this standard, students find and compare two kinds of summary numbers: a measure of center (mean or median — the typical value) and a measure of variation (range — the spread). Students recognize that each is a single number summarizing the whole set and that center and variation answer different questions.',
      'The anchor students hold onto: Find the CENTER with the mean or median (one typical number). Find the VARIATION with the range (one spread number).',
      'Finding center and variation prepares students to compare data displays and to compute measures like the IQR and mean absolute deviation (6.SP.B.4 and 6.SP.B.5).',
    ],
    examples: [
      { label: 'Mean (center)', problem: 'Mean of 4, 6, 8, 10, 12.', steps: ['Add: 4+6+8+10+12 = 40', 'Count the values: 5', 'Divide: 40 ÷ 5 = 8', 'Mean = 8 (one typical number)'], answer: 'Mean = 8' },
      { label: 'Range (variation)', problem: 'Range of 5, 8, 11, 14, 20.', steps: ['Range = highest − lowest', 'Highest = 20, lowest = 5', '20 − 5 = 15', 'Range = 15 (one spread number)'], answer: 'Range = 15' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Equal means do not guarantee equal spread — always check the range to assess variation. Second: The range measures variation (spread), not center — it tells how spread out, not what is typical.'
  },
  '6.SP.B.4': {
    ccss: '6.SP.B.4', slug: '6-sp-b-4-data-displays-dot-histogram-box-plots',
    title: 'Data Displays: Dot/Histogram/Box Plots', grade: '6', strand: 'SP', sheets: [29],
    explanation: [
      'At this standard, students read and interpret three types of numerical data displays: a dot plot, which stacks one dot for each value; a histogram, which groups values into equal intervals shown as touching bars whose height is the count; and a box plot, which marks the five-number summary (minimum, first quartile, median, third quartile, maximum). Students read counts, intervals, and summary values directly from each display.',
      'The anchor students hold onto: Match the display to the data: a dot plot for exact values, a histogram for grouped intervals, a box plot for the five-number summary.',
      'Reading these displays prepares students to summarize numerical data with measures of center and variability, including the interquartile range and mean absolute deviation (6.SP.B.5).',
    ],
    examples: [
      { label: 'Histogram', problem: 'Counts: 4 in 0–9, 8 in 10–19.', steps: ['Equal intervals of width 10', 'Bar height = count for that interval', 'Tallest bar: 10–19 (8 people)', 'Bars touch; no gaps between them'], answer: 'Peak interval: 10–19' },
      { label: 'Box Plot', problem: 'Summary: 4, 7, 10, 14, 20.', steps: ['Whiskers: min 4 to max 20', 'Box: Q1 7 to Q3 14', 'Line inside box at median 10', 'Box holds the middle 50% of data'], answer: 'Median 10; box 7 to 14' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Each bar shows how many values are in that interval — add ALL bar heights to count total values. Second: Every section holds the same 25% of the data; a longer section means more SPREAD, not more points.'
  },
  '6.SP.B.5': {
    ccss: '6.SP.B.5', slug: '6-sp-b-5-numerical-data-summaries',
    title: 'Numerical Data Summaries', grade: '6', strand: 'SP', sheets: [30],
    explanation: [
      'Students summarize a numerical data set in context: they report the number of observations, describe the attribute measured and its units, and compute a measure of center (mean or median) together with a measure of variability — the interquartile range or the mean absolute deviation. Students relate the choice of center and spread to the shape of the distribution, using the median and IQR for skewed data and the mean and MAD for symmetric data.',
      'The anchor students hold onto: Pair a center with a spread: median with IQR (Q3 − Q1), or mean with MAD (the average absolute distance from the mean).',
      'Computing the IQR and MAD completes the 6th-grade statistics strand and prepares students to compare two populations using these summaries in 7th grade (7.SP.B.3, 7.SP.B.4).',
    ],
    examples: [
      { label: 'IQR', problem: 'Q1 = 20, Q3 = 40. Find IQR.', steps: ['IQR = Q3 − Q1', '= 40 − 20', '= 20'], answer: 'IQR = 20' },
      { label: 'MAD & Choose', problem: 'Symmetric data: 3, 5, 7, 9.', steps: ['Mean = 24 ÷ 4 = 6', 'Distances: 3, 1, 1, 3 → sum 8', 'MAD = 8 ÷ 4 = 2', 'Symmetric → mean & MAD'], answer: 'MAD = 2; use mean & MAD' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: IQR = Q3 − Q1. It measures the spread of the middle half, not the full range. Second: Outliers pull the mean. When data is skewed or has outliers, use median and IQR instead.'
  },
  '7.EE.A.1': {
    ccss: '7.EE.A.1', slug: '7-ee-a-1-like-terms-distributive',
    title: 'Combining Like Terms & the Distributive Property', grade: '7', strand: 'EE', sheets: [48, 49],
    explanation: [
      'The anchor students hold onto: Combine like terms by adding or subtracting their coefficients; the variable part stays the same. Keep unlike terms separate, and remember that x means 1x. Distribute by multiplying the outside factor by every term inside: a(b + c) = ab + ac. A negative factor flips each sign. To factor, pull out the greatest common factor: ab + ac = a(b + c).',
      'Combining like terms supports 7.EE.A.2 equivalent expressions and 7.EE.B.3–4 equations and inequalities — the first simplifying move on nearly every expression in Algebra 1.',
    ],
    examples: [
      { label: 'Same Variable', problem: 'Combine: 5x + 2x.', steps: ['Both terms have the variable part x.', 'Add the coefficients: 5 + 2 = 7.'], answer: '7x' },
      { label: 'With Subtraction', problem: 'Combine: 9y - 4y.', steps: ['Both terms have the same variable part: y.', 'Subtract the coefficients: 9 - 4 = 5.'], answer: '5y' },
      { label: 'With a Constant', problem: 'Combine: 3x + 5 + 2x.', steps: ['Like terms are 3x and 2x; the 5 is a constant.', 'Combine the x-terms: 3x + 2x = 5x; keep + 5.'], answer: '5x + 5' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Only combine same-variable terms; the 3 stays: 5x + 3. Second: x means 1x, so x + 4x = 1x + 4x = 5x.'
  },
  '7.EE.A.2': {
    ccss: '7.EE.A.2', slug: '7-ee-a-2-rewriting-expressions',
    title: 'Rewriting Expressions', grade: '7', strand: 'EE', sheets: [46],
    explanation: [
      'The anchor students hold onto: Combine like terms (same variable part), distribute the factor to every term inside parentheses, and remember that a means 1a. The rewritten form has the same value — only the form changes.',
      'Rewriting equivalent expressions supports 7.EE.B.3–4 multi-step equations and Algebra 1 simplifying. The percent-as-coefficient model (1.05a) underpins markup and growth in 7.RP.A.3.',
    ],
    examples: [
      { label: 'Like Terms', problem: 'Rewrite: 5x + 2x.', steps: ['Both terms have the same variable part: x.', 'Add the coefficients: 5 + 2 = 7.'], answer: '7x' },
      { label: 'Distribute', problem: 'Rewrite: 3(x + 4).', steps: ['Multiply 3 by each term inside.', '3 times x is 3x; 3 times 4 is 12.'], answer: '3x + 12' },
      { label: 'In Context', problem: 'Rewrite: a + 0.05a.', steps: ['a means 1a, so this is 1a + 0.05a.', 'Add the coefficients: 1 + 0.05 = 1.05.'], answer: '1.05a (a 5 percent increase)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Only combine same-variable terms. 3x and 4 are unlike. Second: Multiply the factor by EVERY term: 3(x + 4) = 3x + 12.'
  },
  '7.EE.B.3': {
    ccss: '7.EE.B.3', slug: '7-ee-b-3-multi-step-rational-problems',
    title: 'Multi-Step Rational Problems', grade: '7', strand: 'EE', sheets: [47],
    explanation: [
      'The anchor students hold onto: Set up each step in order. Use fractions, decimals, or integers in any form; convert as needed. Check that the answer is reasonable using estimation.',
      'Multi-step rational number fluency supports 7.EE.B.4 equation solving, where both sides may involve fractions or decimals, and builds toward proportional reasoning in 8th grade.',
    ],
    examples: [
      { label: 'Multi-Step Fractions', problem: 'Find: 3/4 + 2 × 1/3.', steps: ['Order of operations: multiply first. 2 × 1/3 = 2/3.', 'Add: 3/4 + 2/3. LCD = 12: 9/12 + 8/12 = 17/12.'], answer: '17/12 = 1 5/12' },
      { label: 'Decimals + Negatives', problem: '-3.5 + 2 × 1.25: what is it?', steps: ['Multiply first: 2 × 1.25 = 2.5.', 'Add: -3.5 + 2.5 = -1.'], answer: '-1' },
      { label: 'Reasonableness', problem: 'Is 1/3 of 11.7 close to 4?', steps: ['Estimate: 1/3 of 12 ≈ 4.', 'Exact: 11.7 ÷ 3 = 3.9.'], answer: 'Yes, 3.9 ≈ 4 (reasonable)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: A loss of 4.7 means adding -4.7, not +4.7. Restate: the value decreases by 4.7. Second: Regroup: 3 1/4 - 1 3/4 → rewrite 3 1/4 as 2 5/4, then subtract to get 1 2/4 = 1 1/2.'
  },
  '7.EE.B.4a': {
    ccss: '7.EE.B.4a', slug: '7-ee-b-4a-two-step-equations',
    title: 'Two-Step Equations', grade: '7', strand: 'EE', sheets: [67],
    explanation: [
      'The anchor students hold onto: Undo addition or subtraction first, then divide by the coefficient. For p(x + q) = r, distribute first or divide both sides by p. Always check by substituting your answer back.',
      'Two-step equations underlie multi-step equations, variables on both sides, and literal equations in Algebra 1. The form p(x + q) = r links the distributive property to multi-step solving.',
    ],
    examples: [
      { label: 'Standard Form', problem: 'Solve: 3x + 5 = 20.', steps: ['Subtract 5: 3x = 15.', 'Divide by 3: x = 5.', 'Check: 3(5) + 5 = 20.'], answer: 'x = 5' },
      { label: 'Distributive Form', problem: 'Solve: 2(x + 3) = 14.', steps: ['Distribute: 2x + 6 = 14.', 'Subtract 6: 2x = 8.', 'Divide by 2: x = 4.'], answer: 'x = 4' },
      { label: 'Word Problem', problem: 'Word problem: 4x + 8 = 32.', steps: ['A reader has 8 pages done and reads 4 per day.', 'She wants 32 pages total.', 'Subtract 8: 4x = 24.', 'Divide by 4: x = 6.', 'She needs 6 days.'], answer: 'x = 6 (6 days)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Undo + or - first, then divide to isolate x. Second: Multiply the factor by BOTH terms inside.'
  },
  '7.EE.B.4b': {
    ccss: '7.EE.B.4b', slug: '7-ee-b-4b-two-step-inequalities',
    title: 'Two-Step Inequalities', grade: '7', strand: 'EE', sheets: [45],
    explanation: [
      'The anchor students hold onto: Undo addition or subtraction first, then multiplication or division. Divide by a NEGATIVE — FLIP the sign. Graph: open circle for < or >; closed circle for ≤ or ≥.',
      'Two-step inequalities lead to multi-step and compound inequalities in Algebra 1 and graphing solution regions. The flip rule is foundational for linear inequalities in two variables.',
    ],
    examples: [
      { label: 'No Flip', problem: 'Solve and graph: 2x + 3 > 11.', steps: ['Subtract 3: 2x > 8.', 'Divide by 2: x > 4.', 'Graph: open circle at 4, shade right.'], answer: 'x > 4' },
      { label: 'Flip Required', problem: 'Solve and graph: -3x + 1 ≥ 10.', steps: ['Subtract 1: -3x ≥ 9.', 'Divide by -3 → FLIP the sign.', 'x ≤ -3.', 'Graph: closed circle at -3, shade left.'], answer: 'x ≤ -3' },
      { label: 'Word Problem', problem: 'Word problem: 5x + 15 ≥ 50.', steps: ['A student earns 5 pts per quiz, starts with 15 bonus pts.', 'She needs at least 50 pts total.', 'Subtract 15: 5x ≥ 35.', 'Divide by 5: x ≥ 7.', 'She needs at least 7 quizzes.'], answer: 'x ≥ 7 (at least 7 quizzes)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Divide by a negative — REVERSE the inequality sign. Second: x > n or ≥ n: shade right. x < n or ≤ n: shade left.'
  },
  '7.G.A.1': {
    ccss: '7.G.A.1', slug: '7-g-a-1-scale-drawings',
    title: 'Scale Drawings', grade: '7', strand: 'G', sheets: [42],
    explanation: [
      'At this standard, students use scale factors to find actual measurements, drawing measurements, and the scale itself.',
      'The anchor students hold onto: drawing × scale = actual. Rearrange: actual ÷ scale = drawing; actual ÷ drawing = scale.',
      'Scale factors return in 8th grade as dilations on the coordinate plane, where this same constant of proportionality maps a figure to a similar one with proportional side lengths.',
    ],
    examples: [
      { label: 'Find the Actual', problem: 'Find actual: 4×3 cm, 1 cm=2 m.', steps: ['Length: 4 cm × 2 = 8 m.', 'Width: 3 cm × 2 = 6 m.', 'Actual: 8 m × 6 m.', 'k = 200 (1:200 scale).'], answer: '8 m × 6 m' },
      { label: 'Find the Drawing', problem: 'Find drawing: 8×6 m, 1 cm=2 m.', steps: ['Length: 8 m ÷ 2 = 4 cm.', 'Width: 6 m ÷ 2 = 3 cm.', 'Drawing: 4 cm × 3 cm.', 'Same k = 200 thread.'], answer: '4 cm × 3 cm' },
      { label: 'Find the Scale', problem: 'Find scale: 4 cm → 8 m.', steps: ['Compare: 8 m ÷ 4 cm.', 'Reduce: 1 cm to 2 m.', 'Scale: 1 cm = 2 m.', 'k = 200 confirmed.'], answer: '1 cm = 2 m (k = 200)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Find sides first: 15 m × 10 m; area = 150 m². Second: Multiply: 6 × 4 = 24 m. drawing × scale = actual.'
  },
  '7.G.A.2': {
    ccss: '7.G.A.2', slug: '7-g-a-2-triangle-inequality',
    title: 'Triangle Inequality', grade: '7', strand: 'G', sheets: [44],
    explanation: [
      'The anchor students hold onto: Check ALL THREE pairs: a+b>c, a+c>b, and b+c>a. ALL must be strictly greater. Equality means a degenerate (flat) shape — not a triangle.',
      'The triangle inequality is a prerequisite for the Pythagorean theorem in 8.G.B.7 — students must confirm that given side lengths can form a valid triangle before applying the theorem.',
    ],
    examples: [
      { label: 'Can They Form a Triangle?', problem: 'Check: sides 4, 7, 5 — triangle?', steps: ['4 + 7 = 11 > 5. Pass.', '4 + 5 = 9 > 7. Pass.', '7 + 5 = 12 > 4. Pass.', 'All three pass — valid triangle.'], answer: 'Yes, these sides form a triangle.' },
      { label: 'Find the Range of the Third Side', problem: 'Given 3 and 8 — range of c?', steps: ['Lower bound: |8 - 3| = 5.', 'Upper bound: 3 + 8 = 11.', 'Range: 5 < c < 11.', 'c must be strictly between 5 and 11.'], answer: '5 < c < 11.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: All three pairs must pass — test a+b>c, a+c>b, AND b+c>a. Second: Equality means a flat, degenerate shape — the inequality must be STRICT.'
  },
  '7.G.A.3': {
    ccss: '7.G.A.3', slug: '7-g-a-3-cross-sections-of-3d-figures',
    title: 'Cross-Sections of 3D Figures', grade: '7', strand: 'G', sheets: [62],
    explanation: [
      'At this standard, students describe and identify the two-dimensional shape that results when a plane slices a three-dimensional figure, distinguishing how horizontal, vertical, and angled cuts produce different cross-sections.',
      'The anchor students hold onto: A cross-section is the 2D face exposed by a slice. Horizontal cut (parallel to base) usually matches the base shape. Vertical cut (perpendicular to base) often gives a different shape.',
      'Visualizing cross-sections builds the spatial reasoning students use in 8.G.C.9 for the volume of cylinders, cones, and spheres, and in high school geometry for solids of revolution.',
    ],
    examples: [
      { label: 'Prism, Horizontal', problem: 'Prism, horizontal slice', steps: ['A right rectangular prism is cut parallel to its base.', 'The slice exposes a face the same shape as the base.', 'The base is a rectangle, so the cross-section is a rectangle.'], answer: 'Rectangle' },
      { label: 'Pyramid, Vertical', problem: 'Pyramid, vertical slice', steps: ['A rectangular pyramid is cut down through its apex.', 'The slice runs from the top point to the base.', 'It exposes a triangle: point on top, base below.'], answer: 'Triangle' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The cut DIRECTION matters. A vertical slice of a cylinder is a rectangle, not a circle. A vertical slice of a rectangular pyramid is a triangle, not a rectangle. Always check horizontal vs vertical first. Second: A cross-section is always a flat 2D shape: rectangle, triangle, circle, square, or trapezoid. Never answer "cylinder" or "pyramid" — those are the solids, not the slices.'
  },
  '7.G.B.4': {
    ccss: '7.G.B.4', slug: '7-g-b-4-circumference-area-of-circles',
    title: 'Circumference & Area of Circles', grade: '7', strand: 'G', sheets: [61],
    explanation: [
      'At this standard, students apply the formulas for circumference (C=πd or C=2πr) and area (A=πr²) of a circle to solve real-world and mathematical problems, and identify common formula-application errors.',
      'The anchor students hold onto: Circumference: C=πd or C=2πr (distance around). Area: A=πr² (space inside). Always use radius in the area formula. If given d, find r=d/2 first.',
      'Circle formulas for circumference and area are foundational for 8.G.C.9, where students find surface area and volume of cylinders, cones, and spheres.',
    ],
    examples: [
      { label: 'Circumference', problem: 'd=8 cm, find C', steps: ['Choose formula: C=πd.', 'Substitute: C=π(8).', 'Calculate: C=3.14(8)=25.12 cm.'], answer: 'C=25.12 cm' },
      { label: 'Area', problem: 'r=5 cm, find A', steps: ['Choose formula: A=πr².', 'Substitute: A=π(5²)=π(25).', 'Calculate: A=3.14(25)=78.5 cm².'], answer: 'A=78.5 cm²' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The area formula A=πr² requires the RADIUS. For d=10, find r=5 first: A=π(5²)=π(25)=78.5, not π(100)=314. Using d gives an area 4 times too large. Second: The area formula has an EXPONENT: A=πr². Circumference is C=πd or C=2πr. Area has r SQUARED. Write both formulas on your reference card and check which you need.'
  },
  '7.G.B.5': {
    ccss: '7.G.B.5', slug: '7-g-b-5-angle-relationships',
    title: 'Angle Relationships', grade: '7', strand: 'G', sheets: [43],
    explanation: [
      'The anchor students hold onto: Vertical angles are EQUAL. Linear pair SUMS TO 180°. Complementary SUMS TO 90°. Identify the relationship, write the equation, solve for the unknown.',
      'Students need this skill to work with parallel lines cut by a transversal in 8.G.A.5, where vertical and supplementary relationships generalize to corresponding and alternate angle pairs.',
    ],
    examples: [
      { label: 'Vertical Angles', problem: 'Vertical: ∠1=30°. Find ∠3.', steps: ['Vertical angles are EQUAL.', '∠3 and ∠1 are vertical at O.', '∠3 = ∠1 = 30°.'], answer: '∠3 = 30°.' },
      { label: 'Linear Pair', problem: 'Linear pair: ∠1=30°. Find ∠2.', steps: ['Linear pair SUMS TO 180°.', '∠1 + ∠2 = 180°.', '30° + ∠2 = 180°.', '∠2 = 150°.'], answer: '∠2 = 150°.' },
      { label: 'Complementary', problem: 'OE⊥AB: ∠BOC=30°. Find ∠COE.', steps: ['∠BOE = 90° (right angle).', '∠BOC + x = 90°.', '30° + x = 90°.', 'x = 60°.'], answer: 'x = 60° (∠COE).' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Complementary = 90° (right angle). Supplementary = 180° (straight line). Identify the figure first. Second: Linear pair angles are on the same straight line — write the SUM equation: ∠1 + ∠2 = 180°.'
  },
  '7.G.B.6': {
    ccss: '7.G.B.6', slug: '7-g-b-6-composite-area-volume-surface-area',
    title: 'Composite Area, Volume & Surface Area', grade: '7', strand: 'G', sheets: [63],
    explanation: [
      'At this standard, students find the area of composite two-dimensional figures by decomposition, and the volume and surface area of solids built from right prisms, by breaking each figure into familiar shapes and combining the parts.',
      'The anchor students hold onto: Decompose into shapes you know, find each part, then ADD. Subtract any removed region. For volume, add the prism volumes; for surface area, add only the faces that are exposed.',
      'Decomposing composite figures prepares students for 8.G.C.9, the volume of cylinders, cones, and spheres, and the area and volume reasoning used throughout high school geometry.',
    ],
    examples: [
      { label: 'L-Shape Area', problem: 'L-shape: 8 by 6, notch 4 by 3', steps: ['Split the L into two rectangles.', 'Bottom rectangle: 8 x 3 = 24 square units.', 'Top rectangle: 4 x 3 = 12 square units.', 'Add: 24 + 12 = 36 square units.'], answer: '36 square units.' },
      { label: 'Prism Volume', problem: 'Two stacked boxes, find volume', steps: ['Volume of a prism = base area x height.', 'Lower box: 5 x 3 x 2 = 30 cubic units.', 'Upper box: 5 x 3 x 4 = 60 cubic units.', 'Add: 30 + 60 = 90 cubic units.'], answer: '90 cubic units.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Area is not perimeter. Decompose the figure into rectangles and triangles, use A = l x w and A = 1/2 b h on each piece, then add the AREAS together. Second: Where two solids meet, the touching faces are hidden and are NOT part of the surface area. Count only the faces you could see or touch from the outside.'
  },
  '7.NS.A.1a': {
    ccss: '7.NS.A.1a', slug: '7-ns-a-1a-additive-inverse-opposites',
    title: 'Additive Inverse & Opposites', grade: '7', strand: 'NS', sheets: [53],
    explanation: [
      'The anchor students hold onto: The additive inverse of any number a is −a. A number and its additive inverse are always the same distance from 0 on opposite sides of the number line, and their sum is always 0.',
      'You now know that a number and its opposite always sum to 0. The additive inverse is the key idea that makes integer addition with different signs work — next in the 7.NS.A.1 strand.',
    ],
    examples: [
      { label: 'Integers', problem: 'Find: additive inverse of −7.', steps: ['−7 is 7 units to the left of 0 on the number line.', 'Its opposite is +7 — same distance from 0, opposite side.', '(−7) + 7 = 0. The additive inverse of −7 is 7.'], answer: 'The additive inverse of −7 is 7.' },
      { label: 'Special Cases', problem: 'Find: additive inverse of 0.', steps: ['0 is at the origin of the number line.', '0 is equidistant from both sides — its own opposite.', '0 + 0 = 0. The additive inverse of 0 is 0.'], answer: 'The additive inverse of 0 is 0.' },
      { label: 'Real-World Context', problem: 'Temperature: −12 and +12.', steps: ['−12 and +12 are opposites: both 12 units from 0, on opposite sides.', '−12 is the additive inverse of +12 (and vice versa).', '(−12) + 12 = 0. Opposite temperatures combine to make 0.'], answer: '(−12) + 12 = 0; opposite quantities combine to make 0.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The additive inverse changes the sign. The additive inverse of −8 is +8, not −8, because (−8) + 8 = 0. Verify: if the sum is not 0, the inverse is wrong. Second: Additive inverses must sum to 0. (−3) + (−3) = −6, not 0. The additive inverse of −3 is +3, because (−3) + 3 = 0. Opposite signs, same distance from 0.'
  },
  '7.NS.A.1b': {
    ccss: '7.NS.A.1b', slug: '7-ns-a-1b-adding-integers',
    title: 'Adding Integers', grade: '7', strand: 'NS', sheets: [33],
    explanation: [
      'Students add integers with the same and different signs using absolute value reasoning (SUMS) and the number-line jump model, recognize that opposites sum to zero, and apply properties of operations as strategies for multi-addend sums in real-world contexts.',
      'The anchor students hold onto: SUMS: Same signs add · Unlike signs subtract · Magnitude keeps the sign · Sum of opposites is 0.',
      'Where this leads next, students will subtract integers by rewriting each difference as adding the opposite — the same number-line and sign reasoning you used here carries straight over to that skill.',
    ],
    examples: [
      { label: 'Same Signs', problem: '−4 + (−9)', steps: ['Same signs (both −)', 'Add: 4 + 9 = 13', 'Keep the sign: −', 'A: −13'], answer: '−13' },
      { label: 'Unlike Signs', problem: '−12 + 5', steps: ['Unlike signs', 'Subtract: 12 − 5 = 7', '|−12| > |5| → negative', 'A: −7'], answer: '−7' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Unlike signs subtract: 9−5=4; |−9|>|5| gives −4 Second: |−11| > |4|, so the answer must be negative: −11 + 4 = −7'
  },
  '7.NS.A.1c': {
    ccss: '7.NS.A.1c', slug: '7-ns-a-1c-subtracting-integers',
    title: 'Subtracting Integers', grade: '7', strand: 'NS', sheets: [34],
    explanation: [
      'Students subtract integers by rewriting every difference as adding the additive inverse (Keep–Change–Change), model the rewritten sum as a jump on the number line, and interpret the distance between two integers as the absolute value of their difference in real-world contexts.',
      'The anchor students hold onto: KCC: Keep the first number · Change subtraction to addition · Change the sign of the second — then use SUMS.',
      'Where this leads next, students will multiply integers, where the sign rules tighten into one pattern: same signs give a positive product, different signs give a negative one — fluency here makes that automatic.',
    ],
    examples: [
      { label: 'Subtract a Positive', problem: '5 − 8', steps: ['KCC: 5 + (−8)', 'Unlike signs: 8 − 5 = 3', '|−8| > |5| → negative', 'A: −3'], answer: '−3' },
      { label: 'Subtract a Negative', problem: '3 − (−5)', steps: ['KCC: 3 + (+5)', 'Same signs: add', '3 + 5 = 8', 'A: 8'], answer: '8' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Add the opposite — (−6) + 4 = −2 (Keep, Change, Change) Second: Change BOTH: 7 + 5 = 12 — keep, change, change.'
  },
  '7.NS.A.1d': {
    ccss: '7.NS.A.1d', slug: '7-ns-a-1d-adding-subtracting-rationals',
    title: 'Adding & Subtracting Rationals', grade: '7', strand: 'NS', sheets: [37],
    explanation: [
      'Students add and subtract positive and negative fractions, mixed numbers, and decimals by rewriting every subtraction as adding the additive inverse (Keep–Change–Change), applying the SUMS sign rules over a common denominator, representing sums and differences as jumps on the number line, and interpreting results in real-world contexts.',
      'The anchor students hold onto: See subtraction? KCC it: Keep the first number · Change − to + · Change the second sign. Then SUMS finishes — fractions get a common denominator first.',
    ],
    examples: [
      { label: 'Unlike Denominators', problem: '(−3/4) + 1/2', steps: ['LCD = 4: 1/2 = 2/4', 'Signs differ → 3/4 − 2/4 = 1/4', 'Larger value is negative → −1/4', 'A: −1/4'], answer: '−1/4' },
      { label: 'KCC a Subtraction', problem: '2/5 − 4/5', steps: ['KCC: 2/5 + (−4/5)', 'Signs differ → 4/5 − 2/5 = 2/5', 'Larger value is negative → −2/5', 'A: −2/5'], answer: '−2/5' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Denominators never add — find the LCD first: 3/12 + 8/12 = 11/12 Second: KCC changes BOTH signs: 3/5 + 1/5 = 4/5 — subtracting a negative ADDS'
  },
  '7.NS.A.2a': {
    ccss: '7.NS.A.2a', slug: '7-ns-a-2a-multiplying-integers',
    title: 'Multiplying Integers', grade: '7', strand: 'NS', sheets: [35],
    explanation: [
      'Students multiply integers by multiplying absolute values and applying the sign rules (same signs positive, different signs negative), model a positive count of negative groups as repeated jumps on the number line, justify why a negative times a negative is positive using number patterns, and interpret integer products in real-world contexts.',
      'The anchor students hold onto: MAPS: Multiply the absolute values · Ask if the signs match · Positive if same · Switch to negative if different.',
      'Where this leads next, students will divide integers using the very same sign rules you applied to multiplication, then extend both operations to all rational numbers across the rest of the strand.',
    ],
    examples: [
      { label: 'Different Signs', problem: '(−3) × 4', steps: ['3 × 4 = 12', 'Signs differ → negative', 'Four jumps of −3 → −12', 'A: −12'], answer: '−12' },
      { label: 'Same Signs', problem: '(−6) × (−4)', steps: ['6 × 4 = 24', 'Same signs → positive', 'A: 24'], answer: '24' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Same signs ALWAYS give a positive product: (−3) × (−7) = +21 Second: The ADDITION rule — products only ask if signs match: −28'
  },
  '7.NS.A.2b': {
    ccss: '7.NS.A.2b', slug: '7-ns-a-2b-dividing-integers',
    title: 'Dividing Integers', grade: '7', strand: 'NS', sheets: [36],
    explanation: [
      'Students divide integers by dividing absolute values and applying the sign rules (same signs positive, different signs negative), connect every quotient to its related multiplication fact, explain why a quotient of integers exists whenever the divisor is not zero and why division by zero is undefined, and interpret integer quotients in real-world contexts.',
      'The anchor students hold onto: MAPS works for division too: Multiply or DIVIDE the absolute values · Ask if the signs match · Positive if same · Switch to negative if different.',
    ],
    examples: [
      { label: 'Different Signs', problem: '(−42) ÷ 6', steps: ['42 ÷ 6 = 7', 'Signs differ → negative', 'Check: (−7) × 6 = −42', 'A: −7'], answer: '−7' },
      { label: 'Same Signs', problem: '(−24) ÷ (−8)', steps: ['24 ÷ 8 = 3', 'Same signs → positive', 'A: 3'], answer: '3' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Same signs ALWAYS give a positive quotient: (−42) ÷ (−6) = +7 Second: 0 ÷ 9 = 0, but 9 ÷ 0 is UNDEFINED — no number times 0 makes 9'
  },
  '7.NS.A.2c': {
    ccss: '7.NS.A.2c', slug: '7-ns-a-2c-multiplying-dividing-rationals',
    title: 'Multiplying & Dividing Rationals', grade: '7', strand: 'NS', sheets: [38],
    explanation: [
      'Students multiply positive and negative fractions, mixed numbers, and decimals by multiplying absolute values and applying the sign rules, divide rational numbers by rewriting every quotient as multiplication by the reciprocal (Keep–Change–Flip), explain why a quotient of integers with a nonzero divisor is a rational number and why the divisor can never be zero, and interpret products and quotients in real-world contexts.',
      'The anchor students hold onto: MAPS still rules the signs: Multiply or DIVIDE the absolute values · Ask if the signs match · Positive if same · Switch to negative if different. See division? KCF it first.',
    ],
    examples: [
      { label: 'Multiply Straight Across', problem: '(−2/3) × 3/5', steps: ['Multiply across: 2×3 = 6, 3×5 = 15', 'Signs differ → negative', '−6/15 = −2/5', 'A: −2/5'], answer: '−2/5' },
      { label: 'KCF a Division', problem: '(−5/6) ÷ 5/12', steps: ['KCF: (−5/6) × (12/5)', 'Multiply across: 60/30 = 2', 'Signs differ → negative', 'A: −2'], answer: '−2' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Convert first: 2 1/2 = 5/2, so 5/2 × 3 = 15/2 = 7 1/2 Second: KEEP the first — FLIP the divisor: (1/2) × (4/3) = 2/3'
  },
  '7.NS.A.2d': {
    ccss: '7.NS.A.2d', slug: '7-ns-a-2d-terminating-vs-repeating-decimals',
    title: 'Terminating vs Repeating Decimals', grade: '7', strand: 'NS', sheets: [54],
    explanation: [
      'Students convert rational numbers to decimal form using long division, recognize that the decimal form of a rational number either terminates in zeros or eventually repeats, record repeating decimals with bar notation, and move fluently among fraction, decimal, and percent names for the same value in numeric and real-world settings.',
      'The anchor students hold onto: DIVIDE to turn a fraction into a decimal: numerator ÷ denominator. CLASSIFY the result — it always terminates or repeats; a bar marks the repeating digits. SHIFT the point two places right for a percent.',
    ],
    examples: [
      { label: 'Terminating Decimal', problem: '3/8 → decimal → percent', steps: ['Divide: 3 ÷ 8 = 0.375', 'The division ends — terminating', 'Shift two right: 0.375 = 37.5%', 'A: 0.375 = 37.5%'], answer: '0.375 = 37.5%' },
      { label: 'Repeating Decimal', problem: '5/6 → decimal (bar notation)', steps: ['Divide: 5 ÷ 6 = 0.8333…', 'The 3 never stops — repeating', 'Write a bar over the repeating 3', 'A: 0.83 with a bar over the 3'], answer: '0.833… — bar over the 3' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Percent means per 100 — shift TWO places: 0.45 = 45% Second: 1 ÷ 3 never ends — bar the repeat: 0.333…'
  },
  '7.NS.A.3': {
    ccss: '7.NS.A.3', slug: '7-ns-a-3-real-world-rational-number-problems',
    title: 'Real-World Rational Number Problems', grade: '7', strand: 'NS', sheets: [55],
    explanation: [
      'The anchor students hold onto: Read the context, select the operation(s), and compute with rational numbers. A negative or fractional result can be correct — always interpret the answer in the context of the problem.',
      'All four rational number operations feed directly into proportional reasoning, multi-step equations, and geometry — nearly every 7th-grade strand builds on this computational foundation.',
    ],
    examples: [
      { label: 'Compute', problem: 'Temp: 2.5°F, drops 8.75°F.', steps: ['Temperature drops → select subtraction: 2.5 − 8.75.', '2.50 − 8.75 = −6.25 (borrow; negative because drop is larger).', 'Answer: −6.25°F. Negative result = below zero ✓'], answer: 'Final temperature: −6.25°F.' },
      { label: 'Multi-Step', problem: 'Lawn: $9/hr × 3.5 hr − $5.50.', steps: ['Step 1 — Multiply: $9 × 3.5 = $31.50 earned.', 'Step 2 — Subtract: $31.50 − $5.50 = $26.00.', 'Net earnings: $26.00 ✓'], answer: 'Net earnings: $26.00.' },
      { label: 'Assess', problem: 'Bill: $36.75 ÷ 3 people. Each?', steps: ['Estimate first: $36 ÷ 3 ≈ $12 per person.', 'Compute: $36.75 ÷ 3 = $12.25 per person.', 'Close to estimate → result is reasonable ✓'], answer: '$12.25 per person.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Rate × time = total distance or total amount. "Per hour for 2 hours" signals multiplication. Verify: 3/4 × 2 2/3 = 2 miles, not 3/4 + 2 2/3 = 3 5/12 miles. Second: A negative answer is correct when the situation calls for it: a drop below zero, a debt, a descent. Always connect the sign back to the context before writing the final answer.'
  },
  '7.RP.A.1': {
    ccss: '7.RP.A.1', slug: '7-rp-a-1-unit-rates',
    title: 'Unit Rates', grade: '7', strand: 'RP', sheets: [39],
    explanation: [
      'The anchor students hold onto: Divide the first quantity by the second so the second becomes 1, then label the unit. To divide by a fraction, multiply by its reciprocal. To compare, find each unit rate.',
      'A unit rate is the slope of a proportional relationship: the amount per one unit is exactly the constant of proportionality k in y = kx, which leads directly into 7.RP.A.2.',
    ],
    examples: [
      { label: 'Whole-Number Rate', problem: '180 miles in 4 hours: mph?', steps: ['Set up the rate: 180 miles over 4 hours.', 'Divide: 180 ÷ 4 = 45.'], answer: '45 miles per hour' },
      { label: 'Fraction Ratio', problem: '1/2 mile in 1/4 hour: mph?', steps: ['Divide the fractions: 1/2 ÷ 1/4.', 'Multiply by the reciprocal: 1/2 × 4 = 2.'], answer: '2 miles per hour' },
      { label: 'Compare Rates', problem: '60 mi/3 hr vs 80 mi/5 hr?', steps: ['First rate: 60 ÷ 3 = 20.', 'Second rate: 80 ÷ 5 = 16.'], answer: 'First is faster (20 > 16)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Divide first ÷ second: 180 miles ÷ 4 hours = 45 mph, not 4 ÷ 180. Second: Divide all the way: 180:4 becomes 45:1, so the unit rate is 45.'
  },
  '7.RP.A.2': {
    ccss: '7.RP.A.2', slug: '7-rp-a-2-constant-of-proportionality',
    title: 'Constant of Proportionality', grade: '7', strand: 'RP', sheets: [40],
    explanation: [
      'Students identify the constant of proportionality k from tables, graphs, equations, and verbal descriptions, represent proportional relationships with equations of the form y = kx, and interpret points on the graph of a proportional relationship in terms of the situation, including the meaning of the points (0, 0) and (1, k).',
      'The anchor students hold onto: RATIO: divide y by x for each pair. CONSTANT: that shared value is k. EQUATION: write y = kx. INTERPRET: the graph passes through (0, 0), and the point (1, k) shows the constant.',
      'The constant k is the unit rate for one x. Next you apply proportional reasoning to percent problems in 7.RP.A.3, and in 8th grade this same k becomes the slope of a line.',
    ],
    examples: [
      { label: 'Find k from a Table', problem: 'Find k: (2, 6), (4, 12), (5, 15)', steps: ['Ratio: 6 ÷ 2 = 3, 12 ÷ 4 = 3, 15 ÷ 5 = 3', 'Same ratio every pair — k = 3', 'Equation: y = 3x', 'A: k = 3, y = 3x'], answer: 'k = 3, y = 3x' },
      { label: 'Find k from Words', problem: 'A plant grows 5 cm every 2 days', steps: ['Ratio: k = y ÷ x = 5 ÷ 2 = 2.5', 'Constant: 2.5 cm of growth per day', 'Equation: y = 2.5x', 'A: k = 2.5, y = 2.5x'], answer: 'k = 2.5, y = 2.5x' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: k = y ÷ x — divide the y-value by the x-value Second: Proportions multiply: y is always k times x'
  },
  '7.RP.A.3': {
    ccss: '7.RP.A.3', slug: '7-rp-a-3-percent-problems',
    title: 'Percent Problems', grade: '7', strand: 'RP', sheets: [41],
    explanation: [
      'The anchor students hold onto: Change the percent to a decimal, then multiply by the whole. For an increase multiply by 1 plus the rate; for a decrease, 1 minus the rate. Percent change divides by the ORIGINAL amount.',
      'The new amount = whole times (1 plus or minus the rate) idea becomes percent-as-coefficient work in 7.EE.A.2, and percent reasoning carries forward into consumer math and scaling.',
    ],
    examples: [
      { label: 'Percent Of', problem: 'Find 30% of 80.', steps: ['Change the percent to a decimal: 30% = 0.30.', 'Multiply by the whole: 0.30 × 80 = 24.'], answer: '24' },
      { label: 'Increase', problem: 'Increase 50 by 20%.', steps: ['A 20 percent increase multiplies by 1.20.', '50 × 1.20 = 60.'], answer: '60' },
      { label: 'Percent Change', problem: 'From 40 to 50: % change?', steps: ['Find the change: 50 - 40 = 10.', 'Divide by the original: 10 ÷ 40 = 0.25.'], answer: '25% increase' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Convert first: 25% = 0.25, then 0.25 × 80 = 20. Second: Increase means original + change, or just × (1 + rate).'
  },
  '7.SP.A.1': {
    ccss: '7.SP.A.1', slug: '7-sp-a-1-random-sampling',
    title: 'Random Sampling', grade: '7', strand: 'SP', sheets: [57],
    explanation: [
      'At this standard, students identify populations and samples, classify samples as random or biased, and evaluate whether inferences about a population are valid based on the sampling method used.',
      'The anchor students hold onto: A random sample gives every member of a population an equal chance of being selected; random samples tend to be representative, making inferences about the population valid.',
      'A valid random sample makes your inferences reliable — in 7.SP.A.2, you will use random sample data to draw inferences and make predictions about an entire population.',
    ],
    examples: [
      { label: 'Identify Population and Sample', problem: 'Lottery draw — 50 of 300 names.', steps: ['Population: all 300 students in the school.', '50 names drawn at random from a hat = the sample.', 'Every student had an equal chance of selection.'], answer: 'Population: all 300 students; Sample: 50 drawn' },
      { label: 'Random or Biased?', problem: 'First 20 at school dance.', steps: ['Early arrivers volunteered — not random selection.', 'This is a convenience sample (biased).', 'Inference about all students: NOT valid.'], answer: 'Biased — not a valid inference' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Reliability depends on random selection, not just size. A large biased sample is still biased. Second: Only a random sample — where every member had an equal chance of selection — supports valid inferences.'
  },
  '7.SP.A.2': {
    ccss: '7.SP.A.2', slug: '7-sp-a-2-inferences-from-random-samples',
    title: 'Inferences from Random Samples', grade: '7', strand: 'SP', sheets: [58],
    explanation: [
      'At this standard, students use sample data to calculate statistics, draw inferences about a population, and use multiple samples to evaluate the variability and reliability of those inferences.',
      'The anchor students hold onto: Use sample data to estimate a population characteristic — but remember that different samples give different estimates, so inferences are predictions, not exact values.',
      'Drawing inferences from one population sets the stage for 7.SP.B.3 and B.4, where students compare two populations using measures of center and variability to evaluate differences.',
    ],
    examples: [
      { label: 'Calculate Sample Mean', problem: 'Scores: 80, 75, 90, 85, 70.', steps: ['Sum = 80 + 75 + 90 + 85 + 70 = 400.', 'Mean = 400 / 5 = 80.', 'Inference: we estimate the class average is about 80.'], answer: 'Sample mean = 80; we estimate the class average is about 80' },
      { label: 'Inference from Proportion', problem: '6 of 20 sampled prefer biking.', steps: ['6/20 = 30% prefer biking in the sample.', 'Population = 500 students.', '30% of 500: 0.30 x 500 = 150 students.'], answer: 'Estimate about 150 of 500 students prefer biking' },
      { label: 'Compare Two Samples', problem: 'A mean = 42. B mean = 38.', steps: ['Sample A range: 4. Sample B range: 18.', 'Both estimate the population mean near 40.', 'Sample A is more reliable — less variability.'], answer: 'Both infer mean is near 40; Sample A more reliable (less spread)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The sample mean estimates the population mean. Different samples give different means — the true population mean may vary slightly from any single sample. Second: Variability across samples is normal and expected. Average multiple sample means for the best estimate of the population.'
  },
  '7.SP.B.3': {
    ccss: '7.SP.B.3', slug: '7-sp-b-3-comparing-populations-informally',
    title: 'Comparing Populations Informally', grade: '7', strand: 'SP', sheets: [59],
    explanation: [
      'At this standard, students compare two numerical data distributions by describing the degree of visual overlap and by expressing the center difference as a multiple of the MAD.',
      'The anchor students hold onto: To compare distributions: find the center gap, then divide by the MAD. A ratio of 1 or less means much overlap. A ratio of 2 or more means the groups are clearly separated.',
      'Expressing center differences as MAD multiples leads to 7.SP.B.4, where students use center and variability measures to draw formal comparative inferences about two populations.',
    ],
    examples: [
      { label: 'Describe Visual Overlap', problem: 'A: 4,5,7,9,10 B: 5,6,8,10,11', steps: ['A range: 4 to 10. B range: 5 to 11.', 'Shared range: 5 to 10 — both sets have values here.', 'Overlap level: much overlap (centers only 1 apart).'], answer: 'Much overlap — A (4-10) and B (5-11) share nearly the same range' },
      { label: 'Find the MAD', problem: 'A: 4, 5, 7, 9, 10 (mean = 7)', steps: ['Deviations: |4-7|=3, |5-7|=2, |7-7|=0, |9-7|=2, |10-7|=3.', 'Sum of deviations = 3+2+0+2+3 = 10.', 'MAD = 10/5 = 2.'], answer: 'MAD = 10/5 = 2' },
      { label: 'Express Gap in MADs', problem: 'A mean=7, B mean=13, MAD=2.', steps: ['Center gap = 13 - 7 = 6.', 'MADs apart = 6 / 2 = 3.', 'The centers are 3 MADs apart — little overlap.'], answer: '6 / 2 = 3 MADs apart; little visual overlap' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The center gap must be measured in MAD units. A gap of 10 points means little if MAD is also 10, but signals clear separation if MAD is only 2. Always divide the center gap by the MAD. Second: Distributions can overlap visually yet still have very different centers. Always report BOTH the visual overlap description AND the MAD ratio for a complete comparison.'
  },
  '7.SP.B.4': {
    ccss: '7.SP.B.4', slug: '7-sp-b-4-comparing-populations-numerically',
    title: 'Comparing Populations Numerically', grade: '7', strand: 'SP', sheets: [60],
    explanation: [
      'At this standard, students use measures of center and variability from random sample data to draw informal comparative inferences about two populations, using precise inference language.',
      'The anchor students hold onto: Find center and spread for each sample. Express the center gap in MAD units. Then use both statistics together to draw an inference about which population is typically higher.',
      'Informal comparative inference with center and variability prepares students for 8.SP.A.1, where scatter plots and lines of best fit support predictions about bivariate data.',
    ],
    examples: [
      { label: 'MAD Ratio + Inference', problem: 'mean A=20, B=26, MAD=3 each', steps: ['Center gap = 26 − 20 = 6.', 'MAD ratio = 6 / 3 = 2 MADs apart → little overlap.', 'Population B is typically higher (based on samples).'], answer: '6/3 = 2 MADs apart; little overlap; Population B is typically higher' },
      { label: 'Write Full Inference', problem: 'A mean=40, B mean=52; 3 MADs', steps: ['3 MADs apart: clearly different; little to no overlap.', 'Population B has the higher center (mean=52 vs. 40).', '"Based on samples, Population B is typically higher than A."'], answer: 'Population B is typically higher (3 MADs; clearly different)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: An informal comparative inference says one population is TYPICALLY higher — not always. Overlapping distributions mean some members of the lower-center group may still score above members of the higher-center group. Use "typically" or "tends to be," never "always." Second: Both center AND variability are required. A center gap of 6 means very different things when MAD=2 (3 MADs — clearly different) vs. MAD=12 (0.5 MADs — much overlap). Always express the center gap in MAD units before drawing an inference.'
  },
  '7.SP.C.5': {
    ccss: '7.SP.C.5', slug: '7-sp-c-5-probability-scale-0-to-1',
    title: 'Probability Scale 0 to 1', grade: '7', strand: 'SP', sheets: [56],
    explanation: [
      'The anchor students hold onto: Every probability is from 0 to 1. Near 0 = unlikely, about 1/2 = equally likely, near 1 = likely. Same value: 1/2 = 0.5 = 50%.',
      'The 0-to-1 scale grounds #50 experimental and theoretical probability, where students compute the exact probabilities they here estimate and place on the likelihood line.',
    ],
    examples: [
      { label: 'Place It', problem: 'Place P = 1/4 on the scale.', steps: ['1/4 = 0.25, which is between 0 and 1/2.', 'It sits left of the middle, so the event is unlikely.'], answer: '0.25 — unlikely' },
      { label: 'Describe It', problem: 'Describe P(event) = 0.9.', steps: ['0.9 is very close to 1.', 'An event near 1 is likely (almost certain).'], answer: 'likely' },
      { label: 'Same Value', problem: 'Match: 1/2, 0.5, 50%.', steps: ['All three name the same point on the scale.', 'That point is the middle: equally likely.'], answer: 'all equally likely' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Compare each probability to the whole. Convert to decimals or a common form: 1/2 = 0.5 is greater than 2/5 = 0.4. Second: P = 0 means the event truly cannot happen, and no probability is ever above 1. Any value outside 0 to 1 is an error.'
  },
  '7.SP.C.6': {
    ccss: '7.SP.C.6', slug: '7-sp-c-6-experimental-theoretical-probability',
    title: 'Experimental & Theoretical Probability', grade: '7', strand: 'SP', sheets: [50],
    explanation: [
      'The anchor students hold onto: Experimental: P = favorable trials / total trials. Theoretical: P = favorable outcomes / total outcomes. More trials moves experimental probability closer to theoretical.',
      'Understanding long-run relative frequency leads directly into 7.SP.C.7 probability models, where theoretical probability is used to build and evaluate models of chance.',
    ],
    examples: [
      { label: 'Experimental Probability', problem: 'Red spun 14 out of 40 times.', steps: ['Identify favorable outcomes: 14 reds from the data.', 'Total trials: 40 spins.', 'P(red) = 14/40. Simplify: 7/20.'], answer: 'P(red) = 7/20' },
      { label: 'Theoretical Probability', problem: 'Bag: 3 red, 12 total marbles.', steps: ['Sample space: 12 equally likely outcomes.', 'Favorable outcomes: 3 red marbles.', 'P(red) = 3/12 = 1/4.'], answer: 'P(red) = 1/4' },
      { label: 'Predicting Outcomes', problem: 'P(red) = 1/4; 80 spins total.', steps: ['Use: expected = P × total trials.', 'Substitute: 1/4 × 80 = 20.'], answer: 'About 20 red results' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The denominator must be the TOTAL — all trials or all possible outcomes, not just the ones that did not occur. Second: Experimental probability reads from the actual data: count favorable trials and divide by total trials, regardless of the theoretical value.'
  },
  '7.SP.C.7': {
    ccss: '7.SP.C.7', slug: '7-sp-c-7-probability-models',
    title: 'Probability Models', grade: '7', strand: 'SP', sheets: [51],
    explanation: [
      'The anchor students hold onto: Uniform model: P = 1 / total outcomes for each outcome. Non-uniform model: P = observed frequency / total observations. In all models, the probabilities of every outcome must sum to 1.',
      'You have modeled probability for individual events. Next, you will calculate probabilities for compound events — two or more outcomes combined — using lists, tables, and tree diagrams.',
    ],
    examples: [
      { label: 'Uniform Probability Model', problem: 'Spinner: 8 sections, 2 red.', steps: ['Sample space: 8 equal sections.', 'Uniform model: each section has P = 1/8.', 'Favorable: 2 red. P(red) = 2/8 = 1/4.'], answer: 'P(red) = 1/4' },
      { label: 'Non-Uniform Model', problem: '20 spins: A=12, B=8.', steps: ['Total observations: 20 spins.', 'Assign: P(A) = 12/20 = 3/5. P(B) = 8/20 = 2/5.', 'Verify: 3/5 + 2/5 = 5/5 = 1. Valid model.'], answer: 'P(A) = 3/5, P(B) = 2/5' },
      { label: 'Compare & Explain', problem: 'Model P(A)=1/3; 9 of 24 spins.', steps: ['Model predicts: 1/3 × 24 = 8 expected.', 'Observed: 9 of 24 spins on A.', 'Compare: 9 vs. 8. Close — variation normal in small samples.'], answer: 'Expected: 8 · Observed: 9 · Variation expected.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Check whether the problem provides a uniform model (equal sections, fair coin/die) or observed data. If data is given, build a non-uniform model: P = frequency / total for each outcome. Second: A valid probability must be between 0 and 1. Divide each count by the total number of observations to find relative frequency, then use that as the probability.'
  },
  '7.SP.C.8': {
    ccss: '7.SP.C.8', slug: '7-sp-c-8-compound-events',
    title: 'Compound Events', grade: '7', strand: 'SP', sheets: [52],
    explanation: [
      'The anchor students hold onto: A compound event occurs when two or more simple events happen together. P(compound event) = number of favorable outcomes / total outcomes in the sample space.',
      'You can now find probabilities for compound events by building sample spaces. This thinking connects to statistical reasoning and simulation — tools you will use in 8th grade data analysis.',
    ],
    examples: [
      { label: 'Organized List', problem: 'Flip a coin and roll 1-3.', steps: ['Sample space: (H,1)(H,2)(H,3)(T,1)(T,2)(T,3) — 6 outcomes.', 'Favorable (H and 2): 1 outcome.', 'P(heads and 2) = 1/6.'], answer: 'P(heads and 2) = 1/6' },
      { label: 'Tree Diagram', problem: 'Spinner (R/B) and coin flip.', steps: ['Tree: (R,H)(R,T)(B,H)(B,T) — 4 outcomes.', 'Favorable (Red and Heads): 1 outcome.', 'P(Red and Heads) = 1/4.'], answer: 'P(Red and Heads) = 1/4' },
      { label: 'Without Replacement', problem: 'Pick 2 tiles; no replacement.', steps: ['Bag: Red, Blue, Yellow. Draw 2 without replacing.', 'Outcomes: (R,B)(R,Y)(B,R)(B,Y)(Y,R)(Y,B) — 6 total.', 'P(Red, then Blue) = 1/6.'], answer: 'P(Red then Blue) = 1/6' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Systematically list every combination: pair each first-event outcome with every second-event outcome. Total outcomes = (# first outcomes) x (# second outcomes). Count all paths before computing P. Second: When items are drawn without replacement, reduce the available outcomes for the second draw by 1. List the new sample space: fewer outcomes are available after the first item is removed.'
  },
  '8.EE.A.1': {
    ccss: '8.EE.A.1', slug: '8-ee-a-1-exponent-rules',
    title: 'Exponent Rules', grade: '8', strand: 'EE', sheets: [71, 72],
    explanation: [
      'At this standard, students simplify expressions with same-base powers by applying the product, quotient, power-of-a-power, and power-of-a-product rules — operating on the exponents while keeping the base unchanged — and will name the rule used in each step.',
      'The anchor students hold onto: Same base, four moves: PRODUCT adds the exponents; QUOTIENT subtracts them; POWER OF A POWER multiplies them; POWER OF A PRODUCT distributes to each factor. For any nonzero base: x⁰ = 1, and a negative exponent means reciprocal — x⁻ⁿ = 1/xⁿ. Rewriting with a positive exponent only moves the base; it never makes the value negative.',
      'Sets up negative and zero exponents — the same rules extend to powers like x⁰ and x⁻³ — and Algebra 1 polynomial multiplication and factoring.',
    ],
    examples: [
      { label: 'Product of Powers', problem: 'Simplify n⁵ · n².', steps: ['Same base n; the product rule applies.', 'Add the exponents: 5 + 2 = 7.', 'n⁵ · n² = n⁷.'], answer: 'n⁷' },
      { label: 'Quotient of Powers', problem: 'Simplify p⁸ ÷ p³.', steps: ['Same base p; the quotient rule applies.', 'Subtract the exponents: 8 − 3 = 5.', 'p⁸ ÷ p³ = p⁵.'], answer: 'p⁵' },
      { label: 'Power of a Power', problem: 'Simplify (c²)⁴.', steps: ['A power raised to another power.', 'Multiply the exponents: 2 · 4 = 8.', '(c²)⁴ = c⁸.'], answer: 'c⁸' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The product rule ADDS the exponents: x² · x³ = x⁵. Multiplying exponents is the power-of-a-power rule — a different situation. Second: Distributing only works over MULTIPLICATION: (xy)² = x²y². With addition you must expand: (x + y)² = x² + 2xy + y².'
  },
  '8.EE.A.2': {
    ccss: '8.EE.A.2', slug: '8-ee-a-2-square-cube-roots',
    title: 'Square & Cube Roots', grade: '8', strand: 'EE', sheets: [81],
    explanation: [
      'At this standard, students evaluate square roots of perfect squares and cube roots of perfect cubes, use radical symbols to write solutions to x² = p and x³ = p, and recognize that the root of a non-perfect power is irrational.',
      'The anchor students hold onto: Perfect squares give whole-number square roots and perfect cubes give whole-number cube roots. The root of a non-perfect number like √2 is irrational.',
      'Students will use these roots to interpret 8.NS.A.2 irrational approximations on a number line, and to classify the length outputs of 8.G.B.7-8 Pythagorean theorem problems.',
    ],
    examples: [
      { label: 'Perfect Square', problem: 'Solve x² = 49.', steps: ['Take the square root of both sides.', 'x = √49.', '7² = 49, so x = 7.'], answer: 'x = 7' },
      { label: 'Perfect Cube', problem: 'Solve x³ = 64.', steps: ['Take the cube root of both sides.', 'x = ∛64.', '4³ = 64, so x = 4.'], answer: 'x = 4' },
      { label: 'Irrational Root', problem: 'Solve x² = 2.', steps: ['Take the square root of both sides.', 'x = √2.', '√2 ≈ 1.414.. — irrational (never ends or repeats).'], answer: 'x = √2 (irrational)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: A square root is not half. √49 = 7 because 7² = 49. Second: Roots do not distribute. Add under the radical first: √(4+9) = √13 ≈ 3.61.'
  },
  '8.EE.A.3': {
    ccss: '8.EE.A.3', slug: '8-ee-a-3-scientific-notation-conversion',
    title: 'Scientific Notation Conversion', grade: '8', strand: 'EE', sheets: [70],
    explanation: [
      'At this standard, students convert between standard form and scientific notation for very large and very small numbers, using the direction of decimal movement to determine the sign and magnitude of the exponent.',
      'The anchor students hold onto: Standard → SN: move the decimal until the coefficient sits between 1 and 10; count places moved (left-move gives positive exponent, right-move gives negative).',
      'Sets up 8.EE.A.4 (Operations with Scientific Notation) by establishing fluent conversion in both directions — the prerequisite for adding, multiplying, and dividing in SN.',
    ],
    examples: [
      { label: 'Large → SN', problem: '47,000', steps: ['Move decimal 4 places left.', 'Coefficient: 4.7', '47,000 = 4.7 × 10⁴'], answer: '4.7 × 10⁴' },
      { label: 'Small → SN', problem: '0.00062', steps: ['Move decimal 4 places right.', 'Coefficient: 6.2', '0.00062 = 6.2 × 10⁻⁴'], answer: '6.2 × 10⁻⁴' },
      { label: 'SN → Standard', problem: '3.8 × 10⁵', steps: ['Exponent 5 is positive.', 'Move decimal 5 places right.', '3.8 × 10⁵ = 380,000'], answer: '380,000' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Count the number of places the decimal MOVES until one non-zero digit sits before it. That move count, not the zero count, is |n|. Second: A negative exponent means a SMALL positive number. 4.7 × 10⁻³ = 0.0047 — the negative tells which direction the decimal moves, not the sign of the result.'
  },
  '8.EE.A.4': {
    ccss: '8.EE.A.4', slug: '8-ee-a-4-operations-with-scientific-notation',
    title: 'Operations with Scientific Notation', grade: '8', strand: 'EE', sheets: [74],
    explanation: [
      'At this standard, students multiply, divide, add, and subtract numbers in scientific notation by operating on the coefficients and the powers of 10 separately, matching exponents before adding or subtracting, and renormalizing every result into 1 ≤ |c| < 10.',
      'The anchor students hold onto: Multiply/Divide: operate on the coefficients, then add or subtract the exponents. Add/Subtract: match the exponents first, then combine coefficients. Renormalize the result.',
      'Sets up Algebra 1 exponent rules and polynomial operations — the same coefficient-and-exponent decomposition reappears whenever like-base powers are multiplied or divided.',
    ],
    examples: [
      { label: 'Multiplication', problem: '(3 × 10⁴)(2 × 10³)', steps: ['Multiply coefficients: 3 · 2 = 6', 'Add exponents: 4 + 3 = 7', '(3 × 10⁴)(2 × 10³) = 6 × 10⁷'], answer: '6 × 10⁷' },
      { label: 'Division', problem: '(8 × 10⁹) ÷ (4 × 10²)', steps: ['Divide coefficients: 8 ÷ 4 = 2', 'Subtract exponents: 9 − 2 = 7', '(8 × 10⁹) ÷ (4 × 10²) = 2 × 10⁷'], answer: '2 × 10⁷' },
      { label: 'Add (Match First)', problem: '(4 × 10⁶) + (2 × 10⁵)', steps: ['Match exponents: 2 × 10⁵ = 0.2 × 10⁶', 'Add coefficients: 4 + 0.2 = 4.2', '(4 × 10⁶) + (2 × 10⁵) = 4.2 × 10⁶'], answer: '4.2 × 10⁶' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Add/subtract requires equal powers of 10 first. Rewrite 4 × 10³ as 0.04 × 10⁵, then add coefficients: 3.04 × 10⁵. Second: Renormalize: slide the decimal so 1 ≤ |c| < 10 and adjust the exponent. 30 × 10⁷ = 3.0 × 10⁸.'
  },
  '8.EE.B.5': {
    ccss: '8.EE.B.5', slug: '8-ee-b-5-proportional-relationships',
    title: 'Proportional Relationships', grade: '8', strand: 'EE', sheets: [79],
    explanation: [
      'The anchor students hold onto: To find k: pick any point (x, y) on the line — not the origin — and compute k = y ÷ x. To compare two relationships, the larger k means the steeper graph and the greater rate.',
      'Students extend proportional graphs to slope-intercept form y = mx + b in Slope-Intercept Form, then graph and compare equations of all forms in Graphing Linear Equations.',
    ],
    examples: [
      { label: 'Find k from an equation', problem: 'Find k for y = 6x.', steps: ['y = kx form: the coefficient of x is k.', 'Read off: k = 6.', 'Unit rate: 6 units of y per 1 unit of x.'], answer: 'k = 6; equation is y = 6x.' },
      { label: 'Compare two relationships', problem: 'Compare y = 4x and y = x.', steps: ['Read each k: first equation k = 4; second k = 1.', 'Compare: 4 > 1.', 'The larger k means a steeper line and greater rate.'], answer: 'y = 4x has the greater unit rate (k = 4 vs k = 1).' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: k = y / x: the output variable (y) is always the numerator. Divide y by x, not x by y. Second: Substitute x = 0: y = 2, not 0. The graph misses the origin — proportional requires y = 0 when x = 0.'
  },
  '8.EE.B.6': {
    ccss: '8.EE.B.6', slug: '8-ee-b-6-slope-intercept-form',
    title: 'Slope-Intercept Form', grade: '8', strand: 'EE', sheets: [77],
    explanation: [
      'The anchor students hold onto: To graph y = mx + b: plot the y-intercept (0, b) first. From there, use the slope m as rise over run to find a second point. Draw the line through both points.',
      'Students use slope-intercept form to graph and compare linear functions in Graphing Linear Equations, then find intersections in Systems by Graphing.',
    ],
    examples: [
      { label: 'Graph y = 2x + 1', problem: 'Graph y = 2x + 1.', steps: ['Read off the form: m = 2; b = 1.', 'Plot the y-intercept (0, 1).', 'From (0, 1) rise 2, run 1 → (1, 3).', 'Draw a line through both points.'], answer: 'Slope 2; y-intercept (0, 1).' },
      { label: 'Graph y = −x + 4', problem: 'Graph y = −x + 4.', steps: ['Read off the form: m = −1; b = 4.', 'Plot the y-intercept (0, 4).', 'From (0, 4) drop 1, run 1 → (1, 3).', 'Both lines meet at P(1, 3).'], answer: 'Slope −1; y-intercept (0, 4).' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The y-intercept is always on the y-axis where x = 0. Plot (0, b), not (b, 0). Second: Slope = rise ÷ run: vertical change first, horizontal second.'
  },
  '8.EE.C.7a': {
    ccss: '8.EE.C.7a', slug: '8-ee-c-7a-one-none-or-infinite-solutions',
    title: 'One, None, or Infinite Solutions', grade: '8', strand: 'EE', sheets: [76],
    explanation: [
      'At this standard, students classify the solution type of a linear equation in one variable — one solution, no solution, or infinitely many solutions — by solving or simplifying until variables cancel or a unique value is found.',
      'The anchor students hold onto: Solve normally. If variables cancel and the residual is TRUE (e.g. 5 = 5), infinite solutions; if FALSE (e.g. 3 = 7), no solution; otherwise x = a.',
      'Students need this for 8.EE.C.8 systems of linear equations — systems can have one solution (intersecting), no solution (parallel lines), or infinitely many (coincident lines).',
    ],
    examples: [
      { label: 'One Solution', problem: '5x − 3 = 2x + 9', steps: ['Subtract 2x: 3x − 3 = 9.', 'Add 3: 3x = 12.', 'Divide by 3: x = 4.', 'One solution: x = 4.'], answer: 'x = 4' },
      { label: 'No Solution', problem: '2x + 3 = 2x + 7', steps: ['Subtract 2x: 3 = 7.', '3 = 7 is FALSE.', 'No solution.'], answer: 'No solution' },
      { label: 'Infinitely Many', problem: '3(x + 2) = 3x + 6', steps: ['Distribute: 3x + 6 = 3x + 6.', 'Subtract 3x: 6 = 6.', '6 = 6 is TRUE.', 'Infinitely many solutions.'], answer: 'Infinitely many solutions' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: When variable terms cancel, there is no x to isolate. The remaining statement is 15 ≠ 14 (false), so the answer is No Solution — not x = 1. Second: Distribute to EVERY term inside: 3(x + 2) = 3x + 6, not 3x + 2. An incorrect distribution changes the solution type entirely.'
  },
  '8.EE.C.7b': {
    ccss: '8.EE.C.7b', slug: '8-ee-c-7b-solving-linear-equations',
    title: 'Solving Multi-Step Linear Equations', grade: '8', strand: 'EE', sheets: [65, 66, 75],
    explanation: [
      'At this standard, students solve linear equations with rational number coefficients — fractions and decimals — using LCD-clearing and reciprocal techniques, including equations requiring the distributive property.',
      'The anchor students hold onto: Simplify first. For fractions, multiply every term by the LCD to clear. For decimals, multiply by 10 or 100. Then use inverse operations. Step 1: Define the variable. Step 2: Write the equation. Step 3: Solve. Step 4: Check the answer in the original problem context. Whatever you do to one side, do to the other. Simplify each side FIRST (distribute, then combine), then apply inverse operations in reverse PEMDAS order.',
      'Rational-coefficient fluency feeds directly into 8.F.B.4 (writing and constructing linear functions) and 8.EE.C.8b (solving systems algebraically — next in this bundle).',
    ],
    examples: [
      { label: 'Fraction Coefficient', problem: 'Solve: (3/4)x + 2 = 5', steps: ['Subtract 2 from both sides: (3/4)x = 3.', 'Multiply by the reciprocal (4/3): x = 4.'], answer: 'x = 4' },
      { label: 'Decimal Coefficient', problem: 'Solve: 0.5x + 1.5 = 4', steps: ['Subtract 1.5 from both sides: 0.5x = 2.5.', 'Divide both sides by 0.5: x = 5.'], answer: 'x = 5' },
      { label: 'Distribute + Fraction', problem: 'Solve: (1/3)(x + 9) = 5', steps: ['Distribute 1/3: (1/3)x + 3 = 5.', 'Subtract 3: (1/3)x = 2.', 'Multiply by 3: x = 6.'], answer: 'x = 6' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Multiply EVERY term on both sides by the LCD or reciprocal. Second: The reciprocal of a/b is b/a — flip numerator and denominator to clear the coefficient.'
  },
  '8.EE.C.8+C.8b': {
    ccss: '8.EE.C.8+C.8b', slug: '8-ee-c-8-solving-systems',
    title: 'Solving Systems of Equations', grade: '8', strand: 'EE', sheets: [82, 83],
    explanation: [
      'At this standard, students solve systems of two linear equations using substitution: isolate, substitute, solve, and back-substitute to find the ordered-pair solution.',
      'The anchor students hold onto: Step 1: Solve one equation for one variable. Step 2: Substitute. Step 3: Solve. Step 4: Back-substitute to find the other variable. Step 1: Line up equations in standard form. Step 2: Multiply to match a pair of coefficients. Step 3: Add or subtract to eliminate. Step 4: Solve, then back-substitute.',
      'Students use this for 8.EE.C.8c real-world systems and for #83 Systems by Elimination — a second algebraic method that reaches the same intersection a different way.',
    ],
    examples: [
      { label: 'Already Isolated', problem: 'y = 2x − 1 ; 3x + y = 9', steps: ['Substitute y = 2x − 1 into eq 2.', '3x + (2x − 1) = 9 → 5x − 1 = 9', '5x = 10 → x = 2', 'Back-sub: y = 2(2) − 1 = 3'], answer: '(2, 3) → Q1' },
      { label: 'One-Step Isolate', problem: 'x + y = 2 ; 3x − y = −6', steps: ['Solve eq 1 for y: y = 2 − x.', 'Sub into eq 2: 3x − (2 − x) = −6', '4x − 2 = −6 → 4x = −4 → x = −1', 'Back-sub: y = 2 − (−1) = 3'], answer: '(−1, 3) → Q2' },
      { label: 'Strategic Choice', problem: '3x + y = −5 ; 2x − 3y = 4', steps: ['Isolate y in eq 1: y = −5 − 3x', 'Sub into eq 2: 2x − 3(−5 − 3x) = 4', '11x = −11 → x = −1', 'Back-sub: y = −5 − 3(−1) = −2'], answer: '(−1, −2) → Q3' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Always substitute the expression into the OTHER equation. Second: Wrap the substituted expression in parentheses, then distribute.'
  },
  '8.EE.C.8a': {
    ccss: '8.EE.C.8a', slug: '8-ee-c-8a-systems-by-graphing',
    title: 'Systems by Graphing', grade: '8', strand: 'EE', sheets: [80],
    explanation: [
      'At this standard, students solve a system of two linear equations by graphing both lines on the same coordinate plane, identify the intersection point as the ordered-pair solution, and recognize that parallel lines (same slope, different y-intercepts) indicate no solution.',
      'The anchor students hold onto: Graph both lines on the same coordinate plane. The intersection point is the solution. If the lines are parallel (same slope, different y-intercepts), the system has no solution.',
      'Students apply graphing intuition in Systems by Substitution and Systems by Elimination, where algebraic methods find the exact solution when graphing-by-eye is imprecise.',
    ],
    examples: [
      { label: 'Intersecting system', problem: 'Solve: y = x + 1, x + 2y = 8.', steps: ['Rewrite x + 2y = 8 as y = -1/2 x + 4.', 'Graph y = x + 1: y-int (0, 1), slope 1.', 'Graph y = -1/2 x + 4: y-int (0, 4), slope -1/2.', 'Lines meet at (2, 3).'], answer: 'Solution: (2, 3).' },
      { label: 'Parallel system (no solution)', problem: 'Identify: y = 2x+1 and y = 2x−3.', steps: ['Both equations have slope 2.', 'y-intercepts: 1 and -3 (different).', 'Same slope + different intercepts = parallel.', 'Parallel lines never intersect.'], answer: 'No solution.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The horizontal axis is x, so the x-coordinate always comes first: write (x, y). Second: Same slope + different y-intercepts = parallel lines = no solution. Check slopes first.'
  },
  '8.EE.C.8c': {
    ccss: '8.EE.C.8c', slug: '8-ee-c-8c-systems-word-problems',
    title: 'Systems Word Problems', grade: '8', strand: 'EE', sheets: [103],
    explanation: [
      'At this standard, students solve word problems involving two unknowns by defining variables, writing a system of two equations, solving by substitution or elimination, and interpreting the answer in context.',
      'The anchor students hold onto: Step 1: Define variables. Step 2: Write two equations (one per constraint). Step 3: Solve. Step 4: Interpret the answer in context.',
      'Systems word problems appear throughout algebra and standardized tests. Students apply this skill in Algebra 1, chemistry (mixture/dilution), and economics contexts.',
    ],
    examples: [
      { label: 'Sum & Difference', problem: 'Sum is 20; diff is 6.', steps: ['Let x = larger, y = smaller.', 'x + y = 20 ; x − y = 6.', 'Add: 2x = 26 → x = 13.', 'y = 20 − 13 = 7.'], answer: '13 and 7' },
      { label: 'Price Problem', problem: 'Total $13; juice $3 more.', steps: ['Let j = juice, w = water.', 'j + w = 13 ; j = w + 3.', 'Sub: (w + 3) + w = 13 → w = 5.', 'j = 5 + 3 = 8. Juice $8, water $5.'], answer: 'juice $8, water $5' },
      { label: 'Mixture Problem', problem: '10% and 40% make 25%, 60 mL.', steps: ['Let x = 10%, y = 40% solution.', 'x + y = 60 ; 0.10x + 0.40y = 15.', 'Sub x = 60−y: 6 + 0.30y = 15.', '0.30y = 9 → y = 30, x = 30.'], answer: '30 mL each' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Identify every condition stated in the problem — each independent condition becomes its own equation. Second: Write a complete sentence using the variable definitions to interpret each value after solving.'
  },
  '8.F.A.1': {
    ccss: '8.F.A.1', slug: '8-f-a-1-functions-definition',
    title: 'Functions Definition', grade: '8', strand: 'F', sheets: [73],
    explanation: [
      'At this standard, students determine whether a relation is a function using ordered pairs, tables, mapping diagrams, and graphs, applying the vertical line test to graphical representations and identifying when any input maps to more than one output.',
      'The anchor students hold onto: Scan inputs: if each input pairs with exactly one output, it IS a function. If any input has two different outputs (or a vertical line crosses the graph twice), it is NOT a function.',
      'Students apply the function definition in Comparing Functions (8.F.A.2) and Graphing Linear Equations (8.F.A.3), then build and interpret linear models in 8.F.B.4 and 8.F.B.5.',
    ],
    examples: [
      { label: 'Function (ordered pairs)', problem: 'Pairs: (1,2),(2,4),(3,6),(4,8).', steps: ['Scan inputs: 1, 2, 3, 4 — each appears once.', 'Each input has exactly one output.', 'YES — this is a function.'], answer: 'Function (y = 2x)' },
      { label: 'Not a Function (mapping)', problem: 'Map: 1→3, 2→5, 2→7, 3→9.', steps: ['Scan inputs: 2 appears with both 5 and 7.', 'Input 2 maps to two different outputs.', 'NO — this is NOT a function.'], answer: 'Not a function (input 2 → two outputs)' },
      { label: 'Function (graph / VLT)', problem: 'Graph: y = 2x − 1. Function?', steps: ['Draw a vertical line — it hits the graph once.', 'Each x-value produces exactly one y-value.', 'YES — linear graphs always pass the VLT.'], answer: 'Function (VLT passes — line hits once)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Outputs CAN repeat. The test is inputs only — each input must pair with exactly one output. Second: The input (x) is always the independent variable — the left column in a table or left side of a mapping.'
  },
  '8.F.A.2': {
    ccss: '8.F.A.2', slug: '8-f-a-2-comparing-functions',
    title: 'Comparing Functions', grade: '8', strand: 'F', sheets: [85],
    explanation: [
      'At this standard, students extract the rate of change (slope) and initial value (y-intercept) from functions shown as tables, equations, graphs, and verbal descriptions, then compare those properties across two functions given in different representations.',
      'The anchor students hold onto: Table: Δy÷Δx = slope; output at x=0 = y-int. Equation y=mx+b: m=slope, b=y-int. Graph: rise÷run = slope; y-axis crossing = y-int. Verbal: rate = slope, starting value = y-int.',
      'Students use comparison skills in 8.F.B.4 to construct linear functions from two points or a table, and in 8.F.B.5 to sketch graphs that match qualitative descriptions.',
    ],
    examples: [
      { label: 'Table vs Equation', problem: 'Table(m=3) vs y=2x+5. Rate?', steps: ['Table: x=0,1,2,3→y=1,4,7,10. Slope=(4−1)÷1=3.', 'Equation y=2x+5: slope m=2.', 'Compare: 3>2. Table has greater rate of change.'], answer: 'Table slope 3 > equation slope 2 — table wins.' },
      { label: 'Equation vs Graph', problem: 'Eq y=4x−1 vs graph(y-int=3).', steps: ['Equation y=4x−1: slope=4, y-int=−1.', 'Graph: slope=2, y-int=3 (crosses y-axis at 3).', 'Compare y-intercepts: 3>−1. Graph wins.'], answer: 'Graph y-int 3 > equation y-int −1 — graph wins.' },
      { label: 'Verbal vs Equation', problem: 'Verbal $50/hr vs y=40x+30.', steps: ['Verbal: rate $50/hr→slope=50; fee $20→y-int=20.', 'Equation y=40x+30: slope=40, y-int=30.', 'Compare: 50>40. Verbal has greater rate.'], answer: 'Verbal slope 50 > equation slope 40 — verbal wins.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Slope from a table = Δy÷Δx between any two rows. The value at x=1 is NOT the slope. Second: Extract slope from each form first — m in y=mx+b IS slope, but slope from a table requires Δy÷Δx.'
  },
  '8.F.A.3': {
    ccss: '8.F.A.3', slug: '8-f-a-3-graphing-linear-equations',
    title: 'Graphing Linear Equations', grade: '8', strand: 'F', sheets: [78],
    explanation: [
      'The anchor students hold onto: y = mx + b · m = slope (rise over run) · b = y-intercept · rewrite Ax + By = C as y = mx + b before graphing.',
      'Use the graph of y = mx + b to compare functions (8.F.A.2), write linear models from data (8.F.B.4), and solve systems visually (8.EE.C.8a).',
    ],
    examples: [
      { label: 'Graph y = 2x − 3', problem: 'Graph y = 2x − 3.', steps: ['Identify: m = 2, b = −3.', 'Plot the y-intercept (0, −3).', 'Rise 2, run 1: next point (1, −1).', 'Draw a line through both points.'], answer: 'Slope 2; y-intercept (0, −3).' },
      { label: 'Graph 2x + y = 4', problem: 'Graph 2x + y = 4.', steps: ['Rewrite: y = −2x + 4.', 'Identify: m = −2, b = 4.', 'Plot (0, 4); rise −2, run 1 → (1, 2).', 'Draw the line through both points.'], answer: 'Slope −2; y-intercept (0, 4).' },
      { label: 'Graph y = −2', problem: 'Graph y = −2.', steps: ['Recognize: m = 0 (horizontal line).', 'Every point has y-coordinate −2.', 'Plot (0, −2) and (3, −2).', 'Draw a horizontal line at y = −2.'], answer: 'Slope 0; every point has y = −2.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Always start at the y-intercept. Apply slope as rise first (up or down), then run (right). Second: The b in y = mx + b is the y-intercept. Begin at (0, b) on the y-axis, not where the line hits x.'
  },
  '8.F.B.4': {
    ccss: '8.F.B.4', slug: '8-f-b-4-constructing-linear-functions',
    title: 'Constructing Linear Functions', grade: '8', strand: 'F', sheets: [86],
    explanation: [
      'The anchor students hold onto: Two pts: m=(y2-y1)/(x2-x1); sub pt for b. Table: slope=dy/dx; b=y at x=0. Graph: rise/run=m; y-axis=b. Verbal: rate=m, start=b.',
      'Students apply construction skills in 8.F.B.5 to sketch and interpret qualitative graphs, and in 8.EE.B.5-6 to connect slope to proportional relationships and similar triangles.',
    ],
    examples: [
      { label: '— Two Points', problem: 'Two points: (1,5) and (3,11).', steps: ['Slope: m = (11-5) / (3-1) = 6/2 = 3.', 'Use (1,5): 5 = 3(1) + b → b = 2.', 'Function: y = 3x + 2.'], answer: 'y = 3x + 2 (m = 3, b = 2)' },
      { label: '— Table', problem: 'Table: x=0,1,2,3 / y=4,7,10,13.', steps: ['Slope: (7-4) / (1-0) = 3.', 'Y-int: y = 4 when x = 0 → b = 4.', 'Function: y = 3x + 4.'], answer: 'y = 3x + 4 (m = 3, b = 4)' },
      { label: '— Verbal', problem: 'Plumber: $25/hr, $40 flat fee.', steps: ['Rate = $25/hr → slope m = 25.', 'Starting fee = $40 → b = 40.', 'Function: y = 25x + 40.'], answer: 'y = 25x + 40 (m = 25, b = 40)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Slope is a CHANGE ratio: m = (y2-y1)/(x2-x1). Always subtract coordinates. Second: Only read b directly when x = 0 is confirmed; otherwise substitute a point and solve.'
  },
  '8.F.B.5': {
    ccss: '8.F.B.5', slug: '8-f-b-5-qualitative-graph-features',
    title: 'Qualitative Graph Features', grade: '8', strand: 'F', sheets: [87],
    explanation: [
      'The anchor students hold onto: Increasing: rises left to right. Decreasing: falls left to right. Linear: straight line. Nonlinear: curved. Turning point: where direction switches.',
      'Qualitative graph reading applies directly in 8.SP.A.1 and 8.SP.A.2 — students describe scatter plot trends as increasing, decreasing, linear, or nonlinear patterns.',
    ],
    examples: [
      { label: 'Describe the Graph', problem: 'Rise, peak, fall. Describe it.', steps: ['Left side: graph is increasing.', 'At the peak: turning point.', 'After the peak: decreasing.'], answer: 'Increases to a turning point; then decreases. Nonlinear.' },
      { label: 'Sketch from Words', problem: 'Sketch: slow rise, steep fall.', steps: ['Slowly uphill = increasing.', 'Quickly downhill = decreasing.', 'Sketch: gentle rise then sharp fall.'], answer: 'Gentle increase then steep decrease; one turning point.' },
      { label: 'Real-World Mixed', problem: 'Rises all morning, flat at noon.', steps: ['Rising all morning = increasing interval.', 'Stays flat = constant (neither).', 'Sketch: rise, then horizontal segment.'], answer: 'Increasing then constant; no turning point — plateau.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Use output language: the output value increases as the input increases — always describe what the output does. Second: A turning point is an interior direction change — where the graph switches from increasing to decreasing (or vice versa).'
  },
  '8.G.A.1': {
    ccss: '8.G.A.1', slug: '8-g-a-1-translations',
    title: 'Translations', grade: '8', strand: 'G', sheets: [89],
    explanation: [
      'The anchor students hold onto: For a translation by (dx, dy), every point (x, y) maps to (x + dx, y + dy). Image vertices take primed names: A maps to A-prime, B to B-prime.',
      'Students extend translation thinking into reflections, rotations, and dilations, then compose multiple rigid motions to prove congruence and similarity in the transformations strand.',
    ],
    examples: [
      { label: '— Translate a point', problem: 'Translate (1, 2) by (4, -3).', steps: ['Add dx to x: 1 + 4 = 5.', 'Add dy to y: 2 + (-3) = -1.'], answer: 'Image: (5, -1).' },
      { label: '— Translate a triangle', problem: 'Translate ABC by (2, 4).', steps: ['Apply (2, 4) to each vertex.', 'A\'(2, 4); B\'(5, 4); C\'(3, 6).'], answer: 'A\'(2, 4); B\'(5, 4); C\'(3, 6).' },
      { label: '— Find the vector', problem: 'A(1,3) to A\'(5,1). Find vector.', steps: ['dx = 5 - 1 = 4.', 'dy = 1 - 3 = -2.'], answer: 'Translation vector: (4, -2).' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: In (3, -2), dx = 3 moves right and dy = -2 moves DOWN. dx is horizontal; dy is vertical. Second: Translate each vertex individually using (dx, dy). All vertices shift the same way — image is congruent to the preimage.'
  },
  '8.G.A.2': {
    ccss: '8.G.A.2', slug: '8-g-a-2-reflections-congruence',
    title: 'Reflections & Congruence', grade: '8', strand: 'G', sheets: [90, 93],
    explanation: [
      'The anchor students hold onto: A reflection flips a figure across an axis. Each point and its image lie the same distance from the axis on opposite sides. Image vertices take primed names. Apply the first op to every preimage vertex, then apply the second op to that result. The image is named with double primes after a 2-op chain.',
      'Students extend reflection thinking into rotations (#91), dilations (#92), and compose multiple rigid motions in #93 Congruence through Transformations.',
    ],
    examples: [
      { label: 'Reflect a point — x-axis', problem: 'Reflect (3, 4) over the x-axis.', steps: ['Keep x; negate y.', '(3, 4) maps to (3, -4).'], answer: 'Image: (3, -4).' },
      { label: 'Reflect a triangle — y-axis', problem: 'Reflect △PQR over the y-axis.', steps: ['Negate x; keep y for each vertex.', 'P(3,2)→P\'(-3,2); Q(6,2)→Q\'(-6,2); R(4,5)→R\'(-4,5).'], answer: 'P\'(-3,2); Q\'(-6,2); R\'(-4,5).' },
      { label: 'Reflect a triangle — y = x', problem: 'Reflect △ABC over y = x.', steps: ['Swap x and y for each vertex.', 'A(1,5)→A\'(5,1); B(4,5)→B\'(5,4); C(2,8)→C\'(8,2).'], answer: 'A\'(5,1); B\'(5,4); C\'(8,2).' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: x-axis: negate y only. y-axis: negate x only. The axis name tells you which coordinate stays. Second: Reflection over y = x swaps coordinates only: (x, y) → (y, x). No negation.'
  },
  '8.G.A.3': {
    ccss: '8.G.A.3', slug: '8-g-a-3-rotations',
    title: 'Rotations', grade: '8', strand: 'G', sheets: [91],
    explanation: [
      'The anchor students hold onto: Rotate about the origin: 90° CCW uses (−y, x); 180° uses (−x, −y); 270° CCW uses (y, −x). CCW is the CCSS default unless stated otherwise.',
      'Students extend rotation thinking in Dilations, then compose multiple transformations in Congruence through Transformations.',
    ],
    examples: [
      { label: 'Rotate 90° CCW', problem: 'Rotate (3, 2) by 90° CCW.', steps: ['Rule: 90° CCW gives (-y, x).', 'Apply: (3, 2) gives (-2, 3).'], answer: '(-2, 3)' },
      { label: 'Rotate 180°', problem: 'Rotate point (4, 1) by 180°.', steps: ['Rule: 180° gives (-x, -y).', 'Apply: (4, 1) gives (-4, -1).'], answer: '(-4, -1)' },
      { label: 'Rotate 270° CCW', problem: 'Rotate (2, 5) by 270° CCW.', steps: ['Rule: 270° CCW gives (y, -x).', 'Apply: (2, 5) gives (5, -2).'], answer: '(5, -2)' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: CCW is the CCSS default. The 90° CCW rule is (-y, x), not (y, -x). Second: Remember: 90° CCW = (-y, x); 270° CCW = (y, -x). The signs flip between them.'
  },
  '8.G.A.4': {
    ccss: '8.G.A.4', slug: '8-g-a-4-dilations-similarity',
    title: 'Dilations & Similarity', grade: '8', strand: 'G', sheets: [92, 94],
    explanation: [
      'The anchor students hold onto: To dilate about the origin by scale factor k: apply (x, y) -> (kx, ky) to every vertex. If k > 1 the image enlarges; if 0 < k < 1 the image reduces. When a sequence of transformations includes a dilation (k ≠ 1), the image is similar to the preimage — same shape, different size.',
      'Students extend dilation thinking into congruence-through-transformations (#93), then compose dilations with rigid motions to establish similarity (#94 Similarity).',
    ],
    examples: [
      { label: 'Point dilation k=2', problem: 'Dilate (3, 4) by k=2; center O.', steps: ['Apply (x, y) -> (2x, 2y).', '(3, 4) -> (6, 8).'], answer: 'Image: (6, 8).' },
      { label: 'Triangle reduction k=1/2', problem: 'Dilate XYZ; k=1/2 about origin.', steps: ['Apply (x, y) -> (x/2, y/2) to each vertex.', 'X(4, 2) -> X\'(2, 1); Y(6, 8) -> Y\'(3, 4); Z(2, 6) -> Z\'(1, 3).'], answer: 'X\'(2, 1); Y\'(3, 4); Z\'(1, 3).' },
      { label: 'Dilation about (1, 1)', problem: 'Dilate PQR; k=2 about (1, 1).', steps: ['Apply (x,y) -> (1+2(x-1), 1+2(y-1)) for each vertex.', 'P(2, 2) -> P\'(3, 3); Q(4, 2) -> Q\'(7, 3); R(3, 4) -> R\'(5, 7).'], answer: 'P\'(3, 3); Q\'(7, 3); R\'(5, 7).' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The scale factor multiplies BOTH coordinates. The correct image is (6, 8). Second: Scale factor applies to distances, not areas. Each coordinate is multiplied by k, not k squared.'
  },
  '8.G.A.5': {
    ccss: '8.G.A.5', slug: '8-g-a-5-angle-relationships',
    title: 'Angle Relationships', grade: '8', strand: 'G', sheets: [95],
    explanation: [
      'The anchor students hold onto: Congruent pairs: corresponding · alternate interior · alternate exterior · vertical. Supplementary pairs: co-interior · linear pair (sum = 180°).',
      'Angle pair facts extend directly to #96 Pythagorean Theorem and to the angle-angle (AA) similarity criterion for triangles later in 8th grade.',
    ],
    examples: [
      { label: 'Corresponding angles', problem: 'Find ∠5; ℓ₁ ∥ ℓ₂, ∠1 = 55°.', steps: ['Corresponding pairs: same position at each intersection.', '∠1 and ∠5 are both upper-left at their intersections.'], answer: '∠5 = 55° (congruent).' },
      { label: 'Co-interior angles', problem: 'Find ∠6; ℓ₁ ∥ ℓ₂, ∠3 = 112°.', steps: ['∠3 and ∠6 are co-interior: same side of t, between the parallel lines.', '∠3 + ∠6 = 180°. 112° + ∠6 = 180°.'], answer: '∠6 = 68° (supplementary).' },
      { label: 'Vertical angles', problem: 'At P, find ∠3 if ∠1 = 55°.', steps: ['Vertical pairs form at each intersection (opposite rays).', '∠1 and ∠3 are vertical at P.'], answer: '∠3 = 55° (congruent).' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Co-interior pairs are SUPPLEMENTARY — they sum to 180°, not share a measure. Second: The named relationships only hold when ℓ₁ ∥ ℓ₂. Always verify parallelism (tick marks or stated) first.'
  },
  '8.G.B.6': {
    ccss: '8.G.B.6', slug: '8-g-b-6-converse-of-pythagorean-theorem',
    title: 'Converse of Pythagorean Theorem', grade: '8', strand: 'G', sheets: [88],
    explanation: [
      'The anchor students hold onto: Sort sides: a ≤ b ≤ c. Compute a²+b² and compare to c². Equal → right. Greater → acute. Less → obtuse.',
      'The converse underpins Pythagorean Distance on the Coordinate Plane and applies whenever right-angle verification appears in geometry proofs.',
    ],
    examples: [
      { label: '', problem: 'Explain the proof of a²+b²=c².', steps: ['Each side forms a square with area a², b², or c².', 'Leg-squares sum equals hyp-square: a²+b²=c².'], answer: 'The area of the two leg-squares always equals the hypotenuse-square.' },
      { label: '', problem: 'Sides 6, 8, 10: right triangle?', steps: ['Identify longest side: c = 10.', 'a²+b² = 6²+8² = 36+64 = 100 = 10².', '100 = 100 → right triangle.'], answer: 'Yes — 6, 8, 10 is a right triangle (6²+8²=10²).' },
      { label: '', problem: 'Classify: sides 5, 7, 9.', steps: ['Longest side: c = 9.', 'a²+b² = 5²+7² = 25+49 = 74; c² = 81.', '74 < 81 → a²+b² < c² → obtuse.'], answer: 'Obtuse triangle (a²+b² < c²).' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Sort the three sides first: a ≤ b ≤ c. Use only the two shorter sides as a and b. Second: Converse: if a²+b²=c², then right. If not equal, compare > or < c² to classify.'
  },
  '8.G.B.7': {
    ccss: '8.G.B.7', slug: '8-g-b-7-pythagorean-theorem',
    title: 'Pythagorean Theorem', grade: '8', strand: 'G', sheets: [96],
    explanation: [
      'The anchor students hold onto: a² + b² = c². To find c (hypotenuse): square the legs, add, take √. To find a missing leg: subtract the known squared values, then take √. Round with ≈ if irrational.',
      'Pythagorean Theorem side lengths power #97 Distance on the Coordinate Plane and extend into 3D diagonal problems in high school geometry and Algebra 1.',
    ],
    examples: [
      { label: '', problem: 'Legs 6, 8. Find hypotenuse c.', steps: ['Substitute: 6² + 8² = c².', '36 + 64 = 100 = c².', 'c = √100.'], answer: 'c = 10.' },
      { label: '', problem: 'Hyp 13, one leg 5. Find leg.', steps: ['Rearrange: leg = √(c² − known²).', '√(13² − 5²) = √(169 − 25).', '√144.'], answer: 'Missing leg = 12.' },
      { label: '', problem: 'Legs 3, 5. Find c, nearest 0.1.', steps: ['3² + 5² = c².', '9 + 25 = 34 = c².', 'c = √34.'], answer: 'c ≈ 5.8.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Square each leg first, then add. The formula is a² + b² = c², not (a + b)² = c². Second: Find the right angle first (∠ = 90°). The side directly across from it is always the hypotenuse c.'
  },
  '8.G.B.8': {
    ccss: '8.G.B.8', slug: '8-g-b-8-distance-on-coordinate-plane',
    title: 'Distance on Coordinate Plane', grade: '8', strand: 'G', sheets: [97],
    explanation: [
      'At this standard, students apply the Pythagorean Theorem to find the distance between two points on the coordinate plane by identifying and squaring the horizontal and vertical legs of a right triangle.',
      'The anchor students hold onto: Build a right triangle: horizontal leg = change in x, vertical leg = change in y. Then a² + b² = c² gives the distance c. Take √ at the end; round with ≈ if needed.',
      'Distance on the coordinate plane unlocks the Distance Formula in high school algebra, the equation of a circle, and vector magnitude in physics — all built on a² + b² = c².',
    ],
    examples: [
      { label: 'Anchor (6-8-10)', problem: 'Find: A(1, 2) to B(7, 10).', steps: ['Horizontal: 7 − 1 = 6. Vertical: 10 − 2 = 8.', '6² + 8² = c².', '36 + 64 = 100 = c².'], answer: 'c = √100 = 10.' },
      { label: 'Four quadrants', problem: 'Find: (−3, 1) to (5, 7).', steps: ['Horizontal: 5 − (−3) = 8. Vertical: 7 − 1 = 6.', '8² + 6² = c².', '64 + 36 = 100 = c².'], answer: 'c = √100 = 10.' },
      { label: 'Irrational distance', problem: 'Nearest tenth: (1, 1) to (4, 3).', steps: ['Horizontal: 4 − 1 = 3. Vertical: 3 − 1 = 2.', '3² + 2² = c².', '9 + 4 = 13 = c².'], answer: 'c = √13 ≈ 3.6.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Square each leg: a² + b² = c². Then take √ for the distance. Second: Always take √ at the end: c = √100 = 10, not 100.'
  },
  '8.G.C.9': {
    ccss: '8.G.C.9', slug: '8-g-c-9-volume-of-cones-cylinders-spheres',
    title: 'Volume of Cones, Cylinders, Spheres', grade: '8', strand: 'G', sheets: [98],
    explanation: [
      'At this standard, students identify and apply the volume formulas for cylinders (V=πr²h), cones (V=⅓πr²h), and spheres (V=4/3πr³) to find volumes in real-world and mathematical contexts.',
      'The anchor students hold onto: Cylinder: V = πr²h. Cone: V = ⅓πr²h (one-third of a cylinder). Sphere: V = 4/3πr³, where r is the radius (cubed for a sphere).',
      'These volume formulas close 8th-grade geometry and carry into high school surface area, composite solids, and applied measurement involving real-world containers, planets, and engineering.',
    ],
    examples: [
      { label: 'Cylinder volume', problem: 'Cylinder: r = 3 cm, h = 10 cm.', steps: ['Substitute into V = πr²h.', 'V = π · 3² · 10 = π · 9 · 10.', 'V = 90π.'], answer: 'V = 90π cm³.' },
      { label: 'Cone volume', problem: 'Cone: r = 6 in, h = 9 in.', steps: ['Substitute into V = ⅓πr²h.', 'V = ⅓ · π · 6² · 9 = ⅓ · 324π.', 'V = 108π.'], answer: 'V = 108π in³.' },
      { label: 'Sphere volume', problem: 'Sphere: r = 3 ft; π ≈ 3.14.', steps: ['Substitute into V = 4/3πr³.', 'V = 4/3 · π · 3³ = 4/3 · 27π = 36π.', 'V ≈ 36 · 3.14 ≈ 113.04.'], answer: 'V ≈ 113 ft³.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: V = 4/3πr³ uses r CUBED — multiply r by itself three times, not twice. Second: The cone formula is exactly one-third of the same-base cylinder formula.'
  },
  '8.NS.A.1': {
    ccss: '8.NS.A.1', slug: '8-ns-a-1-rational-vs-irrational-numbers',
    title: 'Rational vs Irrational Numbers', grade: '8', strand: 'NS', sheets: [68],
    explanation: [
      'At this standard, students classify a real number as rational or irrational by testing whether its decimal form terminates, repeats in a fixed block, or does neither.',
      'The anchor students hold onto: Look at the decimal form. If it TERMINATES or REPEATS in a fixed block, the number is RATIONAL. If it never ends and never repeats, it is IRRATIONAL.',
      'Students will need this skill to interpret outputs of 8.EE.A.2 square root and cube root operations, and to classify length values from 8.G.B.7-8 Pythagorean theorem applications.',
    ],
    examples: [
      { label: 'Rational (Terminating)', problem: 'Is 0.625 rational?', steps: ['Check the decimal: does it terminate or repeat?', 'It ends after 3 digits (terminates).', 'Terminating decimal → RATIONAL. (= 5/8)'], answer: 'Rational' },
      { label: 'Rational (Repeating)', problem: 'Is 0.4444.. rational?', steps: ['Check the decimal: does it terminate or repeat?', 'The digit 4 repeats forever (0.4444..).', 'Repeating decimal → RATIONAL. (= 4/9)'], answer: 'Rational' },
      { label: 'Irrational', problem: 'Is √7 rational?', steps: ['Check the decimal: does it terminate or repeat?', '√7 = 2.6457513.. never terminates, never repeats.', 'Non-terminating non-repeating → IRRATIONAL.'], answer: 'Irrational' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Check for a perfect square first: √16 = 4 and √0.25 = 0.5 are rational. Second: A decimal that ends, or has a fixed repeating block, is rational no matter how long.'
  },
  '8.NS.A.2': {
    ccss: '8.NS.A.2', slug: '8-ns-a-2-approximating-irrationals',
    title: 'Approximating Irrationals', grade: '8', strand: 'NS', sheets: [84],
    explanation: [
      'At this standard, students approximate irrational numbers as decimals, locate them on a number line between consecutive integers, and compare irrational values using decimal approximations — building the bridge from perfect-square root evaluation (8.EE.A.2) to number-line placement (8.NS.A.2).',
      'The anchor students hold onto: Find the two consecutive perfect squares bracketing the radicand; their roots are the integer bounds. Use proximity to the nearer perfect square to estimate one decimal.',
      'These approximations connect directly to 8.G.B.7 Pythagorean theorem outputs like √2 and √5, and give irrational equation solutions from 8.EE.A.2 their number-line meaning.',
    ],
    examples: [
      { label: 'Locate on Number Line', problem: 'Locate √7 on a number line.', steps: ['Find surrounding perfect squares: 4 < 7 < 9.', '√4 = 2 and √9 = 3, so √7 is between 2 and 3.', '7 is closer to 9 than to 4, so √7 ≈ 2.6.'], answer: '√7 ≈ 2.6 (between 2 and 3)' },
      { label: 'Estimate as Decimal', problem: 'Estimate √20 to one decimal.', steps: ['Find surrounding perfect squares: 16 < 20 < 25.', '√16 = 4 and √25 = 5, so √20 is between 4 and 5.', '20 is closer to 16 than to 25, so √20 ≈ 4.5.'], answer: '√20 ≈ 4.5 (between 4 and 5)' },
      { label: 'Compare Irrationals', problem: 'Which is greater: √6 or √8?', steps: ['√6: between √4=2 and √9=3 — √6 ≈ 2.4.', '√8: between √4=2 and √9=3 — √8 ≈ 2.8.', '2.8 > 2.4, so √8 > √6.'], answer: '√8 > √6' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: A square root is not half the value. Find the two perfect squares bracketing N, then take their roots. Second: 5 is closer to 4 than to 9, so √5 ≈ 2.2, not 2.5. Proximity to the nearer square determines the estimate.'
  },
  '8.SP.A.1': {
    ccss: '8.SP.A.1', slug: '8-sp-a-1-scatter-plots',
    title: 'Scatter Plots', grade: '8', strand: 'SP', sheets: [99],
    explanation: [
      'At this standard, students construct scatter plots from bivariate data and interpret patterns of association by identifying direction (positive, negative, or none), form (linear or nonlinear), and features such as clustering and outliers.',
      'The anchor students hold onto: Describe a scatter plot by its association type (positive, negative, or none) and its form (linear or nonlinear). Always check for clustering and outliers.',
      'In Lines of Best Fit (8.SP.A.2), students use scatter plot patterns from this skill to draw and assess linear models through the data.',
    ],
    examples: [
      { label: 'Positive Linear', problem: 'Hours practiced vs. free-throw %', steps: ['Direction: rises left to right → positive.', 'Form: roughly straight line → linear.', 'Association: positive linear association.'], answer: 'Positive linear association.' },
      { label: 'Negative Nonlinear', problem: 'Miles (x) vs. tread depth (y)', steps: ['Direction: drops left to right → negative.', 'Form: curve flattens at high x → nonlinear.', 'Association: negative nonlinear association.'], answer: 'Negative nonlinear association.' },
      { label: 'No Association', problem: 'Shoe size (x) vs. math score (y)', steps: ['No consistent rise or fall → no trend visible.', 'Form: cannot be determined — no pattern.', 'Association: no association.'], answer: 'No association.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: Spread = weak association, not no association. Look for any consistent rise or fall first. Second: Scatter plots show association only. Causation requires controlled experiments, not just correlation.'
  },
  '8.SP.A.2': {
    ccss: '8.SP.A.2', slug: '8-sp-a-2-lines-of-best-fit',
    title: 'Lines of Best Fit', grade: '8', strand: 'SP', sheets: [100],
    explanation: [
      'At this standard, students recognize when a linear association supports a line of best fit, describe correct placement through the center of the data cloud, and assess model fit by judging how tightly data points cluster around the line.',
      'The anchor students hold onto: A line of best fit is a straight line drawn through the middle of a linear scatter plot, minimizing overall distance to all points. Judge fit by how tightly points cluster around it.',
      'In Scatter Plot Slope & Intercept (8.SP.A.3), students extend this skill by interpreting the slope and y-intercept of the line of best fit in real-world context.',
    ],
    examples: [
      { label: 'Recognize Linear Association', problem: 'Should you fit a line here?', steps: ['Check direction: do points rise or fall consistently?', 'If yes (linear trend), a line of best fit is appropriate.', 'If the plot is curved or random, no line is needed.'], answer: 'Yes — a consistent linear trend supports a line of best fit.' },
      { label: 'Fit the Line', problem: 'Where should the trend line go?', steps: ['Draw ONE straight line through the center of the cloud.', 'Balance: roughly half the points above and half below.', 'The line does not need to pass through any data point.'], answer: 'Through the middle — about half the points above, half below.' },
      { label: 'Assess Model Fit', problem: 'Is this a strong or weak fit?', steps: ['Examine how closely points cluster around the trend line.', 'Tight cluster (small gaps) → strong model fit.', 'Loose scatter (large gaps) → weak model fit.'], answer: 'Strong fit: tight cluster. Weak fit: points spread far from the line.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: The line must balance ALL points — about half above and half below the entire cloud, not just the two endpoints. Second: Fit is judged by how tightly ALL points cluster around the line, not how many the line touches exactly.'
  },
  '8.SP.A.3': {
    ccss: '8.SP.A.3', slug: '8-sp-a-3-scatter-plot-slope-intercept',
    title: 'Scatter Plot Slope & Intercept', grade: '8', strand: 'SP', sheets: [102],
    explanation: [
      'At this standard, students interpret the slope and y-intercept of a trend line equation in real-world context, use the equation to make predictions, and evaluate when the y-intercept is or is not meaningful within the data range.',
      'The anchor students hold onto: Slope m: for each +1 x-unit, y increases or decreases by m. Y-intercept b: predicted y when x = 0. To predict: substitute the x-value into y = mx + b and solve for y.',
      'In Two-Way Tables (8.SP.A.4), students shift from bivariate measurement data to categorical data, using two-way tables and relative frequencies to explore patterns of association.',
    ],
    examples: [
      { label: 'Interpret the Slope', problem: 'What does the slope mean here?', steps: ['Locate m: slope = 1 (coefficient of x in y = x + 1).', 'Rate of change: for each +1 hr slept, focus score rises by 1.', 'Units: slope always carries y-unit per x-unit.'], answer: 'Slope = 1: each extra hour of sleep raises focus score by 1 point.' },
      { label: 'Interpret the y-Intercept', problem: 'What does the y-intercept mean?', steps: ['Locate b: y-intercept = 1 (constant in y = x + 1).', 'Y-intercept is the predicted y when x = 0.', 'Context: 0 hr sleep → predicted focus score of 1.'], answer: 'Y-intercept = 1: at 0 hours of sleep, predicted focus score is 1.' },
      { label: 'Predict Using the Equation', problem: 'What does y equal when x = 6?', steps: ['Write the equation: y = x + 1.', 'Substitute x = 6: y = 6 + 1.', 'Compute: y = 7.'], answer: 'y = 7: the model predicts a focus score of 7 after 6 hours of sleep.' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: In y = mx + b, m is always the coefficient of x (slope), and b is always the constant (y-intercept). Identify each by its position in the equation, not its value. Second: The y-intercept is a model prediction at x = 0. If x = 0 makes no real-world sense (for example, 0 years of experience), treat it as a mathematical value, not a useful prediction.'
  },
  '8.SP.A.4': {
    ccss: '8.SP.A.4', slug: '8-sp-a-4-two-way-tables',
    title: 'Two-Way Tables', grade: '8', strand: 'SP', sheets: [69],
    explanation: [
      'The anchor students hold onto: To classify a relative frequency, identify the denominator: grand total → Joint; row or column total → Marginal; one row or column total → Conditional.',
      'Students extend two-way analysis to numeric data in Scatter Plots and Lines of Best Fit (8.SP.A.1–3), using relative frequency reasoning as a foundation for bivariate data interpretation.',
    ],
    examples: [
      { label: 'Joint', problem: 'Find P(7th AND Bring): 8/50.', steps: ['Denominator = grand total = 50.', 'Cell count = 8 (7th AND Bring Lunch).', 'Joint = 8/50 = 0.16 = 16%.'], answer: 'Joint = 0.16' },
      { label: 'Marginal', problem: 'Find P(Bring Lunch): 20/50.', steps: ['Denominator = grand total = 50.', 'Row total = 20 (Bring Lunch overall).', 'Marginal = 20/50 = 0.40 = 40%.'], answer: 'Marginal = 0.40' },
      { label: 'Conditional', problem: 'P(Bring GIVEN 7th): 8/22.', steps: ['Denominator = 7th grade total = 22.', 'Cell count = 8 (7th AND Bring).', 'Conditional = 8/22 ≈ 0.36 = 36%.'], answer: 'Conditional ≈ 0.36' },
    ],
    tip: 'Head off the two predictable errors before they happen. First: When a question restricts to one category ("given" or "of those"), use that row or column total as the denominator, not the grand total. Second: The category named after "given" is always the denominator; the category named before "given" is the cell count numerator.'
  },
};

/* Per-standard mistake cards: misconception wrong->fix pairs, with a named
   error-analysis scenario attached as a "Try this" prompt where available.
   Keyed by clean CCSS leaf code. Generated from config data. */
const STD_ERRORS = {
  '6.EE.A.1': [
    { label: 'Mistake A', wrong: 'Adding or subtracting before multiplying or dividing when no parentheses are present.', fix: 'Apply ×/÷ left to right before +/− — multiply first, then add.', prompt: 'A student evaluates 4² = 4 × 2 = 8. Identify the error and give the correct evaluation.' },
    { label: 'Mistake B', wrong: 'Evaluating the exponent AFTER multiplying or using the base as a coefficient first.', fix: 'Exponents come before ×/÷ — resolve the power before multiplying.', prompt: 'A student evaluates 2⁵ = 25 by writing the base and exponent digits side by side. Identify the error and give the correct evaluation.' },
    { label: 'Mistake C', wrong: 'Student multiplies base × exponent: evaluates 4² as 4×2 = 8.', fix: 'The exponent counts repeated factors, not a multiplier. 4² = 4×4 = 16.', prompt: null },
    { label: 'Mistake D', wrong: 'Student assumes switching base and exponent never changes the value.', fix: '2³ = 8 but 3² = 9. Switching base and exponent usually changes the value.', prompt: null },
  ],
  '6.EE.A.2a': [
    { label: 'Mistake A', wrong: 'Student writes 3n for "the sum of n and 3" (confuses multiplication with addition).', fix: '3n means 3 × n. "The sum of n and 3" is n + 3.', prompt: 'A student writes 9 − n for "9 less than a number n." Identify the error and write the correct expression.' },
    { label: 'Mistake B', wrong: 'Student writes 8 − n for "8 less than n" (reverses subtraction order).', fix: '"Less than" reverses order: "8 less than n" = n − 8, not 8 − n.', prompt: 'A student writes 3n for "the sum of a number n and 3." Identify the error and write the correct expression.' },
  ],
  '6.EE.A.2b': [
    { label: 'Mistake A', wrong: 'Calling every number in an expression a coefficient.', fix: 'A coefficient multiplies a variable. In 5x + 8, the coefficient is 5; the 8 is a constant term.', prompt: 'A student names the coefficient in 9 + 2x. Student work: "The coefficient is 9." Identify the error and give the correct coefficient.' },
    { label: 'Mistake B', wrong: 'Calling all parts of any expression terms, even when the expression is a product.', fix: 'Terms are parts of a SUM. Parts of a PRODUCT are called factors. Find the main operation first.', prompt: 'A student counts the terms in 3(x + 4) + 7. Student work: "3 terms: 3, x, 7." Identify the error and give the correct term count.' },
  ],
  '6.EE.A.2c': [
    { label: 'Mistake A', wrong: 'Student adds before multiplying: evaluates 3n + 5 at n = 4 as 3(4 + 5) = 27.', fix: 'Order of operations: multiply FIRST. 3(4) + 5 = 12 + 5 = 17.', prompt: 'A student evaluates 2m + 6 at m = 5 and gets 22. Identify the error and find the correct value.' },
    { label: 'Mistake B', wrong: 'Student applies the exponent to the coefficient: evaluates 2n² at n = 4 as (2×4)² = 64.', fix: 'The exponent applies only to n. 2n² = 2(n²) = 2(4²) = 2(16) = 32.', prompt: 'A student claims n − 8 and 8 − n are equal when n = 10. Evaluate both and explain whether the student is correct.' },
  ],
  '6.EE.A.3': [
    { label: 'Mistake A', wrong: 'Student expands 4(n − 3) as 4n + 12 (loses the minus sign).', fix: 'The sign is part of the term: 4 × (−3) = −12. Correct result: 4n − 12.', prompt: 'A student expands 4(n + 5) and writes 4n + 5. Identify the error and give the correct expanded form.' },
    { label: 'Mistake B', wrong: 'Student only multiplies the first term: 3(n + 2) = 3n + 2.', fix: 'EVERY term inside gets multiplied: 3(n + 2) = 3n + 6. Never skip a term.', prompt: 'A student expands 4(n − 3) and writes 4n + 12. Identify the sign error and give the correct expanded form.' },
  ],
  '6.EE.A.3+A.4': [
    { label: 'Mistake A', wrong: 'Student combines 3n + 2 to get 5n (treats constant as a like term).', fix: '3n and 2 are NOT like terms — one has a variable, one is a constant. Answer stays 3n + 2.', prompt: 'A student simplifies 3n + 2 and writes 5n. Identify the error and give the correct simplified form.' },
    { label: 'Mistake B', wrong: 'Student says the coefficient of n is 0 and drops the variable term.', fix: 'When no number is written in front of a variable, the coefficient is 1, not 0. n = 1n.', prompt: 'A student simplifies 4n + 3 + 2n and writes 9n. Identify the error and find the correct answer.' },
  ],
  '6.EE.A.4': [
    { label: 'Mistake A', wrong: 'Thinking two expressions are equivalent because they give the same result for one value of x — equal for one value does not mean equivalent for all values.', fix: 'Equivalent means the same value for EVERY substitution. Test at least two values, or simplify both sides to the same form, to be certain.', prompt: 'Student work: 4(x + 3) = 4x + 3 Conclusion: 4(x + 3) and 4x + 3 are equivalent. The student above made an error. Find and fix the error. Then test with x = 1 to confirm your correction.' },
    { label: 'Mistake B', wrong: 'Only distributing to the first term: writing 4(x + 3) = 4x + 3 instead of 4x + 12.', fix: 'The factor multiplies EVERY term inside the parentheses: 4 × x AND 4 × 3 = 4x + 12. Distribute to all terms.', prompt: null },
  ],
  '6.EE.B.5+B.6': [
    { label: 'Mistake A', wrong: 'Writing 3 - n for "3 less than n" -- reversing the order of subtraction.', fix: '"3 less than n" subtracts 3 FROM n: write n - 3, not 3 - n.', prompt: 'Student work: "3 times a number equals 12" 3 + n = 12 (WRONG) A student wrote 3 + n = 12 for "3 times a number equals 12." Find and fix the error. Then test n = 4 to confirm your correction.' },
    { label: 'Mistake B', wrong: 'Substituting correctly but comparing only one side -- not checking that BOTH sides are equal.', fix: 'After substituting, simplify both sides separately, then compare: if they match, it IS a solution.', prompt: null },
  ],
  '6.EE.B.7': [
    { label: 'Mistake A', wrong: 'Student solves 6n = 48 by multiplying both sides by 6, getting n = 288.', fix: 'To undo multiplication, DIVIDE both sides: n = 48 ÷ 6 = 8. Use the inverse operation.', prompt: 'A student solves n + 7 = 20 and writes n = 27. Identify the error and give the correct solution.' },
    { label: 'Mistake B', wrong: 'Student solves n + 8 = 15 by adding 8 to both sides (same operation, not inverse).', fix: 'Use the INVERSE: subtract 8 from both sides — n = 15 − 8 = 7.', prompt: 'A student solves 6n = 48 and writes n = 288. Identify the error and give the correct solution.' },
  ],
  '6.EE.B.8': [
    { label: 'Mistake A', wrong: 'Shading in the wrong direction -- shading left for x > c or right for x < c.', fix: '> means GREATER THAN -- shade right toward larger values. < means LESS THAN -- shade left.', prompt: 'Student work: "a plant must grow taller than 48 cm" h < 48 (WRONG) A student wrote h < 48 for "a plant must grow taller than 48 centimeters." Find and fix the error. Then check if h = 50 is a solution to your corrected inequality.' },
    { label: 'Mistake B', wrong: 'Drawing a filled circle at the boundary instead of an open circle for strict > and <.', fix: 'x > c and x < c do NOT include the boundary value -- always use an OPEN circle.', prompt: null },
  ],
  '6.EE.C.9': [
    { label: 'Mistake A', wrong: 'Writing x = [rate] × y instead of y = [rate] × x — treating the dependent variable as the input.', fix: 'Ask which quantity changes freely — that is always x. The dependent variable (y) goes alone on the left side: y = [rate] × x.', prompt: 'Student work: Independent variable: total distance (d) Dependent variable: hours driven (h) Equation: h = 8 × d (WRONG) A bicycle travels 8 miles per hour. The student above analyzed the situation. Identify the error and write the correct equation.' },
    { label: 'Mistake B', wrong: 'Calling the output variable "independent" because it sounds more important or self-contained.', fix: 'Independent means it changes on its own — not that it is more important. Hours, distance, or items chosen freely by the user are the independent variables.', prompt: null },
  ],
  '6.G.A.1': [
    { label: 'Mistake A', wrong: 'Student uses A = b x h (parallelogram formula) for a triangle, forgetting the 1/2 factor — common error when switching between shape types on the same assignment.', fix: 'A triangle is exactly HALF of a parallelogram with the same base and height. The formula is A = 1/2 x b x h. Always check: is this a triangle? If yes, multiply by 1/2.', prompt: null },
    { label: 'Mistake B', wrong: 'Student uses the slant side (hypotenuse or oblique side) of a triangle or parallelogram as the height instead of the perpendicular distance from base to opposite vertex.', fix: 'Height must be perpendicular (90°) to the base. Draw a dashed line from the base straight up to the opposite vertex — that vertical distance is the height, not the slant side.', prompt: null },
  ],
  '6.G.A.2': [
    { label: 'Mistake A', wrong: 'Student multiplies mixed numbers digit by digit: 2 1/2 x 3 computed as "2 x 3 = 6, then add 1/2 = 6.5" instead of converting to 5/2 first and getting 7.5.', fix: 'Convert ALL mixed numbers to improper fractions FIRST: 2 1/2 = 5/2. Then multiply as a single fraction: 5/2 x 3 = 15/2 = 7.5. Never split a mixed number mid-computation.', prompt: null },
    { label: 'Mistake B', wrong: 'Student uses only B (one edge length) instead of B = l x w (base AREA) in V = B x h, multiplying just one dimension by h.', fix: 'In V = B x h, B is BASE AREA — a two-factor product for rectangular prisms: B = l x w. Always compute B = l x w first, then multiply by h.', prompt: null },
  ],
  '6.G.A.3': [
    { label: 'Mistake A', wrong: 'Adding coordinates (x + y) or (x₂ + x₁) to find a side length.', fix: 'Side length uses subtraction: |x₂ − x₁| for horizontal or |y₂ − y₁| for vertical sides.', prompt: 'A student found the perimeter of rectangle ABCD where A(1,2), B(5,2), C(5,6), D(1,6). Student\'s work: AB = |5 − 1| = 4 units BC = |6 − 2| = 4 units Perimeter = 4 + 4 = 8 units Find the error. Then find the correct perimeter.' },
    { label: 'Mistake B', wrong: 'Computing the perimeter by adding only two sides of the quadrilateral.', fix: 'A quadrilateral has four sides. Add all four side lengths to find the perimeter.', prompt: 'A student found the perimeter of hexagon ABCDEF where A(0,0), B(4,0), C(4,2), D(2,2), E(2,4), F(0,4). Student\'s work: AB = |4 − 0| = 4; BC = |2 − 0| = 2; CD = |4 − 2| = 2 DE = |4 − 2| = 2; EF = |2 − 0| = 2 Perimeter = 4 + 2 + 2 + 2 + 2 = 12 units Find the error. Then find the correct perimeter.' },
    { label: 'Mistake C', wrong: 'Trying to find a diagonal side length by subtracting one pair of coordinates.', fix: 'Coordinate subtraction only works for H or V sides. A diagonal requires the Pythagorean theorem, which is a later skill.', prompt: null },
    { label: 'Mistake D', wrong: 'Counting only 4 sides on an L-shaped hexagon and missing 2 of the 6 sides.', fix: 'Trace around the polygon step by step. An L-shaped hexagon has 6 sides — list each one before adding.', prompt: null },
  ],
  '6.G.A.4': [
    { label: 'Mistake A', wrong: 'Student counts only 5 faces for a rectangular prism (box), missing the hidden bottom face, leading to an SA that is too small by one face area.', fix: 'A rectangular prism ALWAYS has 6 faces — 3 congruent pairs (top/bottom, front/back, left/right). Use SA = 2lw + 2lh + 2wh to ensure all 3 pairs are counted.', prompt: null },
    { label: 'Mistake B', wrong: 'Student confuses volume and surface area, multiplying all 3 dimensions (V = l x w x h) to find "surface area," giving an answer in cubic units instead of square units.', fix: 'Surface area = sum of face AREAS (square units). Volume = 3D space inside (cubic units). For SA: find the area of each face, then add. Check: the answer must be in square units (cm², ft²).', prompt: null },
  ],
  '6.NS.A.1': [
    { label: 'Mistake A', wrong: 'Flipping the dividend (first fraction) instead of the divisor', fix: 'Always keep the first fraction exactly as written; flip ONLY the divisor (second fraction).', prompt: 'Maria says 5/6 ÷ 1/2 = 5/12 because she multiplied straight across. Devon says 5/6 ÷ 1/2 = 5/3 because he flipped the divisor first. Who is correct? What mistake did the other student make?' },
    { label: 'Mistake B', wrong: 'Thinking dividing by a fraction less than 1 gives a smaller result', fix: 'Dividing by a fraction less than 1 makes the quotient LARGER — more pieces fit into the dividend.', prompt: null },
  ],
  '6.NS.B.2+B.3': [
    { label: 'Mistake A', wrong: 'Counted decimal places in only one factor when multiplying — 4.5 × 2.8: moved 1 decimal place and got 126 instead of 12.6.', fix: 'Count decimal places in BOTH factors and ADD them — 4.5 (1 place) × 2.8 (1 place) = 2 total places → 12.6.', prompt: null },
    { label: 'Mistake B', wrong: 'Did not align decimal points when subtracting — computed 14.3 − 9.75 as 14.30 − 9.75 but borrowed incorrectly, getting 5.45 instead of 4.55.', fix: 'Line up the decimal points, write 14.30 − 9.75, then borrow column by column from right to left — answer is 4.55.', prompt: null },
  ],
  '6.NS.B.4': [
    { label: 'Mistake A', wrong: 'Stopped too early — GCF(12, 18) = 3 because that was the first common factor found.', fix: 'List ALL common factors before choosing — 1, 2, 3, 6 are all common factors of 12 and 18, so GCF = 6.', prompt: null },
    { label: 'Mistake B', wrong: 'Said GCF(6, 18) = 36 because "both 6 and 18 divide into 36."', fix: 'A factor must DIVIDE INTO both numbers — it cannot be larger than either. 36 > 6, so 36 cannot be a factor of 6. GCF = 6.', prompt: null },
    { label: 'Mistake C', wrong: 'Said LCM(4, 6) = 24 by just multiplying 4 × 6 — found a common multiple but not the LEAST one.', fix: 'List multiples of each number to find the FIRST match — LCM(4, 6) = 12, which is less than 4 × 6 = 24.', prompt: null },
    { label: 'Mistake D', wrong: 'Used lowest power instead of highest in prime factorization — LCM(4, 9): wrote 2¹ × 3¹ = 6 instead of 2² × 3² = 36.', fix: 'Take each prime at its HIGHEST power across all numbers — 4 = 2², 9 = 3², so LCM = 2² × 3² = 4 × 9 = 36.', prompt: null },
  ],
  '6.NS.C.5+C.6a': [
    { label: 'Mistake A', wrong: 'A student writes the opposite of −8 as −8, reasoning that the negative sign stays when finding an opposite.', fix: 'Taking the opposite always changes the sign: the opposite of −8 is +8.', prompt: null },
    { label: 'Mistake B', wrong: 'A student simplifies −(−6) as −6, applying the multiplication rule that two negatives make a negative.', fix: '−(−n) means taking the opposite, not multiplying. The opposite of −6 is +6, so −(−6) = 6.', prompt: null },
  ],
  '6.NS.C.6b': [
    { label: 'Mistake A', wrong: 'Reading (x, y) as (y, x) — placing the point at the reversed location', fix: 'x is always first: move horizontally (left/right) for x, then vertically (up/down) for y.', prompt: 'A student reflected (−3, 6) across the y-axis and wrote (−3, −6) as the image. The student flipped the sign of y instead of x. Find the correct image and explain the error.' },
    { label: 'Mistake B', wrong: 'Thinking any point with negative coordinates is in Quadrant III', fix: 'The quadrant depends on BOTH signs: (−, +) → Quadrant II; (−, −) → Quadrant III.', prompt: null },
  ],
  '6.NS.C.6c': [
    { label: 'Mistake A', wrong: 'Student counts tick marks instead of intervals when plotting 3/4 on a 4-part axis, placing the dot at 1 (the 4th tick) instead of the 3rd tick.', fix: 'The denominator tells how many equal PARTS (intervals), not how many ticks. 3/4 means 3 of 4 parts — place the dot at the 3rd tick, not the 4th.', prompt: 'A student plots 3/4 on a number line divided into 4 equal parts from 0 to 1. The student counts 4 tick marks and places the dot at 1. Find the error and write the correct position. The student wrote: "The denominator is 4, so I count 4 ticks and land at the 4th tick = 1."' },
    { label: 'Mistake B', wrong: 'Student plots (3, −2) by moving DOWN 2 first, then RIGHT 3, reversing the x-y movement order.', fix: 'Always move HORIZONTAL (x) first, then VERTICAL (y). For (3, −2): move RIGHT 3 from the origin, then DOWN 2.', prompt: 'A student plots (3, −2) by moving DOWN 2 first, then RIGHT 3. Is this method correct? If not, identify the error and describe the correct approach. The student wrote: "I moved y = −2 first (down 2), then x = 3 (right 3). The point is at (3, −2)."' },
  ],
  '6.NS.C.7': [
    { label: 'Mistake A', wrong: 'Comparing digits of negatives — writing −8 > −3 because 8 > 3', fix: 'Ignore digits alone. Place both on a number line: −3 is farther RIGHT than −8, so −3 > −8.', prompt: 'A student compares −8 and −3. She writes −8 > −3 because 8 > 3. The student compared the absolute values, ignoring the negative signs. Identify the error and write the correct inequality.' },
    { label: 'Mistake B', wrong: 'Assuming order and absolute value always agree: if −9 < −5 then |−9| < |−5|', fix: 'Order and absolute value can point opposite ways for negatives. −9 < −5 in order, but |−9| = 9 > |−5| = 5.', prompt: 'A student correctly writes −9 < −5 in order, then concludes |−9| < |−5| for the same reason. Identify the error and give the correct absolute value comparison.' },
  ],
  '6.NS.C.8': [
    { label: 'Mistake A', wrong: 'Student subtracts coordinates without absolute value and reports a negative distance.', fix: 'Distance is always positive. Use absolute value: |x₁ − x₂| or |y₁ − y₂|.', prompt: 'A student found the distance between A(5, −3) and B(5, 8). Her work: distance = 8 − (−3) = 8 − 3 = 5. What error did she make? Give the correct distance.' },
    { label: 'Mistake B', wrong: 'Student applies the shared-coordinate formula to points that do NOT share a coordinate.', fix: 'The shared-coordinate shortcut only works when both points share the same x OR the same y value.', prompt: null },
  ],
  '6.RP.A.1': [
    { label: 'Mistake A', wrong: 'Writing the ratio in reversed order — e.g., 4:3 when "3 cats to 4 dogs" is asked.', fix: 'Write the first quantity NAMED first — the word order determines the ratio order.', prompt: null },
    { label: 'Mistake B', wrong: 'Using the other-group count as the denominator for a part-to-whole ratio.', fix: 'Part-to-whole uses the TOTAL of all groups combined, not just the other part.', prompt: null },
  ],
  '6.RP.A.2': [
    { label: 'Mistake A', wrong: 'Dividing second ÷ first instead of first ÷ second to find the unit rate.', fix: 'Always divide first ÷ second. 120 miles in 3 hours → 120 ÷ 3 = 40 mph.', prompt: 'A student finds the unit rate for 120 miles in 3 hours by calculating 3 ÷ 120 = 0.025. Find the error and correct it. Student\'s Work: Divide: 3 ÷ 120 = 0.025 Unit rate: 0.025 miles per hour' },
    { label: 'Mistake B', wrong: 'Giving just a number without units — writing "40" instead of "40 miles per hour."', fix: 'Always label the unit rate with its units. The units tell what each 1 of represents.', prompt: null },
  ],
  '6.RP.A.3': [
    { label: 'Mistake A', wrong: 'Scaled 2:3 by adding 4 to each term to get 6:7', fix: 'Multiply BOTH terms by 4: 2 x 4 = 8, 3 x 4 = 12. Adding changes the ratio relationship.', prompt: null },
    { label: 'Mistake B', wrong: 'To find 30% of 60, divide 60 ÷ 30 = 2', fix: 'Percent means per 100: write 30/100, then multiply by the whole: 30/100 x 60 = 18.', prompt: null },
  ],
  '6.SP.A.1': [
    { label: 'Mistake A', wrong: 'Any question that uses numbers or data is a statistical question', fix: 'A question is statistical only when answers VARY across a group — not just any data.', prompt: null },
    { label: 'Mistake B', wrong: '"How many students are in our class?" is statistical because it counts a group', fix: 'Class size is one fixed number — variability (different answers), not group size, makes a question statistical.', prompt: null },
  ],
  '6.SP.A.2': [
    { label: 'Mistake A', wrong: 'A dot plot with a long tail on the right side is called skewed left', fix: 'Skew is named for the TAIL direction — tail pointing right = skewed right.', prompt: null },
    { label: 'Mistake B', wrong: 'A data set has no spread if the center is a single number', fix: 'Center and spread are different features — spread is the range from lowest to highest, regardless of what the center is.', prompt: null },
  ],
  '6.SP.A.3': [
    { label: 'Mistake A', wrong: 'A student claims two data sets with the same mean are identical because their centers match.', fix: 'Equal means do not guarantee equal spread — always check the range to assess variation.', prompt: null },
    { label: 'Mistake B', wrong: 'A student labels the range as a measure of center because it summarizes the data in one number.', fix: 'The range measures variation (spread), not center — it tells how spread out, not what is typical.', prompt: null },
  ],
  '6.SP.B.4': [
    { label: 'Mistake A', wrong: 'Counting the number of bars in a histogram to find total data values', fix: 'Each bar shows how many values are in that interval — add ALL bar heights to count total values.', prompt: 'Use the box plot of race times (seconds). A student says the faster runners (min to median) are more spread out than the slower runners (median to max). Is the student correct? Explain using the plot values.' },
    { label: 'Mistake B', wrong: 'Thinking a longer section of a box plot means more data points are there', fix: 'Every section holds the same 25% of the data; a longer section means more SPREAD, not more points.', prompt: 'A student says this histogram shows 3 values in all — one per bar. Student\'s Work: "I count 3 bars, so there are 3 values." Find the error and give the correct total count.' },
  ],
  '6.SP.B.5': [
    { label: 'Mistake A', wrong: 'Computing the IQR as max minus min (the range) instead of Q3 minus Q1.', fix: 'IQR = Q3 − Q1. It measures the spread of the middle half, not the full range.', prompt: null },
    { label: 'Mistake B', wrong: 'Always using mean and MAD even when data is skewed or has outliers.', fix: 'Outliers pull the mean. When data is skewed or has outliers, use median and IQR instead.', prompt: null },
  ],
  '7.EE.A.1': [
    { label: 'Mistake A', wrong: 'Combines unlike terms: writes 5x + 3 as 8x.', fix: 'Only combine same-variable terms; the 3 stays: 5x + 3.', prompt: null },
    { label: 'Mistake B', wrong: 'Drops the coefficient of 1: writes x + 4x as 4x.', fix: 'x means 1x, so x + 4x = 1x + 4x = 5x.', prompt: null },
    { label: 'Mistake C', wrong: 'Distributes to the first term only: 3(x + 4) = 3x + 4.', fix: 'Multiply the factor by EACH term: 3(x + 4) = 3x + 12.', prompt: null },
    { label: 'Mistake D', wrong: 'Sign error with a negative factor: -2(x - 5) = -2x - 10.', fix: 'A negative times a negative is positive: -2(x - 5) = -2x + 10.', prompt: null },
  ],
  '7.EE.A.2': [
    { label: 'Mistake A', wrong: 'Combines unlike terms: writes 3x + 4 as 7x.', fix: 'Only combine same-variable terms. 3x and 4 are unlike.', prompt: null },
    { label: 'Mistake B', wrong: 'Distributes to the first term only: 3(x + 4) gives 3x + 4.', fix: 'Multiply the factor by EVERY term: 3(x + 4) = 3x + 12.', prompt: null },
  ],
  '7.EE.B.3': [
    { label: 'Mistake A', wrong: 'Adds instead of subtracts when a quantity is lost, dropped, or described as negative.', fix: 'A loss of 4.7 means adding -4.7, not +4.7. Restate: the value decreases by 4.7.', prompt: 'Maya computes the net change: a temperature starts at -5.6 degrees, then gains 2.3 degrees, then loses 4.7 degrees. Maya’s work: -5.6 + 2.3 = -3.3 -3.3 + 4.7 = 1.4 degrees Identify Maya’s error and show the correct solution.' },
    { label: 'Mistake B', wrong: 'Subtracts mixed numbers without regrouping when the fraction part is smaller.', fix: 'Regroup: 3 1/4 - 1 3/4 → rewrite 3 1/4 as 2 5/4, then subtract to get 1 2/4 = 1 1/2.', prompt: 'Liam subtracts: 3 1/4 - 1 3/4. Liam’s work: 3 1/4 - 1 3/4 Whole parts: 3 - 1 = 2 Fraction parts: 3/4 - 1/4 = 2/4 Answer: 2 2/4 = 2 1/2 Identify Liam’s error and show the correct solution.' },
  ],
  '7.EE.B.4a': [
    { label: 'Mistake A', wrong: 'Divides before undoing the constant term.', fix: 'Undo + or - first, then divide to isolate x.', prompt: null },
    { label: 'Mistake B', wrong: 'Distributes p(x + q) to the first term only.', fix: 'Multiply the factor by BOTH terms inside.', prompt: null },
  ],
  '7.EE.B.4b': [
    { label: 'Mistake A', wrong: 'Divides by negative but forgets to flip the sign.', fix: 'Divide by a negative — REVERSE the inequality sign.', prompt: null },
    { label: 'Mistake B', wrong: 'Solves correctly but shades in the wrong direction.', fix: 'x > n or ≥ n: shade right. x < n or ≤ n: shade left.', prompt: null },
  ],
  '7.G.A.1': [
    { label: 'Mistake A', wrong: 'Priya: 6 cm² × 5 = 30 m² (k applied to area).', fix: 'Find sides first: 15 m × 10 m; area = 150 m².', prompt: 'Priya says the actual area of a 3 cm × 2 cm drawing at scale 1 cm = 5 m is 30 m² because 6 cm² × 5 = 30 m². Find her error and correct it.' },
    { label: 'Mistake B', wrong: 'Marcus: 6 ÷ 4 = 1.5 m (divided instead of ×).', fix: 'Multiply: 6 × 4 = 24 m. drawing × scale = actual.', prompt: 'Marcus finds the actual length of a 6 cm drawing at scale 1 cm = 4 m by computing 6 ÷ 4 = 1.5 m. Find his error and correct it.' },
  ],
  '7.G.A.2': [
    { label: 'Mistake A', wrong: 'Student tests only one pair and declares the triangle valid.', fix: 'All three pairs must pass — test a+b>c, a+c>b, AND b+c>a.', prompt: null },
    { label: 'Mistake B', wrong: 'Student treats a+b = c as a valid triangle.', fix: 'Equality means a flat, degenerate shape — the inequality must be STRICT.', prompt: null },
  ],
  '7.G.A.3': [
    { label: 'Mistake A', wrong: 'Believing every cross-section of a solid is the same as its base, no matter how it is cut.', fix: 'The cut DIRECTION matters. A vertical slice of a cylinder is a rectangle, not a circle. A vertical slice of a rectangular pyramid is a triangle, not a rectangle. Always check horizontal vs vertical first.', prompt: 'A cylinder is sliced vertically, straight down through its side. Rivera says: "The cross-section is a circle, because a cylinder has circles." Identify Rivera’s error and name the correct cross-section.' },
    { label: 'Mistake B', wrong: 'Confusing the 3D solid with the 2D cross-section — naming the solid instead of the slice shape.', fix: 'A cross-section is always a flat 2D shape: rectangle, triangle, circle, square, or trapezoid. Never answer "cylinder" or "pyramid" — those are the solids, not the slices.', prompt: 'A rectangular pyramid is sliced vertically through its apex. Tran says: "The cross-section is a rectangle, because the base is a rectangle." Identify Tran’s error and name the correct cross-section.' },
  ],
  '7.G.B.4': [
    { label: 'Mistake A', wrong: 'Using diameter instead of radius in the area formula: writing A=πd² instead of A=πr².', fix: 'The area formula A=πr² requires the RADIUS. For d=10, find r=5 first: A=π(5²)=π(25)=78.5, not π(100)=314. Using d gives an area 4 times too large.', prompt: 'A circle has a diameter of 12 cm. Rivera computes the area: "A=π×12²=π×144=452.16 cm²." Identify Rivera\'s error and find the correct area. Use π≈3.14.' },
    { label: 'Mistake B', wrong: 'Using the circumference formula for area: writing A=πr instead of A=πr².', fix: 'The area formula has an EXPONENT: A=πr². Circumference is C=πd or C=2πr. Area has r SQUARED. Write both formulas on your reference card and check which you need.', prompt: 'A circle has a radius of 5 cm. Tran computes the area: "A=π×r=π×5=15.7 cm²." Identify Tran\'s error and find the correct area. Use π≈3.14.' },
  ],
  '7.G.B.5': [
    { label: 'Mistake A', wrong: 'Student confuses complementary (90°) and supplementary (180°) — writes the wrong sum in the equation.', fix: 'Complementary = 90° (right angle). Supplementary = 180° (straight line). Identify the figure first.', prompt: null },
    { label: 'Mistake B', wrong: 'Student writes ∠1 = ∠2 for a linear pair — treats it as vertical angles instead of a sum equation.', fix: 'Linear pair angles are on the same straight line — write the SUM equation: ∠1 + ∠2 = 180°.', prompt: null },
  ],
  '7.G.B.6': [
    { label: 'Mistake A', wrong: 'Adding up all the side lengths and calling that the area, instead of decomposing and using area formulas.', fix: 'Area is not perimeter. Decompose the figure into rectangles and triangles, use A = l x w and A = 1/2 b h on each piece, then add the AREAS together.', prompt: 'A figure is a 10 cm by 6 cm rectangle with a 3 cm by 2 cm rectangle removed. Rivera says: "The area is 10 x 6 x 3 x 2 = 360 square centimeters." Identify Rivera’s error and find the correct area.' },
    { label: 'Mistake B', wrong: 'Counting all six faces of every prism when two solids are joined face to face.', fix: 'Where two solids meet, the touching faces are hidden and are NOT part of the surface area. Count only the faces you could see or touch from the outside.', prompt: 'Two cubes are glued face to face to make one solid. Each cube has 6 faces. Tran says: "The surface area shows 12 faces." Identify Tran’s error and find how many faces actually show.' },
  ],
  '7.NS.A.1a': [
    { label: 'Mistake A', wrong: 'Confuses the additive inverse with absolute value — writes the additive inverse of −8 as −8 (reasoning that the absolute value already has a sign), rather than +8.', fix: 'The additive inverse changes the sign. The additive inverse of −8 is +8, not −8, because (−8) + 8 = 0. Verify: if the sum is not 0, the inverse is wrong.', prompt: 'Rivera says the additive inverse of −9 is also −9, because the absolute value of −9 is 9, and since there is already a negative sign, the inverse keeps the sign. Rivera\'s work: Additive inverse of −9 → |−9| = 9 → keep the negative sign → −9 Identify Rivera\'s error and find the correct additive inverse of −9.' },
    { label: 'Mistake B', wrong: 'Claims that two identical numbers like −3 and −3 are additive inverses because they have the same absolute value — confusing "same absolute value" with "additive inverse."', fix: 'Additive inverses must sum to 0. (−3) + (−3) = −6, not 0. The additive inverse of −3 is +3, because (−3) + 3 = 0. Opposite signs, same distance from 0.', prompt: 'Tran says that −3 and −3 are additive inverses because they both have the same absolute value of 3 and the same sign. Tran\'s work: |−3| = 3 and |−3| = 3 → same absolute value and same sign → additive inverses Identify Tran\'s error and name the correct additive inverse of −3.' },
  ],
  '7.NS.A.1b': [
    { label: 'Mistake A', wrong: 'Added |values| on unlike signs: −9 + 5 → 9 + 5 = 14, so −14', fix: 'Unlike signs subtract: 9−5=4; |−9|>|5| gives −4', prompt: 'Jamal says −9 + 5 = −14. Find his mistake, then show the correct sum using the SUMS rules.' },
    { label: 'Mistake B', wrong: 'Correct subtraction, wrong sign: 11 − 4 = 7, so answer is 7', fix: '|−11| > |4|, so the answer must be negative: −11 + 4 = −7', prompt: 'Keisha says −11 + 4 = 7. Her subtraction 11 − 4 = 7 is correct, but her answer is wrong. Explain why, and give the correct sum.' },
  ],
  '7.NS.A.1c': [
    { label: 'Mistake A', wrong: 'Did not add the opposite: (−6) − (−4) = −10', fix: 'Add the opposite — (−6) + 4 = −2 (Keep, Change, Change)', prompt: 'Devon says (−6) − (−4) = −10. Find his mistake, then show the correct work using KCC.' },
    { label: 'Mistake B', wrong: 'Changed the operation but not the second sign: 7 − (−5) = 2', fix: 'Change BOTH: 7 + 5 = 12 — keep, change, change.', prompt: 'Mara says 7 − (−5) = 2. She changed subtraction to addition but her answer is still wrong. Explain what she forgot, and give the correct difference.' },
  ],
  '7.NS.A.1d': [
    { label: 'Mistake A', wrong: 'Adding tops and bottoms: 1/4 + 2/3 = 3/7', fix: 'Denominators never add — find the LCD first: 3/12 + 8/12 = 11/12', prompt: 'Noah says 1/4 + 2/3 = 3/7 because "you add the tops and add the bottoms." Find his mistake, then show the correct work.' },
    { label: 'Mistake B', wrong: 'Subtracting a negative still subtracts: 3/5 − (−1/5) = 2/5', fix: 'KCC changes BOTH signs: 3/5 + 1/5 = 4/5 — subtracting a negative ADDS', prompt: 'Mia says 3/5 − (−1/5) = 2/5 because "subtracting makes it smaller." Explain her error, then give the correct answer.' },
  ],
  '7.NS.A.2a': [
    { label: 'Mistake A', wrong: 'Two negatives make a negative product: (−3) × (−7) = −21', fix: 'Same signs ALWAYS give a positive product: (−3) × (−7) = +21', prompt: 'Theo says (−3) × (−7) = −21 because "two negatives stay negative." Find his mistake, then show the correct work using MAPS.' },
    { label: 'Mistake B', wrong: 'The bigger factor sets the sign: (−4) × 7 = +28', fix: 'The ADDITION rule — products only ask if signs match: −28', prompt: 'Lena says (−4) × 7 = 28 because "7 is bigger than 4, so the answer is positive." Explain her error, then give the correct product.' },
  ],
  '7.NS.A.2b': [
    { label: 'Mistake A', wrong: 'Two negatives make a negative quotient: (−42) ÷ (−6) = −7', fix: 'Same signs ALWAYS give a positive quotient: (−42) ÷ (−6) = +7', prompt: 'Mara says (−42) ÷ (−6) = −7 because "the negatives stay negative." Find her mistake, then show the correct work using MAPS.' },
    { label: 'Mistake B', wrong: 'You can divide by zero: 9 ÷ 0 = 0', fix: '0 ÷ 9 = 0, but 9 ÷ 0 is UNDEFINED — no number times 0 makes 9', prompt: 'Jonah says 0 ÷ 9 = 0 and 9 ÷ 0 = 0 because "anything with zero is zero." One statement is wrong. Explain which one, then give the correct value of each expression.' },
  ],
  '7.NS.A.2c': [
    { label: 'Mistake A', wrong: 'Multiplying mixed numbers in pieces: 2 1/2 × 3 = 6 1/2', fix: 'Convert first: 2 1/2 = 5/2, so 5/2 × 3 = 15/2 = 7 1/2', prompt: 'Leo says 2 1/2 × 3 = 6 1/2 because "2 × 3 = 6, and the 1/2 just comes along." Find his mistake, then show the correct work.' },
    { label: 'Mistake B', wrong: 'Flipping the first fraction: (1/2) ÷ (3/4) = (2/1) × (3/4)', fix: 'KEEP the first — FLIP the divisor: (1/2) × (4/3) = 2/3', prompt: 'Ava evaluates (−1/2) ÷ (3/4) by flipping the first fraction: (−2/1) × (3/4) = −3/2. Find her mistake, then show the correct work using KCF.' },
  ],
  '7.NS.A.2d': [
    { label: 'Mistake A', wrong: 'Moving the point one place: 0.45 = 4.5%', fix: 'Percent means per 100 — shift TWO places: 0.45 = 45%', prompt: 'Marcus converts 0.45 to a percent and writes 0.45 = 4.5% because "you move the decimal point one place." Find his mistake, then show the correct conversion.' },
    { label: 'Mistake B', wrong: 'Stopping the division early: 1/3 = 0.3 exactly', fix: '1 ÷ 3 never ends — bar the repeat: 0.333…', prompt: 'Jada divides 1 ÷ 3, stops after one digit, and writes 1/3 = 0.3 exactly. Find her mistake, then write the true decimal form of 1/3.' },
  ],
  '7.NS.A.3': [
    { label: 'Mistake A', wrong: 'Adds instead of multiplying for rate-times-time or scale problems — treats "3/4 mile per hour for 2 2/3 hours" as an addition situation rather than recognizing that rate × time = total.', fix: 'Rate × time = total distance or total amount. "Per hour for 2 hours" signals multiplication. Verify: 3/4 × 2 2/3 = 2 miles, not 3/4 + 2 2/3 = 3 5/12 miles.', prompt: 'Rivera is finding the total descent of a submarine that travels at 3/4 mile per hour for 2 2/3 hours. Rivera\'s work: 3/4 + 2 2/3 = 9/12 + 32/12 = 41/12 miles (approximately 3.4 miles) Identify Rivera\'s error and find the correct total descent.' },
    { label: 'Mistake B', wrong: 'Computes the correct magnitude but drops the negative sign — reports the absolute value (e.g., 6.25) instead of the signed result (−6.25) because the negative "seems wrong."', fix: 'A negative answer is correct when the situation calls for it: a drop below zero, a debt, a descent. Always connect the sign back to the context before writing the final answer.', prompt: 'Tran is finding the final temperature after a thermometer reads 4.2°F and the temperature drops 1.8°F each day for 3 days. Tran\'s work: 4.2 + 3 × 1.8 = 4.2 + 5.4 = 9.6°F Identify Tran\'s error and find the correct final temperature.' },
  ],
  '7.RP.A.1': [
    { label: 'Mistake A', wrong: 'Divides the second quantity by the first, inverting the rate.', fix: 'Divide first ÷ second: 180 miles ÷ 4 hours = 45 mph, not 4 ÷ 180.', prompt: null },
    { label: 'Mistake B', wrong: 'Stops at the ratio without simplifying to a per-ONE rate.', fix: 'Divide all the way: 180:4 becomes 45:1, so the unit rate is 45.', prompt: null },
  ],
  '7.RP.A.2': [
    { label: 'Mistake A', wrong: 'Flipping the ratio: k = x ÷ y instead of y ÷ x', fix: 'k = y ÷ x — divide the y-value by the x-value', prompt: 'A proportional table includes the pair (4, 28). Reza finds the constant by computing 4 ÷ 28 and writes k = 1/7. Find his mistake, then find the correct k and equation.' },
    { label: 'Mistake B', wrong: 'Adding instead of multiplying: 2 to 6 means add 4', fix: 'Proportions multiply: y is always k times x', prompt: 'A proportional relationship includes the pair (2, 6). Mia says (3, 7) must also belong to it, because she added 1 to each number. Find her mistake, then find the correct y-value for x = 3.' },
  ],
  '7.RP.A.3': [
    { label: 'Mistake A', wrong: 'Multiplies by the percent number instead of its decimal.', fix: 'Convert first: 25% = 0.25, then 0.25 × 80 = 20.', prompt: null },
    { label: 'Mistake B', wrong: 'Finds the increase but forgets to add it to the original.', fix: 'Increase means original + change, or just × (1 + rate).', prompt: null },
  ],
  '7.SP.A.1': [
    { label: 'Mistake A', wrong: 'A larger sample is always more reliable.', fix: 'Reliability depends on random selection, not just size. A large biased sample is still biased.', prompt: 'A reporter surveys the first 20 students to arrive at a school dance and concludes that most students enjoy school events. Rivera says the inference is valid because "20 students were asked, and 20 is a reasonable number to survey." Identify and correct Rivera\'s error.' },
    { label: 'Mistake B', wrong: 'Any sample taken from a population supports valid inferences.', fix: 'Only a random sample — where every member had an equal chance of selection — supports valid inferences.', prompt: 'A school places all 600 student names in a hat and randomly draws 30 names to survey about lunch preferences. Tran says the inference about all 600 students is not valid because "30 is only 5% of 600 students — too small a sample." Identify and correct Tran\'s error.' },
  ],
  '7.SP.A.2': [
    { label: 'Mistake A', wrong: 'The sample mean is the exact population mean.', fix: 'The sample mean estimates the population mean. Different samples give different means — the true population mean may vary slightly from any single sample.', prompt: 'A student generates 3 random samples (n = 5 each) to estimate the average daily fruit servings at school. Sample means: 1.8, 2.4, and 1.6 servings. Rivera says: "My three samples gave very different results — the range is 0.8 servings. This proves random sampling does not work, and I cannot make an inference." Identify and correct Rivera\'s error.' },
    { label: 'Mistake B', wrong: 'If two samples give different means, the sampling method failed.', fix: 'Variability across samples is normal and expected. Average multiple sample means for the best estimate of the population.', prompt: 'A class randomly surveys 30 students and finds the sample mean for nightly study time is 22 minutes. Tran writes: "The data shows students study exactly 22 minutes per night." Identify and correct Tran\'s error.' },
  ],
  '7.SP.B.3': [
    { label: 'Mistake A', wrong: 'A large center gap alone proves the two groups are clearly different.', fix: 'The center gap must be measured in MAD units. A gap of 10 points means little if MAD is also 10, but signals clear separation if MAD is only 2. Always divide the center gap by the MAD.', prompt: 'Two teams competed in a math relay. Team Blue scores: 10, 11, 13, 15, 16. Team Gold scores: 4, 5, 7, 9, 10. Rivera calculates the center gap and wants to express it as a multiple of a measure of variability. Rivera writes: "Team Blue mean = 13. Team Gold mean = 7. Center gap = 6. The range of Team Gold is 10-4 = 6, so the gap is 6 divided by 6 = 1 range unit. The teams scored about the same." Identify and correct Rivera\'s error.' },
    { label: 'Mistake B', wrong: 'Two distributions that share some range are automatically similar groups.', fix: 'Distributions can overlap visually yet still have very different centers. Always report BOTH the visual overlap description AND the MAD ratio for a complete comparison.', prompt: 'Two classes recorded hours of weekly screen time. Class P: mean=24 hours, MAD=6 hours. Class Q: mean=30 hours, MAD=6 hours. Tran writes: "The center gap is 30-24 = 6 hours. Six is a fairly big number, so Class Q has significantly more screen time than Class P - the distributions are clearly different." Identify and correct Tran\'s error.' },
  ],
  '7.SP.B.4': [
    { label: 'Mistake A', wrong: 'The population with the higher sample mean is always higher than the other population in every case.', fix: 'An informal comparative inference says one population is TYPICALLY higher — not always. Overlapping distributions mean some members of the lower-center group may still score above members of the higher-center group. Use "typically" or "tends to be," never "always."', prompt: 'Two 7th-grade classes each had 30 randomly selected students take a math assessment. Class A: mean=82 pts, MAD=10 pts. Class B: mean=75 pts, MAD=10 pts. Rivera writes: "Class A has a mean of 82 and Class B has a mean of 75. Class A is 7 points higher. Therefore, Class A students are always better at math than Class B students." Identify and correct Rivera\'s two errors.' },
    { label: 'Mistake B', wrong: 'Comparing means alone is enough to draw a valid comparative inference.', fix: 'Both center AND variability are required. A center gap of 6 means very different things when MAD=2 (3 MADs — clearly different) vs. MAD=12 (0.5 MADs — much overlap). Always express the center gap in MAD units before drawing an inference.', prompt: 'A researcher compared two groups on a science test using random samples. Group 1: mean=65 pts, MAD=3 pts. Group 2: mean=58 pts, MAD=8 pts. Tran writes: "Group 2 has a larger MAD (8 > 3), so Group 2\'s scores are typically higher than Group 1\'s scores." Identify Tran\'s error and write the correct inference.' },
  ],
  '7.SP.C.5': [
    { label: 'Mistake A', wrong: 'Thinks a bigger numerator alone means "more likely," ignoring the total (says 2/5 is more likely than 1/2).', fix: 'Compare each probability to the whole. Convert to decimals or a common form: 1/2 = 0.5 is greater than 2/5 = 0.4.', prompt: 'Dana says: "An event with probability 0 has a small chance of happening." Identify Dana’s error and write the correct meaning of a probability of 0.' },
    { label: 'Mistake B', wrong: 'Believes a probability of 0 means a small chance, or that a probability can be greater than 1.', fix: 'P = 0 means the event truly cannot happen, and no probability is ever above 1. Any value outside 0 to 1 is an error.', prompt: 'Eli ranks events by likelihood and writes: "P = 3/4 is less likely than P = 2/5 because 2/5 has the bigger top number." Identify Eli’s error and rank the two probabilities correctly.' },
  ],
  '7.SP.C.6': [
    { label: 'Mistake A', wrong: 'Uses the count of unfavorable outcomes as the denominator: P = favorable / unfavorable.', fix: 'The denominator must be the TOTAL — all trials or all possible outcomes, not just the ones that did not occur.', prompt: 'Maya is given data from 50 spinner trials: Red: 18 times, Blue: 22 times, Green: 10 times. She is asked to find the experimental probability of spinning red. Maya’s work: The spinner has 3 colors, so P(red) = 1/3. Identify Maya’s error and show the correct experimental probability.' },
    { label: 'Mistake B', wrong: 'Uses theoretical probability (from the sample space) when asked for experimental probability from the data table.', fix: 'Experimental probability reads from the actual data: count favorable trials and divide by total trials, regardless of the theoretical value.', prompt: 'Liam rolls a number cube 30 times. It lands on 3 exactly 7 times. Liam’s work: Threes: 7. Non-threes: 23. P(3) = 7/23 Identify Liam’s error and write the correct experimental probability.' },
  ],
  '7.SP.C.7': [
    { label: 'Mistake A', wrong: 'Assumes all outcomes are equally likely and assigns P = 1/n even when the problem is non-uniform or observed frequencies are unequal.', fix: 'Check whether the problem provides a uniform model (equal sections, fair coin/die) or observed data. If data is given, build a non-uniform model: P = frequency / total for each outcome.', prompt: 'Liam is building a probability model for a spinner. He observes 50 spins: Red appeared 25 times, Blue appeared 15 times, Green appeared 10 times. Liam’s work: There are 3 colors, so each color is equally likely. P(Red) = 1/3, P(Blue) = 1/3, P(Green) = 1/3. Identify Liam’s error and build the correct probability model from the observed data.' },
    { label: 'Mistake B', wrong: 'Assigns the raw count as the probability (P = 8) instead of the relative frequency (P = 8/20), so the model sums to more than 1.', fix: 'A valid probability must be between 0 and 1. Divide each count by the total number of observations to find relative frequency, then use that as the probability.', prompt: 'Maya observes 40 spins of a spinner and records: Section A appeared 8 times, Section B appeared 16 times, Section C appeared 16 times. Maya’s work: P(A) = 8, P(B) = 16, P(C) = 16 Maya says this is a valid model because she used the actual data. Identify Maya’s error and build the correct probability model.' },
  ],
  '7.SP.C.8': [
    { label: 'Mistake A', wrong: 'Builds an incomplete tree diagram or organized list, missing some outcome pairs, and uses too few total outcomes to compute P.', fix: 'Systematically list every combination: pair each first-event outcome with every second-event outcome. Total outcomes = (# first outcomes) x (# second outcomes). Count all paths before computing P.', prompt: 'Rivera uses a tree diagram to find the probability of drawing a Red tile and then a Blue tile from a bag of 3 tiles (Red, Blue, Yellow), drawn without replacement. Rivera\'s work: Tree: Red — Blue — Yellow (3 outcomes total) P(Red, then Blue) = 1/3 Identify Rivera\'s error and find the correct probability.' },
    { label: 'Mistake B', wrong: 'Treats a without-replacement (dependent) draw as independent, using the original full count for the second draw and getting a sample space that is too large.', fix: 'When items are drawn without replacement, reduce the available outcomes for the second draw by 1. List the new sample space: fewer outcomes are available after the first item is removed.', prompt: 'Tran draws 2 tiles from a bag containing 4 tiles (Red, Blue, Green, Yellow) without replacement and finds P(Red first, then Blue). Tran\'s work: The bag has 4 tiles, so the sample space has 4 x 4 = 16 outcomes. P(Red first, then Blue) = 1/16 Identify Tran\'s error and find the correct probability.' },
  ],
  '8.EE.A.1': [
    { label: 'Mistake A', wrong: 'Multiplying the exponents when multiplying same-base powers — writing x² · x³ = x⁶ instead of x⁵.', fix: 'The product rule ADDS the exponents: x² · x³ = x⁵. Multiplying exponents is the power-of-a-power rule — a different situation.', prompt: null },
    { label: 'Mistake B', wrong: 'Treating (x + y)² as x² + y² — distributing the exponent across addition.', fix: 'Distributing only works over MULTIPLICATION: (xy)² = x²y². With addition you must expand: (x + y)² = x² + 2xy + y².', prompt: null },
    { label: 'Mistake C', wrong: 'Writing x⁻³ = -x³ — treating the negative exponent as a negative sign on the value.', fix: 'A negative exponent means RECIPROCAL: x⁻³ = 1/x³. The value stays positive; only the position of the base changes.', prompt: null },
    { label: 'Mistake D', wrong: 'Writing x⁰ = 0 — reasoning that a 0 exponent makes the value zero.', fix: 'The descending pattern forces x⁰ = 1: x² ÷ x = x¹, then x¹ ÷ x = x⁰ = 1. A zero exponent gives 1, not 0.', prompt: null },
  ],
  '8.EE.A.2': [
    { label: 'Mistake A', wrong: 'Reading √49 as 24.5 by taking half of 49.', fix: 'A square root is not half. √49 = 7 because 7² = 49.', prompt: null },
    { label: 'Mistake B', wrong: 'Splitting a root over addition: √(4+9) = √4 + √9.', fix: 'Roots do not distribute. Add under the radical first: √(4+9) = √13 ≈ 3.61.', prompt: null },
  ],
  '8.EE.A.3': [
    { label: 'Mistake A', wrong: 'Counting zero digits instead of counting decimal places moved — for 0.0050, two leading zeros suggest 10⁻², but the decimal moves 3 places right to reach 5.0 × 10⁻³.', fix: 'Count the number of places the decimal MOVES until one non-zero digit sits before it. That move count, not the zero count, is |n|.', prompt: null },
    { label: 'Mistake B', wrong: 'Reading 4.7 × 10⁻³ as a negative number (−4,700) because the exponent is negative.', fix: 'A negative exponent means a SMALL positive number. 4.7 × 10⁻³ = 0.0047 — the negative tells which direction the decimal moves, not the sign of the result.', prompt: null },
  ],
  '8.EE.A.4': [
    { label: 'Mistake A', wrong: 'Adding both the coefficients AND the exponents of (3 × 10⁵) + (4 × 10³), writing 7 × 10⁸ — treating add/subtract like multiply.', fix: 'Add/subtract requires equal powers of 10 first. Rewrite 4 × 10³ as 0.04 × 10⁵, then add coefficients: 3.04 × 10⁵.', prompt: null },
    { label: 'Mistake B', wrong: 'Leaving a result like 30 × 10⁷ or 0.3 × 10¹⁰ as the final answer when the coefficient is outside 1 ≤ |c| < 10.', fix: 'Renormalize: slide the decimal so 1 ≤ |c| < 10 and adjust the exponent. 30 × 10⁷ = 3.0 × 10⁸.', prompt: null },
  ],
  '8.EE.B.5': [
    { label: 'Mistake A', wrong: 'Dividing x by y instead of y by x — computing k = x / y returns the reciprocal, not k.', fix: 'k = y / x: the output variable (y) is always the numerator. Divide y by x, not x by y.', prompt: 'A student claims y = 3x + 2 is a proportional relationship because the graph is a straight line and has x in the equation. Identify the student\'s error. Explain how to check whether a relationship is proportional.' },
    { label: 'Mistake B', wrong: 'Calling y = 3x + 2 proportional because it has y = kx structure with a coefficient visible.', fix: 'Substitute x = 0: y = 2, not 0. The graph misses the origin — proportional requires y = 0 when x = 0.', prompt: null },
  ],
  '8.EE.B.6': [
    { label: 'Mistake A', wrong: 'Reading the y-intercept off the x-axis — plotting (b, 0) instead of (0, b).', fix: 'The y-intercept is always on the y-axis where x = 0. Plot (0, b), not (b, 0).', prompt: 'A student graphs y = 3x + 5 by plotting (5, 0) first, then counting up 3 and right 1 to a second point. Their graph is incorrect. Identify the error. Describe the correct first step.' },
    { label: 'Mistake B', wrong: 'Swapping rise and run — moving horizontally first, then vertically.', fix: 'Slope = rise ÷ run: vertical change first, horizontal second.', prompt: null },
  ],
  '8.EE.C.7a': [
    { label: 'Mistake A', wrong: 'Variables cancel to 15 = 14, and a student writes x = 15 − 14 = 1 as the answer.', fix: 'When variable terms cancel, there is no x to isolate. The remaining statement is 15 ≠ 14 (false), so the answer is No Solution — not x = 1.', prompt: 'Alex solved 5(x + 3) = 5x + 14. [Alex\'s work] 5x + 15 = 5x + 14 15 = 14 x = 15 − 14 = 1 Describe Alex\'s error and state the correct answer.' },
    { label: 'Mistake B', wrong: 'Distributing 3(x + 2) as 3x + 2 (only first term) and reaching the wrong solution type.', fix: 'Distribute to EVERY term inside: 3(x + 2) = 3x + 6, not 3x + 2. An incorrect distribution changes the solution type entirely.', prompt: null },
  ],
  '8.EE.C.7b': [
    { label: 'Mistake A', wrong: 'Multiplying only the variable term by the reciprocal — for example, writing (1/2)x + 4 = 7 → x + 4 = 14 instead of x + 8 = 14.', fix: 'Multiply EVERY term on both sides by the LCD or reciprocal.', prompt: null },
    { label: 'Mistake B', wrong: 'Using the original fraction instead of its reciprocal — writing x = 6 × (3/4) instead of x = 6 × (4/3).', fix: 'The reciprocal of a/b is b/a — flip numerator and denominator to clear the coefficient.', prompt: null },
    { label: 'Mistake C', wrong: 'Writing an expression for only one quantity instead of the equation for the combined condition — for example, writing "2k + 3 = 39" when "combined they have 39" means both together.', fix: 'Read the entire problem: the equation must represent the combined condition, not just one person\'s count.', prompt: null },
    { label: 'Mistake D', wrong: 'Skipping the variable definition — writing an equation without stating what the variable represents, then solving for the wrong quantity.', fix: 'Write "Let ___ = ___" first. The variable must name something specific from the problem context.', prompt: null },
  ],
  '8.EE.C.8+C.8b': [
    { label: 'Mistake A', wrong: 'Substituting back into the SAME equation, which gives a useless true statement like 9 = 9.', fix: 'Always substitute the expression into the OTHER equation.', prompt: null },
    { label: 'Mistake B', wrong: 'Dropping parentheses around a multi-term expression, so the sign of the second term is wrong.', fix: 'Wrap the substituted expression in parentheses, then distribute.', prompt: null },
    { label: 'Mistake C', wrong: 'Multiplying only the variable terms when scaling — for example, writing 2(x + 3y = 5) as 2x + 3y = 10 instead of 2x + 6y = 10.', fix: 'Multiply EVERY term including the constant on the right side by the same number.', prompt: null },
    { label: 'Mistake D', wrong: 'Choosing the wrong operation — adding when coefficients are equal (same sign), or subtracting when signs are opposite.', fix: 'Equal signs → SUBTRACT. Opposite signs → ADD. Ask: which operation makes one variable cancel?', prompt: null },
  ],
  '8.EE.C.8a': [
    { label: 'Mistake A', wrong: 'Writing the intersection as (y, x) — reversing the coordinates.', fix: 'The horizontal axis is x, so the x-coordinate always comes first: write (x, y).', prompt: 'A student solved the system y = 2x − 1 and y = −x + 5 by setting 2x − 1 = −x + 5 and got x = 2, y = 3. The student wrote the answer as (3, 2). Find and fix the student\'s error.' },
    { label: 'Mistake B', wrong: 'Assuming every system must have a solution.', fix: 'Same slope + different y-intercepts = parallel lines = no solution. Check slopes first.', prompt: null },
  ],
  '8.EE.C.8c': [
    { label: 'Mistake A', wrong: 'Writing only one equation from the word problem instead of two separate constraints.', fix: 'Identify every condition stated in the problem — each independent condition becomes its own equation.', prompt: null },
    { label: 'Mistake B', wrong: 'Stopping at the ordered-pair solution without connecting it to the problem context.', fix: 'Write a complete sentence using the variable definitions to interpret each value after solving.', prompt: null },
  ],
  '8.F.A.1': [
    { label: 'Mistake A', wrong: 'Thinking a relation is not a function when two inputs share the same output (e.g., (1,4) and (2,4)).', fix: 'Outputs CAN repeat. The test is inputs only — each input must pair with exactly one output.', prompt: 'Tyler examines the mapping: 1→4, 2→4, 3→8. Tyler writes: "Output 4 appears twice, so this is NOT a function." Identify Tyler\'s error and state the correct answer with justification.' },
    { label: 'Mistake B', wrong: 'Confusing which column is the input and which is the output in a table or mapping diagram.', fix: 'The input (x) is always the independent variable — the left column in a table or left side of a mapping.', prompt: null },
  ],
  '8.F.A.2': [
    { label: 'Mistake A', wrong: 'Reading slope from a table as the y-value when x=1 rather than computing Δy÷Δx.', fix: 'Slope from a table = Δy÷Δx between any two rows. The value at x=1 is NOT the slope.', prompt: 'Marcus compared f(x)=2x+6 and g(x), shown by a graph through (0,4) with slope 5. Marcus said: "f(x) starts at 2 because 2 is its coefficient." Identify Marcus’s error and state the correct initial value for each function.' },
    { label: 'Mistake B', wrong: 'Assuming the function with the larger coefficient has the greater slope without checking the form.', fix: 'Extract slope from each form first — m in y=mx+b IS slope, but slope from a table requires Δy÷Δx.', prompt: null },
  ],
  '8.F.A.3': [
    { label: 'Mistake A', wrong: 'Applying rise and run in the wrong order — running first and then rising.', fix: 'Always start at the y-intercept. Apply slope as rise first (up or down), then run (right).', prompt: 'A student was asked to graph y = 3x - 2. She plotted the y-intercept at (0, -2) correctly. To find her next point, she moved 1 unit up and 3 units right, reaching (3, -1). Identify the error and describe the correct process.' },
    { label: 'Mistake B', wrong: 'Starting the graph at the x-intercept instead of the y-intercept.', fix: 'The b in y = mx + b is the y-intercept. Begin at (0, b) on the y-axis, not where the line hits x.', prompt: null },
  ],
  '8.F.B.4': [
    { label: 'Mistake A', wrong: 'Using y1/x1 as slope — dividing a single y-value by its x-value is NOT the slope formula.', fix: 'Slope is a CHANGE ratio: m = (y2-y1)/(x2-x1). Always subtract coordinates.', prompt: 'A student found the function through (1, 7) and (4, 13) and wrote: m = 7/1 = 7; equation y = 7x + 13. Identify BOTH errors and write the correct equation.' },
    { label: 'Mistake B', wrong: 'Reading b as any y-value without checking whether x = 0 at that point.', fix: 'Only read b directly when x = 0 is confirmed; otherwise substitute a point and solve.', prompt: null },
  ],
  '8.F.B.5': [
    { label: 'Mistake A', wrong: 'Student says "the graph goes up" instead of "the graph is increasing".', fix: 'Use output language: the output value increases as the input increases — always describe what the output does.', prompt: null },
    { label: 'Mistake B', wrong: 'Student marks the y-intercept or an endpoint as the turning point.', fix: 'A turning point is an interior direction change — where the graph switches from increasing to decreasing (or vice versa).', prompt: null },
  ],
  '8.G.A.1': [
    { label: 'Mistake A', wrong: 'Treating negative dy as moving left.', fix: 'In (3, -2), dx = 3 moves right and dy = -2 moves DOWN. dx is horizontal; dy is vertical.', prompt: 'A student translated A(-2, 3) by the vector (4, -5) and recorded the image as A\'(2, 8). Identify the error and find the correct image.' },
    { label: 'Mistake B', wrong: 'Forgetting to apply the vector to every vertex.', fix: 'Translate each vertex individually using (dx, dy). All vertices shift the same way — image is congruent to the preimage.', prompt: 'A student translated B(5, -1) by the vector (-3, 2) and recorded the image as B\'(8, 1). Identify the error and find the correct image.' },
  ],
  '8.G.A.2': [
    { label: 'Mistake A', wrong: 'Negating the wrong coordinate — using (−x, y) for an x-axis reflection instead of (x, −y).', fix: 'x-axis: negate y only. y-axis: negate x only. The axis name tells you which coordinate stays.', prompt: 'A student reflects point A(4, -3) over the line y = x. The student uses the rule (x, y) → (−x, −y) and writes: A′(−4, 3). Find and correct the error.' },
    { label: 'Mistake B', wrong: 'Using the 180° rotation rule (−x, −y) for a y = x reflection instead of the swap (y, x).', fix: 'Reflection over y = x swaps coordinates only: (x, y) → (y, x). No negation.', prompt: 'A student reflects J(3, −5) over the line y = −x. The student uses the rule (x, y) → (−y, x) and writes: J′(5, 3). Find and correct the error.' },
    { label: 'Mistake C', wrong: 'Applying the second op to the original preimage instead of the intermediate image.', fix: 'Each step uses the previous result as its new preimage. Chain the operations in order.', prompt: 'A student composed two rigid motions on P(3, 4): Step 1: Translate by (1, 2) → P′ = (4, 6). ✓ Step 2: Reflect over x-axis → P″ = (4, 6). ✗ Describe the student’s error. State the correct final image P″.' },
    { label: 'Mistake D', wrong: 'Assuming the image is NOT congruent after two rigid motions.', fix: 'Compositions of rigid motions preserve distance and angle — the final image is ALWAYS congruent.', prompt: 'A student translated △ABC (A(1,2), B(3,2), C(2,4)) by (−1, 3), then reflected over y = x. Translate: A(0,5), B(2,5), C(1,7). ✓ Reflect over y = x: A″(0,5), B″(5,2), C″(7,1). ✗ Identify the error. State the correct A″B″C″.' },
  ],
  '8.G.A.3': [
    { label: 'Mistake A', wrong: 'Applying the CW rule (y, -x) when the problem says 90° CCW — confusing rotation direction.', fix: 'CCW is the CCSS default. The 90° CCW rule is (-y, x), not (y, -x).', prompt: 'Alex rotates P(3, 2) by 90° CCW about the origin and writes P′(2, −3). Identify the error and state the correct image coordinates. Error: ___________________________ Correct image: P′( ________ , ________ )' },
    { label: 'Mistake B', wrong: 'Mixing up 90° CCW and 270° CCW rules: getting (-y, x) and (y, -x) swapped.', fix: 'Remember: 90° CCW = (-y, x); 270° CCW = (y, -x). The signs flip between them.', prompt: null },
  ],
  '8.G.A.4': [
    { label: 'Mistake A', wrong: 'Multiplying only the x-coordinate: (3, 4) dilated k=2 gives (6, 4).', fix: 'The scale factor multiplies BOTH coordinates. The correct image is (6, 8).', prompt: 'A student was asked to dilate point P(4, 3) by scale factor 2 about the origin. The student wrote: "P\' = (4 + 2, 3 + 2) = (6, 5)." Describe the student\'s error. Then find the correct image P\'.' },
    { label: 'Mistake B', wrong: 'Confusing scale factor k with area factor: k=2 doubles lengths but quadruples area.', fix: 'Scale factor applies to distances, not areas. Each coordinate is multiplied by k, not k squared.', prompt: 'A student dilated triangle ABC with A(2, 4), B(6, 2), and C(4, 6) by scale factor 1/2 about the origin and recorded: A\'(1, 4), B\'(3, 2), C\'(2, 6). Find the student\'s error and state the correct image.' },
    { label: 'Mistake C', wrong: 'Thinking the image is CONGRUENT when a dilation is present.', fix: 'A dilation changes size. When k ≠ 1 appears in the sequence, the image is SIMILAR, not congruent.', prompt: 'A student found the image of △ABC: A(1, 2), B(3, 2), C(2, 4) after dilating by 2 about the origin then reflecting over the x-axis. Dilate ×2: A(2, 4), B(6, 4), C(4, 8). ✓ Reflect over x-axis: A″(1, −2), B″(3, −2), C″(2, −4). ✗ Describe the error. State the correct A″B″C″.' },
    { label: 'Mistake D', wrong: 'Applying the second op to the original preimage instead of the intermediate image.', fix: 'Each step acts on the result of the previous. Chain the operations in order.', prompt: 'A student dilated △JKL — J(2, 1), K(4, 1), L(3, 3) — by 2 about the origin, then translated by (1, 1). Step 1: J(4, 2), K(8, 2), L(6, 6). ✓ Step 2: J″(5, 3), K″(9, 3), L″(7, 7). ✓ The student wrote: “Since the image is twice as big, it is congruent to the original.” Identify the conceptual error. State whether J″K″L″ is similar or congruent to JKL.' },
  ],
  '8.G.A.5': [
    { label: 'Mistake A', wrong: 'Calling co-interior pairs congruent.', fix: 'Co-interior pairs are SUPPLEMENTARY — they sum to 180°, not share a measure.', prompt: 'A student solved: Lines ℓ₁ ∥ ℓ₂ cut by t. ∠4 = 97°. Find ∠5. Student wrote: \'∠4 and ∠5 are alternate interior angles. ∠5 = ∠4 = 97°.\' Describe the student\'s error. Find the correct ∠5.' },
    { label: 'Mistake B', wrong: 'Naming pairs without confirming the lines are parallel.', fix: 'The named relationships only hold when ℓ₁ ∥ ℓ₂. Always verify parallelism (tick marks or stated) first.', prompt: 'A student found ∠5 when ∠4 = 108°. Student wrote: \'∠4 and ∠5 are corresponding because they are at different intersections. ∠5 = ∠4 = 108°.\' Identify the error. Find the correct ∠5.' },
  ],
  '8.G.B.6': [
    { label: 'Mistake A', wrong: 'Using a²+b²=c² with any two sides — c must always be the LONGEST side.', fix: 'Sort the three sides first: a ≤ b ≤ c. Use only the two shorter sides as a and b.', prompt: null },
    { label: 'Mistake B', wrong: 'Confusing theorem and converse: the theorem proves right triangles; the converse tests for one.', fix: 'Converse: if a²+b²=c², then right. If not equal, compare > or < c² to classify.', prompt: null },
  ],
  '8.G.B.7': [
    { label: 'Mistake A', wrong: 'Adding legs before squaring: writing (6 + 8)² = c² instead of 6² + 8² = c².', fix: 'Square each leg first, then add. The formula is a² + b² = c², not (a + b)² = c².', prompt: null },
    { label: 'Mistake B', wrong: 'Assigning c to a leg instead of the hypotenuse. Only the side opposite the right angle is c.', fix: 'Find the right angle first (∠ = 90°). The side directly across from it is always the hypotenuse c.', prompt: null },
  ],
  '8.G.B.8': [
    { label: 'Mistake A', wrong: 'Adding legs before squaring: 6 + 8 = 14, not the distance.', fix: 'Square each leg: a² + b² = c². Then take √ for the distance.', prompt: 'A student found the distance between A(−1, 2) and B(3, 5). Here is their work: Horizontal change: 3 − (−1) = 4 Vertical change: 5 − 2 = 3 Distance = 4 + 3 = 7 Find and explain the error. Then find the correct distance.' },
    { label: 'Mistake B', wrong: 'Stopping at c² = 100 without taking √ — reporting 100 as the answer.', fix: 'Always take √ at the end: c = √100 = 10, not 100.', prompt: null },
  ],
  '8.G.C.9': [
    { label: 'Mistake A', wrong: 'Squaring the radius for a sphere: V = 4/3πr² instead of V = 4/3πr³.', fix: 'V = 4/3πr³ uses r CUBED — multiply r by itself three times, not twice.', prompt: 'A student found the volume of a sphere with radius 5 cm. Here is their work: V = 4/3 · π · 5² V = 4/3 · 25π V = 100π/3 cm³ Find and explain the error. Then find the correct volume in terms of π.' },
    { label: 'Mistake B', wrong: 'Forgetting ⅓ on a cone: writing V = πr²h instead of V = ⅓πr²h.', fix: 'The cone formula is exactly one-third of the same-base cylinder formula.', prompt: null },
  ],
  '8.NS.A.1': [
    { label: 'Mistake A', wrong: 'Thinking every square root is irrational, so √16 must be irrational.', fix: 'Check for a perfect square first: √16 = 4 and √0.25 = 0.5 are rational.', prompt: 'Cole and Diego classify √81. Cole says √81 must be IRRATIONAL because of the square root sign. Diego says √81 = 9, which is RATIONAL. Who is correct? Find and correct the error.' },
    { label: 'Mistake B', wrong: 'Calling any long or complicated-looking decimal irrational.', fix: 'A decimal that ends, or has a fixed repeating block, is rational no matter how long.', prompt: null },
  ],
  '8.NS.A.2': [
    { label: 'Mistake A', wrong: 'Assuming √N ≈ N/2 — e.g., √25 ≈ 12.5 instead of 5.', fix: 'A square root is not half the value. Find the two perfect squares bracketing N, then take their roots.', prompt: 'Two students estimate √17. Who is more accurate? Explain using perfect-square bounds. Ella: √17 ≈ 4.1 Max: √17 ≈ 4.2' },
    { label: 'Mistake B', wrong: 'Placing √5 at exactly 2.5 because 5 is halfway between 4 and 9.', fix: '5 is closer to 4 than to 9, so √5 ≈ 2.2, not 2.5. Proximity to the nearer square determines the estimate.', prompt: null },
  ],
  '8.SP.A.1': [
    { label: 'Mistake A', wrong: 'Calling a spread-out cloud "no association" when it still has a directional trend.', fix: 'Spread = weak association, not no association. Look for any consistent rise or fall first.', prompt: 'A student analyzed the scatter plot shown. Here is their work: The y-values (9, 8, 7, 6 ..) are all positive numbers greater than 0. Since the y-values are positive, this must be a positive association. Conclusion: positive linear association. Find the error. Then write the correct association description.' },
    { label: 'Mistake B', wrong: 'Saying a scatter plot "proves" one variable causes another.', fix: 'Scatter plots show association only. Causation requires controlled experiments, not just correlation.', prompt: null },
  ],
  '8.SP.A.2': [
    { label: 'Mistake A', wrong: 'Drawing the line through only the two extreme points (leftmost and rightmost).', fix: 'The line must balance ALL points — about half above and half below the entire cloud, not just the two endpoints.', prompt: 'A student analyzed the scatter plot shown. Here is their work: I drew my trend line by connecting the leftmost point (2, 2) and the rightmost point (9, 6). Since my line passes through two real data points, it must be the best fit. Any line through two actual data points is automatically the line of best fit. Find the error in the student\'s reasoning. Then describe how to correctly draw the line of best fit.' },
    { label: 'Mistake B', wrong: 'Thinking a line fits better when it passes through more data points exactly.', fix: 'Fit is judged by how tightly ALL points cluster around the line, not how many the line touches exactly.', prompt: null },
  ],
  '8.SP.A.3': [
    { label: 'Mistake A', wrong: 'Confusing slope and y-intercept — for example, saying the rate of change is 5 when the equation is y = 2x + 5 (slope is 2, not 5).', fix: 'In y = mx + b, m is always the coefficient of x (slope), and b is always the constant (y-intercept). Identify each by its position in the equation, not its value.', prompt: 'A student analyzed the scatter plot of study hours vs. quiz score. The trend line is y = x + 3. Here is the student\'s work: The slope is 3 — for each extra hour of studying, my quiz score goes up by 3 points. The y-intercept is 1 — when I study 0 hours, my predicted score is 1. Identify and correct all errors in the student\'s work.' },
    { label: 'Mistake B', wrong: 'Interpreting the y-intercept as meaningful when x = 0 is far outside the real data range.', fix: 'The y-intercept is a model prediction at x = 0. If x = 0 makes no real-world sense (for example, 0 years of experience), treat it as a mathematical value, not a useful prediction.', prompt: null },
  ],
  '8.SP.A.4': [
    { label: 'Mistake A', wrong: 'Using the grand total as denominator for a conditional frequency — this computes joint frequency instead of conditional.', fix: 'When a question restricts to one category ("given" or "of those"), use that row or column total as the denominator, not the grand total.', prompt: 'A student computes P(7th GIVEN Walk) from a 100-student survey. There are 40 walkers, and 25 of them are in 7th grade. The student writes: P(7th GIVEN Walk) = 25/100 = 0.25. Identify the error. Write the correct calculation.' },
    { label: 'Mistake B', wrong: 'Confusing P(A given B) with P(B given A) — reversing which category is the condition and which is the cell.', fix: 'The category named after "given" is always the denominator; the category named before "given" is the cell count numerator.', prompt: null },
  ],
};

/* Build a lookup: CCSS leaf code -> standard content object. */
const standardsMap = {};
Object.values(STANDARDS_CONTENT).forEach(s => { standardsMap[s.ccss] = s; });

/* ============================================================================
   GLOSSARY / WORD WALL branch — data + dual-key lookups   (S11 build)
   6th-8th key on CCSS (glossaryByCcss); Algebra keys on unit (glossaryByUnit).
   TPT card URLs + freebie URLs pulled from mc678_site_links.json (link authority).
   ============================================================================ */
const GLOSSARY_FILES = { '5th':'WordWall_Content_5th_MASTER.csv','6th':'WordWall_Content_6th_MASTER.csv','7th':'WordWall_Content_7th_MASTER.csv','8th':'WordWall_Content_8th_MASTER.csv','Algebra':'WordWall_Content_Algebra_MASTER.csv','Geometry':'WordWall_Content_Geometry_MASTER.csv' };
const GLOSSARY_GRADES = ['5th','6th','7th','8th','Algebra','Geometry'];
const GLOSSARY_ACCENT = { '5th':'forest','6th':'teal','7th':'coral','8th':'navy','Algebra':'gold','Geometry':'slate' };
// Grade display helpers. 5th–8th read "Nth Grade"; Algebra/Geometry are named branches.
// glossGroupNoun labels how each grade's terms are grouped on the hub ("organized by X").
const glossGradeLabel = g => g==='Algebra' ? 'Algebra 1' : g==='Geometry' ? 'Geometry' : g + ' Grade';
const glossGroupNoun  = g => g==='Algebra' ? 'unit' : g==='Geometry' ? 'topic' : 'domain';
const normTerm = s => String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const normTermBase = s => normTerm(String(s||'').replace(/\([^)]*\)/g,' '));

const SITE_LINKS = JSON.parse(fs.readFileSync(path.join(ROOT,'mc678_site_links.json'),'utf8'));

// The Word Wall product line (whole-grade walls, samplers, bundles) was deactivated on TPT on
// 2026-10-12. The glossary stays as free reference content; it no longer links to any word wall product.

const glossary = [];
GLOSSARY_GRADES.forEach(grade => {
  const rows = csvToObjects(fs.readFileSync(path.join(ROOT, GLOSSARY_FILES[grade]), 'utf8'));
  rows.forEach(r => {
    if (!r.slug || !r.term) return;
    const allCcss = (r.all_ccss||'').split(';').map(s=>s.trim()).filter(Boolean);
    const allStrands = (r.all_strands||'').split(';').map(s=>s.trim()).filter(Boolean);
    const related = (r.related_terms||'').split(';').map(s=>s.trim()).filter(Boolean);
    glossary.push({
      slug:r.slug, term:r.term, grade, accent:GLOSSARY_ACCENT[grade],
      primaryCcss:r.primary_ccss||'', allCcss,
      strand:r.strand||'', allStrands,
      merged:(r.merged||'').toUpperCase()==='YES',
      definition:r.definition||'', ex1:r.example_1||'', ex2:r.example_2||'',
      keyRule:r.key_rule||'', memoryHook:r.memory_hook||'',
      related,
      pageUrl:'/word-wall/'+r.slug+'.html',
      isCcssKeyed: grade !== 'Algebra'
    });
  });
});
const glossaryBySlug = {}; glossary.forEach(t => glossaryBySlug[t.slug] = t);
// same term across grades (cross-grade sibling links)
const glossaryByNorm = {}; glossary.forEach(t => { (glossaryByNorm[normTerm(t.term)] = glossaryByNorm[normTerm(t.term)]||[]).push(t); });

// 6-8 CCSS key: term under every code it touches (many-to-many)
const glossaryByCcss = {};
glossary.filter(t=>t.isCcssKeyed).forEach(t => {
  (t.allCcss.length ? t.allCcss : (t.primaryCcss?[t.primaryCcss]:[])).forEach(code => {
    (glossaryByCcss[code] = glossaryByCcss[code] || []).push(t);
  });
});
// Algebra unit key: term under its unit(strand)
const glossaryByUnit = {};
glossary.filter(t=>!t.isCcssKeyed).forEach(t => {
  (t.allStrands.length ? t.allStrands : [t.strand]).forEach(u => {
    (glossaryByUnit[u] = glossaryByUnit[u] || []).push(t);
  });
});
const glossaryByGrade = {};
GLOSSARY_GRADES.forEach(g => glossaryByGrade[g] = glossary.filter(t=>t.grade===g).sort((a,b)=>a.term.localeCompare(b.term)));
/* Glossary <-> skill sheet links (v1.24.0 · 2026-10-12). glossary_sheet_links.json (term slug -> on-site sheet
   pages, best first, at most two) is generated by tools/build_glossary_sheet_links.js from hand-chosen pairs.
   Term pages show the sheets in a "Teach it" band; sheet pages show up to six terms back as "Key vocabulary".
   Resolved at render time, after the Algebra 1 sheets are loaded; the build stops on any path that is not a
   live sheet page. */
const GLOSS_SHEET_LINKS = JSON.parse(fs.readFileSync(path.join(ROOT, 'glossary_sheet_links.json'), 'utf8')).links;
let _glossSheets = null;
function glossSheets() {
  if (_glossSheets) return _glossSheets;
  const byPath = {};
  // Oct 29 2026: the 6-8 sheet pages are gone; a term linked to a sheet now links the unit that teaches that lesson.
  products.filter(p => p.live).forEach(p => {
    const u = CUR_UNIT_OF_SHEET[String(p.num)];
    byPath[p.pageUrl] = { name: `Unit ${u.n}: ${u.name}`, gradeLabel: u.grade.name, gradeKey: p.grade + 'th', codes: [p.ccss], free: false, url: u.pageUrl };
  });
  A1_SHEETS.forEach(s => { byPath[s.pageUrl] = { name: s.skill, gradeLabel: 'Algebra 1', gradeKey: 'Algebra', codes: s.codes, free: s.free, url: s.pageUrl }; });
  const fwd = {}, rev = {};
  Object.entries(GLOSS_SHEET_LINKS).forEach(([slug, paths]) => {
    const t = glossaryBySlug[slug];
    if (!t) throw new Error(`glossary_sheet_links.json: no glossary term "${slug}"`);
    if (paths.length > 2) throw new Error(`glossary_sheet_links.json: ${slug} has more than two sheets`);
    fwd[slug] = paths.map((pp, rank) => {
      const s = byPath[pp];
      if (!s) throw new Error(`glossary_sheet_links.json: ${slug} -> ${pp} is not a live sheet page`);
      (rev[pp] = rev[pp] || []).push({ t, rank, same: t.grade === s.gradeKey });
      return s;
    });
  });
  // Back-links: the sheet's own grade or course first, then terms that chose it first, then A-Z; one page per word
  // (the same-grade one), six at most.
  Object.keys(rev).forEach(pp => {
    const seen = new Set();
    rev[pp] = rev[pp].sort((a, b) => (b.same - a.same) || a.rank - b.rank || a.t.term.localeCompare(b.t.term))
      .filter(x => { const k = normTermBase(x.t.term).replace(/s$/, ''); if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, 6).map(x => x.t);
  });
  return (_glossSheets = { fwd, rev });
}
function glossTeachBand(t) {
  const list = [...new Map((glossSheets().fwd[t.slug] || []).map(x => [x.url, x])).values()];
  if (!list.length) return '';
  const items = list.map(s => `<li><a class="gloss-teach__item" href="${s.url}"><span class="gloss-teach__name">${esc(s.name)}</span><span class="gloss-teach__meta">${esc(s.gradeLabel)} · <span class="gloss-teach__code">${esc(s.codes.join(' · '))}</span>${s.free ? ' · <span class="gloss-teach__free">Free</span>' : ''}</span>${ICON.arrow}</a></li>`).join('');
  return `<div class="gloss-block gloss-block--teach">
          <h2>Teach it</h2>
          <p class="gloss-teach__lead">Where it is taught, with guided notes, practice, homework, an exit ticket and an interactive Teacher Deck.</p>
          <ul class="gloss-teach">${items}</ul>
        </div>`;
}
function sheetVocabLine(pageUrl, tag) {
  const terms = glossSheets().rev[pageUrl] || [];
  if (!terms.length) return '';
  return `<div class="keyvocab"><${tag} class="std-side-block__title">Key vocabulary</${tag}><div class="keyvocab__chips">${terms.map(glossaryChip).join('')}</div></div>`;
}

const ALG_UNIT_ORDER = ['Expressions & Equations','Inequalities','Functions & Sequences','Linear Functions','Systems of Equations & Inequalities','Polynomials & Exponents','Factoring','Quadratic Functions','Exponential Functions & Data'];





/* ============================================================================
   SVG assets (inline — no external image deps; brand-tokened)
   ============================================================================ */
const SVG = {};

// Brand quadrant mark (small, for nav + footer)
SVG.mark = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
  <rect x="4" y="4" width="42" height="42" rx="7" fill="#1A3C34"/>
  <rect x="54" y="4" width="42" height="42" rx="7" fill="#D4A017"/>
  <rect x="4" y="54" width="42" height="42" rx="7" fill="#3FA9A2"/>
  <rect x="54" y="54" width="42" height="42" rx="7" fill="#D85D5D"/>
</svg>`;

// Hero signature: the four-in-one quadrant mark, labeled with the method
SVG.heroQuad = `<svg viewBox="0 0 460 460" role="img" aria-label="The 4-in-1 lesson: Learn, Practice, Apply and Exit Ticket arranged as four quadrants">
  <defs>
    <linearGradient id="gld" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e6be4f"/><stop offset="1" stop-color="#D4A017"/>
    </linearGradient>
  </defs>
  <!-- quadrants -->
  <g font-family="'Fraunces',serif">
    <rect x="20" y="20" width="195" height="195" rx="20" fill="#3FA9A2"/>
    <rect x="245" y="20" width="195" height="195" rx="20" fill="url(#gld)"/>
    <rect x="20" y="245" width="195" height="195" rx="20" fill="#D85D5D"/>
    <rect x="245" y="245" width="195" height="195" rx="20" fill="#2A4A7F"/>
    <!-- labels -->
    <text x="117" y="100" text-anchor="middle" fill="#fff" font-size="15" font-family="'IBM Plex Mono',monospace" letter-spacing="2">01</text>
    <text x="117" y="135" text-anchor="middle" fill="#fff" font-size="30" font-weight="600">Learn</text>
    <text x="342" y="100" text-anchor="middle" fill="#1A3C34" font-size="15" font-family="'IBM Plex Mono',monospace" letter-spacing="2">02</text>
    <text x="342" y="135" text-anchor="middle" fill="#1A3C34" font-size="30" font-weight="600">Practice</text>
    <text x="117" y="325" text-anchor="middle" fill="#fff" font-size="15" font-family="'IBM Plex Mono',monospace" letter-spacing="2">03</text>
    <text x="117" y="360" text-anchor="middle" fill="#fff" font-size="30" font-weight="600">Apply</text>
    <text x="342" y="325" text-anchor="middle" fill="#fff" font-size="15" font-family="'IBM Plex Mono',monospace" letter-spacing="2">04</text>
    <text x="342" y="360" text-anchor="middle" fill="#fff" font-size="26" font-weight="600">Exit Ticket</text>
  </g>
  <!-- center seal -->
  <circle cx="230" cy="230" r="48" fill="#1A3C34" stroke="#F7F5F0" stroke-width="6"/>
  <text x="230" y="222" text-anchor="middle" fill="#D4A017" font-size="30" font-weight="700" font-family="'Fraunces',serif">4</text>
  <text x="230" y="250" text-anchor="middle" fill="#F7F5F0" font-size="12" font-family="'IBM Plex Mono',monospace" letter-spacing="1">IN ONE</text>
</svg>`;

// Hero bg pattern (grid-paper + dots, subtle)
SVG.heroBg = `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#F7F5F0" stroke-opacity="0.08" stroke-width="1"/>
    </pattern>
    <pattern id="dots" width="40" height="40" patternUnits="userSpaceOnUse">
      <circle cx="0" cy="0" r="1.4" fill="#D4A017" fill-opacity="0.16"/>
    </pattern>
  </defs>
  <rect width="800" height="600" fill="url(#grid)"/>
  <rect width="800" height="600" fill="url(#dots)"/>
</svg>`;

// small card quad (fallback art)
SVG.cardQuad = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <rect x="6" y="6" width="40" height="40" rx="6" fill="#3FA9A2"/>
  <rect x="54" y="6" width="40" height="40" rx="6" fill="#D4A017"/>
  <rect x="6" y="54" width="40" height="40" rx="6" fill="#D85D5D"/>
  <rect x="54" y="54" width="40" height="40" rx="6" fill="#2A4A7F"/>
</svg>`;

// method phase icons
SVG.phaseIcons = {
  reference: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  practice: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  apply: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>`,
  assess: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`
};

const ICON = {
  arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  ext: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1Z"/></svg>`,
  store: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 7l1.5-4h17L22 7"/><path d="M4 7v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7"/><path d="M2 7a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></svg>`
};

/* ============================================================================
   shared partials
   ============================================================================ */
/* First title that fits the 70-character search-result limit (entities count as one character). */
function fitTitle(cands) { return cands.find(t => t.length <= 70) || cands[cands.length - 1]; }

function head(opts) {
  const title = opts.title;
  const desc = opts.desc;
  const canonical = SITE_URL + '/' + (opts.path === 'index.html' ? '' : opts.path);
  const ogImage = opts.ogImage || (SITE_URL + '/assets/images/og_image.png');
  const ogType = opts.ogType || 'website';
  const jsonld = opts.jsonld ? `\n<script type="application/ld+json">${opts.jsonld}</script>` : '';
  const orgSchema = `\n<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Math Class 678',
    url: SITE_URL,
    logo: SITE_URL + '/assets/images/favicon.svg',
    email: CONTACT.support,
    sameAs: [SOCIAL.pinterest, SOCIAL.instagram, SOCIAL.tiktok, TPT_STORE]
  })}</script>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="Math Class 678">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${ogImage}">
<meta name="theme-color" content="#1A3C34">
<link rel="icon" href="/assets/images/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/styles.css">${orgSchema}${jsonld}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>`;
}

function nav(active) {
  const link = (href, label, key) =>
    `<a class="nav__link${active === key ? ' is-active' : ''}" href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<header class="nav">
  <div class="wrap nav__inner">
    <a class="brand" href="/" aria-label="Math Class 678 home">
      <span class="brand__mark">${SVG.mark}</span>
      <span class="brand__text">
        <span class="brand__name">math class 678</span>
        <span class="brand__sub">grades 5–8 · algebra 1</span>
      </span>
    </a>
    <button class="nav__toggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="navlinks"><span></span></button>
    <nav class="nav__links" id="navlinks" aria-label="Primary">
      <a class="nav__link" href="https://statetestmath.com/">State Tests</a>
      ${link('/5th-grade.html', '5th', 'grade-5')}
      ${link('/grade-6.html', '6th', 'grade-6')}
      ${link('/grade-7.html', '7th', 'grade-7')}
      ${link('/grade-8.html', '8th', 'grade-8')}
      ${link('/algebra-1.html', 'Algebra 1', 'algebra-1')}
      ${link('/warm-ups.html', 'Warm-Ups', 'warm-ups')}
      ${link('/readiness.html', 'Readiness', 'readiness')}
      ${link('/word-wall.html', 'Glossary', 'word-wall')}
      ${link('/free.html', 'Free', 'free')}
      <a class="btn btn--primary btn--sm nav__cta" href="${TPT_STORE}" target="_blank" rel="noopener">TPT Store ${ICON.ext}</a>
    </nav>
  </div>
</header>`;
}

function footer() {
  return `<footer class="footer">
  <div class="wrap">
    <div class="footer__grid">
      <div class="footer__brand">
        <a class="brand" href="/" aria-label="Math Class 678 home">
          <span class="brand__mark" style="width:30px;height:30px">${SVG.mark}</span>
          <span class="brand__text"><span class="brand__name">math class 678</span></span>
        </a>
        <p>Math curriculum for 5th grade, grades 6–8 and Algebra 1, unit by unit: guided notes, homework, interactive Teacher Decks and unit tests.</p>
      </div>
      <div>
        <h4>Browse</h4>
        <ul class="footer__links">
          <li><a href="https://statetestmath.com/indiana/">ILEARN math practice tests</a></li>
          <li><a href="https://statetestmath.com/indiana/practice-test/">Free ILEARN math practice test</a></li>
          <li><a href="https://statetestmath.com/">State test practice, every state</a></li>
          <li><a href="/catalog.html">All resources</a></li>
          <li><a href="/warm-ups.html">Warm-Ups</a></li>
          <li><a href="/readiness.html">Readiness Checks</a></li>
          <li><a href="/end-of-year-review.html">End of Year Review</a></li>
          <li><a href="/sub-plans.html">Sub Plans</a></li>
          <li><a href="/5th-grade.html">5th Grade</a></li>
          <li><a href="/grade-6.html">6th Grade</a></li>
          <li><a href="/grade-7.html">7th Grade</a></li>
          <li><a href="/grade-8.html">8th Grade</a></li>
          <li><a href="/algebra-1.html">Algebra 1</a></li>
          <li><a href="/word-wall.html">Math Glossary</a></li>
          <li><a href="/free.html">Free Resources</a></li>
        </ul>
      </div>
      <div>
        <h4>Studio</h4>
        <ul class="footer__links">
          <li><a href="/about.html">About</a></li>
          <li><a href="/contact.html">Contact</a></li>
          <li><a href="${TPT_STORE}" target="_blank" rel="noopener">TPT Store</a></li>
          <li><a href="/get-started.html">Try a free lesson</a></li>
        </ul>
      </div>
      <div>
        <h4>Follow</h4>
        <ul class="footer__links">
          <li><a href="${SOCIAL.pinterest}" target="_blank" rel="noopener">Pinterest</a></li>
          <li><a href="${SOCIAL.instagram}" target="_blank" rel="noopener">Instagram</a></li>
          <li><a href="${SOCIAL.tiktok}" target="_blank" rel="noopener">TikTok</a></li>
          <li><a href="mailto:${CONTACT.support}">${CONTACT.support}</a></li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <span>&copy; ${new Date().getFullYear()} Math Class 678. All rights reserved.</span>
      <span>Every resource sold on <a href="${TPT_STORE}" target="_blank" rel="noopener">Teachers Pay Teachers</a>.</span>
    </div>
  </div>
</footer>`;
}

function scripts() { return `<script src="/assets/js/catalog.js" defer></script>\n</body>\n</html>`; }

/* ============================================================================
   product card
   ============================================================================ */
function productCard(p) {
  const cls = `pcard pcard--${p.grade}${p.free ? ' pcard--free' : ''}`;
  const search = (p.name + ' ' + p.ccss + ' ' + p.strandName + ' ' + p.gradeLabel).toLowerCase();
  const ctaLabel = 'View sheet';
  // Fallback CSS/SVG "thumbnail" if no image asset exists
  const art = `<div class="pcard__art" aria-hidden="true">
        <div class="pcard__art-top">
          <span class="pcard__art-eyebrow">4-in-1 Skill Sheet</span>
          <span class="pcard__art-wm">${p.grade}th grade</span>
        </div>
        <div class="pcard__art-body">
          <span class="pcard__art-quad">${SVG.cardQuad}</span>
          <span class="pcard__art-skill">${esc(p.name)}</span>
          <span class="pcard__art-sub">Learn · Practice · Apply · Exit Ticket</span>
        </div>
        <div class="pcard__art-bottom"></div>
      </div>`;
  return `<article class="${cls}" data-grade="${p.grade}" data-strand="${p.strand}" data-search="${esc(search)}">
    <div class="pcard__media">
      ${p.free ? '<span class="pcard__badge">Free</span>' : ''}
      ${art}
      ${p.hasThumb ? `<img src="${p.thumbWeb}" alt="${esc(sheetAlt(p))}" width="600" height="600" loading="lazy" decoding="async" onerror="this.style.display='none'">` : ''}
    </div>
    <div class="pcard__body">
      <span class="pcard__ccss"><span class="pcard__grade-dot"></span>${esc(p.ccss)}</span>
      <h3>${esc(p.name)}</h3>
      ${p.desc ? `<p class="pcard__desc">${esc(p.desc)}</p>` : '<p class="pcard__desc"></p>'}
      <div class="pcard__foot">
        <span class="pcard__bundle">${esc(p.gradeLabel)}</span>
        <a class="pcard__tpt pcard__cta" href="${p.pageUrl}" aria-label="${esc(ctaLabel)}: ${esc(p.name)}, grade ${p.grade}, standard ${esc(p.ccss)}">${ctaLabel} ${ICON.arrow}</a>
      </div>
    </div>
  </article>`;
}

/* ============================================================================
   FAQ — homepage block + FAQPage schema. Teacher-voice questions.
   ============================================================================ */
const FAQ = [
  { q: 'What do I get when I buy a unit?',
    a: 'In grades 5 to 8, each unit is one download: every lesson in teaching order (guided notes, practice, apply problems, an exit ticket and a homework page, with fully worked answer keys and an interactive Teacher Deck), plus a quiz, a unit review and Unit Test Forms A and B in color, InkSaver and editable Word.' },
  { q: 'Can I buy a single lesson?',
    a: 'In Algebra 1, yes: every lesson is its own listing, and each unit and the whole year also come as bundles. In grades 5 to 8 the lessons come inside their unit download, and each grade has one full lesson free to try.' },
  { q: 'Is there homework?',
    a: 'Yes. Every lesson in grades 5 to 8 and Algebra 1 has a homework page of eight new problems (two warm-up, four standard and two stretch) with its own fully worked key.' },
  { q: 'How are the lessons aligned to Common Core?',
    a: 'Every lesson is built to the Common Core standard it teaches, printed on the lesson and listed on its unit page here, so you can match lessons to your pacing guide. The free pacing guide for each course lays out the whole year.' },
  { q: 'Will these work for a sub day?',
    a: 'Each lesson is self-contained, with notes, practice, an exit ticket and a worked key, so a substitute can run it. There is also a free 3-day emergency sub plan on the free resources page.' },
  { q: 'Where do I buy?',
    a: 'Everything is sold on Teachers Pay Teachers. This site is a guide to the curriculum and sells nothing directly; every button goes to the matching TPT listing.' },
  { q: 'Is there anything free to try first?',
    a: 'Yes. One full lesson from every course is free, along with the pacing guides, notation and vocabulary guides, a week of warm-ups, back-to-school diagnostics, end-of-year reviews and a 3-day emergency sub plan.' },
  { q: 'Do you collect my email address?',
    a: 'No. This site does not collect email addresses and has no mailing list. Every free resource links straight to its free listing on Teachers Pay Teachers, and you download it there.' }
];


/* ============================================================================
   free resource data — non-skill-sheet free products
   key, title, sub: display copy
   grade: 6|7|8|'all'   gradeLabel: display string
   cat: section grouping   thumb: filename in assets/images/freebies/
   url: live TPT product URL (all confirmed live)
   ============================================================================ */
const FREE_RESOURCES = [
  // Back to School
  { key:'bts-diagnostic',       title:'Back to School Math Diagnostic',   sub:'Day 1 Readiness Check',                grade:'all', gradeLabel:'Grades 6\u20138', cat:'Back to School',        thumb:'free_bts-diagnostic.jpg',            url:'https://www.teacherspayteachers.com/Product/FREE-Back-to-School-Math-Diagnostic-Day-1-Readiness-Check-Grades-6-8-16643656' },
  { key:'smart-goals-6th',      title:'SMART Goals Worksheet',            sub:'Back to School Goal Setting',          grade:6,     gradeLabel:'6th Grade',       cat:'Back to School',        thumb:'free_smart-goals-6th.jpg',           url:'https://www.teacherspayteachers.com/Product/6th-Grade-Math-SMART-Goals-FREE-Back-to-School-Goal-Setting-Worksheet-16506706' },
  { key:'smart-goals-7th',      title:'SMART Goals Worksheet',            sub:'Back to School Goal Setting',          grade:7,     gradeLabel:'7th Grade',       cat:'Back to School',        thumb:'free_smart-goals-7th.jpg',           url:'https://www.teacherspayteachers.com/Product/7th-Grade-Math-SMART-Goals-FREE-Back-to-School-Goal-Setting-Worksheet-16506713' },
  { key:'smart-goals-8th',      title:'SMART Goals Worksheet',            sub:'Back to School Goal Setting',          grade:8,     gradeLabel:'8th Grade',       cat:'Back to School',        thumb:'free_smart-goals-8th.jpg',           url:'https://www.teacherspayteachers.com/Product/8th-Grade-Math-SMART-Goals-FREE-Back-to-School-Goal-Setting-Worksheet-16506718' },
  // Classroom & Planning
  // Classroom & Planning: notation and pacing guides (Oct 24 2026); Try a Lesson
  { key:'notation-5th', title:'Notation & Vocabulary Guide', sub:'Back to School Reference', grade:'all', gradeLabel:'5th Grade', cat:'Classroom & Planning', thumb:'free_5th-grade-math-notation-and-vocabulary-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-5th-Grade-Math-Notation-and-Vocabulary-Guide-Back-to-School-17223677' },
  { key:'notation-6th', title:'Notation & Vocabulary Guide', sub:'Back to School Reference', grade:6, gradeLabel:'6th Grade', cat:'Classroom & Planning', thumb:'free_6th-grade-math-notation-and-vocabulary-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-6th-Grade-Math-Notation-and-Vocabulary-Guide-Back-to-School-17223421' },
  { key:'notation-7th', title:'Notation & Vocabulary Guide', sub:'Back to School Reference', grade:7, gradeLabel:'7th Grade', cat:'Classroom & Planning', thumb:'free_7th-grade-math-notation-and-vocabulary-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-7th-Grade-Math-Notation-and-Vocabulary-Guide-Back-to-School-17223639' },
  { key:'notation-pre-algebra', title:'Pre-Algebra Notation & Vocabulary Guide', sub:'Back to School Reference', grade:8, gradeLabel:'8th Grade', cat:'Classroom & Planning', thumb:'free_pre-algebra-notation-and-vocabulary-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-Pre-Algebra-Notation-and-Vocabulary-Guide-8th-Grade-Back-to-School-17223460' },
  { key:'notation-algebra-1', title:'Notation & Vocabulary Guide', sub:'Back to School Reference', grade:'all', gradeLabel:'Algebra 1', cat:'Classroom & Planning', thumb:'free_algebra-1-notation-and-vocabulary-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-Algebra-1-Notation-and-Vocabulary-Guide-Back-to-School-Reference-17215091' },
  { key:'pacing-5th', title:'Pacing Guide', sub:'Curriculum Scope and Sequence', grade:'all', gradeLabel:'5th Grade', cat:'Classroom & Planning', thumb:'free_5th-grade-math-pacing-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-5th-Grade-Math-Pacing-Guide-Math-Curriculum-Scope-and-Sequence-18041192' },
  { key:'pacing-6th', title:'Pacing Guide', sub:'Curriculum Scope and Sequence', grade:6, gradeLabel:'6th Grade', cat:'Classroom & Planning', thumb:'free_6th-grade-math-pacing-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-6th-Grade-Math-Pacing-Guide-Math-Curriculum-Scope-and-Sequence-18107921' },
  { key:'pacing-7th', title:'Pacing Guide', sub:'Curriculum Scope and Sequence', grade:7, gradeLabel:'7th Grade', cat:'Classroom & Planning', thumb:'free_7th-grade-math-pacing-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-7th-Grade-Math-Pacing-Guide-Math-Curriculum-Scope-and-Sequence-18112254' },
  { key:'pacing-8th', title:'Pacing Guide', sub:'Curriculum Scope and Sequence', grade:8, gradeLabel:'8th Grade', cat:'Classroom & Planning', thumb:'free_8th-grade-math-pacing-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-8th-Grade-Math-Pacing-Guide-Math-Curriculum-Scope-and-Sequence-18116790' },
  { key:'pacing-algebra-1', title:'Pacing Guide', sub:'180-Day and Block Schedule', grade:'all', gradeLabel:'Algebra 1', cat:'Classroom & Planning', thumb:'free_algebra-1-pacing-guide.jpg', url:'https://www.teacherspayteachers.com/Product/FREE-Algebra-1-Pacing-Guide-180-Day-Block-Schedule-Scope-and-Sequence-17886211' },
  // End of Year
  { key:'eoy-review-6th',       title:'End of Year Review',               sub:'Skills Check Worksheet',               grade:6,     gradeLabel:'6th Grade',       cat:'End of Year',           thumb:'free_eoy-review-6th.jpg',            more:{ href:'/end-of-year-review.html#g6', label:'Full review and final exam' }, url:'https://www.teacherspayteachers.com/Product/6th-Grade-Math-End-of-Year-Review-FREE-Skills-Check-Worksheet-Spring-2026-16213887' },
  { key:'eoy-review-7th',       title:'End of Year Review',               sub:'Skills Check Worksheet',               grade:7,     gradeLabel:'7th Grade',       cat:'End of Year',           thumb:'free_eoy-review-7th.jpg',            more:{ href:'/end-of-year-review.html#g7', label:'Full review and final exam' }, url:'https://www.teacherspayteachers.com/Product/7th-Grade-Math-End-of-Year-Review-FREE-Skills-Check-Worksheet-Spring-2026-16214437' },
  { key:'eoy-review-8th',       title:'End of Year Review',               sub:'Skills Check \u00b7 Pre-Algebra',      grade:8,     gradeLabel:'8th Grade',       cat:'End of Year',           thumb:'free_eoy-review-8th.jpg',            more:{ href:'/end-of-year-review.html#g8', label:'Full review and final exam' }, url:'https://www.teacherspayteachers.com/Product/8th-Grade-Math-Pre-Algebra-End-of-Year-Review-FREE-Skills-Check-Spring-2026-16214461' },
  { key:'eoy-reflection',       title:'End of Year Reflection + Goals',   sub:'Middle School',                        grade:'all', gradeLabel:'Grades 6\u20138', cat:'End of Year',           thumb:'free_eoy-reflection.jpg',            url:'https://www.teacherspayteachers.com/Product/End-of-Year-Math-Reflection-Goals-Middle-School-6th-7th-8th-FREE-16214595' },
  { key:'sub-plan',             title:'3-Day Emergency Math Sub Plan',    sub:'Middle School',                        grade:'all', gradeLabel:'Grades 6\u20138', cat:'End of Year',           thumb:'free_sub-plan.jpg',                  more:{ href:'/sub-plans.html', label:'Paid 3-day sets for each grade' }, url:'https://www.teacherspayteachers.com/Product/3-Day-Emergency-Math-Sub-Plan-Middle-School-6th-7th-8th-Grade-FREE-16214563' },
];

/* ============================================================================
   FREEBIE PAGES — one per free resource, sourced from JSON free_resources
   Each page describes the freebie and links to its own free TPT listing. No email
   collection (Kit removed Oct 12 2026, owner decision).
   ============================================================================ */
const freeThumbByUrl = {}; FREE_RESOURCES.forEach(r => { freeThumbByUrl[r.url] = r.thumb; });
const _freeSlugBase = {};
(SITE_LINKS.free_resources||[]).forEach(f => { const b=slugify(f.name); _freeSlugBase[b]=(_freeSlugBase[b]||0)+1; });
const _freeSlugUsed = {};
const FREEBIES = (SITE_LINKS.free_resources||[]).map(f => {
  let base = slugify(f.name);
  if (_freeSlugBase[base] > 1) base = base + '-grade-' + (gradeNum(f.grade) || String(f.grade).toLowerCase());
  while (_freeSlugUsed[base]) base = base + '-x';
  _freeSlugUsed[base] = true;
  const sheetMatch = products.find(pp => pp.url === f.tpt_url);
  return {
    id:f.id, slug:base, name:f.name, fullTitle:f.full_title||f.name,
    grade:f.grade, gradeLabel: (String(f.grade).match(/^\d$/) ? f.grade+'th Grade' : (f.grade==='6-8'?'Grades 6\u20138':f.grade)),
    crossListed:!!f.cross_listed, tptUrl:f.tpt_url,
    thumb: freeThumbByUrl[f.tpt_url] || '',
    thumbSheet: sheetMatch ? sheetMatch.thumbWeb : '',
    hasSheetThumb: !!(sheetMatch && sheetMatch.hasThumb),
    pageUrl:'/free/'+base+'.html'
  };
});

/* --- free resource card (non-skill-sheet freebies) --- */
function freeResourceCard(r) {
  const gc = r.grade === 'all' ? 'all' : r.grade;
  return `<article class="rcard rcard--${gc}">
  <div class="rcard__media">
    <span class="pcard__badge">Free</span>
    <img src="/assets/images/freebies/${r.thumb}" alt="${esc(r.title)} \u2014 ${esc(r.sub)}" width="600" height="600" loading="lazy" decoding="async">
  </div>
  <div class="rcard__body">
    <div class="rcard__meta">
      <span class="rcard__grade rcard__grade--${gc}">${esc(r.gradeLabel)}</span>
      <span class="rcard__cat">${esc(r.cat)}</span>
    </div>
    <h3 class="rcard__title">${esc(r.title)}</h3>
    <p class="rcard__sub">${esc(r.sub)}</p>
    <div class="rcard__foot">
      <a class="rcard__cta" href="${r.url}" target="_blank" rel="noopener">Download free on TPT ${ICON.arrow}</a>
      ${r.more ? `<a class="rcard__more" href="${r.more.href}">${esc(r.more.label)} ${ICON.arrow}</a>` : ''}
    </div>
  </div>
</article>`;
}

/* ============================================================================
   PAGE: home
   ============================================================================ */
function pageHome() {
  // Oct 29 2026: the site follows the store. Grades 5-8 sell as unit downloads + a year curriculum bundle;
  // Algebra 1 as single lessons, unit bundles and the curriculum bundle. The 6-8 skill sheet line is retired.
  const lessonsAll = CUR_GRADES.reduce((n, C) => n + C.lessons.length, 0) + A1_SHEETS.length;
  const unitsAll = CUR_GRADES.reduce((n, C) => n + C.units.length, 0) + A1_UNITS.length;
  const courses = CUR_GRADES.map(C => wuTile({ url: C.hub, img: C.curriculum.img, accent: C.accent, name: `${C.ord} Grade Math`,
      kicker: `${C.units.length} units · ${C.lessons.length} lessons`, desc: `Units from ${curRange(C)}, or the whole year for ${C.curriculum.price}.`, cta: `See ${C.ord} grade` }))
    .concat([wuTile({ url: '/algebra-1.html', img: A1_CURR.img, accent: 'gold', name: 'Algebra 1',
      kicker: `${A1_UNITS.length} units · ${A1_SHEETS.length} lessons`, desc: `Lessons from ${A1_PRICE}, unit bundles from ${A1_UNIT_PRICES}, or the whole year for ${A1_CURR.price}.`, cta: 'See Algebra 1' })]);
  const freeLessons = CUR_GRADES.map(C => wuTile({ url: C.free.url, external: true, img: C.free.img, accent: 'gold', name: C.free.skill,
      kicker: `Free · ${C.ord} grade lesson`, desc: 'The full lesson: packet, homework, answer keys and Teacher Deck.', cta: 'Get it free on TPT' }))
    .concat(A1_FREE.map(s => wuTile({ url: s.url, external: true, img: s.img, accent: 'gold', name: s.skill,
      kicker: 'Free · Algebra 1 lesson', desc: 'The full lesson: packet, answer key and Teacher Deck.', cta: 'Get it free on TPT' })));
  const unitImg = CUR['6'].units[0].listing.img;
  const reviews = REVIEWS.filter(r => !/skill sheets/i.test(r.product));   // the 6-8 skill sheet bundles are retired
  const why = (cls, h, p) => `<article class="why__card why__card--${cls} reveal"><h3>${h}</h3><p>${p}</p></article>`;

  return head({
    title: 'Math Class 678 | Math Curriculum, Grades 5–8 & Algebra 1',
    desc: 'Math curriculum for grades 5–8 and Algebra 1: guided notes, homework, Teacher Decks and unit tests. Designed, reviewed, and checked by a teacher with 25+ years.',
    path: 'index.html',
    jsonld: JSON.stringify([{
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Math Class 678',
      url: SITE_URL,
      description: 'Math curriculum for 5th grade, grades 6–8 and Algebra 1, unit by unit: guided notes, homework, interactive Teacher Decks and unit tests. Designed, reviewed, and checked by a math teacher with 25+ years in the classroom.',
      publisher: { '@type': 'Organization', name: 'Math Class 678', url: SITE_URL }
    }, {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map(item => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } }))
    }]).replace(/</g, '\\u003c')
  }) + nav('home') + `
<main id="main">
  <aside class="il-homebanner" aria-label="State test practice">
    <a class="il-homebanner__link" href="https://statetestmath.com/">
      <div class="wrap il-homebanner__in">
        <span class="il-homebanner__flag">State testing</span>
        <div class="il-homebanner__copy">
          <strong>State test math practice now lives at State Test Math</strong>
          <span>Indiana ILEARN, Georgia, Florida, Texas, North Carolina, Ohio, Tennessee, Pennsylvania and New Jersey practice for grades 3&ndash;8 and Algebra 1: practice tests, reteach and full-year sets.</span>
        </div>
        <span class="il-homebanner__cta">Visit State Test Math ${ICON.arrow}</span>
      </div>
    </a>
  </aside>
  <!-- HERO -->
  <section class="hero">
    <div class="hero__bg">${SVG.heroBg}</div>
    <div class="wrap hero__inner">
      <div class="hero__copy">
        <span class="eyebrow hero__eyebrow">Grades 5–8 · Algebra 1 · Common Core</span>
        <h1><span class="phase gold">Learn.</span> Practice.<br>Apply. <span class="phase">Exit ticket.</span></h1>
        <p class="hero__lead">A math curriculum for 5th grade, grades 6–8 and Algebra 1, designed, reviewed, and checked by Greg, a teacher with 25+ years in the classroom. Every lesson has guided notes, practice, an exit ticket, a homework page, worked answer keys and an interactive Teacher Deck that builds every step click by click. Every unit ends with a quiz, a review and two unit tests.</p>
        <div class="hero__cta">
          <a class="btn btn--primary" href="#courses">Find your grade ${ICON.arrow}</a>
          <a class="btn btn--on-dark" href="/free.html">Free resources</a>
        </div>
        <div class="hero__meta">
          <span class="hero__stat"><b>${lessonsAll}</b><span>Lessons</span></span>
          <span class="hero__stat"><b>${unitsAll}</b><span>Units</span></span>
          <span class="hero__stat"><b>5</b><span>Courses</span></span>
          <span class="hero__stat"><b>25+ yr</b><span>In the classroom</span></span>
        </div>
      </div>
      <div class="quadmark">${SVG.heroQuad}</div>
    </div>
  </section>
${cp2Band('home')}
${featuredReviewBand()}
  <!-- COURSES -->
  <section class="section gridpaper" id="courses">
    <div class="wrap">
      ${secHead('By grade', 'Find your course', 'Each course is a full year in units. Buy one unit at a time, or the whole year in the curriculum bundle.')}
      <div class="cr-grid">${courses.join('')}</div>
    </div>
  </section>

  <!-- METHOD STRIP -->
  <section class="method-strip" aria-label="The four parts of every lesson">
    <div class="wrap">
      <p class="method-strip__eyebrow">Every lesson</p>
      <ol class="method-strip__row">
        <li class="method-strip__step method-strip__step--teal"><span class="method-strip__n">01</span><b>Learn</b><span>Guided notes · Key rule · Worked example</span></li>
        <li class="method-strip__step method-strip__step--gold"><span class="method-strip__n">02</span><b>Practice</b><span>Warm-up to stretch · Answer bank</span></li>
        <li class="method-strip__step method-strip__step--coral"><span class="method-strip__n">03</span><b>Apply</b><span>Real-world problems · Error analysis</span></li>
        <li class="method-strip__step method-strip__step--navy"><span class="method-strip__n">04</span><b>Exit Ticket</b><span>I-can self-rating · Worked answer key</span></li>
      </ol>
      <p class="method-strip__note">Then a homework page of eight new problems with its own worked key, and an interactive Teacher Deck for the whole lesson.</p>
    </div>
  </section>

  <!-- WHAT'S IN A UNIT -->
  <section class="spread section">
    <div class="wrap spread__grid">
      <div class="spread__copy reveal">
        <span class="eyebrow">What's inside</span>
        <h2>A whole unit in one download</h2>
        <p>Each unit in grades 5–8 is one download on Teachers Pay Teachers, with the lessons in teaching order and every assessment for the unit.</p>
        <ul class="spread__list">
          <li>Student packets in color and InkSaver: guided notes, practice, apply problems, an exit ticket and a homework page for every lesson</li>
          <li>Answer keys for every page, each problem worked step by step, with the common mistakes and what to do about each</li>
          <li>An interactive Teacher Deck for every lesson, in PowerPoint with speaker notes, plus a completed deck PDF</li>
          <li>A quiz, a unit review and Unit Test Forms A and B, each with a worked key, in color, InkSaver and editable Word</li>
          <li>A unit overview with the days for each lesson, matched to the free pacing guide</li>
        </ul>
      </div>
      <div class="reveal">
        <img src="${unitImg}" alt="${esc(CUR['6'].units[0].listing.title)}" class="spread__img spread__img--square" width="640" height="640" loading="lazy" decoding="async">
      </div>
    </div>
  </section>

  <!-- WHY -->
  <section class="section why">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="sec-head__t">
          <span class="eyebrow">Built for the real school day</span>
          <h2>What a unit does for you</h2>
          <p>After twenty-five years in the classroom, I design each unit around the parts of the day that take the most planning: the first lesson, the homework and the test.</p>
        </div>
      </div>
      <div class="why__grid">
        ${why('6', 'First instruction', 'The Teacher Deck carries the lesson: it fills in the notes one blank per click, works the example a step at a time and builds every solution a line at a time, with speaker notes on what to ask.')}
        ${why('7', 'Homework that matches', 'Every lesson has a homework page of eight new problems, from warm-up to stretch, with its own fully worked key to grade from or post for students.')}
        ${why('8', 'Formative checks', 'The exit ticket, two per page, with an I-can self-rating, tells you who is ready to move on before you plan tomorrow.')}
        ${why('6', 'Tests you can edit', 'Each unit has a quiz, a review and two parallel test forms, with item analysis sheets, in color, InkSaver and editable Word.')}
        ${why('7', 'Pacing done', 'A free pacing guide for each course puts every lesson, quiz, review and test on the calendar, and each unit overview gives the days for each lesson.')}
        ${why('8', 'Try one first', 'Each course has a full lesson free on TPT, the same packet, homework, keys and Teacher Deck as every paid lesson.')}
      </div>
    </div>
  </section>

  <!-- FREE LESSONS -->
  <section class="section cr-alt">
    <div class="wrap">
      ${secHead('Free', 'Try a full lesson free', 'One complete lesson from each course, free on Teachers Pay Teachers.')}
      <div class="cr-grid">${freeLessons.join('')}</div>
      <p style="margin-top:1.25rem"><a class="btn btn--ghost" href="/free.html">See every free resource ${ICON.arrow}</a></p>
    </div>
  </section>

  <!-- ALSO -->
  <section class="section">
    <div class="wrap">
      ${secHead('Also for your classroom', 'Warm-ups, readiness checks and a glossary')}
      <div class="cr-grid">
        ${wuTile({ url: '/warm-ups.html', img: (() => { const c = WU.courses.find(x => x.slug === 'grade-6') || {}; return (c.yr && c.yr.img) || ''; })(), accent: 'teal', name: 'Daily Math Warm-Ups', kicker: 'Grades 5–8 · Algebra 1', desc: 'A full year of bell ringers: four problems a day, a slide to project and a page to print.', cta: 'See the warm-ups' })}
        ${wuTile({ url: '/readiness.html', img: '', accent: 'coral', name: 'Readiness Checks', kicker: 'Beginning of the year', desc: 'A diagnostic for 6th, 7th, 8th grade and Algebra 1, to see what students bring with them.', cta: 'See the readiness checks' })}
        ${wuTile({ url: '/word-wall.html', img: '', accent: 'navy', name: 'Math Glossary', kicker: 'Free reference', desc: 'Kid-friendly definitions for grades 5–8, Algebra 1 and Geometry, each tied to its standard.', cta: 'Open the glossary' })}
      </div>
    </div>
  </section>

  <!-- SOCIAL PROOF -->
  <section class="section proof">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="sec-head__t">
          <span class="eyebrow">From teachers</span>
          <h2>What teachers are saying</h2>
        </div>
      </div>
      <div class="proof__grid">
        ${reviews.map(r => `<article class="proof__card proof__card--${r.tone} reveal">
          <div class="proof__stars" aria-label="5 out of 5 stars">★★★★★</div>
          <p class="proof__title">${escHtml(r.title)}</p>
          <blockquote class="proof__quote"><p>${escHtml(r.body)}</p></blockquote>
          <footer class="proof__foot">
            <span class="proof__name">${escHtml(r.author)}</span>
            <span class="proof__context">Review on TPT · ${escHtml(r.product)}</span>
          </footer>
        </article>`).join('\n        ')}
      </div>
    </div>
  </section>

  <!-- FOUNDER BAND -->
  <section class="section founder">
    <div class="wrap founder__grid">
      <figure class="founder__photo reveal">
        <img src="/assets/images/founder_portrait.jpg" alt="Greg, the founder of Math Class 678, in his middle school math classroom in front of anchor charts for exponent rules and the distributive property" width="1100" height="1375" loading="lazy" decoding="async">
      </figure>
      <div class="founder__copy reveal">
        <span class="eyebrow">Meet the teacher</span>
        <h2>Every lesson is designed, reviewed, and checked by one teacher who has taught these standards for 25+ years</h2>
        <p>I am Greg. I have spent more than twenty-five years in the math classroom, and I built Math Class 678 out of the thing I always needed: the whole lesson in your hand, from the first example to the homework and the unit test. The common-misconception callouts in every lesson are not generic. They are the exact errors I have watched students make, year after year.</p>
        <div class="founder__cta">
          <a class="btn btn--ghost" href="/about.html">Read the full story ${ICON.arrow}</a>
        </div>
      </div>
    </div>
  </section>

  <!-- FAQ -->
  <section class="section faq">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="sec-head__t">
          <span class="eyebrow">Questions</span>
          <h2>Common questions</h2>
          <p>What teachers ask before they buy. If your question is not here, the contact page is one click away.</p>
        </div>
      </div>
      <div class="faq__list">
        ${FAQ.map(item => `<details class="faq__item reveal">
          <summary class="faq__q">${esc(item.q)}</summary>
          <div class="faq__a"><p>${esc(item.a)}</p></div>
        </details>`).join('\n        ')}
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="ctaband">
    <div class="wrap ctaband__inner reveal">
      <span class="eyebrow" style="justify-content:center;color:var(--gold-soft)">No cost</span>
      <h2>Try before you buy</h2>
      <p>A full lesson from every course, pacing guides, notation guides, warm-ups, end-of-year reviews and a sub plan, all free on Teachers Pay Teachers.</p>
      <div class="ctaband__btns">
        <a class="btn btn--primary" href="/free.html">Browse free resources ${ICON.arrow}</a>
        <a class="btn btn--on-dark" href="/catalog.html">See everything</a>
      </div>
    </div>
  </section>
</main>
` + footer() + scripts();
}

/* ============================================================================
   PAGE: catalog
   ============================================================================ */
function pageCatalog() {
  // Oct 29 2026: everything on sale, by course. The old filterable grid of 103 skill sheets is retired with the sheets.
  const course = (eyebrow, h, p, tiles, more) => `<section class="section">
    <div class="wrap">
      ${secHead(eyebrow, h, p)}
      <div class="cr-grid">${tiles.join('')}</div>
      ${more || ''}
    </div>
  </section>`;
  const curBlock = C => course(`${C.ord} grade · ${C.units.length} units`, `${C.ord} Grade Math`,
    `${C.lessons.length} lessons, one download per unit from ${curRange(C)}, or the whole year for ${C.curriculum.price}.`,
    C.units.map(curUnitTile).concat([wuTile({ url: C.curriculum.url, external: true, img: C.curriculum.img, accent: 'gold', name: C.curriculum.title.split(' | ')[0],
      kicker: `All ${C.units.length} units · ${C.curriculum.price}`, desc: 'Every unit download in one purchase.', cta: 'View on TPT' })]),
    `<p style="margin-top:1rem"><a class="cr-link" href="${C.hub}">More about ${C.ord} grade ${ICON.arrow}</a></p>`);
  return head({
    title: 'All Math Resources: Grades 5–8 & Algebra 1 | Math Class 678',
    desc: 'Every Math Class 678 resource on one page: the 5th-8th grade math units and curriculum bundles, Algebra 1 lessons and bundles, warm-ups and readiness checks.',
    path: 'catalog.html',
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'All resources', url: '/catalog.html' }])),
  }) + nav('catalog') + `
<main id="main">
  ${breadcrumb([{ name: 'Home', url: '/' }, { name: 'All resources' }])}
  ${crHero('Everything in the store', 'All math resources, by course', 'Grades 5 to 8 come as one download per unit and a curriculum bundle for the year. Algebra 1 comes lesson by lesson, by unit or for the whole year. Every button goes to Teachers Pay Teachers.', '')}
  ${CUR_GRADES.map(curBlock).join('')}
  ${course(`Algebra 1 · ${A1_UNITS.length} units`, 'Algebra 1', `${A1_SHEETS.length} lessons from ${A1_PRICE} each, unit bundles from ${A1_UNIT_PRICES}, or the curriculum bundle for ${A1_CURR.price}.`,
    A1_UNITS.map(u => wuTile({ url: u.pageUrl, img: u.bundle.img, accent: 'gold', name: `Unit ${u.n}: ${u.name}`, kicker: `${u.sheets.length} lessons · bundle ${u.bundle.price}`, desc: u.sheets.map(x => x.skill).join(', '), cta: 'See the unit' })),
    `<p style="margin-top:1rem"><a class="cr-link" href="/algebra-1.html">More about Algebra 1 ${ICON.arrow}</a></p>`)}
  ${course('Every day', 'Warm-ups and readiness checks', 'Daily bell ringers for every course, and a beginning-of-year diagnostic for 6th, 7th, 8th grade and Algebra 1.', [
    wuTile({ url: '/warm-ups.html', img: (() => { const c = WU.courses.find(x => x.slug === 'grade-6') || {}; return (c.yr && c.yr.img) || ''; })(), accent: 'teal', name: 'Math Warm-Ups', kicker: 'Grades 5–8 · Algebra 1', desc: 'Four problems a day for the whole year.', cta: 'See the warm-ups' }),
    wuTile({ url: '/readiness.html', img: '', accent: 'coral', name: 'Readiness Checks', kicker: 'Beginning of the year', desc: 'What students bring with them, skill by skill.', cta: 'See the readiness checks' }),
    wuTile({ url: '/free.html', img: '', accent: 'gold', name: 'Free resources', kicker: 'Free on TPT', desc: 'A full lesson from every course, pacing guides and more.', cta: 'See the free resources' })])}
  ${noteBand()}
</main>
` + footer() + scripts();
}

function pageFree() {
  // Oct 29 2026: one free lesson per course (the free 6-8 skill sheets are now the free lessons of the 6-8 curricula)
  const freeLessons = CUR_GRADES.map(C => wuTile({ url: C.free.url, external: true, img: C.free.img, accent: 'gold', name: C.free.skill,
      kicker: `${C.ord} grade · Unit ${C.free.unit}`, desc: 'The full lesson: packet, homework, answer keys and Teacher Deck.', cta: 'Get it free on TPT' }))
    .concat(A1_FREE.map(s => wuTile({ url: s.url, external: true, img: s.img, accent: 'gold', name: s.skill,
      kicker: `Algebra 1 · Unit ${s.unit.n}`, desc: 'The full lesson: packet, answer key and Teacher Deck.', cta: 'Get it free on TPT' })));

  // Group FREE_RESOURCES by category in defined order
  const CAT_DEFS = [
    {
      key:    'Back to School',
      eyebrow:'Back to School',
      h2:     'Start the year strong',
      desc:   'A day-one diagnostic and goal-setting worksheets — everything you need for the first week and the weeks that follow.'
    },
    {
      key:    'Classroom & Planning',
      eyebrow:'Classroom & Planning',
      h2:     'Resources for the plan book',
      desc:   'Notation and vocabulary guides from 5th grade to Algebra 1, and a full-year pacing guide for every course.'
    },
    {
      key:    'End of Year',
      eyebrow:'End of Year',
      h2:     'Finish the year with purpose',
      desc:   'Skills-check review worksheets for each grade, a student reflection activity, and a three-day emergency sub plan. For more, see the <a href="/end-of-year-review.html">end of year review and final exams</a> and the <a href="/sub-plans.html">emergency sub plans</a> for each grade.'
    }
  ];
  const byCategory = {};
  FREE_RESOURCES.forEach(r => {
    if (!byCategory[r.cat]) byCategory[r.cat] = [];
    byCategory[r.cat].push(r);
  });

  return head({
    title: 'Free Math Resources: 5th Grade to Algebra 1 | Math Class 678',
    desc:  'Free math resources from 5th grade to Algebra 1: full lessons, notation and pacing guides, back-to-school tools, end-of-year reviews and a 3-day sub plan.',
    path:  'free.html',
    jsonld: breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Free Resources', url: '/free.html' }])
  }) + nav('free') + `
<main id="main">
  ${breadcrumb([{ name: 'Home', url: '/' }, { name: 'Free Resources' }])}

  <!-- HERO -->
  <section class="free-hero">
    <div class="hero__bg">${SVG.heroBg}</div>
    <div class="wrap">
      <div class="free-hero__wrap">
        <div class="free-hero__inner">
          <span class="eyebrow" style="color:var(--gold-soft)">No cost \u00b7 ready to use</span>
          <h1>Free resources from Math Class 678</h1>
          <p>Full lessons, notation and pacing guides, back-to-school tools, end-of-year reviews and a three-day emergency sub plan \u2014 all free on Teachers Pay Teachers.</p>
        </div>
        <div class="free-hero__photo">
          <img src="/assets/images/free_hero.jpg" alt="Math Class 678 lesson packets for 6th and 7th grade math with teal and coral accent bands" class="free-hero__img" width="1440" height="960" loading="lazy" decoding="async">
        </div>
      </div>
    </div>
  </section>

  <!-- FREE LESSONS (featured) -->
  <section class="section">
    <div class="wrap">
      <div class="rcat__head reveal">
        <span class="eyebrow">Try a lesson</span>
        <h2>A full lesson from every course</h2>
        <p>One complete lesson from each course, the same as every paid lesson: guided notes, practice, an exit ticket, worked answer keys and the click-by-click Teacher Deck. Nothing stripped out.</p>
      </div>
      <div class="cr-grid">${freeLessons.join('')}</div>
    </div>
  </section>

  <!-- CATEGORY SECTIONS -->
  ${CAT_DEFS.map(c => {
    const items = byCategory[c.key] || [];
    return `
  <section class="section rcat-section">
    <div class="wrap">
      <div class="rcat__head reveal">
        <span class="eyebrow">${c.eyebrow}</span>
        <h2>${c.h2}</h2>
        <p>${c.desc}</p>
      </div>
      <div class="res-grid">
        ${items.map(freeResourceCard).join('\n')}
      </div>
    </div>
  </section>`;
  }).join('')}


  <!-- BOTTOM CTA -->
  <section class="section gridpaper">
    <div class="wrap">
      <div class="method__head reveal" style="margin-bottom:1.6rem">
        <span class="eyebrow">Everything</span>
        <h2>Ready to go further</h2>
        <p>Full-year math for 5th grade, grades 6\u20138 and Algebra 1, one unit at a time or the whole year in a curriculum bundle.</p>
      </div>
      <a class="btn btn--ghost" href="/catalog.html">See all resources ${ICON.arrow}</a>
    </div>
  </section>

</main>
` + footer() + scripts();
}

/* ============================================================================
   PAGE: about
   ============================================================================ */
function pageAbout() {
  const founderSchema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Math Class 678',
    url: SITE_URL + '/about.html',
    mainEntity: {
      '@type': 'Person',
      name: 'Greg',
      jobTitle: 'Middle School Math Teacher',
      image: SITE_URL + '/assets/images/founder_portrait.jpg',
      description: 'A middle school math teacher with more than 25 years in grades 6–8 classrooms, who plans and checks the Math Class 678 resources.',
      worksFor: { '@type': 'Organization', name: 'Math Class 678', url: SITE_URL },
      knowsAbout: ['Middle school mathematics', 'Common Core State Standards', 'Grades 6-8 math instruction', 'Curriculum design']
    }
  }).replace(/</g, '\\u003c');

  return head({
    title: 'About the Teacher | Math Class 678',
    desc: 'Math Class 678 is run by Greg, a teacher with 25+ years in middle school math. Every lesson is built to one Common Core standard and checked by him.',
    path: 'about.html',
    jsonld: founderSchema
  }) + nav('about') + `
<main id="main">
  <section class="page-hero">
    <div class="wrap page-hero__inner">
      <span class="eyebrow">About</span>
      <h1>Planned and checked by a classroom teacher</h1>
      <p>Math Class 678 is run by one teacher. Every resource is planned around twenty-five years of watching middle schoolers work through the same standards, make the same mistakes, and need the same things on the page, and checked by that teacher before it goes up.</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap about-grid">
      <div class="prose reveal">
        <p>I am Greg, and I have taught middle-school math for more than twenty-five years. In that time I have taught the same standards hundreds of times over — ratios in sixth grade, proportional reasoning in seventh, slope and linear functions in eighth — and watched class after class hit the same walls in the same places. <strong>Math Class 678</strong> is everything I learned in those years, turned into the resource I always wished I could hand a new teacher down the hall.</p>

        <p>The idea started the way most good classroom ideas do: out of frustration. I would find a reference chart I liked from one place, a practice worksheet from another, and a quiz from a third — and spend a prep period stitching three mismatched files into something coherent, only to do it again for the next skill the next week. So I planned the thing I actually needed: the whole lesson in one place, and then the whole unit, from the first example to the homework and the test.</p>

        <blockquote class="about-pull">
          <p>I did not set out to make worksheets. I set out to stop reinventing the same lesson every Sunday night.</p>
        </blockquote>

        <h2>Why one lesson per skill</h2>
        <p>Middle-school math breaks down into discrete, teachable skills, and each Common Core standard deserves its own complete treatment. Bundle ten skills into a forty-page packet and the structure of the math disappears; the student cannot see where one idea ends and the next begins. Split a single skill across a reference sheet, a worksheet, and a separate quiz and you spend the period hunting through three files. Each lesson keeps the whole arc of a skill — learn it, practice it, apply it, prove it — in one packet you can hand out in thirty seconds, with a homework page to follow and a Teacher Deck that teaches it on screen. Each unit puts those lessons in teaching order and ends with a quiz, a review and a test.</p>

        <h2>The mistakes are the part you cannot fake</h2>
        <p>Practice problems are the easy part. What twenty-five years actually buys you is knowing exactly how a thirteen-year-old will get a problem wrong. When students distribute, a predictable share of them will multiply the first term and forget the second. When they write inequalities, they will reverse the symbol for "at least." Those specific, recurring errors are built into every lesson as a Watch Out pair on the Learn page and an error-analysis problem in Apply — because the hardest part of teaching a skill is not explaining it right, it is catching it going wrong.</p>

        <h2>Designed to survive your copier</h2>
        <p>Every packet and test comes with an InkSaver edition, so each line stays legible after a pass through a tired school Xerox at 7:40 in the morning. The layouts assume the realities of the job: the sub day, the fire drill, the kid who was absent, the copier that only does black and white. These are not decorative documents. They are made to be used hard.</p>

        <h2>How this site works</h2>
        <p>This site is a showcase and a directory. It sells nothing on its own — every resource lives on <a href="${TPT_STORE}" target="_blank" rel="noopener">Teachers Pay Teachers</a>, and every button here routes you straight to the listing. See <a href="/catalog.html">everything by course</a>, jump to <a href="/5th-grade.html">5th</a>, <a href="/grade-6.html">6th</a>, <a href="/grade-7.html">7th</a> or <a href="/grade-8.html">8th grade</a> or <a href="/algebra-1.html">Algebra 1</a>, or start with the <a href="/free.html">free resources</a> before spending a dollar.</p>
      </div>
      <aside class="reveal">
        <figure class="about__figure">
          <img src="/assets/images/founder_portrait.jpg" alt="Greg, the founder of Math Class 678, standing in his middle school math classroom in front of anchor charts for exponent rules and the distributive property" class="about__photo about__photo--portrait" width="1100" height="1375" loading="lazy" decoding="async">
          <figcaption class="about__caption">Greg, in his own classroom, with more than twenty-five years teaching grades 6 to 8 math.</figcaption>
        </figure>
        <div class="stat-block">
        <div class="stat-row"><b>25+</b><span>Years teaching middle school math</span></div>
        <div class="stat-row"><b>${CUR_GRADES.reduce((n, C) => n + C.lessons.length, 0) + A1_SHEETS.length}</b><span>Lessons, 5th grade to Algebra 1</span></div>
        <div class="stat-row"><b>${CUR_GRADES.reduce((n, C) => n + C.units.length, 0) + A1_UNITS.length}</b><span>Units</span></div>
        <div class="stat-row"><b>5</b><span>Full-year courses</span></div>
        <div class="stat-row"><b>4</b><span>Parts in every lesson, plus homework</span></div>
        </div>
        <figure class="about__figure about__figure--secondary">
          <img src="/assets/images/about_workspace.jpg" alt="A teacher's organized desk with a stack of lesson packets, open lesson planner, calculator, and warm afternoon light" class="about__photo" width="1440" height="960" loading="lazy" decoding="async">
          <figcaption class="about__caption">The desk where every lesson starts.</figcaption>
        </figure>
      </aside>
    </div>
  </section>

  <section class="ctaband">
    <div class="wrap ctaband__inner reveal">
      <h2>See everything by course</h2>
      <p>Every unit and lesson in teaching order, from 5th grade to Algebra 1.</p>
      <div class="ctaband__btns">
        <a class="btn btn--primary" href="/catalog.html">See all resources ${ICON.arrow}</a>
        <a class="btn btn--on-dark" href="${TPT_STORE}" target="_blank" rel="noopener">Visit the TPT store</a>
      </div>
    </div>
  </section>
</main>
` + footer() + scripts();
}

/* ============================================================================
   PAGE: contact
   ============================================================================ */
function pageContact() {
  const card = (ico, title, body, link, label) => `<article class="contact-card reveal">
      <span class="contact-card__ico">${ico}</span>
      <h3>${title}</h3>
      <p>${body}</p>
      <a href="${link}"${link.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${label}</a>
    </article>`;
  return head({
    title: 'Contact — Math Class 678',
    desc: 'Questions or custom requests for Math Class 678? Reach the studio by email, or follow along on Pinterest and Instagram for new releases.',
    path: 'contact.html'
  }) + nav('contact') + `
<main id="main">
  <section class="page-hero">
    <div class="wrap page-hero__inner">
      <span class="eyebrow">Contact</span>
      <h1>Questions or a custom request</h1>
      <p>Reach out any time — about a specific lesson, a custom request, or anything you would like to see added. Every message reaches the teacher behind the studio.</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="contact-grid">
        ${card(ICON.mail, 'Support', 'Help with a resource you have downloaded, or a question about a lesson.', 'mailto:' + CONTACT.support, CONTACT.support)}
        ${card(ICON.mail, 'Custom requests', 'Want a lesson for a skill you do not see yet? Tell me what you need.', 'mailto:' + CONTACT.tpt, CONTACT.tpt)}
        ${card(ICON.store, 'TPT store', 'Every resource, with previews and reviews, on Teachers Pay Teachers.', TPT_STORE, 'Visit the store')}
        ${card(ICON.pin, 'Pinterest', 'New launches, classroom ideas, and printable previews.', SOCIAL.pinterest, '@mathclass678')}
        ${card(ICON.ext, 'Instagram', 'Behind the lessons and new releases as they go live.', SOCIAL.instagram, '@mathclass.678')}
        ${card(ICON.ext, 'TikTok', 'Quick classroom tips and a look at the lessons in action.', SOCIAL.tiktok, '@mathclass678')}
      </div>
    </div>
  </section>
</main>
` + footer() + scripts();
}

/* ============================================================================
   PAGE: 404
   ============================================================================ */
function page404() {
  return head({ title: 'Page not found — Math Class 678', desc: 'That page could not be found.', path: '404.html' })
    + nav('') + `
<main id="main">
  <section class="section" style="text-align:center; padding-block:6rem">
    <div class="wrap">
      <span class="eyebrow" style="justify-content:center">Error 404</span>
      <h1 style="font-size:var(--fs-h1); margin-top:1rem">That page wandered off</h1>
      <p style="color:var(--charcoal-soft); max-width:46ch; margin:1rem auto 2rem">The page you were looking for is not here. See everything by course, or head back to the homepage.</p>
      <div style="display:flex; gap:.8rem; justify-content:center; flex-wrap:wrap">
        <a class="btn btn--primary" href="/catalog.html">See all resources ${ICON.arrow}</a>
        <a class="btn btn--ghost" href="/">Go home</a>
      </div>
    </div>
  </section>
</main>
` + footer() + scripts();
}

/* ============================================================================
   PAGE: get-started — standalone free-sheet landing page
   Minimal nav (brand only), single focus: the free Order of Operations listing on TPT.
   Destination for Pinterest pins and older links. No email collection (Oct 12 2026).
   ============================================================================ */
function navMinimal() {
  return `<header class="nav nav--minimal">
  <div class="wrap nav__inner">
    <a class="brand" href="/" aria-label="Math Class 678 home">
      <span class="brand__mark">${SVG.mark}</span>
      <span class="brand__text">
        <span class="brand__name">math class 678</span>
        <span class="brand__sub">grades 5–8 · algebra 1</span>
      </span>
    </a>
    <a class="nav__link" href="/catalog.html">See everything ${ICON.arrow}</a>
  </div>
</header>`;
}

function pageGetStarted() {
  // Oct 29 2026: one free lesson from every course (it was the free 6th grade Order of Operations sheet only).
  const tiles = CUR_GRADES.map(C => wuTile({ url: C.free.url, external: true, img: C.free.img, accent: 'gold', name: C.free.skill,
      kicker: `${C.ord} grade · free`, desc: 'Packet, homework, answer keys and Teacher Deck.', cta: 'Get it free on TPT' }))
    .concat(A1_FREE.map(s => wuTile({ url: s.url, external: true, img: s.img, accent: 'gold', name: s.skill,
      kicker: 'Algebra 1 · free', desc: 'Packet, answer key and Teacher Deck.', cta: 'Get it free on TPT' })));
  return head({
    title: 'Try a Free Math Lesson: Grades 5–8 & Algebra 1 | Math Class 678',
    desc: 'A complete math lesson free on TPT for 5th, 6th, 7th, 8th grade and Algebra 1: guided notes, practice, an exit ticket, worked keys and a Teacher Deck.',
    path: 'get-started.html'
  }) + navMinimal() + `
<main id="main" class="landing">
  <section class="landing-hero">
    <div class="wrap landing-hero__grid">
      <div class="landing-hero__copy reveal">
        <span class="eyebrow">Free lesson</span>
        <h1>A complete math lesson, on the house</h1>
        <p class="landing-hero__lead">Every course has one full lesson free on Teachers Pay Teachers, the same as every paid lesson. Pick your grade:</p>
        <ul class="landing__list">
          <li><strong>A guided Learn page</strong>: definitions, the key rule, a worked example and a Watch Out error pair</li>
          <li><strong>Practice</strong> from warm-up to stretch, with an answer bank for self-checking</li>
          <li><strong>Real-world application</strong> problems and an error analysis</li>
          <li><strong>An exit ticket</strong> and a fully worked answer key, so you know who is ready before tomorrow</li>
          <li><strong>An interactive Teacher Deck</strong> that builds each step one click at a time</li>
        </ul>
      </div>
      <aside class="landing-hero__cta reveal">
        <div class="landing-card">
          <span class="landing-card__eyebrow">Free on Teachers Pay Teachers</span>
          <h2 class="landing-card__title">Start with 6th grade</h2>
          <p class="landing-card__sub">${esc(CUR['6'].free.skill)}, a full lesson from 6th grade Unit ${CUR['6'].free.unit}. The other grades are below.</p>
          <a class="btn btn--primary landing-card__btn" href="${esc(CUR['6'].free.url)}" target="_blank" rel="noopener">Get it free on TPT ${ICON.ext}</a>
          <a class="landing-card__more" href="/free.html">See every free resource ${ICON.arrow}</a>
        </div>
      </aside>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${secHead('Free', 'One free lesson from every course')}
      <div class="cr-grid">${tiles.join('')}</div>
    </div>
  </section>

  <section class="section landing-why">
    <div class="wrap">
      <div class="sec-head reveal">
        <div class="sec-head__t">
          <span class="eyebrow">Why start here</span>
          <h2>See the format before you buy a thing</h2>
          <p>The free lesson is a real, complete lesson, not a sample with the good parts removed. Use it with a class, see how the parts hold together, and decide for yourself whether the units earn a place in your plans.</p>
        </div>
      </div>
      <div class="ctaband__btns" style="justify-content:flex-start">
        <a class="btn btn--ghost" href="/free.html">See all free resources ${ICON.arrow}</a>
        <a class="btn btn--ghost" href="/catalog.html">See all resources</a>
      </div>
    </div>
  </section>
</main>
` + footer() + scripts();
}

/* ============================================================================
   PAGE: individual sheet landing pages (one per product) — SEO surface
   ============================================================================ */
function gradeOrdinal(g) { return ({ '6': '6th', '7': '7th', '8': '8th' })[g] || (g + 'th'); }

/* Descriptive, keyword-rich alt text for sheet thumbnails — doubles as
   Pinterest SEO and accessibility. Includes grade, skill, strand, and standard. */
function sheetAlt(p) {
  const gO = gradeOrdinal(p.grade);
  const strand = (typeof STRAND_NAME !== 'undefined' && STRAND_NAME[p.strand]) ? STRAND_NAME[p.strand] : '';
  const strandPart = strand ? `${strand}, ` : '';
  return `${gO} grade math ${p.name} 4-in-1 Skill Sheet \u2014 ${strandPart}Common Core standard ${p.ccss}. A guided student packet and an interactive Teacher Deck from Math Class 678.`;
}

/* Reusable breadcrumb: visible nav + matching BreadcrumbList JSON-LD.
   crumbs = [{name, url} ...]; the last item is treated as current (no link). */
function breadcrumb(crumbs) {
  const items = crumbs.map((c, i) => {
    const last = i === crumbs.length - 1;
    return last
      ? `<li aria-current="page">${esc(c.name)}</li>`
      : `<li><a href="${c.url}">${esc(c.name)}</a></li>`;
  }).join('\n        ');
  return `<nav class="breadcrumb" aria-label="Breadcrumb">
    <div class="wrap">
      <ol>
        ${items}
      </ol>
    </div>
  </nav>`;
}
function breadcrumbSchema(crumbs) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url ? (c.url.startsWith('http') ? c.url : SITE_URL + (c.url.startsWith('/') ? c.url : '/' + c.url)) : undefined
    }))
  }).replace(/</g, '\\u003c');
}

function sheetJsonLd(p) {
  const canonical = SITE_URL + p.pageUrl;
  const img = p.hasThumb ? p.thumbAbs : (SITE_URL + '/assets/images/og_image.png');
  const ccssDotted = `CCSS.MATH.CONTENT.${p.ccss}`;
  const learning = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: `${p.name} — 4-in-1 Skill Sheet`,
    description: p.about,
    url: canonical,
    image: img,
    learningResourceType: '4-in-1 Skill Sheet (Learn, Practice, Apply, Exit Ticket)',
    educationalUse: ['instruction', 'practice', 'assessment'],
    educationalLevel: `Grade ${p.grade}`,
    teaches: p.ccssText || p.name,
    educationalAlignment: {
      '@type': 'AlignmentObject',
      alignmentType: 'teaches',
      educationalFramework: 'Common Core State Standards',
      targetName: ccssDotted,
      targetDescription: p.ccssText || undefined
    },
    inLanguage: 'en',
    isAccessibleForFree: !!p.free,
    audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' },
    provider: { '@type': 'Organization', name: 'Math Class 678', url: SITE_URL }
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
      { '@type': 'ListItem', position: 2, name: 'Catalog', item: SITE_URL + '/catalog.html' },
      { '@type': 'ListItem', position: 3, name: `Grade ${p.grade}`, item: `${SITE_URL}/catalog.html?grade=${p.grade}` },
      { '@type': 'ListItem', position: 4, name: p.name, item: canonical }
    ]
  };
  const out = [learning, crumbs];
  if (p.v5.video) out.push({ '@context': 'https://schema.org', '@type': 'VideoObject', name: `${p.name}: 20-second preview`,
    description: `The ${p.name} Teacher Deck and student packet for ${gradeOrdinal(p.grade)} grade (${p.ccss}).`,
    thumbnailUrl: SITE_URL + p.v5.poster, contentUrl: SITE_URL + p.v5.video, uploadDate: videoDate('2026-10-05'), duration: 'PT20S' });
  return JSON.stringify(out).replace(/</g, '\\u003c');
}


/* ============================================================================
   PAGE: individual standard content pages — /standards/{slug}.html
   Teacher-facing: explanation, worked examples, common mistakes, tip, skill CTA
   ============================================================================ */
function pageStandard(std) {
  const ccss    = std.ccss;
  const grade   = std.grade;
  const gO      = gradeOrdinal(grade);
  const gradeCls = `sheet--${grade}`;
  const strandN = STRAND_NAME[std.strand] || std.strand;
  const ccssText = CCSS_TEXT[ccss] || '';
  const errors  = STD_ERRORS[ccss] || [];

  // Linked products
  const linkedProducts = (std.sheets || [])
    .map(num => products.find(p => String(p.num) === String(num)))
    .filter(Boolean);

  // Page title: short formula keeps all 93 standards pages under 70 chars (Bing/Google threshold).
  // 4 titles exceed 70 even with the short formula — page-title-only overrides below; H1 unchanged.
  const STD_TITLE_SHORT = {
    '6.G.A.3': 'Coordinate Plane Polygons & Quadrilaterals',
    '7.EE.A.1': 'Like Terms & the Distributive Property',
    '6.NS.B.4': 'Greatest Common Factor & LCM',
    '6.NS.C.7': 'Comparing Rationals & Absolute Value',
    '6.EE.B.5+B.6': 'Solutions to Equations & Variables',
    '6.NS.C.5+C.6a': 'Positive & Negative Numbers',
  };
  const titleBase = STD_TITLE_SHORT[ccss] || std.title;
  const title    = `${titleBase} — ${ccss} | Math Class 678`;
  const metaDesc = `Classroom-tested explanation, worked examples, and common mistakes for ${ccss} ${std.title}. Tips from a middle school math teacher with 25+ years in the classroom.`.slice(0, 158);

  // Explanation paragraphs
  const explanHtml = (std.explanation || []).map(p => `<p>${esc(p)}</p>`).join('\n          ');

  // Worked examples
  const examplesHtml = (std.examples || []).map((ex, i) => `
          <div class="std-example">
            <div class="std-example__head">
              <span class="std-example__num">Example ${i + 1}</span>
              ${ex.label ? `<span class="std-example__label">${esc(ex.label)}</span>` : ''}
            </div>
            <div class="std-example__problem">${esc(ex.problem)}</div>
            <div class="std-example__steps">
              ${(ex.steps || []).map((s, si) => `<div class="std-example__step"><span class="std-example__stepnum">Step ${si + 1}</span><span class="std-example__steptext">${esc(s)}</span></div>`).join('\n              ')}
            </div>
            <div class="std-example__answer"><span class="std-example__answerlabel">Answer</span><span class="std-example__answerval">${esc(ex.answer)}</span></div>
          </div>`).join('');

  // Common mistakes
  const mistakesHtml = errors.length ? errors.map(e => `
          <div class="mistake-card">
            <div class="mistake-card__wrong">
              <span class="mistake-card__tag">What students write</span>
              <span class="mistake-card__work">${esc(e.wrong)}</span>
            </div>
            <div class="mistake-card__fix">
              <span class="mistake-card__tag mistake-card__tag--fix">The fix</span>
              <span class="mistake-card__work">${esc(e.fix)}</span>
            </div>
            ${e.prompt ? `<div class="mistake-card__prompt">
              <span class="mistake-card__tag mistake-card__tag--prompt">Try this</span>
              <span class="mistake-card__prompttext">${esc(e.prompt)}</span>
            </div>` : ''}
          </div>`).join('') : '';

  // The units that teach it (Oct 29 2026: the 6-8 skill sheet pages are gone; each lesson now sells inside its unit)
  const stdCodes = (() => { const [f, ...r] = String(ccss).split('+'); const stem = f.split('.').slice(0, 2).join('.'); return [f, ...r.map(x => `${stem}.${x}`)]; })();
  const stdUnits = [...new Set(linkedProducts.map(p => CUR_UNIT_OF_SHEET[String(p.num)])
    .concat(CUR_GRADES.flatMap(C => C.units.filter(u => u.lessons.some(l => l.ccss.some(c => stdCodes.includes(c))))))
    .filter(Boolean))];
  const sheetCTAHtml = stdUnits.map(u => `<div class="std-sheet-cta">
        <div class="std-sheet-cta__media"><img src="${u.listing.img}" alt="${esc(u.listing.title)}" width="600" height="600" loading="lazy" decoding="async"></div>
        <div class="std-sheet-cta__body">
          <div class="std-sheet-cta__meta"><span class="sheet-chip">${esc(u.grade.name)}</span><span class="sheet-chip">Unit ${u.n}</span></div>
          <h3 class="std-sheet-cta__name">${esc(u.name)}</h3>
          <p class="std-sheet-cta__lessons">${u.lessons.filter(l => l.ccss.some(c => stdCodes.includes(c))).map(l => esc(l.skill)).join(', ')}</p>
          <a class="btn btn--primary" href="${u.pageUrl}" aria-label="See ${esc(u.grade.name)} Unit ${u.n}: ${esc(u.name)}">See the unit ${ICON.arrow}</a>
        </div>
      </div>`).join('');

  // JSON-LD
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${std.title} Teaching Tips — ${ccss}`,
    description: metaDesc,
    url: SITE_URL + `/standards/${std.slug}.html`,
    author: { '@type': 'Person', name: 'Math Class 678', url: SITE_URL },
    educationalAlignment: {
      '@type': 'AlignmentObject', alignmentType: 'teaches',
      educationalFramework: 'Common Core State Standards',
      targetName: `CCSS.MATH.CONTENT.${ccss}`
    },
    audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' }
  }).replace(/</g, '\\u003c');

  return head({
    title, desc: metaDesc,
    path: `standards/${std.slug}.html`,
    jsonld: jsonLd
  }) + nav(`grade-${grade}`) + `
<main id="main" class="std-page ${gradeCls}">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <div class="wrap">
      <ol>
        <li><a href="/">Home</a></li>
        <li><a href="${CUR[String(grade)].hub}">${gO} Grade</a></li>
        <li aria-current="page">${esc(ccss)}</li>
      </ol>
    </div>
  </nav>

  <section class="section std-hero">
    <div class="wrap std-hero__inner">
      <div class="std-hero__chips">
        <span class="sheet-chip sheet-chip--ccss">${esc(ccss)}</span>
        <span class="sheet-chip">${esc(gO)} Grade</span>
        <span class="sheet-chip">${esc(strandN)}</span>
      </div>
      <h1 class="std-hero__title">${esc(std.title)}</h1>
      <p class="std-hero__standard">${esc(ccssText)}</p>
    </div>
  </section>

  <section class="section std-content">
    <div class="wrap std-content__grid">
      <div class="std-content__main">

        <div class="std-block">
          <h2>How to explain it</h2>
          ${explanHtml}
        </div>

        ${examplesHtml ? `<div class="std-block">
          <h2>Worked examples</h2>
          <div class="std-examples">${examplesHtml}
          </div>
        </div>` : ''}

        ${mistakesHtml ? `<div class="std-block">
          <h2>Common mistakes</h2>
          <div class="std-mistakes">${mistakesHtml}
          </div>
        </div>` : ''}

        <div class="std-block">
          <h2>Teacher tip</h2>
          <p class="std-tip">${esc(std.tip || '')}</p>
        </div>

      </div>

      <aside class="std-content__side">
        ${sheetCTAHtml ? `<div class="std-side-block">
          <h2 class="std-side-block__title">Where it is taught</h2>
          ${sheetCTAHtml}
        </div>` : ''}
        ${(function(){ const terms=[...new Map((glossaryByCcss[std.ccss]||[]).map(t=>[t.slug,t])).values()]; if(!terms.length) return ''; const chips=terms.slice(0,14).map(glossaryChip).join(''); return `<div class="std-side-block keyvocab"><h2 class="std-side-block__title">Key vocabulary</h2><div class="keyvocab__chips">${chips}</div><a class="std-backlink" href="/word-wall.html#ww-${terms[0].grade.toLowerCase()}">More in the glossary ${ICON.arrow}</a></div>`; })()}
      </aside>
    </div>
  </section>

</main>
` + footer() + scripts();
}


const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<rect x="4" y="4" width="42" height="42" rx="8" fill="#1A3C34"/>
<rect x="54" y="4" width="42" height="42" rx="8" fill="#D4A017"/>
<rect x="4" y="54" width="42" height="42" rx="8" fill="#3FA9A2"/>
<rect x="54" y="54" width="42" height="42" rx="8" fill="#D85D5D"/></svg>`;

function glossaryChip(t){ return `<a class="gloss-chip gloss-chip--${t.accent}" href="${t.pageUrl}">${esc(t.term)}</a>`; }

function wordWallCardTile(t){
  return `<span class="gloss-tile gloss-tile--${t.accent}" aria-hidden="true">${SVG.mark}</span>`;
}

function pageWordWall(){
  const total = glossary.length;
  const gradeSection = g => {
    const terms = glossaryByGrade[g];
    const label = glossGradeLabel(g);
    const accent = GLOSSARY_ACCENT[g];
    let grouped;
    if (g === 'Algebra') {
      grouped = ALG_UNIT_ORDER.filter(u=>glossaryByUnit[u]).map(u => ({ head:u, items: glossaryByUnit[u].slice().sort((a,b)=>a.term.localeCompare(b.term)) }));
    } else {
      const byStrand = {};
      terms.forEach(t => { const s = (STRAND_NAME[t.strand]||t.strand||'Other'); (byStrand[s]=byStrand[s]||[]).push(t); });
      grouped = Object.keys(byStrand).sort().map(s => ({ head:s, items: byStrand[s].sort((a,b)=>a.term.localeCompare(b.term)) }));
    }
    return `
  <section class="section gloss-gradesec" id="ww-${g.toLowerCase()}">
    <div class="wrap">
      <div class="gloss-gradesec__head reveal">
        <span class="eyebrow eyebrow--${accent}">${esc(label)}</span>
        <h2>${esc(label)} vocabulary</h2>
        <p>${terms.length} terms, organized by ${glossGroupNoun(g)}. Each links to a full definition page with worked examples and the key rule.</p>
      </div>
      ${grouped.map(grp => `
      <div class="gloss-group">
        <h3 class="gloss-group__head">${esc(grp.head)}</h3>
        <div class="gloss-chips">${grp.items.map(glossaryChip).join('')}</div>
      </div>`).join('')}
    </div>
  </section>`;
  };
  const switchLinks = GLOSSARY_GRADES.map(g => `<a class="gloss-switch__link gloss-switch__link--${GLOSSARY_ACCENT[g]}" href="#ww-${g.toLowerCase()}">${glossGradeLabel(g)}</a>`).join('');
  return head({
    title:'Math Vocabulary Glossary — Grades 5–8, Algebra 1 & Geometry | Free',
    desc:`A free math vocabulary glossary for grades 5\u20138, Algebra 1, and Geometry \u2014 ${total} terms with student-friendly definitions, worked examples and key rules.`,
    path:'word-wall.html',
    jsonld: breadcrumbSchema([{name:'Home',url:'/'},{name:'Glossary',url:'/word-wall.html'}])
  }) + nav('word-wall') + `
<main id="main">
  ${breadcrumb([{name:'Home',url:'/'},{name:'Glossary'}])}
  <section class="gloss-hero">
    <div class="gloss-hero__bg" role="presentation"></div>
    <div class="wrap gloss-hero__wrap">
      <div class="gloss-hero__inner reveal">
        <span class="eyebrow" style="color:var(--gold-soft)">Free math glossary</span>
        <h1>The Math Class 678 Math Glossary</h1>
        <p>A free, searchable vocabulary reference for grades 5\u20138, Algebra 1, and Geometry \u2014 ${total} terms, each with a plain-language definition, two worked examples, and the one rule that matters.</p>
        <div class="gloss-switch">${switchLinks}</div>
      </div>
    </div>
  </section>
  ${GLOSSARY_GRADES.map(gradeSection).join('')}
  <section class="section gloss-cta-band">
    <div class="wrap">
      <div class="method__head reveal" style="margin-bottom:1.6rem">
        <span class="eyebrow" style="color:var(--gold-soft)">From words to skills</span>
        <h2>Teach the skill behind the word</h2>
        <p>Every 6th, 7th and 8th grade term links to its standard and the unit that teaches it. Each lesson has guided notes, practice, homework and an interactive Teacher Deck.</p>
      </div>
      <a class="btn btn--primary" href="/catalog.html">See the units ${ICON.arrow}</a>
    </div>
  </section>
</main>
` + footer() + scripts();
}


// Glossary maths. The master CSVs author exponents with a caret (x^2, 10^5) so
// they stay easy to edit; nothing ever ships a caret. supHtml() renders real
// <sup> markup for the page, supText() gives a raised-glyph form for the
// plain-text slots (meta description, JSON-LD) where markup is not allowed.
const SUP_GLYPH = {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴',
                   '5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const CARET_RE = /([A-Za-z0-9)\]])\^(-?)(\d+)/g;
function supHtml(s){ return esc(String(s||'')).replace(CARET_RE,
  (m,b,neg,n) => b + '<sup>' + (neg ? '−' : '') + n + '</sup>'); }
function supText(s){ return String(s||'').replace(CARET_RE,
  (m,b,neg,n) => b + (neg ? '⁻' : '') + [...n].map(c => SUP_GLYPH[c] || c).join('')); }

// Titles must survive Google's ~60-character cut, so the site suffix is only
// added when it fits.
function glossTitle(term, gradeLabel){
  const base = `${term} — ${gradeLabel} Math Definition`;
  const full = `${base} | Math Class 678`;
  return full.length <= 60 ? full : base;
}

// A description that earns the click: the definition first, then the grade and
// standard, which is also what separates two cross-grade pages that share a
// definition. Trimmed on a word boundary, never mid-word.
function glossDesc(definition, gradeLabel, code, max){
  max = max || 156;
  const def = supText(definition).replace(/\s+/g,' ').trim();
  const esclen = t => t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').length;
  const tails = [
    `${gradeLabel} math vocabulary${code ? ', ' + code : ''}. Definition, examples and key rule.`,
    `${gradeLabel} math vocabulary${code ? ', ' + code : ''}. Definition and examples.`,
    `${gradeLabel} math vocabulary${code ? ', ' + code : ''}.`,
    `${gradeLabel} math vocabulary.`,
  ];
  // Budget on the escaped length: &amp; and &lt; cost more than one character,
  // and it is the attribute Google truncates.
  const fits = (a, b) => esclen(b ? a + ' ' + b : a) <= max;

  for (const tail of tails) if (fits(def, tail)) return def + ' ' + tail;

  // Too long to keep whole: trim the definition on a word boundary so the grade
  // and standard still make it in — that is what separates two cross-grade pages.
  const shortest = tails[tails.length - 1];
  let cut = def;
  while (cut.length > 40 && !fits(cut + '…', shortest)) {
    cut = cut.slice(0, cut.lastIndexOf(' '));
  }
  cut = cut.replace(/[,;:.\s]+$/,'');
  return fits(cut + '…', shortest) ? cut + '… ' + shortest : def.slice(0, max - 1);
}


function definedTermJsonLd(t){
  const canonical = SITE_URL + t.pageUrl;
  const dt = {
    '@context':'https://schema.org','@type':'DefinedTerm',
    name:t.term, description:supText(t.definition),
    inDefinedTermSet:{ '@type':'DefinedTermSet', name:'Math Class 678 Math Glossary', url:SITE_URL+'/word-wall.html' },
    url:canonical
  };
  if (t.primaryCcss) dt.termCode = t.primaryCcss;
  const crumbs = { '@context':'https://schema.org','@type':'BreadcrumbList', itemListElement:[
    {'@type':'ListItem',position:1,name:'Home',item:SITE_URL+'/'},
    {'@type':'ListItem',position:2,name:'Glossary',item:SITE_URL+'/word-wall.html'},
    {'@type':'ListItem',position:3,name:glossGradeLabel(t.grade),item:SITE_URL+'/word-wall.html#ww-'+t.grade.toLowerCase()},
    {'@type':'ListItem',position:4,name:t.term,item:canonical}
  ]};
  return JSON.stringify([dt,crumbs]).replace(/</g,'\\u003c');
}

function pageGlossaryTerm(t){
  const gLabel = glossGradeLabel(t.grade);
  const eyebrowUnit = t.grade === 'Algebra' ? t.strand : (STRAND_NAME[t.strand] || t.strand || '');
  // WHERE THIS SHOWS UP
  let whereHtml = '';
  if (t.isCcssKeyed) {
    const stdLinks = [], unitLinks = [];
    t.allCcss.forEach(code => {
      if (standardsMap[code]) stdLinks.push(`<a class="sheet-chip sheet-chip--ccss" href="/standards/${standardsMap[code].slug}.html">${esc(code)} \u00b7 teaching tips</a>`);
      // Oct 29 2026: the units that teach the standard (the 6-8 sheet and bundle pages are gone)
      CUR_GRADES.forEach(C => C.units.filter(u => u.lessons.some(l => l.ccss.includes(code))).forEach(u => {
        unitLinks.push(`<a class="sheet-chip" href="${u.pageUrl}">${esc(C.ord)} Grade Unit ${u.n}: ${esc(u.name)}</a>`);
      }));
    });
    const blocks = [];
    if (stdLinks.length)   blocks.push(`<div class="gloss-where__grp"><h3>Standard</h3><div class="gloss-where__chips">${[...new Set(stdLinks)].join('')}</div></div>`);
    if (unitLinks.length)  blocks.push(`<div class="gloss-where__grp"><h3>Taught in</h3><div class="gloss-where__chips">${[...new Set(unitLinks)].join('')}</div></div>`);
    if (blocks.length) {
      whereHtml = `<div class="gloss-side-block"><h2 class="gloss-side-block__title">Where this shows up</h2>${blocks.join('')}</div>`;
    } else {
      // Product-light fallback (5th, Geometry — no 6–8 catalog products for these standards):
      // show the domain/topic name so the section is never empty. Generalizes the Algebra exception.
      const unitName = STRAND_NAME[t.strand] || t.strand || '';
      const whereHead = t.grade === 'Geometry' ? 'Geometry topic' : t.grade + ' domain';
      if (unitName) whereHtml = `<div class="gloss-side-block"><h2 class="gloss-side-block__title">Where this shows up</h2>
        <div class="gloss-where__grp"><h3>${esc(whereHead)}</h3><p class="gloss-where__unit">${esc(unitName)}</p></div></div>`;
    }
  } else {
    whereHtml = `<div class="gloss-side-block"><h2 class="gloss-side-block__title">Where this shows up</h2>
      <div class="gloss-where__grp"><h3>Algebra 1 unit</h3><p class="gloss-where__unit">${esc(t.strand)}</p></div></div>`;
  }
  // siblings (same grade / same key)
  const sibs = t.related.map(s => glossaryBySlug[s]).filter(Boolean).slice(0,6);
  const sibHtml = sibs.length ? `<div class="gloss-side-block"><h2 class="gloss-side-block__title">Related terms</h2><div class="gloss-where__chips">${sibs.map(glossaryChip).join('')}</div></div>` : '';
  // cross-grade twins
  const twins = (glossaryByNorm[normTerm(t.term)]||[]).filter(x => x.slug !== t.slug);
  const twinHtml = twins.length ? `<div class="gloss-side-block"><h2 class="gloss-side-block__title">Same term, other grades</h2><div class="gloss-where__chips">${twins.map(x=>`<a class="gloss-chip gloss-chip--${x.accent}" href="${x.pageUrl}">${x.grade==='Algebra'?'Algebra 1':x.grade} \u00b7 ${esc(x.term)}</a>`).join('')}</div></div>` : '';

  const exHtml = [t.ex1,t.ex2].filter(Boolean).map(e => `<li>${supHtml(e)}</li>`).join('');
  const codeLine = t.isCcssKeyed ? (t.allCcss.join('  \u00b7  ') || t.primaryCcss) : 'Algebra 1 \u00b7 ' + t.strand;

  return head({
    title:glossTitle(t.term, gLabel),
    desc:glossDesc(t.definition, gLabel, t.isCcssKeyed ? t.primaryCcss : t.strand, 156),
    path:'word-wall/'+t.slug+'.html',
    jsonld: definedTermJsonLd(t)
  }) + nav('word-wall') + `
<main id="main">
  ${breadcrumb([{name:'Home',url:'/'},{name:'Glossary',url:'/word-wall.html'},{name:gLabel,url:'/word-wall.html#ww-'+t.grade.toLowerCase()},{name:t.term}])}
  <section class="section gloss-term">
    <div class="wrap gloss-term__grid">
      <div class="gloss-term__main">
        <div class="gloss-term__hero">
          ${wordWallCardTile(t)}
          <div>
            <span class="eyebrow eyebrow--${t.accent}">${esc(gLabel)}${eyebrowUnit?' \u00b7 '+esc(eyebrowUnit):''}</span>
            <h1 class="gloss-term__title">${esc(t.term)}</h1>
            <p class="gloss-term__code">${esc(codeLine)}</p>
          </div>
        </div>
        <div class="gloss-block gloss-block--def">
          <h2>Definition</h2>
          <p class="gloss-def">${supHtml(t.definition)}</p>
        </div>
        ${glossTeachBand(t)}
        ${exHtml ? `<div class="gloss-block">
          <h2>Examples</h2>
          <ul class="gloss-ex">${exHtml}</ul>
        </div>` : ''}
        ${t.keyRule ? `<div class="gloss-block gloss-block--rule">
          <h2>Key rule</h2>
          <p class="gloss-rule">${supHtml(t.keyRule)}</p>
        </div>` : ''}
        ${t.memoryHook ? `<div class="gloss-block gloss-block--hook">
          <h2>Memory hook</h2>
          <p class="gloss-hook">${supHtml(t.memoryHook)}</p>
        </div>` : ''}
      </div>
      <aside class="gloss-term__side">
        <div class="gloss-side-block gloss-side-block--cta">
          <span class="gloss-cta__tile gloss-cta__tile--${t.accent}">${SVG.mark}</span>
          <h2 class="gloss-side-block__title">Practice it free</h2>
          <p>A full lesson from every course, warm-ups, pacing guides and planning tools, all free on Teachers Pay Teachers.</p>
          <a class="btn btn--primary btn--sm" href="/free.html">See the free resources ${ICON.arrow}</a>
        </div>
        ${whereHtml}
        ${sibHtml}
        ${twinHtml}
        <div class="gloss-side-block">
          <a class="std-backlink" href="/word-wall.html#ww-${t.grade.toLowerCase()}">All ${esc(gLabel)} terms ${ICON.arrow}</a>
        </div>
      </aside>
    </div>
  </section>
</main>
` + footer() + scripts();
}

/* ============================================================================
   FREEBIE PAGE — one per free resource, links to its free TPT listing (S11 build; Kit gate removed Oct 12 2026)
   ============================================================================ */
/* Dec 5 2026: the free sub plan and end of year pages point to the paid sets that follow on from them. */
function freebieNextBand(f) {
  const id = (String(f.tptUrl).match(/-(\d{6,9})$/) || [])[1];
  const eoy = { '16213887': 6, '16214437': 7, '16214461': 8 }[id];
  if (id === '16214563') return `<section class="section cr-alt">
    <div class="wrap cr-cta">
      <div><span class="eyebrow">When you need more days</span><h2>Emergency sub plans for each grade</h2><p>Three more no-prep, self-checking days for 6th, 7th or 8th grade, each reviewing the grade before, or all nine days in the bundle.</p></div>
      <a class="btn btn--primary" href="/sub-plans.html">See the sub plans ${ICON.arrow}</a>
    </div>
  </section>`;
  if (eoy) return `<section class="section cr-alt">
    <div class="wrap cr-cta">
      <div><span class="eyebrow">The full final</span><h2>${eoy}th grade math end of year review and test</h2><p>A ${EOY_BY_GRADE[eoy].review}-question review of all ${EOY_BY_GRADE[eoy].units.length} units, then a final test in two forms (30 questions, 45 points each), with worked answer keys and an item analysis.</p></div>
      <a class="btn btn--primary" href="/end-of-year-review.html#${EOY_BY_GRADE[eoy].key}">See the end of year review ${ICON.arrow}</a>
    </div>
  </section>`;
  return '';
}
function pageFreebie(f){
  const accent = String(f.grade).match(/^6/)?'teal':String(f.grade).match(/^7/)?'coral':String(f.grade).match(/^8/)?'navy':'gold';
  const thumbHtml = f.thumb
    ? `<img src="/assets/images/freebies/${f.thumb}" alt="${esc(f.name)} \u2014 free ${esc(f.gradeLabel)} math resource from Math Class 678" width="900" height="900" loading="lazy" decoding="async">`
    : (f.hasSheetThumb
        ? `<img src="${f.thumbSheet}" alt="${esc(f.name)} \u2014 free ${esc(f.gradeLabel)} math resource from Math Class 678" width="900" height="900" loading="lazy" decoding="async">`
        : `<span class="freebie-tile freebie-tile--${accent}">${SVG.mark}</span>`);
  const offer = JSON.stringify({
    '@context':'https://schema.org','@type':'LearningResource',
    name:f.fullTitle, url:SITE_URL+f.pageUrl,
    isAccessibleForFree:true, educationalUse:['instruction'],
    audience:{'@type':'EducationalAudience',educationalRole:'teacher'},
    provider:{'@type':'Organization',name:'Math Class 678',url:SITE_URL}
  }).replace(/</g,'\\u003c');
  const bcSchema = breadcrumbSchema([{name:'Home',url:'/'},{name:'Free Resources',url:'/free.html'},{name:f.name,url:f.pageUrl}]);
  return head({
    title:(() => { const nm = f.name.replace(/\s*\(?\bFREE\b\)?\s*/g, ' ').trim(); return fitTitle([`${nm} \u2014 Free ${f.gradeLabel} Math Download | Math Class 678`, `${nm} \u2014 Free ${f.gradeLabel} Math Download`, `${nm} | Free Download`, nm]); })(),
    desc:`Get ${f.fullTitle} free. The download is on its free Teachers Pay Teachers listing.`.slice(0,158),
    path:'free/'+f.slug+'.html',
    jsonld:'['+offer+','+bcSchema+']'
  }) + nav('free') + `
<main id="main">
  ${breadcrumb([{name:'Home',url:'/'},{name:'Free Resources',url:'/free.html'},{name:f.name}])}
  <section class="section freebie freebie--bg">
    <div class="wrap freebie__grid">
      <div class="freebie__copy reveal">
        <span class="eyebrow eyebrow--${accent}">Free \u00b7 ${esc(f.gradeLabel)}</span>
        <h1>${esc(f.name)}</h1>
        <p class="freebie__lead">${esc(f.fullTitle)}</p>
        <ul class="freebie__list">
          <li>Free on Teachers Pay Teachers \u2014 one click to the listing</li>
          <li>Download it there; it stays in your TPT purchases for later</li>
          <li>From Math Class 678, math curriculum for grades 5 to 8 and Algebra 1</li>
        </ul>
      </div>
      <div class="freebie__panel reveal">
        <figure class="freebie__thumb">${thumbHtml}</figure>
        <div class="freebie__card">
          <a class="btn btn--primary freebie__btn" href="${f.tptUrl}" target="_blank" rel="noopener">Get it free on TPT ${ICON.ext}</a>
          <a class="freebie__more" href="/free.html">See every free resource ${ICON.arrow}</a>
        </div>
      </div>
    </div>
  </section>
  ${freebieNextBand(f)}
</main>
` + footer() + scripts();
}

/* ============================================================================
   INDIANA ILEARN — flagship state-testing branch (grades 3-8)
   hub + 6 grade pages + 75 individual listing pages. Data: ilearn_data.json
   (assembled from the state-testing project's catalog of record). All product
   CTAs route to live TPT listings. Legal: not affiliated with IDOE (disclaimer
   on every page).
   ============================================================================ */
const ILEARN = JSON.parse(fs.readFileSync(path.join(ROOT, 'ilearn_data.json'), 'utf8'));
const IL_GRADES = ['3', '4', '5', '6', '7', '8'];
const IL_SLOT_RANK = { cp1: 1, cp2: 2, cp3: 3, sum: 4, bundle: 5, 'cp1-intervention': 6, 'cp2-intervention': 7, 'cp3-intervention': 8, 'cp1-bundle': 9, 'cp2-bundle': 10, 'cp3-bundle': 11, 'complete-system': 12 };
const ilByGrade = {};
IL_GRADES.forEach(g => { ilByGrade[g] = ILEARN.listings.filter(r => String(r.grade) === g).sort((a, b) => (IL_SLOT_RANK[a.slot] || 99) - (IL_SLOT_RANK[b.slot] || 99)); });
const ilBands = ILEARN.listings.filter(r => r.category === 'band-bundle');
const ilBySlug = {}; ILEARN.listings.forEach(r => { ilBySlug[r.slug] = r; });
const ilFind = (g, slot) => ilByGrade[String(g)].find(r => r.slot === slot);
const ilBandFor = g => ilBands.find(b => b.grade === (Number(g) <= 5 ? 'band-3-5' : 'band-6-8'));
const ilUrl = r => '/ilearn/' + r.slug + '.html';
const ilImg = r => r.thumb ? `/assets/images/ilearn/${r.thumb}` : '';
const ilMoney = n => '$' + Number(n).toFixed(2);
const IL_SEASON = { cp1: 'Fall', cp2: 'Winter', cp3: 'Spring', sum: 'Year mock' };

/* flat ordering for prev/next across every ILEARN listing page */
const ilOrder = [];
IL_GRADES.forEach(g => ilByGrade[g].forEach(r => ilOrder.push(r)));
ilBands.forEach(b => ilOrder.push(b));
const ilIndex = {}; ilOrder.forEach((r, i) => { ilIndex[r.slug] = i; });

function ilStandardsList(item, opts) {
  opts = opts || {};
  const total = ILEARN.grades[String(item.grade)] ? ILEARN.grades[String(item.grade)].standards_total : (item.standards || []).length;
  // compact strand summary — used for summative cards on grade pages (full list would be very long)
  if (opts.summary && item.standards_all && item.standards && item.standards.length) {
    const strands = [...new Set(item.standards.map(s => s.code.split('.').slice(0, 2).join('.')))];
    return `<div class="il-stds"><div class="il-stds__h">Standards covered &middot; all ${total}</div>
      <p class="il-stds__all">Every ${gradeOrdinal(String(item.grade))}-grade Indiana Academic Standard on the year&rsquo;s test &mdash; the full ${strands.map(s => `<span class="il-code">${esc(s)}</span>`).join(' ')} ${strands.length > 1 ? 'strands' : 'strand'}, including standards that appear only on the summative.</p></div>`;
  }
  if (item.standards_all && (!item.standards || !item.standards.length)) {
    return `<div class="il-stds"><div class="il-stds__h">Standards covered &middot; all ${total}</div>
      <p class="il-stds__all">Every ${gradeOrdinal(String(item.grade))}-grade Indiana Academic Standard on the year&rsquo;s test.</p></div>`;
  }
  if (!item.standards || !item.standards.length) return '';
  const head2 = item.standards_all
    ? `Standards covered &middot; all ${item.standards.length}`
    : `Standards covered`;
  return `<div class="il-stds"><div class="il-stds__h">${head2}</div>
    <ul>${item.standards.map(s => `<li><span class="il-code">${esc(s.code)}</span> ${esc(s.title)}</li>`).join('')}</ul></div>`;
}

function ilCover(r, cls) {
  const src = ilImg(r);
  if (src) return `<div class="${cls}"><img src="${src}" alt="${esc(r.ord + ' Grade Indiana ILEARN Math ' + r.short + ' cover')}" loading="lazy" decoding="async"></div>`;
  // fallback quadrant tile for band bundles / missing art
  return `<div class="${cls} il-cover--tile" aria-hidden="true"><span class="il-tile__q il-tile__q--tl"></span><span class="il-tile__q il-tile__q--tr"></span><span class="il-tile__q il-tile__q--bl"></span><span class="il-tile__q il-tile__q--br"></span></div>`;
}

function ilTptBtn(r, label) {
  return `<a class="btn btn--primary il-tpt" href="${r.url}" target="_blank" rel="noopener">${label || 'View on TPT'} ${ICON.ext}</a>`;
}

function ilDisclaimer() {
  return `<section class="il-disclaimer"><div class="wrap"><p>${esc(ILEARN.disclaimer)}</p></div></section>`;
}

/* teacher FAQ — shared across ILEARN pages; also emitted as FAQPage JSON-LD */
const IL_FAQ = [
  { q: 'What is an ILEARN checkpoint?', a: 'Indiana’s ILEARN is a through-year assessment: students in grades 3–8 take three checkpoints across the school year plus a summative in the spring, in both math and ELA. Each checkpoint covers a specific set of standards for that part of the year. These practice sets mirror that structure, in the state’s own windows.' },
  { q: 'Are these aligned to Indiana standards?', a: 'Yes. Every item is original, built to the 2023 Indiana Academic Standards and the published ILEARN checkpoint blueprint, and grouped by the exact standards each checkpoint assesses. Nothing is copied from the live test or borrowed from a generic national bank.' },
  { q: 'Do I get answer keys?', a: 'Every item is fully worked out, not just given an answer letter, and each set includes an item analysis by standard — so once a packet is scored you can see which standards a student, or the whole class, still needs to work on.' },
  { q: 'Can I use these for remediation, not just practice?', a: 'Yes. The Intervention & Reteach listings run a six-part cycle for every standard — teacher page, student reference, targeted practice, error analysis, exit ticket and a data sheet — and finish with fresh reassessment items that appear in no other resource.' },
  { q: 'What’s the difference between a checkpoint, a bundle and the COMPLETE System?', a: 'A checkpoint is one practice test. A Checkpoint Bundle pairs that practice test with its matching reteach cycle at 20% off. The Full-Year Bundle is all four practice tests; the COMPLETE System is every practice test and every reteach cycle for the grade at 25% off.' },
  { q: 'How are they delivered?', a: 'As print-and-go PDFs through Teachers Pay Teachers. Every button here opens the matching TPT listing, where you can see the full preview and download after purchase.' }
];
function ilFaqSection() {
  return `<section class="section il-faq" id="faq">
    <div class="wrap">
      <div class="sec-head reveal"><div class="sec-head__t"><span class="eyebrow">Teacher questions</span><h2>What teachers ask first</h2></div></div>
      <div class="il-faq__list">
        ${IL_FAQ.map(f => `<details class="il-faq__item reveal"><summary>${esc(f.q)}</summary><div class="il-faq__a"><p>${esc(f.a)}</p></div></details>`).join('\n        ')}
      </div>
    </div>
  </section>`;
}
function ilFaqSchema() {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: IL_FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
}
function ilCrumbSchema(crumbs) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, ...(c.url ? { item: SITE_URL + c.url } : {}) })) };
}
function ilBreadcrumbNav(crumbs) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><div class="wrap"><ol>${crumbs.map(c => `<li>${c.url ? `<a href="${c.url}">${esc(c.name)}</a>` : `<span>${esc(c.name)}</span>`}</li>`).join('')}</ol></div></nav>`;
}

/* ---- grade landing page ------------------------------------------------- */
function pageIlearnGrade(g) {
  const G = ILEARN.grades[g];
  const gO = gradeOrdinal(g);
  const acc = G.accent;
  const list = ilByGrade[g];
  const practice = ['cp1', 'cp2', 'cp3', 'sum'].map(s => ilFind(g, s));
  const fyb = ilFind(g, 'bundle');
  const sys = ilFind(g, 'complete-system');
  const band = ilBandFor(g);
  const totalItems = practice.reduce((a, r) => a + (r.items || 0), 0);
  const prices = list.map(r => r.price);
  const winShort = { cp1: 'Sep 14 – Nov 13', cp2: 'Nov 16 – Feb 5', cp3: 'Feb 8 – Apr 9', sum: 'Apr 12 – May 7' };

  const timeline = ['cp1', 'cp2', 'cp3', 'sum'].map(s => {
    const r = ilFind(g, s);
    return `<div class="il-tl__node${s === 'sum' ? ' il-tl__node--sum' : ''}"><span class="il-tl__dot"></span><div class="il-tl__ph">${s === 'sum' ? 'Summative' : 'Checkpoint ' + s.slice(2)}</div><div class="il-tl__win">${winShort[s]}</div><div class="il-tl__meta">${s === 'sum' ? 'all ' + G.standards_total + ' standards' : G.cp_standards[s] + ' standards'}</div></div>`;
  }).join('');

  // checkpoint card with cross-sell to the matching intervention + checkpoint bundle
  const cpCard = (s) => {
    const r = ilFind(g, s);
    const cp = s === 'sum' ? null : s.slice(2);
    const iv = cp ? ilFind(g, 'cp' + cp + '-intervention') : null;
    const cb = cp ? ilFind(g, 'cp' + cp + '-bundle') : null;
    const facts = [];
    if (!r.standards_all) facts.push(`<span class="il-fact"><span class="mono">${r.standards.length}</span> standards</span>`);
    else facts.push(`<span class="il-fact"><span class="mono">${G.standards_total}</span> standards</span>`);
    facts.push(`<span class="il-fact"><span class="mono">${r.items}</span> items</span>`);
    facts.push(`<span class="il-fact"><span class="mono">${r.pages}</span> pages</span>`);
    const cross = (iv && cb) ? `<div class="il-cross"><b>Close the gaps:</b> add <a href="${ilUrl(iv)}">${iv.short.replace(' & Reteach', '')}</a> (${iv.standards.length} standards, reteach cycle) &mdash; or take both in the <a href="${ilUrl(cb)}">Checkpoint ${cp} Bundle</a> at 20% off (${ilMoney(cb.price)}).</div>` : '';
    return `<article class="il-cp reveal il-acc--${acc}${s === 'sum' ? ' il-cp--sum' : ''}">
      ${ilCover(r, 'il-cp__cover')}
      <div class="il-cp__body">
        <div class="il-cp__top"><span class="il-cp__tag">${s === 'sum' ? 'Summative' : 'Checkpoint ' + cp} &middot; ${IL_SEASON[s]}</span><span class="il-cp__win"><b>Window</b> ${r.window}${r.retest ? ' &middot; retest to Apr 9' : ''}</span></div>
        <h3>${esc(r.short)}</h3>
        <div class="il-facts">${facts.join('')}</div>
        <p class="il-cp__desc">${esc(r.seo)}</p>
        ${ilStandardsList(r, { summary: s === 'sum' })}
        <div class="il-cp__actions"><span class="il-price">${ilMoney(r.price)}</span>${ilTptBtn(r)}<a class="il-detail" href="${ilUrl(r)}">Full details ${ICON.arrow}</a></div>
        ${cross}
      </div>
    </article>`;
  };

  // bundle ladder
  const rung = (r, feature, tierLabel, blurb, metrics) => `<div class="il-rung reveal${feature ? ' il-rung--feature' : ''}">
    <span class="il-rung__tier">${tierLabel}</span>
    <h3>${esc(r.short === 'ULTIMATE Bundle' ? (r.grade.replace('band-', 'Grades ') + ' ULTIMATE') : r.short)}</h3>
    <p class="il-rung__blurb">${blurb}</p>
    <div class="il-rung__pr"><span class="now">${ilMoney(r.price)}</span>${r.discount ? `<span class="off">${r.discount}% off</span>` : `<span class="off">${r.slot === 'complete-system' ? '25% off' : '20% off'}</span>`}</div>
    <div class="il-rung__metrics">${metrics.map(m => `<div><b>${m[0]}</b>${m[1]}</div>`).join('')}</div>
    <div class="il-rung__go">${ilTptBtn(r)}</div>
  </div>`;

  const ladder = [
    rung(fyb, false, 'The four practice tests', `All three checkpoint practice tests plus the summative mock &mdash; every one of the ${G.standards_total} ${gO}-grade standards, in one download.`, [[fyb.items, 'items'], [fyb.pages, 'pages'], [4, 'tests']]),
    rung(sys, true, 'Practice + every reteach', 'Every practice test and every intervention for the whole year. Assess, reteach and reassess all year without repeating a question.', [[sys.items, 'items'], [sys.pages, 'pages'], [7, 'resources']]),
    band ? rung(band, false, band.grade.replace('band-', 'Grades '), `The whole ${band.grade.replace('band-', '')} band &mdash; every checkpoint and summative across those grades. For a department or a teacher who moves grades.`, [[band.items.toLocaleString(), 'items'], [band.pages.toLocaleString(), 'pages'], [band.listings, 'listings']]) : ''
  ].join('');

  const gradeChips = IL_GRADES.map(gg => `<a class="il-gchip il-acc--${ILEARN.grades[gg].accent}${gg === g ? ' is-current' : ''}" href="/ilearn/grade-${gg}.html"><span class="il-gchip__dot"></span>Grade ${gg}</a>`).join('');

  const crumbs = [{ name: 'Home', url: '/' }, { name: 'Indiana ILEARN', url: '/ilearn.html' }, { name: `Grade ${g} Math` }];
  const jsonld = JSON.stringify([
    ilCrumbSchema(crumbs),
    ilFaqSchema(),
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${gO} Grade Indiana ILEARN Math Practice`, url: `${SITE_URL}/ilearn/grade-${g}.html`, description: `Indiana ILEARN math practice for ${gO} grade: three checkpoints plus the summative, with interventions and bundles.`, isPartOf: { '@type': 'WebSite', name: 'Math Class 678', url: SITE_URL } }
  ]).replace(/</g, '\\u003c');

  return head({
    title: `${gO} Grade Indiana ILEARN Math Practice — Checkpoints & Summative | Math Class 678`,
    desc: `${gO} grade Indiana ILEARN math practice: three checkpoints plus the summative, built to the Indiana Academic Standards. ${totalItems} original items with worked keys and item analysis by standard.`,
    path: `ilearn/grade-${g}.html`,
    ogImage: SITE_URL + ilImg(fyb),
    jsonld
  }) + nav('ilearn') + `
<main id="main" class="il-page il-acc--${acc}">
  ${ilBreadcrumbNav(crumbs)}
  <section class="il-hero">
    <div class="wrap il-hero__in">
      <span class="il-eyebrow"><span class="il-eyebrow__pill">Indiana ILEARN</span> Grade ${g} Math &middot; SY 2026–27</span>
      <h1>The whole ILEARN year for Grade&nbsp;${g}, one checkpoint at a time.</h1>
      <p class="il-hero__lede">Three checkpoints and a summative, built to the 2023 Indiana Academic Standards. <b>${totalItems} original items</b> with worked answer keys and an item analysis by standard &mdash; so a scored packet turns into a reteaching list, not just a grade.</p>
      <div class="il-hero__cta">
        ${ilTptBtn(fyb, 'See the Full-Year Bundle')}
        <a class="btn btn--on-dark" href="#checkpoints">Browse the checkpoints</a>
      </div>
      <div class="il-hero__stats">
        <div><span class="v">4</span><span class="k">Assessments</span></div>
        <div><span class="v">${G.standards_total}</span><span class="k">Standards covered</span></div>
        <div><span class="v">${totalItems}</span><span class="k">Original items</span></div>
        <div><span class="v">12</span><span class="k">Grade ${g} listings</span></div>
      </div>
      <div class="il-tl">
        <div class="il-tl__h">The 2026–27 testing year</div>
        <div class="il-tl__track">${timeline}</div>
      </div>
    </div>
  </section>

  <section class="il-trust"><div class="wrap il-trust__in">
    <div class="il-trust__item"><b>Built to Indiana standards</b><span>Original items, to the 2023 Academic Standards and checkpoint blueprint</span></div>
    <div class="il-trust__item"><b>Item analysis by standard</b><span>A scored packet becomes a targeted reteaching list</span></div>
    <div class="il-trust__item"><b>Worked answer keys</b><span>Every item solved, not just an answer letter</span></div>
    <div class="il-trust__item"><b>Print-and-go PDFs</b><span>Delivered through TPT, ready the next morning</span></div>
  </div></section>

  <section class="section il-cycle-sec"><div class="wrap">
    <div class="sec-head reveal"><div class="sec-head__t"><span class="eyebrow">How the line works</span><h2>One cycle, run three times, then a full-year mock</h2><p>Every checkpoint follows the same teacher workflow. The practice test finds the gap; the intervention closes it &mdash; without a student ever seeing the same question twice.</p></div></div>
    <div class="il-cycle">
      <div class="il-cyc reveal"><span class="n">01</span><h3>Assess</h3><p>Run the checkpoint practice test in the state&rsquo;s format, in the state&rsquo;s window.</p></div>
      <div class="il-cyc reveal"><span class="n">02</span><h3>Analyze</h3><p>The item analysis by standard shows exactly which standards need another pass.</p></div>
      <div class="il-cyc reveal"><span class="n">03</span><h3>Reteach</h3><p>The intervention runs a six-part cycle per standard: teach, reference, practice, error analysis, exit ticket, data.</p></div>
      <div class="il-cyc reveal"><span class="n">04</span><h3>Reassess</h3><p>Fresh reassessment items &mdash; in no other resource &mdash; confirm the standard is closed.</p></div>
    </div>
  </div></section>

  <section class="section il-cps" id="checkpoints"><div class="wrap">
    <div class="sec-head reveal"><div class="sec-head__t"><span class="eyebrow">The four assessments</span><h2>Every Grade ${g} checkpoint, in order</h2><p>Each listing is sold on its own, so you can buy only the window you need &mdash; or step up to a bundle and save. Each has its own page with the full standard-by-standard breakdown.</p></div></div>
    <div class="il-cp__list">
      ${['cp1', 'cp2', 'cp3', 'sum'].map(cpCard).join('\n      ')}
    </div>
  </div></section>

  <section class="section il-ladder-sec" id="bundles"><div class="wrap">
    <div class="sec-head reveal"><div class="sec-head__t"><span class="eyebrow">Buy the year, save the most</span><h2>Three ways to bundle Grade ${g}</h2><p>Most teachers start with one checkpoint, then come back for the year. Each tier nests the one before it at a deeper discount.</p></div></div>
    <div class="il-ladder">${ladder}</div>
  </div></section>

  <section class="section il-grades-sec" id="grades"><div class="wrap">
    <div class="sec-head reveal"><div class="sec-head__t"><span class="eyebrow">Every grade, same system</span><h2>Teaching another grade? It&rsquo;s built too</h2><p>The Indiana ILEARN line runs the full span of tested grades, each with its own checkpoints, interventions and bundles.</p></div></div>
    <div class="il-grades-row">${gradeChips}</div>
    <p class="il-otherlines">Also building for other states &mdash; Texas STAAR is live for grades 3–4 with more on the way. Indiana ILEARN is our flagship line.</p>
  </div></section>

  ${ilFaqSection()}
  ${ilDisclaimer()}
</main>
` + footer() + scripts();
}

/* ---- individual listing page ------------------------------------------- */
function pageIlearnListing(r) {
  const g = String(r.grade);
  const isBand = r.category === 'band-bundle';
  const gO = isBand ? null : gradeOrdinal(g);
  const acc = isBand ? 'gold' : ILEARN.grades[g].accent;
  const idx = ilIndex[r.slug];
  const prev = ilOrder[idx - 1], next = ilOrder[idx + 1];

  // related listings for cross-sell
  let related = [];
  if (!isBand) {
    const cp = r.cp;
    if (r.category === 'practice' && cp) related = [ilFind(g, 'cp' + cp + '-intervention'), ilFind(g, 'cp' + cp + '-bundle'), ilFind(g, 'bundle')];
    else if (r.slot === 'sum') related = [ilFind(g, 'bundle'), ilFind(g, 'complete-system')];
    else if (r.category === 'intervention' && cp) related = [ilFind(g, 'cp' + cp), ilFind(g, 'cp' + cp + '-bundle'), ilFind(g, 'complete-system')];
    else if (r.category === 'checkpoint-bundle' && cp) related = [ilFind(g, 'cp' + cp), ilFind(g, 'cp' + cp + '-intervention'), ilFind(g, 'complete-system')];
    else if (r.slot === 'bundle') related = ['cp1', 'cp2', 'cp3', 'sum'].map(s => ilFind(g, s));
    else if (r.slot === 'complete-system') related = [ilFind(g, 'bundle'), ilFind(g, 'cp1-intervention'), ilFind(g, 'cp2-intervention'), ilFind(g, 'cp3-intervention')];
    related = related.filter(Boolean).filter(x => x.slug !== r.slug);
  } else {
    related = ilBands.filter(b => b.slug !== r.slug);
  }

  const facts = [];
  if (r.standards && r.standards.length && !r.standards_all) facts.push(`<span class="il-fact"><span class="mono">${r.standards.length}</span> standards</span>`);
  else if (r.standards_all && !isBand) facts.push(`<span class="il-fact"><span class="mono">${ILEARN.grades[g].standards_total}</span> standards</span>`);
  facts.push(`<span class="il-fact"><span class="mono">${(r.items || 0).toLocaleString()}</span> items</span>`);
  facts.push(`<span class="il-fact"><span class="mono">${(r.pages || 0).toLocaleString()}</span> pages</span>`);
  if (isBand) facts.push(`<span class="il-fact"><span class="mono">${r.listings}</span> listings</span>`);

  const desc = r.seo || (isBand ? `The ${r.grade.replace('band-', '')} band ULTIMATE bundle: every Indiana ILEARN math checkpoint and summative across grades ${r.grade.replace('band-', '').replace('-', ' through ')}, ${r.items.toLocaleString()} original items across ${r.pages.toLocaleString()} pages at ${r.discount}% off.` : '');

  const relCards = related.map(x => `<a class="il-relcard il-acc--${x.category === 'band-bundle' ? 'gold' : ILEARN.grades[String(x.grade)].accent}" href="${ilUrl(x)}">
      ${ilCover(x, 'il-relcard__img')}
      <div class="il-relcard__body"><span class="il-relcard__cat">${esc(x.catLabel)}</span><span class="il-relcard__name">${esc(x.short)}</span><span class="il-relcard__pr">${ilMoney(x.price)}</span></div>
    </a>`).join('\n      ');

  const crumbs = isBand
    ? [{ name: 'Home', url: '/' }, { name: 'Indiana ILEARN', url: '/ilearn.html' }, { name: r.short === 'ULTIMATE Bundle' ? r.grade.replace('band-', 'Grades ') + ' ULTIMATE' : r.short }]
    : [{ name: 'Home', url: '/' }, { name: 'Indiana ILEARN', url: '/ilearn.html' }, { name: `Grade ${g}`, url: `/ilearn/grade-${g}.html` }, { name: r.short }];

  const productSchema = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: r.title,
    description: desc.replace(/<[^>]+>/g, ''),
    ...(ilImg(r) ? { image: SITE_URL + ilImg(r) } : {}),
    brand: { '@type': 'Brand', name: 'Math Class 678' },
    offers: { '@type': 'Offer', price: Number(r.price).toFixed(2), priceCurrency: 'USD', url: r.url, availability: 'https://schema.org/InStock' }
  };
  const jsonld = JSON.stringify([ilCrumbSchema(crumbs), productSchema]).replace(/</g, '\\u003c');

  const title = isBand ? (r.grade.replace('band-', 'Grades ') + ' Indiana ILEARN Math ULTIMATE Bundle') : (r.ord + ' Grade Indiana ILEARN Math ' + r.short);

  return head({
    title: `${title} | Math Class 678`,
    desc: desc.replace(/<[^>]+>/g, '').slice(0, 300),
    path: `ilearn/${r.slug}.html`,
    ogType: 'product',
    ogImage: ilImg(r) ? SITE_URL + ilImg(r) : undefined,
    jsonld
  }) + nav('ilearn') + `
<main id="main" class="il-page il-listing il-acc--${acc}">
  ${ilBreadcrumbNav(crumbs)}
  <section class="il-lh"><div class="wrap il-lh__grid">
    <div class="il-lh__media">${ilCover(r, 'il-lh__cover')}</div>
    <div class="il-lh__copy">
      <span class="il-lh__cat">${esc(r.catLabel)}${isBand ? '' : ' &middot; ' + (r.slot === 'sum' ? 'Summative' : r.cp ? 'Checkpoint ' + r.cp : 'Whole year')}</span>
      <h1>${esc(title)}</h1>
      <div class="il-facts il-facts--lg">${facts.join('')}</div>
      <p class="il-lh__desc">${esc(desc)}</p>
      <div class="il-lh__actions"><span class="il-price il-price--lg">${ilMoney(r.price)}</span>${ilTptBtn(r, 'View on Teachers Pay Teachers')}</div>
      ${r.window ? `<p class="il-lh__win"><b>Testing window:</b> ${r.window}${r.retest ? ' &middot; optional retest through Apr 9, 2027' : ''}</p>` : ''}
      <p class="il-lh__back"><a href="/ilearn/grade-${isBand ? '6' : g}.html">${ICON.arrow} ${isBand ? 'All Indiana ILEARN grades' : 'See the whole Grade ' + g + ' year'}</a></p>
    </div>
  </div></section>

  ${(r.standards && r.standards.length) || r.standards_all ? `<section class="section il-lstds"><div class="wrap"><div class="sec-head reveal"><div class="sec-head__t"><span class="eyebrow">Aligned to Indiana standards</span><h2>What this ${r.category === 'intervention' ? 'reteach set' : 'set'} covers</h2></div></div>${ilStandardsList(r)}</div></section>` : ''}

  ${related.length ? `<section class="section il-related"><div class="wrap">
    <div class="sec-head reveal"><div class="sec-head__t"><span class="eyebrow">${r.category === 'practice' ? 'Close the gaps' : r.slot === 'bundle' || r.slot === 'complete-system' || isBand ? 'What’s inside' : 'Pairs with'}</span><h2>${r.slot === 'bundle' ? 'The tests in this bundle' : r.slot === 'complete-system' || isBand ? 'Everything in this system' : 'Build toward the bundle'}</h2></div></div>
    <div class="il-relgrid">${relCards}</div>
  </div></section>` : ''}

  ${ilFaqSection()}
  ${ilDisclaimer()}

  <nav class="il-prevnext"><div class="wrap">
    ${prev ? `<a class="il-pn il-pn--prev" href="${ilUrl(prev)}"><span>Previous</span>${esc(prev.category === 'band-bundle' ? prev.grade.replace('band-', 'Grades ') + ' ULTIMATE' : prev.ord + ' ' + prev.short)}</a>` : '<span></span>'}
    ${next ? `<a class="il-pn il-pn--next" href="${ilUrl(next)}"><span>Next</span>${esc(next.category === 'band-bundle' ? next.grade.replace('band-', 'Grades ') + ' ULTIMATE' : next.ord + ' ' + next.short)}</a>` : '<span></span>'}
  </div></nav>
</main>
` + footer() + scripts();
}

/* ---- ILEARN hub -------------------------------------------------------- */
function pageIlearnHub() {
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'Indiana ILEARN' }];
  const gradeCards = IL_GRADES.map(g => {
    const G = ILEARN.grades[g];
    const fyb = ilFind(g, 'bundle');
    return `<a class="il-gradecard reveal il-acc--${G.accent}" href="/ilearn/grade-${g}.html">
      <div class="il-gradecard__num">${g}</div>
      <div class="il-gradecard__body">
        <h3>${gradeOrdinal(g)} Grade ILEARN Math</h3>
        <p>${esc(G.domain)}</p>
        <span class="il-gradecard__meta"><span class="mono">${G.standards_total}</span> standards &middot; <span class="mono">12</span> listings</span>
      </div>
      <span class="il-gradecard__go">${ICON.arrow}</span>
    </a>`;
  }).join('\n      ');

  const bandCards = ilBands.map(b => `<a class="il-bandcard reveal" href="${ilUrl(b)}">
      <span class="il-bandcard__tier">${b.grade.replace('band-', 'Grades ')} ULTIMATE</span>
      <span class="il-bandcard__pr">${ilMoney(b.price)} <small>${b.discount}% off</small></span>
      <span class="il-bandcard__meta">${b.items.toLocaleString()} items &middot; ${b.listings} listings</span>
    </a>`).join('\n      ');

  const jsonld = JSON.stringify([
    ilCrumbSchema(crumbs),
    ilFaqSchema(),
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Indiana ILEARN Math Practice, Grades 3–8', url: `${SITE_URL}/ilearn.html`, description: 'Indiana ILEARN math practice tests, interventions and bundles for grades 3 through 8, built to the Indiana Academic Standards.', isPartOf: { '@type': 'WebSite', name: 'Math Class 678', url: SITE_URL } }
  ]).replace(/</g, '\\u003c');

  return head({
    title: 'Indiana ILEARN Math Practice, Grades 3–8 — Checkpoints & Summative | Math Class 678',
    desc: 'Indiana ILEARN math practice for grades 3–8: three checkpoints plus the summative each year, built to the Indiana Academic Standards, with worked keys, item analysis, interventions and bundles.',
    path: 'ilearn.html',
    jsonld
  }) + nav('ilearn') + `
<main id="main" class="il-page il-hub il-acc--g6">
  ${ilBreadcrumbNav(crumbs)}
  <section class="il-hero il-hero--hub">
    <div class="wrap il-hero__in">
      <span class="il-eyebrow"><span class="il-eyebrow__pill">State testing</span> Indiana ILEARN Math &middot; SY 2026–27</span>
      <h1>Indiana ILEARN math practice, built the way the test is.</h1>
      <p class="il-hero__lede">Three checkpoints and a summative every year, grades 3 through 8 &mdash; every item original, built to the 2023 Indiana Academic Standards and the published checkpoint blueprint. Worked answer keys and an item analysis by standard turn a scored packet into a reteaching plan.</p>
      <div class="il-hero__cta"><a class="btn btn--primary" href="#grades">Choose your grade ${ICON.arrow}</a></div>
      <div class="il-hero__stats">
        <div><span class="v">6</span><span class="k">Grades &middot; 3–8</span></div>
        <div><span class="v">75</span><span class="k">Listings</span></div>
        <div><span class="v">3+1</span><span class="k">Checkpoints + summative</span></div>
        <div><span class="v">SY26–27</span><span class="k">Aligned windows</span></div>
      </div>
    </div>
  </section>

  <section class="il-trust"><div class="wrap il-trust__in">
    <div class="il-trust__item"><b>Built to Indiana standards</b><span>Original items, to the 2023 Academic Standards and checkpoint blueprint</span></div>
    <div class="il-trust__item"><b>Item analysis by standard</b><span>A scored packet becomes a targeted reteaching list</span></div>
    <div class="il-trust__item"><b>Assess, reteach, reassess</b><span>A matching intervention for every checkpoint</span></div>
    <div class="il-trust__item"><b>Print-and-go PDFs</b><span>Delivered through TPT, ready the next morning</span></div>
  </div></section>

  <section class="section il-gradegrid-sec" id="grades"><div class="wrap">
    <div class="sec-head reveal"><div class="sec-head__t"><span class="eyebrow">Choose your grade</span><h2>Every tested grade, its own full year</h2><p>Each grade has three checkpoint practice tests, a summative mock, a reteach cycle for every checkpoint, and bundles that pull it all together.</p></div></div>
    <div class="il-gradegrid">
      ${gradeCards}
    </div>
  </div></section>

  <section class="section il-bands-sec"><div class="wrap">
    <div class="sec-head reveal"><div class="sec-head__t"><span class="eyebrow">Buy across grades</span><h2>Grade-band ULTIMATE bundles</h2><p>For departments and multi-grade teachers &mdash; every checkpoint and summative across a whole band, at the deepest discount.</p></div></div>
    <div class="il-bandgrid">
      ${bandCards}
    </div>
  </div></section>

  ${ilFaqSection()}
  ${ilDisclaimer()}
</main>
` + footer() + scripts();
}

/* ============================================================================
   WARM-UPS + READINESS CHECKS   (v1.10.0 · 2026-09-19)
   The store's #2 and #3 earning lines, which this site did not link at all. Data comes from
   classroom_data.json, written by the state-testing repo's tools/site_export/mc678_classroom.py
   from the listings' own sources of record (listing IDs, quarter names, each week's topic and
   standard, readiness domains read from the live descriptions). Nothing here is typed by hand
   that the data already knows, so a retitle or a new quarter only needs a re-export.
   ============================================================================ */
const CLASSROOM = JSON.parse(fs.readFileSync(path.join(ROOT, 'classroom_data.json'), 'utf8'));
const WU = CLASSROOM.warmups;
const RC = CLASSROOM.readiness;
// 20-second preview videos (the TPT ones, re-encoded at 720p), written by the
// state-testing exporter tools/site_export/mc678_videos.py (v1.17.0 · 2026-09-25)
const VIDEO = JSON.parse(fs.readFileSync(path.join(ROOT, 'video_data.json'), 'utf8'));
const VIDEO_DATE = '2026-09-25';
// course key -> the site's grade accent (5th is forest, Algebra 1 gold, as on the Word Wall)
const WU_ACCENT = { G5: 'forest', G6: 'teal', G7: 'coral', G8: 'navy', GA1: 'gold' };
const WU_GRADE_PAGE = { G6: '/grade-6.html', G7: '/grade-7.html', G8: '/grade-8.html' };
const WU_READINESS = { G6: 'rc6', G7: 'rc7', G8: 'rc8', GA1: 'rca1' };
const CCSS_NOTE = 'Standard codes refer to the Common Core State Standards for Mathematics. Math Class 678 is an independent publisher, not affiliated with, sponsored by, or endorsed by NGA Center or CCSSO.';

const WU_ROLES = [
  ['Today’s Skill', 'The standard you are teaching now.'],
  ['Recent Review', 'A standard taught in the last few weeks.'],
  ['Spiral Review', 'An earlier or prerequisite skill, so nothing fades.'],
  ['Word Problem', 'The skill applied in context.'],
];
const WU_INCLUDED = [
  '45 warm-ups per quarter, four problems a day (9 weeks × 5 days); 180 in a full year',
  'A projectable Teacher Deck for every week, in PowerPoint and PDF, with an answer-reveal slide after each day',
  'A Google Slides copy link for every week and for each whole quarter',
  'Student pages in four layouts: color or print-friendly, one day per page or two',
  'Answer keys in color and print-friendly',
  'Editable Word and PowerPoint files alongside every PDF',
  'A Teacher Guide with the standards map and every Google Slides link',
];
const WU_FAQ = [
  { q: 'How long does a warm-up take?', a: 'Five to eight minutes. Project the day’s slide while you take attendance, give students time to work the four problems, then advance to the answer-reveal slide for a quick check.' },
  { q: 'Do they work in Google Slides?', a: 'Yes. Every week has a Google Slides copy link, and every quarter has a whole-quarter link, so you can make your own copy in Drive. The same decks come as PowerPoint and PDF.' },
  { q: 'Can I buy one quarter at a time?', a: 'Yes. Each quarter is its own listing, the two semesters are bundles of two quarters, and the full year holds all four. Every option has the same four-part day and the same layouts.' },
  { q: 'What do the four problems cover?', a: 'The same four roles every day: the standard you are teaching now, a recently taught standard, an earlier or prerequisite skill, and a word problem. The weekly topics and standards for every quarter are listed on each grade’s page.' },
  { q: 'Is there a free week to try first?', a: 'Yes. Week 1 of Quarter 1 is free for 6th, 7th and 8th grade and Algebra 1, with the answer-reveal deck, student pages and answer key.' },
];
const RC_FAQ = [
  { q: 'Why test last year’s skills instead of this year’s?', a: 'A pretest on this year’s standards quizzes students on material they have never been taught, so nearly everyone misses it and the results say nothing. Every item here maps to a standard from the grade before, so the results show what students kept over the summer.' },
  { q: 'How long does it take?', a: 'The full check is 24 free-response questions, each with a self-rating. The free Day 1 Mini is five questions per grade and takes about ten minutes, including the self-ratings.' },
  { q: 'What do I do with the results?', a: 'Score by domain on the Class Gap-Tracker, one row per domain and one column per student. A domain half the class misses is where your first warm-ups and reteach go, and the Shore Up These Skills page maps every domain to a resource for it.' },
  { q: 'Can I edit it?', a: 'Yes. Every check comes as a fully editable Word file as well as a print-ready PDF.' },
];

function tptBtn(p, label, cls) {
  return `<a class="btn ${cls || 'btn--primary'}" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(label)} ${ICON.ext}</a>`;
}
function faqBlock(list, heading) {
  return `<section class="section faq" id="faq">
    <div class="wrap">
      <div class="sec-head" style="justify-content:center;text-align:center"><div class="sec-head__t"><span class="eyebrow">Questions</span><h2>${esc(heading)}</h2></div></div>
      <div class="faq__list">
        ${list.map(item => `<details class="faq__item reveal"><summary class="faq__q">${esc(item.q)}</summary><div class="faq__a"><p>${esc(item.a)}</p></div></details>`).join('\n        ')}
      </div>
    </div>
  </section>`;
}
function faqSchema(list) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: list.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
}
function itemListSchema(name, items) {
  return { '@context': 'https://schema.org', '@type': 'ItemList', name,
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: it.url.startsWith('http') ? it.url : SITE_URL + it.url, name: it.name })) };
}
// Blocks may be objects or already-stringified JSON (breadcrumbSchema returns a string); parse strings so
// an array never holds a JSON string as an element (Search Console: Invalid top level element "string").
function jsonld(...blocks) {
  const objs = blocks.map(b => (typeof b === 'string' ? JSON.parse(b) : b));
  return JSON.stringify(objs.length === 1 ? objs[0] : objs).replace(/</g, '\\u003c');
}
// VideoObject.uploadDate needs a full ISO 8601 datetime with a timezone (Search Console warns on a bare date).
function videoDate(d) { return `${d}T08:00:00-05:00`; }

/* A product tile that links out to TPT. `img` falls back to the brand tile. */
function wuTile(o) {
  return `<article class="cr-tile cr-tile--${o.accent || 'forest'}${o.feature ? ' cr-tile--feature' : ''} reveal">
    <a class="cr-tile__media" href="${esc(o.url)}"${o.external ? ' target="_blank" rel="noopener"' : ''} tabindex="-1" aria-hidden="true">
      ${o.img ? `<img src="${o.img}" alt="" width="640" height="640" loading="lazy" decoding="async">`
              : `<span class="cr-tile__art"><span class="cr-tile__art-mark">${SVG.cardQuad}</span><span class="cr-tile__art-name">${esc(o.name)}</span></span>`}
      ${o.badge && !o.img ? `<span class="cr-tile__badge">${esc(o.badge)}</span>` : ''}
    </a>
    <div class="cr-tile__body">
      ${o.kicker ? `<span class="cr-tile__kicker">${esc(o.kicker)}</span>` : ''}
      <h3 class="cr-tile__name"><a href="${esc(o.url)}"${o.external ? ' target="_blank" rel="noopener"' : ''}>${esc(o.name)}</a></h3>
      ${o.desc ? `<p class="cr-tile__desc">${esc(o.desc)}</p>` : ''}
      <span class="cr-tile__cta">${esc(o.cta || 'View on TPT')} ${o.external ? ICON.ext : ICON.arrow}</span>
    </div>
  </article>`;
}
/* A product card that plays its 20-second preview video in place (click to play, with sound), then links out to TPT. */
function vidCard(o) {
  return `<article class="cr-tile cr-tile--${o.accent || 'forest'}${o.feature ? ' cr-tile--feature' : ''} vid-card reveal">
    <div class="vid-card__media"><video controls playsinline preload="none" poster="${o.poster}" width="1280" height="720" aria-label="${esc(o.name)}: ${o.len || '20-second'} preview"><source src="${o.video}" type="video/mp4"></video></div>
    <div class="cr-tile__body">
      ${o.kicker ? `<span class="cr-tile__kicker">${esc(o.kicker)}</span>` : ''}
      <h3 class="cr-tile__name"><a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.name)}</a></h3>
      ${o.desc ? `<p class="cr-tile__desc">${esc(o.desc)}</p>` : ''}
      <a class="cr-tile__cta" href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.cta || 'View on TPT')} ${ICON.ext}</a>
    </div>
  </article>`;
}
/* One video plays at a time. */
const VID_SCRIPT = `<script>document.addEventListener('play',function(e){document.querySelectorAll('video').forEach(function(v){if(v!==e.target)v.pause()})},true)</script>`;
/* A "see inside" section of video cards for products that have a preview video in VIDEO.by_id (warm-ups,
   readiness checks, Mistake of the Week). items: [{ p (has .url), name, kicker, accent, feature }]. */
const vidOf = p => p && VIDEO.by_id[((p.url || '').match(/-(\d{7,9})$/) || [])[1]];
function videoGrid(items, eyebrow, heading, sub, alt) {
  const list = items.filter(it => vidOf(it.p));
  if (!list.length) return '';
  return `<section class="section${alt ? ' cr-alt' : ''}">
    <div class="wrap">
      ${secHead(eyebrow, heading, sub || 'Press play for a 20-second look at the real pages.')}
      <div class="cr-grid vid-grid">${list.map(it => vidCard({ url: it.p.url, ...vidOf(it.p), accent: it.accent, name: it.name, kicker: it.kicker, feature: it.feature })).join('')}</div>
    </div>
  </section>
  ${VID_SCRIPT}`;
}
function videoSchema(items, date) {
  return items.map(v => ({ '@context': 'https://schema.org', '@type': 'VideoObject', name: v.name, description: v.desc,
    thumbnailUrl: SITE_URL + v.poster, contentUrl: SITE_URL + v.video, uploadDate: videoDate(date || VIDEO_DATE), duration: 'PT20S' }));
}

function crHero(eyebrow, h1, lead, actions) {
  return `<section class="section catalog-hero cr-hero" style="background-image:linear-gradient(180deg, rgba(26,60,52,.88), rgba(26,60,52,.94)), url('/assets/images/catalog_header.png')">
    <div class="wrap">
      <span class="eyebrow eyebrow--light">${esc(eyebrow)}</span>
      <h1>${esc(h1)}</h1>
      <p>${esc(lead)}</p>
      ${actions ? `<div class="cr-hero__actions">${actions}</div>` : ''}
    </div>
  </section>`;
}
function secHead(eyebrow, h2, p) {
  return `<div class="sec-head"><div class="sec-head__t"><span class="eyebrow">${esc(eyebrow)}</span><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}</div></div>`;
}
function rolesBlock() {
  return `<ol class="cr-roles">${WU_ROLES.map(([t, d], i) => `<li class="cr-role reveal"><span class="cr-role__n">${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>`;
}
function noteBand() {
  return `<section class="cr-note"><div class="wrap"><p>${esc(CCSS_NOTE)} Every product is sold on <a href="${TPT_STORE}" target="_blank" rel="noopener">Teachers Pay Teachers</a>.</p></div></section>`;
}


/* Grade hubs (/grade-6/7/8.html) point to that grade's warm-ups, readiness check and Mistake of the
   Week, so the new pages are two clicks from the homepage and share link equity with the sheets. */
function gradeClassroomBand(grade) {
  const key = 'G' + grade, c = WU.courses.find(x => x.key === key), acc = WU_ACCENT[key];
  const r = RC.checks.find(x => x.key === WU_READINESS[key]);
  if (!c) return '';
  return `<section class="section cr-alt">
    <div class="wrap">
      ${secHead(`Also for ${c.label.replace('Grade', 'grade')}`, 'Daily warm-ups and a readiness check')}
      <div class="cr-grid">
        ${wuTile({ url: `/warm-ups/${c.slug}.html`, img: c.yr.img, accent: acc, name: `${c.label} Math Warm-Ups`, kicker: '180 days \u00b7 four problems a day', cta: 'See every week' })}
        ${r ? wuTile({ url: '/readiness.html#' + r.key, img: r.img, accent: acc, name: `${r.grade} Math Readiness Check`, kicker: `${r.prior} skills \u00b7 ${r.questions} questions`, cta: 'See what it covers' }) : ''}
      </div>
    </div>
  </section>`;
}

/* ---------------------------------------------------------------- /warm-ups.html */
function pageWarmupsHub() {
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'Warm-Ups' }];
  const courses = WU.courses.map(c => wuTile({
    url: `/warm-ups/${c.slug}.html`, img: c.yr.img, accent: WU_ACCENT[c.key],
    name: `${c.label} Math Warm-Ups`, kicker: '180 days · 4 quarters',
    desc: c.quarters.map(q => q.name).join(' · '), cta: 'See every week',
  })).join('');
  const f20 = WU.courses.filter(c => c.first20);
  const frees = WU.courses.filter(c => c.free);
  return head({
    title: 'Math Warm-Ups, Grades 5–8 & Algebra 1 | Daily Spiral Review',
    desc: 'Daily math warm-ups for 5th to 8th grade and Algebra 1: four spiral-review problems a day, 180 days a year, with answer-reveal slides, Google Slides and answer keys.',
    path: 'warm-ups.html',
    ogImage: SITE_URL + WU.courses[1].yr.img,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Warm-Ups', url: '/warm-ups.html' }]),
      faqSchema(WU_FAQ),
      itemListSchema('Math warm-ups by grade', WU.courses.map(c => ({ url: `/warm-ups/${c.slug}.html`, name: `${c.label} Math Warm-Ups` })))),
  }) + nav('warm-ups') + `
<main id="main">
  ${breadcrumb(crumbs)}
  ${crHero('Daily warm-ups', 'Four problems a day. Every skill keeps coming back.',
    'Spiral-review bell ringers for 5th, 6th, 7th and 8th grade and Algebra 1. Put one slide on the board while you take attendance; students work four problems in five to eight minutes, and the next slide reveals the answers. The routine never changes, so students learn it once.',
    `<a class="btn btn--primary" href="#grades">Choose your grade ${ICON.arrow}</a><a class="btn btn--ghost cr-btn--light" href="#free">Try a week free</a>`)}

  <section class="section">
    <div class="wrap">
      ${secHead('How a day works', 'The same four roles, every day', 'Each warm-up has four problems, always in this order, so the routine takes care of itself and the time goes to the math.')}
      ${rolesBlock()}
    </div>
  </section>

  <section class="section cr-alt" id="grades">
    <div class="wrap">
      ${secHead('Choose your grade', 'A full year for every grade', 'Open a grade to see all 36 weeks: the topic and standard for every week of every quarter, and every way to buy it.')}
      <div class="cr-grid">${courses}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap cr-split">
      <div>
        ${secHead('In every quarter', 'Ready to project, print or assign')}
        <ul class="cr-list">${WU_INCLUDED.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <figure class="cr-split__img reveal"><img src="${WU.courses[2].quarters[0].img}" alt="7th grade math warm-ups, Quarter 1: a week of warm-ups with the answer-reveal deck" width="640" height="640" loading="lazy" decoding="async"></figure>
    </div>
  </section>

  <section class="section cr-alt" id="free">
    <div class="wrap">
      ${secHead('Try it first', 'A full week, free', 'Week 1 of Quarter 1 with the answer-reveal deck, student pages and answer key. If it works in your room, the quarter picks up at Week 2.')}
      <div class="cr-grid">${frees.map(c => wuTile({ url: c.free.url, external: true, img: c.free.img, accent: WU_ACCENT[c.key], name: `${c.label} Warm-Ups, Week 1`, kicker: 'Free', badge: 'Free', cta: 'Get it free on TPT' })).join('')}</div>
    </div>
  </section>

  ${videoGrid(frees.map(c => ({ p: c.free, name: `${c.label} Warm-Ups, Week 1`, kicker: 'Free', accent: WU_ACCENT[c.key] }))
    .concat([{ p: WU.b678, name: '6th, 7th & 8th Grade Warm-Ups', kicker: '540 days · three full years', feature: true }]),
    'See inside', 'Watch a week in 20 seconds')}

  <section class="section">
    <div class="wrap">
      ${secHead('Back to school', 'The first 20 days', 'Twenty warm-ups that review the skills this year builds on, with trackers to see who needs a quick reteach before new content starts.')}
      <div class="cr-grid">
        ${f20.map(c => wuTile({ url: c.first20.url, external: true, img: c.first20.img, accent: WU_ACCENT[c.key], name: `${c.label} Warm-Ups: First 20 Days`, kicker: '20 days · trackers included' })).join('')}
        ${wuTile({ url: WU.bts.url, external: true, img: WU.bts.img, name: 'Back to School Warm-Ups Bundle', kicker: '6th, 7th & 8th grade · 60 days', feature: true })}
      </div>
    </div>
  </section>

  <section class="section cr-alt">
    <div class="wrap cr-split">
      <div>
        ${secHead('More than one prep', 'All three middle school grades', '540 warm-ups: the full year for 6th, 7th and 8th grade in one bundle. Every grade uses the same four-part day and the same layouts, so students moving up already know the routine.')}
        ${tptBtn(WU.b678, 'View the 6th, 7th & 8th grade bundle')}
      </div>
      <figure class="cr-split__img reveal"><img src="${WU.b678.img}" alt="6th, 7th and 8th grade math warm-ups bundle, 540 days" width="640" height="640" loading="lazy" decoding="async"></figure>
    </div>
  </section>

  <section class="section">
    <div class="wrap cr-cta">
      <div><span class="eyebrow">Before the first warm-up</span><h2>Find out what they kept over the summer</h2><p>A 24-question readiness check on last year’s skills tells you which spiral topics need the most time.</p></div>
      <a class="btn btn--primary" href="/readiness.html">See the readiness checks ${ICON.arrow}</a>
    </div>
  </section>

  ${faqBlock(WU_FAQ, 'Warm-up questions')}
  ${noteBand()}
</main>
` + footer() + scripts();
}

/* ---------------------------------------------------------------- /warm-ups/<course>.html */
function pageWarmupsCourse(c) {
  const accent = WU_ACCENT[c.key];
  const name = `${c.label} Math Warm-Ups`;
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'Warm-Ups', url: '/warm-ups.html' }, { name: c.label }];
  const quarters = c.quarters.map(q => `<section class="cr-quarter cr-quarter--${accent} reveal" id="quarter-${q.n}">
      <div class="cr-quarter__head">
        <div><span class="cr-quarter__n">Quarter ${q.n}</span><h3>${esc(q.name)}</h3><p>45 days · ${q.weeks.length} weeks · ${q.pages} pages in the full set</p></div>
        ${tptBtn(q, `Quarter ${q.n} on TPT`, 'btn--ghost')}
      </div>
      <table class="cr-weeks"><thead><tr><th scope="col">Week</th><th scope="col">Today’s Skill</th><th scope="col">Standard</th></tr></thead>
        <tbody>${q.weeks.map(w => `<tr><td>${w.week}</td><td>${esc(w.topic)}</td><td class="cr-code">${esc(w.std)}</td></tr>`).join('')}</tbody></table>
    </section>`).join('\n');
  const stdCount = new Set(c.quarters.flatMap(q => q.weeks.map(w => w.std))).size;
  const related = [];
  if (c.first20) related.push(wuTile({ url: c.first20.url, external: true, img: c.first20.img, accent, name: `${c.label} Warm-Ups: First 20 Days`, kicker: 'Back to school · trackers included' }));
  const rk = WU_READINESS[c.key];
  if (rk) { const r = RC.checks.find(x => x.key === rk); related.push(wuTile({ url: '/readiness.html#' + rk, img: r.img, accent, name: `${r.grade} Math Readiness Check`, kicker: `${r.prior} skills · ${r.questions} questions`, cta: 'See what it covers' })); }
  // Oct 29 2026: the course's curriculum (the 6-8 skill sheet line is retired)
  const curC = CUR[String(c.key).replace(/^G/, '')];
  if (curC) related.push(wuTile({ url: curC.hub, img: curC.curriculum.img, accent, name: `${curC.ord} Grade Math Curriculum`, kicker: `${curC.units.length} units · ${curC.lessons.length} lessons`, cta: 'See the units' }));
  else if (c.key === 'GA1') related.push(wuTile({ url: '/algebra-1.html', img: A1_CURR.img, accent, name: 'Algebra 1 Lessons', kicker: `${A1_UNITS.length} units · ${A1_SHEETS.length} lessons`, cta: 'See Algebra 1' }));
  const buy = [
    wuTile({ url: c.yr.url, external: true, img: c.yr.img, accent, name: 'Full Year', kicker: '180 days · all four quarters', feature: true }),
    wuTile({ url: c.s1.url, external: true, img: c.s1.img, accent, name: 'Semester 1', kicker: 'Quarters 1 and 2 · 90 days' }),
    wuTile({ url: c.s2.url, external: true, img: c.s2.img, accent, name: 'Semester 2', kicker: 'Quarters 3 and 4 · 90 days' }),
  ].concat(c.quarters.map(q => wuTile({ url: q.url, external: true, img: q.img, accent, name: `Quarter ${q.n}: ${q.name}`, kicker: '45 days' })));
  const others = WU.courses.filter(x => x.key !== c.key);
  return head({
    title: `${name} | 180 Days of Spiral Review Bell Ringers`,
    desc: `${c.label} math warm-ups for the whole year: 36 weeks of spiral review, four problems a day, with every week\u2019s topic and standard, answer-reveal slides and Google Slides.`,
    path: `warm-ups/${c.slug}.html`,
    ogImage: SITE_URL + c.yr.img,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Warm-Ups', url: '/warm-ups.html' }, { name: c.label, url: `/warm-ups/${c.slug}.html` }]),
      { '@context': 'https://schema.org', '@type': 'LearningResource', name, url: `${SITE_URL}/warm-ups/${c.slug}.html`,
        educationalLevel: c.label, learningResourceType: 'Warm-up activity', inLanguage: 'en',
        teaches: c.quarters.map(q => q.name), provider: { '@type': 'Organization', name: 'Math Class 678', url: SITE_URL },
        offers: { '@type': 'Offer', url: c.yr.url, availability: 'https://schema.org/InStock' } },
      itemListSchema(`${name} on TPT`, [{ url: c.yr.url, name: c.yr.title }, { url: c.s1.url, name: c.s1.title }, { url: c.s2.url, name: c.s2.title }]
        .concat(c.quarters.map(q => ({ url: q.url, name: q.title }))))),
  }) + nav('warm-ups') + `
<main id="main" class="cr-page cr-page--${accent}">
  ${breadcrumb(crumbs)}
  ${crHero(`${c.label} · daily warm-ups`, name,
    `180 days of spiral review, four problems a day, across four quarters: ${c.quarters.map(q => q.name).join(', ')}. ${stdCount} standards, every one on the week-by-week list below.`,
    `${tptBtn(c.yr, 'Full year on TPT')}${c.free ? `<a class="btn btn--ghost cr-btn--light" href="${esc(c.free.url)}" target="_blank" rel="noopener">Try Week 1 free ${ICON.ext}</a>` : ''}`)}

  <section class="section">
    <div class="wrap">
      ${secHead('Buy the way you plan', 'A full year, a semester or one quarter', 'Every option has the same four-part day, the same layouts and the same answer-reveal decks.')}
      <div class="cr-grid">${buy.join('')}</div>
    </div>
  </section>

  ${videoGrid([{ p: c.yr, name: `${c.label} Warm-Ups, Full Year`, kicker: '180 days · all four quarters', accent, feature: true }]
    .concat(c.quarters.map(q => ({ p: q, name: `Quarter ${q.n}: ${q.name}`, kicker: '45 days', accent }))),
    'See inside', 'Watch a quarter in 20 seconds', '', true)}

  <section class="section cr-alt">
    <div class="wrap">
      ${secHead('Every week, every quarter', `What ${c.label.toLowerCase().replace('algebra 1', 'Algebra 1')} warm-ups cover`, 'Each week’s Today’s Skill and its standard. The other three problems each day spiral back through what came before.')}
      ${quarters}
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${secHead('How a day works', 'The same four roles, every day')}
      ${rolesBlock()}
    </div>
  </section>

  ${related.length ? `<section class="section cr-alt"><div class="wrap">${secHead('Goes with it', `More for ${c.label.replace('Grade', 'grade')}`)}<div class="cr-grid">${related.join('')}</div></div></section>` : ''}

  <section class="section">
    <div class="wrap">
      ${secHead('Other grades', 'Warm-ups for every grade')}
      <div class="cr-chips">${others.map(o => `<a class="cr-chip cr-chip--${WU_ACCENT[o.key]}" href="/warm-ups/${o.slug}.html">${esc(o.label)}</a>`).join('')}<a class="cr-chip" href="/warm-ups.html">All warm-ups</a></div>
    </div>
  </section>

  ${faqBlock(WU_FAQ.slice(0, 4), `${c.label} warm-up questions`)}
  ${noteBand()}
</main>
` + footer() + scripts();
}

/* ---------------------------------------------------------------- /readiness.html */
function pageReadiness() {
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'Readiness Checks' }];
  const acc = { rc6: 'teal', rc7: 'coral', rc8: 'navy', rca1: 'gold' };
  const wuFor = { rc6: 'grade-6', rc7: 'grade-7', rc8: 'grade-8', rca1: 'algebra-1' };
  const checks = RC.checks.map(r => `<article class="cr-check cr-check--${acc[r.key]} reveal" id="${r.key}">
      <a class="cr-check__img" href="${esc(r.url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${r.img ? `<img src="${r.img}" alt="" width="640" height="640" loading="lazy" decoding="async">` : ''}</a>
      <div class="cr-check__body">
        <span class="cr-tile__kicker">${esc(r.prior)} skills · ${r.questions} questions</span>
        <h3>${esc(r.grade)} Math Readiness Check</h3>
        <p>Diagnoses the ${esc(r.prior)} skills ${esc(r.grade === 'Algebra 1' ? 'Algebra 1' : r.grade.replace('Grade', 'grade'))} is built on, in ${r.domains.length} domains:</p>
        <ul class="cr-domains">${r.domains.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
        <div class="cr-check__actions">${tptBtn(r, 'View on TPT')}<a class="cr-link" href="/warm-ups/${wuFor[r.key]}.html">${esc(r.grade)} warm-ups ${ICON.arrow}</a></div>
      </div>
    </article>`).join('\n');
  const inBox = ['A Teacher Guide: when to give it, how to score it by domain, and how to read the self-ratings',
    '24 free-response questions in lettered domains, every item tagged to its standard',
    'A Got it / Not sure / Need help self-rating on every item',
    'An answer key with item-by-item standards mapping',
    'A Class Gap-Tracker: one row per domain, one column per student',
    'A Shore Up These Skills page mapping every domain to a reteach resource',
    'A fully editable Word file plus a print-ready PDF'];
  return head({
    title: 'Beginning-of-Year Math Diagnostic | Grades 6–8 & Algebra 1',
    desc: 'Math readiness checks for 6th, 7th and 8th grade and Algebra 1: 24 questions on last year’s skills, with self-ratings, a Class Gap-Tracker and an editable Word file.',
    path: 'readiness.html',
    ogImage: RC.checks[0].img ? SITE_URL + RC.checks[0].img : undefined,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Readiness Checks', url: '/readiness.html' }]),
      faqSchema(RC_FAQ),
      itemListSchema('Math readiness checks', RC.checks.map(r => ({ url: r.url, name: r.title })))),
  }) + nav('readiness') + `
<main id="main">
  ${breadcrumb(crumbs)}
  ${crHero('Beginning-of-year diagnostic', 'Find out what they kept over the summer',
    'Most pretests quiz students on this year’s standards, material they have never been taught, so nearly everyone misses them and the data tells you nothing. These checks test the skills from the grade before, so the results show retention you can act on in the first week.',
    `<a class="btn btn--primary" href="#checks">Choose your grade ${ICON.arrow}</a><a class="btn btn--ghost cr-btn--light" href="${esc(RC.mini.url)}" target="_blank" rel="noopener">Try the free Day 1 Mini ${ICON.ext}</a>`)}

  <section class="section">
    <div class="wrap cr-split">
      <div>
        ${secHead('In every check', 'A diagnosis, not a grade')}
        <ul class="cr-list">${inBox.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <figure class="cr-split__img reveal">${RC.checks[0].img ? `<img src="${RC.checks[0].img}" alt="6th grade math readiness check: student pages, Class Gap-Tracker and answer key" width="640" height="640" loading="lazy" decoding="async">` : ''}</figure>
    </div>
  </section>

  <section class="section cr-alt" id="checks">
    <div class="wrap">
      ${secHead('Choose your grade', 'Four checks, four sets of prior skills')}
      <div class="cr-checks">${checks}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${secHead('Teach more than one grade', 'Readiness check bundles')}
      <div class="cr-grid">
        ${wuTile({ url: RC.rc68.url, external: true, img: RC.rc68.img, name: '6th, 7th & 8th Grade Readiness Checks', kicker: 'Three checks · 24 questions each', feature: true })}
        ${wuTile({ url: RC.rc78a.url, external: true, img: RC.rc78a.img, name: '7th, 8th & Algebra 1 Readiness Checks', kicker: 'Three checks · 24 questions each', feature: true })}
        ${wuTile({ url: RC.mini.url, external: true, img: RC.mini.img, name: 'Day 1 Mini Readiness Check', kicker: 'Free · grades 6–8 · five questions each', badge: 'Free', cta: 'Get it free on TPT' })}
      </div>
    </div>
  </section>

  <section class="section cr-alt">
    <div class="wrap">
      ${secHead('At the end of the year', 'Free end-of-year skills checks', 'Ten mixed-review problems per grade, with an answer key, for the last weeks of school.')}
      <div class="cr-grid">
        ${[['eoy6', '6th Grade', 'teal'], ['eoy7', '7th Grade', 'coral'], ['eoy8', '8th Grade', 'navy']].map(([k, lab, a]) => wuTile({ url: RC[k].url, external: true, img: RC[k].img, accent: a, name: `${lab} End-of-Year Skills Check`, kicker: 'Free', badge: 'Free', cta: 'Get it free on TPT' })).join('')}
      </div>
      <div class="cr-cta reveal" style="margin-top:2rem">
        <div><span class="eyebrow">The full final</span><h2>End of year review and final exam</h2><p>A review with four questions from every unit, then a final test in two forms (30 questions, 45 points each), with worked answer keys and an item analysis, for 6th, 7th and 8th grade.</p></div>
        <a class="btn btn--primary" href="/end-of-year-review.html">See the end of year review ${ICON.arrow}</a>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap cr-cta">
      <div><span class="eyebrow">After the check</span><h2>Close the gaps with a daily routine</h2><p>Warm-ups spiral back through earlier skills every day, so the domains the check flags keep coming back without extra planning.</p></div>
      <a class="btn btn--primary" href="/warm-ups.html">See the warm-ups ${ICON.arrow}</a>
    </div>
  </section>

  ${videoGrid(RC.checks.map(r => ({ p: r, name: `${r.grade} Math Readiness Check`, kicker: `${r.questions} questions · ${r.prior} skills`, accent: { rc6: 'teal', rc7: 'coral', rc8: 'navy', rca1: 'gold' }[r.key] }))
    .concat([{ p: RC.rc68, name: '6th, 7th & 8th Grade Readiness Checks', kicker: 'Three checks', feature: true },
             { p: RC.rc78a, name: '7th, 8th & Algebra 1 Readiness Checks', kicker: 'Three checks', feature: true },
             { p: RC.mini, name: 'Day 1 Mini Readiness Check', kicker: 'Free · grades 6–8' }]),
    'See inside', 'Watch a readiness check in 20 seconds', '', true)}

  ${faqBlock(RC_FAQ, 'Readiness check questions')}
  ${noteBand()}
</main>
` + footer() + scripts();
}

/* ============================================================================
   EMERGENCY SUB PLANS   (restored v1.28.0 · 2026-12-05)
   Retired Oct 12 2026 (v1.23.0) and reactivated on TPT Dec 3-4 2026 with new titles and a real-photo image 1.
   Five listings: 6th, 7th, 8th, the 9-day bundle and the free 3-day packet. Titles, URLs and prices come from
   data/live_tpt.json by id; every product fact below is stated in the relaunched listings' own descriptions.
   Videos are the TPT preview videos (unchanged in the relaunch), 720p web copies in assets/videos/sp*.mp4.
   ============================================================================ */
const money = p => `$${Number(p).toFixed(2)}`;
const spItem = o => ({ ...o, ...liveTpt(o.id), video: `/assets/videos/${o.key}.mp4`, poster: `/assets/videos/${o.key}.jpg` });
const SP_GRADES = [
  { key: 'sp6', id: '17666286', grade: '6th Grade', prior: '5th grade', accent: 'teal', img: '/assets/images/subplans/sp6.jpg' },
  { key: 'sp7', id: '17666324', grade: '7th Grade', prior: '6th grade', accent: 'coral', img: '/assets/images/subplans/sp7.jpg' },
  { key: 'sp8', id: '17666348', grade: '8th Grade', prior: '7th grade', accent: 'navy', img: '/assets/images/subplans/sp8.jpg' },
].map(spItem);
const SP_BUNDLE = spItem({ key: 'spbundle', id: '17666366', grade: '6th, 7th & 8th Grade', accent: 'forest', img: '/assets/images/subplans/spbundle.jpg' });
const SP_FREE = spItem({ key: 'spfree', id: '16214563', grade: 'Grades 6–8', img: '/assets/images/freebies/free_sub-plan.jpg', page: '/free/3-day-emergency-math-sub-plan.html' });
const SP_BY_GRADE = { 6: SP_GRADES[0], 7: SP_GRADES[1], 8: SP_GRADES[2] };
const SP_DAYS = [
  ['Day 1', 'Secret Message', '12 problems whose answers decode a message. A message that spells nonsense sends students back to their own work.'],
  ['Day 2', 'Maze Race', 'A 5 by 5 grid with one safe 13-cell route and a route total to check against. A route that dead-ends means a wrong answer somewhere.'],
  ['Day 3', 'Error Detective', '10 worked cases, and students find the four with mistakes. A case total that does not match says to look again.'],
];
const SP_INCLUDED = [
  'A Start Here page, with a note for block schedules',
  'A Skills Reviewed page, by standard from the grade before',
  'A Welcome page you fill in once for the substitute',
  'The plan for each day',
  'A 5-minute warm-up each day with a sum check, and a three-level Challenge Round for students who finish early',
  'A Substitute Report page',
  'Answer keys for all three days',
  '17 pages per grade, printable PDF',
];
const SP_FAQ = [
  { q: 'Can a substitute with no math background run these?', a: 'Yes. Every day checks itself: a message that spells nonsense, a maze route that dead-ends, or a case total that does not match sends students back to their own work, so the sub never has to grade. The plan for each day says what to hand out.' },
  { q: 'Will they work any week of the year?', a: 'Yes. Every problem reviews a standard from the grade before, so the folder works in September or in May, wherever your class is in the curriculum.' },
  { q: 'How long does each day take?', a: 'Each day is designed for 45 to 50 minutes: a 5-minute warm-up, the main activity and a three-level Challenge Round. The Start Here page has a note for block schedules.' },
  { q: 'Is there a free version to try first?', a: 'Yes. The free 3-day packet for grades 6 to 8 has a Math Detective logic grid, a Math Mystery that spells a secret message and a Math Maze Race, with teacher directions and an answer key.' },
  { q: 'What if I teach more than one grade?', a: `The bundle keeps the 6th, 7th and 8th grade sets in one folder, three days each, for ${money(SP_BUNDLE.price)}.` },
];

function pageSubPlans() {
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'Sub Plans' }];
  const all = SP_GRADES.concat([SP_BUNDLE, SP_FREE]);
  return head({
    title: 'Emergency Sub Plans for Middle School Math | 6th, 7th & 8th Grade',
    desc: 'No-prep emergency math sub plans for 6th, 7th and 8th grade: three self-checking days per grade that review the grade before, plus a free 3-day packet to try.',
    path: 'sub-plans.html',
    ogImage: SITE_URL + SP_BUNDLE.img,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Sub Plans', url: '/sub-plans.html' }]),
      faqSchema(SP_FAQ),
      itemListSchema('Emergency math sub plans', all.map(p => ({ url: p.url, name: p.title }))),
      ...videoSchema(all.map(p => ({ video: p.video, poster: p.poster, name: `${p.title}: 20-second preview`, desc: 'A 20-second look inside the no-prep, self-checking emergency math sub plans.' })))),
  }) + nav('sub-plans') + `
<main id="main">
  ${breadcrumb(crumbs)}
  ${crHero('Emergency sub plans', 'Math sub plans that check themselves',
    'Three no-prep days per grade for the morning you wake up sick. Every activity tells students whether they are right, so nobody has to grade and the class keeps doing real math, even with a substitute who does not teach math.',
    `<a class="btn btn--primary" href="#grades">Choose your grade ${ICON.arrow}</a><a class="btn btn--ghost cr-btn--light" href="${esc(SP_FREE.url)}" target="_blank" rel="noopener">Free 3-day packet ${ICON.ext}</a>`)}

  <section class="section">
    <div class="wrap">
      ${secHead('Three days, one routine', 'Every grade runs the same three days', 'Each day opens with a 5-minute warm-up and ends with a three-level Challenge Round, and each one is designed for 45 to 50 minutes.')}
      <ol class="cr-roles">${SP_DAYS.map(([d, t, x], i) => `<li class="cr-role reveal"><span class="cr-role__n">${i + 1}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join('')}</ol>
    </div>
  </section>

  <section class="section cr-alt" id="grades">
    <div class="wrap">
      ${secHead('Choose your grade', 'Each grade reviews the one before', 'So the plans work in any week of the year. Press play for a 20-second look inside each set.')}
      <div class="cr-grid vid-grid">
        ${SP_GRADES.map(p => vidCard({ url: p.url, video: p.video, poster: p.poster, accent: p.accent, name: `Emergency Sub Plans ${p.grade} Math`, kicker: `3 days · reviews ${p.prior} · ${money(p.price)}`, cta: 'View on TPT' })).join('')}
        ${vidCard({ url: SP_BUNDLE.url, video: SP_BUNDLE.video, poster: SP_BUNDLE.poster, feature: true, name: 'Middle School Math Sub Plans Bundle', kicker: `9 days · 6th, 7th & 8th grade · ${money(SP_BUNDLE.price)}`, desc: 'All three grade sets in one folder, three days each, with a Start Here page for the whole bundle.' })}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap cr-split">
      <div>
        ${secHead('In every grade', 'Everything the substitute needs')}
        <ul class="cr-list">${SP_INCLUDED.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="cr-hero__actions" style="margin-top:1.2rem">${SP_GRADES.map(p => tptBtn(p, `${p.grade.replace(' Grade', '')} grade`, 'btn--ghost')).join('')}</div>
      </div>
      <figure class="cr-split__img reveal"><img src="${SP_BY_GRADE[6].img}" alt="6th grade emergency math sub plans, printed and on a clipboard" width="640" height="640" loading="lazy" decoding="async"></figure>
    </div>
  </section>

  <section class="section cr-alt" id="free">
    <div class="wrap cr-split">
      <div>
        ${secHead('Try it first', 'A free 3-day packet', 'Three days of middle school math for a 6th, 7th or 8th grade class: a Math Detective logic grid, a Math Mystery whose answers spell a secret message and a Math Maze Race, with teacher directions and one answer key page for all three days. Nothing needs a computer.')}
        <div class="cr-hero__actions">${tptBtn(SP_FREE, 'Get it free on TPT')}<a class="cr-link" href="${SP_FREE.page}">About the free packet ${ICON.arrow}</a></div>
      </div>
      <figure class="cr-split__img vid-figure reveal"><video controls playsinline preload="none" poster="${SP_FREE.poster}" width="1280" height="720" aria-label="Free 3-day emergency math sub plan: 20-second preview"><source src="${SP_FREE.video}" type="video/mp4"></video></figure>
    </div>
  </section>

  <section class="section">
    <div class="wrap cr-cta">
      <div><span class="eyebrow">When you're back</span><h2>Pick up with the daily warm-up</h2><p>Four spiral-review problems a day, so the class settles straight back into the routine.</p></div>
      <a class="btn btn--primary" href="/warm-ups.html">See the warm-ups ${ICON.arrow}</a>
    </div>
  </section>

  <section class="section cr-alt">
    <div class="wrap cr-cta">
      <div><span class="eyebrow">For the last weeks of school</span><h2>End of year review and final exam</h2><p>A review of every unit and a final test in two forms, with worked answer keys, for 6th, 7th and 8th grade.</p></div>
      <a class="btn btn--primary" href="/end-of-year-review.html">See the end of year review ${ICON.arrow}</a>
    </div>
  </section>

  ${faqBlock(SP_FAQ, 'Sub plan questions')}
  ${noteBand()}
</main>
${VID_SCRIPT}
` + footer() + scripts();
}

/* ============================================================================
   END OF YEAR REVIEW AND TEST   (new v1.28.0 · 2026-12-05)
   Four listings posted Dec 5 2026: 6th, 7th, 8th and the 6-8 bundle. Titles, URLs and prices from data/live_tpt.json;
   every fact below is stated in the posted descriptions (Drive Uploads/eoy-review-listings-2026-12-04). Covers are
   the real-photo image 1 (assets/images/eoy, 640px); videos are the TPT preview videos at 720p (assets/videos/eoy-*).
   The free option is the three End-of-Year Skills Checks (RC.eoy6/7/8).
   ============================================================================ */
const EOY_VIDEO_DATE = '2026-12-05';
const eoyItem = o => ({ ...o, ...liveTpt(o.id), img: `/assets/images/eoy/${o.key}.jpg`, video: `/assets/videos/eoy-${o.key}.mp4`, poster: `/assets/videos/eoy-${o.key}.jpg` });
const EOY_GRADES = [
  { key: 'g6', id: '18641483', g: 6, grade: '6th Grade', accent: 'teal', review: 36, units: ['Number Fluency & Number Theory', 'Fraction Operations', 'Ratios & Rates', 'Percents & Unit Conversions', 'Rational Numbers & the Coordinate Plane', 'Expressions', 'Equations & Inequalities', 'Area, Surface Area & Volume', 'Statistics'],
    calc: 'No question needs a calculator; every computation works by hand.', freeRc: 'eoy6' },
  { key: 'g7', id: '18641507', g: 7, grade: '7th Grade', accent: 'coral', review: 36, units: ['Integers', 'Rational Number Operations', 'Expressions', 'Equations & Inequalities', 'Proportional Relationships', 'Percents', 'Geometry', 'Statistics', 'Probability'],
    calc: 'No question needs a calculator; every computation works by hand.', freeRc: 'eoy7' },
  { key: 'g8', id: '18641548', g: 8, grade: '8th Grade', accent: 'navy', review: 40, units: ['Real Numbers', 'Exponents & Scientific Notation', 'Linear Equations', 'Slope & Linear Relationships', 'Functions', 'Systems of Equations', 'Transformations & Congruence', 'Similarity & Angles', 'Pythagorean Theorem & Volume', 'Bivariate Statistics'],
    calc: 'A calculator is allowed; most questions work by hand, and it helps with a square root rounded to the nearest tenth.', freeRc: 'eoy8' },
].map(eoyItem);
const EOY_BUNDLE = eoyItem({ key: 'bundle', id: '18641586', grade: '6th, 7th & 8th Grade', accent: 'forest' });
const EOY_BY_GRADE = { 6: EOY_GRADES[0], 7: EOY_GRADES[1], 8: EOY_GRADES[2] };
const EOY_FREE_PAGE = { eoy6: '/free/6th-grade-math-end-of-year-review-free.html', eoy7: '/free/7th-grade-math-end-of-year-review-free.html', eoy8: '/free/8th-grade-math-pre-algebra-end-of-year-review-free.html' };
const EOY_STEPS = [
  ['Review every unit', 'Give the End of Year Review over two or three class periods, a few units at a time. Students rate a skills checklist before and after, and the units they mark Need help are the ones to go over again.'],
  ['Give the final test', 'Form A takes one or two periods, about 70 to 90 minutes in all: 30 questions and 45 points, every unit in order, with 14 multiple choice, 6 select all, 7 short answer and 3 constructed response.'],
  ['Reteach and retake', 'The item analysis points each question to the lesson to reteach from. Form B is the parallel form for retakes or a second class.'],
];
const EOY_INCLUDED = [
  '<strong>A Teacher Guide</strong> with a blueprint that lists each unit’s lessons, standards and question numbers, how to use it in the last weeks, and how each question is scored',
  '<strong>End of Year Review:</strong> four questions from every unit (36 in 6th and 7th grade, 40 in 8th grade), with a skills checklist students rate before and after',
  '<strong>End of Year Test, Form A:</strong> 30 questions, 45 points, every unit in order',
  '<strong>End of Year Test, Form B:</strong> question n tests the same unit, lesson, skill and standard as on Form A, with new numbers and contexts',
  '<strong>Worked answer keys</strong> for the Review and both forms: every answer computed and explained, a why-not note on each wrong choice, and a scoring guide for the constructed responses',
  '<strong>An item analysis</strong> for each form by unit and standard, pointing each question to the lesson to reteach from, plus a class grid',
  '<strong>Color and InkSaver PDFs</strong> (41 pages in the color set) and editable Word files of the Review and both test forms',
];
const EOY_FAQ = [
  { q: 'How long does the end of year review and test take?', a: 'Give the Review over two or three class periods, a few units at a time, then Form A in one or two periods, about 70 to 90 minutes in all. Each grade’s test has a natural place to split it across two days.' },
  { q: 'What is Form B for?', a: 'Retakes or a second class. Question n on Form B tests the same unit, lesson, skill and standard as on Form A, with new numbers and contexts.' },
  { q: 'Can students use a calculator?', a: 'In 6th and 7th grade no question needs a calculator; every computation works by hand. In 8th grade a calculator is allowed; most questions work by hand, and it helps with a square root rounded to the nearest tenth.' },
  { q: 'Can I edit the tests?', a: 'Yes. The Review and both test forms come as editable Word files, alongside the color and InkSaver PDFs.' },
  { q: 'Is there a free version to try first?', a: 'Yes. Each grade has a free one-period End of Year Skills Check, so you can see the question style before you buy.' },
];

function pageEoyReview() {
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'End of Year Review' }];
  const all = EOY_GRADES.concat([EOY_BUNDLE]);
  const cards = EOY_GRADES.map(p => `<article class="cr-check cr-check--${p.accent} reveal" id="${p.key}">
      <a class="cr-check__img" href="${esc(p.url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${p.img}" alt="" width="640" height="640" loading="lazy" decoding="async"></a>
      <div class="cr-check__body">
        <span class="cr-tile__kicker">${p.review}-question review · Forms A &amp; B · ${p.pages} pages · ${money(p.price)}</span>
        <h3>${esc(p.grade)} Math End of Year Review and Test</h3>
        <p>Four review questions from each of the ${p.units.length} units of the <a href="${CUR[String(p.g)] ? CUR[String(p.g)].hub : '/catalog.html'}">${esc(p.grade.replace('Grade', 'grade'))} math curriculum</a>, then a final test in two forms. ${esc(p.calc)}</p>
        <ul class="cr-domains">${p.units.map((u, i) => `<li>Unit ${i + 1}: ${esc(u)}</li>`).join('')}</ul>
        <div class="cr-check__actions">${tptBtn(p, 'View on TPT')}<a class="cr-link" href="${EOY_FREE_PAGE[p.freeRc]}">Free ${esc(p.grade.replace('Grade', 'grade'))} skills check ${ICON.arrow}</a></div>
      </div>
    </article>`).join('\n');
  return head({
    title: '6th, 7th & 8th Grade Math End of Year Review and Final Exam',
    desc: 'Math end of year review and final exam for 6th, 7th and 8th grade: a review of every unit, Test Forms A and B, worked keys and an item analysis, plus free checks.',
    path: 'end-of-year-review.html',
    ogImage: SITE_URL + EOY_BUNDLE.img,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'End of Year Review', url: '/end-of-year-review.html' }]),
      faqSchema(EOY_FAQ),
      itemListSchema('Math end of year review and final exams', all.map(p => ({ url: p.url, name: p.title }))
        .concat(['eoy6', 'eoy7', 'eoy8'].map(k => ({ url: RC[k].url, name: RC[k].title })))),
      ...videoSchema(all.map(p => ({ video: p.video, poster: p.poster, name: `${p.title}: 20-second preview`, desc: 'A 20-second look inside the math end of year review and final test, Forms A and B, with worked answer keys.' })), EOY_VIDEO_DATE)),
  }) + nav('end-of-year-review') + `
<main id="main">
  ${breadcrumb(crumbs)}
  ${crHero('End of year review and final exam', 'One more pass through every unit, then a final test',
    'For the last weeks of 6th, 7th and 8th grade math: a review with four questions from every unit, then a final exam in two parallel forms, so you see what stuck and know what to reteach before summer.',
    `<a class="btn btn--primary" href="#grades">Choose your grade ${ICON.arrow}</a><a class="btn btn--ghost cr-btn--light" href="#free">Free skills checks ${ICON.arrow}</a>`)}

  <section class="section">
    <div class="wrap">
      ${secHead('How it works', 'Review, test, reteach', 'The same three steps in every grade.')}
      <ol class="cr-roles">${EOY_STEPS.map(([t, x], i) => `<li class="cr-role reveal"><span class="cr-role__n">${i + 1}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join('')}</ol>
    </div>
  </section>

  <section class="section cr-alt" id="grades">
    <div class="wrap">
      ${secHead('Choose your grade', 'Every question comes from a lesson in the curriculum', 'The item analysis names that lesson, so reteaching starts from a page you already have.')}
      <div class="cr-checks">${cards}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap cr-split">
      <div>
        ${secHead('In every grade', 'What the download holds')}
        <ul class="cr-list">${EOY_INCLUDED.map(x => `<li>${x}</li>`).join('')}</ul>
      </div>
      <figure class="cr-split__img reveal"><img src="${EOY_BY_GRADE[6].img}" alt="6th grade math end of year review and final test Form A, printed" width="640" height="640" loading="lazy" decoding="async"></figure>
    </div>
  </section>

  <section class="section cr-alt" id="bundle">
    <div class="wrap cr-split">
      <div>
        ${secHead(`All three grades · ${money(EOY_BUNDLE.price)}`, 'Middle School Math End of Year Review Bundle',
          `6th, 7th and 8th grade, each with a full review and a two-form final test in one matching format, so one teacher or a whole team can give them the same way. ${EOY_BUNDLE.pages} pages in all.`)}
        ${tptBtn(EOY_BUNDLE, 'View the bundle on TPT')}
      </div>
      <figure class="cr-split__img reveal"><img src="${EOY_BUNDLE.img}" alt="Middle school math end of year review bundle: 6th, 7th and 8th grade final exams" width="640" height="640" loading="lazy" decoding="async"></figure>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${secHead('See inside', 'Watch each set in 20 seconds', 'Press play for a look at the real pages.')}
      <div class="cr-grid vid-grid">
        ${EOY_GRADES.map(p => vidCard({ url: p.url, video: p.video, poster: p.poster, accent: p.accent, name: `${p.grade} Math End of Year Review`, kicker: `${p.units.length} units · ${money(p.price)}` })).join('')}
        ${vidCard({ url: EOY_BUNDLE.url, video: EOY_BUNDLE.video, poster: EOY_BUNDLE.poster, feature: true, name: 'Middle School Math End of Year Review Bundle', kicker: `6th, 7th & 8th grade · ${money(EOY_BUNDLE.price)}` })}
      </div>
    </div>
  </section>

  <section class="section cr-alt" id="free">
    <div class="wrap">
      ${secHead('Free', 'Free end of year skills checks', 'A one-period check for each grade, with an answer key, to see the question style first.')}
      <div class="cr-grid">
        ${EOY_GRADES.map(p => wuTile({ url: RC[p.freeRc].url, external: true, img: RC[p.freeRc].img, accent: p.accent, name: `${p.grade} End-of-Year Skills Check`, kicker: 'Free', badge: 'Free', cta: 'Get it free on TPT' })).join('')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap cr-cta">
      <div><span class="eyebrow">Next fall</span><h2>Start the year with a readiness check</h2><p>24 questions on last year’s skills, scored by domain, so you know where your new class stands in the first week.</p></div>
      <a class="btn btn--primary" href="/readiness.html">See the readiness checks ${ICON.arrow}</a>
    </div>
  </section>

  ${faqBlock(EOY_FAQ, 'End of year review questions')}
  ${noteBand()}
</main>
${VID_SCRIPT}
` + footer() + scripts();
}

/* Grade hubs 6-8: the grade's end of year review and emergency sub plans (Dec 5 2026). */
function gradeAlsoBand(C) {
  const e = EOY_BY_GRADE[C.grade], s = SP_BY_GRADE[C.grade];
  if (!e || !s) return '';
  const lab = `${C.ord} grade`;
  return `<section class="section">
    <div class="wrap">
      ${secHead(`Also for ${lab}`, 'For the end of the year and the days you are out')}
      <div class="cr-grid">
        ${wuTile({ url: `/end-of-year-review.html#${e.key}`, img: e.img, accent: C.accent, name: `${C.ord} Grade Math End of Year Review`, kicker: `${e.review}-question review · Test Forms A & B`, desc: 'A review of every unit, then a final test in two forms, with worked keys and an item analysis.', cta: 'See what it covers' })}
        ${wuTile({ url: '/sub-plans.html#grades', img: s.img, accent: C.accent, name: `Emergency Sub Plans ${C.ord} Grade Math`, kicker: `3 days · reviews ${s.prior}`, desc: 'Three no-prep, self-checking days for a substitute, any week of the year.', cta: 'See the three days' })}
      </div>
    </div>
  </section>`;
}


/* ============================================================================
   I CAN STATEMENT POSTERS   (v1.11.0 · 2026-09-19)
   126 live listings the site linked 2 of. One page per standards set (Common Core + each state),
   a personal-finance page, and a hub. Data: classroom_data.json `ican`, exported from the live
   listings (course, poster count and each set's own notice sentence read from its descriptions).
   Sets flagged `hidden` are not published (Georgia: built to GSE, which Georgia has replaced).
   ============================================================================ */
const ICAN = CLASSROOM.ican;
const ICAN_SETS = ICAN.sets.filter(s => !s.hidden);
const ICAN_NUMWORD = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const ICAN_STATES = ICAN_SETS.filter(s => s.slug !== 'common-core').length;
const ICAN_ACCENT = c => /^5th/.test(c) ? 'forest' : /^6th/.test(c) ? 'teal' : /^7th|Compacted/.test(c) ? 'coral'
  : /^8th|Pre-Algebra/.test(c) ? 'navy' : 'gold';
const ICAN_POSTER = [
  'One full-page poster per standard, carrying its code',
  'A student-facing I Can statement for the target',
  'A worked math visual that teaches the skill, not clip art',
  'A matching ink-saver version of every poster, white background, same content',
  'A cover and a one-page How to Use guide',
];
const ICAN_FAQ = [
  { q: 'What is on each poster?', a: 'The standard’s code, a student-facing I Can statement, and a worked math visual that teaches the skill, such as a number line, an area model or a balance. One poster per standard.' },
  { q: 'Do I need color ink?', a: 'No. Every set includes a matching ink-saver version of each poster with a white background and the same content, so you can swap targets every unit without draining a cartridge.' },
  { q: 'How do teachers display them?', a: 'Print the current unit on cardstock and hang it on binder rings, a curtain rod or clothespins on a wire. Read the target aloud at the start of class and come back to the visual when students get stuck.' },
  { q: 'Is there a free sample?', a: 'Yes. Most standards sets have a free sample with real posters from the set, so you can see the visual style before you buy a course.' },
];
function icanSpan(s) {
  const cs = s.courses.map(c => c.course);
  return cs.length > 1 ? `${cs[0]} to ${cs[cs.length - 1]}` : cs[0];
}
function icanSetImg(s) {
  const c = s.courses.find(x => /^6th Grade/.test(x.course)) || s.courses[0];
  return c && c.img;
}
function icanPosters(s) { return s.courses.reduce((n, c) => n + (c.posters || 0), 0); }
function icanSetName(s) { return s.slug === 'common-core' ? 'Common Core' : s.name; }

/* ---------------------------------------------------------------- /i-can.html */
function pageICanHub() {
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'I Can Posters' }];
  const setTiles = ICAN_SETS.map(s => wuTile({
    url: `/i-can/${s.slug}.html`, img: icanSetImg(s), accent: s.slug === 'common-core' ? 'forest' : 'navy',
    name: `${icanSetName(s)} I Can Posters`, kicker: `${s.courses.length} courses · ${icanPosters(s)} posters`,
    desc: s.courses.map(c => c.course).join(' · '), cta: 'See every course',
  })).join('');
  const frees = ICAN_SETS.flatMap(s => s.free.map(f => ({ s, f })));
  return head({
    title: 'Math I Can Statements Posters | Common Core & State Standards',
    desc: `Math I Can statement posters for Common Core and ${ICAN_STATES} state standards sets, 5th grade to Algebra 2: one learning target poster per standard, with a worked visual.`,
    path: 'i-can.html',
    ogImage: icanSetImg(ICAN_SETS[0]) ? SITE_URL + icanSetImg(ICAN_SETS[0]) : undefined,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'I Can Posters', url: '/i-can.html' }]),
      faqSchema(ICAN_FAQ),
      itemListSchema('Math I Can posters by standards set', ICAN_SETS.map(s => ({ url: `/i-can/${s.slug}.html`, name: `${icanSetName(s)} I Can Posters` })))),
  }) + nav('i-can') + `
<main id="main">
  ${breadcrumb(crumbs)}
  ${crHero('Learning target posters', 'Every standard, posted as a target students can read',
    `I Can statement posters for Common Core and ${ICAN_NUMWORD[ICAN_STATES]} state standards sets, from 5th grade to Algebra 2. One poster per standard, each with its code, a student-facing I Can statement and a worked math visual, in color and ink-saver versions.`,
    `<a class="btn btn--primary" href="#sets">Choose your standards ${ICON.arrow}</a><a class="btn btn--ghost cr-btn--light" href="#free">Free samples</a>`)}

  <section class="section">
    <div class="wrap cr-split">
      <div>
        ${secHead('On every poster', 'A target, a code and a visual that teaches')}
        <ul class="cr-list">${ICAN_POSTER.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <figure class="cr-split__img reveal">${icanSetImg(ICAN_SETS[0]) ? `<img src="${icanSetImg(ICAN_SETS[0])}" alt="6th grade math I Can statement posters, Common Core" width="640" height="640" loading="lazy" decoding="async">` : ''}</figure>
    </div>
  </section>

  <section class="section cr-alt" id="sets">
    <div class="wrap">
      ${secHead('Choose your standards', 'Built to your state’s own codes', 'Each set uses its standards’ own codes and course names. Open a set to see every course, the poster counts and the bundle.')}
      <div class="cr-grid">${setTiles}</div>
    </div>
  </section>

  <section class="section" id="free">
    <div class="wrap">
      ${secHead('Try it first', 'Free samples', 'Real posters from each set, so you can see the visual style before you buy a course.')}
      <div class="cr-grid">${frees.map(({ s, f }) => wuTile({ url: f.url, external: true, img: f.img, name: f.title.split('|')[0].trim(), kicker: `Free · ${icanSetName(s)}`, badge: 'Free', cta: 'Get it free on TPT' })).join('')}</div>
    </div>
  </section>

  <section class="section cr-alt">
    <div class="wrap cr-cta">
      <div><span class="eyebrow">High school</span><h2>Personal finance I Can posters</h2><p>Learning targets for the personal finance course standards of ${ICAN.personal_finance.filter(p => !p.free).length} states.</p></div>
      <a class="btn btn--primary" href="/i-can/personal-finance.html">See the personal finance sets ${ICON.arrow}</a>
    </div>
  </section>

  ${faqBlock(ICAN_FAQ, 'I Can poster questions')}
  <section class="cr-note"><div class="wrap"><p>Standard codes are named to show alignment. Math Class 678 is an independent publisher, not affiliated with, sponsored by, or endorsed by NGA Center, CCSSO or any state education agency. Every product is sold on <a href="${TPT_STORE}" target="_blank" rel="noopener">Teachers Pay Teachers</a>.</p></div></section>
</main>
` + footer() + scripts();
}

/* ---------------------------------------------------------------- /i-can/<set>.html */
function pageICanSet(s) {
  const nm = icanSetName(s);
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'I Can Posters', url: '/i-can.html' }, { name: nm }];
  const courses = s.courses.map(c => wuTile({ url: c.url, external: true, img: c.img, accent: ICAN_ACCENT(c.course),
    name: `${c.course} I Can Posters`, kicker: c.posters ? `${c.posters} posters · color + ink-saver` : 'Color + ink-saver' })).join('');
  const bundles = s.bundles.map(b => wuTile({ url: b.url, external: true, img: b.img, feature: true,
    name: b.title.split('|')[0].trim(), kicker: b.title.split('|').slice(1).join(' · ').trim() || 'Bundle' })).join('');
  const frees = s.free.map(f => wuTile({ url: f.url, external: true, img: f.img, name: f.title.split('|')[0].trim(), kicker: 'Free', badge: 'Free', cta: 'Get it free on TPT' })).join('');
  const trackers = s.trackers.map(t => wuTile({ url: t.url, external: true, img: t.img, accent: ICAN_ACCENT(t.course),
    name: t.title.split('|')[0].trim(), kicker: 'Standards-based grading' })).join('');
  const lead = s.pitch ? s.pitch.replace(/\s+—\s+/, ': ') :
    `One learning target poster for every standard in ${s.standards}, each with its code, a student-facing I Can statement and a worked math visual.`;
  const title = `${nm} Math I Can Statements | Learning Target Posters`;
  let desc = `${nm} math I Can statement posters, ${icanSpan(s)}: one learning target poster per standard in ${s.standards}, with a worked visual, in color and ink-saver.`;
  if (desc.length > 170) desc = `${nm} math I Can statement posters, ${icanSpan(s)}: one learning target poster per standard, with a worked visual, in color and ink-saver.`;
  const others = ICAN_SETS.filter(x => x.slug !== s.slug);
  const cc = s.slug === 'common-core';
  return head({
    title, desc, path: `i-can/${s.slug}.html`,
    ogImage: icanSetImg(s) ? SITE_URL + icanSetImg(s) : undefined,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'I Can Posters', url: '/i-can.html' }, { name: nm, url: `/i-can/${s.slug}.html` }]),
      itemListSchema(`${nm} math I Can posters`, s.courses.map(c => ({ url: c.url, name: c.title })))),
  }) + nav('i-can') + `
<main id="main">
  ${breadcrumb(crumbs)}
  ${crHero(`I Can posters · ${nm}`, `${nm} Math I Can Statements`, lead,
    `${s.bundles[0] ? tptBtn(s.bundles[0], 'Bundle on TPT') : ''}${s.free[0] ? `<a class="btn btn--ghost cr-btn--light" href="${esc(s.free[0].url)}" target="_blank" rel="noopener">Free sample ${ICON.ext}</a>` : ''}`)}

  <section class="section">
    <div class="wrap">
      ${secHead('Every course', `${s.courses.length} courses, ${icanPosters(s)} posters`, `Built to ${s.standards}. Each course has one poster per standard, with a matching ink-saver set.`)}
      <div class="cr-grid">${courses}</div>
    </div>
  </section>

  ${bundles ? `<section class="section cr-alt"><div class="wrap">${secHead('Bundles', `Save with a ${nm} bundle`, 'Each bundle lists the courses it includes on its TPT page.')}<div class="cr-grid">${bundles}</div></div></section>` : ''}
  ${trackers ? `<section class="section"><div class="wrap">${secHead('Track mastery', 'Standards-based grading trackers', 'A tracker for each course: every row carries the same standard code and I Can statement as that course\u2019s posters, so the wall, the binder and the gradebook all say the same thing.')}<div class="cr-grid">${trackers}</div></div></section>` : ''}
  ${frees ? `<section class="section ${trackers ? 'cr-alt' : ''}"><div class="wrap">${secHead('Try it first', 'A free sample', 'Real posters from this set, so you can see the visual style before you buy a course.')}<div class="cr-grid">${frees}</div></div></section>` : ''}

  <section class="section">
    <div class="wrap cr-split">
      <div>
        ${secHead('On every poster', 'A target, a code and a visual that teaches')}
        <ul class="cr-list">${ICAN_POSTER.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <figure class="cr-split__img reveal">${icanSetImg(s) ? `<img src="${icanSetImg(s)}" alt="${esc(nm)} 6th grade math I Can statement posters" width="640" height="640" loading="lazy" decoding="async">` : ''}</figure>
    </div>
  </section>

  ${cc ? `<section class="section cr-alt"><div class="wrap cr-cta"><div><span class="eyebrow">Goes with the posters</span><h2>Daily warm-ups on the same standards</h2><p>Four spiral-review problems a day, with the standard for every week listed by grade.</p></div><a class="btn btn--primary" href="/warm-ups.html">See the warm-ups ${ICON.arrow}</a></div></section>` : ''}

  <section class="section">
    <div class="wrap">
      ${secHead('Other standards sets', 'I Can posters for other states')}
      <div class="cr-chips">${others.map(o => `<a class="cr-chip" href="/i-can/${o.slug}.html">${esc(icanSetName(o))}</a>`).join('')}<a class="cr-chip" href="/i-can/personal-finance.html">Personal finance</a><a class="cr-chip" href="/i-can.html">All I Can posters</a></div>
    </div>
  </section>

  <section class="cr-note"><div class="wrap"><p>${esc(s.notice || 'Standard codes are named to show alignment. Math Class 678 is an independent publisher.')} Every product is sold on <a href="${TPT_STORE}" target="_blank" rel="noopener">Teachers Pay Teachers</a>.</p></div></section>
</main>
` + footer() + scripts();
}

/* ---------------------------------------------------------------- /i-can/personal-finance.html */
function pageICanPF() {
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'I Can Posters', url: '/i-can.html' }, { name: 'Personal Finance' }];
  const paid = ICAN.personal_finance.filter(p => !p.free), free = ICAN.personal_finance.filter(p => p.free);
  return head({
    title: 'Personal Finance I Can Posters | High School Learning Targets by State',
    desc: `Personal finance I Can statement posters for the high school course standards of ${paid.length} states: learning targets students can read, in color and ink-saver versions.`,
    path: 'i-can/personal-finance.html',
    ogImage: paid[0] && paid[0].img ? SITE_URL + paid[0].img : undefined,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'I Can Posters', url: '/i-can.html' }, { name: 'Personal Finance', url: '/i-can/personal-finance.html' }]),
      itemListSchema('Personal finance I Can posters', paid.map(p => ({ url: p.url, name: p.title })))),
  }) + nav('i-can') + `
<main id="main">
  ${breadcrumb(crumbs)}
  ${crHero('I Can posters · personal finance', 'Personal Finance I Can Posters',
    `Learning target posters for the high school personal finance course standards of ${paid.length} states, each with a student-facing I Can statement, in color and ink-saver versions.`, '')}
  <section class="section">
    <div class="wrap">
      ${secHead('Choose your state', `${paid.length} state course sets`)}
      <div class="cr-grid">${paid.map(p => wuTile({ url: p.url, external: true, img: p.img, name: `${p.state} Personal Finance I Can Posters`, kicker: p.posters ? `${p.posters} posters` : 'High school' })).join('')}</div>
    </div>
  </section>
  ${free.length ? `<section class="section cr-alt"><div class="wrap">${secHead('Try it first', 'Free sample')}<div class="cr-grid">${free.map(p => wuTile({ url: p.url, external: true, img: p.img, name: p.title.split('|')[0].trim(), kicker: `Free · ${p.state}`, badge: 'Free', cta: 'Get it free on TPT' })).join('')}</div></div></section>` : ''}
  <section class="cr-note"><div class="wrap"><p>State course standards are named to show alignment. Math Class 678 is an independent publisher, not affiliated with, sponsored by, or endorsed by any state education agency. Every product is sold on <a href="${TPT_STORE}" target="_blank" rel="noopener">Teachers Pay Teachers</a>.</p></div></section>
</main>
` + footer() + scripts();
}


/* ============================================================================
   /tiktok   (v1.19.0 · 2026-09-25)
   The one link in the TikTok and Instagram bios, and the address typed on every video's end card.
   Each post card leads with the FREE item the video points to (a free TPT download brings a teacher
   into the store and its follow button at no cost), then the paid set. Below: every free item on TPT
   that a post can lead to, general first, then Indiana ILEARN. Data: social_data.json, written by the
   state-testing exporter tools/site_export/mc678_social.py. /tiktok is a 200 rewrite to this file.
   Not in the nav or the sitemap: it is a landing page for people arriving from a post.
   ============================================================================ */
const SOCIAL_DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'social_data.json'), 'utf8'));

function socPost(p) {
  const f = SOCIAL_DATA.free[p.free];
  return `<article class="soc-post reveal" id="${esc(p.key)}">
    <div class="soc-post__media"><video controls playsinline preload="none" poster="${p.poster}" width="720" height="1280" aria-label="${esc(p.title)}: 15-second video"><source src="${p.video}" type="video/mp4"></video></div>
    <div class="soc-post__body">
      <span class="soc-post__n">Video ${p.n}</span>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.blurb)}</p>
      <div class="soc-post__free">
        <span class="soc-post__label">Free to try</span>
        <strong>${esc(f.name)}</strong>
        <a class="btn btn--primary" href="${esc(f.url)}" target="_blank" rel="noopener">Get it free on TPT ${ICON.ext}</a>
      </div>
      <a class="soc-post__paid" href="${esc(p.paid.url)}" target="_blank" rel="noopener">The full set: ${esc(p.paid.name)} ${ICON.ext}</a>
    </div>
  </article>`;
}

/* ============================================================================
   ILEARN CHECKPOINT 2 BAND (Nov 7 2026) — on the home page and on /tiktok (the Checkpoint 2 TikTok sends viewers
   there from the bio link). Indiana's Checkpoint 2 window: Monday Nov 16 2026 to Friday Feb 5 2027.
   Free first (the two grade-band sets, then each grade's screener), then each grade's Checkpoint 2 Practice,
   Intervention & Reteach and Checkpoint 2 Bundle, then the Rest-of-Year Bundle (Nov 9 2026; cover assets/social/roy-gN.jpg,
   320px from the TPT photo cover), with live prices and TPT page counts from data/live_tpt.json
   (found by title; the build stops if one is missing). Each grade also links its Checkpoint 2 page on
   statetestmath.com, which carries the full Indiana line.
   TO RETIRE: set show: false. The band also leaves on its own from any build after `closes`.
   ============================================================================ */
const ILEARN_CP2 = {
  show: true,
  opens: '2026-11-16', closes: '2027-02-05',
  opensLong: 'Monday, November 16, 2026', closesLong: 'Friday, February 5, 2027',
  // questions in each grade's free screener (two per Checkpoint 2 standard; from the Oct 4 build, sampler:g3cp2..g8cp2)
  screenerItems: { 3: 14, 4: 14, 5: 12, 6: 14, 7: 12, 8: 12 },
};
const CP2_ON = ILEARN_CP2.show && new Date().toISOString().slice(0, 10) <= ILEARN_CP2.closes;
const CP2_ORD = { 3: '3rd', 4: '4th', 5: '5th', 6: '6th', 7: '7th', 8: '8th' };
function cp2Find(re, what) {
  const hits = Object.entries(LIVE_TPT).filter(([, l]) => re.test(l.title));
  if (hits.length !== 1) throw new Error(`ILEARN Checkpoint 2: expected one live listing for ${what}, found ${hits.length}`);
  const [id, l] = hits[0];
  return Object.assign({ id }, l);
}
const CP2 = CP2_ON ? {
  bands: ['3-5', '6-8'].map(b => Object.assign(cp2Find(new RegExp(`^Grades ${b} Indiana ILEARN Math Checkpoint 2 FREE Practice`), `Grades ${b} free practice`), { band: b })),
  grades: [3, 4, 5, 6, 7, 8].map(g => {
    const pre = `^${CP2_ORD[g]} Grade Indiana ILEARN Math Checkpoint 2 `;
    return {
      g, ord: CP2_ORD[g],
      screener: cp2Find(new RegExp(pre + 'FREE Screener'), `grade ${g} screener`),
      practice: cp2Find(new RegExp(pre + 'Practice \\|'), `grade ${g} practice`),
      reteach: cp2Find(new RegExp(pre + 'Intervention & Reteach'), `grade ${g} reteach`),
      bundle: cp2Find(new RegExp(pre + 'Bundle'), `grade ${g} bundle`),
      // Rest-of-Year Bundle (Nov 9 2026): CP2 + CP3 practice, both reteach packets and the Summative, for a class
      // starting after Checkpoint 1; the COMPLETE System adds the Checkpoint 1 pair.
      roy: cp2Find(new RegExp(`^${CP2_ORD[g]} Grade Indiana ILEARN Math Rest-of-Year Bundle`), `grade ${g} rest-of-year bundle`),
      system: cp2Find(new RegExp(`^${CP2_ORD[g]} Grade Indiana ILEARN Math COMPLETE System`), `grade ${g} COMPLETE System`),
    };
  }),
} : null;
if (CP2) CP2.grades.forEach(G => {
  if (!G.screener.free || !(G.practice.price > 0) || !(G.reteach.price > 0) || !(G.bundle.price > 0) || !(G.roy.price > 0) || !(G.system.price > 0)) throw new Error(`ILEARN Checkpoint 2 grade ${G.g}: free/paid status is not what the band says`);
});
if (CP2) CP2.bands.forEach(B => { if (!B.free) throw new Error(`ILEARN Checkpoint 2 grades ${B.band} practice is not free`); });
const cp2Money = v => '$' + Number(v).toFixed(2);
function cp2Band(where) {
  if (!CP2) return '';
  const today = new Date().toISOString().slice(0, 10);
  const open = today >= ILEARN_CP2.opens;
  const ext = ' target="_blank" rel="noopener"';
  const band = B => `
        <article class="cp2-free reveal">
          <a class="cp2-free__img" href="${B.url}"${ext} tabindex="-1" aria-hidden="true"><img src="/assets/social/free/screener-cp2-${B.band}.jpg" alt="" width="320" height="320" loading="lazy" decoding="async"></a>
          <div class="cp2-free__body">
            <span class="cp2-kicker">Free · Grades ${B.band.replace('-', '&ndash;')} · ${B.pages} pages</span>
            <h3><a href="${B.url}"${ext}>Checkpoint 2 Practice, Grades ${B.band.replace('-', '&ndash;')}</a></h3>
            <p>For the whole team: two items on every Checkpoint 2 standard for each grade, one Approaching and one At Proficiency, with worked keys and a Where to Start tracker for each grade.</p>
            <a class="btn btn--primary" href="${B.url}"${ext}>Get it free on TPT ${ICON.ext}</a>
          </div>
        </article>`;
  const line = (name, p, extra) => `<li><a href="${p.url}"${ext}><span class="cp2-line__name">${name}</span><span class="cp2-line__meta"><b>${cp2Money(p.price)}</b> · ${p.pages} pages${extra ? ' · ' + extra : ''}</span></a></li>`;
  const grade = G => `
        <article class="cp2-grade reveal">
          <div class="cp2-grade__top">
            <a class="cp2-grade__img" href="${G.screener.url}"${ext}><img src="/assets/social/free/cp2-g${G.g}.jpg" alt="${G.ord} Grade Indiana ILEARN Math Checkpoint 2 Free Screener cover" width="320" height="320" loading="lazy" decoding="async"></a>
            <div>
              <h3>Grade ${G.g}</h3>
              <p class="cp2-grade__free">Free screener: ${ILEARN_CP2.screenerItems[G.g]} questions, ${G.screener.pages} pages</p>
              <a class="btn btn--primary" href="${G.screener.url}"${ext}>Free screener ${ICON.ext}</a>
            </div>
          </div>
          <ul class="cp2-lines">
            ${line('Checkpoint 2 Practice', G.practice)}
            ${line('Intervention &amp; Reteach', G.reteach)}
            ${line('Bundle: Practice + Reteach', G.bundle, `${cp2Money(G.bundle.list)} bought separately`)}
          </ul>
          <div class="cp2-roy">
            <a class="cp2-roy__img" href="${G.roy.url}"${ext} tabindex="-1" aria-hidden="true"><img src="/assets/social/roy-g${G.g}.jpg" alt="" width="320" height="320" loading="lazy" decoding="async"></a>
            <div>
              <span class="cp2-kicker">Rest of the year</span>
              <a class="cp2-roy__name" href="${G.roy.url}"${ext}>Rest-of-Year Bundle: Checkpoints 2&ndash;3 + Summative</a>
              <span class="cp2-line__meta"><b>${cp2Money(G.roy.price)}</b> · ${G.roy.pages} pages · ${cp2Money(G.roy.list)} bought separately</span>
              <p>For a class starting after Checkpoint 1: both practice sets, both reteach packets and the Summative ${G.g >= 7 ? 'practice set' : 'practice test'}. Want Checkpoint 1 too? The <a href="${G.system.url}"${ext}>COMPLETE System</a> has it all.</p>
            </div>
          </div>
          <a class="cp2-grade__stm" href="https://statetestmath.com/indiana/grade-${G.g}/checkpoint-2/">Grade ${G.g} Checkpoint 2 on State Test Math ${ICON.arrow}</a>
        </article>`;
  const h2 = open ? `Checkpoint 2 is open through February 5` : `Checkpoint 2 opens Monday, November 16`;
  return `
  <!-- ILEARN CHECKPOINT 2 (retire: ILEARN_CP2.show = false) -->
  <section class="section cp2" id="checkpoint-2" aria-labelledby="cp2-h">
    <div class="wrap">
      <div class="sec-head"><div class="sec-head__t">
        <span class="eyebrow">Indiana ILEARN Math · Checkpoint 2</span>
        <h2 id="cp2-h">${h2}</h2>
        <p>Indiana&rsquo;s Checkpoint 2 window runs ${ILEARN_CP2.opensLong.replace(/^\w+, /, '')} to ${ILEARN_CP2.closesLong.replace(/^\w+, /, '')}, across winter break. Start free: a screener for your grade, or the grade-band practice for your whole team. Then pick the practice set, the reteach packet, or the bundle with both. Starting after Checkpoint 1? Each grade&rsquo;s Rest-of-Year Bundle runs from Checkpoint 2 to the Summative.</p>
      </div></div>
      <div class="cp2-frees">${CP2.bands.map(band).join('')}
      </div>
      <h3 class="cp2-sub">${where === 'tiktok' ? 'Pick your grade' : 'By grade'}</h3>
      <div class="cp2-grades">${CP2.grades.map(grade).join('')}
      </div>
      <p class="cp2-note">Designed, reviewed, and checked by Greg &middot; 25+ years in the classroom. Prices and page counts are the ones on TPT. Every grade, checkpoint and bundle is on <a href="https://statetestmath.com/indiana/">State Test Math</a>. Independent resource, not affiliated with, sponsored by, or endorsed by the Indiana Department of Education.</p>
    </div>
  </section>`;
}

function pageTiktok() {
  const freeTile = k => { const f = SOCIAL_DATA.free[k];
    return wuTile({ url: f.url, external: true, img: f.img, name: f.name, desc: f.sub, kicker: 'Free on TPT', cta: 'Get it free on TPT' }); };
  return head({
    title: 'From TikTok and Instagram: Free Math Resources | Math Class 678',
    desc: 'The math videos from Math Class 678 on TikTok and Instagram, and the free middle school math resource behind each one, ready to download on TPT.',
    path: 'tiktok',
    jsonld: jsonld(itemListSchema('Free resources from the videos',
      SOCIAL_DATA.general.concat(SOCIAL_DATA.indiana).map(k => ({ url: SOCIAL_DATA.free[k].url, name: SOCIAL_DATA.free[k].name })))),
  }) + nav('') + `
<main id="main" class="soc">
  <section class="soc-hero">
    <div class="wrap">
      <span class="eyebrow eyebrow--light">From TikTok and Instagram</span>
      <h1>The videos, and the free resources behind them</h1>
      <p>Find the video you watched. Each one has a free resource on TPT to try with your class first.</p>
      <div class="soc-hero__actions"><a class="btn btn--primary" href="#videos">Find your video ${ICON.arrow}</a><a class="btn btn--ghost cr-btn--light" href="#free">All free resources</a></div>
    </div>
  </section>
${cp2Band('tiktok')}

  <section class="section" id="videos">
    <div class="wrap">
      ${secHead('Newest first', 'From the videos', 'Tap play to watch it again. The first button is the free download.')}
      <div class="soc-posts">${SOCIAL_DATA.posts.map(socPost).join('')}</div>
    </div>
  </section>

  <section class="section cr-alt" id="free">
    <div class="wrap">
      ${secHead('Free on TPT', 'Try these with your class', 'Every one is a full, classroom-ready resource, with answer keys.')}
      <div class="cr-grid">${SOCIAL_DATA.general.map(freeTile).join('')}</div>
      <h3 class="soc-sub">For Indiana ILEARN teachers</h3>
      <div class="cr-grid">${SOCIAL_DATA.indiana.map(freeTile).join('')}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap soc-how">
      ${secHead('New to TPT?', 'How the free downloads work')}
      <ol class="cr-roles">
        <li class="cr-role reveal"><span class="cr-role__n">1</span><h3>Tap Get it free</h3><p>It opens the resource on Teachers Pay Teachers, where every Math Class 678 resource lives.</p></li>
        <li class="cr-role reveal"><span class="cr-role__n">2</span><h3>Sign in, or make a free account</h3><p>A TPT account costs nothing and keeps every download in your purchases, to print again next year.</p></li>
        <li class="cr-role reveal"><span class="cr-role__n">3</span><h3>Follow the store</h3><p>Follow Math Class 678 on TPT and you hear about each new free resource when it goes up.</p></li>
      </ol>
      <div class="soc-how__actions"><a class="btn btn--primary" href="${TPT_STORE}" target="_blank" rel="noopener">Follow Math Class 678 on TPT ${ICON.ext}</a><a class="btn btn--ghost" href="/free.html">More free resources ${ICON.arrow}</a></div>
    </div>
  </section>
</main>
${VID_SCRIPT}
` + footer() + scripts();
}


/* ============================================================================
   ALGEBRA 1   (v1.14.0 · 2026-09-19; v5 v1.20.0 · 2026-10-06)
   99 4-in-1 Skill Sheets in 14 units, 14 unit bundles and the curriculum bundle. Hub + one page per unit
   + one page per sheet. The course structure (units, sheet order, page slugs) is classroom_data.json
   `algebra1`; everything said about the product is the v5 listing that went live on TPT Oct 4-6 2026:
   skillsheet_data.json `alg1` (state-testing tools/site_export/mc678_skillsheets.py) carries each
   sheet's packet and Teacher Deck numbers, live title, URL and price, the learn sentence, key rule,
   Watch Out pair and common mistakes, its thumbnail 1 and preview video, and each bundle's new price.
   ============================================================================ */
const A1 = CLASSROOM.algebra1;
const A1V5 = SS_DATA.alg1;
if (!A1V5) throw new Error('skillsheet_data.json has no alg1 section: run tools/site_export/mc678_skillsheets.py --only alg1');
const A1_UNITS = A1.units.map(u => {
  const b = A1V5.bundles[u.code];
  if (!b) throw new Error(`Algebra 1 ${u.code} has no v5 bundle data`);
  return Object.assign(u, { pageUrl: `/algebra-1/unit-${u.n}-${u.slug}.html`, bundle: Object.assign({}, b, { id: String(b.id) }) });
});
const A1_SHEETS = A1_UNITS.flatMap(u => u.sheets.map(s => {
  const v = A1V5.by_code[s.code];
  if (!v) throw new Error(`Algebra 1 ${s.code} has no v5 data in skillsheet_data.json`);
  return Object.assign(s, { unit: u, pageUrl: `/algebra-1/${s.slug}.html`, v5: v, id: String(v.listing_id), url: v.url,
    title: v.title, free: v.free, img: v.img, ican: v.ican, codes: v.codes, ccss: v.codes.join(' · ') });
}));
A1_UNITS.forEach(u => {
  if (JSON.stringify(u.sheets.map(s => s.code)) !== JSON.stringify(u.bundle.members))
    throw new Error(`Algebra 1 Unit ${u.n}: the site's sheets ${u.sheets.map(s => s.code)} are not the bundle's ${u.bundle.members}`);
});
const A1_CURR = Object.assign({}, A1V5.bundles.UALL, { id: String(A1V5.bundles.UALL.id) });
if (A1_SHEETS.length !== 99 || JSON.stringify(A1_CURR.members) !== JSON.stringify(A1_SHEETS.map(s => s.code)))
  throw new Error('Algebra 1: the curriculum bundle and the site disagree on the 99 sheets');
const A1_FREE = A1_SHEETS.filter(s => s.free);
/* Oct 21 2026: the curriculum bundle also holds the Algebra 1 Warm-Ups quarters and the Readiness Check
   (skillsheet_data.json alg1.bundles.UALL.extras, read from each piece's live includedIn). */
const A1_EXTRAS = A1_CURR.extras || [];
const A1_EXTRA_TXT = (() => {
  const w = A1_EXTRAS.filter(x => /Warm-Ups/.test(x.title)).length, r = A1_EXTRAS.filter(x => /Readiness/.test(x.title)).length;
  const parts = [w ? `the ${a1Nw(w)} quarters of Algebra 1 Warm-Ups` : '', r ? 'the Algebra 1 Readiness Check' : ''].filter(Boolean);
  return parts.join(' and ');
})();
function a1Nw(x) { return ['zero','one','two','three','four','five','six'][x] || String(x); }
/* Numbers the hub prints once for every sheet; the build stops if the sheets ever differ. */
const a1Same = (k, list) => { const L = list || A1_SHEETS; const v = new Set(L.map(s => JSON.stringify(s.v5[k]))); if (v.size !== 1) throw new Error(`Algebra 1 sheets differ in ${k}; the hub copy assumes one value`); return L[0].v5[k]; };
const A1_HW = a1Same('homework');
const A1_PAGES = a1Same('pages'), A1_KEYP = a1Same('key_pages'), A1_PRACTICE = a1Same('n_practice'), A1_APPLY = a1Same('n_apply'),
  A1_WARM = a1Same('warm'), A1_STD = a1Same('standard'), A1_STRETCH = a1Same('stretch'), A1_EXIT = a1Same('n_exit'),
  A1_PRICE = a1Same('price', A1_SHEETS.filter(s => !s.free));
const a1Range = (vals, f) => { const lo = Math.min(...vals), hi = Math.max(...vals); return lo === hi ? f(lo) : `${f(lo)} to ${f(hi)}`; };
const A1_SLIDES = a1Range(A1_SHEETS.map(s => s.v5.slides), String);
const a1Money = s => Number(String(s).replace(/[$,]/g, ''));
const A1_UNIT_PRICES = a1Range(A1_UNITS.map(u => a1Money(u.bundle.price)), x => `$${x.toFixed(2)}`);
const vidLen = sec => sec >= 45 ? '1-minute' : `${Math.round(sec)}-second`;
const a1Cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const a1N = x => NUMW[x] || String(x);
const A1_FAQ = [
  { q: 'What is in each Algebra 1 lesson?', a: `One skill, taught start to finish. An interactive Teacher Deck of ${A1_SLIDES} slides (PowerPoint) fills in the notes one blank per click, works the example one slide per step and builds every solution a line at a time. Students follow along on a ${A1_PAGES}-page packet: guided Learn notes, ${a1N(A1_PRACTICE)} practice problems with an answer bank, Apply word problems and an error analysis, a ${a1N(A1_EXIT)}-item exit ticket, a fully worked answer key with the common mistakes and a grading guide, and a homework page of eight new problems with its own worked key.` },
  { q: 'Can I try one first?', a: `Yes. ${A1_FREE.map(s => s.skill).join(' and ')} ${A1_FREE.length > 1 ? 'are' : 'is'} free, and it is the full lesson: the Teacher Deck, the packet, the homework and the answer keys, exactly what every paid lesson looks like.` },
  { q: 'What do they cost?', a: `Each lesson is ${A1_PRICE} on TPT (${A1_FREE.map(s => s.skill).join(' and ')} ${A1_FREE.length > 1 ? 'are' : 'is'} free). Each unit has its own bundle, from ${A1_UNIT_PRICES}, which adds the unit's quiz, review and two unit tests, and the curriculum bundle holds all ${A1_SHEETS.length} lessons${A1_EXTRA_TXT ? `, plus ${A1_EXTRA_TXT},` : ''} for ${A1_CURR.price}.` },
  { q: 'Do the bundles come as one download?', a: 'Yes. Each unit bundle has a bonus file with the whole unit in one folder: a unit overview, every lesson\'s student pages and answer keys in one PDF each, all the Teacher Decks, and the mid-unit quiz, unit review and Unit Test Forms A and B in color, InkSaver and editable Word. The curriculum bundle\'s bonus file holds all 14 units, the Semester 1 Exam and the Final Exam, and the pacing guide.' },
  { q: 'How are the lessons organized?', a: `By unit: ${A1_UNITS.length} units that follow a typical Algebra 1 sequence, from ${A1_UNITS[0].name} to ${A1_UNITS[A1_UNITS.length - 1].name}. Each lesson page says which lesson comes before and after it.` },
  { q: 'Does the Teacher Deck work in Google Slides?', a: 'It is built for PowerPoint. It also opens in Google Slides (File, then Open, and upload the .pptx), though some click animations may play differently there. Every deck also comes as a completed PDF with every slide fully built, to print or post.' },
  { q: 'Which standards do they cover?', a: 'Each lesson is built to a Common Core high school standard, printed on the lesson and listed on its page here, so you can match lessons to your pacing guide.' },
];
function a1Chips(list) { return `<div class="cr-chips">${list.join('')}</div>`; }
function a1Video(o, label, cls) {
  return o.video ? `<figure class="vid-figure ${cls || 'sheet-video'}"><video controls playsinline preload="none" poster="${o.poster}" width="1280" height="720" aria-label="${esc(label)}: ${vidLen(o.video_seconds)} preview"><source src="${o.video}" type="video/mp4"></video></figure>` : '';
}
function a1VideoSchema(o, name, desc) {
  return o.video ? { '@context': 'https://schema.org', '@type': 'VideoObject', name: `${name}: ${vidLen(o.video_seconds)} preview`, description: desc,
    thumbnailUrl: SITE_URL + o.poster, contentUrl: SITE_URL + o.video, uploadDate: videoDate('2026-10-06'), duration: `PT${Math.round(o.video_seconds)}S` } : null;
}
function a1Offer(url, price) {
  const free = price === 'Free';
  return { '@type': 'Offer', url, price: free ? '0' : a1Money(price).toFixed(2), priceCurrency: 'USD', availability: 'https://schema.org/InStock' };
}
/* The two lists every sheet page shows (the 6-8 sheet pages use the same wording) */
function a1DeckList(v) {
  return `<ul class="cr-list">
            <li>The Learn page taught on screen: ${v.blanks} fill-in blanks, each filled on its own click as students write it</li>
            <li>The worked example one slide per step (${a1N(v.we_steps)} steps), each with the reason for the step</li>
            <li>${a1Cap(a1N(v.n_practice))} practice and ${a1N(v.n_apply)} apply problems: a your-turn slide with a think-time bar, then the solution one line per click</li>
            <li>Jump buttons on every slide: go straight to any problem, the answer bank or the exit ticket</li>
            <li>Speaker notes on each problem: the question to ask, the worked answer and the common error to listen for</li>
            <li>A completed deck PDF (${v.completed_pages} pages) with every slide fully built, to print or post</li>
          </ul>`;
}
function a1PacketList(v) {
  const k1 = v.key_pages[0], k2 = v.key_pages[v.key_pages.length - 1];
  return `<ul class="cr-list">
            <li><strong>Learn</strong>: guided notes with ${a1N(v.n_defs)} definitions, the key rule, a worked example and a Watch Out error pair</li>
            <li><strong>Practice</strong>: ${a1N(v.warm)} warm-up, ${a1N(v.standard)} standard and ${a1N(v.stretch)} stretch problems, with an answer bank for self-checking that hides ${a1N(v.decoys)} common-mistake decoys</li>
            <li><strong>Apply</strong>: ${a1N(v.n_word)} word problem${v.n_word === 1 ? '' : 's'}${v.n_reason ? ', a reasoning prompt' : ''} and ${a1N(v.n_error)} error analysis</li>
            <li><strong>Assess</strong>: an exit ticket of ${a1N(v.n_exit)} items, two per page, with an I-can self-rating</li>
            <li><strong>Homework</strong> (page ${v.homework.page}): eight new problems, two warm-up, four standard and two stretch</li>
            <li>Answer key (pages ${k1}–${k2}): every problem worked step by step, ${a1N(v.n_mistakes)} common mistakes with what to do about each, and a grading guide, plus the homework key (page ${v.homework.key_page})</li>
            <li>Color and ink-saver editions of the whole packet</li>
          </ul>`;
}

/* ---------------------------------------------------------------- /algebra-1.html */
function pageAlgebra1Hub() {
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'Algebra 1' }];
  const units = A1_UNITS.map(u => wuTile({ url: u.pageUrl, img: u.bundle.img, accent: 'gold',
    name: `Unit ${u.n}: ${u.name}`, kicker: `${u.sheets.length} lessons · bundle ${u.bundle.price}`,
    desc: u.sheets.slice(0, 4).map(s => s.skill).join(' · ') + (u.sheets.length > 4 ? ' · …' : ''), cta: 'See the unit' })).join('');
  const free = A1_FREE[0];
  const vids = [
    { url: A1_CURR.url, video: A1_CURR.video, poster: A1_CURR.poster, secs: A1_CURR.video_seconds, len: vidLen(A1_CURR.video_seconds), accent: 'gold', feature: true,
      name: 'Algebra 1 Curriculum Bundle', kicker: `All ${A1_SHEETS.length} lessons · ${A1_CURR.price}`, desc: `Every lesson in the course, ${A1_CURR.slides.toLocaleString('en-US')} Teacher Deck slides in all.`, cta: 'View the curriculum bundle' },
    free && { url: free.url, video: free.v5.video, poster: free.v5.poster, secs: free.v5.video_seconds, len: vidLen(free.v5.video_seconds), accent: 'gold',
      name: free.skill, kicker: `${free.code} · free`, desc: 'The full lesson, free: deck, packet and answer key.', cta: 'Get it free on TPT' },
  ].filter(x => x && x.video);
  return head({
    title: 'Algebra 1 Worksheets | 99 Lessons with Notes, Homework & Answer Keys',
    desc: `Algebra 1 lessons for every skill: ${A1_SHEETS.length} lessons in ${A1_UNITS.length} units, each an interactive Teacher Deck with guided notes, practice, an exit ticket, homework and worked keys.`,
    path: 'algebra-1.html',
    ogImage: SITE_URL + A1_CURR.img,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Algebra 1', url: '/algebra-1.html' }]),
      faqSchema(A1_FAQ),
      itemListSchema('Algebra 1 units', A1_UNITS.map(u => ({ url: u.pageUrl, name: `Unit ${u.n}: ${u.name}` }))),
      ...vids.map(v => a1VideoSchema({ video: v.video, poster: v.poster, video_seconds: v.secs }, v.name, v.desc))),
  }) + nav('algebra-1') + `
<main id="main">
  ${breadcrumb(crumbs)}
  ${crHero('Algebra 1 · Lessons', 'Algebra 1, one skill at a time',
    `${A1_SHEETS.length} lessons in ${A1_UNITS.length} units. Each one is an interactive Teacher Deck of ${A1_SLIDES} slides that builds every step click by click, plus a ${A1_PAGES}-page student packet with guided notes, ${A1_PRACTICE + A1_APPLY} problems, an exit ticket and a fully worked answer key.`,
    `${tptBtn(A1_CURR, `Curriculum bundle on TPT · ${A1_CURR.price}`)}${free ? `<a class="btn btn--ghost cr-btn--light" href="${free.pageUrl}">Try ${esc(free.skill)} free ${ICON.arrow}</a>` : ''}`)}

  ${vids.length ? `<section class="section">
    <div class="wrap">
      ${secHead('See inside', 'Watch a lesson come together', `Press play for a ${vidLen(A1_CURR.video_seconds)} look at the real Teacher Deck and packet pages.`)}
      <div class="cr-grid vid-grid">${vids.map(v => vidCard(v)).join('')}</div>
    </div>
  </section>
  ${VID_SCRIPT}` : ''}

  <section class="section cr-alt">
    <div class="wrap">
      ${secHead('The course', `${A1_UNITS.length} units, ${A1_SHEETS.length} skills`, `Open a unit to see every lesson in it, its standard and the unit bundle. Each lesson is ${A1_PRICE}; unit bundles run ${A1_UNIT_PRICES}.`)}
      <div class="cr-grid">${units}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap cr-split">
      <div>
        ${secHead('In every lesson', 'One skill, taught start to finish')}
        <h3 class="a1-sub">The interactive Teacher Deck (${A1_SLIDES} slides, PowerPoint)</h3>
        <ul class="cr-list">
          <li>The Learn page taught on screen, each fill-in blank filled on its own click as students write it</li>
          <li>The worked example one slide per step, each with the reason for the step</li>
          <li>${a1Cap(a1N(A1_PRACTICE))} practice and ${a1N(A1_APPLY)} apply problems: a your-turn slide with a think-time bar, then the solution one line per click</li>
          <li>Speaker notes on each problem: the question to ask, the worked answer and the common error to listen for</li>
          <li>A completed deck PDF with every slide fully built, to print or post</li>
        </ul>
        <h3 class="a1-sub">The student packet (${A1_PAGES} pages)</h3>
        <ul class="cr-list">
          <li><strong>Learn</strong>: guided notes with definitions, the key rule, a worked example and a Watch Out error pair</li>
          <li><strong>Practice</strong>: ${a1N(A1_WARM)} warm-up, ${a1N(A1_STD)} standard and ${a1N(A1_STRETCH)} stretch problems, with an answer bank that hides common-mistake decoys</li>
          <li><strong>Apply</strong>: word problems and an error analysis, with a reasoning prompt in most lessons</li>
          <li><strong>Assess</strong>: an exit ticket of ${a1N(A1_EXIT)} items, two per page, with an I-can self-rating</li>
          <li><strong>Homework</strong> (page ${A1_HW.page}): eight new problems, two warm-up, four standard and two stretch</li>
          <li>Answer key (pages ${A1_KEYP[0]}–${A1_KEYP[A1_KEYP.length - 1]}): every problem worked step by step, the common mistakes with what to do about each, and a grading guide, plus the homework key (page ${A1_HW.key_page})</li>
          <li>Color and ink-saver editions of the whole packet</li>
        </ul>
      </div>
      <figure class="cr-split__img reveal"><img src="${A1_CURR.img}" alt="Algebra 1 Curriculum Bundle: 99 lessons, each a Teacher Deck and student packet" width="640" height="640" loading="lazy" decoding="async"></figure>
    </div>
  </section>

  <section class="section">
    <div class="wrap cr-cta">
      <div><span class="eyebrow">The whole course · ${A1_CURR.price}</span><h2>The Algebra 1 Curriculum Bundle</h2><p>All ${A1_SHEETS.length} lessons in one purchase, with every Teacher Deck (${A1_CURR.slides.toLocaleString('en-US')} slides in all), packet with homework and answer key, and the year in one download: all 14 complete units with their quizzes, reviews and unit tests, the Semester 1 Exam and the Final Exam, and the pacing guide.${A1_EXTRA_TXT ? ` It also includes ${A1_EXTRA_TXT}.` : ''} Bought one at a time, everything in it costs ${A1_CURR.list}; the bundle is ${A1_CURR.price}, a saving of ${A1_CURR.save} (${A1_CURR.pct}% off).</p></div>
      ${tptBtn(A1_CURR, 'View the curriculum bundle')}
    </div>
  </section>

  <section class="section cr-alt">
    <div class="wrap">
      ${secHead('Also for Algebra 1', 'Warm-ups and a readiness check')}
      <div class="cr-grid">
        ${(() => { const c = WU.courses.find(x => x.key === 'GA1'); return c ? wuTile({ url: `/warm-ups/${c.slug}.html`, img: c.yr.img, accent: 'gold', name: 'Algebra 1 Warm-Ups', kicker: '180 days · four problems a day', cta: 'See every week' }) : ''; })()}
        ${(() => { const r = RC.checks.find(x => x.key === 'rca1'); return r ? wuTile({ url: '/readiness.html#rca1', img: r.img, accent: 'gold', name: 'Algebra 1 Readiness Check', kicker: `${r.prior} skills · ${r.questions} questions`, cta: 'See what it covers' }) : ''; })()}
        ${(() => { const s = ICAN_SETS.find(x => x.slug === 'common-core'); const c = s && s.courses.find(x => x.course === 'Algebra 1'); return c ? wuTile({ url: '/i-can/common-core.html', img: c.img, accent: 'gold', name: 'Algebra 1 I Can Posters', kicker: c.posters ? `${c.posters} posters` : 'Learning targets', cta: 'See the posters' }) : ''; })()}
      </div>
    </div>
  </section>

  ${faqBlock(A1_FAQ, 'Algebra 1 questions')}
  ${noteBand()}
</main>
` + footer() + scripts();
}

/* ---------------------------------------------------------------- /algebra-1/unit-N-*.html */
function pageAlgebra1Unit(u, prev, next) {
  const b = u.bundle;
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'Algebra 1', url: '/algebra-1.html' }, { name: `Unit ${u.n}` }];
  const stds = [...new Set(u.sheets.flatMap(s => s.codes))];
  const freeIn = u.sheets.filter(s => s.free);
  let desc = `Algebra 1 Unit ${u.n}, ${u.name}: ${u.sheets.length} lessons (${u.sheets.slice(0, 3).map(s => s.skill).join(', ')}${u.sheets.length > 3 ? ' and more' : ''}), each a Teacher Deck with notes and a key.`;
  if (desc.length > 170) desc = `Algebra 1 Unit ${u.n}, ${u.name}: ${u.sheets.length} lessons, each an interactive Teacher Deck with guided notes, practice, an exit ticket and a worked key.`;
  if (desc.length > 170) desc = `Algebra 1 Unit ${u.n}, ${u.name}: ${u.sheets.length} lessons, each a Teacher Deck with guided notes, practice and a worked key.`;
  let title = `Algebra 1 Unit ${u.n}: ${u.name} Worksheets`;
  if (title.length > 70) title = `Algebra 1 Unit ${u.n}: ${u.name}`;
  const vdesc = `The Algebra 1 Unit ${u.n} bundle, ${u.name}: ${u.sheets.length} lessons, each an interactive Teacher Deck and student packet.`;
  return head({
    title, desc, path: u.pageUrl.slice(1),
    ogImage: SITE_URL + b.img,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Algebra 1', url: '/algebra-1.html' }, { name: `Unit ${u.n}: ${u.name}`, url: u.pageUrl }]),
      itemListSchema(`Algebra 1 Unit ${u.n} lessons`, u.sheets.map(s => ({ url: s.pageUrl, name: s.skill }))),
      { '@context': 'https://schema.org', '@type': 'Product', name: `Algebra 1 Unit ${u.n}: ${u.name} Bundle`, description: vdesc, image: SITE_URL + b.img,
        brand: { '@type': 'Brand', name: 'Math Class 678' }, offers: a1Offer(b.url, b.price) },
      ...[a1VideoSchema(b, `Algebra 1 Unit ${u.n} bundle`, vdesc)].filter(Boolean)),
  }) + nav('algebra-1') + `
<main id="main">
  ${breadcrumb(crumbs)}
  ${crHero(`Algebra 1 · Unit ${u.n}`, u.name,
    `${u.sheets.length} lessons, one skill each: ${u.sheets.map(s => s.skill).join(', ')}.`,
    `${tptBtn(b, `Unit bundle on TPT · ${b.price}`)}`)}

  <section class="section">
    <div class="wrap">
      ${secHead('The skills', `${u.sheets.length} lessons in this unit`, `Built to ${stds.join(', ')}.`)}
      <div class="cr-grid">${u.sheets.map(s => wuTile({ url: s.pageUrl, img: s.img, accent: 'gold', name: s.skill, kicker: `${s.code} · ${s.ccss}${s.free ? ' · free' : ''}`, desc: s.ican ? `I can ${s.ican}` : '', cta: 'See the lesson' })).join('')}</div>
    </div>
  </section>

  <section class="section cr-alt">
    <div class="wrap cr-split">
      <div>
        ${secHead('Save with the bundle', `Unit ${u.n} in one purchase: ${b.price}`, `All ${u.sheets.length} ${u.name} lessons: ${u.sheets.length} interactive Teacher Decks (${b.slides.toLocaleString('en-US')} slides in all) and ${u.sheets.length} student packets with homework and fully worked answer keys, in color and ink-saver editions. Its bonus file is the whole unit in one download, with the mid-unit quiz, unit review and Unit Test Forms A and B in color, InkSaver and editable Word.`)}
        <p>Bought one at a time, the ${b.paid} paid lessons cost ${b.list}${freeIn.length ? ` (${freeIn.map(s => s.skill).join(' and ')} ${freeIn.length > 1 ? 'are' : 'is'} free)` : ''}; the bundle is ${b.price}, a saving of ${b.save} (${b.pct}% off).</p>
        ${tptBtn(b, 'View the unit bundle')}
        <p style="margin-top:1rem"><a class="cr-link" href="${esc(A1_CURR.url)}" target="_blank" rel="noopener">Or the whole course: the curriculum bundle, all ${A1_SHEETS.length} lessons for ${A1_CURR.price} ${ICON.ext}</a></p>
      </div>
      ${b.video ? a1Video(b, `Algebra 1 Unit ${u.n} bundle, ${u.name}`, 'cr-split__img reveal')
        : `<figure class="cr-split__img reveal"><img src="${b.img}" alt="Algebra 1 Unit ${u.n} bundle: ${esc(u.name)}" width="640" height="640" loading="lazy" decoding="async"></figure>`}
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${secHead('Other units', 'The rest of the course')}
      ${a1Chips(A1_UNITS.filter(x => x !== u).map(x => `<a class="cr-chip cr-chip--gold" href="${x.pageUrl}">Unit ${x.n}: ${esc(x.name)}</a>`).concat([`<a class="cr-chip" href="/algebra-1.html">All of Algebra 1</a>`]))}
    </div>
  </section>

  <nav class="section sheetnav" aria-label="Browse adjacent units" style="padding-top:0">
    <div class="wrap sheetnav__row">
      ${prev ? `<a class="sheetnav__link sheetnav__prev" href="${prev.pageUrl}"><span class="sheetnav__dir">Previous unit</span><span class="sheetnav__name">${esc(prev.name)}</span></a>` : '<span class="sheetnav__link is-empty"></span>'}
      ${next ? `<a class="sheetnav__link sheetnav__next" href="${next.pageUrl}"><span class="sheetnav__dir">Next unit</span><span class="sheetnav__name">${esc(next.name)}</span></a>` : '<span class="sheetnav__link is-empty"></span>'}
    </div>
  </nav>
  ${noteBand()}
</main>
` + footer() + scripts();
}

/* ============================================================================
   GRADES 5-8 CURRICULA   (Oct 29 2026)
   Since Oct 27-29 2026 every grade 5-8 sells on TPT as one download per unit (all the unit's lessons with
   homework, plus the quiz, unit review and Unit Test Forms A and B), the year curriculum bundle of those units,
   a free pacing guide and one free lesson. The single-lesson listings and the old skill sheet bundles were
   deactivated, so the old /sheets/ and /bundles/ pages 301 to the unit or grade that now carries them.
   One hub per grade and one page per unit, from classroom_data.json `curricula`
   (state-testing tools/site_export/mc678_curricula.py: the curriculum facts + live titles, URLs, prices, covers).
   ============================================================================ */
const CURRICULA = CLASSROOM.curricula;
if (!CURRICULA) throw new Error('classroom_data.json has no curricula section: run tools/site_export/mc678_curricula.py');
const CUR_GRADES = ['5', '6', '7', '8'].map(g => {
  const C = CURRICULA[g];
  if (!C) throw new Error(`classroom_data.json curricula has no grade ${g}`);
  C.name = `${C.ord} Grade`;
  C.accent = WU_ACCENT['G' + g];
  C.navKey = `grade-${g}`;
  C.units.forEach(u => {
    u.pageUrl = `/${C.dir}/unit-${u.n}-${u.slug}.html`;
    u.grade = C;
    u.lessons.forEach(l => { l.unit = u; });
    if (!/Quiz/.test(u.assessments) || !/Review/.test(u.assessments) || !/Form A/.test(u.assessments) || !/Form B/.test(u.assessments))
      throw new Error(`${C.name} Unit ${u.n}: the unit's assessments are not the quiz, review and Forms A and B the page describes`);
  });
  C.lessons = C.units.flatMap(u => u.lessons);
  C.freeLesson = C.lessons.find(l => l.free);
  if (!C.freeLesson || C.freeLesson.skill !== C.free.skill) throw new Error(`${C.name}: the free lesson in the facts is not the free listing`);
  if (C.curriculum.items !== C.units.length) throw new Error(`${C.name} curriculum bundle holds ${C.curriculum.items} items, the site lists ${C.units.length} units`);
  return C;
});
const CUR = Object.fromEntries(CUR_GRADES.map(C => [String(C.grade), C]));
/* old 6-8 skill sheet number -> the unit that teaches that lesson now (redirects, glossary, standards pages) */
const CUR_UNIT_OF_SHEET = {};
CUR_GRADES.forEach(C => C.lessons.forEach(l => { CUR_UNIT_OF_SHEET[String(l.sheet)] = l.unit; }));
/* standards pages that exist for a set of lesson codes ('6.EE.B.5+B.6' pages count for both codes) */
const STD_PAGE_OF_CODE = {};
Object.values(STANDARDS_CONTENT).forEach(std => {
  const [first, ...rest] = String(std.ccss).split('+');
  const stem = first.split('.').slice(0, 2).join('.');
  [first, ...rest.map(r => `${stem}.${r}`)].forEach(c => { STD_PAGE_OF_CODE[c] = STD_PAGE_OF_CODE[c] || std; });
});
const curStdPages = codes => [...new Map(codes.map(c => STD_PAGE_OF_CODE[c]).filter(Boolean).map(s => [s.slug, s])).values()];
const CUR_EACH = 'guided notes, practice, an exit ticket, a homework page, worked answer keys and a click-by-click Teacher Deck';
const CUR_ADDS = 'a quiz, a unit review and Unit Test Forms A and B, each with a fully worked answer key, in color, InkSaver and editable Word';
const curA = C => (C.grade === 8 || C.grade === '8' ? 'An' : 'A');   // an 8th grade
const curMoney = s => Number(String(s).replace(/[$,]/g, ''));
const curRange = C => { const v = C.units.map(u => curMoney(u.listing.price)); const lo = Math.min(...v), hi = Math.max(...v); return lo === hi ? `$${lo.toFixed(2)}` : `$${lo.toFixed(2)} to $${hi.toFixed(2)}`; };
const curUnitsTotal = C => C.units.reduce((n, u) => n + curMoney(u.listing.price), 0);
const curFaq = C => [
  { q: `What is in each ${C.ord} grade unit?`, a: `The whole unit in one download: every lesson (${CUR_EACH}), plus ${CUR_ADDS}. A unit overview lists the lessons in teaching order with the days for each.` },
  { q: 'How is the year organized?', a: `${C.units.length} units and ${C.lessons.length} lessons, about ${C.total_days} days with the quizzes, reviews and tests, from ${C.units[0].name} to ${C.units[C.units.length - 1].name}. The free pacing guide lays the year out day by day.` },
  { q: 'What does it cost?', a: `Each unit is its own download on TPT, from ${curRange(C)}. The ${C.ord} Grade Math Curriculum bundle holds all ${C.units.length} units for ${C.curriculum.price}; bought one at a time they come to $${curUnitsTotal(C).toFixed(2)}.` },
  { q: 'Is there homework?', a: 'Yes. Every lesson has a homework page of eight new problems (two warm-up, four standard and two stretch), with its own fully worked key, so you can grade it quickly or post the key for students to check their own work.' },
  { q: 'Can I try one first?', a: `Yes. ${C.free.skill} is free on TPT, and it is the full lesson: the Teacher Deck, the packet, the homework and the answer keys. The pacing guide is free too.` },
  { q: 'Does the Teacher Deck work in Google Slides?', a: 'It is built for PowerPoint. It also opens in Google Slides (File, then Open, and upload the .pptx), though some click animations may play differently there. Every deck also comes as a completed PDF with every slide fully built.' },
];
const curUnitTile = u => wuTile({ url: u.pageUrl, img: u.listing.img, accent: u.grade.accent, name: `Unit ${u.n}: ${u.name}`,
  kicker: `${u.lessons.length} lessons · ${u.days} days · ${u.listing.price}`, desc: u.lessons.map(l => l.skill).join(', '), cta: 'See the unit' });
const curLessonList = u => `<ol class="cur-lessons">${u.lessons.map(l => `<li class="cur-lesson">
          <span class="cur-lesson__n">Lesson ${l.lesson}</span>
          <span class="cur-lesson__name">${esc(l.skill)}${l.free ? ` <a class="cur-lesson__free" href="${esc(u.grade.free.url)}" target="_blank" rel="noopener">Free on TPT ${ICON.ext}</a>` : ''}</span>
          <span class="cur-lesson__meta">${esc(l.ccss.join(', '))} · ${l.days} day${l.days === 1 ? '' : 's'}</span>
          ${l.ican ? `<span class="cur-lesson__ican">I can ${esc(l.ican)}</span>` : ''}
        </li>`).join('')}</ol>`;
const curStdChips = (codes, C) => {
  const list = curStdPages(codes);
  return list.length ? a1Chips(list.map(s => `<a class="cr-chip" href="/standards/${s.slug}.html">${esc(s.ccss)}: ${esc(s.title)}</a>`)) : '';
};

/* ---------------------------------------------------------------- /5th-grade.html, /grade-6.html, /grade-7.html, /grade-8.html */
function pageCurHub(C) {
  const free = C.free, path_ = C.hub.slice(1);
  const title = fitTitle([`${C.ord} Grade Math Curriculum: Notes, Homework & Unit Tests | Math Class 678`, `${C.ord} Grade Math Curriculum | Math Class 678`]);
  const codes = [...new Set(C.lessons.flatMap(l => l.ccss))];
  const wuCourse = WU.courses.find(x => x.slug === `grade-${C.grade}`) || {};
  const wuImg = (wuCourse.yr && wuCourse.yr.img) || ((wuCourse.quarters || [])[0] || {}).img || '';
  return head({
    title,
    desc: `${curA(C)} ${C.ord} grade math curriculum in ${C.units.length} units: ${C.lessons.length} lessons with guided notes, homework, Teacher Decks and unit tests, one download per unit.`,
    path: path_,
    ogImage: SITE_URL + C.curriculum.img,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: C.name, url: C.hub }]), faqSchema(curFaq(C)),
      itemListSchema(`${C.ord} grade math units`, C.units.map(u => ({ url: u.pageUrl, name: `Unit ${u.n}: ${u.name}` }))),
      { '@context': 'https://schema.org', '@type': 'Product', name: C.curriculum.title, image: SITE_URL + C.curriculum.img,
        description: `All ${C.units.length} ${C.ord} grade math units: ${C.lessons.length} lessons with homework, and every unit's quiz, review and tests.`,
        brand: { '@type': 'Brand', name: 'Math Class 678' }, offers: a1Offer(C.curriculum.url, C.curriculum.price) }),
  }) + nav(C.navKey) + `
<main id="main">
  ${breadcrumb([{ name: 'Home', url: '/' }, { name: C.name }])}
  ${crHero(`${C.ord} Grade Math`, `${curA(C)} ${C.ord} grade math curriculum, unit by unit`,
    `${C.lessons.length} lessons in ${C.units.length} units, from ${C.units[0].name} to ${C.units[C.units.length - 1].name}. Each unit is one download: every lesson with ${CUR_EACH}, plus the quiz, review and two unit tests.`,
    `${tptBtn(C.curriculum, `Curriculum bundle on TPT · ${C.curriculum.price}`)}<a class="btn btn--ghost cr-btn--light" href="${esc(free.url)}" target="_blank" rel="noopener">Try ${esc(free.skill)} free ${ICON.ext}</a>`)}

  <section class="section">
    <div class="wrap">
      ${secHead('The year', `${C.units.length} units`, 'Each unit page lists its lessons, the standards they teach and the assessments that come with them.')}
      <div class="cr-grid">${C.units.map(curUnitTile).join('')}</div>
    </div>
  </section>

  <section class="section cr-alt">
    <div class="wrap cr-split">
      <div>
        ${secHead('The whole year · ' + C.curriculum.price, C.curriculum.title.split(' | ')[0],
          `All ${C.units.length} unit downloads in one purchase: ${C.lessons.length} lessons with homework, and every unit's quiz, review and Unit Test Forms A and B. Bought one at a time, the units come to $${curUnitsTotal(C).toFixed(2)}.`)}
        ${tptBtn(C.curriculum, 'View the curriculum bundle')}
      </div>
      <figure class="cr-split__img reveal"><img src="${C.curriculum.img}" alt="${esc(C.curriculum.title)}" width="640" height="640" loading="lazy" decoding="async"></figure>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      ${secHead('In every unit', 'What each download holds')}
      <ul class="cr-list">
        <li><strong>The lessons</strong>, in teaching order: guided notes with a worked example, practice from warm-up to stretch, apply problems with an error analysis, and an exit ticket</li>
        <li><strong>A homework page for every lesson</strong>: eight new problems, with its own fully worked key</li>
        <li><strong>Answer keys</strong> for every page, each problem worked step by step, with the common mistakes and what to do about each</li>
        <li><strong>An interactive Teacher Deck</strong> for every lesson (PowerPoint, with speaker notes) and a completed deck PDF</li>
        <li><strong>The assessments</strong>: ${CUR_ADDS}</li>
        <li><strong>A unit overview</strong> with the days for each lesson from the pacing guide</li>
      </ul>
    </div>
  </section>

  <section class="section cr-alt">
    <div class="wrap">
      ${secHead('Free', 'Try it before you buy')}
      <div class="cr-grid">
        ${wuTile({ url: free.url, external: true, img: free.img, accent: 'gold', name: free.skill, kicker: `Free · a full lesson from Unit ${free.unit}`, desc: 'The packet, homework, answer keys and Teacher Deck, exactly like every lesson in the units.', cta: 'Get it free on TPT' })}
        ${wuTile({ url: C.pacing.url, external: true, img: C.pacing.img, accent: 'gold', name: `${C.ord} Grade Math Pacing Guide`, kicker: 'Free', desc: 'Every lesson, quiz, review and unit test on the calendar.', cta: 'Get it free on TPT' })}
        ${wuImg ? wuTile({ url: `/warm-ups/grade-${C.grade}.html`, img: wuImg, accent: C.accent, name: `${C.ord} Grade Math Warm-Ups`, kicker: 'Daily bell ringers', desc: 'Four problems a day, a slide to project and a page to print.', cta: 'See the warm-ups' }) : ''}
      </div>
    </div>
  </section>
  ${gradeAlsoBand(C)}
  ${codes.some(c => STD_PAGE_OF_CODE[c]) ? `<section class="section">
    <div class="wrap">
      ${secHead('Teaching notes', `${C.ord} grade standards, explained`, 'How to explain each standard, worked examples and the mistakes students make.')}
      ${curStdChips(codes, C)}
    </div>
  </section>` : ''}
  ${faqBlock(curFaq(C), `${C.ord} grade curriculum questions`)}
  ${noteBand()}
</main>
` + footer() + scripts();
}

/* ---------------------------------------------------------------- /<grade dir>/unit-<n>-<slug>.html */
function pageCurUnit(u, prev, next) {
  const C = u.grade, L = u.listing;
  const stds = [...new Set(u.lessons.flatMap(l => l.ccss))];
  const title = fitTitle([`${C.ord} Grade Math Unit ${u.n}: ${u.name}`, `${C.ord} Grade Unit ${u.n}: ${u.name}`, `${C.ord} Grade Math Unit ${u.n} | Math Class 678`]);
  const descs = [
    `${C.ord} grade math Unit ${u.n}, ${u.name}: ${u.lessons.length} lessons (${u.lessons.slice(0, 3).map(l => l.skill).join(', ')}${u.lessons.length > 3 ? ' and more' : ''}) with homework and unit tests.`,
    `${C.ord} grade math Unit ${u.n}, ${u.name}: ${u.lessons.length} lessons with notes, homework, Teacher Decks, a quiz, a review and two unit tests.`,
    `${C.ord} grade math Unit ${u.n}: ${u.lessons.length} lessons with guided notes, homework, Teacher Decks, a quiz, a review and two unit tests.`];
  const desc = descs.find(d => d.length <= 170) || descs[descs.length - 1];
  return head({
    title, desc, path: u.pageUrl.slice(1), ogImage: SITE_URL + L.img,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: C.name, url: C.hub }, { name: `Unit ${u.n}: ${u.name}`, url: u.pageUrl }]),
      { '@context': 'https://schema.org', '@type': 'Product', name: L.title, image: SITE_URL + L.img, description: desc,
        brand: { '@type': 'Brand', name: 'Math Class 678' }, offers: a1Offer(L.url, L.price) }),
  }) + nav(C.navKey) + `
<main id="main">
  ${breadcrumb([{ name: 'Home', url: '/' }, { name: C.name, url: C.hub }, { name: `Unit ${u.n}` }])}
  ${crHero(`${C.ord} Grade · Unit ${u.n}`, u.name, `${u.lessons.length} lessons, about ${u.days} days with the quiz, review and test, in one download: ${u.lessons.map(l => l.skill).join(', ')}.`,
    `${tptBtn(L, `Unit ${u.n} on TPT · ${L.price}`)}`)}

  <section class="section">
    <div class="wrap cr-split">
      <div>
        ${secHead('The lessons', `${u.lessons.length} lessons, in teaching order`, `Built to ${stds.join(', ')}. Each lesson has ${CUR_EACH}.`)}
        ${curLessonList(u)}
      </div>
      <figure class="cr-split__img reveal"><img src="${L.img}" alt="${esc(L.title)}" width="640" height="640" loading="lazy" decoding="async"></figure>
    </div>
  </section>

  <section class="section cr-alt">
    <div class="wrap">
      ${secHead('One download · ' + L.price, `Everything for Unit ${u.n}`)}
      <ul class="cr-list">
        <li><strong>Student packets</strong>, color and InkSaver, with all ${u.lessons.length} lessons in teaching order: notes, practice, apply, an exit ticket and a homework page for each</li>
        <li><strong>Answer keys</strong>: every problem worked step by step, the common mistakes, and a key for every homework page</li>
        <li><strong>Teacher Decks</strong>: an interactive PowerPoint deck with speaker notes for each lesson, plus a completed deck PDF</li>
        <li><strong>Assessments</strong>: ${CUR_ADDS}</li>
        <li><strong>A unit overview</strong>: the lessons in teaching order and the days for each</li>
      </ul>
      <p style="margin-top:1.25rem">${tptBtn(L, 'View Unit ' + u.n + ' on TPT')}</p>
      <p style="margin-top:1rem"><a class="cr-link" href="${esc(C.curriculum.url)}" target="_blank" rel="noopener">Or the whole year: the ${esc(C.ord)} Grade Math Curriculum bundle, all ${C.units.length} units for ${C.curriculum.price} ${ICON.ext}</a></p>
    </div>
  </section>
  ${curStdPages(stds).length ? `<section class="section">
    <div class="wrap">
      ${secHead('Teaching notes', 'The standards in this unit', 'How to explain each one, worked examples and the mistakes students make.')}
      ${curStdChips(stds, C)}
    </div>
  </section>` : ''}

  <section class="section">
    <div class="wrap">
      ${secHead('Other units', `The rest of ${C.ord} grade`)}
      ${a1Chips(C.units.filter(x => x !== u).map(x => `<a class="cr-chip" href="${x.pageUrl}">Unit ${x.n}: ${esc(x.name)}</a>`).concat([`<a class="cr-chip" href="${C.hub}">All of ${C.ord} grade</a>`]))}
    </div>
  </section>

  <nav class="section sheetnav" aria-label="Browse adjacent units" style="padding-top:0">
    <div class="wrap sheetnav__row">
      ${prev ? `<a class="sheetnav__link sheetnav__prev" href="${prev.pageUrl}"><span class="sheetnav__dir">Previous unit</span><span class="sheetnav__name">${esc(prev.name)}</span></a>` : '<span class="sheetnav__link is-empty"></span>'}
      ${next ? `<a class="sheetnav__link sheetnav__next" href="${next.pageUrl}"><span class="sheetnav__dir">Next unit</span><span class="sheetnav__name">${esc(next.name)}</span></a>` : '<span class="sheetnav__link is-empty"></span>'}
    </div>
  </nav>
  ${noteBand()}
</main>
` + footer() + scripts();
}

/* ---------------------------------------------------------------- /algebra-1/<sheet>.html */
function pageAlgebra1Sheet(s, prev, next) {
  const u = s.unit, v = s.v5;
  const crumbs = [{ name: 'Home', url: '/' }, { name: 'Algebra 1', url: '/algebra-1.html' }, { name: `Unit ${u.n}`, url: u.pageUrl }, { name: s.skill }];
  const code1 = s.codes.length === 1 ? s.codes[0] : '';
  const titles = [code1 && `${s.skill} | Algebra 1 Worksheet & Guided Notes (${code1})`, code1 && `${s.skill} | Algebra 1 Worksheet (${code1})`,
    `${s.skill} | Algebra 1 Worksheet & Guided Notes`, `${s.skill} | Algebra 1 Worksheet`, `${s.skill} | Algebra 1`].filter(Boolean);
  const title = titles.find(t => t.length <= 70) || titles[titles.length - 1];
  const probs = v.n_practice + v.n_apply;
  const descs = [`${s.skill} for Algebra 1: a ${v.slides}-slide interactive Teacher Deck and a ${v.pages}-page packet with guided notes, ${probs} problems, an exit ticket and a worked key.`,
    `${s.skill} for Algebra 1: a ${v.slides}-slide Teacher Deck and a ${v.pages}-page packet with notes, ${probs} problems, an exit ticket and a key.`,
    `${s.skill}: an Algebra 1 lesson with a ${v.slides}-slide Teacher Deck and a ${v.pages}-page packet with a worked key.`];
  let desc = descs.find(d => d.length <= 170) || descs[descs.length - 1];
  if (desc.length > 170) desc = desc.slice(0, 166).replace(/\s+\S*$/, '') + '…';
  const cta = tptBtn(s, s.free ? 'Get it free on TPT' : 'View on TPT');
  const w = v.watch;
  const vdesc = `The ${s.skill} Teacher Deck and student packet for Algebra 1 (${s.ccss}).`;
  return head({
    title, desc, path: s.pageUrl.slice(1), ogType: 'article',
    ogImage: SITE_URL + s.img,
    jsonld: jsonld(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Algebra 1', url: '/algebra-1.html' }, { name: `Unit ${u.n}: ${u.name}`, url: u.pageUrl }, { name: s.skill, url: s.pageUrl }]),
      { '@context': 'https://schema.org', '@type': 'LearningResource', name: `${s.skill} — Algebra 1 lesson`, url: SITE_URL + s.pageUrl,
        description: v.learn, educationalLevel: 'Algebra 1', learningResourceType: ['Worksheet', 'Presentation'], inLanguage: 'en', teaches: `I can ${s.ican}`,
        isAccessibleForFree: !!s.free,
        educationalAlignment: s.codes.map(c => ({ '@type': 'AlignmentObject', alignmentType: 'teaches', educationalFramework: 'Common Core State Standards', targetName: c })),
        image: SITE_URL + s.img, provider: { '@type': 'Organization', name: 'Math Class 678', url: SITE_URL },
        offers: a1Offer(s.url, v.price) },
      ...[a1VideoSchema(v, s.skill, vdesc)].filter(Boolean)),
  }) + nav('algebra-1') + `
<main id="main" class="sheet">
  ${breadcrumb(crumbs)}
  <section class="section sheet-hero">
    <div class="wrap sheet-hero__grid">
      <div class="sheet-hero__media a1-media">
        <img src="${s.img}" alt="${esc(s.skill)}, Algebra 1 lesson packet and Teacher Deck (${esc(s.ccss)})" width="640" height="640" loading="eager" fetchpriority="high" decoding="async">
        ${s.free ? '<span class="pcard__badge sheet__badge">Free</span>' : ''}
      </div>
      <div class="sheet-hero__copy">
        <div class="sheet-hero__tags">
          ${s.codes.map(c => `<span class="sheet-chip sheet-chip--ccss">${esc(c)}</span>`).join('\n          ')}
          <span class="sheet-chip">Algebra 1</span>
          <span class="sheet-chip">Unit ${u.n}: ${esc(u.name)}</span>
          ${s.free ? '<span class="sheet-chip">Free</span>' : ''}
        </div>
        <h1>${esc(s.skill)}</h1>
        <p class="sheet-hero__ican">I can ${esc(s.ican)}</p>
        <div class="sheet-hero__cta">${cta}<a class="btn btn--ghost" href="${u.pageUrl}">Back to Unit ${u.n} ${ICON.arrow}</a></div>
      </div>
    </div>
  </section>

  <section class="section sheet-detail" style="padding-top:0">
    <div class="wrap sheet-detail__grid">
      <div class="sheet-detail__main">
        <div class="sheet-block"><h2>What students learn</h2><p>${esc(v.learn)}</p></div>
        ${v.video ? `<div class="sheet-block">
          <h2>See inside</h2>
          ${a1Video(v, `${s.skill} Teacher Deck and packet`)}
        </div>` : ''}
        <div class="sheet-block a1-rule"><h2>The key rule</h2><p class="a1-rule__rule">${esc(v.key_rule)}</p>${v.key_formula ? `<p class="a1-rule__formula">${esc(v.key_formula)}</p>` : ''}${v.key_rule_hint ? `<p>${esc(v.key_rule_hint)}</p>` : ''}</div>
        <div class="sheet-block"><h2>Watch out</h2><p>${esc(w.text)}</p><div class="a1-watch"><p class="a1-watch__wrong"><b>The mistake:</b> <span class="a1-watch__work">${esc(w.wrong)}</span>${esc(w.wrong_why)}</p><p class="a1-watch__right"><b>The fix:</b> <span class="a1-watch__work">${esc(w.right)}</span>${esc(w.right_why)}</p></div></div>
        <div class="sheet-block"><h2>The mistakes it targets</h2><ul class="cr-list">${v.mistakes.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>
        <div class="sheet-block">
          <h2>The interactive Teacher Deck (${v.slides} slides, PowerPoint)</h2>
          ${a1DeckList(v)}
        </div>
        <div class="sheet-block">
          <h2>The student packet (${v.pages} pages)</h2>
          ${a1PacketList(v)}
        </div>
      </div>
      <aside class="sheet-detail__side">
        <div class="sheet-facts">
          <h2 class="sheet-facts__title">Standard${s.codes.length > 1 ? 's' : ''}</h2>
          ${s.codes.map(c => { const t = (v.standards.find(x => x.code === c) || {}).text; return `<div class="sheet-facts__ccss">${esc(c)}</div>${t ? `<p class="sheet-facts__text">${esc(t)}</p>` : ''}`; }).join('\n          ')}
          <dl class="sheet-facts__dl">
            <div><dt>Course</dt><dd>Algebra 1</dd></div>
            <div><dt>Unit</dt><dd><a href="${u.pageUrl}">Unit ${u.n}: ${esc(u.name)}</a></dd></div>
            <div><dt>Lesson</dt><dd>${esc(s.code)}</dd></div>
            <div><dt>Format</dt><dd>${v.pages}-page packet + ${v.slides}-slide Teacher Deck</dd></div>
            <div><dt>Price</dt><dd>${s.free ? 'Free on TPT' : `${esc(v.price)} on TPT`}</dd></div>
          </dl>
          ${sheetVocabLine(s.pageUrl, 'h3')}
          ${cta}
          <p style="margin-top:1rem"><a class="cr-link" href="${esc(u.bundle.url)}" target="_blank" rel="noopener">In the Unit ${u.n} bundle: ${u.sheets.length} lessons for ${u.bundle.price} ${ICON.ext}</a></p>
          <p><a class="cr-link" href="${esc(A1_CURR.url)}" target="_blank" rel="noopener">In the curriculum bundle: all ${A1_SHEETS.length} for ${A1_CURR.price} ${ICON.ext}</a></p>
        </div>
      </aside>
    </div>
  </section>

  <nav class="section sheetnav" aria-label="Browse adjacent lessons" style="padding-top:0">
    <div class="wrap sheetnav__row">
      ${prev ? `<a class="sheetnav__link sheetnav__prev" href="${prev.pageUrl}"><span class="sheetnav__dir">Previous</span><span class="sheetnav__name">${esc(prev.skill)}</span></a>` : '<span class="sheetnav__link is-empty"></span>'}
      ${next ? `<a class="sheetnav__link sheetnav__next" href="${next.pageUrl}"><span class="sheetnav__dir">Next</span><span class="sheetnav__name">${esc(next.skill)}</span></a>` : '<span class="sheetnav__link is-empty"></span>'}
    </div>
  </nav>
  ${noteBand()}
</main>
` + footer() + scripts();
}


/* Sitemaps (2026-10-17). Search Console showed 397 product pages Google had found but never fetched,
   while every <lastmod> was the build date, so the dates told Google nothing. Now:
   - sitemap.xml is an index of two sitemaps: sitemap-pages.xml (hubs, sheets, Algebra 1, bundles,
     standards, free) and sitemap-glossary.xml (the word-wall glossary), so Search Console reports each
     group on its own;
   - each page's <lastmod> is the date its content last changed. data/sitemap-dates.json holds
     url -> {hash, date}; a page whose fingerprint (same rule as tools/indexnow.js) differs from the
     stored one gets today's date. Commit data/sitemap-dates.json after a build that changes pages, so
     the Netlify build sees the same dates. */
function sitemapUrls() {
  const pages = ['', 'catalog.html', 'warm-ups.html', 'readiness.html', 'end-of-year-review.html', 'sub-plans.html', 'algebra-1.html', '5th-grade.html', 'word-wall.html', 'grade-6.html', 'grade-7.html', 'grade-8.html', 'free.html', 'get-started.html', 'about.html', 'contact.html'];
  const main = pages.map(p => `/${p}`)
    .concat(WU.courses.map(c => `/warm-ups/${c.slug}.html`))
    .concat(ICAN_SETS.map(st => `/i-can/${st.slug}.html`))
    .concat(A1_UNITS.concat(A1_SHEETS).map(x => x.pageUrl))
    .concat(CUR_GRADES.flatMap(C => C.units.map(u => u.pageUrl)))
    .concat(Object.values(STANDARDS_CONTENT).map(s => `/standards/${s.slug}.html`))
    .concat(FREEBIES.map(f => f.pageUrl));
  return { pages: main, glossary: glossary.map(t => t.pageUrl) };
}
function pageFingerprint(html) {
  const stable = html
    .replace(/<div class="ruler-today"[^>]*>[\s\S]*?<\/div>/g, '')
    .replace(/<script id="site-data"[\s\S]*?<\/script>/g, '')
    .replace(/<lastmod>[^<]*<\/lastmod>/g, '');
  return require('crypto').createHash('sha1').update(stable).digest('hex');
}
function writeSitemaps() {
  const DATES = path.join(ROOT, 'data', 'sitemap-dates.json');
  const today = new Date().toISOString().slice(0, 10);
  const known = fs.existsSync(DATES) ? JSON.parse(fs.readFileSync(DATES, 'utf8')) : {};
  const next = {};
  const groups = sitemapUrls();
  const lastmods = {}, rows = {};
  for (const [name, urls] of Object.entries(groups)) {
    lastmods[name] = [];
    rows[name] = [];
    for (const u of urls) {
      const file = path.join(DIST, u === '/' ? 'index.html' : u.slice(1));
      if (!fs.existsSync(file)) { console.error(`SITEMAP: ${u} is listed but was not built`); process.exit(1); }
      const hash = pageFingerprint(fs.readFileSync(file, 'utf8'));
      const date = known[u] && known[u].hash === hash ? known[u].date : today;
      next[u] = { hash, date };
      lastmods[name].push(date);
      rows[name].push(`  <url><loc>${SITE_URL}${u}</loc><lastmod>${date}</lastmod></url>`);
    }
  }
  const urlset = rows => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows.join('\n')}
</urlset>
`;
  write('sitemap-pages.xml', urlset(rows.pages));
  write('sitemap-glossary.xml', urlset(rows.glossary));
  const newest = name => lastmods[name].slice().sort().pop();
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE_URL}/sitemap-pages.xml</loc><lastmod>${newest('pages')}</lastmod></sitemap>
  <sitemap><loc>${SITE_URL}/sitemap-glossary.xml</loc><lastmod>${newest('glossary')}</lastmod></sitemap>
</sitemapindex>
`);
  const sorted = Object.fromEntries(Object.keys(next).sort().map(k => [k, next[k]]));
  const before = JSON.stringify(known), after = JSON.stringify(sorted);
  if (before !== after) fs.writeFileSync(DATES, JSON.stringify(sorted, null, 1) + '\n');
  const changed = Object.keys(next).filter(u => !known[u] || known[u].hash !== next[u].hash).length;
  console.log(`  Sitemaps: ${groups.pages.length} pages + ${groups.glossary.length} glossary, ${changed} dated ${today}`);
}
const robots = `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`;
// Community group vanity link + clean 404. /join MUST come before the /* catch-all
// (first match wins within the file), so it is not swallowed by the 404 rule.
// mathclass678.com/join -> the TPT store (Follow button). The Skool group was closed on 2026-10-01
// (TPT exclusivity); the store banner, product PDF back pages, email footer and socials bio still point
// at /join, so the vanity link stays and now lands on the store instead.
const SKOOL_JOIN_URL = 'https://www.teacherspayteachers.com/store/math-class-678';
const netlifyToml = `[[redirects]]
  from = "/tiktok"
  to = "/tiktok.html"
  status = 200
  force = true

[[redirects]]
  from = "/tiktok/"
  to = "/tiktok.html"
  status = 200
  force = true

[[redirects]]
  from = "/join"
  to = "${SKOOL_JOIN_URL}"
  status = 301
  force = true

[[redirects]]
  from = "/join/*"
  to = "${SKOOL_JOIN_URL}"
  status = 301
  force = true

[[redirects]]
  from = "/*"
  status = 404
  to = "/404.html"
`;
// Belt-and-suspenders: a _redirects file in the publish dir is the canonical
// Netlify redirect source and is always read. No catch-all here (404s are served
// automatically), so /join has nothing to compete with.
// The Indiana ILEARN branch moved to statetestmath.com (2026-09-14). Every old page goes to the
// matching new page: checkpoint listings to that checkpoint's page, grade-wide bundles to the
// grade page, band bundles and the hub to /indiana/. Each rule is written with and without .html.
const STM = 'https://statetestmath.com';
function ilearnTarget(r) {
  if (r.category === 'band-bundle') return `${STM}/indiana/`;
  const g = String(r.grade).replace(/\D/g, '');
  const m = String(r.slot || '').match(/^cp([123])/);
  if (m) return `${STM}/indiana/grade-${g}/checkpoint-${m[1]}/`;
  if (r.slot === 'sum') return `${STM}/indiana/grade-${g}/summative/`;
  return `${STM}/indiana/grade-${g}/`;
}
const ilearnRules = [['/ilearn.html', `${STM}/indiana/`], ['/ilearn', `${STM}/indiana/`]]
  .concat(IL_GRADES.flatMap(g => [[`/ilearn/grade-${g}.html`, `${STM}/indiana/grade-${g}/`], [`/ilearn/grade-${g}`, `${STM}/indiana/grade-${g}/`]]))
  .concat(ILEARN.listings.flatMap(r => [[`/ilearn/${r.slug}.html`, ilearnTarget(r)], [`/ilearn/${r.slug}`, ilearnTarget(r)]]))
  .concat([['/ilearn/*', `${STM}/indiana/`]]);
const ILEARN_REDIRECTS = ilearnRules.map(([from, to]) => `${from}   ${to}   301!`).join('\n') + '\n';
// RETIRED BUNDLES (2026-09-19). A bundle deleted on TPT loses its page here; its old URL 301s to the
// live bundle that now carries its sheets, so a Google result or an old pin still lands somewhere useful.
const RETIRED_BUNDLE_REDIRECTS = [
  // 6th Grade Expressions (16737025) was folded into 6th Grade Expressions & Equations (16734544).
  // 2026-10-01: the free 6th grade sheet became Order of Operations (TPT exclusivity); CLT 6th is paid on TPT.
  ['/free/combining-like-terms-grade-6.html', '/free/order-of-operations.html'],
  ['/free/combining-like-terms-grade-6', '/free/order-of-operations.html'],
  ['/free/combining-like-terms-grade-7.html', '/free/combining-like-terms.html'],
  ['/free/combining-like-terms-grade-7', '/free/combining-like-terms.html'],
].map(([from, to]) => `${from}   ${to}   301!`).join('\n') + '\n';
// RETIRED LINES (2026-10-12). (The paid sub plans came back on TPT Dec 4 2026, so /sub-plans is a page again.) Greg deactivated whole product lines on TPT: interactive notebooks, money
// labs / consumer math, activity packs / mazes / escape rooms, anchor charts and posters, the paid sub plans,
// every word wall (free samplers too), mystery pictures and Mistake of the Week. Their pages are gone; each
// old URL 301s to the closest live page so Google results and old pins still land somewhere useful.
const RETIRED_LINE_REDIRECTS = [
  ['/mistake-of-the-week', '/warm-ups.html'],      // MOTW was a warm-up routine
  ['/activity-packs', '/catalog.html'],            // same topics, taught by the 4-in-1 Skill Sheets
  ['/mystery-pictures', '/catalog.html'],
  ['/money-labs', '/'],                          // the personal finance I Can posters went with the I Can line (Oct 20)
  ['/i-can', '/'],                               // I Can posters and trackers: deactivated Oct 20 2026
  ['/free/6th-grade-math-year-at-a-glance-free', '/free.html'],
  ['/free/7th-grade-math-year-at-a-glance-free', '/free.html'],
  ['/free/free-combining-like-terms-poster', '/free.html'],
  ['/free/free-pythagorean-theorem-poster', '/free.html'],
  ['/free/middle-school-math-word-wall', '/free.html'],
  ['/free/6th-grade-math-about-me', '/free.html'],
  ['/free/7th-grade-math-about-me', '/free.html'],
].flatMap(([from, to]) => [[from, to], [from + '.html', to]])
  .concat([['/money-labs/*', '/'], ['/i-can/*', '/']])
  .map(([from, to]) => `${from}   ${to}   301!`).join('\n') + '\n';
// SHEETS AND BUNDLES (2026-10-30). Grades 6-8 now sell as unit downloads + the year curriculum; the single
// skill sheet listings and the skill sheet bundles were deactivated. Each old sheet page 301s to the unit page that
// teaches that lesson now; each old bundle page to its grade (the 6-8 ULTIMATE bundle and /bundles.html to /catalog.html).
const SHEET_BUNDLE_REDIRECTS = products.map(p => {
  const u = CUR_UNIT_OF_SHEET[String(p.num)];
  if (!u) throw new Error(`sheet #${p.num} ${p.name} is in no unit: no page to send /sheets/${p.pageSlug}.html to`);
  return [`/sheets/${p.pageSlug}`, u.pageUrl];
}).concat(bundles.map(b => [b.pageUrl.replace(/\.html$/, ''), CUR[String(b.grade)] ? CUR[String(b.grade)].hub : '/catalog.html']))
  .concat([['/bundles', '/catalog.html']])
  .flatMap(([from, to]) => [[from, to], [from + '.html', to]])
  .concat([['/sheets/*', '/catalog.html'], ['/bundles/*', '/catalog.html']])
  .map(([from, to]) => `${from}   ${to}   301!`).join('\n') + '\n';
const netlifyRedirects = `/tiktok    /tiktok.html   200!\n/tiktok/   /tiktok.html   200!\n/join      ${SKOOL_JOIN_URL}   301!\n/join/*    ${SKOOL_JOIN_URL}   301!\n` + ILEARN_REDIRECTS + RETIRED_LINE_REDIRECTS + SHEET_BUNDLE_REDIRECTS;

/* ============================================================================
   write everything
   ============================================================================ */
function rmrf(p) { if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true }); }
function write(rel, content) {
  const full = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, /\.html$/.test(rel) ? canonTpt(content) : content);
}
function copy(srcRel, destRel) {
  fs.mkdirSync(path.dirname(path.join(DIST, destRel)), { recursive: true });
  fs.copyFileSync(path.join(ROOT, srcRel), path.join(DIST, destRel));
}

rmrf(DIST);
fs.mkdirSync(DIST, { recursive: true });

write('index.html', pageHome());
write('catalog.html', pageCatalog());
write('free.html', pageFree());
write('about.html', pageAbout());
write('contact.html', pageContact());
write('404.html', page404());
write('get-started.html', pageGetStarted());
write('warm-ups.html', pageWarmupsHub());
WU.courses.forEach(c => write(`warm-ups/${c.slug}.html`, pageWarmupsCourse(c)));
write('readiness.html', pageReadiness());
write('end-of-year-review.html', pageEoyReview());
write('sub-plans.html', pageSubPlans());
write('tiktok.html', pageTiktok());
write('algebra-1.html', pageAlgebra1Hub());
A1_UNITS.forEach((u, i) => write(u.pageUrl.slice(1), pageAlgebra1Unit(u, A1_UNITS[i - 1], A1_UNITS[i + 1])));
A1_SHEETS.forEach((sh, i) => write(sh.pageUrl.slice(1), pageAlgebra1Sheet(sh, A1_SHEETS[i - 1], A1_SHEETS[i + 1])));
// I Can posters: every listing deactivated Oct 20 2026; /i-can* 301s (RETIRED_LINE_REDIRECTS)
/* grades 5-8: one hub + one page per unit (Oct 29 2026; the 6-8 hubs keep their /grade-N.html addresses) */
CUR_GRADES.forEach(C => {
  write(C.hub.slice(1), pageCurHub(C));
  C.units.forEach((u, i) => write(u.pageUrl.slice(1), pageCurUnit(u, C.units[i - 1], C.units[i + 1])));
});

/* The 6-8 skill sheet pages and bundle pages are gone (Oct 29 2026): their listings were deactivated when the
   grades moved to unit downloads. Each old address 301s (SHEET_BUNDLE_REDIRECTS). */
const sheetCount = 0, bundleCount = 0;

/* individual standard content pages */
let standardCount = 0;
Object.values(STANDARDS_CONTENT).forEach(std => {
  write(`standards/${std.slug}.html`, pageStandard(std));
  standardCount++;
});

/* Glossary branch (URLs keep /word-wall/) — hub + 603 term pages (6th-8th CCSS-keyed, Algebra unit-keyed) */
write('word-wall.html', pageWordWall());
let glossaryCount = 0;
glossary.forEach(t => { write(`word-wall/${t.slug}.html`, pageGlossaryTerm(t)); glossaryCount++; });

/* individual freebie pages, each linking to its free TPT listing (existing free.html kept as-is) */
let freebieCount = 0;
FREEBIES.forEach(f => { write(`free/${f.slug}.html`, pageFreebie(f)); freebieCount++; });

/* Indiana ILEARN flagship branch — hub + 6 grade pages + 75 individual listing pages */
// The ILEARN branch moved to statetestmath.com on 2026-09-14; its pages are no longer written
// here and every old URL 301s to its new home (ILEARN_REDIRECTS below).
const ilearnCount = 0;

copy('styles.css', 'assets/css/styles.css');
copy('assets/js/catalog.js', 'assets/js/catalog.js');

// Copy site-wide image assets (photos + graphics, not thumbs)
const SRC_SITE_IMGS = path.join(ROOT, 'assets', 'images');
let siteImgCount = 0;
if (fs.existsSync(SRC_SITE_IMGS)) {
  fs.readdirSync(SRC_SITE_IMGS)
    .filter(f => /\.(jpg|jpeg|png|svg|webp)$/i.test(f))
    .forEach(f => {
      copy(path.join('assets/images', f), path.join('assets/images', f));
      siteImgCount++;
    });
}

// Warm-ups, readiness, Algebra 1, lesson covers and the grade 5-8 unit covers (written by the state-testing exporters).
// motw, money, mystery and activities are retired lines (2026-10-12) and are no longer copied (subplans is back Dec 5 2026,
// with eoy, the end of year review covers); ican since
// Oct 20 2026; grade5 since Oct 29 2026 (replaced by curricula).
['warmups', 'readiness', 'algebra1', 'thumbs_v5', 'curricula', 'subplans', 'eoy'].forEach(dir => {
  const src = path.join(ROOT, 'assets', 'images', dir);
  if (!fs.existsSync(src)) return;
  fs.readdirSync(src).filter(f => /\.(jpe?g|png)$/i.test(f)).forEach(f => copy(path.join('assets/images', dir, f), path.join('assets/images', dir, f)));
});

// Preview videos and their poster frames (written by the state-testing exporter mc678_videos.py)
const SRC_VIDEOS = path.join(ROOT, 'assets', 'videos');
if (fs.existsSync(SRC_VIDEOS)) {
  fs.readdirSync(SRC_VIDEOS).filter(f => /\.(mp4|jpe?g)$/i.test(f)).forEach(f => copy(path.join('assets/videos', f), path.join('assets/videos', f)));
}

// The /tiktok page's 9:16 videos + posters, and the free-item covers (tools/site_export/mc678_social.py)
const SRC_SOCIAL = path.join(ROOT, 'assets', 'social');
if (fs.existsSync(SRC_SOCIAL)) {
  fs.readdirSync(SRC_SOCIAL).filter(f => /\.(mp4|jpe?g)$/i.test(f)).forEach(f => copy(path.join('assets/social', f), path.join('assets/social', f)));
  const free = path.join(SRC_SOCIAL, 'free');
  if (fs.existsSync(free)) fs.readdirSync(free).filter(f => /\.jpe?g$/i.test(f)).forEach(f => copy(path.join('assets/social/free', f), path.join('assets/social/free', f)));
}

// Copy any product/bundle thumbnails present in the source thumbs dir (jpg or png)
const SRC_THUMBS = path.join(ROOT, 'assets', 'images', 'thumbs');
let thumbCount = 0;
if (fs.existsSync(SRC_THUMBS)) {
  fs.readdirSync(SRC_THUMBS).filter(f => /\.(jpe?g|png)$/i.test(f)).forEach(f => {
    copy(path.join('assets/images/thumbs', f), path.join('assets/images/thumbs', f));
    thumbCount++;
  });
}

// Copy bundle thumbnails (rename spaces -> underscores so web URLs need no encoding)
const SRC_BUNDLE_IMGS = path.join(ROOT, 'assets', 'images', 'bundles');
let bundleThumbCount = 0;
if (fs.existsSync(SRC_BUNDLE_IMGS)) {
  fs.readdirSync(SRC_BUNDLE_IMGS).filter(f => /\.(jpe?g|png)$/i.test(f)).forEach(f => {
    const webName = f.replace(/\s+/g, '_');
    copy(path.join('assets/images/bundles', f), path.join('assets/images/bundles', webName));
    bundleThumbCount++;
  });
}

// Copy freebie resource thumbnails (free_*.jpg naming convention)
const SRC_FREEBIE_IMGS = path.join(ROOT, 'assets', 'images', 'freebies');
let freebieThumbCount = 0;
if (fs.existsSync(SRC_FREEBIE_IMGS)) {
  fs.readdirSync(SRC_FREEBIE_IMGS).filter(f => /\.(jpe?g|png)$/i.test(f)).forEach(f => {
    copy(path.join('assets/images/freebies', f), path.join('assets/images/freebies', f));
    freebieThumbCount++;
  });
}

// Copy Pinterest pin images (assets/pins/<batch>/*.jpg) — the Media URLs in pinterest/<batch>.csv point here
const SRC_PINS = path.join(ROOT, 'assets', 'pins');
let pinImageCount = 0;
if (fs.existsSync(SRC_PINS)) {
  fs.readdirSync(SRC_PINS).filter(b => fs.statSync(path.join(SRC_PINS, b)).isDirectory()).forEach(b => {
    fs.readdirSync(path.join(SRC_PINS, b)).filter(f => /\.jpe?g$/i.test(f)).forEach(f => {
      copy(path.join('assets/pins', b, f), path.join('assets/pins', b, f));
      pinImageCount++;
    });
  });
}

// Copy ILEARN cover thumbnails (il_g{N}_{tag}.jpg)
const SRC_ILEARN_IMGS = path.join(ROOT, 'assets', 'images', 'ilearn');
let ilearnThumbCount = 0;
if (fs.existsSync(SRC_ILEARN_IMGS)) {
  fs.readdirSync(SRC_ILEARN_IMGS).filter(f => /\.(jpe?g|png)$/i.test(f)).forEach(f => {
    copy(path.join('assets/images/ilearn', f), path.join('assets/images/ilearn', f));
    ilearnThumbCount++;
  });
}

write('assets/images/favicon.svg', favicon);
write('assets/images/thumbs/.gitkeep', '# Drop product thumbnails here.\n# Web naming: thumb1_[grade]th_[slug].jpg  e.g. thumb1_6th_understanding-ratios.jpg\n# (.png also accepted; photo-content thumbs are optimized to JPEG on intake.)\n# Cards auto-pick them up on next build; CSS art shows until then.\n');
write('robots.txt', robots);
// IndexNow key file (tools/indexnow.js): Bing and the other IndexNow engines fetch it to confirm
// the site itself sent the changed URLs.
if (fs.existsSync(path.join(ROOT, 'data', 'indexnow.key'))) {
  const indexnowKey = fs.readFileSync(path.join(ROOT, 'data', 'indexnow.key'), 'utf8').trim();
  write(`${indexnowKey}.txt`, indexnowKey + '\n');
}
writeSitemaps();
write('netlify.toml', netlifyToml);
// Short URLs (Oct 24 2026): Netlify also serves every page at its address without ".html", and Search
// Console showed Google indexing 56 of those as separate pages despite the canonical tag. Each short
// address now 301s to its .html page. Exact paths only: a wildcard would also catch the .html address.
const CLEAN_URL_REDIRECTS = (() => {
  const root = path.join(ROOT, 'dist');
  const taken = new Set(netlifyRedirects.split('\n').map(l => l.trim().split(/\s+/)[0]).filter(Boolean));
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  return walk(root).map(f => '/' + path.relative(root, f).split(path.sep).join('/'))
    .filter(r => !/(^|\/)(index|404)\.html$/.test(r))
    .map(r => r.slice(0, -5)).filter(r => !taken.has(r)).sort()
    .map(r => `${r}   ${r}.html   301!`).join('\n') + '\n';
})();
write('_redirects', netlifyRedirects + CLEAN_URL_REDIRECTS);

/* expected thumbnail filenames manifest — marks which slots still need art */
const manifest = products.map(p => {
  const base = `thumb1_${p.grade}th_${p.slug}`;
  const status = p.hasThumb ? `[have .${p.thumbExt}]` : '[MISSING — CSS art fallback]';
  return `${base}.jpg  ·  #${p.num} ${p.name}  ${status}`;
}).join('\n');
const missingCount = products.filter(p => !p.hasThumb).length;
write('assets/images/thumbs/EXPECTED_FILENAMES.txt', `MC678 product thumbnail filenames (hero / thumb1 slot)\nWeb format: JPEG (photo-content thumbs). Place files in /assets/images/thumbs/.\nHave: ${products.length - missingCount} / ${products.length}   Missing: ${missingCount}\n\n${manifest}\n`);

console.log('Built dist/');
console.log('  Pages: index, catalog, bundles, free, about, contact, 404');
console.log('  Sheet landing pages:', sheetCount);
console.log('  Bundle landing pages:', bundleCount);
console.log('  Standard content pages:', standardCount);
console.log('  Word Wall hub + glossary term pages:', 1 + glossaryCount);
console.log('  Freebie pages (link to free TPT listings):', freebieCount);
console.log('  ILEARN hub + grade + listing pages:', 1 + IL_GRADES.length + ilearnCount);
console.log('  ILEARN cover thumbnails bundled:', ilearnThumbCount);
console.log('  Products:', products.length, '| live:', live.length, '| free:', counts.free);
console.log('  Grades: 6th', counts[6], '· 7th', counts[7], '· 8th', counts[8]);
console.log('  Product thumbnails bundled:', thumbCount);
console.log('  Bundle thumbnails bundled:', bundleThumbCount);
console.log('  Freebie thumbnails bundled:', freebieThumbCount);
console.log('  Site asset images bundled:', siteImgCount);

/* ============================================================================
   CLAIM GATE (v1.14.1 · 2026-09-19). The site said every 6-8 sheet had "sixteen sequenced problems",
   "twelve pages" and "a ten-slide editable teacher deck", and that each sheet was "written by" or
   "built by" a teacher. The listings say six practice problems, a 4-page packet + 2-page key, and a
   fixed 14-slide deck; Greg plans and checks the sheets. The build now fails if any of those claims
   reach a page again. Customer review quotes are the teachers' own words and are not checked.
   ============================================================================ */
(function claimGate() {
  const BANNED = [/\bsixteen\b/i, /ten-slide/i, /\b10-slide\b/i, /twelve pages/i, /editable teacher (slides|deck)/i,
    /built by a (25-year )?teacher/i, /written by one teacher/i, /is written by Greg/i, /cloze guided notes/i,
    /\bauthor of the Math Class 678\b/i, /one-teacher studio/i, /not a content farm/i, /two-color system/i];
  // v1.19.0: grades 6-8 are v5 (7-page packet, 31-33 slide interactive deck); the v4 description can't come back.
  // v1.20.0: Algebra 1 is v5 too (live Oct 4-6 2026), so no page is exempt.
  const BANNED_V4 = [/14-slide/i, /fourteen-slide/i, /four-page (student )?packet/i, /notebook insert/i, /two-page answer key/i,
    /Reference[,.]? ·? ?Practice[,.]? ·? ?Apply/i, /\bAssess (exit ticket|page)/i, /(one|single) printable/i, /color Reference page/i, /method_banner\.png/, /product_spread\.jpg/];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  const hits = [];
  for (const f of walk(DIST)) {
    const html = fs.readFileSync(f, 'utf8').replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<p>“[\s\S]*?”<\/p>|<blockquote[\s\S]*?<\/blockquote>/g, ' ');
    // JSON-LD is read by search engines, so it is checked too (v1.16.1: the About page's Person said "author of").
    const ld = (fs.readFileSync(f, 'utf8').match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g) || []).join(' ');
    const text = html.replace(/<[^>]+>/g, ' ') + ' ' + ld;
    for (const re of BANNED) if (re.test(text) || re.test(html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '')) hits.push(`${path.relative(DIST, f)}: ${re}`);
    for (const re of BANNED_V4) if (re.test(text)) hits.push(`${path.relative(DIST, f)}: ${re} (a v4 skill sheet claim)`);
  }
  if (hits.length) { console.error('CLAIM GATE FAILED:\n  ' + hits.slice(0, 20).join('\n  ')); process.exit(1); }
  console.log('  Claim gate: clean');
})();

/* ============================================================================
   NO-EMAIL GATE (v1.22.0 · 2026-10-12). Kit (formerly ConvertKit) was removed from the site at
   Greg's request: the site collects no email addresses, and every freebie links to its own free
   TPT listing. The build fails if a Kit/ConvertKit embed or URL, or any form that posts to another
   host, reaches dist again.
   ============================================================================ */
(function noEmailGate() {
  const BANNED = [/kit\.com/i, /ck\.page/i, /convertkit/i, /formkit/i, /data-uid=/i];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.(html|js|css|xml|txt|toml|json)$|^_redirects$/.test(e.name) ? [path.join(d, e.name)] : []);
  const hits = [];
  for (const f of walk(DIST)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const re of BANNED) if (re.test(text)) hits.push(`${path.relative(DIST, f)}: ${re}`);
    // Any <form> posting off-site (an email service or anything else) is refused; so is any email input.
    for (const m of text.matchAll(/<form\b[^>]*>/gi)) {
      const action = (m[0].match(/\baction\s*=\s*["']?([^"'\s>]+)/i) || [])[1] || '';
      if (/^(https?:)?\/\//i.test(action)) hits.push(`${path.relative(DIST, f)}: form posts to ${action}`);
    }
    if (/<input\b[^>]*type\s*=\s*["']?email/i.test(text)) hits.push(`${path.relative(DIST, f)}: email input`);
  }
  if (hits.length) { console.error('NO-EMAIL GATE FAILED:\n  ' + hits.slice(0, 20).join('\n  ')); process.exit(1); }
  console.log('  No-email gate: clean');
})();

/* ============================================================================
   RETIRED-ID GATE (v1.23.0 · 2026-10-12). Greg deactivated 153 TPT listings on 2026-10-12 (whole
   lines: notebooks, money labs, activity packs, posters, paid sub plans, word walls, mystery pictures,
   Mistake of the Week). retired_ids.json (repo root) lists every retired TPT id; the build fails if
   any file in dist links to a TPT product with one of those ids.
   ============================================================================ */
(function retiredIdGate() {
  const RETIRED_IDS = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'retired_ids.json'), 'utf8')).ids));
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.(html|js|css|xml|txt|toml|json)$|^_redirects$/.test(e.name) ? [path.join(d, e.name)] : []);
  const hits = [];
  for (const f of walk(DIST)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(/teacherspayteachers\.com\/Product\/[^"'\s<>)]*?(\d{6,9})(?=["'\s<>)?#&]|$)/gi)) {
      if (RETIRED_IDS.has(m[1])) hits.push(`${path.relative(DIST, f)}: ${m[1]}`);
    }
  }
  if (hits.length) { console.error(`RETIRED-ID GATE FAILED (${hits.length} links to retired TPT listings):\n  ` + hits.slice(0, 30).join('\n  ')); process.exit(1); }
  console.log(`  Retired-id gate: clean (${RETIRED_IDS.size} retired ids)`);
})();

/* ============================================================================
   LIVE-ID GATE (Oct 29 2026). Every TPT product link in dist must be a listing that was live when the data was
   exported: live_ids.json (repo root) is written by state-testing tools/site_export/mc678_curricula.py from the
   store pages plus each bundle's own product page. Stricter than the retired-id gate: a listing deactivated later
   fails the next build after a fresh export, without anyone having to list it.
   ============================================================================ */
(function liveIdGate() {
  const LIVE = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'live_ids.json'), 'utf8')).ids);
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.(html|js|xml|txt|toml|json)$|^_redirects$/.test(e.name) ? [path.join(d, e.name)] : []);
  const hits = [];
  for (const f of walk(DIST)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(/teacherspayteachers\.com\/Product\/[^"'\s<>)]*?(\d{6,9})(?=["'\s<>)?#&]|$)/gi)) {
      if (!LIVE.has(m[1])) hits.push(`${path.relative(DIST, f)}: ${m[1]}`);
    }
  }
  if (hits.length) { console.error(`LIVE-ID GATE FAILED (${hits.length} links to listings that are not live):\n  ` + [...new Set(hits)].slice(0, 40).join('\n  ')); process.exit(1); }
  console.log(`  Live-id gate: clean (${LIVE.size} live ids)`);
})();

/* ============================================================================
   TPT-URL GATE (Nov 7 2026). Every TPT product link in dist must be the listing's CURRENT URL in data/live_tpt.json
   (tools/live_refresh.js, from a crawl of the live store). TPT changes a listing's URL when its title changes; the
   old one still redirects, but the site should never lean on that. write() already rewrites links by id, so this
   fails only on a link that is not live at all or one written outside write().
   ============================================================================ */
(function tptUrlGate() {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.html$/.test(e.name) ? [path.join(d, e.name)] : []);
  const hits = []; let n = 0;
  for (const f of walk(DIST)) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(TPT_PRODUCT_RE)) {
      n++;
      const l = LIVE_TPT[m[1]];
      if (!l) hits.push(`${path.relative(DIST, f)}: ${m[1]} not live`);
      else if (m[0] !== l.url) hits.push(`${path.relative(DIST, f)}: ${m[1]} not its current URL`);
    }
  }
  if (hits.length) { console.error(`TPT-URL GATE FAILED (${hits.length}):\n  ` + [...new Set(hits)].slice(0, 40).join('\n  ')); process.exit(1); }
  console.log(`  TPT-URL gate: clean (${n} TPT product links, all on their current URL)`);
})();
